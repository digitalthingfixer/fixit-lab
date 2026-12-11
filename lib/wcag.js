/**
 * WCAG 2.2 helpers.
 *
 * Source: Web Content Accessibility Guidelines (WCAG) 2.2,
 * W3C Recommendation, 12 December 2024. https://www.w3.org/TR/WCAG22/
 * Every finding in the game links to its W3C "Understanding" page.
 */
import criteria from "@/content/wcag-criteria.json";

const UNDERSTANDING_BASE = "https://www.w3.org/WAI/WCAG22/Understanding/";

/** Stephy's S.C.H.I.T. letters: who a problem locks out. */
export const LETTERS = {
  S: "Sight",
  C: "Cognition",
  H: "Hearing",
  I: "Interaction",
  T: "Technology",
};

/** Look up a success criterion by number, e.g. "1.4.3". */
export function getCriterion(number) {
  const c = criteria[number];
  if (!c) throw new Error(`Unknown WCAG criterion: ${number}`);
  return { number, ...c, url: UNDERSTANDING_BASE + c.slug };
}
