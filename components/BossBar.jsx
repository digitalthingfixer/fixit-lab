/** The boss's intro, taunt and health bar. */
import { HEROES, BOSSES, MESS_WORD } from "@/lib/heroes";
import Moment from "@/components/Moment";
import { asset } from "@/lib/paths";

export default function BossBar({ run, health }) {
  const boss = BOSSES[run.world];
  const rival = HEROES[run.hero].rival;
  const left = health - run.bossHits;

  return (
    <div className="boss-bar">
      <Moment mood="confident">
        <p>
          <b>{boss.name}</b> says “{boss.taunt}” This boss brought a {MESS_WORD[rival]} mess from
          the {HEROES[rival].name}'s world. Round {run.bossRound + 1} of 3.
        </p>
      </Moment>
      <div className="boss-bar__health">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="boss-bar__icon" src={asset("/images/pixel/invader.svg")} alt="" width="56" height="56" />
        <div className="boss-bar__meter">
          <div className="boss-bar__label"><span>{boss.name}</span><span>{left} of {health} HP</span></div>
          <div
            className="meter"
            role="progressbar"
            aria-label="Boss health"
            aria-valuemin={0}
            aria-valuemax={health}
            aria-valuenow={left}
            aria-valuetext={`${left} of ${health} HP left`}
          >
            <div className="meter__fill meter__fill--danger" style={{ width: `${(left / health) * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
