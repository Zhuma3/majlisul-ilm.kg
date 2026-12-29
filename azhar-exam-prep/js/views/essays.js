// شاشة الأسئلة المقالية: مسودة عربية محفوظة تلقائياً، عناصر التقييم الذاتي، والإجابة النموذجية
import { ESSAYS } from "../data/essays.js";
import { SUBJECTS, SUBJECT_MAP } from "../data/syllabus.js";
import {
  getState,
  isBookmarked,
  setEssayNote,
  toggleBookmark,
  toggleEssayCheck,
} from "../state/store.js";
import { countWords, escHtml } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

export function renderEssays(container, app, params = {}) {
  let subject = params.subject && SUBJECT_MAP[params.subject] ? params.subject : "all";
  let onlySaved = false;
  const openModels = new Set();
  const highlightId = params.id || null;

  function draw() {
    const state = getState();
    const items = ESSAYS.filter((e) => {
      if (subject !== "all" && e.subject !== subject) return false;
      if (onlySaved && !isBookmarked("essay", e.id)) return false;
      return true;
    });
    const totalPoints = items.reduce((sum, e) => sum + (e.points || 0), 0);

    container.innerHTML = `
      <div class="view-stack">
        <header class="page-head">
          <div>
            <h1>الأسئلة المقالية والتدريبات النموذجية</h1>
            <p class="page-subtitle">مجموع درجات الأسئلة المعروضة: ${totalPoints} درجة · تُحفظ مسوداتك تلقائياً على جهازك</p>
          </div>
        </header>

        <section class="filter-bar" aria-label="تصفية الأسئلة المقالية">
          <div class="subject-tabs">
            <button type="button" class="chip ${subject === "all" ? "active" : ""}" data-subj="all">جميع المواد (${ESSAYS.length})</button>
            ${SUBJECTS.map((s) => {
              const cnt = ESSAYS.filter((x) => x.subject === s.id).length;
              return `<button type="button" class="chip ${subject === s.id ? "active" : ""}" data-subj="${s.id}">${escHtml(s.name)} (${cnt})</button>`;
            }).join("")}
          </div>
          <div class="filter-controls">
            <button type="button" class="chip ${onlySaved ? "active" : ""}" id="essaysSavedBtn">المحفوظات فقط</button>
            <span class="results-meta" style="margin-right:auto;">عدد الأسئلة: ${items.length}</span>
          </div>
        </section>

        <section class="essays-list" aria-label="قائمة الأسئلة المقالية">
          ${
            items.length
              ? items
                  .map((e, i) => {
                    const subj = SUBJECT_MAP[e.subject];
                    const draft = state.essayNotes[e.id] || "";
                    const saved = isBookmarked("essay", e.id);
                    const modelOpen = openModels.has(e.id);
                    const checkedCount = e.checklist.filter((_, idx) => state.essayChecks[`${e.id}:${idx}`]).length;
                    const selfScore = Math.round((checkedCount / Math.max(1, e.checklist.length)) * (e.points || 0));

                    return `
                      <article class="essay-card ${highlightId === e.id ? "is-highlighted" : ""}" id="essay-${e.id}">
                        <div class="tf-card-top">
                          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                            <span class="tag">${i + 1}</span>
                            <span class="tag tag-subj-${e.subject}">${escHtml(subj?.name || e.subject)}</span>
                            <span class="tag">${escHtml(e.tag)}</span>
                            <span class="tag tag-hot">${e.points} درجات</span>
                          </div>
                          <button type="button" class="btn btn-sm btn-ghost" data-save-essay="${e.id}">
                            ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
                            <span>${saved ? "محفوظ" : "حفظ"}</span>
                          </button>
                        </div>

                        <h2 class="essay-prompt">${escHtml(e.ar)}</h2>

                        <div class="field">
                          <label for="draft-${e.id}">مسودة إجابتك (تُحفظ تلقائياً):</label>
                          <textarea
                            id="draft-${e.id}"
                            class="textarea essay-textarea"
                            data-essay-draft="${e.id}"
                            placeholder="اكتب إجابتك هنا بأسلوب منظم مع ذكر الأقوال والأدلة والترجيح..."
                          >${escHtml(draft)}</textarea>
                          <div class="essay-draft-meta">
                            <span id="words-${e.id}">عدد الكلمات: ${countWords(draft)}</span>
                            <span>الحفظ التلقائي مفعّل</span>
                          </div>
                        </div>

                        <div class="rubric-box">
                          <div class="rubric-head">
                            <span>عناصر الإجابة المطلوبة (التقييم الذاتي)</span>
                            <span id="rubric-score-${e.id}">${checkedCount}/${e.checklist.length} · (${selfScore} من ${e.points})</span>
                          </div>
                          <div class="rubric-list">
                            ${e.checklist
                              .map((point, idx) => {
                                const checked = Boolean(state.essayChecks[`${e.id}:${idx}`]);
                                return `
                                  <label class="rubric-item">
                                    <input type="checkbox" data-check-essay="${e.id}" data-check-idx="${idx}" ${checked ? "checked" : ""} />
                                    <span>${escHtml(point)}</span>
                                  </label>
                                `;
                              })
                              .join("")}
                          </div>
                        </div>

                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                          <button type="button" class="btn btn-sm ${modelOpen ? "btn-primary" : "btn-secondary"}" data-toggle-model="${e.id}">
                            ${modelOpen ? "إخفاء الإجابة النموذجية" : "عرض الإجابة النموذجية المعتمدة"}
                          </button>
                        </div>

                        ${
                          modelOpen
                            ? `<div class="model-answer-box"><strong>الإجابة النموذجية:</strong><br/>${escHtml(e.model)}</div>`
                            : ""
                        }
                      </article>
                    `;
                  })
                  .join("")
              : `
                <div class="empty-state">
                  <h3>لا توجد أسئلة مقالية مطابقة</h3>
                  <button type="button" class="btn btn-sm btn-secondary" id="essaysClearBtn">عرض جميع الأسئلة</button>
                </div>
              `
          }
        </section>
      </div>
    `;

    container.querySelectorAll("[data-subj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        subject = btn.dataset.subj;
        draw();
      });
    });

    container.querySelector("#essaysSavedBtn")?.addEventListener("click", () => {
      onlySaved = !onlySaved;
      draw();
    });

    container.querySelector("#essaysClearBtn")?.addEventListener("click", () => {
      subject = "all";
      onlySaved = false;
      draw();
    });

    container.querySelectorAll("[data-essay-draft]").forEach((ta) => {
      ta.addEventListener("input", () => {
        const id = ta.dataset.essayDraft;
        setEssayNote(id, ta.value);
        const wEl = container.querySelector(`#words-${id}`);
        if (wEl) wEl.textContent = `عدد الكلمات: ${countWords(ta.value)}`;
      });
    });

    container.querySelectorAll("[data-check-essay]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const id = chk.dataset.checkEssay;
        const idx = Number(chk.dataset.checkIdx);
        toggleEssayCheck(id, idx);
        const essay = ESSAYS.find((x) => x.id === id);
        if (essay) {
          const st = getState();
          const done = essay.checklist.filter((_, i) => st.essayChecks[`${id}:${i}`]).length;
          const score = Math.round((done / Math.max(1, essay.checklist.length)) * (essay.points || 0));
          const el = container.querySelector(`#rubric-score-${id}`);
          if (el) el.textContent = `${done}/${essay.checklist.length} · (${score} من ${essay.points})`;
        }
      });
    });

    container.querySelectorAll("[data-toggle-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleModel;
        if (openModels.has(id)) openModels.delete(id);
        else openModels.add(id);
        draw();
      });
    });

    container.querySelectorAll("[data-save-essay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const saved = toggleBookmark("essay", btn.dataset.saveEssay);
        app.showToast(saved ? "حُفظ السؤال المقالي." : "أُزيل من المحفوظات.");
        draw();
      });
    });
  }

  draw();

  if (highlightId) {
    setTimeout(() => {
      const target = container.querySelector(`#essay-${highlightId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => target.classList.remove("is-highlighted"), 2600);
      }
    }, 60);
  }
}
