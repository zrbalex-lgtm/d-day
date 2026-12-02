import { solo } from "./themes/solo.js";
export function xp(x, y, max) {
  if (
    ![x, y, max].every(Number.isInteger) ||
    y <= 0 ||
    max <= 0 ||
    x < 0 ||
    x > y
  )
    throw Error("invalid_result");
  return Math.floor((2 * max * x + y) / (2 * y));
}
export function progress(total, step, max = 100) {
  const level = Math.min(max, 1 + Math.floor(Math.max(0, total) / step));
  return {
    level,
    total,
    remaining: level === max ? null : step - (total % step),
    current: level === max ? step : total % step,
    percent: level === max ? 100 : ((total % step) / step) * 100,
  };
}
export const ranks = [
  ["E", 1],
  ["D", 6],
  ["C", 11],
  ["B", 21],
  ["A", 36],
  ["S", 51],
  ["S+", 76],
  ["Monarch", 100],
];
export const rank = (level) =>
  [...ranks].reverse().find(([, n]) => level >= n)[0];
export const stage = (level) =>
  [...solo.stages].reverse().find((s) => level >= s.level).index;
export const leaders = (skills) =>
  [...skills]
    .sort((a, b) => b.xp - a.xp || a.id.localeCompare(b.id))
    .filter((s) => s.xp > 0)
    .slice(0, 2);
export function themeEligible(
  {
    theme_at,
    theme_count = 0,
    theme_days = 7,
    theme_tasks = 10,
    theme_mode = "OR",
  },
  count,
  now = Date.now(),
) {
  if (!theme_at) return true;
  let a = now - Date.parse(theme_at) >= theme_days * 86400000,
    b = count - theme_count >= theme_tasks;
  return theme_mode === "AND" ? a && b : a || b;
}
