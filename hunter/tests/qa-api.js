// Isolated browser fixtures. Production never imports this adapter.
const ids = [
  "00000000-0000-4000-a000-000000000001",
  "00000000-0000-4000-a000-000000000002",
  "00000000-0000-4000-a000-000000000003",
];
const skills = [
  ["math", "Математика", "Mathematik", "Mathematics", "#69d7ff", "number"],
  ["german", "Немецкий", "Deutsch", "German", "#bb9bff", "rune"],
  ["russian", "Русский", "Russisch", "Russian", "#ffadcb", "book"],
  ["french", "Французский", "Französisch", "French", "#ffce87", "flame"],
  ["english", "Английский", "Englisch", "English", "#8cf0c9", "compass"],
  ["sport", "Спорт", "Sport", "Sport", "#ff8c80", "bolt"],
].map(([id, ru, de, en, color, icon], i) => ({
  id,
  names: { ru, de, en },
  color,
  icon,
  sort: i,
  archived: false,
  default_y: 8,
  default_xp: 40,
  condition: { mode: "AND", items: [] },
  unlocked_at: new Date().toISOString(),
  xp: 0,
}));
const profiles = ["ru", "de", "en"].map((language, i) => ({
  id: ids[i],
  name: "QA · " + language.toUpperCase(),
  language,
  rules_id: 1,
  theme: "solo",
  theme_days: 7,
  theme_tasks: 10,
  theme_mode: "OR",
  theme_at: null,
  theme_count: 0,
}));
let f = {
  language: "de",
  profiles,
  skills,
  profile_skills: profiles.flatMap((p) =>
    skills.map((s) => ({
      profile_id: p.id,
      skill_id: s.id,
      enabled: true,
      unlocked_at: s.unlocked_at,
      condition: s.condition,
    })),
  ),
  rules: [
    { id: 1, hero_step: 150, skill_step: 100, hero_max: 100, skill_max: 100 },
  ],
  tasks: [
    {
      id: "task",
      profile_id: ids[0],
      skill_id: "math",
      title: "QA · Rechnen und sorgfältig kontrollieren",
      code: "MAT-001",
      y: 8,
      max_xp: 40,
      accepted_x: 0,
      accepted_xp: 0,
      version: 1,
      created_at: new Date().toISOString(),
    },
  ],
  queue: [
    {
      id: "submission",
      task_id: "task",
      x: 6,
      comment: "QA: исправлено после проверки",
      status: "pending",
      version: 1,
      created_at: new Date().toISOString(),
    },
  ],
  devices: [
    {
      id: "qa-device",
      profile_id: ids[0],
      label: "QA Tablet",
      pairing_code: "ABCD1234",
      status: "pending",
      created_at: new Date().toISOString(),
    },
  ],
  ledger: [],
  audit: [],
  rewards: [],
  events: [],
  xp: 0,
};
try {
  f = JSON.parse(sessionStorage.getItem("hunter.qa")) || f;
} catch {}
export const db = {
  auth: {
    getSession: async () => ({ data: { session: {} } }),
    signOut: async () => {},
    signInWithPassword: async () => ({}),
  },
};
export const token = () => null;
export const makeToken = () => null;
export async function api(a, b = {}) {
  if (a === "admin_state") return structuredClone(f);
  if (a === "profiles") return f.profiles;
  if (a === "state")
    return {
      profile: f.profiles.find((p) => p.id === b.profile_id) || profiles[0],
      rules: f.rules[0],
      skills: f.skills,
      xp: f.xp,
      tasks: f.tasks.map((t) => ({
        ...t,
        latest: f.queue.filter((s) => s.task_id === t.id).at(-1),
      })),
      device: { id: "qa-device", status: "approved" },
      events: f.events,
      history: f.ledger,
      collection: [],
      rewards: f.rewards,
    };
  throw Error("QA " + a);
}
export async function mutate(a, b) {
  let out = { ok: true };
  if (a === "admin_language") f.language = b.language;
  else if (a === "admin_task") {
    out = {
      ...b,
      id: crypto.randomUUID(),
      code: b.code || "MAT-002",
      accepted_x: 0,
      accepted_xp: 0,
      version: 1,
      created_at: new Date().toISOString(),
    };
    f.tasks.unshift(out);
  } else if (a === "admin_decide") {
    let s = f.queue.find((s) => s.id === b.id),
      task = f.tasks.find((t) => t.id === s.task_id);
    Object.assign(s, b, {
      status: b.decision,
      decided_at: new Date().toISOString(),
    });
    if (b.decision === "accepted") {
      let delta = Math.round((task.max_xp * b.x) / task.y) - task.accepted_xp;
      task.accepted_x = b.x;
      task.accepted_xp += delta;
      task.first_positive_at = new Date().toISOString();
      f.xp += delta;
      f.skills.find((s) => s.id === task.skill_id).xp += delta;
      f.ledger.unshift({
        id: 1,
        profile_id: task.profile_id,
        skill_id: task.skill_id,
        task_id: task.id,
        kind: "lesson_accepted",
        delta,
        created_at: new Date().toISOString(),
      });
      f.events.push({
        id: 1,
        kind: "lesson_accepted",
        payload: {
          delta,
          skill: "math",
          old_level: 1,
          new_level: 1,
          old_skill_level: 1,
          new_skill_level: 1,
          old_rank: "E",
          new_rank: "E",
        },
      });
    }
  } else if (a === "claim_event")
    out = f.events.find((e) => e.id === b.event_id);
  else if (a === "ack_event")
    f.events = f.events.filter((e) => e.id !== b.event_id);
  else if (a === "settings")
    Object.assign(
      f.profiles.find((p) => p.id === b.profile_id),
      b,
    );
  else if (a === "admin_device")
    f.devices.find((d) => d.id === b.id).status = b.status;
  else if (a === "submit")
    f.queue.push({
      id: crypto.randomUUID(),
      ...b,
      status: "pending",
      version: 1,
      created_at: new Date().toISOString(),
    });
  sessionStorage.setItem("hunter.qa", JSON.stringify(f));
  return structuredClone(out);
}
