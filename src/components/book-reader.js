// Reusable page reader: chips for a lesson's page range, whole-book select,
// previous/next, font size and full-text search across every page.

import { esc, arDigits, normAr, findNormalizedSpan } from "../core/dom.js";

export function mountBookReader(root, { pages, start = null, end = null, initial = null, title = "", links = [], pageLabel = null }) {
  const nums = Object.keys(pages).map(Number).sort((a, b) => a - b);
  if (!nums.length) {
    root.innerHTML = `<p class="muted">لا توجد صفحات متاحة لهذا الكتاب.</p>`;
    return () => {};
  }
  const min = nums[0];
  const max = nums[nums.length - 1];
  let cur = initial ?? start ?? min;
  if (!pages[cur] && pages[cur] !== "") cur = nums.find((n) => n >= cur) ?? min;
  let size = Number(localStorage.getItem("aalim_reader_font")) || 20;
  const label = pageLabel || ((n) => `صفحة ${arDigits(n)}`);

  root.innerHTML = `
    <div class="reader">
      <div class="reader-head">
        <strong class="reader-title">${esc(title)}</strong>
        <span class="reader-links">${links.map((l) => `<a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</span>
      </div>
      ${start != null && end != null ? `<div class="chips" data-role="chips"></div>` : ""}
      <div class="reader-bar">
        <button class="btn btn-xs" data-act="prev" type="button">‹ السابقة</button>
        <select data-role="select" aria-label="اختر الصفحة"></select>
        <button class="btn btn-xs" data-act="next" type="button">التالية ›</button>
        <span class="spacer"></span>
        <button class="btn btn-xs btn-outline" data-act="smaller" type="button" aria-label="تصغير الخط">أ−</button>
        <button class="btn btn-xs btn-outline" data-act="bigger" type="button" aria-label="تكبير الخط">أ+</button>
      </div>
      <div class="reader-search"><input type="search" data-role="q" placeholder="بحث في نص الكتاب كاملاً…" aria-label="بحث في الكتاب"></div>
      <div class="search-hits" data-role="hits" hidden></div>
      <article class="book-page" data-role="page" dir="rtl"></article>
    </div>`;

  const sel = root.querySelector("[data-role=select]");
  sel.innerHTML = nums.map((n) => `<option value="${n}">${esc(label(n))}</option>`).join("");
  const pageEl = root.querySelector("[data-role=page]");
  const chipsEl = root.querySelector("[data-role=chips]");
  const hitsEl = root.querySelector("[data-role=hits]");

  function render() {
    sel.value = String(cur);
    pageEl.style.fontSize = size + "px";
    const txt = pages[cur];
    pageEl.textContent = txt && txt.trim() ? txt : "(صفحة فارغة في النص المرقمن)";
    if (chipsEl) {
      const arr = [];
      for (let n = start; n <= end; n++) if (pages[n] !== undefined) arr.push(n);
      chipsEl.innerHTML = arr.map((n) => `<button type="button" class="chip ${n === cur ? "on" : ""}" data-page="${n}">${arDigits(n)}</button>`).join("");
    }
  }

  const go = (n) => {
    cur = Math.min(max, Math.max(min, n));
    render();
  };

  const onClick = (e) => {
    const t = e.target instanceof Element ? e.target.closest("[data-act],[data-page],[data-hit]") : null;
    if (!t || !root.contains(t)) return;
    if (t.dataset.page) go(Number(t.dataset.page));
    else if (t.dataset.hit) {
      hitsEl.hidden = true;
      go(Number(t.dataset.hit));
    } else if (t.dataset.act === "prev") go(cur - 1);
    else if (t.dataset.act === "next") go(cur + 1);
    else if (t.dataset.act === "bigger") {
      size = Math.min(40, size + 2);
      localStorage.setItem("aalim_reader_font", size);
      render();
    } else if (t.dataset.act === "smaller") {
      size = Math.max(14, size - 2);
      localStorage.setItem("aalim_reader_font", size);
      render();
    }
  };
  root.addEventListener("click", onClick);
  sel.addEventListener("change", () => go(Number(sel.value)));

  root.querySelector("[data-role=q]").addEventListener("input", (e) => {
    const q = normAr(e.target.value.trim());
    if (q.length < 2) {
      hitsEl.hidden = true;
      return;
    }
    const hits = [];
    for (const n of nums) {
      const span = findNormalizedSpan(pages[n] || "", q, 30, 80);
      if (span) hits.push({ n, snip: span.snip });
      if (hits.length >= 40) break;
    }
    hitsEl.hidden = false;
    hitsEl.innerHTML = hits.length
      ? hits.map((h) => `<button type="button" class="hit" data-hit="${h.n}"><b>${esc(label(h.n))}</b> — ${esc(h.snip)}…</button>`).join("")
      : `<p class="muted">لا نتائج.</p>`;
  });

  render();
  return () => root.removeEventListener("click", onClick);
}
