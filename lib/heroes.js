/**
 * The three heroes, their worlds, and the bosses.
 *
 * Each hero fixes one kind of mess. Each world ends with a boss who brings
 * messes from ANOTHER hero's deck (the `rival`), so everyone learns a bit
 * of everyone else's job.
 */
import { asset } from "@/lib/paths";


export const HEROES = {
  writer: {
    name: "Writer",
    fixes: "words",
    icon: asset("/images/pixel/scroll.svg"),
    pitch:
      "Words are your weapon. Hunt down vague links, lazy alt text, unhelpful errors, and walls of jargon.",
    rival: "developer", // Writer bosses bring code messes
    worlds: [
      "Draft Village", "Typo Thicket", "Comma Canyon", "Jargon Jungle", "Redline Ridge",
      "Headline Highlands", "Footnote Falls", "Glossary Grotto", "Proofread Peaks", "The Final Draft",
    ],
  },
  developer: {
    name: "Developer",
    fixes: "code",
    icon: asset("/images/pixel/floppy.svg"),
    pitch:
      "Code is your craft. Squash div buttons, missing labels, focus thieves, and silent status messages.",
    rival: "designer", // Developer bosses bring design messes
    worlds: [
      "Div Swamp", "Semicolon Springs", "Bracket Bay", "Console Caverns", "Merge Marsh",
      "Callback Cliffs", "Regex Ruins", "Stack Trace Steppe", "Deploy Docks", "Production Peak",
    ],
  },
  designer: {
    name: "Designer",
    fixes: "visuals",
    icon: asset("/images/pixel/spray.svg"),
    pitch:
      "Visuals are your vibe. Fix pale text, color-only meaning, tiny targets, and things that flash.",
    rival: "writer", // Designer bosses bring copy messes
    worlds: [
      "Pixel Plains", "Gradient Gulch", "Kerning Coast", "Palette Pass", "Grid Garden",
      "Mockup Mesa", "Prototype Pier", "Whitespace Wastes", "Icon Isles", "The Final Comp",
    ],
  },
};

export const HERO_KEYS = Object.keys(HEROES);

/** One boss per world, in world order. */
export const BOSSES = [
  { name: "Captain Click Here", taunt: "Nobody reads link text anyway!" },
  { name: "The Placeholder Phantom", taunt: "Labels are so last year." },
  { name: "The Pale Gray Ghost", taunt: "Gray on gray is a vibe." },
  { name: "The Div Soup Dragon", taunt: "Who needs buttons when you have divs?" },
  { name: "The Autoplay Banshee", taunt: "Sound on, everyone!" },
  { name: "The Tiny Target Troll", taunt: "Just tap more carefully." },
  { name: "The Color-Only Chameleon", taunt: "Red means bad. Everyone knows that." },
  { name: "The CAPTCHA Kraken", taunt: "Prove you're human. Squint harder." },
  { name: "The Timeout Titan", taunt: "Hurry up. Tick tock." },
  { name: "The Overlay Overlord", taunt: "One line of script fixes everything. Trust me." },
];

/** A boss fight is 3 rounds, using these levels (1st, 5th and 9th) of the rival's world. */
export const BOSS_ROUND_LEVELS = [0, 4, 8];

export const WORLD_COUNT = 10;
export const LEVELS_PER_WORLD = 10;

/** Index of the "boss" step inside a world (after levels 0–9). */
export const BOSS_STEP = LEVELS_PER_WORLD;

/** Level ids look like "writer-001" … "writer-100". */
export function levelId(hero, levelIndex) {
  return `${hero}-${String(levelIndex + 1).padStart(3, "0")}`;
}

/** Words for "a code mess", "a copy mess"… used in boss intros. */
export const MESS_WORD = { developer: "code", writer: "copy", designer: "design" };
