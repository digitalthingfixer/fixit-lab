"use client";
/** "Pick your hero": three cards, one per hero. */
import { useRouter } from "next/navigation";
import { useGame } from "@/components/GameProvider";
import { HEROES, WORLD_COUNT } from "@/lib/heroes";
import PageHeading from "@/components/PageHeading";
import { asset } from "@/lib/paths";

export default function HeroPicker() {
  const { game, dispatch, saveNote } = useGame();
  const router = useRouter();

  function pick(hero) {
    dispatch({ type: "pickHero", hero });
    router.push("/map/");
  }

  return (
    <section className="hero-picker">
      <div className="intro">
        <div className="intro__text">
          <p className="eyebrow">FIX-IT LAB · WCAG 2.2</p>
          <PageHeading>Pick your hero</PageHeading>
          <p className="intro__lead">
            Every hero gets 100 hot messes to fix, across 10 worlds. Spot what's broken, keep your
            hearts, and beat a boss at the end of each world. Bosses fight dirty: they bring problems
            from another hero's world.
          </p>
          <p className="intro__note" role="status">{saveNote}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="intro__portrait" src={asset("/images/stephy/waving.webp")} alt="Stephy waving hello" width="190" height="253" />
      </div>

      <div className="hero-picker__cards">
        {Object.entries(HEROES).map(([key, hero]) => {
          const isCurrent = game.hero === key;
          const bossesBeaten = Object.keys(game.heroes[key].bossesBeaten).length;
          return (
            <article key={key} className={`hero-card${isCurrent ? " hero-card--current" : ""}`}>
              <div className="hero-card__top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="hero-card__icon" src={hero.icon} alt="" width="64" height="64" />
                <h2 className="hero-card__name">{hero.name}</h2>
              </div>
              <p>{hero.pitch}</p>
              <p className="hero-card__meta">
                <b>Fixes {hero.fixes}.</b> {bossesBeaten} of {WORLD_COUNT} bosses beaten
                {isCurrent && " · playing now"}
              </p>
              <button
                type="button"
                className={`button hero-card__button${isCurrent || !game.hero ? "" : " button--secondary"}`}
                onClick={() => pick(key)}
              >
                Play as {hero.name}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
