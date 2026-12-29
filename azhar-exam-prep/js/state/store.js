// مخزن التقدم المتوافق مع مفتاح التخزين السابق azhar_sharia_1_prep_v2_dec2026
import { SHEETS } from "../data/sheets.js";
import { TF_ITEMS } from "../data/tf.js";
import { FLASHCARDS } from "../data/flashcards.js";
import { QUIZ } from "../data/quiz.js";
import { ESSAYS } from "../data/essays.js";
import { SUBJECTS } from "../data/syllabus.js";

export const STORE_KEY = "azhar_sharia_1_prep_v2_dec2026";

function detectAcademyTheme() {
  try {
    const raw = window.localStorage.getItem("islamic_academy_state_v2");
    if (!raw) return "light";
    return JSON.parse(raw)?.darkMode ? "dark" : "light";
  } catch {
    return "light";
  }
}

function defaultState() {
  return {
    knownCards: {},
    reviewCards: {},
    quizHistory: [],
    wrongIds: [],
    wrongTfIds: [],
    solvedQuizIds: {},
    tfAnswers: {},
    omittedSheets: {},
    studiedSheets: {},
    bookmarks: {},
    essayChecks: {},
    essayNotes: {},
    theme: detectAcademyTheme(),
    fontScale: "md",
    lastVisited: { view: "home", subject: "all", itemId: null },
  };
}

let memState = defaultState();
let state = loadState();
const listeners = new Set();

function normalizeState(parsed) {
  const base = defaultState();
  if (!parsed || typeof parsed !== "object") return base;
  return {
    ...base,
    ...parsed,
    knownCards: parsed.knownCards && typeof parsed.knownCards === "object" ? parsed.knownCards : {},
    reviewCards: parsed.reviewCards && typeof parsed.reviewCards === "object" ? parsed.reviewCards : {},
    quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
    wrongTfIds: Array.isArray(parsed.wrongTfIds) ? parsed.wrongTfIds : [],
    solvedQuizIds: parsed.solvedQuizIds && typeof parsed.solvedQuizIds === "object" ? parsed.solvedQuizIds : {},
    tfAnswers: parsed.tfAnswers && typeof parsed.tfAnswers === "object" ? parsed.tfAnswers : {},
    omittedSheets: parsed.omittedSheets && typeof parsed.omittedSheets === "object" ? parsed.omittedSheets : {},
    studiedSheets: parsed.studiedSheets && typeof parsed.studiedSheets === "object" ? parsed.studiedSheets : {},
    bookmarks: parsed.bookmarks && typeof parsed.bookmarks === "object" ? parsed.bookmarks : {},
    essayChecks: parsed.essayChecks && typeof parsed.essayChecks === "object" ? parsed.essayChecks : {},
    essayNotes: parsed.essayNotes && typeof parsed.essayNotes === "object" ? parsed.essayNotes : {},
    theme: parsed.theme === "dark" ? "dark" : "light",
    fontScale: ["sm", "md", "lg"].includes(parsed.fontScale) ? parsed.fontScale : "md",
    lastVisited:
      parsed.lastVisited && typeof parsed.lastVisited === "object"
        ? { ...base.lastVisited, ...parsed.lastVisited }
        : base.lastVisited,
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return normalizeState(memState);
  }
}

function persist() {
  memState = JSON.parse(JSON.stringify(state));
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // التخزين المؤقت في الذاكرة يعمل تلقائياً إذا مُنع localStorage
  }
  listeners.forEach((fn) => fn(state));
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(mutator) {
  mutator(state);
  persist();
}

export function bookmarkKey(type, id) {
  return `${type}:${id}`;
}

export function isBookmarked(type, id) {
  return Boolean(state.bookmarks[bookmarkKey(type, id)]);
}

export function toggleBookmark(type, id) {
  const key = bookmarkKey(type, id);
  const next = !state.bookmarks[key];
  if (next) state.bookmarks[key] = true;
  else delete state.bookmarks[key];
  persist();
  return next;
}

export function toggleStudiedSheet(id) {
  if (state.studiedSheets[id]) delete state.studiedSheets[id];
  else state.studiedSheets[id] = true;
  persist();
  return Boolean(state.studiedSheets[id]);
}

export function recordTfAnswer(id, chosenBool, isCorrect) {
  state.tfAnswers[id] = chosenBool;
  const set = new Set(state.wrongTfIds);
  if (isCorrect) set.delete(id);
  else set.add(id);
  state.wrongTfIds = [...set];
  persist();
}

export function resetTfSubject(subjectId) {
  const targetIds = new Set(
    TF_ITEMS.filter((item) => subjectId === "all" || item.subject === subjectId).map((x) => x.id)
  );
  targetIds.forEach((id) => {
    delete state.tfAnswers[id];
  });
  state.wrongTfIds = state.wrongTfIds.filter((id) => !targetIds.has(id));
  persist();
}

export function markCardKnown(id) {
  state.knownCards[id] = true;
  delete state.reviewCards[id];
  persist();
}

export function markCardReview(id) {
  state.reviewCards[id] = true;
  delete state.knownCards[id];
  persist();
}

export function recordQuizAnswer(id, isCorrect) {
  state.solvedQuizIds[id] = isCorrect;
  const set = new Set(state.wrongIds);
  if (isCorrect) set.delete(id);
  else set.add(id);
  state.wrongIds = [...set];
  persist();
}

