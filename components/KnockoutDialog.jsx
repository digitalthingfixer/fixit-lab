"use client";
/** Out of hearts: drink a Patch Potion, or restart the world. */
import { useGame } from "@/components/GameProvider";
import { POTION_HEALS } from "@/lib/game-rules";
import Dialog from "@/components/Dialog";
import Moment from "@/components/Moment";

export default function KnockoutDialog({ open }) {
  const { game, dispatch, announce } = useGame();
  const hasPotion = game.potions > 0;

  return (
    <Dialog open={open} labelledBy="knockout-title" canEscape={false}>
      <h2 id="knockout-title">Knocked out!</h2>
      <Moment mood="wincing">
        <p>
          {hasPotion
            ? `Out of hearts! You've got a Patch Potion in your bag. Drink it to heal ${POTION_HEALS} hearts and keep going, or restart this world fresh.`
            : "Out of hearts, and no potions left. Restart this world with full hearts. Everything you already fixed stays fixed on your map."}
        </p>
      </Moment>
      <div className="button-row">
        {hasPotion && (
          <button type="button" className="button" onClick={() => {
            dispatch({ type: "drinkPotion" });
            announce(`Glug glug. Patch Potion healed ${POTION_HEALS} hearts.`);
          }}>
            Drink a Patch Potion
          </button>
        )}
        <button type="button" className={`button${hasPotion ? " button--secondary" : ""}`} onClick={() => dispatch({ type: "restartWorld" })}>
          Restart this world
        </button>
      </div>
    </Dialog>
  );
}
