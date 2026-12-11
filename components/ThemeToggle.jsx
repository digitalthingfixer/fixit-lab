"use client";
/**
 * Light/dark switch: a sun in light mode, a moon in dark mode.
 * The icon has no words, so the button's accessible name (and tooltip)
 * says what pressing it will do.
 */
import { useEffect, useState } from "react";
import { STORAGE_KEYS, writeStored } from "@/lib/storage";

export default function ThemeToggle() {
  const [theme, setTheme] = useState("light");

  // The early script in layout.jsx already set the theme; read it back.
  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    writeStored(STORAGE_KEYS.theme, next);
    setTheme(next);
  }

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button type="button" className="button button--secondary button--small button--icon" onClick={toggle} aria-label={label} title={label}>
      {theme === "dark" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="5" fill="#f5b400" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path
        d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"
        fill="#dab2ff" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"
      />
    </svg>
  );
}
