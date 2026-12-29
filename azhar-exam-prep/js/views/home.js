// الصفحة الرئيسية: ملخص الإنجاز، بطاقات المواد الخمس، سجل الامتحانات، والروابط المرجعية
import { SUBJECTS, SYLLABUS_DATE, TERM_LABEL, ERRATA_LEDGER } from "../data/syllabus.js";
import { getOverallStats, getState } from "../state/store.js";
import { escHtml, formatArabicDate, getAzharGrade } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

export function renderHome(container, app) {
  const stats = getOverallStats();
  const state = getState();
  const recentExams = state.quizHistory.slice(0, 4);
  const mistakesTotal = stats.mistakes.total;

  const secondaryCta =
    mistakesTotal > 0
      ? `<button type="button" class="btn btn-secondary" id="homeReviewMistakesBtn">
          ${ICONS.flag}
          <span>مراجعة بنك الأخطاء (${mistakesTotal})</span>
        </button>`
      : `<button type="button" class="btn btn-secondary" id="homeContinueBtn">
          ${ICONS.book}
          <span>متابعة الدروس والملخصات</span>
        </button>`;

  const subjectCardsHtml = SUBJECTS.map((subj) => {
    const st = stats.bySubject[subj.id];
    const profNames = subj.professors.map((p) => escHtml(p.name)).join(" · ");
    return `
      <article class="subject-card" data-subject-card="${subj.id}">
        <div class="subject-card-top">
          <div>
            <h3>${escHtml(subj.name)}</h3>
            <p class="subject-book">${escHtml(subj.bookTitle)}</p>
          </div>
          <span class="subject-pct" aria-label="نسبة الإتقان">${st.masteryPct}٪</span>
        </div>

        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width: ${st.masteryPct}%;"></div>
        </div>

        <div class="subject-profs">
          <strong>الأساتذة:</strong> ${profNames}
        </div>

        <div class="subject-counts">
          <span>ملخصات: ${st.sheetsDone}/${st.sheetsTotal}</span>
          <span>صواب وخطأ: ${st.tfDone}/${st.tfTotal}</span>
          <span>بطاقات: ${st.cardsKnown}/${st.cardsTotal}</span>
          <span>اختبارات: ${st.quizDone}/${st.quizTotal}</span>
          <span>مقالي: ${st.essaysTouched}/${st.essaysTotal}</span>
        </div>

        <div class="subject-links">
          <a class="btn btn-sm btn-primary" href="#sheets?subject=${subj.id}">الدروس</a>
          <a class="btn btn-sm btn-secondary" href="#tf?subject=${subj.id}">صواب وخطأ</a>
          <a class="btn btn-sm btn-secondary" href="#cards?subject=${subj.id}">البطاقات</a>
          <a class="btn btn-sm btn-secondary" href="#quiz?subject=${subj.id}">اختبار</a>
          <a class="btn btn-sm btn-ghost" href="#essays?subject=${subj.id}">مقالي</a>
        </div>
      </article>
    `;
  }).join("");

  const historyHtml = recentExams.length
    ? `
      <section aria-labelledby="recentExamsHeading">
        <div class="section-head">
          <h2 id="recentExamsHeading">أحدث محاولات الامتحان</h2>
          <a href="#quiz?mode=exam" class="btn btn-sm btn-secondary">بدء امتحان جديد</a>
        </div>
        <div class="history-list" style="margin-top: 12px;">
          ${recentExams
            .map((h) => {
              const g = getAzharGrade(h.pct ?? 0);
              const tagCls =
                g.tone === "success"
                  ? "tag-success"
                  : g.tone === "info"
                  ? "tag-info"
                  : g.tone === "gold"
                  ? "tag-hot"
                  : "tag-errata";
              return `
                <div class="history-row">
                  <div>
                    <strong>${escHtml(h.label || "امتحان تدريبي")}</strong>
                    <div class="text-xs" style="color: var(--muted); font-size: 0.78rem;">
                      ${escHtml(formatArabicDate(h.date))}
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span class="tag ${tagCls}">${escHtml(g.label)}</span>
                    <strong>${h.score}/${h.total} (${h.pct}٪)</strong>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>
    `
    : "";

  container.innerHTML = `
    <div class="view-stack">
      <section class="home-hero" aria-labelledby="homeHeroTitle">
        <div>
          <p class="home-hero-meta">${escHtml(TERM_LABEL)} · محدّث حتى ${escHtml(SYLLABUS_DATE)}</p>
          <h1 id="homeHeroTitle">استعد لامتحانات الأزهر بثقة وإتقان</h1>
          <p class="home-hero-desc">
            منصة عربية شاملة تضم ملخصات المواد الخمس المعتمدة، وأسئلة الصواب والخطأ مع التعليل، وبطاقات المراجعة، ومحاكي الامتحان الحقيقي، والأسئلة المقالية النموذجية — مع فصل تام للمحذوفات عن بنوك التدريب.
          </p>
          <div class="home-hero-actions">
            <button type="button" class="btn btn-gold" id="homeStartExamBtn">
              ${ICONS.exam}
              <span>ابدأ محاكي الامتحان</span>
            </button>
            ${secondaryCta}
          </div>
        </div>

        <aside class="hero-progress-panel" aria-label="ملخص التقدم العام">
          <div class="hero-progress-head">
            <span class="hero-progress-title">نسبة الإنجاز الكلية</span>
            <span class="hero-progress-pct">${stats.masteryPct}٪</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${stats.masteryPct}%;"></div>
          </div>
          <div class="hero-mini-stats">
            <div class="hero-mini-stat">
              <strong>${stats.sheetsDone}/${stats.sheetsTotal}</strong>
              <span>ملخصات مدروسة</span>
            </div>
            <div class="hero-mini-stat">
              <strong>${stats.cardsKnown}/${stats.cardsTotal}</strong>
              <span>بطاقات متقنة</span>
            </div>
            <div class="hero-mini-stat">
              <strong>${stats.bookmarkCount}</strong>
              <span>محفوظات</span>
            </div>
          </div>
        </aside>
      </section>

      <section aria-labelledby="subjectsSectionHeading">
        <div class="section-head">
          <div>
            <h2 id="subjectsSectionHeading">المواد المقررة (5 مواد · 10 أساتذة)</h2>
            <p class="page-subtitle">اختر المادة للدخول المباشر إلى دروسها أو تدريباتها</p>
          </div>
          <a href="#syllabus" class="btn btn-sm btn-secondary">
            ${ICONS.map}
            <span>خريطة المقرر والمحذوفات</span>
          </a>
        </div>
        <div class="subjects-grid" style="margin-top: 14px;">
          ${subjectCardsHtml}
        </div>
      </section>

      ${historyHtml}

      <section aria-label="مراجع مساندة">
        <div class="quick-refs-grid">
          <a href="#syllabus?tab=omissions" class="ref-card">
            <div>
              <h3>خريطة المقرر والمحذوفات</h3>
              <p>تحقق من الصفحات المطلوبة لكل أستاذ والموضوعات الملغاة التي لا تدخل في الامتحان.</p>
            </div>
            <span class="tag tag-info">5 مواد</span>
          </a>
          <a href="#syllabus?tab=errata" class="ref-card">
            <div>
              <h3>تنبيهات وتصويبات الملخصات</h3>
              <p>دليل الأخطاء المطبوعة في ملفات الملخصات مع الصواب المعتمد في لجان الامتحان.</p>
            </div>
            <span class="tag tag-errata">${ERRATA_LEDGER.length} تصويبات</span>
          </a>
          <a href="#syllabus?tab=backup" class="ref-card">
            <div>
              <h3>حفظ التقدم والنسخ الاحتياطي</h3>
              <p>صدّر تقدمك في ملف مستقل أو استورده لاحقاً عند نقل المنصة إلى موقعك.</p>
            </div>
            <span class="tag">آمن محلياً</span>
          </a>
        </div>
      </section>
    </div>
  `;

  container.querySelector("#homeStartExamBtn")?.addEventListener("click", () => {
    app.navigate("quiz", { mode: "exam" });
  });

  container.querySelector("#homeReviewMistakesBtn")?.addEventListener("click", () => {
    if (stats.mistakes.wrongQuiz > 0) {
      app.navigate("quiz", { mode: "practice", subject: "mistakes" });
    } else {
      app.navigate("tf", { filter: "wrong" });
    }
  });

  container.querySelector("#homeContinueBtn")?.addEventListener("click", () => {
    app.navigate("sheets");
  });
}
