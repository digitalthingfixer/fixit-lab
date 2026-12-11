"use client";
/** Calm mode: no confetti, no shaking, no animation. Starts on if the device asks for less motion. */
import { useGame } from "@/components/GameProvider";

export default function CalmToggle() {
  const { isCalm, setCalm, announce } = useGame();

  function toggle() {
    setCalm(!isCalm);
    announce(isCalm ? "Calm mode off. Confetti is back." : "Calm mode on. No confetti or motion.");
  }

  return (
    <button type="button" className="button button--secondary button--small" onClick={toggle}>
      Calm mode: {isCalm ? "on" : "off"}
    </button>
  );
}
