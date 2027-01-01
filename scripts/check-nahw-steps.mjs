// Проверяет, что весь материал Академии Аджуррумии (матн, условия, образцы, упражнения, вопросы)
// из nahw-academy/data/modules стоит хотя бы в одном из 30 шагов (STEP_PARTS в days.js).
// Запуск: node scripts/check-nahw-steps.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "nahw-academy");
const win = {};
new Function("window", fs.readFileSync(path.join(dir, "days.js"), "utf8"))(win);
const steps = win.NahwDays.parts;
const errors = [];
const totals = {};
if (Object.keys(steps).length !== 30) errors.push("шагов не 30");

for (const lang of ["", "ru", "ky"]) {
  for (let i = 1; i <= 12; i += 1) {
    const id = `m${String(i).padStart(2, "0")}`;
    const mod = JSON.parse(fs.readFileSync(path.join(dir, "data/modules", lang, `${id}.json`), "utf8"));
    const rule = mod.tabs.rule;
    const have = {
      matn: rule.matn.map((_, k) => k + 1),
      cond: rule.conditions.map((_, k) => k),
      models: mod.tabs.models.map((_, k) => k),
      drills: mod.tabs.drills.map((_, k) => k),
      recall: mod.recall.map((_, k) => k),
      sum: rule.restatement ? [1] : [],
      gov: rule.governor ? [1] : [],
      table: rule.contrast ? [1] : []
    };
    for (const [kind, all] of Object.entries(have)) {
      const used = new Set(Object.values(steps).flat().filter(([m]) => m === id).flatMap(([, x]) => x[kind] ?? []));
      all.filter((k) => !used.has(k)).forEach((k) => errors.push(`${lang || "ar"} ${id} ${kind} ${k}: нет ни в одном шаге`));
      [...used].filter((k) => !all.includes(k)).forEach((k) => errors.push(`${lang || "ar"} ${id} ${kind} ${k}: в шаге есть, в данных нет`));
      if (!lang) totals[kind] = (totals[kind] || 0) + all.length;
    }
  }
}
errors.forEach((e) => console.error(e));
console.log(errors.length ? `Ошибок: ${errors.length}` : `Всё на месте: ${JSON.stringify(totals)}`);
process.exitCode = errors.length ? 1 : 0;
