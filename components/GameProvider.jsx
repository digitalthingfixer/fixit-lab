"use client";
/**
 * GameProvider holds the whole game state and shares it with every screen.
 *
 * It also:
 *  - saves progress to this browser (always) and to Supabase (when signed in)
 *  - owns the screen-reader announcer ("Found one! S for Sight")
 *  - owns the confetti cannon and the Calm mode / picture-description settings
 *
 * Any component can reach all of this with `useGame()`.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { gameReducer, newGame, cleanSavedGame, mergeGames } from "@/lib/game-rules";
import { STORAGE_KEYS, readStored, readStoredJson, writeStored } from "@/lib/storage";
import { supabase, loadAccountGame, saveAccountGame } from "@/lib/supabase";
import Confetti from "@/components/Confetti";

const GameContext = createContext(null);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame() must be used inside <GameProvider>");
  return context;
}

export default function GameProvider({ children }) {
  const [game, dispatch] = useReducer(gameReducer, undefined, newGame);
  const [isLoaded, setIsLoaded] = useState(false); // true once saved progress is read
  const [saveNote, setSaveNote] = useState("Your progress is saved in this browser.");
  const [account, setAccount] = useState(null);     // { id, email } when signed in
  const [announcement, setAnnouncement] = useState("");
  const [isCalm, setIsCalm] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState(false);
  const confettiRef = useRef(null);

  /* ----- 1. Load saved progress and settings from this browser ----- */
  useEffect(() => {
    dispatch({ type: "load", game: cleanSavedGame(readStoredJson(STORAGE_KEYS.game)) });
    const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsCalm(readStored(STORAGE_KEYS.calm) === "1" || prefersLessMotion);
    setShowDescriptions(readStored(STORAGE_KEYS.descriptions) === "1");
    setIsLoaded(true);
  }, []);

  /* ----- 2. Save to this browser on every change ----- */
  useEffect(() => {
    if (isLoaded) writeStored(STORAGE_KEYS.game, JSON.stringify(game));
  }, [game, isLoaded]);

  /* ----- 3. Save to the account too, at most once a second ----- */
  useEffect(() => {
    if (!isLoaded || !account) return;
    const timer = setTimeout(() => {
      saveAccountGame(account.id, game).catch(() =>
        setSaveNote("Saving to your account hit a snag, so your progress is safe in this browser for now. I'll try again on your next move."),
      );
    }, 800);
    return () => clearTimeout(timer);
  }, [game, account, isLoaded]);

  /* ----- 4. Sign-in: watch the Supabase session ----- */
  useEffect(() => {
    if (!isLoaded) return;
    if (!supabase) return; // accounts not set up: browser-only saving
    let cancelled = false;

    async function useSession(session) {
      if (cancelled) return;
      if (!session) {
        setAccount(null);
        setSaveNote("You're playing as a guest. Your progress is saved in this browser. Sign in to keep it on any device.");
        return;
      }
      setAccount({ id: session.user.id, email: session.user.email ?? "you" });
      setSaveNote("Loading your saved progress…");
      try {
        const saved = await loadAccountGame(session.user.id);
        if (saved) {
          // Keep whichever went further: the account, or what they played as a guest.
          const guest = cleanSavedGame(readStoredJson(STORAGE_KEYS.game));
          dispatch({ type: "load", game: mergeGames(cleanSavedGame(saved), guest) });
        }
        setSaveNote("Signed in. Your progress saves to your account automatically.");
      } catch {
        setSaveNote("Couldn't load your saved progress right now. Keep playing; it's saved in this browser.");
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      // Tidy the one-time ?code= from the sign-in link out of the address bar.
      if (window.location.search.includes("code=")) {
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      }
      useSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") useSession(session);
    });
    return () => { cancelled = true; listener.subscription.unsubscribe(); };
  }, [isLoaded]);

  /* ----- Helpers shared with the screens ----- */

  /** Say something to screen reader users (polite, doesn't interrupt). */
  const announce = useCallback((text) => {
    setAnnouncement("");
    setTimeout(() => setAnnouncement(text), 50); // clearing first makes repeats get read
  }, []);

  /** Confetti! Skipped in Calm mode. */
  const celebrate = useCallback((big = false) => {
    if (!isCalm) confettiRef.current?.burst(big);
  }, [isCalm]);

  const changeCalm = useCallback((on) => {
    setIsCalm(on);
    writeStored(STORAGE_KEYS.calm, on ? "1" : "");
  }, []);

  const changeShowDescriptions = useCallback((on) => {
    setShowDescriptions(on);
    writeStored(STORAGE_KEYS.descriptions, on ? "1" : "");
  }, []);

  // Calm mode also switches off CSS animations, via a class on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle("calm-mode", isCalm);
  }, [isCalm]);

  const value = useMemo(() => ({
    game, dispatch, isLoaded, saveNote, account,
    announce, celebrate,
    isCalm, setCalm: changeCalm,
    showDescriptions, setShowDescriptions: changeShowDescriptions,
  }), [game, isLoaded, saveNote, account, announce, celebrate, isCalm, changeCalm, showDescriptions, changeShowDescriptions]);

  return (
    <GameContext.Provider value={value}>
      {children}
      {/* The announcer: invisible, read out by screen readers. */}
      <div className="visually-hidden" role="status" aria-live="polite">{announcement}</div>
      <Confetti ref={confettiRef} />
    </GameContext.Provider>
  );
}
