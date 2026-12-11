/**
 * The rules of the game, as one "reducer": a pure function that takes the
 * current game state plus an action ("the player tapped part 3") and returns
 * the new state. No screen code lives here, which keeps the rules easy to
 * read and test.
 */
import {
  HEROES, HERO_KEYS, WORLD_COUNT, LEVELS_PER_WORLD, BOSS_STEP, levelId,
} from "@/lib/heroes";

/* ---------- Tunable numbers ---------- */
export const MAX_HEARTS = 5;
export const MAX_POTIONS = 3;
export const MAX_HINT_KEYS = 5;
export const POTION_HEALS = 2;          // hearts per Patch Potion
export const COINS_PER_FIND = 10;
export const STREAK_BONUS = 5;          // extra coins per find on a 3+ find streak
export const FLAWLESS_BONUS = 5;        // coins for a level with no wrong taps
export const FLAWLESS_FOR_POTION = 3;   // flawless levels in a row brew a potion
export const CLEARS_FOR_HINT_KEY = 5;   // every 5th cleared level gives a hint key
export const BOSS_CHEST_COINS = 50;

/* ---------- Starting state ---------- */

/** Progress for one hero. */
function newHeroProgress() {
  return {
    unlockedWorld: 0,   // highest world index (0–9) the player may enter
    clearedLevels: {},  // { "writer-001": true, … }
    bossesBeaten: {},   // { 0: true, … } keyed by world index
  };
}

/** A brand-new player. */
export function newGame() {
  return {
    hero: null,            // "writer" | "developer" | "designer"
    coins: 0,
    potions: 1,
    hintKeys: 1,
    hearts: MAX_HEARTS,
    flawlessInARow: 0,
    levelsCleared: 0,
    findStreak: 0,
    heroes: Object.fromEntries(HERO_KEYS.map((h) => [h, newHeroProgress()])),
    run: null,             // the world currently being played (see newRun)
  };
}

/** A fresh attempt at one level (or one boss round). */
function freshLevelState() {
  return {
    found: {},          // { partIndex: true } problems found
    checked: {},        // { partIndex: true } fine parts tapped by mistake
    wrongTaps: 0,
    hintPart: null,     // part index the hint key is pointing at
    isCleared: false,
    rewards: [],        // short sentences shown on the "cleared" card
  };
}

function newRun(hero, world, step) {
  return { hero, world, step, bossRound: 0, bossHits: 0, lastEvent: null, ...freshLevelState() };
}

/* ---------- Loading saved data safely ---------- */

const wholeNumber = (n, max) =>
  Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0;

/**
 * Takes anything (from localStorage or the database) and returns a valid
 * game state. Bad or missing values fall back to safe defaults.
 */
export function cleanSavedGame(saved) {
  const game = newGame();
  if (!saved || typeof saved !== "object") return game;

  game.hero = HEROES[saved.hero] ? saved.hero : null;
  game.coins = wholeNumber(saved.coins, 1e9);
  game.potions = wholeNumber(saved.potions ?? 1, MAX_POTIONS);
  game.hintKeys = wholeNumber(saved.hintKeys ?? 1, MAX_HINT_KEYS);
  game.hearts = wholeNumber(saved.hearts ?? MAX_HEARTS, MAX_HEARTS);
  game.flawlessInARow = wholeNumber(saved.flawlessInARow, 1e6);
  game.levelsCleared = wholeNumber(saved.levelsCleared, 1e6);
  game.findStreak = wholeNumber(saved.findStreak, 1e6);

  for (const hero of HERO_KEYS) {
    const s = saved.heroes?.[hero];
    if (!s) continue;
    game.heroes[hero] = {
      unlockedWorld: wholeNumber(s.unlockedWorld, WORLD_COUNT - 1),
      clearedLevels: onlyTrue(s.clearedLevels),
      bossesBeaten: onlyTrue(s.bossesBeaten),
    };
  }

  const r = saved.run;
  if (r && HEROES[r.hero] && Number.isInteger(r.world) && r.world >= 0 && r.world < WORLD_COUNT
      && Number.isInteger(r.step) && r.step >= 0 && r.step <= BOSS_STEP) {
    game.run = {
      ...newRun(r.hero, r.world, r.step),
      bossRound: wholeNumber(r.bossRound, 2),
      bossHits: wholeNumber(r.bossHits, 99),
      found: onlyTrue(r.found),
      checked: onlyTrue(r.checked),
      wrongTaps: wholeNumber(r.wrongTaps, 99),
      isCleared: Boolean(r.isCleared),
      rewards: Array.isArray(r.rewards) ? r.rewards.filter((x) => typeof x === "string") : [],
    };
  }
  return game;
}

