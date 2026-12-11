"use client";
/**
 * "Sign in to save" button and the sign-in dialog, or "Signed in as…"
 * with a Sign out button. Hidden entirely when Supabase isn't set up.
 */
import { useRef, useState } from "react";
import { useGame } from "@/components/GameProvider";
import { supabase, sendSignInLink } from "@/lib/supabase";
import Dialog from "@/components/Dialog";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AccountControls() {
  const { account } = useGame();
  const [dialogOpen, setDialogOpen] = useState(false);
  const signInButton = useRef(null);

  if (!supabase) return null;

  if (account) {
    return (
      <div className="account">
        <span>Signed in as <b>{account.email}</b></span>
        <button type="button" className="button button--secondary button--small" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <>
      <button ref={signInButton} type="button" className="button button--secondary button--small" onClick={() => setDialogOpen(true)}>
        Sign in to save
      </button>
      <Dialog open={dialogOpen} labelledBy="sign-in-title" onClose={() => { setDialogOpen(false); signInButton.current?.focus(); }}>
        <SignInForm onCancel={() => setDialogOpen(false)} />
      </Dialog>
    </>
  );
}

/** Email field + "Email me a sign-in link". No passwords to remember (WCAG 3.3.8). */
function SignInForm({ onCancel }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const inputRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError(value
        ? "That email looks like it's missing a piece, like the @ or the .com. Happens to the best of us."
        : "Pop your email in so I know where to send the link.");
      inputRef.current.focus();
      return;
    }
    setError("");
    setStatus("sending");
    const { error: sendError } = await sendSignInLink(value);
    setStatus(sendError ? "failed" : "sent");
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2 id="sign-in-title">Save your progress</h2>
      <p>Pop in your email and I'll send you a sign-in link. No password to remember. Open the link on this device and you're in.</p>

      <div className="field">
        <label className="field__label" htmlFor="email">Your email</label>
        {error && (
          <p className="field__error" id="email-error"><span aria-hidden="true">! </span>{error}</p>
        )}
        <input
          ref={inputRef}
          className="field__input"
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "email-error email-hint" : "email-hint"}
        />
        <span className="field__hint" id="email-hint">I only use it to sign you in and keep your progress. No newsletters.</span>
      </div>

      <div className="button-row">
        <button type="submit" className="button" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Email me a sign-in link"}
        </button>
        <button type="button" className="button button--secondary" onClick={onCancel}>Not now</button>
      </div>

      <div role="status">
        {status === "sent" && (
          <div className="finding finding--good">
            <p className="finding__title">Check your inbox ✓</p>
            <p>The link is on its way. Open it on this device. You can close this box and keep playing.</p>
          </div>
        )}
        {status === "failed" && (
          <div className="finding finding--bad">
            <p className="finding__title"><span aria-hidden="true">! </span>The link didn't send.</p>
            <p>That one's on me. Wait a minute and try again.</p>
          </div>
        )}
      </div>
    </form>
  );
}
