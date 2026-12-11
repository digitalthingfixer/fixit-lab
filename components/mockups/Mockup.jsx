/**
 * Draws a level as a picture of a real product, and turns every part into
 * a tappable Hotspot:
 *   browser → a web page in a browser window
 *   phone   → an app on a phone
 *   slide   → a slide with speaker notes underneath
 *   editor  → a code file (Developer levels)
 */
import Hotspot, { partStatus } from "@/components/mockups/Hotspot";
import WriterPart, { WRITER_SLOTS } from "@/components/mockups/WriterPart";
import DesignerPart from "@/components/mockups/DesignerPart";
import CodeEditor from "@/components/mockups/CodeEditor";
import WindowDots from "@/components/mockups/WindowDots";

/** Order of the slots down a web page or phone screen. */
const PAGE_ORDER = ["heading", "media", "body", "form", "actions", "status"];

export default function Mockup({ level, run, onTap, showDescriptions }) {
  if (level.frame === "editor") return <CodeEditor level={level} run={run} onTap={onTap} />;

  // Turn each part into a Hotspot, and sort them into layout slots.
  const slots = {};
  level.parts.forEach((part, index) => {
    const isWriterPart = Boolean(part.kind);
    const slot = isWriterPart ? WRITER_SLOTS[part.kind] : part.slot;
    const hotspot = (
      <Hotspot
        key={index}
        index={index}
        part={part}
        status={partStatus(run, index)}
        onTap={onTap}
        className={slot === "tab" ? "hotspot--tab" : ""}
      >
        {isWriterPart ? <WriterPart part={part} accent={level.accent} /> : <DesignerPart part={part} />}
      </Hotspot>
    );
    (slots[slot] ??= []).push(hotspot);
  });

  const className = `mockup mockup--${level.frame}${showDescriptions ? " mockup--descriptions" : ""}`;
  const logo = <span className="mockup__logo" style={{ color: level.accent }}>{level.brand}</span>;

  if (level.frame === "slide") {
    return (
      <div className={className}>
        <WindowBar title={`${level.deck} · slide 4`} />
        <div className="slide">
          <div className="slide__title">{slots.title}</div>
          <div className="slide__body">{slots.heading}{slots.body}{slots.form}{slots.actions}</div>
          <div className="slide__media">{slots.media}</div>
          <div className="slide__footer">{slots.footer}</div>
        </div>
        <div className="slide__notes">
          <span className="slide__notes-title">Speaker notes</span>
          {slots.notes ?? <span className="slide__notes-empty">Nothing here yet.</span>}
        </div>
      </div>
    );
  }

  const pageBody = (
    <div className="mockup__page">
      {(slots.header || (level.frame === "browser" || slots.tab) && logo) && (
        <div className="mockup__header">
          {(level.frame === "browser" || slots.tab) && logo}
          {slots.header}
        </div>
      )}
      <div className="mockup__main">{PAGE_ORDER.map((slot) => slots[slot])}</div>
      {slots.footer && <div className="mockup__footer">{slots.footer}</div>}
    </div>
  );

  if (level.frame === "phone") {
    return (
      <div className={className}>
        <div className="mockup__status-bar" aria-hidden="true"><span>9:41</span><span>●●●</span></div>
        {/* The app bar shows the page title if the level has one, or the brand. */}
        <div className="mockup__app-bar">{slots.tab ?? logo}</div>
        {pageBody}
      </div>
    );
  }

  // Browser window
  return (
    <div className={className}>
      <div className="mockup__window-bar">
        <WindowDots />
        <span className="mockup__tab">{slots.tab ?? <span className="mockup__tab-text">{level.brand}</span>}</span>
        <span className="mockup__address" aria-hidden="true">https://{level.url}/</span>
      </div>
      {pageBody}
    </div>
  );
}

/** Title bar for slide decks and code files. */
function WindowBar({ title }) {
  return (
    <div className="mockup__window-bar" aria-hidden="true">
      <WindowDots />
      <span className="mockup__file-name">{title}</span>
    </div>
  );
}