function onlyTrue(obj) {
  const out = {};
  if (obj && typeof obj === "object") for (const k in obj) if (obj[k]) out[String(k)] = true;
  return out;
}

/** When a guest signs in, keep whichever progress went further. */
export function mergeGames(account, guest) {
  const merged = structuredClone(account);
  for (const hero of HERO_KEYS) {
    const a = merged.heroes[hero], g = guest.heroes[hero];
    a.unlockedWorld = Math.max(a.unlockedWorld, g.unlockedWorld);
    Object.assign(a.clearedLevels, g.clearedLevels);
    Object.assign(a.bossesBeaten, g.bossesBeaten);
  }
  merged.coins = Math.max(merged.coins, guest.coins);
  merged.levelsCleared = Math.max(merged.levelsCleared, guest.levelsCleared);
  merged.hero ??= guest.hero;
  merged.run ??= guest.run;
  return merged;
}

/* ---------- Small questions about the state ---------- */

export const isBossStep = (run) => run?.step === BOSS_STEP;

export const problemCount = (level) => level.parts.filter((p) => p.isProblem).length;

/** How many levels of a hero's world are cleared (0–10). */
export function clearedInWorld(game, hero, world) {
  let count = 0;
  for (let i = 0; i < LEVELS_PER_WORLD; i++) {
    if (game.heroes[hero].clearedLevels[levelId(hero, world * LEVELS_PER_WORLD + i)]) count++;
  }
  return count;
}

/* ---------- The reducer ---------- */

let eventCounter = 0;
/** Attach a "something just happened" note that the screen can react to. */
const withEvent = (run, event) => ({ ...run, lastEvent: { id: ++eventCounter, ...event } });

