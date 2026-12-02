// Theme-local content. Progress and IDs live outside this module.
export const translations = {};
const rankNames = {
  E: ["Охотник-новичок", "Anfänger", "Novice hunter"],
  D: ["Искатель приключений", "Abenteurer", "Adventurer"],
  C: ["Исследователь подземелий", "Dungeonforscher", "Dungeon explorer"],
  B: ["Опытный охотник", "Erfahrener Hunter", "Seasoned hunter"],
  A: ["Элитный охотник", "Elite-Hunter", "Elite hunter"],
  S: ["Охотник высшего ранга", "Spitzen-Hunter", "Supreme hunter"],
  "S+": ["Повелитель теней", "Herrscher der Schatten", "Shadow lord"],
  Monarch: ["Монарх теней", "Schattenmonarch", "Shadow monarch"],
};
Object.entries(rankNames).forEach(([k, v]) => (translations["rank." + k] = v));
const titles = [
  ["Искра пробуждения", "Funke des Erwachens", "Spark of awakening"],
  ["Хранитель рун", "Hüter der Runen", "Rune keeper"],
  ["Следопыт бездны", "Späher der Tiefe", "Abyss pathfinder"],
  ["Клинок рассвета", "Klinge der Morgenröte", "Dawn blade"],
  ["Страж портала", "Wächter des Portals", "Portal guardian"],
  ["Покоритель подземелий", "Bezwinger der Dungeons", "Dungeon conqueror"],
  ["Сердце тени", "Herz der Schatten", "Heart of shadow"],
  ["Наследник ночи", "Erbe der Nacht", "Heir of night"],
  ["Владыка пробуждения", "Meister des Erwachens", "Master of awakening"],
  [
    "Монарх вечных теней",
    "Monarch ewiger Schatten",
    "Monarch of eternal shadows",
  ],
];
titles.forEach((v, i) => (translations["title:" + (i + 1) * 10] = v));
Object.entries({
  math: ["Магия чисел", "Magie der Zahlen", "Magic of numbers"],
  german: ["Руны знаний", "Runen des Wissens", "Runes of knowledge"],
  russian: ["Сила слова", "Kraft der Worte", "Power of words"],
  french: ["Искусство заклинаний", "Kunst der Zaubersprüche", "Art of spells"],
  english: ["Язык странствий", "Sprache der Reisen", "Language of journeys"],
  sport: ["Сила охотника", "Kraft des Hunters", "Hunter’s strength"],
  creative: ["Искра творения", "Funke der Schöpfung", "Spark of creation"],
}).forEach(([k, v]) => (translations["skill." + k] = v));

export const solo = {
  id: "solo",
  labelKey: "solo",
  art: "hunter-evolution.webp",
  stages: [
    { level: 1, index: 0 },
    { level: 36, index: 1 },
    { level: 76, index: 2 },
  ],
  palette: { energy: "#79d7ff", aura: "#a59bff" },
  effects: { particles: 18, sceneLeaseSeconds: 45 },
  sound: { notes: [440, 554, 659], majorNote: 880 },
};
