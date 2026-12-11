"use client";
/**
 * A modal dialog built on the native <dialog> element, which already traps
 * focus and closes on Escape. Open it with the `open` prop.
 * `onClose` runs when it closes for any reason (button, Escape…).
 * Set `canEscape={false}` when the player must pick a button.
 */
import { useEffect, useRef } from "react";

export default function Dialog({ open, onClose, labelledBy, canEscape = true, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={labelledBy}
      onClose={onClose}
      onCancel={(event) => { if (!canEscape) event.preventDefault(); }}
    >
      {children}
    </dialog>
  );
}
