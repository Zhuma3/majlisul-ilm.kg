// Checks lubab_lessons_1_74.js: every quote must stand, letter for letter
// (harakat aside), on the pages it cites. Run: node scripts/check-lubab-lessons.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({ console });
const load = (file, name) =>
  vm.runInContext(`${fs.readFileSync(path.join(ROOT, file), "utf8")};${name}`, ctx);

const pages = load("lubab_book_data.js", "LUBAB_BOOK_PAGES");
const lessons = load("lubab_lessons_1_74.js", "LUBAB_LESSONS_1_74");
const LAST_LOCAL_PAGE = 203; // 204-226 are only on Shamela (book 21496)

const clean = (s) => s
  .replace(/ *\([١٢٣]\) *|\[نواقض الوضوء\]/g, " ")
  .replace(/^- /gm, "")
  .replace(/[\u064B-\u0652]/g, "")
  .replace(/\s+/g, " ")
  .replace(/ ([،؛.:])/g, "$1")
  .trim();
const matn = (id) => pages[id].split(/\nــ/)[0];
const range = (from, to) => {
  const parts = [];
  for (let p = from; p <= to; p++) parts.push(clean(matn(p)));
  return clean(parts.join(" "));
};

const errors = [];
let quotes = 0;
const notLocal = [];
for (let n = 1; n <= 74; n++) {
  const les = lessons[n];
  if (!les) { errors.push(`lesson ${n} is missing`); continue; }
  const next = lessons[n + 1];
  if (next && next.startPage < les.startPage) errors.push(`lesson ${n + 1} starts before lesson ${n}`);
  if (next && next.startPage > les.endPage + 1) errors.push(`pages between lessons ${n} and ${n + 1} are in no lesson`);
  if (les.endPage <= LAST_LOCAL_PAGE) {
    // an excerpt may start or stop at a chapter heading inside a page
    if (!range(les.startPage, les.endPage).includes(clean(les.matnExcerpt))) errors.push(`lesson ${n}: matnExcerpt differs from the book`);
  } else notLocal.push(n);
  for (const rule of les.keyRules) {
    for (const s of rule.sources || []) {
      quotes += 1;
      if (!range(s.from, s.to).includes(clean(s.text))) errors.push(`lesson ${n}: quote not on ${s.from}-${s.to}: ${s.text}`);
      if (!rule.verse.includes(s.text)) errors.push(`lesson ${n}: shown text differs from its source`);
      if (s.from < les.startPage || s.to > les.endPage) console.log(`note: lesson ${n} also quotes page ${s.from}, outside its own range`);
    }
  }
  for (const q of les.quiz) if (!(q.ans >= 0 && q.ans < q.opts.length)) errors.push(`lesson ${n}: bad quiz answer`);
}

console.log(`Quotes checked: ${quotes}. Lessons whose matn is not in the repository: ${notLocal.join(", ")}.`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("OK");
