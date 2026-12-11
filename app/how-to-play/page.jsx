import PageHeading from "@/components/PageHeading";
import { MAX_HEARTS, POTION_HEALS, MAX_POTIONS, COINS_PER_FIND, FLAWLESS_BONUS } from "@/lib/game-rules";
import { asset } from "@/lib/paths";

export const metadata = { title: "How to play" };

/** One card per game idea. Icons are decorative, so they have empty alt text. */
const TIPS = [
  {
    title: "Spot the mess",
    text: "Each level is a picture of a web page, a phone app, a slide, or a code file, and it's a hot mess. Tap every part that would lock someone out. The count tells you how many to find.",
  },
  {
    icon: "heart", title: "Hearts",
    text: `You start each world with ${MAX_HEARTS} hearts. Tap something that's actually fine and you lose one. Run out and you're knocked out: drink a potion, or restart the world.`,
  },
  {
    icon: "potion", title: "Patch Potions",
    text: `Every bug needs a patch. A Patch Potion heals ${POTION_HEALS} hearts. Brew one by clearing 3 levels in a row with no wrong taps. Bosses drop them too. You can carry ${MAX_POTIONS}.`,
  },
  {
    icon: "key", title: "Hint keys",
    text: "Stuck? A hint key marks one problem for you. You earn one every 5 levels and from every boss chest.",
  },
  {
    icon: "coin", title: "Coins and streaks",
    text: `${COINS_PER_FIND} coins per find, plus ${FLAWLESS_BONUS} for a flawless level. Streaks of finds in a row earn bonus coins. Coins are bragging rights, honestly.`,
  },
  {
    icon: "invader", title: "Bosses",
    text: "Each world ends with a boss who brings 3 messes from another hero's world. Developers fight design bugs, designers fight copy, and writers fight code. Beat it for a treasure chest.",
  },
];

export default function HowToPlayPage() {
  return (
    <section className="how-to-play">
      <PageHeading>How to play</PageHeading>
      <div className="how-to-play__grid">
        {TIPS.map((tip) => (
          <article key={tip.title} className="tip-card">
            <h2 className="tip-card__title">
              {tip.icon && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img className="tip-card__icon" src={asset(`/images/pixel/${tip.icon}.svg`)} alt="" width="32" height="32" />
              )}
              {tip.title}
            </h2>
            <p>{tip.text}</p>
          </article>
        ))}
      </div>
      <p className="intro__note how-to-play__note">
        No timers, ever. Calm mode turns off confetti and other motion. In design levels, “Show picture
        descriptions” puts a written description under every picture. Every finding links to the W3C page
        that explains it. The letters on finds are S.C.H.I.T.: Sight, Cognition, Hearing, Interaction, Technology.
      </p>
    </section>
  );
}
