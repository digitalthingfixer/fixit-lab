"use client";
/**
 * The page's <h1>. After the player moves to another page inside the game
 * (or on to the next level), keyboard and screen reader focus lands here,
 * so they start at the top instead of being stranded further down.
 *
 * `focusKey`: change it to move focus here again without leaving the page.
 */
import { useEffect, useRef } from "react";

let isFirstPage = true; // the very first page load keeps the browser's normal focus

export default function PageHeading({ children, focusKey, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isFirstPage) { isFirstPage = false; return; }
    ref.current?.focus();
  }, [focusKey]);

  return <h1 ref={ref} tabIndex={-1} className={className}>{children}</h1>;
}
