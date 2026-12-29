// شاشة الصواب والخطأ مع التصويب المعتمد والتعليل العلمي
import { TF_ITEMS } from "../data/tf.js";
import { SUBJECTS, SUBJECT_MAP } from "../data/syllabus.js";
import { getState, isBookmarked, recordTfAnswer, resetTfSubject, toggleBookmark } from "../state/store.js";
import { escHtml, normAr } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

export function renderTf(container, app, params = {}) {
  let subject = params.subject && SUBJECT_MAP[params.subject] ? params.subject : "all";
  let statusFilter = ["all", "unsolved", "wrong", "saved"].includes(params.filter) ? params.filter : "all";
  let hideAnswers = false;
  let searchTerm = "";
  const highlightId = params.id || null;

  function getFiltered() {
    const state = getState();
    const q = normAr(searchTerm);
    return TF_ITEMS.filter((item) => {
      if (subject !== "all" && item.subject !== subject) return false;
      const ans = state.tfAnswers[item.id];
      const answered = typeof ans === "boolean";
      if (statusFilter === "unsolved" && answered) return false;
      if (statusFilter === "wrong" && (!answered || ans === item.ans)) return false;
      if (statusFilter === "saved" && !isBookmarked("tf", item.id)) return false;
      if (q) {
        const hay = normAr(`${item.stmt} ${item.correction} ${item.reason}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function draw() {
    const state = getState();
    const scope = TF_ITEMS.filter((x) => subject === "all" || x.subject === subject);
    const solvedCount = scope.filter((x) => typeof state.tfAnswers[x.id] === "boolean").length;
    const correctCount = scope.filter((x) => state.tfAnswers[x.id] === x.ans).length;
    const items = getFiltered();

    container.innerHTML = `
      <div class="view-stack">
        <header class="page-head">
          <div>
            <h1>تدريبات الصواب والخطأ مع التعليل</h1>
            <p class="page-subtitle">محلول: ${solvedCount}/${scope.length} · صحيح: ${correctCount} · بنمط أسئلة الامتحان الأزهرية</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-sm ${hideAnswers ? "btn-primary" : "btn-secondary"}" id="tfHideBtn">
              ${hideAnswers ? "إظهار الإجابات المحلولة" : "إخفاء الإجابات للمراجعة"}
            </button>
            <button type="button" class="btn btn-sm btn-danger-outline" id="tfResetBtn">إعادة حل هذا القسم</button>
          </div>
        </header>

        <section class="filter-bar" aria-label="تصفية أسئلة الصواب والخطأ">
          <div class="subject-tabs">
            <button type="button" class="chip ${subject === "all" ? "active" : ""}" data-subj="all">جميع المواد (${TF_ITEMS.length})</button>
            ${SUBJECTS.map((s) => {
              const cnt = TF_ITEMS.filter((x) => x.subject === s.id).length;
              return `<button type="button" class="chip ${subject === s.id ? "active" : ""}" data-subj="${s.id}">${escHtml(s.name)} (${cnt})</button>`;
            }).join("")}
          </div>

          <div class="filter-controls">
            <input
              type="search"
              id="tfSearchInput"
              class="input input-search"
              placeholder="ابحث داخل العبارات أو التعليل..."
              value="${escHtml(searchTerm)}"
              autocomplete="off"
            />
          </div>

          <div class="filter-controls">
            <button type="button" class="chip ${statusFilter === "all" ? "active" : ""}" data-status="all">الكل</button>
            <button type="button" class="chip ${statusFilter === "unsolved" ? "active" : ""}" data-status="unsolved">لم يُحل</button>
            <button type="button" class="chip chip-gold ${statusFilter === "wrong" ? "active" : ""}" data-status="wrong">الأخطاء فقط</button>
            <button type="button" class="chip ${statusFilter === "saved" ? "active" : ""}" data-status="saved">المحفوظات</button>
            <span class="results-meta" style="margin-right:auto;">النتائج: ${items.length}</span>
          </div>
        </section>

        <section class="tf-list" aria-label="قائمة العبارات">
          ${
            items.length
              ? items
                  .map((item, idx) => {
                    const subj = SUBJECT_MAP[item.subject];
                    const chosen = state.tfAnswers[item.id];
                    const answered = typeof chosen === "boolean";
                    const isCorrect = answered && chosen === item.ans;
                    const saved = isBookmarked("tf", item.id);
                    const showFeedback = answered && !hideAnswers;

                    return `
                      <article class="tf-card ${highlightId === item.id ? "is-highlighted" : ""}" id="tf-${item.id}">
                        <div class="tf-card-top">
                          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span class="tag">${idx + 1}</span>
                            <span class="tag tag-subj-${item.subject}">${escHtml(subj?.name || item.subject)}</span>
                          </div>
                          <button type="button" class="btn btn-sm btn-ghost" data-save-tf="${item.id}">
                            ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
                            <span>${saved ? "محفوظ" : "حفظ"}</span>
                          </button>
                        </div>

                        <p class="tf-stmt">${escHtml(item.stmt)}</p>

                        <div class="tf-actions">
                          <button
                            type="button"
                            class="tf-btn ${!hideAnswers && answered && chosen === true ? (item.ans === true ? "selected-correct" : "selected-wrong") : ""}"
                            data-tf-pick="${item.id}"
                            data-val="true"
                          >
                            ✓ صواب
                          </button>
                          <button
                            type="button"
                            class="tf-btn ${!hideAnswers && answered && chosen === false ? (item.ans === false ? "selected-correct" : "selected-wrong") : ""}"
                            data-tf-pick="${item.id}"
                            data-val="false"
                          >
                            ✗ خطأ
                          </button>
                        </div>

                        ${
                          showFeedback
                            ? `
                              <div class="tf-feedback ${isCorrect ? "is-correct" : "is-wrong"}">
                                <div class="tf-verdict">
                                  ${isCorrect ? "إجابة موفّقة!" : "إجابة غير صحيحة —"}
                                  الصواب: ${item.ans ? "عبارة صحيحة (✓)" : "عبارة خطأ (✗)"}
                                </div>
                                ${
                                  !item.ans && item.correction
                                    ? `<div><strong>التصويب:</strong> ${escHtml(item.correction)}</div>`
                                    : ""
                                }
                                <div><strong>التعليل:</strong> ${escHtml(item.reason)}</div>
                              </div>
                            `
                            : ""
                        }
                      </article>
                    `;
                  })
                  .join("")
              : `
                <div class="empty-state">
                  <h3>لا توجد عبارات مطابقة للتصفية</h3>
                  <p>جرّب اختيار حالة أخرى أو عرض جميع العبارات.</p>
                  <button type="button" class="btn btn-sm btn-secondary" id="tfClearBtn">إظهار الكل</button>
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

    container.querySelectorAll("[data-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        statusFilter = btn.dataset.status;
        draw();
      });
    });

    const searchInput = container.querySelector("#tfSearchInput");
    searchInput?.addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      searchTerm = e.target.value;
      draw();
      const restored = container.querySelector("#tfSearchInput");
      if (restored) {
        restored.focus();
        if (typeof pos === "number") restored.setSelectionRange(pos, pos);
      }
    });

    container.querySelector("#tfHideBtn")?.addEventListener("click", () => {
      hideAnswers = !hideAnswers;
      draw();
    });

    container.querySelector("#tfResetBtn")?.addEventListener("click", () => {
      const label = subject === "all" ? "جميع المواد" : SUBJECT_MAP[subject]?.name;
      app.showConfirmModal({
        title: "إعادة حل أسئلة الصواب والخطأ",
        message: `هل تريد مسح إجاباتك المسجلة في «${label}» وإعادة حلها من جديد؟`,
        confirmLabel: "نعم، امسح الإجابات",
        danger: true,
        onConfirm: () => {
          resetTfSubject(subject);
          app.showToast("أُعيد ضبط إجابات الصواب والخطأ.");
          draw();
        },
      });
    });

    container.querySelector("#tfClearBtn")?.addEventListener("click", () => {
      subject = "all";
      statusFilter = "all";
      searchTerm = "";
      draw();
    });

    container.querySelectorAll("[data-tf-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.tfPick;
        const chosen = btn.dataset.val === "true";
        const item = TF_ITEMS.find((x) => x.id === id);
        if (!item) return;
        hideAnswers = false;
        recordTfAnswer(id, chosen, chosen === item.ans);
        draw();
      });
    });

    container.querySelectorAll("[data-save-tf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const saved = toggleBookmark("tf", btn.dataset.saveTf);
        app.showToast(saved ? "حُفظ السؤال للمراجعة." : "أُزيل من المحفوظات.");
        draw();
      });
    });
  }

  draw();

  if (highlightId) {
    setTimeout(() => {
      const target = container.querySelector(`#tf-${highlightId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => target.classList.remove("is-highlighted"), 2600);
      }
    }, 60);
  }
}
