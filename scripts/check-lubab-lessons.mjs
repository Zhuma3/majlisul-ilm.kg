// Checks lubab_lessons_1_74.js and lubab_lessons_118_271.js: every quote must stand,
// letter for letter (harakat aside), on the pages it cites and in the layer it names
// (matn or sharh). Run: node scripts/check-lubab-lessons.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({ console });
const load = (file, name) =>
  vm.runInContext(`${fs.readFileSync(path.join(ROOT, file), "utf8")};${name}`, ctx);

const pages = load("lubab_book_data.js", "LUBAB_BOOK_PAGES");
const lessons = {
  ...load("lubab_lessons_1_74.js", "LUBAB_LESSONS_1_74"),
  ...load("lubab_lessons_118_271.js", "LUBAB_LESSONS_118_271")
};
const LAST_PAGE = Math.max(...Object.keys(pages).map(Number));
// The matn of page 681 in Shamela repeats page 691 by mistake, so lessons leave it out
const SKIP = new Set([681]);

const clean = (s) => s
  .replace(/ *\([١٢٣]\) *|\[نواقض الوضوء\]/g, " ")
  .replace(/^- /gm, "")
  .replace(/[\u064B-\u0652\u0640]/g, "")
  .replace(/\s+/g, " ")
  .replace(/ ([،؛.:])/g, "$1")
  .trim();
const layer = (id, name) => {
  const text = pages[id];
  const cut = text.search(/\n?ــ/);
  if (name === "sharh") return cut < 0 ? "" : clean(text.slice(cut));
  const matn = clean(cut < 0 ? text : text.slice(0, cut));
  return SKIP.has(id) || /^[. ]*$/.test(matn) ? "" : matn;
};
const range = (from, to, name = "matn") => {
  const parts = [];
  for (let p = from; p <= to; p++) parts.push(layer(p, name));
  return clean(parts.join(" "));
};

const errors = [];
let quotes = 0;
const expected = [];
for (let n = 1; n <= 271; n++) if (n <= 75 || n >= 118) expected.push(n);
for (const n of expected) {
  const les = lessons[n];
  if (!les) { errors.push(`lesson ${n} is missing`); continue; }
  const next = lessons[n + 1];
  if (next && next.startPage < les.startPage) errors.push(`lesson ${n + 1} starts before lesson ${n}`);
  if (next && next.startPage > les.endPage) {
    const between = range(les.endPage + 1, next.startPage - 1);
    if (between) errors.push(`matn between lessons ${n} and ${n + 1} is in no lesson: ${between.slice(0, 60)}`);
  }
  if (les.endPage > LAST_PAGE) errors.push(`lesson ${n}: page ${les.endPage} is not in the book`);
  // an excerpt may start or stop at a chapter heading inside a page
  else if (!les.matnExcerpt || !range(les.startPage, les.endPage).includes(clean(les.matnExcerpt))) errors.push(`lesson ${n}: matnExcerpt differs from the book`);
  if (!les.keyRules.length) errors.push(`lesson ${n}: no rules`);
  for (const rule of les.keyRules) {
    if (!rule.ru) errors.push(`lesson ${n}: rule without an explanation`);
    if (!(rule.sources || []).length && !rule.verse.startsWith("خلاصة من إعداد الموقع")) errors.push(`lesson ${n}: rule without a source`);
    for (const s of rule.sources || []) {
      quotes += 1;
      if (!range(s.from, s.to, s.layer).includes(clean(s.text))) errors.push(`lesson ${n}: quote not in the ${s.layer || "matn"} of ${s.from}-${s.to}: ${s.text}`);
      if (!rule.verse.includes(s.text)) errors.push(`lesson ${n}: shown text differs from its source`);
      if (s.layer && rule.verse.startsWith("قال الميداني") !== (s.layer === "sharh")) errors.push(`lesson ${n}: wrong author named for a quote`);
      if (s.from < les.startPage || s.to > les.endPage) console.log(`note: lesson ${n} also quotes page ${s.from}, outside its own range`);
    }
  }
  for (const q of les.quiz) if (!(q.ans >= 0 && q.ans < q.opts.length)) errors.push(`lesson ${n}: bad quiz answer`);
}

console.log(`Lessons checked: ${expected.length}. Quotes checked: ${quotes}.`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("OK");
