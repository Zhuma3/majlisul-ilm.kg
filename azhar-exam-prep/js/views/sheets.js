// شاشة الدروس والملخصات: تصفية بالمادة والأستاذ، بحث عربي مطبّع، تمييز بالدراسة، حفظ، وطباعة
import { SHEETS } from "../data/sheets.js";
import { SUBJECTS, SUBJECT_MAP } from "../data/syllabus.js";
import { getState, isBookmarked, toggleBookmark, toggleStudiedSheet } from "../state/store.js";
import { escHtml, normAr } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

function extractProfName(rawProf) {
  return String(rawProf || "").split("·")[0].trim();
}

export function renderSheets(container, app, params = {}) {
  let subject = params.subject && SUBJECT_MAP[params.subject] ? params.subject : "all";
  let profFilter = "all";
  let onlyHot = false;
  let onlyErrata = false;
  let onlySaved = false;
  let onlyUnstudied = false;
  let searchTerm = "";
  let expandAll = Boolean(params.id);
  const openSet = new Set(params.id ? [params.id] : []);
  const highlightId = params.id || null;

  function getProfsForSubject(subj) {
    const set = new Set();
    SHEETS.filter((s) => subj === "all" || s.subject === subj).forEach((s) => {
      const p = extractProfName(s.prof);
      if (p) set.add(p);
    });
    return [...set];
  }

  function getFiltered() {
    const state = getState();
    const q = normAr(searchTerm);
    return SHEETS.filter((s) => {
      if (subject !== "all" && s.subject !== subject) return false;
      if (profFilter !== "all" && extractProfName(s.prof) !== profFilter) return false;
      if (onlyHot && !s.hot) return false;
      if (onlyErrata && !s.errata) return false;
      if (onlySaved && !isBookmarked("sheet", s.id)) return false;
      if (onlyUnstudied && state.studiedSheets[s.id]) return false;
      if (q) {
        const hay = normAr(`${s.title} ${s.sub} ${s.prof} ${s.html.replace(/<[^>]+>/g, " ")}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function draw() {
    const state = getState();
    const profs = getProfsForSubject(subject);
    if (profFilter !== "all" && !profs.includes(profFilter)) profFilter = "all";
    const items = getFiltered();
    const totalStudied = SHEETS.filter((s) => state.studiedSheets[s.id]).length;

    container.innerHTML = `
      <div class="view-stack">
        <header class="page-head">
          <div>
            <h1>الدروس والملخصات المعتمدة</h1>
            <p class="page-subtitle">تمت مذاكرة ${totalStudied} من أصل ${SHEETS.length} ملخصاً · مفلترة بالكامل وفق مقرر 19 ديسمبر 2026م</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-sm btn-secondary" id="sheetsExpandBtn">
              ${expandAll ? "طي جميع الملخصات" : "توسيع جميع الملخصات"}
            </button>
            <button type="button" class="btn btn-sm btn-secondary" id="sheetsPrintBtn">
              ${ICONS.print}
              <span>طباعة الصفحة</span>
            </button>
          </div>
        </header>

        <section class="filter-bar" aria-label="أدوات التصفية والبحث">
          <div class="subject-tabs" role="tablist" aria-label="تصفية حسب المادة">
            <button type="button" class="chip ${subject === "all" ? "active" : ""}" data-subj="all">جميع المواد (${SHEETS.length})</button>
            ${SUBJECTS.map((s) => {
              const cnt = SHEETS.filter((x) => x.subject === s.id).length;
              return `<button type="button" class="chip ${subject === s.id ? "active" : ""}" data-subj="${s.id}">${escHtml(s.name)} (${cnt})</button>`;
            }).join("")}
          </div>

          <div class="filter-controls">
            <input
              type="search"
              id="sheetsSearchInput"
              class="input input-search"
              placeholder="ابحث في العناوين والشروح (دون الحاجة للتشكيل أو الهمزات)..."
              value="${escHtml(searchTerm)}"
              autocomplete="off"
            />
            <select id="sheetsProfSelect" class="select" aria-label="تصفية حسب الأستاذ">
              <option value="all">جميع الأساتذة</option>
              ${profs
                .map(
                  (p) => `<option value="${escHtml(p)}" ${profFilter === p ? "selected" : ""}>${escHtml(p)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="filter-controls">
            <button type="button" class="chip chip-gold ${onlyHot ? "active" : ""}" id="filterHotBtn">الأهم للامتحان</button>
            <button type="button" class="chip ${onlyErrata ? "active" : ""}" id="filterErrataBtn">تصويبات الملخصات</button>
            <button type="button" class="chip ${onlySaved ? "active" : ""}" id="filterSavedBtn">المحفوظات</button>
            <button type="button" class="chip ${onlyUnstudied ? "active" : ""}" id="filterUnstudiedBtn">غير مكتمل</button>
            <span class="results-meta" style="margin-right:auto;">النتائج: ${items.length}</span>
          </div>
        </section>

        <section class="sheets-list" id="sheetsListContainer" aria-label="قائمة الملخصات">
          ${
            items.length
              ? items
                  .map((s) => {
                    const subj = SUBJECT_MAP[s.subject];
                    const isOpen = expandAll || openSet.has(s.id);
                    const studied = Boolean(state.studiedSheets[s.id]);
                    const saved = isBookmarked("sheet", s.id);
                    return `
                      <article class="sheet-card ${isOpen ? "open" : ""} ${studied ? "is-studied" : ""} ${highlightId === s.id ? "is-highlighted" : ""}" id="sheet-${s.id}" data-sheet-id="${s.id}">
                        <button type="button" class="sheet-header" data-toggle-sheet="${s.id}" aria-expanded="${isOpen}">
                          <div class="sheet-title-wrap">
                            <div class="sheet-badges">
                              <span class="tag tag-subj-${s.subject}">${escHtml(subj?.name || s.subject)}</span>
                              <span class="tag">${escHtml(s.prof)}</span>
                              ${s.hot ? `<span class="tag tag-hot">مهم للامتحان</span>` : ""}
                              ${s.errata ? `<span class="tag tag-errata">يتضمن تصويباً</span>` : ""}
                              ${studied ? `<span class="tag tag-success">تمت المذاكرة</span>` : ""}
                            </div>
                            <h2 class="sheet-title">${escHtml(s.title)}</h2>
                            <p class="sheet-sub">${escHtml(s.sub || "")}</p>
                          </div>
                          <span class="sheet-chevron">${ICONS.chevronDown}</span>
                        </button>
                        <div class="sheet-body-wrap">
                          <div class="sheet-body">${s.html}</div>
                          <div class="sheet-actions">
                            <div class="sheet-actions-group">
                              <button type="button" class="btn btn-sm ${studied ? "btn-primary" : "btn-secondary"}" data-study-sheet="${s.id}">
                                ${ICONS.check}
                                <span>${studied ? "تمت مذاكرة هذا الدرس" : "تحديد كمُذاكَر"}</span>
                              </button>
                              <button type="button" class="btn btn-sm btn-ghost" data-save-sheet="${s.id}">
                                ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
                                <span>${saved ? "محفوظ" : "حفظ للمراجعة"}</span>
                              </button>
                            </div>
                            <button type="button" class="btn btn-sm btn-ghost" data-print-sheet="${s.id}">
                              ${ICONS.print}
                              <span>طباعة هذا الملخص</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join("")
              : `
                <div class="empty-state">
                  <h3>لا توجد ملخصات مطابقة للتصفية الحالية</h3>
                  <p>جرّب إزالة بعض المرشحات أو البحث بكلمات أبسط.</p>
                  <button type="button" class="btn btn-sm btn-secondary" id="sheetsClearBtn">عرض جميع الملخصات</button>
                </div>
              `
          }
        </section>
      </div>
    `;

    // ربط الأحداث
    container.querySelectorAll("[data-subj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        subject = btn.dataset.subj;
        profFilter = "all";
        draw();
      });
    });

    const searchInput = container.querySelector("#sheetsSearchInput");
    searchInput?.addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      searchTerm = e.target.value;
      draw();
      const restored = container.querySelector("#sheetsSearchInput");
      if (restored) {
        restored.focus();
        if (typeof pos === "number") restored.setSelectionRange(pos, pos);
      }
    });

    container.querySelector("#sheetsProfSelect")?.addEventListener("change", (e) => {
      profFilter = e.target.value;
      draw();
    });

    container.querySelector("#filterHotBtn")?.addEventListener("click", () => {
      onlyHot = !onlyHot;
      draw();
    });
    container.querySelector("#filterErrataBtn")?.addEventListener("click", () => {
      onlyErrata = !onlyErrata;
      draw();
    });
    container.querySelector("#filterSavedBtn")?.addEventListener("click", () => {
      onlySaved = !onlySaved;
      draw();
    });
    container.querySelector("#filterUnstudiedBtn")?.addEventListener("click", () => {
      onlyUnstudied = !onlyUnstudied;
      draw();
    });

    container.querySelector("#sheetsExpandBtn")?.addEventListener("click", () => {
      expandAll = !expandAll;
      if (!expandAll) openSet.clear();
      draw();
    });

    container.querySelector("#sheetsPrintBtn")?.addEventListener("click", () => {
      window.print();
    });

    container.querySelector("#sheetsClearBtn")?.addEventListener("click", () => {
      subject = "all";
      profFilter = "all";
      onlyHot = false;
      onlyErrata = false;
      onlySaved = false;
      onlyUnstudied = false;
      searchTerm = "";
      draw();
    });

    container.querySelectorAll("[data-toggle-sheet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleSheet;
        const card = container.querySelector(`#sheet-${id}`);
        if (expandAll) {
          // فتح أو إغلاق بطاقة بعينها داخل الوضع الموسّع
          const isCurrentlyOpen = card.classList.contains("open");
          card.classList.toggle("open", !isCurrentlyOpen);
          btn.setAttribute("aria-expanded", String(!isCurrentlyOpen));
          return;
        }
        if (openSet.has(id)) openSet.delete(id);
        else openSet.add(id);
        const nowOpen = openSet.has(id);
        card.classList.toggle("open", nowOpen);
        btn.setAttribute("aria-expanded", String(nowOpen));
      });
    });

    container.querySelectorAll("[data-study-sheet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.studySheet;
        const done = toggleStudiedSheet(id);
        app.showToast(done ? "أُضيف الملخص إلى قائمة الدروس المكتملة." : "أُلغي تحديد اكتمال الملخص.");
        draw();
      });
    });

    container.querySelectorAll("[data-save-sheet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.saveSheet;
        const saved = toggleBookmark("sheet", id);
        app.showToast(saved ? "حُفظ الملخص للمراجعة السريعة." : "أُزيل الملخص من المحفوظات.");
        draw();
      });
    });

    container.querySelectorAll("[data-print-sheet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.printSheet;
        const allCards = container.querySelectorAll(".sheet-card");
        allCards.forEach((c) => {
          if (c.dataset.sheetId !== targetId) c.classList.add("print-only-hidden");
        });
        const cleanup = () => {
          allCards.forEach((c) => c.classList.remove("print-only-hidden"));
          window.removeEventListener("afterprint", cleanup);
        };
        window.addEventListener("afterprint", cleanup);
        window.print();
        setTimeout(cleanup, 1200);
      });
    });
  }

  draw();

  if (highlightId) {
    setTimeout(() => {
      const target = container.querySelector(`#sheet-${highlightId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => target.classList.remove("is-highlighted"), 2600);
      }
    }, 60);
  }
}
