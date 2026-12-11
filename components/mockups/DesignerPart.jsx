/**
 * Draws a Designer level's part. The picture is a small piece of HTML from
 * the level file (written by us, never by players), shown to sighted
 * players and hidden from screen readers. The written description is read
 * out instead, and can be shown on screen with "Show picture descriptions".
 */
export default function DesignerPart({ part }) {
  return (
    <>
      <span className="design-picture" aria-hidden="true" dangerouslySetInnerHTML={{ __html: part.picture }} />
      <span className="design-description">{part.description}</span>
    </>
  );
}