export function saveQuizResult(record) {
  state.quizHistory.unshift({
    ...record,
    date: new Date().toISOString(),
  });
  if (state.quizHistory.length > 25) {
    state.quizHistory = state.quizHistory.slice(0, 25);
  }
  persist();
}

export function toggleEssayCheck(essayId, idx) {
  const key = `${essayId}:${idx}`;
  if (state.essayChecks[key]) delete state.essayChecks[key];
  else state.essayChecks[key] = true;
  persist();
}

export function setEssayNote(essayId, text) {
  state.essayNotes[essayId] = text;
  persist();
}

export function getSubjectStats(subjectId) {
  const sheets = SHEETS.filter((x) => x.subject === subjectId);
  const tfs = TF_ITEMS.filter((x) => x.subject === subjectId);
  const cards = FLASHCARDS.filter((x) => x.subject === subjectId);
  const quizzes = QUIZ.filter((x) => x.subject === subjectId);
  const essays = ESSAYS.filter((x) => x.subject === subjectId);

  const sheetsDone = sheets.filter((x) => state.studiedSheets[x.id]).length;
  const tfDone = tfs.filter((x) => typeof state.tfAnswers[x.id] === "boolean").length;
  const tfCorrect = tfs.filter((x) => state.tfAnswers[x.id] === x.ans).length;
  const cardsKnown = cards.filter((x) => state.knownCards[x.id]).length;
  const cardsReview = cards.filter((x) => state.reviewCards[x.id]).length;
  const quizDone = quizzes.filter((x) => x.id in state.solvedQuizIds).length;
  const quizCorrect = quizzes.filter((x) => state.solvedQuizIds[x.id] === true).length;
  const essaysTouched = essays.filter(
    (e) =>
      (state.essayNotes[e.id] && state.essayNotes[e.id].trim().length > 0) ||
      e.checklist.some((_, idx) => state.essayChecks[`${e.id}:${idx}`])
  ).length;

  const totalUnits = sheets.length + tfs.length + cards.length + quizzes.length + essays.length;
  const doneUnits = sheetsDone + tfDone + cardsKnown + quizDone + essaysTouched;
  const masteryPct = totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0;

  return {
    sheetsTotal: sheets.length,
    sheetsDone,
    tfTotal: tfs.length,
    tfDone,
    tfCorrect,
    cardsTotal: cards.length,
    cardsKnown,
    cardsReview,
    quizTotal: quizzes.length,
    quizDone,
    quizCorrect,
    essaysTotal: essays.length,
    essaysTouched,
    totalUnits,
    doneUnits,
    masteryPct,
  };
}

export function getMistakeCounts() {
  const wrongTf = TF_ITEMS.filter(
    (item) => typeof state.tfAnswers[item.id] === "boolean" && state.tfAnswers[item.id] !== item.ans
  ).length;
  const wrongQuiz = state.wrongIds.filter((id) => QUIZ.some((q) => q.id === id)).length;
  return {
    wrongTf,
    wrongQuiz,
    total: wrongTf + wrongQuiz,
  };
}

export function getOverallStats() {
  let totalUnits = 0;
  let doneUnits = 0;
  let sheetsDone = 0;
  let cardsKnown = 0;
  let tfDone = 0;
  let quizDone = 0;
  let essaysTouched = 0;

  const bySubject = {};
  for (const s of SUBJECTS) {
    const st = getSubjectStats(s.id);
    bySubject[s.id] = st;
    totalUnits += st.totalUnits;
    doneUnits += st.doneUnits;
    sheetsDone += st.sheetsDone;
    cardsKnown += st.cardsKnown;
    tfDone += st.tfDone;
    quizDone += st.quizDone;
    essaysTouched += st.essaysTouched;
  }

  return {
    totalUnits,
    doneUnits,
    masteryPct: totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0,
    sheetsTotal: SHEETS.length,
    sheetsDone,
    cardsTotal: FLASHCARDS.length,
    cardsKnown,
    tfTotal: TF_ITEMS.length,
    tfDone,
    quizTotal: QUIZ.length,
    quizDone,
    essaysTotal: ESSAYS.length,
    essaysTouched,
    bookmarkCount: Object.keys(state.bookmarks).length,
    mistakes: getMistakeCounts(),
    bySubject,
  };
}

export function exportBackupJson() {
  return JSON.stringify(
    {
      schema: STORE_KEY,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function importBackupJson(rawText) {
  const parsed = JSON.parse(rawText);
  const payload = parsed && typeof parsed === "object" && parsed.data ? parsed.data : parsed;
  if (!payload || typeof payload !== "object") {
    throw new Error("بنية ملف النسخة الاحتياطية غير صالحة.");
  }
  const hasKnownKey = [
    "knownCards",
    "reviewCards",
    "quizHistory",
    "wrongIds",
    "tfAnswers",
    "studiedSheets",
    "essayChecks",
    "essayNotes",
  ].some((k) => k in payload);
  if (!hasKnownKey) {
    throw new Error("الملف لا يحتوي على بيانات تقدم متوافقة مع هذه المنصة.");
  }
  state = normalizeState({ ...payload, theme: state.theme, fontScale: state.fontScale });
  persist();
}

export function resetAll() {
  const { theme, fontScale } = state;
  state = defaultState();
  state.theme = theme;
  state.fontScale = fontScale;
  persist();
}
