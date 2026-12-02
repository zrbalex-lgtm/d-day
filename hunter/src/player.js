import {
  reduced,
  armSound,
  playSound,
  energyToHero,
  rewardPresentation,
} from "./events.js";
import { solo } from "./themes/solo.js";
import { api, mutate, token, makeToken } from "./api.js";
import {
  t,
  lang,
  setLanguage,
  number,
  date,
  name,
  skillName,
  errorText,
} from "./i18n.js";
import { progress, rank, stage, leaders, ranks } from "./progression.js";
import {
  esc,
  $,
  $$,
  button,
  input,
  languages,
  bar,
  icon,
  toast,
  dialog,
  values,
} from "./ui.js";
import { xp } from "./progression.js";
let state = null,
  profileID = null,
  selected = null,
  tab = "hero",
  generation = 0,
  polling = false;
const app = $("#app");
$("#dialog").addEventListener("close", () => {
  if (state) render();
});
setLanguage(
  localStorage.getItem("hunter.language") || navigator.language.slice(0, 2),
);
function chrome() {
  return `<header class="topbar"><a class="brand" href="./"><span class="brand-mark">${icon("spark")}</span>HUNTER<span class="brand-sub">${t("system")}</span></a><div class="top-actions"><span class="connection-dot" title="${t("system")}"></span><button id="profiles">${t("profiles")}</button><button id="settings" class="icon-button" aria-label="${t("settings")}">⚙</button></div></header>`;
}
function chromeEvents() {
  if ($("#profiles"))
    $("#profiles").onclick = () => {
      history.pushState({}, "", location.pathname);
      showProfiles();
    };
  if ($("#settings")) $("#settings").onclick = settings;
}
async function showProfiles() {
  const epoch = ++generation;
  state = null;
  profileID = null;
  selected = null;
  setLanguage(
    localStorage.getItem("hunter.language") || navigator.language.slice(0, 2),
  );
  app.innerHTML = chrome() + `<div class="loading">${t("loading")}</div>`;
  chromeEvents();
  try {
    const profiles = await api("profiles");
    if (epoch !== generation) return;
    app.innerHTML =
      chrome() +
      `<main class="choose"><div class="eyebrow">${t("system")}</div><h1>${t("choose")}</h1><p class="muted">${t("chooseHint")}</p><div class="profile-grid">${profiles.map((p) => `<button class="profile-card" data-profile="${p.id}"><div class="mini-hero"></div><span>${esc(p.name)}</span><small>${t("enter")} →</small></button>`).join("") || `<p>${t("emptyProfiles")}</p>`}</div><div class="choose-footer">${languages()}<a href="admin/">${t("admin")} ↗</a></div></main>`;
    chromeEvents();
    $$("[data-profile]").forEach(
      (b) => (b.onclick = () => loadProfile(b.dataset.profile)),
    );
    $("select[name=language]").onchange = (e) => {
      localStorage.setItem("hunter.language", e.target.value);
      showProfiles();
    };
  } catch (e) {
    fail(e, showProfiles);
  }
}
async function loadProfile(id) {
  const epoch = ++generation;
  state = null;
  profileID = id;
  selected = null;
  tab = "hero";
  app.innerHTML = `<div class="loading">HUNTER · ${t("loading")}</div>`;
  try {
    const data = await api("state", { profile_id: id });
    if (epoch !== generation) return;
    state = data;
    setLanguage(state.profile.language);
    localStorage.setItem("hunter.language", lang);
    history.replaceState({}, "", location.pathname + "?profile=" + id);
    render();
  } catch (e) {
    if (epoch === generation) fail(e, () => loadProfile(id));
  }
}
function fail(e, retry) {
  app.innerHTML = `<main class="error-page"><h1>HUNTER</h1><p>${esc(errorText(e))}</p><button id="retry">${t("retry")}</button><a href="./">${t("profiles")}</a></main>`;
  $("#retry").onclick = retry;
}
async function refresh() {
  if (!profileID || polling) return;
  polling = true;
  const epoch = generation;
  try {
    const data = await api("state", { profile_id: profileID });
    if (epoch !== generation) return;
    if (JSON.stringify(data) !== JSON.stringify(state)) {
      state = data;
      setLanguage(state.profile.language);
      if (!$("#dialog").open && !document.activeElement?.closest("form"))
        render();
    }
    $(".connection-dot")?.classList.remove("offline");
  } catch {
    $(".connection-dot")?.classList.add("offline");
  } finally {
    polling = false;
  }
}
function render() {
  if (!state) return;
  document.body.classList.toggle("reduced", reduced());
  const h = progress(state.xp, state.rules.hero_step, state.rules.hero_max);
  const lead = leaders(state.skills);
  const title = state.profile.active_title
    ? titleName(state.profile.active_title)
    : t("rank." + rank(h.level));
  app.innerHTML =
    chrome() +
    `<main class="game"><section class="hero-heading"><div><div class="eyebrow">${t("solo")}</div><h1>${esc(state.profile.name)}<span class="rank-badge">${rank(h.level)}</span></h1><p class="hero-title">${title}</p></div><div class="level-summary"><span>${t("level")}</span><strong>${number(h.level).padStart(2, "0")}</strong><small>${number(state.xp)} XP</small></div></section><nav class="tabs" aria-label="${t("hero")}">${["hero", "quests", "collection", "history"].map((k) => `<button data-tab="${k}" class="${tab === k ? "selected" : ""}">${t(k)}${k === "quests" ? `<span class="count">${state.tasks.filter((x) => !x.latest || ["returned", "rejected"].includes(x.latest.status)).length}</span>` : ""}</button>`).join("")}</nav>${
      tab === "hero"
        ? `<section class="arena" aria-label="${t("skills")}"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="hero-art stage-${stage(h.level)}" role="img" aria-label="${esc(title)}"></div><div class="hero-floor"></div><div class="particle-field" aria-hidden="true">${Array.from({ length: solo.effects.particles }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div><div class="nodes">${state.skills
            .map((s, i) => {
              const p = progress(
                s.xp,
                state.rules.skill_step,
                state.rules.skill_max,
              );
              return `<button class="skill-node ${s.unlocked_at ? "" : "locked"}" data-skill="${s.id}" style="--color:${s.color};--node:${i};--count:${state.skills.length}"><span class="node-symbol">${icon(s.icon)}${s.unlocked_at ? "" : '<span class="seal">◇</span>'}</span><span class="node-text"><small>${esc(name(s))} · ${rank(p.level)}</small><strong>${esc(skillName(s))}</strong><span>${t("level")} ${number(p.level)} · ${number(s.xp)} XP</span><i class="node-progress"><b style="width:${p.percent}%"></b></i></span></button>`;
            })
            .join(
              "",
            )}</div><div class="arena-caption"><span>${t("system")}</span><p>${lead.length ? t("leaderDescription", { skills: lead.map(skillName).join(" + ") }) : t("startDescription")}</p></div></section><section class="bottom-grid"><div class="panel xp-panel"><div class="row"><h2>${t("totalXP")}</h2><strong>${number(state.xp)} XP</strong></div>${bar(h)}<small class="muted">${t("effort")}</small></div><button class="panel next-panel" id="path"><span class="eyebrow">${t("nextReward")}</span><strong>${h.level === 100 ? t("maxLevel") : t("title:" + Math.min(100, Math.ceil((h.level + 1) / 10) * 10))}</strong><span>${t("path")} →</span></button></section>`
        : tab === "quests"
          ? `<section class="task-list">${tasksHTML(state.tasks)}</section>`
          : tab === "collection"
            ? collectionHTML()
            : historyHTML()
    }${state.events.length ? `<div class="reward-banner"><div>${icon("spark")}<span>${t("rewardsWaiting")} <b>${state.events.length}</b></span></div><button class="primary" id="claim">${t("reward")}</button></div>` : ""}<footer><span>${t("effort")}</span><a href="admin/">${t("admin")} ↗</a></footer></main>`;
  chromeEvents();
  $$("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.tab;
        render();
      }),
  );
  $$("[data-skill]").forEach(
    (b) => (b.onclick = () => skillPanel(b.dataset.skill)),
  );
  $$("[data-task]").forEach(
    (b) => (b.onclick = () => resultForm(b.dataset.task)),
  );
  $$("[data-title]").forEach(
    (b) => (b.onclick = () => setTitle(b.dataset.title)),
  );
  if ($("#path")) $("#path").onclick = pathPanel;
  if ($("#claim")) $("#claim").onclick = claimReward;
}
function tasksHTML(tasks) {
  return (
    tasks
      .map(
        (x) =>
          `<article class="task-card"><div class="row"><span class="code">${esc(x.code)}</span><span class="status ${x.latest?.status || "new"}">${t(x.latest?.status || "new")}</span></div><h3>${esc(x.title)}</h3><p>${esc(name(state.skills.find((s) => s.id === x.skill_id) || { id: x.skill_id }))} <span>· ${number(x.max_xp)} XP</span></p><div class="row"><small>${t("acceptedResult")}: ${x.accepted_x}/${x.y} · ${x.accepted_xp} XP</small>${x.latest?.status === "pending" ? `<small>${x.latest.x}/${x.y}</small>` : x.accepted_x < x.y ? button(t("result") + " →", `data-task="${x.id}"`) : ""}</div>${x.latest?.feedback ? `<p class="feedback">${esc(x.latest.feedback)}</p>` : ""}</article>`,
      )
      .join("") ||
    `<div class="empty">${icon("book")}<p>${t("emptyTasks")}</p></div>`
  );
}
function conditionHTML(s) {
  const parts = s.condition.items.map((c) =>
    c.type === "manual"
      ? t("manual")
      : c.type === "total"
        ? `${t("total")}: ${number(state.xp)}/${number(c.value)}`
        : `${t("skillLevel")} · ${esc(name(state.skills.find((x) => x.id === c.skill) || { id: c.skill }))}: ${progress(state.skills.find((x) => x.id === c.skill)?.xp || 0, state.rules.skill_step, state.rules.skill_max).level}/${c.value}`,
  );
  return parts.length
    ? `<strong>${t(s.condition.mode)}</strong><ul>${parts.map((x) => `<li>${x}</li>`).join("")}</ul>`
    : t("immediate");
}
function skillPanel(id) {
  selected = id;
  const s = state.skills.find((s) => s.id === id);
  const p = progress(s.xp, state.rules.skill_step, state.rules.skill_max);
  const d = dialog(
    `<section class="skill-detail" style="--color:${s.color}"><div class="skill-detail-heading">${icon(s.icon)}<div class="eyebrow">${esc(name(s))}</div><h2>${esc(skillName(s))}</h2><span>${t("level")} ${p.level} · ${t("rank")} ${rank(p.level)}</span></section>${bar(p)}<p class="skill-next">${t("nextReward")}: ${nextSkillReward(s, p.level)}</p>${s.unlocked_at ? "" : `<div class="locked-condition"><h3>${t("locked")}</h3>${conditionHTML(s)}</div>`}<details><summary>${t("path")}</summary>${rankPath(p.level, state.rules.skill_max)}</details><h3>${t("quests")}</h3><div class="task-list single">${tasksHTML(state.tasks.filter((x) => x.skill_id === id))}</div><h3>${t("history")}</h3>${historyHTML(id)}`,
  );
  $$("[data-task]", d).forEach(
    (b) =>
      (b.onclick = () => {
        d.close();
        resultForm(b.dataset.task);
      }),
  );
}
function nextSkillReward(s, level) {
  const rr = ranks
    .filter(([, n]) => n > level && n <= state.rules.skill_max)
    .map(([r, n]) => ({ level: n, label: t("rank." + r) }));
  const custom = (state.rewards || [])
    .filter(
      (r) =>
        r.skill_id === s.id &&
        !r.archived &&
        r.level > level &&
        r.level <= state.rules.skill_max,
    )
    .map((r) => ({ level: r.level, label: name(r) }));
  const next = [...rr, ...custom].sort((a, b) => a.level - b.level)[0];
  return next
    ? esc(next.label) + " · " + t("level") + " " + next.level
    : t("maxLevel");
}
function rankPath(level, max = 100) {
  return `<div class="rank-path">${ranks
    .filter(([, n]) => n <= max)
    .map(
      ([r, n]) =>
        `<div class="${level >= n ? "achieved" : ""}"><b>${r}</b><span>${t("rank." + r)}</span><small>${t("level")} ${n}</small></div>`,
    )
    .join("")}</div>`;
}
function pathPanel() {
  dialog(
    `<h2>${t("path")}</h2>${rankPath(progress(state.xp, state.rules.hero_step, 100).level)}<h3>${t("collection")}</h3><div class="title-path">${Array.from({ length: 10 }, (_, i) => `<p>${(i + 1) * 10} · ${t("title:" + (i + 1) * 10)}</p>`).join("")}</div>`,
  );
}
function historyHTML(id) {
  const h = state.history.filter((x) => !id || x.skill_id === id);
  return `<section class="history-list">${h.map((x) => `<div><span class="history-symbol">${icon(x.kind === "correction" ? "rune" : "spark")}</span><span><strong>${t(x.kind)}</strong><small>${esc(name(state.skills.find((s) => s.id === x.skill_id) || { id: x.skill_id }))} · ${date(x.created_at)}</small></span><b>${x.delta >= 0 ? "+" : ""}${number(x.delta)} XP</b></div>`).join("") || `<p class="empty">${t("emptyHistory")}</p>`}</section>`;
}
function titleName(k) {
  const rw = state.rewards?.find((r) => "reward:" + r.id === k);
  return rw ? name(rw) : t(k);
}
function collectionHTML() {
  const titles = state.collection.filter(
    (x) => x.startsWith("title:") || x.startsWith("reward:"),
  );
  return `<section class="collection-grid">${titles.map((k) => `<button class="panel title-card ${state.profile.active_title === k ? "selected" : ""}" data-title="${k}">${icon("star")}<strong>${titleName(k)}</strong><span>${state.profile.active_title === k ? t("active") : t("selectTitle")}</span></button>`).join("") || `<p class="empty">${t("emptyCollection")}</p>`}${titles.length ? button(t("defaultTitle"), 'data-title=""') : ""}</section>`;
}
async function setTitle(title) {
  try {
    await mutate("settings", {
      profile_id: profileID,
      active_title: title || null,
    });
    await refresh();
    render();
    toast(t("saved"));
  } catch (e) {
    toast(errorText(e), true);
  }
}
function resultForm(id) {
  const task = state.tasks.find((x) => x.id === id);
  const s = state.skills.find((s) => s.id === task.skill_id);
  if (!s?.unlocked_at) {
    toast(t("error.skill_locked"), true);
    return;
  }
  const bound = state.device?.status === "approved";
  const d = dialog(
    `<div class="eyebrow">${esc(task.code)}</div><h2>${esc(task.title)}</h2><form id="result-form">${input("x", t("result") + ` / ${task.y}`, "number", task.accepted_x, `min="${task.accepted_x}" max="${task.y}" step="1" required`)}<label>${t("comment")}<textarea name="comment" maxlength="2000"></textarea></label><div class="xp-preview" id="xp-preview"></div>${!bound ? `<p class="muted">${t("unboundHint")}</p>` : ""}<button class="primary" type="submit">${t("send")}</button></form>`,
  );
  const f = $("#result-form");
  const preview = () => {
    let x = Number(f.elements.x.value);
    $("#xp-preview").textContent =
      Number.isInteger(x) && x >= 0 && x <= task.y
        ? `${t("previewXP")}: ${xp(x, task.y, task.max_xp)} XP · +${Math.max(0, xp(x, task.y, task.max_xp) - task.accepted_xp)} XP ${t("deltaXP")}`
        : "";
  };
  f.elements.x.oninput = preview;
  preview();
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = $("button[type=submit]", f);
    b.disabled = true;
    try {
      await mutate("submit", {
        profile_id: profileID,
        task_id: id,
        x: Number(f.elements.x.value),
        comment: f.elements.comment.value,
      });
      d.close();
      toast(t("sent"));
      await refresh();
      render();
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      b.disabled = false;
    }
  };
}
function settings() {
  if (!state) {
    dialog(`<h2>${t("settings")}</h2><p>${t("choose")}</p>`);
    return;
  }
  const bound = state.device?.status === "approved";
  const d = dialog(
    `<h2>${t("settings")}</h2><div class="settings-grid">${languages()}<label>${t("sound")}<input id="sound" type="checkbox" ${localStorage.getItem("hunter.sound") !== "off" ? "checked" : ""}></label><label>${t("motion")}<input id="motion" type="checkbox" ${reduced() ? "checked" : ""}></label></div><h3>${t("device")}</h3><p>${t(bound ? "approved" : state.device?.status === "pending" ? "pendingDevice" : state.device?.status === "expired" ? "expired" : "unbound")}</p>${bound ? "" : state.device?.status === "pending" ? `<div class="pair-code">${esc(state.device.pairing_code)}</div><p>${t("pairHelp")}</p>` : `<p>${t("bindHelp")}</p><form id="bind-form">${input("label", t("deviceName"), "text", "", 'required maxlength="80"')}<button class="primary">${t("bind")}</button></form>`}<h3>${t("theme")}</h3><p>${t("solo")}</p><p class="muted">${t("oneTheme")}</p>`,
  );
  $("select[name=language]", d).disabled = !bound;
  $("select[name=language]", d).onchange = async (e) => {
    try {
      await mutate("settings", {
        profile_id: profileID,
        language: e.target.value,
      });
      d.close();
      await refresh();
      render();
      settings();
    } catch (err) {
      toast(errorText(err), true);
    }
  };
  $("#sound").onchange = (e) =>
    localStorage.setItem("hunter.sound", e.target.checked ? "on" : "off");
  $("#motion").onchange = (e) => {
    localStorage.setItem("hunter.motion", e.target.checked ? "on" : "off");
    document.body.classList.toggle("reduced", reduced());
  };
  if ($("#bind-form"))
    $("#bind-form").onsubmit = async (e) => {
      e.preventDefault();
      const b = $("button", e.target);
      b.disabled = true;
      try {
        if (
          !token(profileID) ||
          ["revoked", "expired"].includes(state.device?.status)
        )
          makeToken(profileID);
        await mutate("register_device", {
          profile_id: profileID,
          label: values(e.target).label,
        });
        d.close();
        await refresh();
        render();
        settings();
      } catch (err) {
        toast(errorText(err), true);
      } finally {
        b.disabled = false;
      }
    };
}
async function claimReward() {
  armSound();
  if (state.device?.status !== "approved") {
    settings();
    return;
  }
  const event = state.events[0];
  if (!event) return;
  const b = $("#claim");
  if (b) b.disabled = true;
  try {
    const e = await mutate("claim_event", {
      profile_id: profileID,
      event_id: event.id,
    });
    const p = e.payload;
    await energyToHero(e);
    const scene = rewardPresentation(
      e,
      skillName(
        state.skills.find((s) => s.id === p.skill) || { id: p.skill || "" },
      ),
      p.title ? titleName(p.title) : "",
    );
    playSound(scene.major);
    const d = dialog(scene.html);
    $("#close-dialog").hidden = true;
    $("#ack").focus();
    d.oncancel = (e) => e.preventDefault();
    d.onclick = null;
    $("#ack").onclick = async () => {
      const ack = $("#ack");
      ack.disabled = true;
      try {
        await mutate("ack_event", { profile_id: profileID, event_id: e.id });
        d.close();
        d.oncancel = null;
        await refresh();
        render();
      } catch (err) {
        toast(errorText(err), true);
        ack.disabled = false;
      }
    };
  } catch (e) {
    toast(errorText(e), true);
  } finally {
    if (b) b.disabled = false;
  }
}
setInterval(() => {
  if (!document.hidden) refresh();
}, 12000);
window.addEventListener("online", refresh);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
window.addEventListener("popstate", () => {
  let id = new URLSearchParams(location.search).get("profile");
  id ? loadProfile(id) : showProfiles();
});
const id = new URLSearchParams(location.search).get("profile");
id ? loadProfile(id) : showProfiles();
