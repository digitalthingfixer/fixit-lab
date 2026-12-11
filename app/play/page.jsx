import { getAllLevels } from "@/lib/levels";
import PlayScreen from "@/components/PlayScreen";

export const metadata = { title: "Play" };

/**
 * The game screen. Levels are read from /content at build time and handed
 * to the screen. All three heroes' levels are needed, because bosses borrow
 * levels from another hero.
 */
export default function PlayPage() {
  return <PlayScreen levels={getAllLevels()} />;
}
