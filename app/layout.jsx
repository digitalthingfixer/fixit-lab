/**
 * The frame around every page: fonts, styles, the game's memory
 * (GameProvider), the top bar (Hud) and the footer.
 */
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "@fontsource/nunito/900.css";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "@fontsource/atkinson-hyperlegible/400-italic.css";
import "@/styles/main.css";

import GameProvider from "@/components/GameProvider";
import Hud from "@/components/Hud";
import SiteFooter from "@/components/SiteFooter";

export const metadata = {
  title: { default: "Fix-It Lab: WCAG 2.2", template: "%s · Fix-It Lab: WCAG 2.2" },
  description: "Learn WCAG 2.2 by fixing hot-mess web pages, apps, slides and code. A game by Pixel Lab.",
};

/**
 * Runs before the page paints, so a dark-mode player never sees a flash of
 * light mode. It reads the saved choice, or the device setting.
 */
const setThemeEarly = `
try {
  var saved = localStorage.getItem("fixitlab-theme");
  var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
} catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setThemeEarly }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to the game</a>
        <GameProvider>
          <Hud />
          <main id="main" className="page">
            {children}
            <SiteFooter />
          </main>
        </GameProvider>
      </body>
    </html>
  );
}
