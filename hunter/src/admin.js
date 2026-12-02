import { db, api, mutate } from "./api.js";
import { t, lang, setLanguage, date, name, errorText } from "./i18n.js";
import { xp } from "./progression.js";
import {
  esc,
  $,
  $$,
  button,
  input,
  select,
  languages,
  toast,
  dialog,
  values,
  numeric,
} from "./ui.js";
import QRCode from "qrcode";
let data = null,
  tab = "queue",
  selectedProfile = "",
  formCopy = null;
const app = $("#app");
setLanguage(localStorage.getItem("hunter.admin.language") || "ru");
const profileName = (id) => data?.profiles.find((p) => p.id === id)?.name || "";
const skill = (id) => data?.skills.find((s) => s.id === id);
const profileSelect = (value = selectedProfile) =>
  select(
    "profile_id",
    t("profile"),
    data.profiles.filter((p) => !p.archived).map((p) => [p.id, p.name]),
    value,
  );
function header() {
  return `<header class="topbar"><a class="brand" href="../">HUNTER <span class="brand-sub">${t("admin")}</span></a><div class="top-actions">${languages()}${data ? button(t("signOut"), 'id="logout"') : ""}</div></header>`;
}
function headerEvents() {
  const l = $("select[name=language]");
  l.onchange = async (e) => {
    const value = e.target.value;
    try {
      if (data) await mutate("admin_language", { language: value });
      setLanguage(value);
      localStorage.setItem("hunter.admin.language", value);
      data ? render() : login();
    } catch (err) {
      toast(errorText(err), true);
    }
  };
  if ($("#logout"))
    $("#logout").onclick = async () => {
      await db.auth.signOut({ scope: "local" });
      data = null;
      login();
    };
}
function login(message = "") {
  app.innerHTML =
    header() +
    `<main class="login panel"><div class="eyebrow">HUNTER SYSTEM</div><h1>${t("login")}</h1><p>${t("loginHelp")}</p>${message ? `<p class="error-text">${esc(message)}</p>` : ""}<form id="login">${input("email", t("email"), "email", "", 'required autocomplete="username"')}${input("password", t("password"), "password", "", 'required autocomplete="current-password"')}<button class="primary">${t("signIn")}</button></form></main>`;
  headerEvents();
  $("#login").onsubmit = async (e) => {
    e.preventDefault();
    const b = $("button", e.target);
    b.disabled = true;
    try {
      const { error } = await db.auth.signInWithPassword(values(e.target));
      if (error) throw error;
      await load();
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      b.disabled = false;
    }
  };
}
async function load() {
  try {
    data = await api("admin_state");
    setLanguage(data.language);
    if (!selectedProfile)
      selectedProfile = data.profiles.find((p) => !p.archived)?.id || "";
    render();
  } catch (err) {
    data = null;
    login(errorText(err));
  }
}
function nav() {
  return `<nav class="admin-nav">${["queue", "addTask", "manageProfiles", "manageSkills", "balance", "audit"].map((k) => `<button data-tab="${k}" class="${tab === k ? "selected" : ""}">${t(k)}${k === "queue" ? ` <span class="count">${data.queue.filter((s) => s.status === "pending").length}</span>` : ""}</button>`).join("")}</nav>`;
}
function render() {
  app.innerHTML =
    header() +
    `<main class="admin-main">${nav()}<div class="admin-title"><h1>${t(tab)}</h1><button id="refresh">${t("refresh")}</button></div><section id="content"></section></main>`;
  headerEvents();
  $$("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.tab;
        formCopy = null;
        render();
      }),
  );
  $("#refresh").onclick = load;
  ({
    queue: queueView,
    addTask: taskView,
    manageProfiles: profilesView,
    manageSkills: skillsView,
    balance: balanceView,
    audit: auditView,
  })[tab]();
}
async function run(action, body) {
  const result = await mutate(action, body);
  await load();
  toast(t("saved"));
  return result;
}
function wireForm(id, fn) {
  $(id).onsubmit = async (e) => {
    e.preventDefault();
    const b = $("button[type=submit]", e.target) || $("button", e.target);
    if (b) b.disabled = true;
    try {
      await fn(values(e.target), e.target);
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      if (b) b.disabled = false;
    }
  };
}
function queueView() {
  const q = data.queue.filter((s) => s.status === "pending");
  $("#content").innerHTML = `<div class="review-list">${
    q
      .map((s) => {
        const task = data.tasks.find((t) => t.id === s.task_id);
        return `<article class="panel review-card"><div class="row"><strong>${esc(profileName(task.profile_id))} · ${esc(name(skill(task.skill_id)))}</strong><span class="status pending">${t("pending")}</span></div><h2>${esc(task.code)} · ${esc(task.title)}</h2><div class="review-score">${s.x}/${task.y}<span>→ ${xp(s.x, task.y, task.max_xp)} XP <small>(+${Math.max(0, xp(s.x, task.y, task.max_xp) - task.accepted_xp)})</small></span></div><p>${t("acceptedResult")}: ${task.accepted_x}/${task.y} · ${task.accepted_xp} XP</p>${s.comment ? `<blockquote>${esc(s.comment)}</blockquote>` : ""}<p class="muted">${date(s.created_at)} · ${t(s.device_id ? "approved" : "unbound")}</p><button class="primary" data-review="${s.id}">${t("view")} →</button></article>`;
      })
      .join("") || `<div class="empty">${t("noQueue")}</div>`
  }</div>`;
  $$("[data-review]").forEach(
    (b) => (b.onclick = () => review(b.dataset.review)),
  );
}
function review(id) {
  const s = data.queue.find((s) => s.id === id),
    task = data.tasks.find((t) => t.id === s.task_id);
  const d = dialog(
    `<h2>${esc(task.title)}</h2><p>${esc(profileName(task.profile_id))} · ${task.y} ${t("maximum")}</p><form id="review">${input("x", t("result"), "number", s.x, `required min="${task.accepted_x}" max="${task.y}" step="1"`)}<label>${t("feedback")}<textarea name="feedback" maxlength="2000"></textarea></label><label>${t("adminNote")}<textarea name="admin_note" maxlength="2000"></textarea></label><div class="button-row"><button class="primary" type="submit" name="decision" value="accepted">${t("approve")}</button><button type="submit" name="decision" value="returned">${t("return")}</button><button type="submit" name="decision" value="rejected">${t("reject")}</button></div></form>`,
  );
  $("#review").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const v = values(f);
    $$("button", f).forEach((b) => (b.disabled = true));
    try {
      await run("admin_decide", {
        ...v,
        x: Number(v.x),
        id: s.id,
        version: s.version,
        decision: e.submitter.value,
      });
      d.close();
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      $$("button", f).forEach((b) => (b.disabled = false));
    }
  };
}
function taskView() {
  const copy = formCopy;
  $("#content").innerHTML =
    `<form class="panel form-grid" id="task">${profileSelect(copy?.profile_id || selectedProfile)}${select(
      "skill_id",
      t("subject"),
      data.skills.filter((s) => !s.archived).map((s) => [s.id, name(s)]),
      copy?.skill_id || "math",
    )}${input("title", t("title"), "text", copy?.title || "", 'required maxlength="200" class="wide"')}${input("code", t("code"), "text", "", 'maxlength="40"')}${input("y", t("maximum"), "number", copy?.y || 8, 'min="1" max="100000" step="1" required')}${input("max_xp", t("maxXP"), "number", copy?.max_xp || 40, 'min="1" max="100000" step="1" required')}<div class="presets">${["short", "normal", "large"].map((k, i) => button(t(k) + " · " + (data.rules[0]["reward_" + k] || [20, 40, 60][i]) + " XP", `type="button" data-preset="${data.rules[0]["reward_" + k] || [20, 40, 60][i]}"`)).join("")}</div><p class="muted wide">${t("taskLockedHelp")}</p><button class="primary" type="submit">${t("addTask")}</button></form><h2>${t("quests")}</h2><div class="table-wrap"><table><thead><tr><th>${t("profile")}</th><th>${t("title")}</th><th>${t("acceptedResult")}</th><th></th></tr></thead><tbody>${data.tasks
      .slice(0, 100)
      .map(
        (task) =>
          `<tr><td>${esc(profileName(task.profile_id))}</td><td><small>${esc(task.code)}</small>${esc(task.title)}</td><td>${task.accepted_x}/${task.y} · ${task.accepted_xp} XP</td><td><button data-copy="${task.id}">${t("copy")}</button>${task.first_positive_at ? `<button data-correct="${task.id}">${t("correct")}</button>` : ""}</td></tr>`,
      )
      .join("")}</tbody></table></div>`;
  const f = $("#task");
  const defaults = () => {
    const s = skill(f.elements.skill_id.value);
    f.elements.y.value = s.default_y;
    f.elements.max_xp.value = s.default_xp;
  };
  f.elements.skill_id.onchange = defaults;
  f.elements.profile_id.onchange = (e) => (selectedProfile = e.target.value);
  if (!copy) defaults();
  $$("[data-preset]").forEach(
    (b) => (b.onclick = () => (f.elements.max_xp.value = b.dataset.preset)),
  );
  wireForm("#task", async (v) => {
    selectedProfile = v.profile_id;
    formCopy = null;
    await run("admin_task", numeric(v, "y", "max_xp"));
  });
  $$("[data-copy]").forEach(
    (b) =>
      (b.onclick = () => {
        formCopy = data.tasks.find((x) => x.id === b.dataset.copy);
        taskView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }),
  );
  $$("[data-correct]").forEach(
    (b) => (b.onclick = () => correction(b.dataset.correct)),
  );
}
function correction(id) {
  const task = data.tasks.find((t) => t.id === id);
  const d = dialog(
    `<h2>${t("correct")}</h2><p>${esc(task.title)} · ${task.accepted_x}/${task.y} · ${task.accepted_xp} XP</p><form id="correct">${input("x", t("result"), "number", task.accepted_x, `min="0" max="${task.y}" step="1" required`)}${input("reason", t("reason"), "text", "", 'required minlength="3" maxlength="2000"')}<p id="correction-preview"></p><button type="submit" class="primary">${t("confirmCorrection")}</button></form>`,
  );
  const f = $("#correct");
  const calc = () => {
    const x = Number(f.elements.x.value);
    $("#correction-preview").textContent =
      x >= 0 && x <= task.y && Number.isInteger(x)
        ? `${xp(x, task.y, task.max_xp) - task.accepted_xp} XP`
        : "";
  };
  f.elements.x.oninput = calc;
  calc();
  wireForm("#correct", async (v) => {
    await run("admin_correct", {
      ...v,
      x: Number(v.x),
      id,
      version: task.version,
    });
    d.close();
  });
}
function profilesView() {
  const p = data.profiles.find((p) => p.id === selectedProfile);
  $("#content").innerHTML =
    `<div class="admin-columns"><section class="panel"><h2>${t("manageProfiles")}</h2>${profileSelect()}${
      p
        ? `<form id="profile">${input("name", t("displayName"), "text", p.name, 'required maxlength="60"')}${languages("profile_language", p.language)}<h3>${t("themePolicy")}</h3>${input("theme_days", t("days"), "number", p.theme_days, 'min="0" max="365" required')}${input("theme_tasks", t("taskCount"), "number", p.theme_tasks, 'min="0" max="10000" required')}${select(
            "theme_mode",
            t("conditions"),
            [
              ["OR", t("OR")],
              ["AND", t("AND")],
            ],
            p.theme_mode,
          )}<button class="primary" type="submit">${t("save")}</button><button type="button" id="archive-profile">${t("archive")}</button></form><div class="link-box"><a href="../?profile=${p.id}" target="_blank" rel="noopener">${t("personalLink")} ↗</a><button id="personal-qr">${t("qr")}</button></div>`
        : ""
    }</section><section class="panel"><h2>${t("createProfile")}</h2><form id="create-profile">${input("name", t("displayName"), "text", "", 'required maxlength="60"')}${languages("profile_language", "ru")}<button class="primary" type="submit">${t("createProfile")}</button></form><hr><button id="general-qr">${t("generalQR")}</button></section></div><section class="panel devices"><h2>${t("deviceAccess")}</h2><p>${t("pairWarning")}</p>${
      data.devices
        .filter((d) => d.status !== "revoked")
        .map(
          (d) =>
            `<div class="device-row"><div><strong>${esc(profileName(d.profile_id))} · ${esc(d.label)}</strong><small>${date(d.created_at)}</small></div><code>${esc(d.pairing_code)}</code><span>${t(d.status)}</span><div>${d.status === "pending" ? button(t("approve"), `data-device="${d.id}" data-status="approved"`) : ""}${button(t("revoke"), `data-device="${d.id}" data-status="revoked"`)}</div></div>`,
        )
        .join("") || t("none")
    }</section>`;
  $("select[name=profile_id]").onchange = (e) => {
    selectedProfile = e.target.value;
    profilesView();
  };
  if (p) {
    wireForm("#profile", (v) =>
      run("admin_profile", {
        ...numeric(v, "theme_days", "theme_tasks"),
        language: v.profile_language,
        profile_id: p.id,
      }),
    );
    $("#archive-profile").onclick = () =>
      confirmAction(t("archive") + " · " + p.name, () =>
        run("admin_profile", { profile_id: p.id, archived: true }),
      );
    $("#personal-qr").onclick = () => qr(p.id);
  }
  wireForm("#create-profile", async (v) => {
    const result = await mutate("admin_profile", {
      name: v.name,
      language: v.profile_language,
    });
    selectedProfile = result.id;
    await load();
    toast(t("saved"));
  });
  $("#general-qr").onclick = () => qr();
  $$("[data-device]").forEach(
    (b) =>
      (b.onclick = async () => {
        try {
          await run("admin_device", {
            id: b.dataset.device,
            status: b.dataset.status,
          });
        } catch (e) {
          toast(errorText(e), true);
        }
      }),
  );
}
function confirmAction(title, fn) {
  const d = dialog(
    `<h2>${esc(title)}</h2><button id="confirm-action" class="primary">${t("save")}</button>`,
  );
  $("#confirm-action").onclick = async () => {
    try {
      await fn();
      d.close();
    } catch (e) {
      toast(errorText(e), true);
    }
  };
}
async function qr(id) {
  const url = new URL("../", location.href);
  if (id) url.searchParams.set("profile", id);
  const png = await QRCode.toDataURL(url.href, {
    width: 640,
    margin: 3,
    errorCorrectionLevel: "M",
  });
  dialog(
    `<h2>${id ? t("personalLink") : t("generalQR")}</h2><img class="qr" src="${png}" alt="QR"><p class="wrap">${esc(url.href)}</p><a class="button primary" download="hunter-${id ? "profile" : "profiles"}-qr.png" href="${png}">${t("qr")}</a>`,
  );
}
function skillsView() {
  const ps = data.profile_skills.filter(
    (s) => s.profile_id === selectedProfile,
  );
  $("#content").innerHTML =
    `<div class="row">${profileSelect()}<button id="new-skill">${t("newSkill")}</button></div><div class="skill-admin-grid">${data.skills
      .map((s) => {
        const x = ps.find((x) => x.skill_id === s.id);
        return `<article class="panel"><div class="row"><h2 style="color:${s.color}">${esc(name(s))}</h2><span>${s.archived ? t("archived") : ""}</span></div><p>${t("enabled")}: ${t(x?.enabled ? "yes" : "no")} · ${t(x?.unlocked_at ? "unlocked" : "locked")}</p><button data-config="${s.id}">${t("conditions")}</button><button data-edit-skill="${s.id}">${t("edit")}</button><button data-rewards="${s.id}">${t("skillRewards")}</button></article>`;
      })
      .join("")}</div>`;
  $("select[name=profile_id]").onchange = (e) => {
    selectedProfile = e.target.value;
    skillsView();
  };
  $("#new-skill").onclick = () => editSkill();
  $$("[data-rewards]").forEach(
    (b) => (b.onclick = () => skillRewards(b.dataset.rewards)),
  );
  $$("[data-edit-skill]").forEach(
    (b) => (b.onclick = () => editSkill(b.dataset.editSkill)),
  );
  $$("[data-config]").forEach(
    (b) => (b.onclick = () => configureSkill(b.dataset.config)),
  );
}
function editSkill(id) {
  const s = skill(id);
  const d = dialog(
    `<h2>${s ? t("edit") : t("newSkill")}</h2><form id="edit-skill">${input("id", t("skillID"), "text", s?.id || "", 'required pattern="[a-z][a-z0-9_]{1,39}" ' + (s ? "readonly" : ""))}${["ru", "de", "en"].map((l) => input(l, l.toUpperCase(), "text", s?.names[l] || "", l === "ru" ? 'required maxlength="100"' : 'maxlength="100"')).join("")}${input("color", t("color"), "color", s?.color || "#69d7ff")}${select(
      "icon",
      t("icon"),
      [
        "spark",
        "number",
        "rune",
        "book",
        "flame",
        "compass",
        "bolt",
        "star",
      ].map((x) => [
        x,
        {
          spark: "◇",
          number: "#",
          rune: "ᚱ",
          book: "▱",
          flame: "♧",
          compass: "⟡",
          bolt: "ϟ",
          star: "☆",
        }[x],
      ]),
      s?.icon || "spark",
    )}${input("sort", t("order"), "number", s?.sort || 8, 'required min="0" max="100"')}<label class="check"><input name="archived" type="checkbox" ${s?.archived ? "checked" : ""}>${t("archived")}</label><button class="primary" type="submit">${t("save")}</button></form>`,
  );
  wireForm("#edit-skill", async (v, f) => {
    await run("admin_skill", {
      id: v.id,
      names: { ru: v.ru, de: v.de, en: v.en },
      color: v.color,
      icon: v.icon,
      sort: Number(v.sort),
      archived: f.elements.archived.checked,
    });
    d.close();
  });
}
function configureSkill(id) {
  const ps = data.profile_skills.find(
    (x) => x.profile_id === selectedProfile && x.skill_id === id,
  );
  let conditions = structuredClone(ps?.condition || { mode: "AND", items: [] });
  const d = dialog(
    `<h2>${esc(name(skill(id)))} · ${esc(profileName(selectedProfile))}</h2><form id="configure"><label class="check"><input name="enabled" type="checkbox" ${ps?.enabled ? "checked" : ""}>${t("enabled")}</label>${select(
      "mode",
      t("conditions"),
      [
        ["AND", t("AND")],
        ["OR", t("OR")],
      ],
      conditions.mode,
    )}<div id="conditions"></div><button type="button" id="add-condition">+ ${t("addCondition")}</button><label class="check"><input name="unlock" type="checkbox">${t("unlockNow")}</label><p class="muted">${t("permanent")}</p><button class="primary" type="submit">${t("save")}</button></form>`,
  );
  const draw = () => {
    $("#conditions").innerHTML = conditions.items
      .map(
        (c, i) =>
          `<div class="condition-row" data-index="${i}">${select(
            "type" + i,
            t("conditions"),
            [
              ["total", t("total")],
              ["skill", t("skillLevel")],
              ["manual", t("manual")],
            ],
            c.type,
          )}${
            c.type === "skill"
              ? select(
                  "skill" + i,
                  t("subject"),
                  data.skills
                    .filter((s) => s.id !== id && !s.archived)
                    .map((s) => [s.id, name(s)]),
                  c.skill,
                )
              : ""
          }${c.type !== "manual" ? input("value" + i, t("level") + " / XP", "number", c.value || 1, 'min="0" max="10000000" required') : ""}<button type="button" data-remove="${i}">${t("remove")}</button></div>`,
      )
      .join("");
    conditions.items.forEach((c, i) => {
      $(`[name=type${i}]`).onchange = (e) => {
        capture();
        conditions.items[i] = {
          type: e.target.value,
          value: 1,
          skill: data.skills.find((s) => s.id !== id)?.id,
        };
        draw();
      };
    });
    $$("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          capture();
          conditions.items.splice(Number(b.dataset.remove), 1);
          draw();
        }),
    );
  };
  const capture = () =>
    conditions.items.forEach((c, i) => {
      if ($(`[name=value${i}]`)) c.value = Number($(`[name=value${i}]`).value);
      if ($(`[name=skill${i}]`)) c.skill = $(`[name=skill${i}]`).value;
    });
  draw();
  $("#add-condition").onclick = () => {
    capture();
    if (conditions.items.length < 10)
      conditions.items.push({ type: "total", value: 300 });
    draw();
  };
  wireForm("#configure", async (v, f) => {
    capture();
    conditions.mode = v.mode;
    await run("admin_profile_skill", {
      profile_id: selectedProfile,
      skill_id: id,
      enabled: f.elements.enabled.checked,
      unlock: f.elements.unlock.checked,
      condition: conditions,
    });
    d.close();
  });
}
function balanceView() {
  const r = data.rules[0];
  $("#content").innerHTML =
    `<p>${t("rulesHint")}</p><div class="admin-columns"><section class="panel"><h2>${t("newRules")}</h2><form id="rules">${input("hero_step", t("heroStep"), "number", r.hero_step, 'required min="1" max="100000"')}${input("skill_step", t("skillStep"), "number", r.skill_step, 'required min="1" max="100000"')}${input("skill_max", t("skillMax"), "number", r.skill_max, 'required min="1" max="100"')}${["short", "normal", "large"].map((k, i) => input("reward_" + k, t(k) + " XP", "number", r["reward_" + k] || [20, 40, 60][i], 'required min="1" max="100000"')).join("")}<button class="primary" type="submit">${t("newRules")}</button></form></section><section class="panel"><h2>${t("rebalance")}</h2><form id="rebalance">${profileSelect()}${select(
      "rules_id",
      t("version"),
      data.rules.map((r) => [
        r.id,
        `${r.id} · ${r.hero_step} / ${r.skill_step} XP`,
      ]),
      r.id,
    )}<button type="submit">${t("preview")}</button></form><div id="rebalance-preview"></div></section></div>`;
  wireForm("#rules", (v) =>
    run(
      "admin_rules",
      numeric(
        v,
        "hero_step",
        "skill_step",
        "skill_max",
        "reward_short",
        "reward_normal",
        "reward_large",
      ),
    ),
  );
  wireForm("#rebalance", async (v) => {
    const result = await mutate("admin_rebalance_preview", {
      profile_id: v.profile_id,
      rules_id: Number(v.rules_id),
    });
    const old = data.profiles.find((p) => p.id === v.profile_id);
    $("#rebalance-preview").innerHTML =
      `<p>${t("balancePreview", { old: result.old_level, next: result.new_level })}</p><ul>${result.skills.map((s) => `<li>${esc(name(skill(s.id)))}: ${s.new_level}</li>`).join("")}</ul><form id="rebalance-apply">${input("reason", t("reason"), "text", "", 'required minlength="3" maxlength="2000"')}<button class="primary" type="submit">${t("rebalance")}</button></form>`;
    wireForm("#rebalance-apply", (a) =>
      run("admin_rebalance", {
        profile_id: v.profile_id,
        rules_id: Number(v.rules_id),
        expected_rules_id: old.rules_id,
        expected_xp: result.xp,
        reason: a.reason,
      }),
    );
  });
}
function auditView() {
  $("#content").innerHTML =
    `<div class="table-wrap"><table><thead><tr><th>${t("created")}</th><th>${t("profile")}</th><th>${t("title")}</th><th>XP</th><th>${t("reason")}</th></tr></thead><tbody>${data.ledger.map((l) => `<tr><td>${date(l.created_at)}</td><td>${esc(profileName(l.profile_id))}</td><td>${t(l.kind)}<small>${esc(data.tasks.find((t) => t.id === l.task_id)?.title)}</small></td><td>${l.delta >= 0 ? "+" : ""}${l.delta}</td><td>${esc(l.reason)}</td></tr>`).join("")}</tbody></table></div><h2>${t("history")}</h2><div class="review-list">${data.queue
      .filter((s) => s.status !== "pending")
      .slice(0, 50)
      .map(
        (s) =>
          `<article class="panel"><strong>${esc(data.tasks.find((t) => t.id === s.task_id)?.title)}</strong><span class="status ${s.status}">${t(s.status)}</span><p>${esc(s.comment)}</p><p>${t("feedback")}: ${esc(s.feedback)}</p><p>${t("adminNote")}: ${esc(s.admin_note)}</p><small>${date(s.decided_at)}</small></article>`,
      )
      .join("")}</div>`;
}
const { data: session } = await db.auth.getSession();
session.session ? await load() : login();
setInterval(async () => {
  if (
    data &&
    !document.hidden &&
    !$("#dialog").open &&
    tab === "queue" &&
    !document.activeElement?.closest("form")
  )
    await load();
}, 15000);

