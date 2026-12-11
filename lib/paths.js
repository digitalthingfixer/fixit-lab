/**
 * The site can live in a subfolder (like stephyhogan.com/fix-it-lab/).
 * Next.js adds that folder to links automatically, but not to plain
 * <img> tags, so wrap image paths with asset():
 *   asset("/images/pixel/key.svg") → "/fix-it-lab/images/pixel/key.svg"
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path) {
  return BASE_PATH + path;
}
