/**
 * Developer levels: a code file with line numbers. Each snippet is a
 * tappable Hotspot; the "⋯" lines between them stand in for the rest
 * of the file.
 */
import Hotspot, { partStatus } from "@/components/mockups/Hotspot";
import WindowDots from "@/components/mockups/WindowDots";

export default function CodeEditor({ level, run, onTap }) {
  let lineNumber = 1;
  const rows = [];

  level.parts.forEach((part, index) => {
    // A "⋯" line before each snippet.
    rows.push(
      <div key={`gap-${index}`} className="code-editor__gap" aria-hidden="true">
        <span className="code-editor__line-numbers">{lineNumber}</span>⋯
      </div>,
    );
    lineNumber += 1;

    const lineCount = part.code.split("\n").length;
    const numbers = Array.from({ length: lineCount }, (_, i) => lineNumber + i).join("\n");
    lineNumber += lineCount;

    rows.push(
      <Hotspot key={index} index={index} part={part} status={partStatus(run, index)} onTap={onTap} className="hotspot--code">
        <span className="code-editor__line-numbers" aria-hidden="true">{numbers}</span>
        <code className="code-editor__code">{part.code}</code>
      </Hotspot>,
    );
  });

  return (
    <div className="mockup mockup--editor">
      <div className="mockup__window-bar" aria-hidden="true">
        <WindowDots />
        <span className="mockup__file-name">index.html</span>
      </div>
      <div className="code-editor">{rows}</div>
    </div>
  );
}
