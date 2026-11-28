// Application state. Same schema as the legacy `islamic_academy_state_v2`
// (courseProgress / lessonNotes / timestampNotes / quizScores ...) so progress carries over 1:1.
// Legacy keys are only ever READ (one-way import) and never written.

import { debounce, toast } from "./dom.js";

export const KEY = "aalim_state_v1";
export const LEGACY_KEY = "islamic_academy_state_v2";
export const LEGACY_V1_KEY = "alfiyyah_planner_state_v1";
export const LEGACY_HIFZ_KEY = "islamic_academy_hifz_mastery_v1";

let state = null;
let lastQuotaWarnAt = 0;
const subs = new Set();

export function defaultProgress(course) {
  return {
    currentLesson: 1,
    startedAt: null,
    completedAt: null,
    completedLessons: {},
    lessonNotes: {},
    timestampNotes: {},
    quizScores: {},
    completedRevisions: {},
    teachingReadiness: {},
    weeklyChecks: {},
    completedWeeklyCount: 0,
    dailyChecks: {},
    dailyScratchpad: "",
    flashcards: JSON.parse(JSON.stringify((course && course.defaultFlashcards) || [])),
    miniLessons: {},
  };
}

function baseState() {
  return {
    schema: 1,
    darkMode: false,
    playbackSpeed: 1,
    studentName: "",
    activeCourseId: "alfiyyah",
    lastWatched: { courseId: "alfiyyah", lesson: 1, updatedAt: null },
    studyHistory: {},
    spacedQueue: [],
    customCourses: {},
    courseProgress: {},
    bookmarks: [],
    hifzMastery: {},
    meta: { createdAt: new Date().toISOString(), importedFromLegacyAt: null },
  };
}

function convertV1ToV2(v1) {
  if (!v1 || typeof v1 !== "object") return null;
  return {
    darkMode: !!v1.darkMode,
    playbackSpeed: v1.playbackSpeed || 1,
    activeCourseId: "alfiyyah",
    courseProgress: {
      alfiyyah: {
        ...defaultProgress(null),
        currentLesson: v1.currentLesson || 1,
        completedLessons: v1.completedLessons || {},
        lessonNotes: v1.lessonNotes || {},
        completedRevisions: v1.completedRevisions || {},
        teachingReadiness: v1.teachingReadiness || {},
        weeklyChecks: v1.weeklyChecks || {},
        completedWeeklyCount: v1.completedWeeklyCount || 0,
        dailyChecks: v1.dailyChecks || {},
        dailyScratchpad: v1.dailyScratchpad || "",
        flashcards: Array.isArray(v1.flashcards) ? v1.flashcards : [],
        miniLessons: v1.miniLessons || {},
      },
    },
  };
}

export function readLegacy() {
  let out = null;
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw) out = JSON.parse(raw);
  } catch { /* ignore */ }
  if (!out) {
    try {
      const rawV1 = localStorage.getItem(LEGACY_V1_KEY);
      if (rawV1) out = convertV1ToV2(JSON.parse(rawV1));
    } catch { /* ignore */ }
  }
  try {
    const rawHifz = localStorage.getItem(LEGACY_HIFZ_KEY);
    if (rawHifz) {
      const hifz = JSON.parse(rawHifz);
      if (hifz && typeof hifz === "object") {
        out = out || { courseProgress: {} };
        out.hifzMastery = hifz;
      }
    }
  } catch { /* ignore */ }
  return out;
}

/** Merge a legacy/exported state over the base schema (non-destructive). */
export function mergeIntoSchema(src) {
  const s = { ...baseState(), ...src };
  s.courseProgress = { ...(src.courseProgress || {}) };
  s.customCourses = { ...(src.customCourses || {}) };
  if (!Array.isArray(s.spacedQueue)) s.spacedQueue = [];
  if (!s.studyHistory || typeof s.studyHistory !== "object") s.studyHistory = {};
  if (!s.hifzMastery || typeof s.hifzMastery !== "object") s.hifzMastery = {};
  if (!s.lastWatched) s.lastWatched = { courseId: s.activeCourseId || "alfiyyah", lesson: 1, updatedAt: null };
  if (!Array.isArray(s.bookmarks)) s.bookmarks = [];
  s.schema = 1;
  return s;
}

export function initState() {
  let loaded = null;
  let hadRaw = false;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw != null) {
      hadRaw = true;
      loaded = JSON.parse(raw);
    }
  } catch (e) {
    console.error("state parse failed", e);
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(`${KEY}_corrupt_${Date.now()}`, raw);
    } catch { /* quota full */ }
    setTimeout(() => toast("تنبيه: تعذّرت قراءة البيانات السابقة فحُفظت نسخة احتياطية منها"), 50);
  }
  if (!loaded && !hadRaw) {
    const legacy = readLegacy();
    if (legacy) {
      loaded = mergeIntoSchema(JSON.parse(JSON.stringify(legacy)));
      loaded.meta = { ...loaded.meta, importedFromLegacyAt: new Date().toISOString() };
      state = loaded;
      persistNow();
      return state;
    }
  }
  state = loaded ? mergeIntoSchema(loaded) : baseState();
  if (!hadRaw) persistNow();
  return state;
}

export const getState = () => state;

const persistSoon = debounce(() => persistNow(), 250);
export function persistNow() {
  if (!state) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error("persist failed", e);
    if (Date.now() - lastQuotaWarnAt > 5000) {
      lastQuotaWarnAt = Date.now();
      toast("تنبيه: تعذّر حفظ التقدّم (قد تكون ذاكرة المتصفح ممتلئة) — صدّر نسخة احتياطية");
    }
  }
}

window.addEventListener("pagehide", () => persistSoon.flush());
window.addEventListener("beforeunload", () => persistSoon.flush());
window.addEventListener("storage", (e) => {
  if (e.key !== KEY || !e.newValue) return;
  try {
    state = mergeIntoSchema(JSON.parse(e.newValue));
    document.documentElement.dataset.theme = state.darkMode ? "dark" : "light";
    subs.forEach((f) => f(state));
  } catch (err) {
    console.error("cross-tab sync failed", err);
  }
});

export function update(mutator, { immediate = false } = {}) {
  mutator(state);
  immediate ? persistNow() : persistSoon();
  subs.forEach((f) => f(state));
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function replaceState(next) {
  persistSoon.cancel();
  state = mergeIntoSchema(next);
  persistNow();
  subs.forEach((f) => f(state));
}

export function progressOf(courseId, course) {
  if (!state.courseProgress[courseId]) {
    state.courseProgress[courseId] = defaultProgress(course);
  } else {
    state.courseProgress[courseId] = { ...defaultProgress(course), ...state.courseProgress[courseId] };
  }
  return state.courseProgress[courseId];
}

export function completedCount(courseId) {
  const p = state.courseProgress[courseId];
  if (!p || !p.completedLessons) return 0;
  return Object.keys(p.completedLessons).filter((k) => p.completedLessons[k]).length;
}

export function recordActivity({ minutes = 0, lessons = 0, quizzes = 0 } = {}) {
  const day = new Date().toISOString().slice(0, 10);
  const h = state.studyHistory[day] || { minutes: 0, lessons: 0, quizzes: 0 };
  h.minutes += minutes;
  h.lessons += lessons;
  h.quizzes += quizzes;
  state.studyHistory[day] = h;
}
