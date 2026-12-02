import test from "node:test";
import assert from "node:assert/strict";
import {
  xp,
  progress,
  rank,
  stage,
  themeEligible,
  leaders,
} from "../src/progression.js";
import { dictionaries } from "../src/i18n.js";
import { readFileSync } from "node:fs";
test("partial awards use differences of rounded totals", () => {
  assert.equal(xp(6, 8, 40), 30);
  assert.equal(xp(8, 8, 40) - xp(6, 8, 40), 10);
  assert.equal(xp(1, 8, 20), 3);
  assert.equal(xp(2, 8, 20) - xp(1, 8, 20), 2);
  assert.equal(xp(8, 8, 40) - xp(8, 8, 40), 0);
});
test("invalid scores are rejected", () => {
  for (const a of [
    [-1, 8, 40],
    [9, 8, 40],
    [1.5, 8, 40],
    [1, 0, 40],
    [1, 8, 0],
  ])
    assert.throws(() => xp(...a));
});
test("level and rank boundaries, carry and cap", () => {
  for (const [total, lvl] of [
    [0, 1],
    [149, 1],
    [150, 2],
    [750, 6],
    [1500, 11],
    [3000, 21],
    [5250, 36],
    [7500, 51],
    [11250, 76],
    [14850, 100],
    [100000, 100],
  ])
    assert.equal(progress(total, 150).level, lvl);
  assert.equal(progress(151, 150).current, 1);
  assert.equal(progress(14850, 150).remaining, null);
  assert.equal(progress(100000, 100, 50).level, 50);
  assert.equal(rank(5), "E");
  assert.equal(rank(6), "D");
  assert.equal(rank(99), "S+");
  assert.equal(rank(100), "Monarch");
  assert.equal(stage(36), 1);
  assert.equal(stage(76), 2);
});
test("theme OR and AND, time threshold and first choice", () => {
  const p = { theme_at: "2026-01-01T00:00:00Z", theme_count: 4 };
  const d = Date.parse("2026-01-02T00:00:00Z");
  assert.equal(themeEligible(p, 13, d), false);
  assert.equal(themeEligible(p, 14, d), true);
  assert.equal(themeEligible({ ...p, theme_mode: "AND" }, 14, d), false);
  assert.equal(themeEligible(p, 4, Date.parse("2026-01-08T00:00:00Z")), true);
  assert.equal(themeEligible({}, 0), true);
});
test("stable tie breaking and empty hero description", () => {
  assert.deepEqual(
    leaders([
      { id: "russian", xp: 40 },
      { id: "math", xp: 40 },
    ]).map((s) => s.id),
    ["math", "russian"],
  );
  assert.deepEqual(leaders([{ id: "math", xp: 0 }]), []);
});
test("all locale keys are complete and Swiss German has no eszett", () => {
  for (const l of ["ru", "de", "en"]) {
    assert.deepEqual(
      Object.keys(dictionaries[l]),
      Object.keys(dictionaries.ru),
    );
    for (const [k, v] of Object.entries(dictionaries[l]))
      assert.ok(typeof v === "string" && v.trim(), `${l}:${k}`);
  }
  assert.ok(!Object.values(dictionaries.de).join("").includes("ß"));
});
test("literal translation keys in UI exist", () => {
  for (const f of ["player", "admin", "ui", "events"]) {
    const code = readFileSync(
      new URL(`../src/${f}.js`, import.meta.url),
      "utf8",
    );
    for (const [, key] of code.matchAll(/\bt\(["']([^"']+)["']\)/g))
      assert.ok(key in dictionaries.ru, `${f}: ${key}`);
  }
});
test("browser bundles contain no secret/server key", () => {
  for (const f of ["player", "admin"]) {
    const code = readFileSync(
      new URL(`../assets/${f}.js`, import.meta.url),
      "utf8",
    );
    assert.ok(!/sb_secret_[a-zA-Z0-9_-]+/.test(code));
    assert.ok(!code.includes("SUPABASE_SERVICE_ROLE_KEY"));
  }
});
