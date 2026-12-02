import { t, number } from "./i18n.js";
import { stage } from "./progression.js";
import { esc, icon, $ } from "./ui.js";
import { solo } from "./themes/solo.js";
let audioContext;
export const reduced = () =>
  localStorage.getItem("hunter.motion") === "on" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
// Call directly in the click handler, before the first network await (Safari autoplay).
export function armSound() {
  if (localStorage.getItem("hunter.sound") === "off") return;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    audioContext ??= new C();
    audioContext.resume().catch(() => {});
  } catch {}
}
export function playSound(major) {
  if (localStorage.getItem("hunter.sound") === "off" || !audioContext) return;
  const ac = audioContext;
  try {
    [...solo.sound.notes, ...(major ? [solo.sound.majorNote] : [])].forEach(
      (freq, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.connect(g);
        g.connect(ac.destination);
        o.type = "sine";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0, ac.currentTime + i * 0.1);
        g.gain.linearRampToValueAtTime(0.08, ac.currentTime + i * 0.1 + 0.02);
        g.gain.exponentialRampToValueAtTime(
          0.001,
          ac.currentTime + i * 0.1 + 0.5,
        );
        o.start(ac.currentTime + i * 0.1);
        o.stop(ac.currentTime + i * 0.1 + 0.6);
      },
    );
  } catch {}
}
export async function energyToHero(event) {
  if (reduced()) return;
  const node = $(`[data-skill="${event.payload.skill}"]`),
    hero = $(".hero-art");
  if (!node || !hero) return;
  node.classList.add("node-award");
  setTimeout(() => node.classList.remove("node-award"), 1700);
  const a = node.getBoundingClientRect(),
    b = hero.getBoundingClientRect();
  const dot = document.createElement("i");
  dot.className = "energy-travel";
  document.body.append(dot);
  try {
    await dot.animate(
      [
        {
          left: a.x + a.width / 2 + "px",
          top: a.y + a.height / 2 + "px",
          opacity: 1,
          transform: "scale(.5)",
        },
        {
          left: b.x + b.width / 2 + "px",
          top: b.y + b.height * 0.5 + "px",
          opacity: 1,
          transform: "scale(2)",
        },
        {
          left: b.x + b.width / 2 + "px",
          top: b.y + b.height * 0.5 + "px",
          opacity: 0,
          transform: "scale(5)",
        },
      ],
      { duration: 650, easing: "ease-in" },
    ).finished;
  } finally {
    dot.remove();
  }
}
export function rewardPresentation(e, skillLabel, titleLabel) {
  const p = e.payload;
  const major = p.new_rank !== p.old_rank || p.new_level > p.old_level;
  const title =
    e.kind === "skill_unlocked"
      ? t("unlocked")
      : e.kind === "title_unlocked"
        ? t("titleUp")
        : e.kind === "correction"
          ? t("correction")
          : e.kind === "theme_changed"
            ? t("themeChanged")
            : p.new_rank !== p.old_rank
              ? t("rankUp")
              : p.new_level > p.old_level
                ? t("heroLevel")
                : p.new_skill_level > p.old_skill_level
                  ? t("skillUp")
                  : t("xpAward");
  return {
    major,
    html: `<div class="reward-scene ${major ? "major" : ""}"><div class="reward-rings"></div>${major ? `<div class="reward-character stage-${stage(p.new_level || 1)}" role="img" aria-label="${esc(t("rank." + p.new_rank))}"></div>` : `<div class="reward-glyph">${icon(e.kind === "title_unlocked" ? "star" : e.kind === "skill_unlocked" ? "rune" : "spark")}</div>`}<div class="eyebrow">${t("system")}</div><h2>${title}</h2><strong>${p.delta !== undefined ? `${p.delta >= 0 ? "+" : ""}${number(p.delta)} XP` : p.title ? esc(titleLabel) : esc(skillLabel)}</strong>${p.new_level ? `<p>${t("level")} ${p.old_level} → ${p.new_level} · ${t("rank")} ${p.new_rank}</p>` : ""}${p.new_skill_level > p.old_skill_level ? `<p>${t("skillUp")}: ${p.new_skill_level}</p>` : ""}<button class="primary" id="ack">${t("skip")}</button></div>`,
  };
}
