"use client";
/**
 * The world map for the current hero: 10 world cards, boss badges,
 * and the "Start over" button.
 */
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/components/GameProvider";
import { HEROES, BOSSES, WORLD_COUNT, LEVELS_PER_WORLD } from "@/lib/heroes";
import { clearedInWorld } from "@/lib/game-rules";
import PageHeading from "@/components/PageHeading";
import Dialog from "@/components/Dialog";
import EmptyState from "@/components/EmptyState";
import { asset } from "@/lib/paths";

export default function WorldMap() {
  const { game, dispatch, isLoaded, announce } = useGame();
  const router = useRouter();
  const [confirmReset, setConfirmReset] = useState(false);
  const resetButton = useRef(null);

  if (!isLoaded) return null; // wait for saved progress before deciding what to show

  // No hero yet? Say so, and point to the hero picker.
  if (!game.hero) {
    return (
      <EmptyState
        title="World map"
        message="Pick a hero first. Then your 10 worlds show up here."
        linkHref="/"
        linkText="Pick a hero"
      />
    );
  }

  const hero = HEROES[game.hero];
  const progress = game.heroes[game.hero];
  const beatenWorlds = Object.keys(progress.bossesBeaten).map(Number).sort((a, b) => a - b);

  function enterWorld(world) {
    const isCurrentRun = game.run?.hero === game.hero && game.run.world === world;
    if (!isCurrentRun) dispatch({ type: "startWorld", world });
    router.push("/play/");
  }

  function resetEverything() {
    dispatch({ type: "resetEverything" });
    setConfirmReset(false);
    announce("Progress wiped. Fresh start.");
    router.push("/");
  }

  return (
    <section className="world-map">
      <p className="eyebrow">{hero.name.toUpperCase()} · {hero.fixes.toUpperCase()}</p>
      <PageHeading>{hero.name}'s world map</PageHeading>
      <p className="intro__lead">
        10 worlds, 10 messes each, and a boss at the end. Beat a boss to unlock the next world.
      </p>

      {beatenWorlds.length > 0 && (
        <ul className="badges" aria-label="Badges">
          {beatenWorlds.map((world) => (
            <li key={world} className="badge">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="badge__icon" src={asset("/images/pixel/crown.svg")} alt="" width="20" height="20" />
              {BOSSES[world].name} defeated
            </li>
          ))}
          {beatenWorlds.length === WORLD_COUNT && (
            <li className="badge">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="badge__icon" src={asset("/images/pixel/trophy.svg")} alt="" width="20" height="20" />
              Accessibility Champion
            </li>
          )}
        </ul>
      )}

      <ul className="world-map__grid">
        {hero.worlds.map((name, world) => {
          const isLocked = world > progress.unlockedWorld;
          const isBeaten = progress.bossesBeaten[world];
          const isCurrentRun = game.run?.hero === game.hero && game.run.world === world;
          const isNext = world === progress.unlockedWorld && !isBeaten;
          return (
            <li key={name}>
              <article className={`world-card${isLocked ? " world-card--locked" : ""}`}>
                <h2 className="world-card__title">World {world + 1}: {name}</h2>
                <p className="world-card__meta">
                  {isLocked
                    ? `Locked. Beat world ${world}'s boss to open it.`
                    : `${clearedInWorld(game, game.hero, world)} of ${LEVELS_PER_WORLD} messes fixed · Boss: ${BOSSES[world].name}${isBeaten ? " ✓ defeated" : ""}`}
                </p>
                {!isLocked && (
                  <button
                    type="button"
                    className={`button button--small world-card__button${isNext || isCurrentRun ? "" : " button--secondary"}`}
                    onClick={() => enterWorld(world)}
                  >
                    {isCurrentRun ? "Continue" : isBeaten ? "Replay" : "Enter world"}
                    <span className="visually-hidden"> {world + 1}</span>
                  </button>
                )}
              </article>
            </li>
          );
        })}
      </ul>

      <div className="button-row world-map__footer">
        <Link className="button button--secondary button--small" href="/">Switch hero</Link>
        <button ref={resetButton} type="button" className="button button--secondary button--small button--danger" onClick={() => setConfirmReset(true)}>
          <span aria-hidden="true">⚠</span> Start over
        </button>
      </div>

      <Dialog open={confirmReset} labelledBy="reset-title" onClose={() => { setConfirmReset(false); resetButton.current?.focus(); }}>
        <h2 id="reset-title">Start over with every hero?</h2>
        <p>This wipes all three heroes' worlds, your coins, potions, and keys. You can't undo it.</p>
        <div className="button-row">
          <button type="button" className="button button--secondary button--danger" onClick={resetEverything}>
            <span aria-hidden="true">⚠</span> Wipe my progress
          </button>
          <button type="button" className="button button--secondary" onClick={() => setConfirmReset(false)}>
            Keep my progress
          </button>
        </div>
      </Dialog>
    </section>
  );
}
