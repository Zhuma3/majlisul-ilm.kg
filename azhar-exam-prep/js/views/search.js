// البحث الذكي الشامل في جميع المحتوى المقرر فقط (دون المحذوفات)
import { SHEETS } from "../data/sheets.js";
import { TF_ITEMS } from "../data/tf.js";
import { FLASHCARDS } from "../data/flashcards.js";
import { QUIZ } from "../data/quiz.js";
import { ESSAYS } from "../data/essays.js";
import { SUBJECT_MAP } from "../data/syllabus.js";
import { escHtml, normAr } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

function searchPool(query) {
  const q = normAr(query);
  if (!q || q.length < 2) return [];

  const groups = [];

  const sheetHits = SHEETS.filter((s) =>
    normAr(`${s.title} ${s.sub} ${s.prof} ${s.html.replace(/<[^>]+>/g, " ")}`).includes(q)
  ).slice(0, 6);
  if (sheetHits.length) {
    groups.push({
      label: `الدروس والملخصات (${sheetHits.length})`,
      items: sheetHits.map((s) => ({
        title: s.title,
        meta: `${SUBJECT_MAP[s.subject]?.name || s.subject} · ${s.prof}`,
        route: "sheets",
        params: { subject: s.subject, id: s.id },
      })),
    });
  }

  const tfHits = TF_ITEMS.filter((t) =>
    normAr(`${t.stmt} ${t.correction} ${t.reason}`).includes(q)
  ).slice(0, 5);
  if (tfHits.length) {
    groups.push({
      label: `صواب وخطأ (${tfHits.length})`,
      items: tfHits.map((t) => ({
        title: t.stmt,
        meta: SUBJECT_MAP[t.subject]?.name || t.subject,
        route: "tf",
        params: { subject: t.subject, id: t.id },
      })),
    });
  }

  const cardHits = FLASHCARDS.filter((c) => normAr(`${c.ar} ${c.q} ${c.a}`).includes(q)).slice(0, 5);
  if (cardHits.length) {
    groups.push({
      label: `بطاقات المراجعة (${cardHits.length})`,
      items: cardHits.map((c) => ({
        title: `${c.ar} — ${c.q}`,
        meta: SUBJECT_MAP[c.subject]?.name || c.subject,
        route: "cards",
        params: { subject: c.subject, id: c.id },
      })),
    });
  }

  const quizHits = QUIZ.filter((item) =>
    normAr(`${item.ar} ${item.q} ${item.opts.join(" ")} ${item.exp}`).includes(q)
  ).slice(0, 5);
  if (quizHits.length) {
    groups.push({
      label: `اختبارات الاختيار من متعدد (${quizHits.length})`,
      items: quizHits.map((item) => ({
        title: item.q,
        meta: `${SUBJECT_MAP[item.subject]?.name || item.subject}${item.ar ? ` · ${item.ar}` : ""}`,
        route: "quiz",
        params: { mode: "practice", subject: item.subject, id: item.id },
      })),
    });
  }

  const essayHits = ESSAYS.filter((e) =>
    normAr(`${e.tag} ${e.ar} ${e.checklist.join(" ")} ${e.model}`).includes(q)
  ).slice(0, 4);
  if (essayHits.length) {
    groups.push({
      label: `الأسئلة المقالية (${essayHits.length})`,
      items: essayHits.map((e) => ({
        title: e.ar,
        meta: `${SUBJECT_MAP[e.subject]?.name || e.subject} · ${e.tag}`,
        route: "essays",
        params: { subject: e.subject, id: e.id },
      })),
    });
  }

  return groups;
}

export function createSearchModal(app) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.id = "globalSearchModal";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "البحث الشامل في المقرر");

  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-head">
        <h2>البحث الشامل في المقرر</h2>
        <button type="button" class="icon-btn" id="closeSearchModalBtn" aria-label="إغلاق نافذة البحث">
          ${ICONS.close}
        </button>
      </div>
      <div class="modal-body">
        <input
          type="search"
          id="globalSearchInput"
          class="search-modal-input"
          placeholder="ابحث عن قاعدة أو مصطلح أو حكم (مثال: الاجماع السكوتي، التثنية، كان التامة)..."
          autocomplete="off"
        />
        <div id="globalSearchResults" class="search-results">
          <p style="font-size:0.88rem; color:var(--muted);">اكتب حرفين على الأقل للبحث في الملخصات، وأسئلة الصواب والخطأ، والبطاقات، والاختبارات، والمقالي.</p>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const input = backdrop.querySelector("#globalSearchInput");
  const resultsEl = backdrop.querySelector("#globalSearchResults");
  const closeBtn = backdrop.querySelector("#closeSearchModalBtn");

  function renderResults(value) {
    const cleaned = value.trim();
    if (cleaned.length < 2) {
      resultsEl.innerHTML = `<p style="font-size:0.88rem; color:var(--muted);">اكتب حرفين على الأقل للبحث في المقرر المعتمد دون المحذوفات.</p>`;
      return;
    }
    const groups = searchPool(cleaned);
    if (!groups.length) {
      resultsEl.innerHTML = `<p style="font-size:0.9rem; color:var(--muted);">لم يُعثر على نتائج مطابقة لعبارة «${escHtml(cleaned)}» ضمن الموضوعات المقررة.</p>`;
      return;
    }
    const flatItems = [];
    resultsEl.innerHTML = groups
      .map((g) => {
        const itemsHtml = g.items
          .map((item) => {
            const idx = flatItems.length;
            flatItems.push(item);
            return `
              <button type="button" class="search-result-item" data-search-idx="${idx}">
                <span class="search-result-title">${escHtml(item.title)}</span>
                <span class="search-result-meta">${escHtml(item.meta)}</span>
              </button>
            `;
          })
          .join("");
        return `<div><div class="search-group-title">${escHtml(g.label)}</div>${itemsHtml}</div>`;
      })
      .join("");

    resultsEl.querySelectorAll("[data-search-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = flatItems[Number(btn.dataset.searchIdx)];
        close();
        if (target) app.navigate(target.route, target.params);
      });
    });
  }

  function open() {
    backdrop.classList.add("open");
    setTimeout(() => {
      input.focus();
      input.select();
    }, 20);
  }

  function close() {
    backdrop.classList.remove("open");
  }

  input.addEventListener("input", (e) => renderResults(e.target.value));
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  return { open, close, isOpen: () => backdrop.classList.contains("open") };
}
