/**
 * Checks every level file before you publish:  npm run check-levels
 *
 * It makes sure each level has the fields the game needs, at least one
 * problem, and that every problem points to a real WCAG criterion.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("content");
const criteria = JSON.parse(fs.readFileSync(path.join(root, "wcag-criteria.json"), "utf8"));
const LETTERS = ["S", "C", "H", "I", "T"];
const FRAMES = ["browser", "phone", "slide", "editor"];
const problems = [];

for (const hero of ["writer", "developer", "designer"]) {
  const folder = path.join(root, "levels", hero);
  for (const file of fs.readdirSync(folder).filter((f) => f.endsWith(".json")).sort()) {
    const where = `${hero}/${file}`;
    let level;
    try {
      level = JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
    } catch (error) {
      problems.push(`${where}: isn't valid JSON (${error.message})`);
      continue;
    }
    for (const field of ["id", "hero", "frame", "brand", "title", "prompt", "parts"]) {
      if (!(field in level)) problems.push(`${where}: missing "${field}"`);
    }
    if (!FRAMES.includes(level.frame)) problems.push(`${where}: frame must be one of ${FRAMES.join(", ")}`);
    if (!level.parts?.some((part) => part.isProblem)) problems.push(`${where}: needs at least one problem`);

    level.parts?.forEach((part, i) => {
      const at = `${where} part ${i + 1}`;
      if (!part.code && !part.picture && !part.text) problems.push(`${at}: needs "code", "picture" or "text"`);
      if (part.picture && !part.description) problems.push(`${at}: a picture needs a "description"`);
      if (part.isProblem) {
        if (!criteria[part.criterion]) problems.push(`${at}: unknown WCAG criterion "${part.criterion}"`);
        if (!LETTERS.includes(part.letter)) problems.push(`${at}: letter must be one of ${LETTERS.join(", ")}`);
        if (!part.why || !part.fix) problems.push(`${at}: a problem needs "why" and "fix"`);
      } else if (!part.whyItsFine) {
        problems.push(`${at}: a fine part needs "whyItsFine"`);
      }
    });
  }
}

if (problems.length) {
  console.error(`Found ${problems.length} thing(s) to fix:\n- ` + problems.join("\n- "));
  process.exit(1);
}
console.log("All levels look good.");
