/**
 * The row of little pills under the world name: 10 levels and a boss.
 * Decoration only; the heading already says "Mess 3 of 10".
 */
import { LEVELS_PER_WORLD, BOSS_STEP } from "@/lib/heroes";

export default function ProgressSteps({ step }) {
  return (
    <ol className="steps" aria-hidden="true">
      {Array.from({ length: LEVELS_PER_WORLD }, (_, i) => (
        <li key={i} className={`steps__step${i < step ? " steps__step--done" : i === step ? " steps__step--current" : ""}`} />
      ))}
      <li className={`steps__step steps__step--boss${step === BOSS_STEP ? " steps__step--current" : ""}`} />
    </ol>
  );
}
