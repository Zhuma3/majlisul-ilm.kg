// Course catalog: builtin courses (from extracted legacy data) + user custom courses from state.

import { getJSON } from "./data.js";
import { getState } from "./store.js";

export const FACULTIES = [
  { id: "all", label: "جميع العلوم", icon: "🏛️" },
  { id: "fiqh", label: "الفقه وأصوله", icon: "⚖️" },
  { id: "aqeedah", label: "العقيدة", icon: "🛡️" },
  { id: "aqliyyah", label: "العلوم العقلية والمنطق", icon: "🧠" },
  { id: "nahw", label: "النحو والصرف", icon: "📖" },
  { id: "hadith_tafsir", label: "التفسير والحديث والسيرة", icon: "🌙" },
  { id: "tasawwuf", label: "التصوف والأخلاق", icon: "✨" },
];

export const LEVELS = {
  alfiyyah: { level: 1, label: "المستوى ١: المبتدئ" },
  fiqh: { level: 1, label: "المستوى ١: المبتدئ" },
  seerah: { level: 1, label: "المستوى ١: المبتدئ" },
  mantiq_beginners: { level: 1, label: "المستوى ١: المبتدئ" },
  mantiq_kyrgyz: { level: 1, label: "المستوى ١: المبتدئ" },
  hidayah: { level: 2, label: "المستوى ٢: المتوسط" },
  mantiq: { level: 2, label: "المستوى ٢: المتوسط" },
  usul: { level: 3, label: "المستوى ٣: المتقدم" },
  qafw_al_athar: { level: 3, label: "المستوى ٣: المتقدم" },
  munazara: { level: 4, label: "المستوى ٤: المتخصص" },
};

let builtin = null;
let discipline = null;

export async function loadCatalog() {
  if (builtin) return;
  [builtin, discipline] = await Promise.all([
    getJSON("app/builtin_courses.json"),
    getJSON("app/discipline_config.json"),
  ]);
}

export function disciplineOf(id) {
  return (discipline && discipline[id]) || null;
}

function decorate(c) {
  const d = disciplineOf(c.id);
  return {
    ...c,
    faculty: (d && d.faculty) || c.faculty || "all",
    level: (LEVELS[c.id] && LEVELS[c.id].label) || "",
    videos: (c.videos || []).slice().sort((a, b) => a.lesson - b.lesson),
    custom: !builtin[c.id],
  };
}

export function allCourses() {
  const list = Object.values(builtin).map(decorate);
  const custom = (getState().customCourses) || {};
  for (const [id, c] of Object.entries(custom)) {
    if (builtin[id]) continue;
    list.push(decorate({ id, icon: "📘", category: "مساق مخصص", instructor: "", totalLessons: (c.videos || []).length, ...c }));
  }
  return list;
}

export function getCourse(id) {
  return allCourses().find((c) => c.id === id) || null;
}

export function lessonCount(course) {
  return course.totalLessons || course.videos.length;
}

export function videoFor(course, n) {
  return course.videos.find((v) => Number(v.lesson) === Number(n)) || null;
}
