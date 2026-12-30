// ==========================================================================
// ILM ACADEMY — ACADEMIC LIBRARY, CALM ACADEMY UX & LEARNING PATHS UI (CP2 V1.9.1)
// Strictly Read-Only • Consumes window.IlmAcademicRepo • Zero legacy writes
// ==========================================================================

(function () {
  "use strict";

  let isEnabled = true;
  let isLibraryOpen = false;
  let isPathsOpen = false;
  let activeCategoryFilter = "all";
  let activeVerifFilter = "all";
  let activeInsightIndex = 0;
  let isEnhancingCards = false;
  let courseObserver = null;

  function formatLiveDates() {
    const now = new Date();
    let hijri = "";
    let greg = "";
    try {
      hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);
    } catch (e) {
      hijri = "التقويم الهجري";
    }
    try {
      greg = new Intl.DateTimeFormat("ar", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);
    } catch (e) {
      greg = now.toISOString().slice(0, 10);
    }
    return { hijri, greg };
  }

  function syncHeroDatePill() {
    const pill = document.getElementById("ilmHeroDatePill");
    if (!pill) return;
    const { hijri, greg } = formatLiveDates();
    pill.innerHTML = `<span class="ilm-date-hijri">${escHtml(hijri)}</span><span class="ilm-date-sep">•</span><span class="ilm-date-greg">${escHtml(greg)}</span>`;
  }

  function renderStatsStrip() {
    const el = document.getElementById("ilmDarseStatsStrip");
    if (!el) return;
    const stats = [
      {
        num: "845",
        label: "درساً منهجياً مسجلاً",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`
      },
      {
        num: "10",
        label: "مقررات دراسية متكاملة",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>`
      },
      {
        num: "19",
        label: "كتاباً ومرجعاً علمياً",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
      },
      {
        num: "4",
        label: "أقسام علمية متخصصة",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`
      }
    ];
    el.innerHTML = stats.map(s => `
      <div class="ilm-stat-card">
        <div class="ilm-stat-icon" aria-hidden="true">${s.icon}</div>
        <div class="ilm-stat-body">
          <div class="ilm-stat-num">${escHtml(s.num)}</div>
          <div class="ilm-stat-label">${escHtml(s.label)}</div>
        </div>
      </div>
    `).join("");
  }

  function renderQuickTiles() {
    const el = document.getElementById("ilmDarseQuickTiles");
    if (!el) return;
    el.innerHTML = `
      <button type="button" class="ilm-quick-tile" id="ilmQuickDeptsBtn">
        <span class="ilm-qt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg></span>
        <span>الأقسام العلمية</span>
      </button>
      <button type="button" class="ilm-quick-tile" id="ilmQuickAjurBtn">
        <span class="ilm-qt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg></span>
        <span>أكاديمية الآجرومية</span>
      </button>
      <button type="button" class="ilm-quick-tile ilm-quick-tile-azhar" id="ilmQuickAzharBtn">
        <span class="ilm-qt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M9 21v-7h6v7"/><path d="M12 5V3"/></svg></span>
        <span>مراجعة امتحانات الأزهر</span>
      </button>
      <button type="button" class="ilm-quick-tile" id="ilmQuickLibBtn">
        <span class="ilm-qt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg></span>
        <span>المكتبة العلمية (19)</span>
      </button>
      <button type="button" class="ilm-quick-tile" id="ilmQuickPathsBtn">
        <span class="ilm-qt-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg></span>
        <span>المسارات التعليمية (4)</span>
      </button>
    `;

    document.getElementById("ilmQuickDeptsBtn").onclick = () => {
      const target = document.getElementById("courseSwitcherBar");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.getElementById("ilmQuickAjurBtn").onclick = () => {
      openAjurumiyahModal();
    };
    document.getElementById("ilmQuickAzharBtn").onclick = () => {
      openAzharExamModal();
    };
    document.getElementById("ilmQuickLibBtn").onclick = () => {
      isLibraryOpen = true;
      renderLibrary();
      ensureLauncherBar();
      const target = document.getElementById("ilmAcademicLibrarySection");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.getElementById("ilmQuickPathsBtn").onclick = () => {
      isPathsOpen = true;
      renderLearningPaths();
      ensureLauncherBar();
      const target = document.getElementById("ilmLearningPathsSection");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  function renderDailyInsightCarousel() {
    const root = document.getElementById("ilmDailyInsightBand");
    if (!root) return;
    const slides = [
      {
        discipline: "القواعد الفقهية • شرح القواعد واللباب",
        badge: "قاعدة كلية",
        title: "المقاصد في العقود مقدّمة على ظاهر الألفاظ",
        quote: "«الْعِبْرَةُ فِي الْعُقُودِ لِلْمَقَاصِدِ وَالْمَعَانِي، لَا لِلْأَلْفَاظِ وَالْمَبَانِي»",
        source: "شرح القواعد الفقهية (قواعد المجلة، المادة ٣) — مربوطة بدروس اللباب"
      },
      {
        discipline: "علم المنطق • شرح التهذيب",
        badge: "ضابط منهجي",
        title: "منزلة علم المنطق في العصمة من خطأ الفكر",
        quote: "«قَالَ الْإِمَامُ الْغَزَالِيُّ: الْمَنْطِقُ مِعْيَارُ الْعُلُومِ»",
        source: "مقدمة طبعة المدينة العلمية لكتاب شرح التهذيب (ص ٧)"
      },
      {
        discipline: "علم النحو والصرف • ألفية ابن مالك",
        badge: "مطلع الألفية",
        title: "حدّ الكلام وما يتألّف منه عند النحاة",
        quote: "كَـلَامُـنَـا لَـفْـظٌ مُـفِـيـدٌ كَاسْـتَـقِـمْ ۞ وَاسْـمٌ وَفِـعْـلٌ ثُـمَّ حَـرْفٌ الْـكَـلِـمْ",
        source: "ألفية ابن مالك، الدرس الأول من شرح ابن عقيل"
      },
      {
        discipline: "الفقه الحنفي • مفتتح الهداية",
        badge: "حديث التفقّه",
        title: "فضل التفقّه في الدين والانقطاع للتحصيل",
        quote: "«مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ»",
        source: "مستهل كتاب الهداية في شرح بداية المبتدي (ص ١٠)"
      }
    ];
    const idx = ((activeInsightIndex % slides.length) + slides.length) % slides.length;
    const cur = slides[idx];
    const { hijri, greg } = formatLiveDates();

    root.innerHTML = `
      <div class="ilm-daily-head">
        <div>
          <div class="ilm-daily-eyebrow">فائدة اليوم العلمية • نص موثّق</div>
          <h2 class="ilm-daily-h2">من معين المتون والشروح المعتمدة</h2>
        </div>
        <div class="ilm-hero-date-pill ilm-daily-date-pill">
          <span class="ilm-date-hijri">${escHtml(hijri)}</span>
          <span class="ilm-date-sep">•</span>
          <span class="ilm-date-greg">${escHtml(greg)}</span>
        </div>
      </div>
      <div class="ilm-daily-card">
        <div class="ilm-daily-top-bar" aria-hidden="true"></div>
        <div class="ilm-daily-meta-row">
          <span class="ilm-daily-kicker">${escHtml(cur.discipline)}</span>
          <span class="ilm-daily-pill">${escHtml(cur.badge)}</span>
        </div>
        <h3 class="ilm-daily-title">${escHtml(cur.title)}</h3>
        <blockquote class="ilm-daily-quote">${escHtml(cur.quote)}</blockquote>
        <div class="ilm-daily-footer">
          <span class="ilm-daily-source">${escHtml(cur.source)}</span>
          <div class="ilm-daily-controls">
            <button type="button" class="ilm-daily-nav-btn" id="ilmDailyPrevBtn" aria-label="الفائدة السابقة">‹ السابق</button>
            <div class="ilm-daily-dots" role="tablist" aria-label="اختيار الفائدة">
              ${slides.map((_, i) => `<button type="button" class="ilm-daily-dot ${i === idx ? "active" : ""}" data-slide="${i}" aria-label="فائدة ${i + 1}"></button>`).join("")}
            </div>
            <button type="button" class="ilm-daily-nav-btn" id="ilmDailyNextBtn" aria-label="الفائدة التالية">التالي ›</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("ilmDailyPrevBtn").onclick = () => {
      activeInsightIndex = (idx - 1 + slides.length) % slides.length;
      renderDailyInsightCarousel();
    };
    document.getElementById("ilmDailyNextBtn").onclick = () => {
      activeInsightIndex = (idx + 1) % slides.length;
      renderDailyInsightCarousel();
    };
    root.querySelectorAll("[data-slide]").forEach(dot => {
      dot.addEventListener("click", () => {
        activeInsightIndex = Number(dot.getAttribute("data-slide")) || 0;
        renderDailyInsightCarousel();
      });
    });
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatWeeksAr(lessonsCount) {
    const wks = Math.max(1, Math.ceil(lessonsCount / 7));
    if (wks === 1) return "نحو أسبوع واحد";
    if (wks === 2) return "نحو أسبوعين";
    if (wks <= 10) return `نحو ${wks} أسابيع`;
    return `نحو ${wks} أسبوعاً`;
  }

  function renderVerifBadge(verif) {
    const ok = verif && verif.verified === true;
    const cls = ok ? "verified" : "needs-review";
    const text = ok ? "✓ مراجع ومعتمد" : "⏳ قيد المراجعة";
    return `<span class="ilm-acad-badge ${cls}" title="${escHtml(verif ? verif.source_reference : "")}">${text}</span>`;
  }

  // ==========================================================================
  // 1. CALM ACADEMY HERO ("MY PATH") & RECOMMENDATIONS STRIP
  // ==========================================================================

  function syncCalmAcademyHero() {
    const metaEl = document.getElementById("ilmHeroCourseMeta");
    const progEl = document.getElementById("ilmHeroFriendlyProgress");
    const resumeBtn = document.getElementById("resumeLastWatchedBtn");
    if (!metaEl || !progEl) return;

    try {
      const map = typeof window.getAllCoursesMap === "function" ? window.getAllCoursesMap() : null;
      let st = null;
      try {
        if (typeof state !== "undefined" && state) st = state;
      } catch (e) {}
      if (!st) {
        try {
          const rawSt = localStorage.getItem("islamic_academy_state_v2");
          if (rawSt) st = JSON.parse(rawSt);
        } catch (e) {}
      }

      let targetCourse = typeof window.getActiveCourse === "function" ? window.getActiveCourse() : null;
      let targetProg = typeof window.getActiveProgress === "function" ? window.getActiveProgress() : { currentLesson: 1, completedLessons: {} };
      let targetLessonNum = (targetProg && targetProg.currentLesson) || 1;

      if (st && st.lastWatched && map && map[st.lastWatched.courseId]) {
        targetCourse = map[st.lastWatched.courseId];
        targetProg = (st.courseProgress && st.courseProgress[targetCourse.id]) || { currentLesson: 1, completedLessons: {} };
        targetLessonNum = st.lastWatched.lesson || targetProg.currentLesson || 1;
      }

      if (!targetCourse) return;
      const total = Number(targetCourse.totalLessons) || 1;
      const done = targetProg && targetProg.completedLessons
        ? Object.keys(targetProg.completedLessons).filter(k => targetProg.completedLessons[k]).length
        : 0;
      const pct = Math.round((done / total) * 100);

      let lessonTitle = `الدرس ${targetLessonNum}`;
      if (typeof COURSES_VIDEO_DATA !== "undefined" && COURSES_VIDEO_DATA[targetCourse.id] && Array.isArray(COURSES_VIDEO_DATA[targetCourse.id].videos)) {
        const v = COURSES_VIDEO_DATA[targetCourse.id].videos[targetLessonNum - 1];
        if (v && v.title) {
          lessonTitle = String(v.title)
            .replace(/^\s*(الدرس\s*\d+\s*[\|:\-–—]\s*)+/u, "")
            .trim() || v.title;
        }
      }

      const instructorClean = (targetCourse.instructor || "").replace(/^👤\s*/u, "").trim();
      const shortInstructor = instructorClean.split("(")[0].trim();
      const showInstructor = shortInstructor && !lessonTitle.includes(shortInstructor);

      metaEl.innerHTML = `
        <div class="ilm-hero-course-title">${escHtml(targetCourse.title)}</div>
        <div class="ilm-hero-lesson-sub">الدرس ${targetLessonNum}: ${escHtml(lessonTitle)}${showInstructor ? " • " + escHtml(instructorClean) : ""}</div>
      `;

      if (done === 0) {
        progEl.textContent = `ابدأ من الدرس 1 • خطة ميسّرة: درس واحد يومياً (${formatWeeksAr(total)})`;
      } else if (done >= total) {
        progEl.textContent = `أتممت السلسلة كاملة (${total} درساً) • يمكنك المراجعة في أي وقت`;
      } else {
        const remaining = Math.max(0, total - done);
        progEl.textContent = `أنجزت ${pct}% (${done} درساً) • متبقٍ ${formatWeeksAr(remaining)} بمعدل درس يومياً`;
      }

      if (resumeBtn && !resumeBtn.dataset.ilmHeroStyled) {
        resumeBtn.dataset.ilmHeroStyled = "1";
        resumeBtn.classList.add("ilm-hero-primary-cta");
      }
    } catch (e) {
      // Passive UI enhancement only
    }
  }

  function renderRecommendationsStrip() {
    const strip = document.getElementById("ilmHeroRecommendationsStrip");
    if (!strip) return;

    strip.innerHTML = `
      <div class="ilm-rec-card" data-rec="start">
        <div class="ilm-rec-tag">ابدأ هنا</div>
        <div class="ilm-rec-title">مدخل ميسّر للمبتدئين</div>
        <div class="ilm-rec-desc">دروس المنطق التأسيسية (8 دروس • نحو أسبوع واحد)</div>
        <button type="button" class="ilm-rec-btn" id="ilmRecStartBtn">استعراض المدخل</button>
      </div>
      <div class="ilm-rec-card ilm-rec-card-accent" data-rec="continue">
        <div class="ilm-rec-tag">تابع مسارك</div>
        <div class="ilm-rec-title">مواصلة آخر درس متوقف عنده</div>
        <div class="ilm-rec-desc">العودة الفورية إلى آخر موضع توقفت فيه مع ملاحظاتك</div>
        <button type="button" class="ilm-rec-btn ilm-rec-btn-primary" id="ilmRecContinueBtn">متابعة الآن ▶</button>
      </div>
      <div class="ilm-rec-card" data-rec="review">
        <div class="ilm-rec-tag">المراجعة والتأصيل</div>
        <div class="ilm-rec-title">القواعد الفقهية والمسارات</div>
        <div class="ilm-rec-desc">استعراض القواعد الكلية وخرائط التدرج العلمي</div>
        <button type="button" class="ilm-rec-btn" id="ilmRecReviewBtn">فتح القواعد</button>
      </div>
    `;

    const startBtn = document.getElementById("ilmRecStartBtn");
    if (startBtn) {
      startBtn.onclick = () => {
        if (typeof window.switchCourse === "function") window.switchCourse("mantiq_beginners", false);
        if (typeof window.setAcademyLayer === "function") window.setAcademyLayer("course");
      };
    }
    const contBtn = document.getElementById("ilmRecContinueBtn");
    if (contBtn) {
      contBtn.onclick = () => {
        const resume = document.getElementById("resumeLastWatchedBtn");
        if (resume) resume.click();
      };
    }
    const revBtn = document.getElementById("ilmRecReviewBtn");
    if (revBtn) {
      revBtn.onclick = () => {
        if (typeof window.openQawaidFullReader === "function") {
          window.openQawaidFullReader();
        } else {
          isPathsOpen = true;
          render();
          const pathsEl = document.getElementById("ilmLearningPathsSection");
          if (pathsEl) pathsEl.scrollIntoView({ behavior: "smooth" });
        }
      };
    }
  }

  // ==========================================================================
  // 2. DEPARTMENT GROUPING (SEPARATE SECTION PER ILM) & AJURUMIYAH CARD
  // ==========================================================================

  const DEPARTMENT_META = [
    { id: "fiqh", titleAr: "الفقه الحنفي", subtitleAr: "الفروع الفقهية على مختصر القدوري والهداية ومتن مجلة الأحكام العدلية لسنة ١٨٧٦ (مركز عدالة • ١٨٥١ مادة)" },
    { id: "majallah", titleAr: "مجلة الأحكام العدلية", subtitleAr: "تقنين المعاملات المالية والقضائية في الفقه الحنفي (١٨٥١ مادة) مع شرح «درر الحكام» لعلي حيدر (منصة تراث 21692) ومتن مركز عدالة" },
    { id: "usul", titleAr: "أصول الفقه", subtitleAr: "قواعد الاستنباط ومباحث الأصول والأثر" },
    { id: "mantiq", titleAr: "علم المنطق", subtitleAr: "التصورات والتصديقات والقياس المنطقي" },
    { id: "jadal", titleAr: "علم الجدل والمناظرة", subtitleAr: "قواعد الحجاج والبرهان وآداب البحث والمناظرة" },
    { id: "nahw", titleAr: "علم النحو والصرف", subtitleAr: "قواعد الإعراب وألفية ابن مالك وشرح ابن عقيل" },
    { id: "hadith_tafsir", titleAr: "السيرة النبوية والحديث", subtitleAr: "الشمائل المحمدية ومصطلح الحديث" }
  ];

  const GRANULAR_COURSE_DEPT = {
    fiqh: "fiqh",
    hidayah: "fiqh",
    usul: "usul",
    qafw_al_athar: "usul",
    mantiq_beginners: "mantiq",
    mantiq_kyrgyz: "mantiq",
    mantiq: "mantiq",
    munazara: "jadal",
    alfiyyah: "nahw",
    seerah: "hadith_tafsir"
  };

  function getGranularDepartmentId(courseObj) {
    if (courseObj && courseObj.id && GRANULAR_COURSE_DEPT[courseObj.id]) {
      return GRANULAR_COURSE_DEPT[courseObj.id];
    }
    const fac = (courseObj && typeof window.getCourseFaculty === "function") ? window.getCourseFaculty(courseObj) : "fiqh";
    if (fac === "aqliyyah") return "mantiq";
    return GRANULAR_COURSE_DEPT[fac] || fac || "fiqh";
  }

  function openAjurumiyahModal() {
    let modal = document.getElementById("ilmAjurumiyahModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmAjurumiyahModal";
      modal.className = "ilm-acad-modal-backdrop hidden";
      modal.innerHTML = `
        <div class="ilm-ajur-modal-shell" role="dialog" aria-modal="true" aria-label="أكاديمية الآجرومية التفاعلية">
          <div class="ilm-ajur-modal-head">
            <div>
              <div class="ilm-hero-continue-eyebrow">قسم علم النحو والصرف • تطبيق تفاعلي</div>
              <h2 class="ilm-acad-title" style="margin:2px 0 0;">أكاديمية الآجرومية التفاعلية (Ajurumiyah Academy)</h2>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
              <a href="/nahw-academy/" target="_blank" class="ilm-acad-btn ilm-acad-btn-outline" style="text-decoration:none;">فتح في تبويب مستقل ↗</a>
              <button type="button" class="ilm-acad-btn" id="ilmAjurumiyahModalCloseBtn">← العودة إلى قسم النحو</button>
            </div>
          </div>
          <div class="ilm-ajur-modal-frame-wrap">
            <iframe id="ilmAjurumiyahModalIframe" class="ilm-ajur-modal-frame" title="أكاديمية الآجرومية التفاعلية"></iframe>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      document.getElementById("ilmAjurumiyahModalCloseBtn").onclick = () => modal.classList.add("hidden");
      modal.onclick = (e) => { if (e.target === modal) modal.classList.add("hidden"); };
    }
    const iframe = document.getElementById("ilmAjurumiyahModalIframe");
    if (iframe && !iframe.getAttribute("src")) {
      iframe.setAttribute("src", "/nahw-academy/?v=1");
    }
    modal.classList.remove("hidden");
  }

  function syncAzharIframeTheme(iframe) {
    if (!iframe || !iframe.contentWindow) return;
    const isDark = document.body.classList.contains("dark") || document.body.classList.contains("dark-mode");
    try {
      iframe.contentWindow.postMessage({ type: "ILM_SYNC_THEME", dark: isDark }, "*");
    } catch (e) {}
  }

  function openAzharExamModal() {
    let modal = document.getElementById("ilmAzharExamModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmAzharExamModal";
      modal.className = "ilm-acad-modal-backdrop hidden";
      modal.innerHTML = `
        <div class="ilm-ajur-modal-shell" role="dialog" aria-modal="true" aria-label="منصة مراجعة امتحانات الأزهر">
          <div class="ilm-ajur-modal-head">
            <div>
              <div class="ilm-hero-continue-eyebrow">جامعة الأزهر • الفرقة الأولى شريعة إسلامية</div>
              <h2 class="ilm-acad-title" style="margin:2px 0 0;">منصة مراجعة امتحانات الأزهر (5 مواد • الفصل الأول)</h2>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
              <a href="./azhar-exam-prep/index.html" target="_blank" rel="noopener" class="ilm-acad-btn ilm-acad-btn-outline" style="text-decoration:none;">فتح في تبويب مستقل ↗</a>
              <button type="button" class="ilm-acad-btn" id="ilmAzharExamModalCloseBtn">← العودة إلى الأكاديمية</button>
            </div>
          </div>
          <div class="ilm-ajur-modal-frame-wrap">
            <iframe id="ilmAzharExamModalIframe" class="ilm-ajur-modal-frame" title="منصة مراجعة امتحانات الأزهر"></iframe>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      document.getElementById("ilmAzharExamModalCloseBtn").onclick = () => modal.classList.add("hidden");
      modal.onclick = (e) => { if (e.target === modal) modal.classList.add("hidden"); };
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.classList.contains("hidden")) {
          modal.classList.add("hidden");
        }
      });
    }
    const iframe = document.getElementById("ilmAzharExamModalIframe");
    if (iframe) {
      if (!iframe.getAttribute("src")) {
        iframe.addEventListener("load", () => syncAzharIframeTheme(iframe));
        iframe.setAttribute("src", "./azhar-exam-prep/index.html?v=4");
      } else {
        syncAzharIframeTheme(iframe);
      }
    }
    modal.classList.remove("hidden");
  }

  const COURSE_PEDAGOGY_META = {
    alfiyyah: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "إتقان قواعد النحو والصرف عبر نظم الألفية وشرح ابن عقيل",
      features: ["pdf", "quiz"]
    },
    seerah: {
      level: "beginner",
      levelLabelAr: "مبتدئ",
      goalAr: "التعرّف على هديه ﷺ وشمائله الخَلقية والخُلقية",
      features: ["pdf", "quiz"]
    },
    fiqh: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "تأصيل مسائل الفقه الحنفي على متن المختصر وشرح اللباب",
      features: ["pdf", "quiz", "lab"]
    },
    hidayah: {
      level: "advanced",
      levelLabelAr: "متقدم",
      goalAr: "دراسة علل الأحكام ومقارنة الأقوال في المذهب الحنفي",
      features: ["pdf", "quiz", "lab"]
    },
    usul: {
      level: "advanced",
      levelLabelAr: "متقدم",
      goalAr: "بناء ملكة الاستنباط وقواعد الأصول على نور الأنوار",
      features: ["pdf", "quiz"]
    },
    mantiq_beginners: {
      level: "beginner",
      levelLabelAr: "مبتدئ",
      goalAr: "مدخل ميسّر إلى التصورات والتصديقات وقواعد التفكير السليم",
      features: ["pdf", "quiz", "lab"]
    },
    mantiq_kyrgyz: {
      level: "beginner",
      levelLabelAr: "مبتدئ",
      goalAr: "دروس المنطق التأسيسية باللغة القرغيزية للمبتدئين",
      features: ["pdf", "quiz"]
    },
    qafw_al_athar: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "ضبط مصطلح الحديث وقواعد الرواية عند الحنفية",
      features: ["pdf", "quiz"]
    },
    mantiq: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "إتقان القياس والأشكال المنطقية عبر شرح التهذيب",
      features: ["pdf", "quiz", "lab"]
    },
    munazara: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "قواعد الحجاج والبرهان وآداب المناظرة العلمية",
      features: ["pdf", "quiz"]
    },
    ajurumiyah: {
      level: "beginner",
      levelLabelAr: "مبتدئ",
      goalAr: "تطبيقات تفاعلية متدرجة في الإعراب على متن الآجرومية",
      features: ["lab", "quiz"]
    },
    majallah: {
      level: "advanced",
      levelLabelAr: "متقدم",
      goalAr: "دراسة القواعد الكلية الـ ٩٩ والكتب الـ ١٦ للمعاملات والقضاء في مجلة الأحكام العدلية وشرحها درر الحكام",
      features: ["pdf", "lab"]
    },
    majallah_adaleh: {
      level: "intermediate",
      levelLabelAr: "متوسط",
      goalAr: "تصفّح المتن القانوني الكامل لمجلة الأحكام العدلية لسنة ١٨٧٦م (١٨٥١ مادة: المقدمة والكتب الـ ١٦ بأبوابها وفصولها) من منشورات مركز عدالة مع ربطها بدروس اللباب",
      features: ["pdf", "lab"]
    }
  };

  let activeLevelFilter = "all";
  let activeFormatFilter = "all";
  let activeSection = "fiqh";
  let hasInitializedDefaultSection = false;
  let hasResetInitialScroll = false;
  const LAST_SECTION_KEY = "ilm_last_catalog_section_v1";

  function getSavedSection() {
    try {
      const saved = localStorage.getItem(LAST_SECTION_KEY);
      if (saved && ["fiqh", "majallah", "usul", "mantiq", "jadal", "nahw", "hadith_tafsir", "all"].includes(saved)) {
        return saved;
      }
    } catch (err) {}
    return "fiqh";
  }

  function syncFacultyAriaExpanded() {
    const fbar = document.getElementById("facultyDisciplineBar");
    if (!fbar) return;
    fbar.querySelectorAll(".faculty-pill[data-faculty]").forEach(pill => {
      if (pill.classList.contains("ilm-pill-empty")) {
        pill.classList.remove("active");
        pill.setAttribute("aria-hidden", "true");
        pill.setAttribute("tabindex", "-1");
        return;
      }
      if (pill.classList.contains("ilm-pill-soon")) {
        pill.classList.remove("active");
        pill.setAttribute("aria-disabled", "true");
        return;
      }
      const secId = pill.dataset.ilmSection || pill.dataset.faculty;
      const isActive = secId === activeSection;
      pill.classList.toggle("active", isActive);
      pill.setAttribute("aria-expanded", String(isActive));
      pill.removeAttribute("aria-hidden");
      pill.removeAttribute("tabindex");
    });
  }

  const COURSE_COVER_META = {
    alfiyyah: { theme: "nahw", title: "ألفية ابن مالك", sub: "شرح ابن عقيل" },
    ajurumiyah: { theme: "nahw", title: "متن الآجرومية", sub: "التطبيق التفاعلي" },
    fiqh: { theme: "fiqh", title: "اللباب في شرح الكتاب", sub: "الفقه الحنفي" },
    hidayah: { theme: "fiqh", title: "الهداية شرح البداية", sub: "الفقه المقارن" },
    majallah: { theme: "fiqh", title: "مجلة الأحكام العدلية", sub: "درر الحكام • ١٨٥١ مادة" },
    majallah_adaleh: { theme: "fiqh", title: "مجلة الأحكام العدلية ١٨٧٦", sub: "منشورات مركز عدالة • ١٨٥١ مادة" },
    usul: { theme: "fiqh", title: "نور الأنوار", sub: "أصول الفقه" },
    qafw_al_athar: { theme: "fiqh", title: "قفو الأثر", sub: "علوم الأثر" },
    mantiq_beginners: { theme: "aqliyyah", title: "مدخل علم المنطق", sub: "التصورات والتصديقات" },
    mantiq_kyrgyz: { theme: "aqliyyah", title: "المنطق الميسّر", sub: "باللغة القرغيزية" },
    mantiq: { theme: "aqliyyah", title: "شرح التهذيب", sub: "القياس والبرهان" },
    munazara: { theme: "aqliyyah", title: "آداب المناظرة", sub: "البحث والحجاج" },
    seerah: { theme: "hadith", title: "الشمائل المحمدية", sub: "السيرة والهدي النبوي" }
  };

  function buildCourseCoverHtml(courseId, fallbackTitle, meta) {
    const cover = COURSE_COVER_META[courseId] || { theme: "fiqh", title: fallbackTitle || "مقرر علمي", sub: "سلسلة منهجية" };
    const lvlClass = meta ? `ilm-level-${meta.level}` : "ilm-level-intermediate";
    const lvlLabel = meta ? meta.levelLabelAr : "منهجي";
    return `
      <div class="ilm-course-cover ilm-cover-${cover.theme}">
        <span class="ilm-cover-level-pill ${lvlClass}">${escHtml(lvlLabel)}</span>
        <div class="ilm-cover-calligraphy">
          <div class="ilm-cover-title">${escHtml(cover.title)}</div>
          <div class="ilm-cover-sub">${escHtml(cover.sub)}</div>
        </div>
      </div>
    `;
  }

  function buildPedagogyRowHtml(meta) {
    if (!meta) return "";
    const featureNames = { pdf: "PDF", quiz: "اختبار", lab: "تفاعلي" };
    const chips = (meta.features || [])
      .map(f => `<span class="ilm-feature-chip">${featureNames[f] || f}</span>`)
      .join("");
    return `
      <div class="ilm-course-pedagogy-row">
        <div class="ilm-course-pedagogy-top">
          <span class="ilm-level-badge ilm-level-${meta.level}">${escHtml(meta.levelLabelAr)}</span>
          <div class="ilm-feature-chips">${chips}</div>
        </div>
        <div class="ilm-course-goal">${escHtml(meta.goalAr)}</div>
      </div>
    `;
  }

  function createAjurumiyahCard() {
    const meta = COURSE_PEDAGOGY_META.ajurumiyah;
    const card = document.createElement("div");
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.id = "ilmAjurumiyahDeptCard";
    card.dataset.ilmLevel = meta.level;
    card.dataset.ilmFeatures = meta.features.join(",");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.innerHTML = `
      ${buildCourseCoverHtml("ajurumiyah", "أكاديمية الآجرومية", meta)}
      <div class="course-card-top">
        <span class="course-cat-badge">النحو والصرف</span>
        <span class="ilm-acad-badge verified">12 وحدة</span>
      </div>
      <div class="course-card-title">أكاديمية الآجرومية التفاعلية</div>
      <div class="course-instructor-line">تطبيقات عملية على متن الآجرومية (m01–m03 متاحة)</div>
      ${buildPedagogyRowHtml(meta)}
      <div class="course-mini-bar"><div class="progress-fill" style="width:25%"></div></div>
      <div class="course-card-meta">
        <span>باب الكلام • الإعراب • علامات الإعراب</span>
      </div>
      <div class="ilm-card-cta-footer">
        <span>ابدأ التطبيق ←</span>
      </div>
    `;
    card.addEventListener("click", openAjurumiyahModal);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openAjurumiyahModal();
      }
    });
    return card;
  }

  // ==========================================================================
  // 2B. MAJALLAT AL-AHKAM AL-ADLIYYAH & DURAR AL-HUKKAM (TURATH / SHAMELA 21692)
  // ==========================================================================
  const MAJALLAH_TURATH_BASE = "https://app.turath.io/book/21692?page=";
  const MAJALLAH_SHAMELA_BASE = "https://shamela.ws/book/21692/";
  const MAJALLAH_SHAMELA_BOOK_URL = "https://shamela.ws/book/21692";
  const MAJALLAH_ADALEH_URL = "https://www.adaleh.info/sys/Magazine.aspx";
  const MAJALLAH_MIN_PAGE = 1;
  const MAJALLAH_MAX_PAGE = 2914;
  // Verified 1:1 sequential index parity between app.turath.io/book/21692?page=N
  // and shamela.ws/book/21692/N on pages 1, 85, 2778 and final page 2914.
  // Intermediate pages follow the same Shamela 21692 sequential pagination (spot-check manually if needed).
  const MAJALLAH_SHAMELA_VERIFIED_RANGE = { min: 1, max: 2914 };

  const MAJALLAH_BOOKS_INDEX = [
    {
      id: "muqaddimah_1",
      num: "مقدمة ١",
      shortTitleAr: "المقدمة (تعريف الفقه)",
      titleAr: "المقدمة — المقالة الأولى: في تعريف علم الفقه وتقسيمه",
      articles: "المادة ١",
      volPage: "ج ١، ص ١٧–١٨",
      turathPage: 1,
      lubabLesson: 1,
      excerptAr: "«(الْمَادَّةُ ١): الْفِقْهُ: عِلْمٌ بِالْمَسَائِلِ الشَّرْعِيَّةِ الْعَمَلِيَّةِ الْمُكْتَسَبَةِ مِنْ أَدِلَّتِهَا التَّفْصِيلِيَّةِ. وَالْمَسَائِلُ الْفِقْهِيَّةُ إمَّا أَنْ تَتَعَلَّقَ بِأَمْرِ الْآخِرَةِ وَهِيَ الْعِبَادَاتُ، وَإِمَّا أَنْ تَتَعَلَّقَ بِأَمْرِ الدُّنْيَا، وَهِيَ تَنْقَسِمُ إلَى مُنَاكَحَاتٍ وَمُعَامَلَاتٍ وَعُقُوبَاتٍ».",
      noteRu: "Статья 1: Определение фикха как науки о практических шариатских положениях, выводимых из их частных доказательств, и деление фикха на поклонение ('ибадат), семейное право (мунакахат), гражданско-имущественные правоотношения (му'амалят) и наказания ('укубат)."
    },
    {
      id: "muqaddimah_2",
      num: "مقدمة ٢",
      shortTitleAr: "المقالة الثانية: القواعد الكلية الـ ٩٩",
      titleAr: "المقدمة — المقالة الثانية: في بيان القواعد الكلية الفقهية (٩٩ قاعدة)",
      articles: "المواد ٢ – ١٠٠",
      volPage: "ج ١، ص ١٩–١٠٠",
      turathPage: 3,
      lubabLesson: 75,
      isQawaidSection: true,
      excerptAr: "«(الْمَادَّةُ ٢): الْأُمُورُ بِمَقَاصِدِهَا. (الْمَادَّةُ ٣): الْعِبْرَةُ فِي الْعُقُودِ لِلْمَقَاصِدِ وَالْمَعَانِي لَا لِلْأَلْفَاظِ وَالْمَبَانِي. (الْمَادَّةُ ٤): الْيَقِينُ لَا يَزُولُ بِالشَّكِّ... إلى (الْمَادَّةُ ١٠٠): مَنْ سَعَى فِي نَقْضِ مَا تَمَّ مِنْ جِهَتِهِ فَسَعْيُهُ مَرْدُودٌ عَلَيْهِ».",
      noteRu: "Статьи 2–100: Девяносто девять фундаментальных правил фикха (Аль-Кава'ид аль-Куллийя), служащих методологическим фундаментом всех судебных и имущественных норм Маджаллы."
    },
    {
      id: "book_1",
      num: "الكتاب ١",
      shortTitleAr: "كتاب البيوع",
      titleAr: "الكتاب الأول: في البيوع (مقدمة وسبعة أبواب)",
      articles: "المواد ١٠١ – ٤٠٣",
      volPage: "ج ١، ص ١٠١–٤٣٨",
      turathPage: 85,
      lubabLesson: 75,
      lubabLessonRange: [75, 96],
      excerptAr: "«تَقْدِيمُ الْبَيْعِ عَلَى غَيْرِهِ مِنْ الْمُعَامَلَاتِ إنَّمَا هُوَ لِكَثْرَةِ اسْتِعْمَالِهِ... فَالْبَيْعُ بِاعْتِبَارِ نَفْسِهِ نَافِذٌ وَمَوْقُوفٌ وَفَاسِدٌ وَبَاطِلٌ، وَبِاعْتِبَارِ الْمَبِيعِ: مُقَايَضَةٌ، سَلَمٌ، صَرْفٌ وَمُطْلَقٌ، وَبِاعْتِبَارِ الثَّمَنِ: مُرَابَحَةٌ، تَوْلِيَةٌ، وَضِيعَةٌ، وَمُسَاوَمَةٌ».",
      noteRu: "Книга 1 (ст. 101–403): Купля-продажа (Аль-Бую') — термины, заключение договора, предмет и цена, виды خيارات (условие, осмотр, дефект и др.), виды сделок (салям, истисна', сарф, бай' аль-вафа)."
    },
    {
      id: "book_2",
      num: "الكتاب ٢",
      shortTitleAr: "كتاب الإجارات",
      titleAr: "الكتاب الثاني: في الإجارات (مقدمة وثمانية أبواب)",
      articles: "المواد ٤٠٤ – ٦١١",
      volPage: "ج ١، ص ٤٣٩–٧٢٠",
      turathPage: 403,
      lubabLesson: 97,
      excerptAr: "«بَعْدَ أَنْ فَرَغَتْ الْمَجَلَّةُ مِنْ بَيَانِ الْبَيْعِ الَّذِي هُوَ تَمْلِيكُ الْأَعْيَانِ بِعِوَضٍ شَرَعَتْ فِي بَيَانِ الْإِجَارَةِ الَّتِي هِيَ تَمْلِيكُ الْمَنَافِعِ بِعِوَضٍ... (الْمَادَّةُ ٤٢٠): الْمَعْقُودُ عَلَيْهِ فِي الْإِجَارَةِ هِيَ الْمَنْفَعَةُ».",
      noteRu: "Книга 2 (ст. 404–611): Аренда и личный наём (Аль-Иджарат) — возмездная передача выгод (манафи'), аренда недвижимости, товаров, животных и труд наёмных работников (аджир хасс и аджир муштарак)."
    },
    {
      id: "book_3",
      num: "الكتاب ٣",
      shortTitleAr: "كتاب الكفالة",
      titleAr: "الكتاب الثالث: في الكفالة (مقدمة وثلاثة أبواب)",
      articles: "المواد ٦١٢ – ٦٧٢",
      volPage: "ج ١، ص ٧٢١–٨٠١",
      turathPage: 674,
      lubabLesson: 132,
      excerptAr: "«[الْكِتَابُ الثَّالِثُ الْكَفَالَةُ وَيَحْتَوِي عَلَى مُقَدِّمَةٍ وَثَلَاثَةِ أَبْوَابٍ]: ضَمُّ ذِمَّةٍ إلَى ذِمَّةٍ فِي الْمُطَالَبَةِ بِالنَّفْسِ أَوْ الدَّيْنِ أَوْ الْعَيْنِ، وَتَنْقَسِمُ إلَى كَفَالَةٍ بِالنَّفْسِ وَكَفَالَةٍ بِالْمَالِ».",
      noteRu: "Книга 3 (ст. 612–672): Поручительство (Аль-Кафаля) — присоединение обязательства поручителя к обязательству должника в требовании личности или имущества."
    },
    {
      id: "book_4",
      num: "الكتاب ٤",
      shortTitleAr: "كتاب الحوالة",
      titleAr: "الكتاب الرابع: في الحوالة (مقدمة وبابان)",
      articles: "المواد ٦٧٣ – ٧٠٠",
      volPage: "ج ٢، ص ٥–٦٠",
      turathPage: 799,
      lubabLesson: 136,
      excerptAr: "«[الْكِتَابُ الرَّابِعُ الْحَوَالَةُ]: نَقْلُ الدَّيْنِ مِنْ ذِمَّةٍ إلَى ذِمَّةٍ أُخْرَى... (الْمَادَّةُ ٦٩٠): حُكْمُ الْحَوَالَةِ هُوَ أَنْ يَكُونَ الْمُحِيلُ بَرِيئًا مِنْ دَيْنِهِ، وَالْكَفِيلُ إنْ وُجِدَ بَرِيئًا مِنْ كَفَالَتِهِ».",
      noteRu: "Книга 4 (ст. 673–700): Перевод долга (Аль-Хаваля) — перенос долгового обязательства с одного лица (мухиль) на другое (мухаль 'алейхи) и освобождение первоначального должника."
    },
    {
      id: "book_5",
      num: "الكتاب ٥",
      shortTitleAr: "كتاب الرهن",
      titleAr: "الكتاب الخامس: في الرهن (مقدمة وأربعة أبواب)",
      articles: "المواد ٧٠١ – ٧٦١",
      volPage: "ج ٢، ص ٦١–٢٢٤",
      turathPage: 851,
      lubabLesson: 104,
      excerptAr: "«[الْكِتَابُ الْخَامِسُ فِي الرَّهْنِ]: جَعْلُ مَالٍ وَثِيقَةً فِي مُقَابِلِ دَيْنٍ يُمْكِنُ اسْتِيفَاؤُهُ مِنْهُ... وَلَا يَتِمُّ الرَّهْنُ وَلَا يَلْزَمُ إلَّا بِالْقَبْضِ».",
      noteRu: "Книга 5 (ст. 701–761): Залог (Ар-Рахн) — удержание имущества в обеспечение долга, условия передачи предмета залога (кабд), права залогодателя и залогодержателя."
    },
    {
      id: "book_6",
      num: "الكتاب ٦",
      shortTitleAr: "كتاب الأمانات",
      titleAr: "الكتاب السادس: في الأمانات (الوديعة والعارية)",
      articles: "المواد ٧٦٢ – ٨٣٢",
      volPage: "ج ٢، ص ٢٢٥–٣٨٦",
      turathPage: 1004,
      lubabLesson: 140,
      excerptAr: "«[الْكِتَابُ السَّادِسُ الْأَمَانَاتُ]: الْأَمَانَةُ ثَلَاثَةُ أَقْسَامٍ: لُقَطَةٌ وَوَدِيعَةٌ وَعَارِيَّةٌ، وَالْأَمِينُ لَا يَضْمَنُ إذَا هَلَكَتْ الْأَمَانَةُ فِي يَدِهِ بِلَا صُنْعٍ وَلَا تَعَدٍّ وَلَا تَقْصِيرٍ مِنْهُ».",
      noteRu: "Книга 6 (ст. 762–832): Доверительное хранение и безвозмездное пользование (Аль-Аманат: вади'а, 'ария, люката) — статус доверенного лица (амин) и условия наступления ответственности."
    },
    {
      id: "book_7",
      num: "الكتاب ٧",
      shortTitleAr: "كتاب الهبة",
      titleAr: "الكتاب السابع: في الهبة (مقدمة وبابان)",
      articles: "المواد ٨٣٣ – ٨٨٠",
      volPage: "ج ٢، ص ٣٨٧–٤٩٢",
      turathPage: 1164,
      lubabLesson: 141,
      excerptAr: "«[الْكِتَابُ السَّابِعُ الْهِبَةُ]: تَمْلِيكُ مَالٍ لِآخَرَ بِلَا عِوَضٍ، وَتَنْعَقِدُ بِالْإِيجَابِ وَالْقَبُولِ وَتَتِمُّ بِالْقَبْضِ، وموانع الرجوع في الهبة».",
      noteRu: "Книга 7 (ст. 833–880): Дарение (Аль-Хиба) — безвозмездная передача права собственности, необходимость вступления во владение (кабд) и обстоятельства, препятствующие отзыву дара."
    },
    {
      id: "book_8",
      num: "الكتاب ٨",
      shortTitleAr: "كتاب الغصب والإتلاف",
      titleAr: "الكتاب الثامن: في الغصب والإتلاف",
      articles: "المواد ٨٨١ – ٩٤٠",
      volPage: "ج ٢، ص ٤٩٣–٦٤٨",
      turathPage: 1267,
      lubabLesson: 145,
      excerptAr: "«[الْكِتَابُ الثَّامِنُ الْغَصْبُ وَالْإِتْلَافُ]: أَخْذُ مَالِ أَحَدٍ وَضَبْطُهُ بِدُونِ إذْنِهِ، وَحُكْمُهُ رَدُّ الْعَيْنِ الْمَغْصُوبَةِ مَا دَامَتْ قَائِمَةً، وَضَمَانُ مِثْلِهَا أَوْ قِيمَتِهَا إنْ هَلَكَتْ، وَضَمَانُ الْمُبَاشِرِ وَالْمُتَسَبِّبِ».",
      noteRu: "Книга 8 (ст. 881–940): Незаконное присвоение и причинение ущерба (Аль-Гасб ва-ль-Итляф) — обязанность возврата вещи в натуре или возмещения её стоимости, ответственность непосредственного причинителя (мубашир) и косвенного виновника (мутасаббиб)."
    },
    {
      id: "book_9",
      num: "الكتاب ٩",
      shortTitleAr: "كتاب الحجر والإكراه والشفعة",
      titleAr: "الكتاب التاسع: في الحجر والإكراه والشفعة",
      articles: "المواد ٩٤١ – ١٠٤٤",
      volPage: "ج ٢، ص ٦٤٩–٧٨٤",
      turathPage: 1416,
      lubabLesson: 115,
      excerptAr: "«[الْكِتَابُ التَّاسِعُ الْحَجْرُ وَالْإِكْرَاهُ وَالشُّفْعَةُ]: مَنْعُ شَخْصٍ مَخْصُوصٍ عَنْ تَصَرُّفِهِ الْقَوْلِيِّ (الصَّغِيرُ وَالْمَجْنُونُ وَالسَّفِيهُ وَالْمَدِينُ الْمُفْلِسُ)، وَأَحْكَامُ الْإِكْرَاهِ الْمُلْجِئِ وَغَيْرِ الْمُلْجِئِ، وَتَمَلُّكُ الْعَقَارِ الْمَبِيعِ بِالشُّفْعَةِ».",
      noteRu: "Книга 9 (ст. 941–1044): Ограничение дееспособности (Аль-Хаджр — малолетние, расточители, несостоятельные должники), принуждение (Аль-Икрах) и преимущественное право выкупа недвижимости (Аш-Шуф'а)."
    },
    {
      id: "book_10",
      num: "الكتاب ١٠",
      shortTitleAr: "كتاب أنواع الشركات",
      titleAr: "الكتاب العاشر: في أنواع الشركات (شركة الملك وشركة العقد والمضاربة)",
      articles: "المواد ١٠٤٥ – ١٤٤٨",
      volPage: "ج ٣، ص ٥–٤٩٠",
      turathPage: 1592,
      lubabLesson: 118,
      excerptAr: "«[الْكِتَابُ الْعَاشِرُ الشَّرِكَاتُ]: تَنْقَسِمُ الشَّرِكَةُ إلَى شَرِكَةِ إبَاحَةٍ، وَشَرِكَةِ مِلْكٍ (وَفِيهَا الْقِسْمَةُ وَالْمُهَايَأَةُ وَالْحِيطَانُ وَالْجِيرَانُ)، وَشَرِكَةِ عَقْدٍ (شَرِكَةُ الْأَمْوَالِ وَالْأَعْمَالِ وَالْوُجُوهِ، وَالْمُضَارَبَةُ وَالْمُزَارَعَةُ وَالْمُسَاقَاةُ)».",
      noteRu: "Книга 10 (ст. 1045–1448): Виды товариществ и общей собственности (Аш-Шарикат) — общая долевая собственность, раздел имущества, права соседей, договорные товарищества, мудараба, музара'а и мусакат."
    },
    {
      id: "book_11",
      num: "الكتاب ١١",
      shortTitleAr: "كتاب الوكالة",
      titleAr: "الكتاب الحادي عشر: في الوكالة (مقدمة وثلاثة أبواب)",
      articles: "المواد ١٤٤٩ – ١٥٣٠",
      volPage: "ج ٣، ص ٤٩١–٦٥٢",
      turathPage: 2070,
      lubabLesson: 129,
      excerptAr: "«[الْكِتَابُ الْحَادِيَ عَشَرَ الْوَكَالَةُ]: تَفْوِيضُ أَحَدٍ أَمْرَهُ إلَى آخَرَ وَإِقَامَتُهُ مَقَامَهُ، وَتَشْمَلُ الْوَكَالَةَ بِالْبَيْعِ وَالشِّرَاءِ وَالْخُصُومَةِ وَالْقَبْضِ وَعَزْلَ الْوَكِيلِ».",
      noteRu: "Книга 11 (ст. 1449–1530): Представительство и поручение (Аль-Вакаля) — полномочия представителя при покупке, продаже, ведении судебных дел (вакаля би-ль-хусума) и прекращение доверенности."
    },
    {
      id: "book_12",
      num: "الكتاب ١٢",
      shortTitleAr: "كتاب الصلح والإبراء",
      titleAr: "الكتاب الثاني عشر: في الصلح والإبراء",
      articles: "المواد ١٥٣١ – ١٥٧١",
      volPage: "ج ٤، ص ٥–٨٢",
      turathPage: 2231,
      lubabLesson: 138,
      excerptAr: "«[الْكِتَابُ الثَّانِي عَشَرَ فِي حَقِّ الصُّلْحِ وَالْإِبْرَاءِ]: الصُّلْحُ عَقْدٌ يَرْفَعُ النِّزَاعَ بِالتَّرَاضِي (عَنْ إقْرَارٍ أَوْ إنْكَارٍ أَوْ سُكُوتٍ)، وَالْإِبْرَاءُ إسْقَاطُ الشَّخْصِ حَقَّهُ الَّذِي فِي ذِمَّةِ آخَرَ».",
      noteRu: "Книга 12 (ст. 1531–1571): Мировое соглашение и освобождение от долга (Ас-Сульх ва-ль-Ибра') — урегулирование споров по взаимному согласию и виды отказа от претензий."
    },
    {
      id: "book_13",
      num: "الكتاب ١٣",
      shortTitleAr: "كتاب الإقرار",
      titleAr: "الكتاب الثالث عشر: في الإقرار",
      articles: "المواد ١٥٧٢ – ١٦١٢",
      volPage: "ج ٤، ص ٨٣–١٦٨",
      turathPage: 2306,
      lubabLesson: 230,
      excerptAr: "«[الْكِتَابُ الثَّالِثَ عَشَرَ الْإِقْرَارُ]: إخْبَارُ الْإِنْسَانِ عَنْ حَقٍّ عَلَى نَفْسِهِ لِآخَرَ، وَالْمَرْءُ مُؤَاخَذٌ بِإِقْرَارِهِ، وَأَحْكَامُ الْإِقْرَارِ بِالْكِتَابَةِ وَفِي مَرَضِ الْمَوْتِ».",
      noteRu: "Книга 13 (ст. 1572–1612): Признание (Аль-Икрар) — заявление лица о наличии права другого лица по отношению к нему, юридическая сила письменного признания и признания во время смертельной болезни."
    },
    {
      id: "book_14",
      num: "الكتاب ١٤",
      shortTitleAr: "كتاب الدعوى",
      titleAr: "الكتاب الرابع عشر: في الدعوى ومرور الزمان",
      articles: "المواد ١٦١٣ – ١٦٧٥",
      volPage: "ج ٤، ص ١٦٩–٣٢٥",
      turathPage: 2390,
      lubabLesson: 229,
      excerptAr: "«[الْكِتَابُ الرَّابِعَ عَشَرَ الدَّعْوَى]: طَلَبُ أَحَدٍ حَقَّهُ مِنْ آخَرَ فِي حُضُورِ الْحَاكِمِ، وَشُرُوطُ صِحَّةِ الدَّعْوَى وَالتَّنَاقُضِ وَمُرُورِ الزَّمَانِ الْمَانِعِ مِنْ سَمَاعِ الدَّعْوَى (التَّقَادُم)».",
      noteRu: "Книга 14 (ст. 1613–1675): Судебный иск (Ад-Да'ва) — условия предъявления иска, истец (мудда'и) и ответчик (мудда'а 'алейхи), противоречие в показаниях (танакуд) и исковая давность (мурур аз-заман)."
    },
    {
      id: "book_15",
      num: "الكتاب ١٥",
      shortTitleAr: "كتاب البينات والتحليف",
      titleAr: "الكتاب الخامس عشر: في البينات والتحليف",
      articles: "المواد ١٦٧٦ – ١٧٨٣",
      volPage: "ج ٤، ص ٣٢٦–٥٦٦",
      turathPage: 2540,
      lubabLesson: 235,
      excerptAr: "«[الْكِتَابُ الْخَامِسَ عَشَرَ الْبَيِّنَاتُ وَالتَّحْلِيفُ]: الْبَيِّنَةُ عَلَى الْمُدَّعِي وَالْيَمِينُ عَلَى مَنْ أَنْكَرَ، وَأَحْكَامُ الشَّهَادَةِ وَالتَّوَاتُرِ وَالْحُجَجِ الْخَطِّيَّةِ وَالْقَرَائِنِ الْقَاطِعَةِ وَالنُّكُولِ وَتَرْجِيحِ الْبَيِّنَاتِ».",
      noteRu: "Книга 15 (ст. 1676–1783): Доказательства и присяга (Аль-Байинат ва-т-Тахлиф) — свидетельские показания, письменные документы, неопровержимые улики, присяга, отказ от присяги (нукуль) и коллизия доказательств."
    },
    {
      id: "book_16",
      num: "الكتاب ١٦",
      shortTitleAr: "كتاب القضاء",
      titleAr: "الكتاب السادس عشر: في القضاء وآداب القاضي والحكم والتحكيم",
      articles: "المواد ١٧٨٤ – ١٨٥١",
      volPage: "ج ٤، ص ٥٦٧–٦٦٤",
      turathPage: 2778,
      lubabLesson: 241,
      excerptAr: "«[الْكِتَابُ السَّادِسَ عَشَرَ الْقَضَاءُ]: أوصاف القاضي وآدابه، ومجلس المحاكمة، وشروط الحكم الشرعي، وحكم الغائب، والتحكيم بين الخصوم».",
      noteRu: "Книга 16 (ст. 1784–1851): Судопроизводство (Аль-Када') — качества и этика судьи, порядок судебного заседания, вынесение решения, заочное рассмотрение и третейский суд (тахким)."
    }
  ];

  MAJALLAH_BOOKS_INDEX.forEach((book, idx) => {
    const nextBook = MAJALLAH_BOOKS_INDEX[idx + 1];
    book.turathPageStart = book.turathPage;
    book.turathPageEnd = nextBook ? Math.max(book.turathPage, nextBook.turathPage - 1) : MAJALLAH_MAX_PAGE;
  });

  window.MAJALLAH_BOOKS_INDEX = MAJALLAH_BOOKS_INDEX;

  // Complete chapter & section (الأبواب والفصول والمواد 1–1851) outline extracted from
  // https://www.adaleh.info/sys/Magazine.aspx («مجلة الأحكام العدلية لسنة 1876 — منشورات مركز عدالة للمعلومات القانونية»)
  const ADALEH_MAJALLAH_OUTLINE = [
    {
      bookId: "muqaddimah_2",
      headingAr: "المقدمة (المواد 1 – 100)",
      articlesRange: "المواد 1–100",
      turathPage: 1,
      lubabLesson: 75,
      isQawaid: true,
      chapters: [
        "المقالة الأولى: في تعريف علم الفقه وتقسيمه (المادة 1)",
        "المقالة الثانية: في بيان القواعد الفقهية — تسع وتسعون قاعدة فقهية كلية (المواد 2–100)"
      ]
    },
    {
      bookId: "book_1",
      headingAr: "الكتاب الأول: في البيوع — مقدمة وسبعة أبواب (المواد 101 – 403)",
      articlesRange: "المواد 101–403",
      turathPage: 85,
      lubabLesson: 75,
      lubabRangeLabel: "الدروس 75–96",
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالبيوع (المواد 101–166)",
        "الباب الأول: في بيان المسائل المتعلقة بعقد البيع — 5 فصول: ركن البيع (167–176) • موافقة القبول للإيجاب (177–180) • مجلس البيع (181–185) • البيع بالشرط (186–189) • إقالة البيع (190–196)",
        "الباب الثاني: في بيان المسائل المتعلقة بالمبيع — 4 فصول: شروط المبيع وأوصافه (197–204) • ما يجوز بيعه وما لا يجوز (205–216) • كيفية بيع المبيع (217–229) • ما يدخل في البيع تبعاً (230–236)",
        "الباب الثالث: في بيان المسائل المتعلقة بالثمن — فصلان: أوصاف الثمن وأحواله (237–244) • البيع بالنسيئة والتأجيل (245–251)",
        "الباب الرابع: في التصرف في الثمن والمثمن بعد العقد — فصلان: التصرف قبل القبض (252–253) • التزييد والتنزيل بعد العقد (254–261)",
        "الباب الخامس: في التسليم والتسلم — 6 فصول: حقيقة التسليم وكيفيته (262–277) • حبس المبيع (278–284) • مكان التسليم (285–287) • مؤونة التسليم (288–292) • هلاك المبيع (293–297) • سوم الشراء وسوم النظر (298–299)",
        "الباب السادس: في بيان الخيارات — 7 فصول: خيار الشرط (300–309) • خيار الوصف (310–312) • خيار النقد (313–315) • خيار التعيين (316–319) • خيار الرؤية (320–335) • خيار العيب (336–355) • الغبن والتغرير (356–360)",
        "الباب السابع: في أنواع البيع وأحكامه — 6 فصول: أنواع البيع (361–368) • أحكامها (369–379) • السلم (380–387) • الاستصناع (388–392) • بيع المريض (393–395) • بيع الوفاء (396–403)"
      ]
    },
    {
      bookId: "book_2",
      headingAr: "الكتاب الثاني: في الإجارات — مقدمة وثمانية أبواب (المواد 404 – 611)",
      articlesRange: "المواد 404–611",
      turathPage: 403,
      lubabLesson: 108,
      lubabRangeLabel: "الدروس 108–113 (وربط الفهرس د 97)",
      chapters: [
        "المقدمة: في الاصطلاحات الفقهية المتعلقة بالإجارة (المواد 404–419)",
        "الباب الأول: في بيان الضوابط العمومية (المواد 420–432)",
        "الباب الثاني: في عقد الإجارة — 4 فصول: ركن الإجارة (433–443) • شروط الانعقاد والنفاذ (444–447) • شروط الصحة (448–457) • الفساد والبطلان (458–462)",
        "الباب الثالث: في المسائل المتعلقة بالأجرة — 3 فصول: بدل الإجارة (463–465) • سبب لزوم الأجرة واستحقاقها (466–481) • حبس المستأجر فيه بالأجرة (482–483)",
        "الباب الرابع: في مدة الإجارة (المواد 484–496)",
        "الباب الخامس: في الخيارات — 3 فصول: خيار الشرط (497–506) • خيار الرؤية (507–512) • خيار العيب (513–521)",
        "الباب السادس: في أنواع المأجور وأحكامه — 4 فصول: إجارة العقار (522–533) • إجارة العروض (534–537) • إجارة الدواب (538–561) • إجارة الآدمي (562–581)",
        "الباب السابع: في وظيفة الآجر والمستأجر بعد العقد — 3 فصول: تسليم المأجور (582–585) • تصرف العاقدين (586–590) • رد المأجور وإعادته (591–595)",
        "الباب الثامن: في بيان الضمانات — 3 فصول: ضمان المنفعة (596–599) • ضمان المستأجر (600–606) • ضمان الأجير (607–611)"
      ]
    },
    {
      bookId: "book_3",
      headingAr: "الكتاب الثالث: في الكفالة — مقدمة وثلاثة أبواب (المواد 612 – 672)",
      articlesRange: "المواد 612–672",
      turathPage: 674,
      lubabLesson: 132,
      chapters: [
        "المقدمة: في اصطلاحات فقهية تتعلق بالكفالة (المواد 612–620)",
        "الباب الأول: في عقد الكفالة — فصلان: ركن الكفالة (621–627) • شرائط الكفالة (628–633)",
        "الباب الثاني: في أحكام الكفالة — 3 فصول: المنجزة والمعلقة والمضافة (634–641) • الكفالة بالنفس (642) • الكفالة بالمال (643–658)",
        "الباب الثالث: في البراءة من الكفالة — 3 فصول: ضوابط عمومية (659–662) • البراءة من الكفالة بالنفس (663–666) • البراءة من الكفالة بالمال (667–672)"
      ]
    },
    {
      bookId: "book_4",
      headingAr: "الكتاب الرابع: في الحوالة — مقدمة وبابان (المواد 673 – 700)",
      articlesRange: "المواد 673–700",
      turathPage: 799,
      lubabLesson: 136,
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالحوالة (المواد 673–679)",
        "الباب الأول: في عقد الحوالة — فصلان: ركن الحوالة (680–683) • شروط الحوالة (684–689)",
        "الباب الثاني: في بيان أحكام الحوالة (المواد 690–700)"
      ]
    },
    {
      bookId: "book_5",
      headingAr: "الكتاب الخامس: في الرهن — مقدمة وأربعة أبواب (المواد 701 – 761)",
      articlesRange: "المواد 701–761",
      turathPage: 851,
      lubabLesson: 98,
      lubabRangeLabel: "الدروس 97–100 (وربط الفهرس د 104)",
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالرهن (المواد 701–705)",
        "الباب الأول: في عقد الرهن — 3 فصول: ركن الرهن (706–707) • شروط انعقاده (708–710) • زوائد الرهن المتصلة وتبديله وزيادته (711–715)",
        "الباب الثاني: في مسائل تتعلق بالراهن والمرتهن (المواد 716–721)",
        "الباب الثالث: في المسائل المتعلقة بالمرهون — فصلان: مؤنة المرهون ومصاريفه (722–725) • الرهن المستعار (726–728)",
        "الباب الرابع: في أحكام الرهن — 4 فصول: أحكام عمومية (729–742) • تصرف الراهن والمرتهن (743–751) • الرهن في يد العدل (752–755) • بيع الرهن (756–761)"
      ]
    },
    {
      bookId: "book_6",
      headingAr: "الكتاب السادس: في الأمانات — مقدمة وثلاثة أبواب (المواد 762 – 832)",
      articlesRange: "المواد 762–832",
      turathPage: 1004,
      lubabLesson: 140,
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالأمانات (المواد 762–767)",
        "الباب الأول: في أحكام عمومية تتعلق بالأمانات (المواد 768–772)",
        "الباب الثاني: في الوديعة — فصلان: عقد الإيداع وشروطه (773–776) • أحكام الوديعة وضمانها (777–803)",
        "الباب الثالث: في العارية — فصلان: عقد الإعارة وشروطها (804–811) • أحكام العارية وضماناتها (812–832)"
      ]
    },
    {
      bookId: "book_7",
      headingAr: "الكتاب السابع: في الهبة — مقدمة وثلاثة أبواب (المواد 833 – 880)",
      articlesRange: "المواد 833–880",
      turathPage: 1164,
      lubabLesson: 141,
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالهبة (المواد 833–836)",
        "الباب الأول: في المسائل المتعلقة بعقد الهبة وركنها وقبضها (المواد 837–855)",
        "الباب الثاني: في بيان شرائط الهبة (المواد 856–860)",
        "الباب الثالث: في أحكام الهبة — فصلان: الرجوع عن الهبة (861–876) • هبة المريض (877–880)"
      ]
    },
    {
      bookId: "book_8",
      headingAr: "الكتاب الثامن: في الغصب والإتلاف — مقدمة وبابان (المواد 881 – 940)",
      articlesRange: "المواد 881–940",
      turathPage: 1267,
      lubabLesson: 145,
      chapters: [
        "المقدمة: في بيان الاصطلاحات الفقهية المتعلقة بالغصب والإتلاف (المواد 881–889)",
        "الباب الأول: في الغصب — 3 فصول: أحكام الغصب (890–904) • غصب العقار (905–909) • غاصب الغاصب (910–911)",
        "الباب الثاني: في الإتلاف — فصول: مباشرة الإتلاف (912–921) • الإتلاف تسبباً والطريق العام (922–928) • جناية الحيوان (929–940 • أُرخ في 23 ربيع الآخر 1289هـ / 29 يونيو 1872م)"
      ]
    },
    {
      bookId: "book_9",
      headingAr: "الكتاب التاسع: في الحجر والإكراه والشفعة — مقدمة وثلاثة أبواب (المواد 941 – 1044)",
      articlesRange: "المواد 941–1044",
      turathPage: 1416,
      lubabLesson: 115,
      lubabRangeLabel: "الحجر: د 101–103 • الشفعة: د 114–117",
      chapters: [
        "المقدمة: في الاصطلاحات الفقهية المتعلقة بالحجر والإكراه والشفعة (المواد 941–956)",
        "الباب الأول: في الحجر — 4 فصول: صنوف المحجورين (957–965) • الصغير والمجنون والمعتوه (966–989) • السفيه المحجور (990–997) • المديون المحجور (998–1002)",
        "الباب الثاني: في المسائل المتعلقة بالإكراه (المواد 1003–1007)",
        "الباب الثالث: في الشفعة — 4 فصول: مراتب الشفعة (1008–1016) • شرائط الشفعة (1017–1027) • طلب الشفعة (1028–1035) • حكم الشفعة (1036–1044)"
      ]
    },
    {
      bookId: "book_10",
      headingAr: "الكتاب العاشر: في أنواع الشركات — مقدمة وثمانية أبواب (المواد 1045 – 1448)",
      articlesRange: "المواد 1045–1448",
      turathPage: 1592,
      lubabLesson: 118,
      chapters: [
        "المقدمة: في بيان اصطلاحات فقهية متعلقة بأنواع الشركات (المواد 1045–1059)",
        "الباب الأول: في شركة الملك — 3 فصول: تعريفها وتقسيمها (1060–1068) • التصرف في الأعيان المشتركة (1069–1090) • الديون المشتركة ولاحقة (1091–1113)",
        "الباب الثاني: في القسمة — 9 فصول: تعريفها وشرائطها وقسمة الجمع والتفريق وكيفيتها والخيارات والفسخ وأحكامها والمهايأة (1114–1191)",
        "الباب الثالث: في الحيطان والجيران — 4 فصول: قواعد الأملاك (1192–1197) • المعاملات الجوارية (1198–1212) • الطريق (1213–1223) • حق المرور والمجرى والمسيل (1224–1233)",
        "الباب الرابع: في شركة الإباحة — فصول: الأشياء المباحة واستملاكها والشرب والشفة وإحياء الموات وحريم الآبار وأحكام الصيد (1234–1307)",
        "الباب الخامس: في النفقات المشتركة — فصلان: تعميرات الأموال المشتركة (1308–1320) • كري النهر والمجاري (1321–1328)",
        "الباب السادس: في شركة العقد — 6 فصول: تعريفها وشرائطها وضوابطها وشركة المفاوضة وشركة العنان: أموال وأعمال ووجوه (1329–1403)",
        "الباب السابع: في المضاربة — 3 فصول: تعريفها وشروطها وأحكامها (1404–1430)",
        "الباب الثامن: في المزارعة والمساقاة — فصلان: المزارعة (1431–1440) • المساقاة (1441–1448)"
      ]
    },
    {
      bookId: "book_11",
      headingAr: "الكتاب الحادي عشر: في الوكالة — مقدمة وثلاثة أبواب (المواد 1449 – 1530)",
      articlesRange: "المواد 1449–1530",
      turathPage: 2070,
      lubabLesson: 129,
      chapters: [
        "المقدمة: في الاصطلاحات الفقهية المتعلقة بالوكالة (المواد 1449–1450)",
        "الباب الأول: في ركن الوكالة وتقسيمها (المواد 1451–1456) • الباب الثاني: في شروط الوكالة (المواد 1457–1459)",
        "الباب الثالث: في أحكام الوكالة — 6 فصول: أحكام عمومية (1460–1467) • الوكالة بالشراء (1468–1493) • الوكالة بالبيع (1494–1505) • المأمور (1506–1515) • الوكالة بالخصومة (1516–1520) • عزل الوكيل (1521–1530)"
      ]
    },
    {
      bookId: "book_12",
      headingAr: "الكتاب الثاني عشر: في الصلح والإبراء — مقدمة وأربعة أبواب (المواد 1531 – 1571)",
      articlesRange: "المواد 1531–1571",
      turathPage: 2231,
      lubabLesson: 138,
      chapters: [
        "المقدمة: في الاصطلاحات المتعلقة بالصلح والإبراء (المواد 1531–1538)",
        "الباب الأول: في من يعقد الصلح والإبراء (1539–1544) • الباب الثاني: في المصالح عليه والمصالح عنه (1545–1547)",
        "الباب الثالث: في المصالح عنه — فصلان: الأعيان (1548–1551) والدين والطلب (1552–1555)",
        "الباب الرابع: في أحكام الصلح والإبراء (المواد 1556–1571)"
      ]
    },
    {
      bookId: "book_13",
      headingAr: "الكتاب الثالث عشر: في الإقرار — أربعة أبواب (المواد 1572 – 1612)",
      articlesRange: "المواد 1572–1612",
      turathPage: 2306,
      lubabLesson: 104,
      lubabRangeLabel: "الدروس 104–107 (وربط الفهرس د 230)",
      chapters: [
        "الباب الأول: في بعض الاصطلاحات الفقهية المتعلقة بالإقرار (المواد 1572–1578)",
        "الباب الثاني: في بيان وجوه صحة الإقرار (المواد 1579–1586)",
        "الباب الثالث: في أحكام الإقرار — 3 فصول: أحكام عمومية (1587–1590) • نفي الملك والاسم المستعار (1591–1594) • إقرار المريض (1595–1605)",
        "الباب الرابع: في بيان الإقرار بالكتابة (المواد 1606–1612)"
      ]
    },
    {
      bookId: "book_14",
      headingAr: "الكتاب الرابع عشر: في الدعوى — مقدمة وبابان (المواد 1613 – 1675)",
      articlesRange: "المواد 1613–1675",
      turathPage: 2390,
      lubabLesson: 229,
      chapters: [
        "المقدمة: في الاصطلاحات المتعلقة بالدعوى (المواد 1613–1615)",
        "الباب الأول: في شروط الدعوى وأحكامها ودفعها — 4 فصول: شروط الصحة (1616–1630) • دفع الدعوى (1631–1633) • من كان خصماً (1634–1646) • التناقض (1647–1659)",
        "الباب الثاني: في حق مرور الزمان (المواد 1660–1675 • أُرخ في 9 جمادى الآخرة 1293هـ / 1 يوليو 1876م)"
      ]
    },
    {
      bookId: "book_15",
      headingAr: "الكتاب الخامس عشر: في البينات والتحليف — مقدمة وأربعة أبواب (المواد 1676 – 1783)",
      articlesRange: "المواد 1676–1783",
      turathPage: 2540,
      lubabLesson: 235,
      chapters: [
        "المقدمة: في الاصطلاحات المتعلقة بالبينات والتحليف (المواد 1676–1683)",
        "الباب الأول: في الشهادة — 8 فصول: تعريفها ونصابها وأداؤها وشروطها وموافقتها للدعوى واختلاف الشهود وتزكيتهم ورجوعهم والتواتر (1684–1735)",
        "الباب الثاني: في الحجج الخطية والقرينة القاطعة (1736–1741) • الباب الثالث: في التحليف (1742–1753)",
        "الباب الرابع: في ترجيح البينات والتحالف — 4 فصول: التنازع بالأيدي وترجيح البينات والقول لمن والتحالف (1754–1783)"
      ]
    },
    {
      bookId: "book_16",
      headingAr: "الكتاب السادس عشر: في القضاء — مقدمة وأربعة أبواب (المواد 1784 – 1851)",
      articlesRange: "المواد 1784–1851",
      turathPage: 2778,
      lubabLesson: 241,
      chapters: [
        "المقدمة: في الاصطلاحات المتعلقة بالقضاء (المواد 1784–1791)",
        "الباب الأول: في الحكام — 4 فصول: أوصاف الحاكم (1792–1794) • آداب الحاكم (1795–1799) • وظائف الحاكم (1800–1813) • صورة المحاكمة (1814–1828)",
        "الباب الثاني: في الحكم وشروطه والحكم الغيابي (1829–1836) • الباب الثالث: في رؤية الدعوى بعد الحكم (1837–1840)",
        "الباب الرابع: في التحكيم (1841–1851 • خُتم بالإرادة السنية في 26 شعبان المعظم 1293هـ = 15 سبتمبر 1876م)"
      ]
    }
  ];
  window.ADALEH_MAJALLAH_OUTLINE = ADALEH_MAJALLAH_OUTLINE;

  function clampMajallahPage(rawVal, fallbackPage) {
    const parsed = parseInt(String(rawVal ?? "").trim(), 10);
    if (Number.isNaN(parsed)) {
      const fb = parseInt(String(fallbackPage ?? MAJALLAH_MIN_PAGE), 10);
      return Number.isNaN(fb) ? MAJALLAH_MIN_PAGE : Math.min(MAJALLAH_MAX_PAGE, Math.max(MAJALLAH_MIN_PAGE, fb));
    }
    return Math.min(MAJALLAH_MAX_PAGE, Math.max(MAJALLAH_MIN_PAGE, parsed));
  }

  function getMajallahBookByTurathPage(pageNum) {
    const p = clampMajallahPage(pageNum, MAJALLAH_MIN_PAGE);
    return MAJALLAH_BOOKS_INDEX.find(b => p >= b.turathPageStart && p <= b.turathPageEnd) || MAJALLAH_BOOKS_INDEX[0];
  }

  function getMajallahShamelaLinkInfo(pageNum) {
    const p = clampMajallahPage(pageNum, MAJALLAH_MIN_PAGE);
    if (p >= MAJALLAH_SHAMELA_VERIFIED_RANGE.min && p <= MAJALLAH_SHAMELA_VERIFIED_RANGE.max) {
      return {
        href: `${MAJALLAH_SHAMELA_BASE}${p}`,
        label: `📚 فتح الصفحة في المكتبة الشاملة (ص ${p}) ↗`,
        shortLabel: `📚 الشاملة (ص ${p}) ↗`,
        hasExactPage: true
      };
    }
    return {
      href: MAJALLAH_SHAMELA_BOOK_URL,
      label: "📚 فتح الكتاب في المكتبة الشاملة ↗",
      shortLabel: "📚 فتح الكتاب ↗",
      hasExactPage: false
    };
  }

  window.getMajallahBookForLubabLesson = function (lessonNum) {
    const n = parseInt(lessonNum, 10);
    if (!n) return null;
    const exactMatch = MAJALLAH_BOOKS_INDEX.find(b => !b.isQawaidSection && b.lubabLesson === n);
    if (exactMatch) return exactMatch;
    const explicitRangeMatch = MAJALLAH_BOOKS_INDEX.find(
      b => Array.isArray(b.lubabLessonRange) && n >= b.lubabLessonRange[0] && n <= b.lubabLessonRange[1]
    );
    if (explicitRangeMatch) return explicitRangeMatch;
    if (n >= 98 && n <= 100) return MAJALLAH_BOOKS_INDEX.find(b => b.id === "book_5") || null;
    if (n >= 101 && n <= 103) return MAJALLAH_BOOKS_INDEX.find(b => b.id === "book_9") || null;
    if (n >= 105 && n <= 107) return MAJALLAH_BOOKS_INDEX.find(b => b.id === "book_13") || null;
    if (n >= 108 && n <= 113) return MAJALLAH_BOOKS_INDEX.find(b => b.id === "book_2") || null;
    if (n >= 114 && n <= 117) return MAJALLAH_BOOKS_INDEX.find(b => b.id === "book_9") || null;
    return null;
  };

  let currentMajallahPage = 1;
  let currentMajallahTab = "index"; // "index" | "turath"
  let currentMajallahSearch = "";
  let highlightedMajallahBookId = "";

  function activateFiqhCatalogSection() {
    activeSection = "fiqh";
    try {
      localStorage.setItem(LAST_SECTION_KEY, "fiqh");
    } catch (err) {}
    syncFacultyAriaExpanded();
    applyCatalogExtraFilters();
  }

  window.navigateFromMajallahToQawaid = function () {
    window.closeMajallahModal();
    activateFiqhCatalogSection();
    if (typeof window.openQawaidFullReader === "function") {
      window.openQawaidFullReader();
    }
  };

  window.navigateFromMajallahToLubab = function (lessonNum, bookId) {
    const targetLesson = Math.max(1, parseInt(lessonNum, 10) || 1);
    window.closeMajallahModal();
    activateFiqhCatalogSection();

    const activeCourseId = (typeof getActiveCourse === "function" && getActiveCourse()) ? getActiveCourse().id : "";
    if (activeCourseId !== "fiqh" && typeof window.switchCourse === "function") {
      window.switchCourse("fiqh", false);
    }

    if (typeof window.selectAndPlayLesson === "function") {
      window.selectAndPlayLesson(targetLesson, false, true);
    }

    if (typeof window.switchUnifiedLessonTab === "function") {
      window.switchUnifiedLessonTab("matn");
    }

    setTimeout(() => {
      if (targetLesson === 75) {
        const buyuDetails = document.getElementById("lubabBuyuOverviewDetails");
        if (buyuDetails) buyuDetails.open = true;
      } else {
        const bridgeDetails = document.getElementById("lubabStructuredLessonDetails")
          || document.getElementById("lubabLesson76Details")
          || document.getElementById("lubabMajallahLessonDetails");
        if (bridgeDetails) bridgeDetails.open = true;
      }
      const mount = document.getElementById("lubabBuyuOverviewMount");
      const targetEl = (mount && !mount.classList.contains("hidden"))
        ? mount
        : document.getElementById("videoTheater");
      if (targetEl && typeof targetEl.scrollIntoView === "function") {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 120);
  };

  function renderMajallahModalInnerHtml() {
    const safePage = clampMajallahPage(currentMajallahPage, MAJALLAH_MIN_PAGE);
    currentMajallahPage = safePage;
    const activeBook = getMajallahBookByTurathPage(safePage);
    const shamelaInfo = getMajallahShamelaLinkInfo(safePage);
    const isAtMin = safePage <= MAJALLAH_MIN_PAGE;
    const isAtMax = safePage >= MAJALLAH_MAX_PAGE;

    const q = (currentMajallahSearch || "").trim().toLowerCase();
    const filteredBooks = MAJALLAH_BOOKS_INDEX.filter(b => {
      if (!q) return true;
      return `${b.num} ${b.shortTitleAr || ""} ${b.titleAr} ${b.articles} ${b.excerptAr} ${b.noteRu}`.toLowerCase().includes(q);
    });

    const bookSelectOptions = MAJALLAH_BOOKS_INDEX.map(b => `
      <option value="${escHtml(b.id)}" ${activeBook.id === b.id ? "selected" : ""}>
        ${escHtml(b.num)} — ${escHtml(b.shortTitleAr)} (ص ${b.turathPageStart}–${b.turathPageEnd})
      </option>
    `).join("");

    const quickPagePills = MAJALLAH_BOOKS_INDEX.map(b => `
      <button type="button" class="buyu-lesson-jump-btn ${activeBook.id === b.id ? "is-current" : ""}" onclick="window.selectMajallahReaderBook('${escHtml(b.id)}')">
        ${escHtml(b.num)} (ص ${b.turathPageStart})
      </button>
    `).join("");

    return `
      <div class="majallah-modal-inner" dir="rtl">
        <!-- ATTRIBUTION & TOOLBAR -->
        <div class="umrah-canva-toolbar" style="margin-bottom:14px;">
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <span class="buyu-badge-source" style="background:#064e3b; color:#fef08a; padding:4px 12px; border-radius:999px; font-size:0.8rem; font-weight:700;">
              ⚖️ مجلة الأحكام العدلية لسنة ١٨٧٦ (١٨٥١ مادة) • مركز عدالة ودرر الحكام
            </span>
            <button type="button" class="btn ${currentMajallahTab === "index" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setMajallahModalTab('index')">
              📖 فهرس الكتب الـ ١٦ والشرح
            </button>
            <button type="button" id="majallahAdalehTabBtn" class="btn ${currentMajallahTab === "adaleh" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setMajallahModalTab('adaleh')">
              🏛️ المتن الكامل والأبواب والفصول (مركز عدالة ١٨٧٦)
            </button>
            <button type="button" class="btn ${currentMajallahTab === "turath" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setMajallahModalTab('turath')">
              🌐 القراءة في منصة تراث (ص ${safePage})
            </button>
            <button type="button" class="btn btn-outline btn-xs" onclick="window.navigateFromMajallahToQawaid()">
              📐 قارئ القواعد الفقهية الـ ٩٩
            </button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <a href="${MAJALLAH_ADALEH_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
              ↗ مركز عدالة (المواد ١–١٨٥١)
            </a>
            <a href="${MAJALLAH_TURATH_BASE}${safePage}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs" style="text-decoration:none;">
              ↗ تراث (ص ${safePage})
            </a>
            <a href="${escHtml(shamelaInfo.href)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs" style="text-decoration:none;">
              ${escHtml(shamelaInfo.shortLabel)}
            </a>
          </div>
        </div>

        ${currentMajallahTab === "turath" ? `
          <div class="majallah-turath-reader-box">
            <div class="majallah-reader-controls-card">
              <div class="majallah-reader-controls-row">
                <div class="majallah-book-select-wrap">
                  <label for="majallahBookSelect" class="majallah-control-label">📚 اختر الكتاب أو الباب:</label>
                  <select id="majallahBookSelect" class="majallah-book-select" aria-label="اختر كتاباً من مجلة الأحكام العدلية" onchange="window.selectMajallahReaderBook(this.value)">
                    ${bookSelectOptions}
                  </select>
                </div>
                <div class="majallah-page-nav-group">
                  <button type="button" id="majallahPrevPageBtn" class="btn btn-outline btn-sm" ${isAtMin ? "disabled" : ""} onclick="window.stepMajallahTurathPage(-1)">➡ ص السابقة</button>
                  <label for="majallahPageInput" class="majallah-page-input-label">
                    <span class="muted-sm">ص</span>
                    <input
                      type="number"
                      id="majallahPageInput"
                      class="majallah-page-input"
                      min="${MAJALLAH_MIN_PAGE}"
                      max="${MAJALLAH_MAX_PAGE}"
                      step="1"
                      inputmode="numeric"
                      value="${safePage}"
                      aria-label="رقم الصفحة في منصة تراث"
                      onchange="window.setMajallahTurathPage(this.value)"
                      onkeydown="window.handleMajallahPageKeydown(event, this)"
                    />
                    <span class="majallah-page-total muted-sm">من ${MAJALLAH_MAX_PAGE}</span>
                  </label>
                  <button type="button" id="majallahNextPageBtn" class="btn btn-primary btn-sm" ${isAtMax ? "disabled" : ""} onclick="window.stepMajallahTurathPage(1)">ص التالية ⬅</button>
                </div>
              </div>
              <div class="majallah-quick-pills-wrap">
                <strong class="majallah-quick-pills-title">انتقال سريع لأبواب المجلة (كتاب 21692):</strong>
                <div class="majallah-quick-pills">${quickPagePills}</div>
              </div>
            </div>

            <div class="majallah-reader-notice" role="note">
              <p class="majallah-reader-notice-ar">ℹ️ منصة «تراث» لا تسمح بعرض صفحاتها داخل نافذة مضمَّنة، لذلك تُفتح الصفحة في تبويب خارجي.</p>
              <p class="majallah-reader-notice-ru" dir="ltr">Turath запрещает показ своих страниц во встроенном окне, поэтому страница открывается в новой вкладке.</p>
            </div>

            <article class="majallah-reader-launch-card">
              <div class="majallah-reader-launch-meta">
                <span class="tag gold-tag">${escHtml(activeBook.num)} • ${escHtml(activeBook.articles)}</span>
                <span class="tag">صفحة تراث: ${safePage} (نطاق الباب: ص ${activeBook.turathPageStart}–${activeBook.turathPageEnd})</span>
                <span class="muted-sm">${escHtml(activeBook.volPage)}</span>
              </div>
              <h3 class="majallah-reader-launch-title">${escHtml(activeBook.titleAr)}</h3>
              <blockquote class="majallah-reader-launch-quote">${escHtml(activeBook.excerptAr)}</blockquote>
              <p class="majallah-reader-launch-ru" dir="ltr">${escHtml(activeBook.noteRu)}</p>
              <div class="majallah-reader-launch-actions">
                <a
                  id="majallahOpenTurathLink"
                  href="${MAJALLAH_TURATH_BASE}${safePage}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-gold majallah-launch-primary-btn"
                >↗ فتح الصفحة في منصة تراث</a>
                <a
                  id="majallahOpenShamelaLink"
                  href="${escHtml(shamelaInfo.href)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-outline majallah-launch-secondary-btn"
                >${escHtml(shamelaInfo.label)}</a>
                <a
                  href="${MAJALLAH_ADALEH_URL}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-outline majallah-launch-secondary-btn"
                >🏛️ النص الكامل في مركز عدالة (١٨٧٦) ↗</a>
                ${activeBook.isQawaidSection ? `
                  <button type="button" class="btn btn-primary majallah-launch-secondary-btn" onclick="window.navigateFromMajallahToQawaid()">
                    📐 فتح القواعد الـ ٩٩ في الموقع
                  </button>
                ` : `
                  <button type="button" class="btn btn-primary majallah-launch-secondary-btn" onclick="window.navigateFromMajallahToLubab(${activeBook.lubabLesson}, '${escHtml(activeBook.id)}')">
                    ▶ الدرس ${activeBook.lubabLesson} من اللباب
                  </button>
                `}
              </div>
            </article>
          </div>
        ` : currentMajallahTab === "adaleh" ? `
          <div class="majallah-adaleh-view" id="majallahAdalehContainer">
            <div class="buyu-layer-pedagogical" style="margin-bottom:12px;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:6px;">
                <span class="buyu-layer-label" style="margin:0;">🏛️ المصدر القانوني الموثّق: مجلة الأحكام العدلية لسنة ١٨٧٦م / ١٢٩٣هـ — منشورات مركز عدالة للمعلومات القانونية</span>
                <a href="${MAJALLAH_ADALEH_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
                  ↗ فتح صفحة المجلة الكاملة في مركز عدالة (adaleh.info)
                </a>
              </div>
              <p class="buyu-prose-text" style="margin-bottom:6px;">
                تضمّ نشرة <strong>مركز عدالة للمعلومات القانونية</strong> النصَّ القانوني الكامل لـ<strong>«مجلة الأحكام العدلية لسنة 1876»</strong> من <strong>المادة (1)</strong> إلى <strong>المادة (1851)</strong> (تاريخ الإرادة السنية: ٢٦ شعبان المعظم سنة ١٢٩٣ هـ = ١٥ سبتمبر/أيلول ١٨٧٦ م)، مرتّباً على المقدمة (مقالتان) والكتب الستة عشر بأبوابها وفصولها وأرقام موادها التفصيلية.
              </p>
              <blockquote style="margin:6px 0; padding:8px 12px; background:var(--surface); border-right:3px solid var(--gold, #d4af37); border-radius:8px; font-family:'Amiri',serif; font-size:1.04rem; line-height:1.85;">
                «(المادة 1 — المقالة الأولى في تعريف علم الفقه وتقسيمه): الفقه علم بالمسائل الشرعية العملية، والمسائل الفقهية إما أن تتعلق بأمر الآخرة وهي العبادات؛ وإما أن تتعلق بأمر الدنيا وهي تنقسم إلى مناكحات ومعاملات وعقوبات... فلذا جُمع تسعٌ وتسعون قاعدةً فقهيةً، وحُررت مقالةً ثانيةً في المقدمة» • «(المادة 101): الإيجاب أول كلام يصدر من أحد العاقدين لأجل إنشاء التصرف وبه يوجب ويثبت التصرف» • «(المادة 1851): إذا فصل أحد الدعوى الواقعة بين شخصين ولم يكن محكماً فيكون حكمه نافذاً إذا رضي الطرفان وأجازا حكمه».
              </blockquote>
            </div>

            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:12px;">
              <input
                type="search"
                id="majallahBooksSearchInput"
                value="${escHtml(currentMajallahSearch)}"
                placeholder="🔍 ابحث في أبواب وفصول ومواد نشرة مركز عدالة (مثلاً: الاستصناع، خيار النقد، الأجير، الشفعة، مرور الزمان، 1008)..."
                oninput="window.setMajallahSearchQuery(this.value)"
                style="flex:1 1 280px; padding:9px 14px; border:1px solid var(--border); border-radius:10px; background:var(--bg); color:var(--text);"
              />
              <a href="${MAJALLAH_ADALEH_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="text-decoration:none;">
                🏛️ قراءة المواد ١–١٨٥١ في موقع عدالة ↗
              </a>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(340px, 1fr)); gap:12px;">
              ${ADALEH_MAJALLAH_OUTLINE.filter(item => {
                if (!q) return true;
                return `${item.headingAr} ${item.articlesRange} ${(item.chapters || []).join(" ")}`.toLowerCase().includes(q);
              }).map(item => `
                <article class="buyu-mini-card" style="display:flex; flex-direction:column; justify-content:space-between; gap:10px; border:1px solid var(--border); border-right:4px solid var(--primary); border-radius:12px; padding:14px 16px; background:var(--bg);">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                      <span class="tag gold-tag">${escHtml(item.articlesRange)}</span>
                      <span class="muted-sm">${escHtml(item.lubabRangeLabel || `اللباب: د ${item.lubabLesson}`)}</span>
                    </div>
                    <h4 style="font-family:'Amiri',serif; font-size:1.18rem; color:var(--primary); margin:0 0 8px 0;">${escHtml(item.headingAr)}</h4>
                    <ul style="margin:0; padding:0 18px 0 0; font-size:0.86rem; line-height:1.7; color:var(--text);">
                      ${(item.chapters || []).map(ch => `<li style="margin-bottom:4px;">${escHtml(ch)}</li>`).join("")}
                    </ul>
                  </div>
                  <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; padding-top:8px; border-top:1px solid var(--border);">
                    <a href="${MAJALLAH_ADALEH_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
                      🏛️ متن عدالة ↗
                    </a>
                    <button type="button" class="btn btn-outline btn-xs" onclick="window.setMajallahTurathPage(${item.turathPage})">
                      📖 درر الحكام (ص ${item.turathPage})
                    </button>
                    ${item.isQawaid ? `
                      <button type="button" class="btn btn-primary btn-xs" onclick="window.navigateFromMajallahToQawaid()">
                        📐 القواعد الـ ٩٩
                      </button>
                    ` : `
                      <button type="button" class="btn btn-primary btn-xs" onclick="window.navigateFromMajallahToLubab(${item.lubabLesson}, '${escHtml(item.bookId)}')">
                        ▶ الدرس ${item.lubabLesson} من اللباب
                      </button>
                    `}
                  </div>
                </article>
              `).join("")}
            </div>
          </div>
        ` : `
          <div class="buyu-layer-pedagogical" style="margin-bottom:12px;">
            <span class="buyu-layer-label">📜 بطاقة توثيق الكتاب (منصة تراث والمكتبة الشاملة — رقم الكتاب: 21692)</span>
            <p class="buyu-prose-text" style="margin-bottom:4px;">
              <strong>الكتاب:</strong> «مجلة الأحكام العدلية» (١٨٥١ مادة فقهية على المذهب الحنفي) مع شرحها المعتمد <strong>«درر الحكام في شرح مجلة الأحكام»</strong> (Durar al-Hukkam fi Sharh Majallat al-Ahkam).
              <strong>المؤلف:</strong> العلامة علي حيدر أفندي خواجه أمين أفندي (ت ١٣٥٤ هـ) • <strong>تعريب:</strong> المحامي فهمي الحسيني (٤ مجلدات).
            </p>
            <p class="buyu-prose-text" dir="ltr" style="text-align:left; font-size:0.88rem; margin:0;">
              <strong>О книге:</strong> «Маджаллат аль-Ахкам аль-Адлийя» (1851 статья ханафитского гражданского и процессуального права: введение, 99 общих правил фикха и 16 книг) с фундаментальным 4-томным комментарием «Дурар аль-Хуккам» Али Хайдара Эфенди (ум. 1354 г. х.).
            </p>
          </div>

          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:12px;">
            <input
              type="search"
              id="majallahBooksSearchInput"
              value="${escHtml(currentMajallahSearch)}"
              placeholder="🔍 ابحث في كتب المجلة الـ ١٦ أو المواد أو القواعد (مثلاً: البيوع، الإجارة، الكفالة، المادة ١)..."
              oninput="window.setMajallahSearchQuery(this.value)"
              style="flex:1 1 280px; padding:9px 14px; border:1px solid var(--border); border-radius:10px; background:var(--bg); color:var(--text);"
            />
            <a href="${MAJALLAH_TURATH_BASE}1" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="text-decoration:none;">
              🌐 فتح الصفحة ١ في منصة تراث (app.turath.io/book/21692?page=1) ↗
            </a>
          </div>

          <div class="majallah-books-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:12px;">
            ${filteredBooks.map(b => `
              <article
                class="buyu-mini-card majallah-book-card ${highlightedMajallahBookId === b.id ? "is-highlighted" : ""}"
                data-majallah-book-id="${escHtml(b.id)}"
                style="display:flex; flex-direction:column; justify-content:space-between; gap:10px; border:1px solid var(--border); border-right:4px solid var(--gold, #d4af37); border-radius:12px; padding:14px 16px; background:var(--bg);"
              >
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                    <span class="tag gold-tag">${escHtml(b.num)} • ${escHtml(b.articles)}</span>
                    <span class="muted-sm">${escHtml(b.volPage)} (ص ${b.turathPage})</span>
                  </div>
                  <h4 style="font-family:'Amiri',serif; font-size:1.22rem; color:var(--primary); margin:0 0 8px 0;">${escHtml(b.titleAr)}</h4>
                  <blockquote style="margin:0 0 8px 0; padding:8px 10px; background:var(--surface); border-right:3px solid var(--primary); border-radius:8px; font-family:'Amiri',serif; font-size:1.03rem; line-height:1.8;">
                    ${escHtml(b.excerptAr)}
                  </blockquote>
                  <p dir="ltr" style="text-align:left; font-size:0.84rem; color:var(--text-muted); margin:0; line-height:1.5;">
                    ${escHtml(b.noteRu)}
                  </p>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; padding-top:8px; border-top:1px solid var(--border);">
                  <a href="${MAJALLAH_TURATH_BASE}${b.turathPage}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
                    🌐 تراث (ص ${b.turathPage}) ↗
                  </a>
                  <button type="button" class="btn btn-outline btn-xs" onclick="window.setMajallahTurathPage(${b.turathPage})">
                    📖 فتح محدد الصفحة
                  </button>
                  <a href="${escHtml(getMajallahShamelaLinkInfo(b.turathPage).href)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs" style="text-decoration:none;">
                    📚 الشاملة ↗
                  </a>
                  ${b.isQawaidSection ? `
                    <button type="button" class="btn btn-primary btn-xs majallah-goto-lesson-btn" onclick="window.navigateFromMajallahToQawaid()">
                      📐 فتح القواعد الـ ٩٩
                    </button>
                  ` : `
                    <button type="button" class="btn btn-primary btn-xs majallah-goto-lesson-btn" onclick="window.navigateFromMajallahToLubab(${b.lubabLesson}, '${escHtml(b.id)}')">
                      ▶ الدرس ${b.lubabLesson} من اللباب
                    </button>
                  `}
                </div>
              </article>
            `).join("")}
          </div>
        `}
      </div>
    `;
  }

  function openMajallahModal(initialPage, initialTab, highlightBookId) {
    if (initialPage !== undefined && initialPage !== null && String(initialPage).trim() !== "") {
      currentMajallahPage = clampMajallahPage(initialPage, currentMajallahPage);
    }
    if (highlightBookId) {
      highlightedMajallahBookId = String(highlightBookId);
      currentMajallahSearch = "";
      currentMajallahTab = (initialTab === "turath" || initialTab === "adaleh") ? initialTab : "index";
    } else {
      highlightedMajallahBookId = "";
      if (initialTab === "turath" || initialTab === "index" || initialTab === "adaleh") {
        currentMajallahTab = initialTab;
      }
    }
    let modal = document.getElementById("ilmMajallahModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmMajallahModal";
      modal.className = "modal-backdrop hidden";
      modal.setAttribute("dir", "rtl");
      modal.style.zIndex = "10006";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:1140px; width:96%; max-height:92vh; display:flex; flex-direction:column; overflow:hidden;">
          <div class="modal-header" style="border-bottom:1px solid var(--border); padding-bottom:12px;">
            <div>
              <span class="badge-pill" style="background:var(--gold-light); color:var(--gold); border:1px solid var(--gold);">⚖️ الفقه الحنفي المقنّن • منصة تراث والمكتبة الشاملة (كتاب 21692)</span>
              <h2 style="margin:6px 0 2px 0; font-family:'Amiri',serif; font-size:1.58rem; color:var(--primary);">مجلة الأحكام العدلية — وشرحها «درر الحكام في شرح مجلة الأحكام» لعلي حيدر</h2>
              <p class="muted-sm" style="margin:0;">المقدمة في تعريف الفقه والقواعد الكلية الـ ٩٩ (المواد ١–١٠٠) + الكتب الـ ١٦ للمعاملات والقضاء (المواد ١٠١–١٨٥١) مع الربط المباشر بمنصة تراث ودروس اللباب</p>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              <a href="https://app.turath.io/book/21692?page=1" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="text-decoration:none;">
                🌐 فتح الكتاب في تراث ↗
              </a>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.closeMajallahModal()">✕ إغلاق</button>
            </div>
          </div>
          <div id="ilmMajallahModalBody" style="flex:1 1 auto; overflow-y:auto; padding:14px 4px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) window.closeMajallahModal();
      });
    }
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) {
      body.innerHTML = renderMajallahModalInnerHtml();
    }
    modal.classList.remove("hidden");
    modal.style.display = "flex";
    if (highlightedMajallahBookId && currentMajallahTab === "index" && body) {
      requestAnimationFrame(() => {
        const cardEl = body.querySelector(`[data-majallah-book-id="${highlightedMajallahBookId}"]`);
        if (cardEl && typeof cardEl.scrollIntoView === "function") {
          cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
  }

  window.openMajallahModal = openMajallahModal;

  window.closeMajallahModal = function () {
    const modal = document.getElementById("ilmMajallahModal");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  };

  window.setMajallahModalTab = function (tab) {
    currentMajallahTab = (tab === "turath" || tab === "adaleh") ? tab : "index";
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) body.innerHTML = renderMajallahModalInnerHtml();
  };

  window.setMajallahTurathPage = function (pageNum) {
    currentMajallahPage = clampMajallahPage(pageNum, currentMajallahPage);
    currentMajallahTab = "turath";
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) body.innerHTML = renderMajallahModalInnerHtml();
  };

  window.stepMajallahTurathPage = function (delta) {
    const step = parseInt(delta, 10) || 0;
    currentMajallahPage = clampMajallahPage(currentMajallahPage + step, currentMajallahPage);
    currentMajallahTab = "turath";
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) body.innerHTML = renderMajallahModalInnerHtml();
  };

  window.selectMajallahReaderBook = function (bookId) {
    const book = MAJALLAH_BOOKS_INDEX.find(b => b.id === bookId) || MAJALLAH_BOOKS_INDEX[0];
    currentMajallahPage = clampMajallahPage(book.turathPageStart, MAJALLAH_MIN_PAGE);
    currentMajallahTab = "turath";
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) body.innerHTML = renderMajallahModalInnerHtml();
  };

  window.handleMajallahPageKeydown = function (event, inputEl) {
    if (event && event.key === "Enter") {
      event.preventDefault();
      window.setMajallahTurathPage(inputEl ? inputEl.value : currentMajallahPage);
      const nextInp = document.getElementById("majallahPageInput");
      if (nextInp) nextInp.focus();
    }
  };

  window.setMajallahSearchQuery = function (val) {
    currentMajallahSearch = String(val || "");
    const body = document.getElementById("ilmMajallahModalBody");
    if (body) {
      body.innerHTML = renderMajallahModalInnerHtml();
      const inp = document.getElementById("majallahBooksSearchInput");
      if (inp) {
        inp.focus();
        try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      }
    }
  };

  function createAdalehMajallahFiqhCard() {
    const meta = COURSE_PEDAGOGY_META.majallah_adaleh;
    const card = document.createElement("div");
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.id = "ilmAdalehMajallahFiqhCard";
    card.dataset.ilmLevel = meta.level;
    card.dataset.ilmFeatures = meta.features.join(",");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.innerHTML = `
      ${buildCourseCoverHtml("majallah_adaleh", "مجلة الأحكام العدلية لسنة ١٨٧٦", meta)}
      <div class="course-card-top">
        <span class="course-cat-badge">الفقه الحنفي • التقنين المدني</span>
        <span class="ilm-acad-badge verified">١٨٥١ مادة • ١٦ كتاباً</span>
      </div>
      <div class="course-card-title">مجلة الأحكام العدلية لسنة ١٨٧٦ (مركز عدالة)</div>
      <div class="course-instructor-line">منشورات مركز عدالة للمعلومات القانونية • المتن الكامل بالأبواب والفصول</div>
      ${buildPedagogyRowHtml(meta)}
      <div class="course-mini-bar"><div class="progress-fill" style="width:100%"></div></div>
      <div class="course-card-meta">
        <span>المقدمة (٩٩ قاعدة) • البيوع • الإجارات • الرهن • الحجر والشفعة • الشركات • القضاء</span>
      </div>
      <div class="ilm-card-cta-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span>فهرس الأبواب والفصول والمواد ←</span>
        <a href="${MAJALLAH_ADALEH_URL}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" style="color:var(--primary); font-weight:700; font-size:0.82rem; text-decoration:underline;">موقع عدالة (adaleh.info) ↗</a>
      </div>
    `;
    card.addEventListener("click", () => openMajallahModal(1, "adaleh"));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMajallahModal(1, "adaleh");
      }
    });
    return card;
  }

  function createMajallahCard() {
    const meta = COURSE_PEDAGOGY_META.majallah;
    const card = document.createElement("div");
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.id = "ilmMajallahDeptCard";
    card.dataset.ilmLevel = meta.level;
    card.dataset.ilmFeatures = meta.features.join(",");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.innerHTML = `
      ${buildCourseCoverHtml("majallah", "مجلة الأحكام العدلية", meta)}
      <div class="course-card-top">
        <span class="course-cat-badge">مجلة الأحكام العدلية</span>
        <span class="ilm-acad-badge verified">١٦ كتاباً • ١٨٥١ مادة</span>
      </div>
      <div class="course-card-title">مجلة الأحكام العدلية — درر الحكام شرح المجلة</div>
      <div class="course-instructor-line">العلامة علي حيدر (ت ١٣٥٤ هـ) • تعريب فهمي الحسيني (منصة تراث 21692)</div>
      ${buildPedagogyRowHtml(meta)}
      <div class="course-mini-bar"><div class="progress-fill" style="width:100%"></div></div>
      <div class="course-card-meta">
        <span>٩٩ قاعدة كلية • البيوع • الإجارات • الكفالة • الحوالة • الرهن • القضاء</span>
      </div>
      <div class="ilm-card-cta-footer" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span>استعراض المجلة والكتب الـ ١٦ ←</span>
        <a href="https://app.turath.io/book/21692?page=1" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" style="color:var(--primary); font-weight:700; font-size:0.82rem; text-decoration:underline;">منصة تراث (ص ١) ↗</a>
      </div>
    `;
    card.addEventListener("click", () => openMajallahModal(1, "index"));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMajallahModal(1, "index");
      }
    });
    return card;
  }

  function enhanceCourseCardsFriendlyProgress() {
    const bar = document.getElementById("courseSwitcherBar");
    if (!bar || isEnhancingCards) return;
    isEnhancingCards = true;
    try {
      const allCourses = typeof window.getAllCoursesMap === "function" ? Object.values(window.getAllCoursesMap()) : [];
      const byTitle = new Map();
      allCourses.forEach(c => byTitle.set(String(c.title || "").trim(), c));

      const cards = Array.from(bar.querySelectorAll(".course-card-btn"));
      cards.forEach(card => {
        card.classList.add("ilm-showcase-card");
        const titleEl = card.querySelector(".course-card-title");
        const cObj = titleEl ? byTitle.get(titleEl.textContent.trim()) : null;
        const courseId = (cObj && cObj.id) ? cObj.id : "";
        const meta = (courseId && COURSE_PEDAGOGY_META[courseId]) || {
          level: "intermediate",
          levelLabelAr: "منهجي",
          goalAr: "سلسلة دروس منهجية مضافة",
          features: ["pdf"]
        };

        if (courseId) {
          card.dataset.courseId = courseId;
        }
        card.dataset.ilmLevel = meta.level;
        card.dataset.ilmFeatures = meta.features.join(",");

        if (!card.querySelector(".ilm-course-cover")) {
          const wrap = document.createElement("div");
          wrap.innerHTML = buildCourseCoverHtml(courseId, titleEl ? titleEl.textContent.trim() : "", meta).trim();
          if (wrap.firstChild) {
            card.insertBefore(wrap.firstChild, card.firstChild);
          }
        }

        if (!card.querySelector(".ilm-course-pedagogy-row")) {
          const miniBar = card.querySelector(".course-mini-bar");
          const wrap = document.createElement("div");
          wrap.innerHTML = buildPedagogyRowHtml(meta).trim();
          if (miniBar && wrap.firstChild) {
            card.insertBefore(wrap.firstChild, miniBar);
          } else if (wrap.firstChild) {
            card.appendChild(wrap.firstChild);
          }
        }

        const catBadge = card.querySelector(".course-cat-badge");
        if (catBadge && !catBadge.dataset.ilmCleaned) {
          catBadge.dataset.ilmCleaned = "1";
          catBadge.textContent = catBadge.textContent.replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\s]+/u, "").trim();
        }

        const instLine = card.querySelector(".course-instructor-line");
        if (instLine && !instLine.dataset.ilmCleaned) {
          instLine.dataset.ilmCleaned = "1";
          instLine.textContent = instLine.textContent.replace(/^👤\s*/u, "").trim();
        }

        const pctBadge = card.querySelector(".course-pct-badge");
        const metaRow = card.querySelector(".course-card-meta");
        let isInProgress = false;
        if (pctBadge && !pctBadge.dataset.ilmFriendly) {
          const raw = pctBadge.textContent.trim();
          const m = raw.match(/^(\d+)\s*\/\s*(\d+)$/);
          if (m) {
            const done = Number(m[1]);
            const total = Number(m[2]);
            pctBadge.dataset.ilmFriendly = "1";
            if (done === 0) {
              pctBadge.textContent = "ابدأ من الدرس 1";
              pctBadge.classList.add("ilm-badge-start");
              if (metaRow && metaRow.firstElementChild) {
                metaRow.firstElementChild.textContent = `${total} درساً • ${formatWeeksAr(total)}`;
              }
            } else {
              isInProgress = true;
              const pct = Math.round((done / total) * 100);
              pctBadge.textContent = `${pct}% مكتمل`;
              pctBadge.classList.add("ilm-badge-progress");
              if (metaRow && metaRow.firstElementChild) {
                const remaining = Math.max(0, total - done);
                const curText = metaRow.firstElementChild.textContent.trim();
                metaRow.firstElementChild.textContent = `${curText} • متبقٍ ${formatWeeksAr(remaining)}`;
              }
            }
          }
        } else if (pctBadge && pctBadge.classList.contains("ilm-badge-progress")) {
          isInProgress = true;
        }

        if (!card.querySelector(".ilm-card-cta-footer")) {
          const footer = document.createElement("div");
          footer.className = "ilm-card-cta-footer";
          footer.innerHTML = `<span>${isInProgress ? "متابعة التعلم ←" : "ابدأ التعلم ←"}</span>`;
          card.appendChild(footer);
        }
      });

      // Group course cards into separate department sections per science
      if (cards.length > 0 && !bar.querySelector(".ilm-dept-section")) {
        const buckets = new Map();
        DEPARTMENT_META.forEach(d => buckets.set(d.id, []));

        cards.forEach(card => {
          const titleEl = card.querySelector(".course-card-title");
          const cObj = titleEl ? byTitle.get(titleEl.textContent.trim()) : null;
          let deptId = getGranularDepartmentId(cObj);
          if (!buckets.has(deptId)) deptId = "fiqh";
          buckets.get(deptId).push(card);
        });

        if (buckets.has("fiqh")) {
          buckets.get("fiqh").push(createAdalehMajallahFiqhCard());
        }
        if (buckets.has("majallah") && buckets.get("majallah").length === 0) {
          buckets.get("majallah").push(createMajallahCard());
        }

        const frag = document.createDocumentFragment();
        DEPARTMENT_META.forEach(dept => {
          const deptCards = buckets.get(dept.id) || [];
          if (!deptCards.length) return;

          const sec = document.createElement("section");
          sec.className = "ilm-dept-section";
          sec.setAttribute("data-dept", dept.id);
          const totalItems = deptCards.length;
          const spotlightBadge = (dept.id === "mantiq" || dept.id === "jadal")
            ? `<span class="ilm-dept-spotlight-pill">العلوم العقلية</span>`
            : "";

          const header = document.createElement("div");
          header.className = "ilm-dept-header";
          header.innerHTML = `
            <div>
              <div class="ilm-dept-title-row">
                <h3 class="ilm-dept-title">${escHtml(dept.titleAr)}</h3>
                ${spotlightBadge}
              </div>
              <p class="ilm-dept-sub">${escHtml(dept.subtitleAr)}</p>
            </div>
            <span class="ilm-dept-count">${totalItems === 1 ? "مقرر واحد" : `${totalItems} مواد دراسية`}</span>
          `;

          const grid = document.createElement("div");
          grid.className = "ilm-dept-grid";
          deptCards.forEach(c => grid.appendChild(c));

          sec.appendChild(header);
          sec.appendChild(grid);

          if (dept.id === "fiqh") {
            const hajjBanner = document.createElement("div");
            hajjBanner.id = "ilmFiqhHajjUmrahBanner";
            hajjBanner.className = "ilm-fiqh-hajj-banner";
            hajjBanner.setAttribute("dir", "rtl");
            hajjBanner.innerHTML = `
              <div class="ilm-fiqh-hajj-lead">
                <div class="ilm-fiqh-hajj-badges">
                  <span class="ilm-fiqh-hajj-pill-gold">🕋 قسم الحج والعمرة • Умра и Хадж в фикхе</span>
                  <span class="ilm-fiqh-hajj-pill-emerald">Canva • ٢٥ شريحة تفاعلية (КР / AR / RU)</span>
                  <span class="ilm-fiqh-hajj-pill-emerald">اللباب: الدروس ٥٩–٧٤ • الهداية: الدروس ٦٩–٧٩</span>
                </div>
                <h4 class="ilm-fiqh-hajj-title">دليل ومناسك العمرة والحج على المذهب الحنفي («Умра — Презентация»)</h4>
                <p class="ilm-fiqh-hajj-sub">
                  العرض التقديمي المتكامل لمناسك العمرة والحج: شروط الإحرام والميقات والتلبية • أركان الكعبة المشرفة وواجبات الطواف • الأدعية المأثورة للأشواط السبعة (١–٧) • شروط وواجبات السعي بين الصفا والمروة • أحكام التحلل بالحلق أو التقصير (ربع الرأس).
                </p>
              </div>
              <div class="ilm-fiqh-hajj-actions">
                <button type="button" class="ilm-fiqh-hajj-btn-primary" onclick="if(typeof window.openUmrahCanvaModal==='function') window.openUmrahCanvaModal(0, 'interactive');">
                  🖥️ فتح عرض العمرة التفاعلي (٢٥ شريحة)
                </button>
                <button type="button" class="ilm-fiqh-hajj-btn-outline" onclick="if(typeof window.openFiqhHajjUmrahSection==='function') window.openFiqhHajjUmrahSection('lesson');">
                  📖 دروس كتاب الحج والعمرة (الدرس ٥٩)
                </button>
                <button type="button" class="ilm-fiqh-hajj-btn-outline" onclick="if(typeof window.openFiqhHajjUmrahSection==='function') window.openFiqhHajjUmrahSection('majlis');">
                  🕌 مختبر الحج والعمرة (المجلس الفقهي)
                </button>
                <a href="https://canva.link/e71ok03m42rxegf" target="_blank" rel="noopener noreferrer" class="ilm-fiqh-hajj-btn-outline" style="text-decoration:none;">
                  ↗ فتح في Canva (canva.link)
                </a>
              </div>
            `;
            sec.appendChild(hajjBanner);
          }

          frag.appendChild(sec);
        });

        bar.innerHTML = "";
        bar.appendChild(frag);
      }
      applyCatalogExtraFilters();
    } finally {
      isEnhancingCards = false;
    }
  }

  function observeCourseCards() {
    const bar = document.getElementById("courseSwitcherBar");
    if (!bar) return;
    enhanceCourseCardsFriendlyProgress();
    syncCalmAcademyHero();

    if (!courseObserver && typeof MutationObserver !== "undefined") {
      courseObserver = new MutationObserver(() => {
        enhanceCourseCardsFriendlyProgress();
        syncCalmAcademyHero();
      });
      courseObserver.observe(bar, { childList: true });
    }
  }

  // ==========================================================================
  // 3. CP2 ACADEMIC LIBRARY & LEARNING PATHS (SEPARATE LAUNCHER SECTION)
  // ==========================================================================

  function ensureLauncherBar() {
    const shell = document.getElementById("ilmAcademicCp2Shell");
    if (!shell) return;
    if (!isEnabled) {
      shell.style.display = "none";
      return;
    }
    shell.style.display = "";

    let bar = document.getElementById("ilmAcademicLauncherBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "ilmAcademicLauncherBar";
      bar.className = "ilm-acad-launcher-bar";
      shell.insertBefore(bar, shell.firstChild);
    }

    bar.innerHTML = `
      <div class="ilm-acad-portal-row">
        <button type="button" class="ilm-acad-launcher-btn" id="ilmOpenAjurumiyahPortalBtn">
          📐 أكاديمية الآجرومية التفاعلية ↗
        </button>
        <button type="button" class="ilm-acad-launcher-btn" id="toggleIlmReferenceBtn">
          📚 المرجع القرآني والحديثي
        </button>
        <button type="button" class="ilm-acad-launcher-btn" id="toggleIlmAcademicLibraryBtn" aria-expanded="${isLibraryOpen}">
          ${isLibraryOpen ? "إغلاق المكتبة العلمية ✕" : "المكتبة العلمية والنسخ المحققة (19 كتاباً) ▾"}
        </button>
        <button type="button" class="ilm-acad-launcher-btn ilm-acad-launcher-gold" id="toggleIlmLearningPathsBtn" aria-expanded="${isPathsOpen}">
          ${isPathsOpen ? "إغلاق المسارات المقترحة ✕" : "خريطة المسارات التعليمية (4 مسارات) ▾"}
        </button>
      </div>
    `;

    document.getElementById("ilmOpenAjurumiyahPortalBtn").onclick = openAjurumiyahModal;
    document.getElementById("toggleIlmReferenceBtn").onclick = () => {
      if (typeof window.openIlmReference === "function") window.openIlmReference("quran");
    };
    document.getElementById("toggleIlmAcademicLibraryBtn").onclick = () => {
      isLibraryOpen = !isLibraryOpen;
      render();
    };
    document.getElementById("toggleIlmLearningPathsBtn").onclick = () => {
      isPathsOpen = !isPathsOpen;
      render();
    };
  }

  function renderLibrary() {
    const root = document.getElementById("ilmAcademicLibrarySection");
    if (!root || !window.IlmAcademicRepo) return;
    if (!isEnabled || !isLibraryOpen) {
      root.classList.add("hidden");
      root.innerHTML = "";
      return;
    }
    root.classList.remove("hidden");

    const db = window.IlmAcademicRepo.getCatalogSnapshot();
    const filteredBooks = db.books.filter(b => {
      if (activeCategoryFilter !== "all") {
        const catId = Number(activeCategoryFilter);
        const hasCat = db.book_categories.some(bc => bc.book_id === b.id && bc.category_id === catId);
        if (!hasCat) return false;
      }
      if (activeVerifFilter === "verified" && !b.verification.verified) return false;
      if (activeVerifFilter === "needs_review" && b.verification.verified) return false;
      return true;
    });

    const catButtons = [
      `<button type="button" class="ilm-acad-chip ${activeCategoryFilter === "all" ? "active" : ""}" data-cat="all">الكل (${db.books.length})</button>`,
      ...db.categories.map(c => `<button type="button" class="ilm-acad-chip ${activeCategoryFilter === String(c.id) ? "active" : ""}" data-cat="${c.id}">${escHtml(c.name_ar)}</button>`)
    ].join("");

    const cardsHtml = filteredBooks.map(b => {
      const ba = db.book_authors.filter(x => x.book_id === b.id);
      const authorNames = ba.map(x => {
        const au = db.authors.find(a => a.id === x.author_id);
        return au ? au.name_ar : "";
      }).filter(Boolean).join(" • ") || "المؤلف قيد المراجعة";
      const ed = db.book_editions.find(e => e.book_id === b.id);
      const corpusBadge = b.digital_corpus.has_local_corpus
        ? `<span class="ilm-acad-badge corpus">📖 النص متاح للقراءة</span>`
        : `<span class="ilm-acad-badge draft">📝 بطاقة تعريفية (مسودة)</span>`;

      return `
        <article class="ilm-acad-card" data-book-id="${b.id}">
          <div>
            <div class="ilm-acad-badges">
              ${renderVerifBadge(b.verification)}
              ${ed && ed.verification.verified ? `<span class="ilm-acad-badge verified">✓ طبعة موثّقة</span>` : ""}
              ${corpusBadge}
            </div>
            <h3 class="ilm-acad-card-title">${escHtml(b.title_ar)}</h3>
            <div class="ilm-acad-card-meta">${escHtml(authorNames)}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="ilm-acad-btn" onclick="window.IlmAcademicLibraryUI.openBookPassport(${b.id})">تفاصيل الكتاب</button>
            ${b.digital_corpus.has_local_corpus ? `<button type="button" class="ilm-acad-btn ilm-acad-btn-outline" onclick="window.IlmAcademicLibraryUI.openBookPassport(${b.id}, true)">تصفح النص</button>` : ""}
          </div>
        </article>
      `;
    }).join("");

    root.innerHTML = `
      <div class="ilm-acad-head">
        <div>
          <h2 class="ilm-acad-title">المكتبة العلمية والنسخ المحققة</h2>
          <p class="ilm-acad-sub">سجل مراجع الأكاديمية (قراءة فقط) مع بيان واضح لحالة كل كتاب وتوفر النص الكامل.</p>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="ilm-acad-chip ${activeVerifFilter === "all" ? "active" : ""}" data-verif="all">الكل</button>
          <button type="button" class="ilm-acad-chip ${activeVerifFilter === "verified" ? "active" : ""}" data-verif="verified">مراجع ومعتمد</button>
          <button type="button" class="ilm-acad-chip ${activeVerifFilter === "needs_review" ? "active" : ""}" data-verif="needs_review">قيد المراجعة</button>
          <button type="button" class="ilm-acad-btn ilm-acad-btn-outline" id="closeIlmAcademicLibraryBtn">✕ إغلاق</button>
        </div>
      </div>
      <div class="ilm-acad-filters" id="ilmAcadCatFilters">${catButtons}</div>
      <div class="ilm-acad-grid">${cardsHtml}</div>
    `;

    const closeLibBtn = document.getElementById("closeIlmAcademicLibraryBtn");
    if (closeLibBtn) {
      closeLibBtn.onclick = () => {
        isLibraryOpen = false;
        render();
      };
    }

    root.querySelectorAll("[data-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCategoryFilter = btn.getAttribute("data-cat");
        renderLibrary();
      });
    });
    root.querySelectorAll("[data-verif]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeVerifFilter = btn.getAttribute("data-verif");
        renderLibrary();
      });
    });
  }

  function renderLearningPaths() {
    const root = document.getElementById("ilmLearningPathsSection");
    if (!root || !window.IlmAcademicRepo) return;
    if (!isEnabled || !isPathsOpen) {
      root.classList.add("hidden");
      root.innerHTML = "";
      return;
    }
    root.classList.remove("hidden");

    const db = window.IlmAcademicRepo.getCatalogSnapshot();
    const pathsHtml = db.learning_paths.map(path => {
      const stages = db.learning_path_stages
        .filter(s => s.path_id === path.id)
        .sort((a, b) => a.stage_order - b.stage_order);

      const stagesHtml = stages.map(st => {
        const items = db.learning_path_items
          .filter(it => it.stage_id === st.id)
          .sort((a, b) => a.item_order - b.item_order);
        const deps = db.learning_path_stage_dependencies
          .filter(d => d.stage_id === st.id)
          .map(d => {
            const pre = stages.find(x => x.id === d.prerequisite_stage_id);
            return pre ? pre.title_ar.split(":")[0] : "";
          }).filter(Boolean);

        const itemsHtml = items.map(it => {
          let label = "";
          let actionBtn = "";
          if (it.item_type === "course") {
            const c = window.IlmAcademicRepo.EXPECTED_CP1_COURSES.find(x => x.course_id === it.course_id);
            label = `مقرر: ${it.legacy_course_id}${c ? " (" + c.total_lessons + " درساً)" : ""}`;
            actionBtn = `<button type="button" class="ilm-acad-btn ilm-acad-btn-outline" onclick="if(typeof selectCourse==='function') selectCourse('${escHtml(it.legacy_course_id)}')">فتح المقرر</button>`;
          } else if (it.item_type === "book") {
            const bk = db.books.find(x => x.id === it.book_id);
            label = `كتاب: ${bk ? bk.short_title_ar : it.book_id}`;
            actionBtn = `<button type="button" class="ilm-acad-btn ilm-acad-btn-outline" onclick="window.IlmAcademicLibraryUI.openBookPassport(${it.book_id})">التفاصيل</button>`;
          } else {
            label = `وحدة تفاعلية: ${it.interactive_module_key}`;
            actionBtn = `<button type="button" class="ilm-acad-btn ilm-acad-btn-outline" onclick="if(typeof switchUnifiedLessonTab==='function') switchUnifiedLessonTab('${escHtml(it.interactive_module_key)}')">فتح الوحدة</button>`;
          }
          return `<li class="ilm-acad-item"><span>${escHtml(label)}${it.is_mandatory ? "" : " (اختياري)"}</span>${actionBtn}</li>`;
        }).join("");

        return `
          <div class="ilm-acad-stage">
            <div class="ilm-acad-stage-title">${escHtml(st.title_ar)} <span class="ilm-acad-badge draft">${escHtml(st.academic_level)}</span></div>
            ${deps.length ? `<div style="font-size:0.78rem;color:#6d5a3b;margin-top:3px;">يُستحسن قبله: ${escHtml(deps.join("، "))}</div>` : ""}
            <ul class="ilm-acad-item-list">${itemsHtml}</ul>
          </div>
        `;
      }).join("");

      return `
        <div class="ilm-acad-path-card">
          <div class="ilm-acad-badges"><span class="ilm-acad-badge draft">خطة مقترحة</span></div>
          <h3 class="ilm-acad-card-title" style="margin-top:6px;">${escHtml(path.title_ar)}</h3>
          <div class="ilm-acad-card-meta">${escHtml(path.educational_goal_ar)}</div>
          ${stagesHtml}
        </div>
      `;
    }).join("");

    root.innerHTML = `
      <div class="ilm-acad-head">
        <div>
          <h2 class="ilm-acad-title">المسارات التعليمية المقترحة</h2>
          <p class="ilm-acad-sub">تدرّج هادئ ومنظم بين المقررات والكتب والوحدات التفاعلية.</p>
        </div>
        <button type="button" class="ilm-acad-btn ilm-acad-btn-outline" id="closeIlmLearningPathsBtn">✕ إغلاق</button>
      </div>
      <div class="ilm-acad-paths-grid">${pathsHtml}</div>
    `;

    const closePathsBtn = document.getElementById("closeIlmLearningPathsBtn");
    if (closePathsBtn) {
      closePathsBtn.onclick = () => {
        isPathsOpen = false;
        render();
      };
    }
  }

  function openBookPassport(bookId, openCorpusTab) {
    if (!window.IlmAcademicRepo) return;
    const p = window.IlmAcademicRepo.getBookPassport(bookId);
    if (!p) return;

    let modal = document.getElementById("ilmBookPassportModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmBookPassportModal";
      modal.className = "ilm-acad-modal-backdrop hidden";
      document.body.appendChild(modal);
    }

    const authorsHtml = p.authors.length
      ? p.authors.map(a => {
          const datesHtml = a.dateVariants.map(d =>
            `<li>${d.event_type === "birth" ? "ولادة" : "وفاة"}: <strong>${d.year_hijri || "—"} هـ</strong> (النص الخام: <code>${escHtml(d.year_hijri_raw)}</code>) — ${escHtml(d.source_reference)}</li>`
          ).join("");
          return `<div style="margin-bottom:8px;"><strong>${escHtml(a.author.name_ar)}</strong> (${escHtml(a.link.role)}) ${renderVerifBadge(a.link.verification)}${datesHtml ? `<ul style="margin:4px 0 0 18px;font-size:0.82rem;">${datesHtml}</ul>` : ""}</div>`;
        }).join("")
      : `<div style="font-size:0.85rem;color:#655948;">المؤلف قيد المراجعة في السجل العلمي.</div>`;

    const relationsHtml = [...p.outgoingRelations.map(r => `<li>${escHtml(r.relation.relation_type)} ← <strong>${escHtml(r.targetBook.title_ar)}</strong> ${renderVerifBadge(r.relation.verification)}</li>`), ...p.incomingRelations.map(r => `<li>يستند إليه: <strong>${escHtml(r.sourceBook.title_ar)}</strong> (${escHtml(r.relation.relation_type)}) ${renderVerifBadge(r.relation.verification)}</li>`)].join("");

    let corpusViewerHtml = "";
    if (p.book.digital_corpus.has_local_corpus) {
      const range = p.book.digital_corpus.content_page_range || "1";
      const firstKey = range.split("-")[0];
      const pg = window.IlmAcademicRepo.getLocalCorpusPageText(bookId, firstKey);
      corpusViewerHtml = `
        <div style="margin-top:14px; border-top:1px solid #d9cbb0; padding-top:12px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <strong>عارض النص المحلي (النطاق: ${escHtml(p.book.digital_corpus.content_page_range || "بطاقات")})</strong>
            <div style="display:flex; gap:6px; align-items:center;">
              <input type="text" id="ilmCorpusPageInput" value="${escHtml(firstKey)}" style="width:74px;padding:4px 8px;border:1px solid #b08437;border-radius:6px;" />
              <button type="button" class="ilm-acad-btn" id="ilmCorpusLoadPageBtn">عرض الصفحة</button>
            </div>
          </div>
          <div id="ilmCorpusViewerText" class="ilm-acad-corpus-box">${escHtml(pg ? pg.body : "")}${pg && pg.footnotes ? "\n\n--- الحاشية ---\n" + escHtml(pg.footnotes) : ""}</div>
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="ilm-acad-modal" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div>
            <div class="ilm-acad-badges">${renderVerifBadge(p.book.verification)} ${p.edition && p.edition.verification.verified ? `<span class="ilm-acad-badge verified">✓ طبعة موثّقة</span>` : `<span class="ilm-acad-badge draft">📝 بيانات طبعة (مسودة)</span>`}</div>
            <h2 class="ilm-acad-title" style="margin-top:6px;">${escHtml(p.book.title_ar)}</h2>
          </div>
          <button type="button" class="ilm-acad-btn ilm-acad-btn-outline" id="ilmPassportCloseBtn">✕ إغلاق</button>
        </div>
        <p style="font-size:0.9rem;color:#5e5242;">${escHtml(p.book.description_ar)}</p>
        <div style="margin:10px 0;"><strong>التأليف:</strong><div style="margin-top:4px;">${authorsHtml}</div></div>
        ${p.edition ? `<div style="margin:10px 0;font-size:0.86rem;"><strong>الطبعة:</strong> ${escHtml(p.edition.edition_title_ar)} ${p.edition.publisher_ar ? "— " + escHtml(p.edition.publisher_ar) : ""} ${p.edition.publication_year_hijri ? `(${p.edition.publication_year_hijri} هـ)` : ""} ${p.edition.local_pdf_path ? `• PDF: <code>${escHtml(p.edition.local_pdf_path)}</code>` : ""}</div>` : ""}
        ${relationsHtml ? `<div style="margin:10px 0;"><strong>الصلات العلمية:</strong><ul style="margin:4px 0 0 18px;font-size:0.85rem;">${relationsHtml}</ul></div>` : ""}
        ${corpusViewerHtml}
      </div>
    `;

    modal.classList.remove("hidden");
    document.getElementById("ilmPassportCloseBtn").onclick = () => modal.classList.add("hidden");
    modal.onclick = (e) => { if (e.target === modal) modal.classList.add("hidden"); };

    if (openCorpusTab && document.getElementById("ilmCorpusViewerText")) {
      document.getElementById("ilmCorpusViewerText").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    const loadBtn = document.getElementById("ilmCorpusLoadPageBtn");
    if (loadBtn) {
      loadBtn.onclick = () => {
        const key = document.getElementById("ilmCorpusPageInput").value.trim();
        const pg = window.IlmAcademicRepo.getLocalCorpusPageText(bookId, key);
        const box = document.getElementById("ilmCorpusViewerText");
        box.textContent = pg ? (pg.body + (pg.footnotes ? "\n\n--- الحاشية ---\n" + pg.footnotes : "")) : "الصفحة غير موجودة في هذا النطاق.";
      };
    }
  }

  function applyCatalogExtraFilters() {
    const bar = document.getElementById("courseSwitcherBar");
    if (!bar) return;

    const allCardEls = Array.from(bar.querySelectorAll(".course-card-btn, #ilmAjurumiyahDeptCard, #ilmMajallahDeptCard, #ilmAdalehMajallahFiqhCard"));
    allCardEls.forEach(card => {
      const level = card.dataset.ilmLevel || "intermediate";
      const features = (card.dataset.ilmFeatures || "").split(",").filter(Boolean);
      const levelOk = activeLevelFilter === "all" || level === activeLevelFilter;
      const formatOk = activeFormatFilter === "all" || features.includes(activeFormatFilter);
      card.classList.toggle("ilm-filter-hidden", !(levelOk && formatOk));
    });

    const sections = Array.from(bar.querySelectorAll(".ilm-dept-section"));
    sections.forEach(sec => {
      const deptId = sec.getAttribute("data-dept");
      const sectionOk = activeSection === "all" || deptId === activeSection;
      const visibleCards = sec.querySelectorAll(".course-card-btn:not(.ilm-filter-hidden), #ilmAjurumiyahDeptCard:not(.ilm-filter-hidden), #ilmMajallahDeptCard:not(.ilm-filter-hidden), #ilmAdalehMajallahFiqhCard:not(.ilm-filter-hidden)");
      sec.classList.toggle("ilm-filter-hidden", !sectionOk || visibleCards.length === 0);
    });
  }

  function bindCatalogExtraFilters() {
    const box = document.getElementById("ilmCatalogExtraFilters");
    if (!box || box.dataset.ilmBound) return;
    box.dataset.ilmBound = "1";

    box.querySelectorAll("[data-ilm-level]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeLevelFilter = btn.dataset.ilmLevel || "all";
        box.querySelectorAll("[data-ilm-level]").forEach(b => b.classList.toggle("active", b === btn));
        applyCatalogExtraFilters();
      });
    });

    box.querySelectorAll("[data-ilm-format]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeFormatFilter = btn.dataset.ilmFormat || "all";
        box.querySelectorAll("[data-ilm-format]").forEach(b => b.classList.toggle("active", b === btn));
        applyCatalogExtraFilters();
      });
    });
  }

  function readStudentSummary() {
    let rawState = null;
    try {
      const raw = localStorage.getItem("islamic_academy_state_v2");
      if (raw) rawState = JSON.parse(raw);
    } catch (e) {
      rawState = null;
    }

    const coursesMap = typeof window.getAllCoursesMap === "function" ? window.getAllCoursesMap() : {};
    const courseList = Object.values(coursesMap);
    const progressMap = (rawState && rawState.courseProgress) || {};

    let completedLessonsTotal = 0;
    let totalLessonsCatalog = 0;
    let completedCoursesCount = 0;
    let inProgressCoursesCount = 0;
    let notesCount = 0;
    let quizzesPassedCount = 0;

    const levelProgress = {
      beginner: { total: 0, activeOrDone: 0 },
      intermediate: { total: 0, activeOrDone: 0 },
      advanced: { total: 0, activeOrDone: 0 }
    };

    const courseRows = courseList.map(c => {
      const total = Number(c.totalLessons || 0);
      totalLessonsCatalog += total;
      const p = progressMap[c.id] || {};
      const done = p.completedLessons ? Object.keys(p.completedLessons).filter(k => p.completedLessons[k]).length : 0;
      completedLessonsTotal += done;

      const ln = p.lessonNotes ? Object.values(p.lessonNotes).filter(v => String(v || "").trim().length > 0).length : 0;
      const tn = p.timestampNotes ? Object.values(p.timestampNotes).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0) : 0;
      const cNotes = ln + tn;
      notesCount += cNotes;

      const qz = p.quizScores ? Object.keys(p.quizScores).length : 0;
      quizzesPassedCount += qz;

      const isCompleted = total > 0 && done >= total;
      const isStarted = done > 0 || (p.currentLesson && p.currentLesson > 1);
      if (isCompleted) completedCoursesCount += 1;
      else if (done > 0) inProgressCoursesCount += 1;

      const meta = COURSE_PEDAGOGY_META[c.id] || { level: "intermediate", levelLabelAr: "منهجي" };
      if (levelProgress[meta.level]) {
        levelProgress[meta.level].total += 1;
        if (isStarted) levelProgress[meta.level].activeOrDone += 1;
      }

      return {
        id: c.id,
        title: c.title || c.id,
        done,
        total,
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
        notes: cNotes,
        levelLabelAr: meta.levelLabelAr,
        isCompleted
      };
    });

    const points = completedLessonsTotal * 10 + completedCoursesCount * 100 + quizzesPassedCount * 5;
    const ranks = [
      { min: 0, max: 99, title: "طالب مبتدئ", next: "طالب مثابر" },
      { min: 100, max: 499, title: "طالب مثابر", next: "طالب متقن" },
      { min: 500, max: 1499, title: "طالب متقن", next: "طالب علم" },
      { min: 1500, max: 999999, title: "طالب علم", next: null }
    ];
    const rankObj = ranks.find(r => points >= r.min && points <= r.max) || ranks[0];
    const span = Math.max(1, rankObj.max - rankObj.min + 1);
    const pctToNext = rankObj.next ? Math.min(100, Math.round(((points - rankObj.min) / span) * 100)) : 100;

    return {
      completedLessonsTotal,
      totalLessonsCatalog: totalLessonsCatalog || 845,
      completedCoursesCount,
      inProgressCoursesCount,
      notesCount,
      quizzesPassedCount,
      points,
      rankTitle: rankObj.title,
      nextRank: rankObj.next,
      pctToNext,
      levelProgress,
      courseRows
    };
  }

  function syncStudentProfilePill() {
    const btn = document.getElementById("ilmStudentProfileBtn");
    if (!btn) return;
    const s = readStudentSummary();
    btn.textContent = `🎓 ${s.rankTitle} • ${s.points} نقطة`;
    if (!btn.dataset.ilmBound) {
      btn.dataset.ilmBound = "1";
      btn.addEventListener("click", openStudentProfileModal);
    }
  }

  function openStudentProfileModal() {
    const s = readStudentSummary();
    let modal = document.getElementById("ilmStudentProfileModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmStudentProfileModal";
      modal.className = "ilm-acad-modal-backdrop hidden";
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.add("hidden");
      });
    }

    const ladderHtml = [
      { n: "١", title: "التأسيس (مبتدئ)", stat: `${s.levelProgress.beginner.activeOrDone}/${s.levelProgress.beginner.total} مقررات`, active: s.levelProgress.beginner.activeOrDone > 0 },
      { n: "٢", title: "البناء (متوسط)", stat: `${s.levelProgress.intermediate.activeOrDone}/${s.levelProgress.intermediate.total} مقررات`, active: s.levelProgress.intermediate.activeOrDone > 0 },
      { n: "٣", title: "التأصيل (متقدم)", stat: `${s.levelProgress.advanced.activeOrDone}/${s.levelProgress.advanced.total} مقررات`, active: s.levelProgress.advanced.activeOrDone > 0 },
      { n: "٤", title: "الشهادة والإتقان", stat: `${s.completedCoursesCount} شهادة مستحقة`, active: s.completedCoursesCount > 0 }
    ].map(step => `
      <div class="ilm-ladder-step ${step.active ? "is-active" : ""}">
        <span class="ilm-ladder-num">${step.n}</span>
        <div>
          <div class="ilm-ladder-title">${step.title}</div>
          <div class="ilm-ladder-stat">${step.stat}</div>
        </div>
      </div>
    `).join("");

    const coursesHtml = s.courseRows.map(c => `
      <div class="ilm-student-course-row">
        <div>
          <div class="ilm-student-course-title">${escHtml(c.title)}</div>
          <div class="ilm-student-course-meta">${escHtml(c.levelLabelAr)} • ${c.done} / ${c.total} درساً (${c.pct}%) • ${c.notes} ملاحظة</div>
        </div>
        <div class="ilm-student-course-actions">
          ${c.isCompleted ? `<button type="button" class="ilm-acad-btn ilm-student-cert-btn" data-course-id="${escHtml(c.id)}">الشهادة 🎓</button>` : ""}
          <button type="button" class="ilm-acad-btn ilm-acad-btn-outline ilm-student-go-btn" data-course-id="${escHtml(c.id)}">فتح المقرر</button>
        </div>
      </div>
    `).join("");

    modal.innerHTML = `
      <div class="ilm-acad-modal ilm-student-modal" role="dialog" aria-modal="true" aria-label="ملف طالب العلم">
        <div class="ilm-ajur-modal-head">
          <div>
            <div class="ilm-hero-continue-eyebrow">ملف طالب العلم • التدرّج والمداومة</div>
            <h2 class="ilm-acad-title" style="margin:2px 0 0;">${escHtml(s.rankTitle)} — ${s.points} نقطة إنجاز</h2>
          </div>
          <button type="button" class="ilm-acad-btn" id="ilmStudentProfileCloseBtn">إغلاق ✕</button>
        </div>

        <div class="ilm-student-rank-box">
          <div class="ilm-student-rank-row">
            <span>الرتبة الحالية: <strong>${escHtml(s.rankTitle)}</strong></span>
            <span>${s.nextRank ? `الرتبة القادمة: ${escHtml(s.nextRank)} (${s.pctToNext}%)` : "بلغت أعلى رتبة في السلم"}</span>
          </div>
          <div class="ilm-student-rank-track"><div class="ilm-student-rank-fill" style="width:${s.pctToNext}%"></div></div>
        </div>

        <div class="ilm-student-kpis">
          <div class="ilm-student-kpi"><strong>${s.completedLessonsTotal} / ${s.totalLessonsCatalog}</strong><span>الدروس المنجزة</span></div>
          <div class="ilm-student-kpi"><strong>${s.inProgressCoursesCount}</strong><span>مقررات قيد الدراسة</span></div>
          <div class="ilm-student-kpi"><strong>${s.notesCount}</strong><span>الملاحظات المحفوظة</span></div>
          <div class="ilm-student-kpi"><strong>${s.completedCoursesCount}</strong><span>الشهادات المكتملة</span></div>
        </div>

        <h3 class="ilm-student-sec-h">سلّم التدرّج العلمي</h3>
        <div class="ilm-ladder-grid">${ladderHtml}</div>

        <h3 class="ilm-student-sec-h">سجل المقررات والملاحظات</h3>
        <div class="ilm-student-courses-list">${coursesHtml}</div>
      </div>
    `;

    document.getElementById("ilmStudentProfileCloseBtn").onclick = () => modal.classList.add("hidden");
    modal.querySelectorAll(".ilm-student-go-btn").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.courseId;
        modal.classList.add("hidden");
        if (typeof window.switchCourse === "function") window.switchCourse(cid, false);
        if (typeof window.setAcademyLayer === "function") window.setAcademyLayer("course");
      };
    });
    modal.querySelectorAll(".ilm-student-cert-btn").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.courseId;
        modal.classList.add("hidden");
        if (typeof window.switchCourse === "function") window.switchCourse(cid, false);
        if (typeof window.openCertificateModal === "function") window.openCertificateModal();
      };
    });

    modal.classList.remove("hidden");
  }

  function bindQuickLessonTools() {
    const btn = document.getElementById("ilmQuickJumpToNotesBtn");
    if (!btn || btn.dataset.ilmBound) return;
    btn.dataset.ilmBound = "1";
    btn.addEventListener("click", () => {
      if (typeof window.switchUnifiedLessonTab === "function") {
        window.switchUnifiedLessonTab("notes");
      }
      const panel = document.getElementById("utab-notes");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => {
        const ta = document.getElementById("perLessonNotes");
        if (ta) ta.focus();
      }, 220);
    });
  }

  function syncFacultyPillCounts() {
    const ajurHeroBtn = document.getElementById("openAjurumiyahBtn");
    if (ajurHeroBtn && !ajurHeroBtn.dataset.ilmBound) {
      ajurHeroBtn.dataset.ilmBound = "1";
      ajurHeroBtn.addEventListener("click", openAjurumiyahModal);
    }

    const azharHeroBtn = document.getElementById("openAzharExamBtn");
    if (azharHeroBtn && !azharHeroBtn.dataset.ilmBound) {
      azharHeroBtn.dataset.ilmBound = "1";
      azharHeroBtn.addEventListener("click", openAzharExamModal);
    }

    const fbar = document.getElementById("facultyDisciplineBar");
    if (!fbar) return;
    const courses = typeof window.getAllCoursesMap === "function" ? Object.values(window.getAllCoursesMap()) : [];
    const counts = { all: courses.length, majallah: 1 };
    courses.forEach(c => {
      const d = getGranularDepartmentId(c);
      counts[d] = (counts[d] || 0) + 1;
    });
    fbar.querySelectorAll(".faculty-pill[data-faculty]").forEach(pill => {
      if (pill.classList.contains("ilm-pill-soon") || pill.classList.contains("ilm-pill-empty")) return;
      const fac = pill.dataset.ilmSection || pill.dataset.faculty;
      const n = counts[fac] || 0;
      let badge = pill.querySelector(".ilm-pill-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "ilm-pill-count";
        pill.appendChild(badge);
      }
      badge.textContent = String(n);
    });

    if (!fbar.dataset.ilmAccordionBound) {
      fbar.dataset.ilmAccordionBound = "1";
      fbar.addEventListener("click", (e) => {
        const pill = e.target.closest(".faculty-pill[data-faculty]");
        if (!pill || pill.classList.contains("ilm-pill-empty") || pill.classList.contains("ilm-pill-soon")) return;
        activeSection = pill.dataset.ilmSection || pill.dataset.faculty || "fiqh";
        try {
          localStorage.setItem(LAST_SECTION_KEY, activeSection);
        } catch (err) {}
        if (!pill.getAttribute("onclick") && typeof window.selectFacultyFilter === "function") {
          window.selectFacultyFilter("all");
        }
        setTimeout(() => {
          syncFacultyAriaExpanded();
          applyCatalogExtraFilters();
        }, 0);
      });

      // RTL keyboard navigation across visible active section pills
      fbar.addEventListener("keydown", (e) => {
        const visiblePills = Array.from(fbar.querySelectorAll(".faculty-pill:not(.ilm-pill-empty):not(.ilm-pill-soon)"));
        const idx = visiblePills.indexOf(document.activeElement);
        if (idx === -1) return;
        let nextIdx = -1;
        if (e.key === "ArrowLeft") nextIdx = (idx + 1) % visiblePills.length;
        else if (e.key === "ArrowRight") nextIdx = (idx - 1 + visiblePills.length) % visiblePills.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = visiblePills.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          visiblePills[nextIdx].focus();
        }
      });
    }

    if (!hasInitializedDefaultSection) {
      hasInitializedDefaultSection = true;
      activeSection = getSavedSection();
    }
    syncFacultyAriaExpanded();
    applyCatalogExtraFilters();
  }

  function render() {
    syncHeroDatePill();
    syncFacultyPillCounts();
    bindCatalogExtraFilters();
    bindQuickLessonTools();
    ensureLauncherBar();
    renderLibrary();
    renderLearningPaths();
    observeCourseCards();
    syncCalmAcademyHero();
    if (typeof window.syncMajallahBackBadge === "function") {
      window.syncMajallahBackBadge();
    }
    if (!hasResetInitialScroll && document.body.classList.contains("layer-catalog") && !window.location.hash) {
      hasResetInitialScroll = true;
      window.scrollTo(0, 0);
      requestAnimationFrame(() => { if (document.body.classList.contains("layer-catalog")) window.scrollTo(0, 0); });
      setTimeout(() => { if (document.body.classList.contains("layer-catalog")) window.scrollTo(0, 0); }, 120);
    }
  }

  function disable() {
    isEnabled = false;
    render();
  }

  function enable() {
    isEnabled = true;
    render();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", render);
    } else {
      render();
    }
  }

  window.IlmAcademicLibraryUI = {
    render,
    openBookPassport,
    openAjurumiyahModal,
    openAzharExamModal,
    openStudentProfileModal,
    syncCalmAcademyHero,
    enhanceCourseCardsFriendlyProgress,
    disable,
    enable,
    isEnabled: () => isEnabled
  };
  window.openAzharExamModal = openAzharExamModal;
})();
