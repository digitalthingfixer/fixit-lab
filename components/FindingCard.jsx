/**
 * Explains one problem: its S.C.H.I.T. letter, why it locks people out,
 * how to fix it, and the WCAG rule (linked to W3C).
 */
import { LETTERS, getCriterion } from "@/lib/wcag";

export default function FindingCard({ part, coinsEarned, headingLevel = "p" }) {
  const rule = getCriterion(part.criterion);
  const Title = headingLevel;
  return (
    <div className="finding finding--good">
      <Title className="finding__title">
        {coinsEarned ? "Found one! " : ""}{part.letter} for {LETTERS[part.letter]}
        {coinsEarned ? ` · +${coinsEarned} coins` : ""}
      </Title>
      <p>{part.why}</p>
      <p><b>The fix:</b> {part.fix}</p>
      <p>
        Rule: <a href={rule.url}>{rule.number} {rule.name}</a> (Level {rule.level}, W3C)
      </p>
    </div>
  );
}
