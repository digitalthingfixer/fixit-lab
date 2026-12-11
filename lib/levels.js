/**
 * Loads the level files from /content/levels at build time.
 *
 * Each level is one JSON file, e.g. content/levels/writer/001.json.
 * To add or edit a level, change the file. No code changes needed.
 * (This file runs only on the server / at build time, because it reads the disk.)
 */
import fs from "node:fs";
import path from "node:path";
import { HERO_KEYS } from "@/lib/heroes";

const LEVELS_DIR = path.join(process.cwd(), "content", "levels");

/** Every level for one hero, sorted by file name (001, 002, …). */
export function getLevelsForHero(hero) {
  const folder = path.join(LEVELS_DIR, hero);
  return fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => JSON.parse(fs.readFileSync(path.join(folder, file), "utf8")));
}

/** All levels, grouped by hero: { writer: [...], developer: [...], designer: [...] } */
export function getAllLevels() {
  return Object.fromEntries(HERO_KEYS.map((hero) => [hero, getLevelsForHero(hero)]));
}
