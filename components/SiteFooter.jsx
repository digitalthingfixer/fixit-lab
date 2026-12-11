/** Sources and credits, shown under every page. */
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Every rule in this game comes from{" "}
        <a href="https://www.w3.org/TR/WCAG22/">Web Content Accessibility Guidelines (WCAG) 2.2</a>,
        W3C Recommendation, 12 December 2024, and its{" "}
        <a href="https://www.w3.org/WAI/WCAG22/Understanding/">Understanding WCAG 2.2</a> pages.
        The messes break contrast and other rules on purpose; every picture has a full text description.
        Made by Pixel Lab, <a href="https://stephyhogan.com">stephyhogan.com</a>.
      </p>
    </footer>
  );
}