export function gameReducer(game, action) {
  switch (action.type) {
    /** Replace everything, e.g. after loading from the account. */
    case "load":
      return action.game;

    case "pickHero":
      return { ...game, hero: action.hero };

    /** Enter a world: jump to the first level not yet cleared, with full hearts. */
    case "startWorld": {
      const { hero } = game;
      const progress = game.heroes[hero];
      let step = 0;
      while (step < LEVELS_PER_WORLD
        && progress.clearedLevels[levelId(hero, action.world * LEVELS_PER_WORLD + step)]) step++;
      if (step === LEVELS_PER_WORLD && progress.bossesBeaten[action.world]) step = 0; // replaying
      return { ...game, hearts: MAX_HEARTS, run: newRun(hero, action.world, step) };
    }

    /** The player tapped a part of the mockup. `action.level` is the level on screen. */
    case "tapPart":
      return tapPart(game, action.level, action.partIndex);

    /** Move on from a cleared level (or boss round). */
    case "nextLevel": {
      const run = { ...game.run, ...freshLevelState(), lastEvent: null };
      if (isBossStep(game.run)) run.bossRound += 1;
      else {
        run.step += 1;
        if (run.step === BOSS_STEP) { run.bossRound = 0; run.bossHits = 0; }
      }
      return { ...game, run };
    }

    case "drinkPotion":
      if (!game.potions || game.hearts >= MAX_HEARTS) return game;
      return {
        ...game,
        potions: game.potions - 1,
        hearts: Math.min(MAX_HEARTS, game.hearts + POTION_HEALS),
      };

    /** Spend a hint key to point at one problem not found yet. */
    case "useHintKey": {
      const { run } = game;
      if (!run || !game.hintKeys || run.isCleared) return game;
      const index = action.level.parts.findIndex((p, i) => p.isProblem && !run.found[i]);
      if (index < 0) return game;
      return {
        ...game,
        hintKeys: game.hintKeys - 1,
        run: withEvent({ ...run, hintPart: index }, { type: "hint", partIndex: index }),
      };
    }

    /** Knocked out and chose to start the world over. Cleared levels stay cleared. */
    case "restartWorld":
      return { ...game, hearts: MAX_HEARTS, run: newRun(game.run.hero, game.run.world, 0) };

    case "resetEverything":
      return newGame();

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

/* ---------- Tapping ---------- */

function tapPart(game, level, partIndex) {
  const run = game.run;
  const part = level.parts[partIndex];

  // Tapping something already tapped just shows its note again.
  if (run.found[partIndex]) return { ...game, run: withEvent(run, { type: "reviewFound", partIndex }) };
  if (run.checked[partIndex]) return { ...game, run: withEvent(run, { type: "reviewFine", partIndex }) };
  if (run.isCleared) return game;

  if (part.isProblem) {
    const findStreak = game.findStreak + 1;
    const coinsEarned = COINS_PER_FIND + (findStreak >= 3 ? STREAK_BONUS : 0);
    let next = {
      ...game,
      findStreak,
      coins: game.coins + coinsEarned,
      run: {
        ...run,
        found: { ...run.found, [partIndex]: true },
        bossHits: isBossStep(run) ? run.bossHits + 1 : run.bossHits,
      },
    };
    const allFound = Object.keys(next.run.found).length === problemCount(level);
    if (allFound) next = clearLevel(next, level);
    next.run = withEvent(next.run, { type: "found", partIndex, coinsEarned, levelCleared: allFound });
    return next;
  }

  // A fine part: lose a heart.
  const hearts = Math.max(0, game.hearts - 1);
  return {
    ...game,
    hearts,
    findStreak: 0,
    run: withEvent(
      { ...run, checked: { ...run.checked, [partIndex]: true }, wrongTaps: run.wrongTaps + 1 },
      { type: "wrong", partIndex, knockedOut: hearts === 0 },
    ),
  };
}

/** Everything that happens when the last problem in a level is found. */
function clearLevel(game, level) {
  const run = { ...game.run, isCleared: true };
  const boss = isBossStep(run);
  const finalBossRound = boss && run.bossRound === 2;
  const rewards = [];
  let { coins, potions, hintKeys, flawlessInARow, levelsCleared } = game;
  const heroes = structuredClone(game.heroes);
  const progress = heroes[run.hero];

  // Flawless bonus (normal levels, and the boss as a whole on its last round).
  if (!boss || finalBossRound) {
    if (run.wrongTaps === 0) {
      coins += FLAWLESS_BONUS;
      flawlessInARow += 1;
      rewards.push(`Flawless! +${FLAWLESS_BONUS} coins.`);
      if (flawlessInARow % FLAWLESS_FOR_POTION === 0) {
        if (potions < MAX_POTIONS) {
          potions += 1;
          rewards.push("Three flawless in a row: you brewed a Patch Potion!");
        } else rewards.push("Three flawless in a row! Your potion bag is full.");
      }
    } else flawlessInARow = 0;
  }

  if (!boss) {
    progress.clearedLevels[level.id] = true;
    levelsCleared += 1;
    if (levelsCleared % CLEARS_FOR_HINT_KEY === 0 && hintKeys < MAX_HINT_KEYS) {
      hintKeys += 1;
      rewards.push("You found a hint key!");
    }
  }

  // Beating the boss opens the treasure chest and the next world.
  if (finalBossRound) {
    progress.bossesBeaten[run.world] = true;
    if (run.world < WORLD_COUNT - 1) progress.unlockedWorld = Math.max(progress.unlockedWorld, run.world + 1);
    coins += BOSS_CHEST_COINS;
    potions = Math.min(MAX_POTIONS, potions + 1);
    hintKeys = Math.min(MAX_HINT_KEYS, hintKeys + 1);
  }

  return { ...game, coins, potions, hintKeys, flawlessInARow, levelsCleared, heroes, run: { ...run, rewards } };
}
