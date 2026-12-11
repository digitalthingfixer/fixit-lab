"use client";
/**
 * The play screen: the mockup on the left, the player's notes (inspector)
 * on the right. Phones stack them. This component works out which level
 * is on screen, passes taps to the game rules, and reacts to what happened
 * (announcements, confetti, the knockout dialog).
 */
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/components/GameProvider";
import { HEROES, BOSSES, BOSS_ROUND_LEVELS, LEVELS_PER_WORLD } from "@/lib/heroes";
import { isBossStep, problemCount, MAX_HEARTS } from "@/lib/game-rules";
import { LETTERS } from "@/lib/wcag";
import PageHeading from "@/components/PageHeading";
import ProgressSteps from "@/components/ProgressSteps";
import BossBar from "@/components/BossBar";
import Mockup from "@/components/mockups/Mockup";
import Inspector from "@/components/Inspector";
import KnockoutDialog from "@/components/KnockoutDialog";

/** The level on screen: one of the hero's own, or a rival's during a boss fight. */
function currentLevel(levels, run) {
  if (!isBossStep(run)) return levels[run.hero][run.world * LEVELS_PER_WORLD + run.step];
  const rival = HEROES[run.hero].rival;
  return levels[rival][run.world * LEVELS_PER_WORLD + BOSS_ROUND_LEVELS[run.bossRound]];
}

/** Total boss health = every problem across its 3 rounds. */
function bossHealth(levels, run) {
  const rival = HEROES[run.hero].rival;
  return BOSS_ROUND_LEVELS.reduce(
    (total, i) => total + problemCount(levels[rival][run.world * LEVELS_PER_WORLD + i]), 0);
}

export default function PlayScreen({ levels }) {
  const { game, dispatch, isLoaded, announce, celebrate, showDescriptions } = useGame();
  const router = useRouter();
  const { run } = game;
  const handledEvent = useRef(run?.lastEvent?.id); // don't replay old events after navigating back

  // Nothing to play yet? Send them to the map (or the hero picker).
  useEffect(() => {
    if (isLoaded && !run) router.replace(game.hero ? "/map/" : "/");
  }, [isLoaded, run, game.hero, router]);

  const level = run ? currentLevel(levels, run) : null;

  /* React to whatever just happened. */
  useEffect(() => {
    const event = run?.lastEvent;
    if (!event || event.id === handledEvent.current) return;
    handledEvent.current = event.id;
    const part = level.parts[event.partIndex];

    if (event.type === "found") {
      const found = Object.keys(run.found).length;
      announce(`Found one! ${part.letter} for ${LETTERS[part.letter]}. ${found} of ${problemCount(level)} found.${isBossStep(run) ? " Boss hit!" : ""}`);
      if (event.levelCleared) celebrate(isBossStep(run) && run.bossRound === 2);
    }
    if (event.type === "wrong") {
      announce(`Ouch, that one's fine. ${game.hearts} of ${MAX_HEARTS} hearts left.`);
    }
    if (event.type === "hint") {
      announce(`Hint: look at part ${event.partIndex + 1}.`);
      document.querySelector(`[data-part="${event.partIndex}"]`)?.focus();
    }
  }, [run, level, game.hearts, announce, celebrate]);

  if (!run || !level) return null;

  const hero = HEROES[run.hero];
  const boss = isBossStep(run);
  const isKnockedOut = game.hearts === 0 && !run.isCleared;

  return (
    <section className="play">
      <p className="eyebrow">{hero.name.toUpperCase()} · WORLD {run.world + 1}: {hero.worlds[run.world].toUpperCase()}</p>
      <ProgressSteps step={run.step} />
      <PageHeading focusKey={`${level.id}-${run.step}-${run.bossRound}`}>
        {boss ? `Boss fight: ${BOSSES[run.world].name}` : `Mess ${run.step + 1} of ${LEVELS_PER_WORLD}: ${level.title}`}
      </PageHeading>

      {boss && <BossBar run={run} health={bossHealth(levels, run)} />}

      <p className="play__prompt">{boss && `Boss round ${run.bossRound + 1}. `}{level.prompt}</p>

      <div className="play__stage">
        <Mockup
          level={level}
          run={run}
          showDescriptions={showDescriptions}
          onTap={(partIndex) => dispatch({ type: "tapPart", level, partIndex })}
        />
        <Inspector level={level} />
      </div>

      <KnockoutDialog open={isKnockedOut} />
    </section>
  );
}
