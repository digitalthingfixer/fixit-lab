/**
 * One tappable part of a mockup. Every part, broken or fine, is a real
 * <button>, so it works with a mouse, a finger, a keyboard, voice control
 * and screen readers alike. After a tap it shows a little status chip.
 */
import { LETTERS } from "@/lib/wcag";

/** Work out a part's status from the current attempt. */
export function partStatus(run, index) {
  if (run.found[index]) return "found";
  if (run.checked[index]) return "fine";
  if (run.hintPart === index) return "hint";
  return null;
}

export default function Hotspot({ index, part, status, onTap, className = "", children }) {
  const modifier = status ? ` hotspot--${status}` : "";
  return (
    <button
      type="button"
      className={`hotspot${modifier} ${className}`.trim()}
      data-part={index}
      onClick={() => onTap(index)}
    >
      {children}
      {status === "found" && (
        <span className="hotspot__status hotspot__status--found">✓ Found: {part.letter} for {LETTERS[part.letter]}</span>
      )}
      {status === "fine" && <span className="hotspot__status">Checked: fine</span>}
      {status === "hint" && <span className="hotspot__status hotspot__status--hint">Hint: look here</span>}
    </button>
  );
}
