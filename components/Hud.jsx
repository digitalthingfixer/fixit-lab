"use client";
/**
 * The HUD: the sticky bar at the top of every page.
 * Shows hearts, coins, potions and hint keys, plus the game menu.
 * On phones the menu folds away behind a "Menu" button to save space.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useGame } from "@/components/GameProvider";
import { MAX_HEARTS } from "@/lib/game-rules";
import ThemeToggle from "@/components/ThemeToggle";
import CalmToggle from "@/components/CalmToggle";
import AccountControls from "@/components/AccountControls";
import { asset } from "@/lib/paths";

const NAV_LINKS = [
  { href: "/", label: "Pick a hero" },
  { href: "/map/", label: "World map" },
  { href: "/play/", label: "Play" },
  { href: "/how-to-play/", label: "How to play" },
];

export default function Hud() {
  const { game } = useGame();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu whenever the page changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  // Escape closes the phone menu too.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const plural = (n, one, many) => (n === 1 ? one : many);

  return (
    <header className={`hud${menuOpen ? " hud--menu-open" : ""}`}>
      <div className="hud__bar">
        <Link className="hud__brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hud__brand-image" src={asset("/images/stephy/waving.webp")} alt="" width="44" height="44" />
          <span className="hud__brand-name">Fix-It Lab</span>
        </Link>

        <div className="hud__stats">
          {/* Hearts: drawn as shapes for sighted players, spelled out for everyone else. */}
          <span className="stat">
            <span className="hearts" aria-hidden="true">
              {Array.from({ length: MAX_HEARTS }, (_, i) => (
                <span key={i} className={`hearts__heart${i < game.hearts ? "" : " hearts__heart--empty"}`} />
              ))}
            </span>
            <span className="stat__value">
              {game.hearts}
              <span className="stat__label"> of {MAX_HEARTS} hearts</span>
              <span className="stat__short" aria-hidden="true">/{MAX_HEARTS}</span>
            </span>
          </span>
          <Stat icon="coin" value={game.coins} label={plural(game.coins, " coin", " coins")} />
          <Stat icon="potion" value={game.potions} label={plural(game.potions, " potion", " potions")} />
          <Stat icon="key" value={game.hintKeys} label={plural(game.hintKeys, " hint key", " hint keys")} />
        </div>

        <button
          type="button"
          className="button button--secondary button--small hud__menu-button"
          aria-expanded={menuOpen}
          aria-controls="hud-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close menu" : "Menu"}
        </button>
      </div>

      <div className="hud__menu" id="hud-menu">
        <nav aria-label="Game areas">
          <ul className="nav">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  className="nav__link"
                  href={link.href}
                  aria-current={pathname === link.href || pathname + "/" === link.href ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hud__tools">
          <AccountControls />
          <CalmToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

/** One counter in the HUD, e.g. a coin icon and "15 coins". */
function Stat({ icon, value, label }) {
  return (
    <span className="stat">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="stat__icon" src={asset(`/images/pixel/${icon}.svg`)} alt="" width="24" height="24" />
      <span className="stat__value">
        {value}
        <span className="stat__label">{label}</span>
      </span>
    </span>
  );
}
