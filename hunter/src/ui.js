import { t, lang, number } from "./i18n.js";
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const button = (label, attrs = "") =>
  `<button ${attrs}>${esc(label)}</button>`;
export const input = (key, label, type = "text", value = "", attrs = "") =>
  `<label>${esc(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
export const select = (key, label, options, value) =>
  `<label>${esc(label)}<select name="${key}">${options.map(([id, n]) => `<option value="${esc(id)}" ${String(value) === String(id) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
export const languages = (key = "language", value = lang) =>
  select(
    key,
    t("language"),
    [
      ["ru", "Русский"],
      ["de", "Deutsch"],
      ["en", "English"],
    ],
    value,
  );
export const bar = (p) =>
  `<div class="progress" role="progressbar" aria-label="XP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.percent}"><i style="width:${p.percent}%"></i></div><div class="bar-caption"><span>${p.remaining === null ? t("maxLevel") : number(p.current) + " / " + number(p.current + p.remaining) + " XP"}</span><span>${p.remaining === null ? "" : number(p.remaining) + " XP · " + t("nextLevel")}</span></div>`;
export function icon(key) {
  const paths = {
    number: "M8 3 6 21M18 3l-2 18M3 9h18M2 15h18",
    rune: "M12 2v20M12 2l7 6-7 5M12 13l-6-5",
    book: "M12 5C7 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-4-2-9 1v15",
    flame:
      "M12 2c1 6 8 7 8 13a8 8 0 0 1-16 0c0-4 3-6 5-8-1 5 2 7 3 7 3-4 0-8 0-12",
    compass: "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M16 8l-3 5-5 3 3-5z",
    bolt: "M13 2 4 14h7l-1 8 10-13h-7z",
    star: "m12 2 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
    spark: "M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9z",
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key] || paths.spark}"/></svg>`;
}
export function toast(message, error = false) {
  let el = $("#toast");
  el.textContent = message;
  el.className = "toast visible" + (error ? " error" : "");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (el.className = "toast"), 6500);
}
export function dialog(content) {
  const d = $("#dialog");
  d.innerHTML = `<div class="dialog-head"><span>${t("system")}</span><button class="icon-button" id="close-dialog" aria-label="${t("close")}">×</button></div>${content}`;
  d.showModal();
  $("#close-dialog").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
  return d;
}
export const values = (form) => Object.fromEntries(new FormData(form));
export function numeric(data, ...keys) {
  keys.forEach((k) => (data[k] = Number(data[k])));
  return data;
}
