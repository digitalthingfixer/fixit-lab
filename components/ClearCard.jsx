"use client";
/**
 * Shown when every problem in a level is found: a cheer from Stephy,
 * the rewards, the Next button, and a recap of every problem with its fix
 * (so nobody has to scroll back up to read the answer).
 */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useGame } from "@/components/GameProvider";
import { BOSSES, LEVELS_PER_WORLD, WORLD_COUNT } from "@/lib/heroes";
import { isBossStep, BOSS_CHEST_COINS } from "@/lib/game-rules";
import Moment from "@/components/Moment";
import FindingCard from "@/components/FindingCard";
import { asset } from "@/lib/paths";

/** Stephy's fix-off ranks. */
function rankFor(wrongTaps) {
  if (wrongTaps === 0) return "Fix-it legend";
  if (wrongTaps < 3) return "Persistent fixer";
  return "Scrappy fixer";
}

export default function ClearCard({ level }) {
  const { game, dispatch } = useGame();
  const { run } = game;
  const headingRef = useRef(null);
  const boss = isBossStep(run);
  const bossDefeated = boss && run.bossRound === 2;
  const isFinalWorld = run.world === WORLD_COUNT - 1;
  const rewards = run.rewards.join(" ");

  // Move focus to the cheer, so keyboard and screen reader players land next to "Next".
  useEffect(() => { headingRef.current?.focus(); }, []);

  const nextLevel = () => { dispatch({ type: "nextLevel" }); window.scrollTo(0, 0); };
  const nextWorld = () => { dispatch({ type: "startWorld", world: run.world + 1 }); window.scrollTo(0, 0); };

  let eyebrow, title, message, mood, actions;

  if (bossDefeated) {
    eyebrow = "BOSS DEFEATED";
    title = `${BOSSES[run.world].name} is down!`;
    mood = "squee";
    message = isFinalWorld
      ? <>That was the final boss. You're an <b>Accessibility Champion</b>. Go fix the internet.</>
      : <>You opened a treasure chest: <b>+{BOSS_CHEST_COINS} coins, a Patch Potion, and a hint key.</b> World {run.world + 2} is unlocked.</>;
    actions = (
      <>
        {isFinalWorld
          ? <Link className="button" href="/map/">Back to the map</Link>
          : <button type="button" className="button" onClick={nextWorld}>Enter world {run.world + 2}</button>}
        <Link className="button button--secondary" href="/">Try another hero</Link>
      </>
    );
  } else if (boss) {
    eyebrow = `ROUND ${run.bossRound + 1} WON`;
    title = "Direct hit!";
    mood = "laughing";
    message = `${BOSSES[run.world].name} is wobbling.`;
    actions = <button type="button" className="button" onClick={nextLevel}>Next round</button>;
  } else {
    eyebrow = `MESS ${run.step + 1} OF ${LEVELS_PER_WORLD} FIXED`;
    title = rankFor(run.wrongTaps);
    mood = run.wrongTaps ? "laughing" : "squee";
    message = run.wrongTaps === 0
      ? "No wrong taps."
      : `${run.wrongTaps} wrong ${run.wrongTaps === 1 ? "tap" : "taps"} along the way.`;
    actions = (
      <button type="button" className="button" onClick={nextLevel}>
        {run.step === LEVELS_PER_WORLD - 1 ? "Fight the boss" : "Next mess"}
      </button>
    );
  }

  const problems = level.parts.filter((part) => part.isProblem);

  return (
    <div className="clear-card">
      <Moment mood={mood}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="clear-card__title" ref={headingRef} tabIndex={-1}>{title}</h2>
        <p>{message} {rewards}</p>
      </Moment>
      {bossDefeated && !isFinalWorld && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img className="clear-card__chest" src={asset("/images/pixel/chest.svg")} alt="" width="64" height="64" />
      )}
      <div className="button-row">{actions}</div>

      <div className="clear-card__recap">
        <h3 className="clear-card__recap-title">
          {problems.length === 1 ? "The problem you fixed" : `The ${problems.length} problems you fixed`}
        </h3>
        {problems.map((part) => <FindingCard key={part.why} part={part} />)}
      </div>
    </div>
  );
}
