import { createClient } from "@supabase/supabase-js";
export const db = createClient(
  "https://opufwbpkuofxhfmlqhqq.supabase.co",
  "sb_publishable_9GUcLyV1elRRfrxb29n2sg_vYtdTr3L",
  {
    auth: {
      storageKey: "hunter.admin.auth",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);
export const token = (p) => localStorage.getItem("hunter.device." + p);
export function makeToken(p) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const value = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  localStorage.setItem("hunter.device." + p, value);
  return value;
}
export async function api(action, body = {}, id = null) {
  const { data, error } = await db.rpc("hunter_api", {
    action,
    body,
    device_token: body.profile_id ? token(body.profile_id) : null,
    request_id: id,
  });
  if (error) throw error;
  return data;
}
// A retry after a lost response reuses the same request id for the same exact operation.
export async function mutate(action, body = {}) {
  const key = "hunter.retry." + action;
  const fingerprint = JSON.stringify(body);
  let pending;
  try {
    pending = JSON.parse(sessionStorage.getItem(key));
  } catch {}
  if (!pending || pending.fingerprint !== fingerprint)
    pending = { fingerprint, id: crypto.randomUUID() };
  sessionStorage.setItem(key, JSON.stringify(pending));
  try {
    const result = await api(action, body, pending.id);
    sessionStorage.removeItem(key);
    return result;
  } catch (e) {
    if (!/fetch|network|timeout/i.test(e.message || ""))
      sessionStorage.removeItem(key);
    throw e;
  }
}
