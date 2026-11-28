// Generic multiple-choice quiz. Items are normalised to { q, opts[], ans, exp }.

import { esc } from "../core/dom.js";

export const fromLubab = (items = []) => items.map((x) => ({ q: x.q, opts: x.opts, ans: x.ans, exp: x.exp }));
export const fromAlfiyyah = (items = []) => items.map((x) => ({ q: x.q, opts: x.options, ans: x.answer, exp: x.explanation }));
export const fromMantiq = (items = []) => items.map((x) => ({ q: x.qAr, qRu: x.qRu, opts: x.opts, ans: x.ans, exp: x.exp }));
export const fromMunazara = (x) =>
  x
    ? [{ q: x.questionAr, qRu: x.questionRu, opts: x.options.map((o) => o.ar), optsRu: x.options.map((o) => o.ru), ans: x.correctIndex, exp: x.explanationAr, expRu: x.explanationRu }]
    : [];

export function mountQuiz(root, items, { saved = null, onDone = () => {} } = {}) {
  if (!items.length) {
    root.innerHTML = `<p class="muted">لا يوجد اختبار لهذا الدرس بعد.</p>`;
    return () => {};
  }
  const answers = {};
  root.innerHTML = `
    ${saved ? `<p class="note">آخر نتيجة محفوظة: <b>${saved.score}</b> من ${saved.total}</p>` : ""}
    ${items
      .map(
        (it, i) => `
      <div class="q" data-q="${i}">
        <p class="q-text"><b>${i + 1}.</b> ${esc(it.q)}</p>
        ${it.qRu ? `<p class="muted ru">${esc(it.qRu)}</p>` : ""}
        <div class="opts">${it.opts
          .map((o, j) => `<button type="button" class="opt" data-q="${i}" data-o="${j}">${esc(o)}${it.optsRu ? `<small class="ru">${esc(it.optsRu[j])}</small>` : ""}</button>`)
          .join("")}</div>
        <div class="exp" hidden></div>
      </div>`
      )
      .join("")}
    <p class="score" hidden></p>`;

  const onClick = (e) => {
    const b = e.target instanceof Element ? e.target.closest(".opt") : null;
    if (!b || !root.contains(b)) return;
    const i = Number(b.dataset.q);
    if (answers[i] !== undefined) return;
    const j = Number(b.dataset.o);
    answers[i] = j;
    const it = items[i];
    const qEl = root.querySelector(`.q[data-q="${i}"]`);
    qEl.querySelectorAll(".opt").forEach((el) => {
      const k = Number(el.dataset.o);
      el.disabled = true;
      if (k === it.ans) el.classList.add("right");
      else if (k === j) el.classList.add("wrong");
    });
    const exp = qEl.querySelector(".exp");
    exp.hidden = false;
    exp.innerHTML = `<b>${j === it.ans ? "✔ صحيح" : "✘ غير صحيح"}</b> — ${esc(it.exp || "")}${it.expRu ? `<div class="ru muted">${esc(it.expRu)}</div>` : ""}`;
    if (Object.keys(answers).length === items.length) {
      const score = items.filter((x, k) => answers[k] === x.ans).length;
      const sc = root.querySelector(".score");
      sc.hidden = false;
      sc.textContent = `النتيجة: ${score} من ${items.length}`;
      onDone({ score, total: items.length, answers: { ...answers } });
    }
  };
  root.addEventListener("click", onClick);
  return () => root.removeEventListener("click", onClick);
}
