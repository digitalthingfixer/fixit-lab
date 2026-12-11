/**
 * Stephy's character art with a speech bubble: the game's "host".
 * `mood` picks the picture.
 */
const MOODS = {
  waving: "Stephy waving hello",
  laughing: "Stephy laughing",
  squee: "Stephy squealing with joy",
  thinking: "Stephy thinking, chin in hand",
  wincing: "Stephy wincing",
  confident: "Stephy looking confident, arms crossed",
  wellactually: "Stephy raising a finger, well actually",
};

export default function Moment({ mood = "laughing", children }) {
  return (
    <div className="moment">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="moment__portrait" src={`/images/stephy/${mood}.webp`} alt={MOODS[mood]} width="96" height="120" />
      <div className="moment__bubble">{children}</div>
    </div>
  );
}
