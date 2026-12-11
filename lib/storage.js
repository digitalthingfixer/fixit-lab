/**
 * Small wrappers around localStorage, so private browsing or a full
 * disk never crashes the game. Everything saved here stays on this device.
 */
export const STORAGE_KEYS = {
  game: "fixitlab-game",
  theme: "fixitlab-theme",            // "light" | "dark"
  calm: "fixitlab-calm",              // "1" when Calm mode is on
  descriptions: "fixitlab-descriptions", // "1" when picture descriptions are shown
};

export function readStored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writeStored(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable: carry on */ }
}

export function readStoredJson(key) {
  try { return JSON.parse(readStored(key)); } catch { return null; }
}
