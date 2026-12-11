"use client";
/**
 * The player's notes beside the mockup: the "Found 1 of 2" count, the
 * potion / hint / description tools, what the last tap meant, and the
 * "level cleared" card with the Next button and a recap.
 */
import Link from "next/link";
import { useGame } from "@/components/GameProvider";
import { problemCount, MAX_HEARTS, POTION_HEALS } from "@/lib/game-rules";
import FindingCard from "@/components/FindingCard";
import ClearCard from "@/components/ClearCard";

export default function Inspector({ level }) {
  const { game, dispatch, announce, showDescriptions, setShowDescriptions } = useGame();
  const { run } = game;
  const found = Object.keys(run.found).length;
  const total = problemCount(level);
  const hasPictures = level.parts.some((part) => part.picture);

  function drinkPotion() {
    dispatch({ type: "drinkPotion" });
    announce(`Glug glug. Patch Potion healed ${POTION_HEALS} hearts.`);
  }

  return (
    <section className="inspector" aria-labelledby="inspector-title">
      <h2 className="visually-hidden" id="inspector-title">Your fix-it notes</h2>

      <p className="inspector__count">
        Found {found} of {total} {total === 1 ? "problem" : "problems"} · {run.wrongTaps} wrong {run.wrongTaps === 1 ? "tap" : "taps"}
        {game.findStreak > 1 && ` · streak ${game.findStreak}`}
      </p>

      <div className="button-row button-row--tight">
        <button type="button" className="button button--secondary button--small" onClick={drinkPotion}
          disabled={!game.potions || game.hearts >= MAX_HEARTS}>
          Drink a Patch Potion ({game.potions} left)
        </button>
        <button type="button" className="button button--secondary button--small" onClick={() => dispatch({ type: "useHintKey", level })}
          disabled={!game.hintKeys || run.isCleared}>
          Use a hint key ({game.hintKeys} left)
        </button>
        {hasPictures && (
          <button type="button" className="button button--secondary button--small" aria-pressed={showDescriptions}
            onClick={() => setShowDescriptions(!showDescriptions)}>
            Show picture descriptions
          </button>
        )}
        <Link className="button button--secondary button--small" href="/map/">Back to the map</Link>
      </div>

      {run.isCleared ? <ClearCard level={level} /> : <LastTap level={level} />}
    </section>
  );
}

/** What the last tap meant, or a nudge before the first tap. */
function LastTap({ level }) {
  const { run } = useGame().game;
  const event = run.lastEvent;

  if (!event || event.type === "hint") {
    const where = level.frame === "editor" ? "any line of code"
      : level.frame === "slide" ? "anything on the slide, or in the speaker notes,"
      : "anything on the screen";
    return <p className="inspector__empty">Tap {where} that looks broken. Your notes show up here.</p>;
  }

  const part = level.parts[event.partIndex];
  if (event.type === "found") return <FindingCard part={part} coinsEarned={event.coinsEarned} />;
  if (event.type === "reviewFound") return <FindingCard part={part} />;

  return (
    <div className={`finding${event.type === "wrong" ? " finding--bad" : ""}`}>
      <p className="finding__title">
        {event.type === "wrong"
          ? <><span aria-hidden="true">! </span>Ouch, that one's fine. −1 heart</>
          : "That one's fine"}
      </p>
      <p>{part.whyItsFine}</p>
    </div>
  );
}
