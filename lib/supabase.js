/**
 * Supabase (optional): magic-link sign-in and saving progress to an account.
 *
 * If the two NEXT_PUBLIC_ settings aren't filled in, `supabase` is null and
 * the game simply saves in the browser. See README.md to switch accounts on.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true },
      })
    : null;

/** Load this player's saved game, or null if they have none yet. */
export async function loadAccountGame(userId) {
  const { data, error } = await supabase
    .from("progress").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data?.data ?? null;
}

/** Save this player's game (one row per player, protected by row level security). */
export async function saveAccountGame(userId, game) {
  const { error } = await supabase
    .from("progress")
    .upsert({ user_id: userId, data: game, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Email a one-click sign-in link that brings the player back to this page. */
export function sendSignInLink(email) {
  return supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname },
  });
}
