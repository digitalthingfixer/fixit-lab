/**
 * Draws a Writer level's part as the thing it really is on screen:
 * a link looks like a link, a button like a button, alt text sits under
 * its picture, and so on. The part's label ("Link", "Button"…) is read
 * out to screen readers first, so they know what they're judging.
 */

/** Where each kind of copy goes in the mockup layout. */
export const WRITER_SLOTS = {
  "page-title": "tab",
  "slide-title": "title",
  heading: "heading",
  bullets: "body",
  "speaker-notes": "notes",
  footer: "footer",
  link: "body",
  body: "body",
  button: "actions",
  "field-label": "form",
  instructions: "form",
  error: "form",
  status: "status",
  captions: "media",
  "alt-text": "media",
};

export default function WriterPart({ part, accent }) {
  return (
    <span className="copy">
      <span className="visually-hidden">{part.label}: </span>
      <CopyElement part={part} accent={accent} />
      {part.note && <span className="copy__note">ⓘ {part.note}</span>}
    </span>
  );
}

function CopyElement({ part, accent }) {
  const { kind, text } = part;
  switch (kind) {
    case "page-title":
      return <span className="copy__tab-title">{text}</span>;
    case "slide-title":
      return <span className="copy__slide-title">{text}</span>;
    case "heading":
      return <span className="copy__heading">{text}</span>;
    case "bullets":
      return (
        <span className="copy__bullets">
          {text.split(" · ").map((bullet) => <span key={bullet} className="copy__bullet">{bullet}</span>)}
        </span>
      );
    case "speaker-notes":
      return <span className="copy__notes">{text}</span>;
    case "footer":
      return <span className="copy__footer">{text}</span>;
    case "link":
      return <span className="copy__link">{text}</span>;
    case "button":
      return <span className="copy__button" style={{ background: accent }}>{text}</span>;
    case "field-label":
      return (<><span className="copy__label">{text}</span><span className="copy__input" /></>);
    case "instructions":
      return <span className="copy__instructions">{text}</span>;
    case "error":
      return (<><span className="copy__input copy__input--error" /><span className="copy__error">! {text}</span></>);
    case "status":
      return <span className="copy__toast">{text}</span>;
    case "captions":
      return (
        <span className="picture picture--video">
          <span className="picture__play" aria-hidden="true">▶</span>
          <span className="picture__captions"><b>Captions:</b> {text}</span>
        </span>
      );
    case "alt-text":
      return (
        <>
          <Picture type={part.image} text={part.imageText} accent={accent} />
          <span className="copy__alt"><b>Alt text:</b> {text}</span>
        </>
      );
    default:
      return <span className="copy__body">{text}</span>;
  }
}

/** A stand-in picture, so there's something for the alt text to describe. */
function Picture({ type, text, accent }) {
  switch (type) {
    case "banner":
      return <span className="picture picture--banner" style={{ background: accent }}>{text}</span>;
    case "chart":
      return (
        <span className="picture picture--chart">
          {[35, 55, 70, 90].map((height) => (
            <span key={height} className="picture__bar" style={{ height: `${height}%`, background: accent }} />
          ))}
        </span>
      );
    case "decorative":
      return <span className="picture picture--decorative" />;
    case "captcha":
      return <span className="picture picture--captcha">x7Kq9</span>;
    case "quote":
      return <span className="picture picture--quote">“Best service in town!”</span>;
    default:
      return <span className="picture picture--photo" />;
  }
}
