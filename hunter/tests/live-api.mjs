// Read-only checks against the actual public HTTP API. No secrets or fixtures required.
import assert from "node:assert/strict";
const url = "https://opufwbpkuofxhfmlqhqq.supabase.co/rest/v1/rpc/hunter_api";
const headers = {
  "Content-Type": "application/json",
  apikey: "sb_publishable_9GUcLyV1elRRfrxb29n2sg_vYtdTr3L",
};
async function call(action, body = {}, extra = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ action, body, ...extra }),
  });
  return { status: response.status, data: await response.json() };
}
const profiles = await call("profiles");
assert.equal(profiles.status, 200);
assert.ok(profiles.data.length > 0);
for (const p of profiles.data) {
  assert.deepEqual(Object.keys(p).sort(), ["id", "language", "name"]);
  const s = await call("state", { profile_id: p.id });
  assert.equal(s.status, 200);
  for (const secret of [
    "token_hash",
    "admin_note",
    "actor",
    "user_id",
    "email",
  ])
    assert.ok(!JSON.stringify(s.data).includes('"' + secret + '"'));
}
const attacks = await Promise.all(
  [
    "admin_state",
    "admin_profile",
    "admin_decide",
    "admin_rules",
    "admin_device",
  ].map((a) => call(a, {}, { request_id: crypto.randomUUID() })),
);
for (const a of attacks) {
  assert.ok(a.status >= 400);
  assert.equal(a.data.message, "forbidden");
}
const denied = await call(
  "settings",
  { profile_id: profiles.data[0].id, language: "en" },
  { device_token: "not-a-real-device", request_id: crypto.randomUUID() },
);
assert.ok(denied.status >= 400);
assert.equal(denied.data.message, "device_required");
console.log(
  "PASS: live public projection and 6 unauthorized mutations rejected",
);