function skillRewards(sid) {
  const items = data.rewards.filter((r) => r.skill_id === sid);
  const d = dialog(
    `<h2>${t("skillRewards")} · ${esc(name(skill(sid)))}</h2><div>${items.map((r) => `<p>${r.level} · ${esc(name(r))} ${r.archived ? "(" + t("archived") + ")" : ""} <button data-edit-reward="${r.id}">${t("edit")}</button></p>`).join("")}</div><button id="new-reward">${t("addReward")}</button>`,
  );
  const edit = (r) => {
    d.close();
    const modal = dialog(
      `<h2>${t("addReward")}</h2><form id="reward-edit">${input("id", t("rewardID"), "text", r?.id || sid + "_title_10", 'required pattern="[a-z][a-z0-9_]{1,59}" ' + (r ? "readonly" : ""))}${input("level", t("level"), "number", r?.level || 10, 'required min="2" max="100"')}${["ru", "de", "en"].map((l) => input(l, l.toUpperCase(), "text", r?.names[l] || "", l === "ru" ? 'required maxlength="100"' : 'maxlength="100"')).join("")}<label class="check"><input name="archived" type="checkbox" ${r?.archived ? "checked" : ""}>${t("archived")}</label><button type="submit" class="primary">${t("save")}</button></form>`,
    );
    wireForm("#reward-edit", async (v, f) => {
      await run("admin_reward", {
        id: v.id,
        skill_id: sid,
        level: Number(v.level),
        names: { ru: v.ru, de: v.de, en: v.en },
        archived: f.elements.archived.checked,
      });
      modal.close();
    });
  };
  $("#new-reward").onclick = () => edit();
  $$("[data-edit-reward]").forEach(
    (b) =>
      (b.onclick = () =>
        edit(items.find((r) => r.id === b.dataset.editReward))),
  );
}
