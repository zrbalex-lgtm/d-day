import { translations as soloTranslations } from "./themes/solo.js";
// Stable keys; all built-in copy must have all three translations.
const rows = {
  app: ["HUNTER", "HUNTER", "HUNTER"],
  system: ["СИСТЕМА ПРОБУЖДЕНИЯ", "SYSTEM DES ERWACHENS", "AWAKENING SYSTEM"],
  subtitle: [
    "Каждое усилие становится силой",
    "Jede Anstrengung wird zu Stärke",
    "Every effort becomes strength",
  ],
  choose: [
    "Выбери своего охотника",
    "Wähle deinen Hunter",
    "Choose your hunter",
  ],
  chooseHint: [
    "Твой путь начинается с одного занятия.",
    "Dein Weg beginnt mit einer Aufgabe.",
    "Your journey begins with one lesson.",
  ],
  enter: ["Войти в мир", "Welt betreten", "Enter the world"],
  profiles: ["Профили", "Profile", "Profiles"],
  hero: ["Персонаж", "Charakter", "Character"],
  skills: ["Навыки", "Fähigkeiten", "Skills"],
  quests: ["Задания", "Aufgaben", "Assignments"],
  collection: ["Коллекция", "Sammlung", "Collection"],
  history: ["История", "Verlauf", "History"],
  settings: ["Настройки", "Einstellungen", "Settings"],
  admin: ["Для родителей", "Für Eltern", "For parents"],
  level: ["Уровень", "Stufe", "Level"],
  rank: ["Ранг", "Rang", "Rank"],
  totalXP: ["Общий опыт", "Gesamterfahrung", "Total experience"],
  nextLevel: ["До нового уровня", "Bis zur nächsten Stufe", "To next level"],
  maxLevel: ["Максимальный уровень", "Höchste Stufe", "Maximum level"],
  path: ["Путь охотника", "Weg des Hunters", "Hunter’s path"],
  nextReward: ["Ближайшая награда", "Nächste Belohnung", "Next reward"],
  effort: [
    "Уровень показывает твой труд, а не школьную оценку.",
    "Deine Stufe zeigt deinen Einsatz, keine Schulnote.",
    "Your level reflects effort, not school grades.",
  ],
  startDescription: [
    "Сила ещё спит. Первое занятие пробудит её.",
    "Deine Kraft schlummert. Die erste Aufgabe weckt sie.",
    "Your power is waiting. Your first lesson will awaken it.",
  ],
  leaderDescription: [
    "Твоя сила растёт в направлениях: {skills}. Каждый шаг оставляет след.",
    "Deine Stärke wächst in: {skills}. Jeder Schritt zählt.",
    "Your strengths are growing in {skills}. Every step matters.",
  ],
  emptyTasks: [
    "Здесь появятся задания от родителя.",
    "Hier erscheinen die Aufgaben deiner Eltern.",
    "Assignments from your parent will appear here.",
  ],
  emptyProfiles: [
    "Первый профиль создаётся в панели родителя.",
    "Das erste Profil wird im Elternbereich erstellt.",
    "Create the first profile in the parent panel.",
  ],
  emptyHistory: [
    "Приключение только начинается.",
    "Dein Abenteuer beginnt gerade.",
    "Your adventure is just beginning.",
  ],
  emptyCollection: [
    "Титулы открываются каждые 10 уровней.",
    "Alle 10 Stufen wird ein Titel freigeschaltet.",
    "Titles unlock every 10 levels.",
  ],
  new: ["Новое", "Neu", "New"],
  pending: ["На проверке", "Wird geprüft", "Awaiting review"],
  accepted: ["Принято", "Angenommen", "Accepted"],
  returned: ["На доработке", "Überarbeiten", "Needs revision"],
  rejected: ["Отклонено", "Abgelehnt", "Rejected"],
  approved: ["Привязано", "Verknüpft", "Linked"],
  revoked: ["Доступ отозван", "Zugriff entzogen", "Access revoked"],
  acceptedResult: ["Уже зачтено", "Bereits anerkannt", "Already accepted"],
  result: ["Результат", "Ergebnis", "Result"],
  comment: [
    "Комментарий (необязательно)",
    "Kommentar (optional)",
    "Comment (optional)",
  ],
  send: ["Отправить на проверку", "Zur Prüfung senden", "Submit for review"],
  previewXP: ["После подтверждения", "Nach Bestätigung", "After approval"],
  deltaXP: ["Дополнительно", "Zusätzlich", "Additional"],
  sent: [
    "Результат отправлен родителю.",
    "Ergebnis an die Eltern gesendet.",
    "Result sent to your parent.",
  ],
  unbound: [
    "Непривязанное устройство",
    "Nicht verknüpftes Gerät",
    "Unlinked device",
  ],
  unboundHint: [
    "Родитель увидит, что результат отправлен с непривязанного устройства.",
    "Deine Eltern sehen, dass dieses Gerät nicht verknüpft ist.",
    "Your parent will see that this device is unlinked.",
  ],
  locked: ["Навык закрыт", "Fähigkeit gesperrt", "Skill locked"],
  unlocked: ["Навык открыт", "Fähigkeit freigeschaltet", "Skill unlocked"],
  immediate: ["Открыт сразу", "Sofort offen", "Open immediately"],
  manual: ["Открывает родитель", "Freigabe durch Eltern", "Parent unlocks"],
  total: [
    "Общий подтверждённый XP",
    "Bestätigte Gesamt-XP",
    "Total approved XP",
  ],
  skillLevel: ["Уровень навыка", "Fähigkeitsstufe", "Skill level"],
  AND: ["Все условия", "Alle Bedingungen", "All conditions"],
  OR: ["Любое условие", "Eine Bedingung", "Any condition"],
  close: ["Закрыть", "Schliessen", "Close"],
  back: ["Назад", "Zurück", "Back"],
  save: ["Сохранить", "Speichern", "Save"],
  saved: ["Сохранено", "Gespeichert", "Saved"],
  cancel: ["Отмена", "Abbrechen", "Cancel"],
  loading: [
    "Соединение с системой…",
    "Verbindung zum System…",
    "Connecting to the system…",
  ],
  refresh: ["Обновить", "Aktualisieren", "Refresh"],
  offline: [
    "Нет связи. Изменения не подтверждены сервером. Повтори запрос после подключения.",
    "Keine Verbindung. Änderungen wurden nicht bestätigt. Nach dem Verbinden erneut versuchen.",
    "Offline. Changes are not confirmed by the server. Retry when connected.",
  ],
  retry: ["Повторить", "Erneut versuchen", "Retry"],
  language: ["Язык", "Sprache", "Language"],
  sound: ["Звук", "Ton", "Sound"],
  motion: ["Меньше анимации", "Weniger Bewegung", "Reduced motion"],
  on: ["Вкл.", "Ein", "On"],
  off: ["Выкл.", "Aus", "Off"],
  device: ["Это устройство", "Dieses Gerät", "This device"],
  bind: ["Привязать устройство", "Gerät verknüpfen", "Link device"],
  deviceName: ["Название устройства", "Gerätename", "Device name"],
  pairHelp: [
    "Покажи этот код родителю для подтверждения в админке.",
    "Zeige deinen Eltern diesen Code zur Bestätigung im Elternbereich.",
    "Show this code to your parent for approval in the admin panel.",
  ],
  bindHelp: [
    "Привяжи устройство для изменения языка, выбора титулов и получения наград.",
    "Verknüpfe das Gerät, um Sprache und Titel zu wählen und Belohnungen anzusehen.",
    "Link this device to change language, choose titles and collect rewards.",
  ],
  theme: ["Вселенная", "Universum", "Universe"],
  solo: [
    "Solo Leveling · Мир теней",
    "Solo Leveling · Schattenwelt",
    "Solo Leveling · Shadow world",
  ],
  oneTheme: [
    "Сейчас доступна одна вселенная. Твой прогресс сохранится, когда появятся новые.",
    "Aktuell ist ein Universum verfügbar. Dein Fortschritt bleibt bei neuen Welten erhalten.",
    "One universe is available. Your progress will carry over when more arrive.",
  ],
  reward: ["Получить награду", "Belohnung abholen", "Collect reward"],
  rewardsWaiting: [
    "Награды ждут тебя",
    "Belohnungen warten auf dich",
    "Rewards are waiting",
  ],
  skip: ["Продолжить / пропустить", "Weiter / überspringen", "Continue / skip"],
  xpAward: ["Опыт получен", "Erfahrung erhalten", "Experience gained"],
  heroLevel: [
    "Новый уровень героя",
    "Neue Charakterstufe",
    "Character level up",
  ],
  skillUp: ["Новый уровень навыка", "Neue Fähigkeitsstufe", "Skill level up"],
  rankUp: ["Новый ранг", "Neuer Rang", "Rank up"],
  titleUp: ["Новый титул", "Neuer Titel", "New title"],
  correction: [
    "Корректировка родителя",
    "Korrektur durch Eltern",
    "Parent correction",
  ],
  themeChanged: ["Новая вселенная", "Neues Universum", "New universe"],
  selectTitle: ["Выбрать титул", "Titel auswählen", "Select title"],
  defaultTitle: ["Титул по рангу", "Titel nach Rang", "Rank title"],
  active: ["Активный", "Aktiv", "Active"],
  login: ["Вход родителя", "Elternanmeldung", "Parent sign in"],
  email: ["Email", "E-Mail", "Email"],
  password: ["Пароль", "Passwort", "Password"],
  signIn: ["Войти", "Anmelden", "Sign in"],
  signOut: ["Выйти", "Abmelden", "Sign out"],
  loginHelp: [
    "Используй учётную запись Supabase, которой назначена роль Hunter.",
    "Verwende ein Supabase-Konto mit zugewiesener Hunter-Rolle.",
    "Use a Supabase account assigned the Hunter admin role.",
  ],
  queue: ["Проверка работ", "Ergebnisse prüfen", "Review results"],
  addTask: ["Новое задание", "Neue Aufgabe", "New assignment"],
  manageProfiles: [
    "Профили и доступ",
    "Profile und Zugriff",
    "Profiles and access",
  ],
  manageSkills: [
    "Навыки и открытия",
    "Fähigkeiten und Freigaben",
    "Skills and unlocks",
  ],
  balance: ["Правила прогресса", "Fortschrittsregeln", "Progression rules"],
  audit: ["Журнал решений", "Entscheidungsprotokoll", "Decision log"],
  noQueue: [
    "Всё проверено. Новые результаты появятся здесь.",
    "Alles geprüft. Neue Ergebnisse erscheinen hier.",
    "All caught up. New results will appear here.",
  ],
  profile: ["Профиль", "Profil", "Profile"],
  subject: ["Предмет", "Fach", "Subject"],
  title: ["Название занятия", "Aufgabentitel", "Assignment title"],
  code: [
    "Код (пусто = автоматически)",
    "Code (leer = automatisch)",
    "Code (blank = automatic)",
  ],
  maximum: ["Максимум баллов Y", "Maximale Punkte Y", "Maximum score Y"],
  maxXP: [
    "Максимальная награда XP",
    "Maximale XP-Belohnung",
    "Maximum XP reward",
  ],
  short: ["Короткое", "Kurz", "Short"],
  normal: ["Обычное", "Normal", "Standard"],
  large: ["Большое", "Gross", "Large"],
  copy: [
    "Копировать в новое",
    "Als neue Aufgabe kopieren",
    "Copy into new assignment",
  ],
  approve: ["Подтвердить", "Bestätigen", "Approve"],
  return: ["Вернуть", "Zurückgeben", "Return"],
  reject: ["Отклонить", "Ablehnen", "Reject"],
  feedback: ["Комментарий игроку", "Rückmeldung an Spieler", "Player feedback"],
  adminNote: ["Приватная заметка", "Private Notiz", "Private note"],
  reason: ["Причина корректировки", "Grund der Korrektur", "Correction reason"],
  correct: [
    "Корректировать зачтённое",
    "Anerkanntes Ergebnis korrigieren",
    "Correct accepted result",
  ],
  confirmCorrection: [
    "Применить корректировку",
    "Korrektur anwenden",
    "Apply correction",
  ],
  displayName: ["Имя / псевдоним", "Name / Anzeigename", "Name / alias"],
  createProfile: ["Создать профиль", "Profil erstellen", "Create profile"],
  edit: ["Изменить", "Bearbeiten", "Edit"],
  archived: ["В архиве", "Archiviert", "Archived"],
  archive: ["Архивировать", "Archivieren", "Archive"],
  enabled: ["Включён в профиль", "Im Profil aktiviert", "Enabled for profile"],
  deviceAccess: ["Доступ устройств", "Gerätezugriff", "Device access"],
  revoke: ["Отозвать", "Widerrufen", "Revoke"],
  pairWarning: [
    "Подтверждай только код, который видишь на устройстве ребёнка.",
    "Bestätige nur den Code auf dem Gerät deines Kindes.",
    "Approve only the code shown on your child’s device.",
  ],
  qr: ["Скачать QR", "QR herunterladen", "Download QR"],
  personalLink: ["Персональная ссылка", "Persönlicher Link", "Personal link"],
  generalQR: [
    "Общий QR выбора профиля",
    "Allgemeiner QR zur Profilwahl",
    "Profile selection QR",
  ],
  skillID: ["Стабильный ID навыка", "Stabile Fähigkeits-ID", "Stable skill ID"],
  color: ["Цвет", "Farbe", "Color"],
  icon: ["Символ", "Symbol", "Symbol"],
  order: ["Порядок", "Reihenfolge", "Order"],
  newSkill: ["Новый навык", "Neue Fähigkeit", "New skill"],
  conditions: ["Условия открытия", "Freigabebedingungen", "Unlock conditions"],
  addCondition: ["Добавить условие", "Bedingung hinzufügen", "Add condition"],
  remove: ["Убрать", "Entfernen", "Remove"],
  unlockNow: [
    "Открыть вручную сейчас",
    "Jetzt manuell freigeben",
    "Unlock manually now",
  ],
  permanent: [
    "Уже полученное открытие сохраняется.",
    "Eine erreichte Freigabe bleibt erhalten.",
    "An earned unlock is permanent.",
  ],
  heroStep: [
    "XP на уровень героя",
    "XP pro Charakterstufe",
    "XP per character level",
  ],
  skillStep: [
    "XP на уровень навыка",
    "XP pro Fähigkeitsstufe",
    "XP per skill level",
  ],
  skillMax: [
    "Максимум уровней навыка",
    "Maximale Fähigkeitsstufe",
    "Maximum skill level",
  ],
  newRules: [
    "Сохранить для новых профилей",
    "Für neue Profile speichern",
    "Save for new profiles",
  ],
  rulesHint: [
    "Новые правила не изменят старые начисления. Существующие профили сохраняют свою версию.",
    "Neue Regeln ändern keine bisherigen XP. Bestehende Profile behalten ihre Version.",
    "New rules do not rewrite past awards. Existing profiles keep their version.",
  ],
  version: ["Версия", "Version", "Version"],
  preview: [
    "Предварительный расчёт",
    "Vorschau berechnen",
    "Preview recalculation",
  ],
  rebalance: [
    "Применить новые правила к профилю",
    "Neue Regeln auf Profil anwenden",
    "Apply new rules to profile",
  ],
  days: [
    "Дней между сменами мира",
    "Tage zwischen Weltwechseln",
    "Days between world changes",
  ],
  taskCount: [
    "Новых принятых занятий",
    "Neue anerkannte Aufgaben",
    "New accepted assignments",
  ],
  themePolicy: [
    "Условия смены вселенной",
    "Bedingungen für Weltwechsel",
    "Universe change rules",
  ],
  yes: ["Да", "Ja", "Yes"],
  no: ["Нет", "Nein", "No"],
  created: ["Создано", "Erstellt", "Created"],
  lesson_accepted: ["Занятие принято", "Aufgabe anerkannt", "Lesson accepted"],
  unlockReward: ["Новый облик", "Neues Erscheinungsbild", "New appearance"],
  view: ["Открыть", "Öffnen", "Open"],
  all: ["Все", "Alle", "All"],
  none: ["Пока нет", "Noch keine", "None yet"],
  notice: ["Сообщение системы", "Systemnachricht", "System message"],
  taskLockedHelp: [
    "Сначала открой навык в разделе «Навыки и открытия».",
    "Schalte die Fähigkeit zuerst unter «Fähigkeiten und Freigaben» frei.",
    "First unlock the skill under Skills and unlocks.",
  ],
  pendingDevice: [
    "Ожидает подтверждения родителя",
    "Wartet auf Bestätigung der Eltern",
    "Awaiting parent approval",
  ],
  balancePreview: [
    "Опыт сохраняется. Уровень: {old} → {next}.",
    "XP bleiben erhalten. Stufe: {old} → {next}.",
    "Experience is preserved. Level: {old} → {next}.",
  ],
  notFound: ["Профиль не найден", "Profil nicht gefunden", "Profile not found"],
  errorGeneric: [
    "Не удалось выполнить действие. Обнови страницу и попробуй ещё раз.",
    "Aktion fehlgeschlagen. Seite aktualisieren und erneut versuchen.",
    "Action failed. Refresh and try again.",
  ],
};
Object.assign(rows, {
  skillRewards: ["Награды навыка", "Fähigkeitsbelohnungen", "Skill rewards"],
  rewardID: ["ID награды", "Belohnungs-ID", "Reward ID"],
  addReward: ["Новый титул навыка", "Neuer Fähigkeitstitel", "New skill title"],
  expired: ["Срок доступа истёк", "Zugriff abgelaufen", "Access expired"],
});
const errors = {
  duplicate_code: [
    "Этот код уже есть в профиле. Выбери другой или оставь поле пустым.",
    "Dieser Code existiert im Profil. Anderen Code wählen oder Feld leer lassen.",
    "This code already exists in this profile. Choose another or leave it blank.",
  ],
  forbidden: [
    "Нет роли администратора Hunter. Роль назначается владельцем проекта.",
    "Keine Hunter-Administratorrolle. Die Projektleitung muss sie zuweisen.",
    "No Hunter admin role. The project owner must assign it.",
  ],
  device_required: [
    "Сначала привяжи устройство.",
    "Verknüpfe zuerst das Gerät.",
    "Link this device first.",
  ],
  rate_limit: [
    "Слишком много запросов. Подожди минуту.",
    "Zu viele Anfragen. Warte eine Minute.",
    "Too many requests. Wait a minute.",
  ],
  version_conflict: [
    "Решение уже изменилось. Обнови данные.",
    "Entscheidung wurde geändert. Daten aktualisieren.",
    "The decision changed. Refresh the data.",
  ],
  already_pending: [
    "Этот результат уже ожидает проверки.",
    "Dieses Ergebnis wartet bereits auf Prüfung.",
    "This assignment already awaits review.",
  ],
  already_accepted: [
    "Этот результат уже зачтён.",
    "Dieses Ergebnis ist bereits anerkannt.",
    "This result is already accepted.",
  ],
  invalid_result: [
    "Результат должен быть целым числом от 0 до Y и не меньше зачтённого.",
    "Das Ergebnis muss ganzzahlig zwischen 0 und Y sein und darf nicht unter dem anerkannten Wert liegen.",
    "Enter an integer from 0 to Y, no lower than the accepted score.",
  ],
  skill_locked: [
    "Сначала родитель должен открыть навык.",
    "Zuerst müssen die Eltern die Fähigkeit freigeben.",
    "Your parent must unlock this skill first.",
  ],
  condition_cycle: [
    "Условия образуют замкнутый круг.",
    "Die Bedingungen bilden einen Kreis.",
    "The conditions contain a cycle.",
  ],
  invalid_condition: [
    "Условие невозможно или некорректно.",
    "Bedingung ist unmöglich oder ungültig.",
    "Impossible or invalid condition.",
  ],
  skill_dependency: [
    "Другой закрытый навык зависит от этого.",
    "Eine andere gesperrte Fähigkeit hängt davon ab.",
    "Another locked skill depends on this one.",
  ],
  reason_required: [
    "Укажи причину / комментарий.",
    "Grund oder Rückmeldung eingeben.",
    "Provide a reason or feedback.",
  ],
  correction_required: [
    "Для уменьшения зачтённого результата используй корректировку.",
    "Zum Senken des anerkannten Ergebnisses die Korrektur verwenden.",
    "Use a correction to reduce an accepted result.",
  ],
  theme_unavailable: [
    "Эта вселенная ещё недоступна.",
    "Dieses Universum ist noch nicht verfügbar.",
    "This universe is not available yet.",
  ],
  theme_wait: [
    "Условия смены ещё не выполнены.",
    "Wechselbedingungen noch nicht erfüllt.",
    "Change conditions are not met yet.",
  ],
  event_claimed: [
    "Эта награда открыта на другом экране. Подожди немного.",
    "Diese Belohnung ist auf einem anderen Bildschirm geöffnet. Bitte kurz warten.",
    "This reward is open on another screen. Wait a moment.",
  ],
  request_conflict: [
    "Запрос изменился. Обнови страницу.",
    "Anfrage geändert. Seite aktualisieren.",
    "Request changed. Refresh the page.",
  ],
  device_exists: [
    "Это устройство уже зарегистрировано.",
    "Dieses Gerät ist bereits registriert.",
    "This device is already registered.",
  ],
  invalid_input: [
    "Проверь введённые значения.",
    "Prüfe die Eingaben.",
    "Check the entered values.",
  ],
  not_found: [
    "Запись не найдена.",
    "Eintrag nicht gefunden.",
    "Record not found.",
  ],
  invalid_title: [
    "Этот титул ещё не открыт.",
    "Dieser Titel ist noch nicht freigeschaltet.",
    "This title is not unlocked yet.",
  ],
};
Object.entries(errors).forEach(([k, v]) => (rows["error." + k] = v));
Object.assign(rows, soloTranslations);
export const dictionaries = Object.fromEntries(
  ["ru", "de", "en"].map((l, i) => [
    l,
    Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v[i]])),
  ]),
);
export let lang = "ru";
export function setLanguage(l) {
  lang = ["ru", "de", "en"].includes(l) ? l : "ru";
  if (typeof document !== "undefined") document.documentElement.lang = lang;
}
export function t(k, vars = {}) {
  let s = dictionaries[lang][k] ?? dictionaries.ru[k] ?? t("errorGeneric");
  return s.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");
}
export const has = (k) => k in dictionaries.ru;
export const number = (n) =>
  new Intl.NumberFormat(lang === "de" ? "de-CH" : lang).format(n);
export const date = (s) =>
  new Intl.DateTimeFormat(lang === "de" ? "de-CH" : lang, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(s));
export const name = (s) =>
  s.names?.[lang] || s.names?.ru || s.names?.en || s.id;
export const skillName = (s) =>
  has("skill." + s.id) ? t("skill." + s.id) : name(s);
export function errorText(e) {
  const m = e?.message || "";
  if (e?.code === "23505")
    return t(
      m.includes("tasks_profile_id_code_key")
        ? "error.duplicate_code"
        : "error.already_pending",
    );
  if (m.includes("Invalid login credentials"))
    return lang === "ru"
      ? "Неверный email или пароль."
      : lang === "de"
        ? "E-Mail oder Passwort ungültig."
        : "Invalid email or password.";
  const key = Object.keys(errors).find((k) => m.includes(k));
  return key
    ? t("error." + key)
    : /fetch|network|offline|timeout/i.test(m)
      ? t("offline")
      : t("errorGeneric");
}
