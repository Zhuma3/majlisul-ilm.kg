// ==========================================================================
// UNIFIED LESSON TABS, FACULTY NAVIGATION & HAWASHI ENGINE
// «أكاديمية العلوم الشرعية والعقلية»
// Preserves all existing localStorage state, IndexedDB PDF store & YouTube player
// ==========================================================================

(function () {
  "use strict";

  const FACULTY_DEFINITIONS = [
    { id: "all", label: "جميع العلوم", icon: "🏛️" },
    { id: "fiqh", label: "الفقه وأصوله", icon: "⚖️", keywords: ["فقه", "أصول", "قدوري", "لباب", "هداية", "حنفي"] },
    { id: "aqeedah", label: "العقيدة", icon: "🛡️", keywords: ["عقيدة", "توحيد", "طحاوية", "نسفية", "كلام"] },
    { id: "aqliyyah", label: "العلوم العقلية والمنطق", icon: "🧠", keywords: ["منطق", "مناظرة", "تهذيب", "آداب البحث", "عقل"] },
    { id: "nahw", label: "النحو والصرف", icon: "📖", keywords: ["نحو", "صرف", "ألفية", "آجرومية", "بلاغة"] },
    { id: "hadith_tafsir", label: "التفسير والحديث والسيرة", icon: "🌙", keywords: ["سيرة", "حديث", "تفسير", "شمائل", "قرآن"] },
    { id: "tasawwuf", label: "التصوف والأخلاق", icon: "✨", keywords: ["تصوف", "تزكية", "أخلاق", "رقائق", "حكم"] }
  ];

  const COURSE_FACULTY_MAP = {
    fiqh: "fiqh",
    hidayah: "fiqh",
    usul: "fiqh",
    qafw_al_athar: "fiqh",
    mantiq: "aqliyyah",
    mantiq_beginners: "aqliyyah",
    mantiq_kyrgyz: "aqliyyah",
    munazara: "aqliyyah",
    alfiyyah: "nahw",
    seerah: "hadith_tafsir"
  };

  const COURSE_LEVEL_MAP = {
    alfiyyah: { level: 1, label: "المستوى 1: المبتدئ" },
    fiqh: { level: 1, label: "المستوى 1: المبتدئ" },
    seerah: { level: 1, label: "المستوى 1: المبتدئ" },
    mantiq_beginners: { level: 1, label: "المستوى 1: المبتدئ" },
    mantiq_kyrgyz: { level: 1, label: "المستوى 1: المبتدئ" },
    hidayah: { level: 2, label: "المستوى 2: المتوسط" },
    mantiq: { level: 2, label: "المستوى 2: المتوسط" },
    usul: { level: 3, label: "المستوى 3: المتقدم" },
    qafw_al_athar: { level: 3, label: "المستوى 3: المتقدم" },
    munazara: { level: 4, label: "المستوى 4: المتخصص" }
  };

  // ====== STRICT DECLARATIVE DISCIPLINE ISOLATION REGISTRY ======
  const BASE_LESSON_TABS = ["matn", "sharh", "hashiya", "terms", "pdf", "quiz", "notes"];

  const DISCIPLINE_CONFIG = {
    fiqh: {
      faculty: "fiqh",
      allowedTabs: [...BASE_LESSON_TABS, "fiqh-majlis"],
      extraTab: "fiqh-majlis",
      hasHashiyaPanel: true,
      hasBookReader: true,
      hasSlides: false,
      hasDebateSimulator: false
    },
    hidayah: {
      faculty: "fiqh",
      allowedTabs: [...BASE_LESSON_TABS, "fiqh-majlis"],
      extraTab: "fiqh-majlis",
      hasHashiyaPanel: true,
      hasBookReader: false,
      hasSlides: false,
      hasDebateSimulator: false
    },
    usul: {
      faculty: "fiqh",
      allowedTabs: [...BASE_LESSON_TABS],
      extraTab: null,
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: false,
      hasDebateSimulator: false
    },
    qafw_al_athar: {
      faculty: "fiqh",
      allowedTabs: [...BASE_LESSON_TABS],
      extraTab: null,
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: false,
      hasDebateSimulator: false
    },
    mantiq: {
      faculty: "aqliyyah",
      allowedTabs: [...BASE_LESSON_TABS, "mantiq-lab"],
      extraTab: "mantiq-lab",
      hasHashiyaPanel: false,
      hasBookReader: true,
      hasSlides: true,
      hasDebateSimulator: false
    },
    mantiq_beginners: {
      faculty: "aqliyyah",
      allowedTabs: [...BASE_LESSON_TABS, "mantiq-lab"],
      extraTab: "mantiq-lab",
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: true,
      hasDebateSimulator: false
    },
    mantiq_kyrgyz: {
      faculty: "aqliyyah",
      allowedTabs: [...BASE_LESSON_TABS, "mantiq-lab"],
      extraTab: "mantiq-lab",
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: true,
      hasDebateSimulator: false
    },
    munazara: {
      faculty: "aqliyyah",
      allowedTabs: [...BASE_LESSON_TABS],
      extraTab: null,
      hasHashiyaPanel: false,
      hasBookReader: true,
      hasSlides: true,
      hasDebateSimulator: true
    },
    alfiyyah: {
      faculty: "nahw",
      allowedTabs: [...BASE_LESSON_TABS, "nahw-ajurumiyah"],
      extraTab: "nahw-ajurumiyah",
      hasHashiyaPanel: false,
      hasBookReader: true,
      hasSlides: false,
      hasDebateSimulator: false
    },
    seerah: {
      faculty: "hadith_tafsir",
      allowedTabs: [...BASE_LESSON_TABS],
      extraTab: null,
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: false,
      hasDebateSimulator: false
    }
  };

  function getDisciplineConfig(courseOrId) {
    const cid = typeof courseOrId === "string" ? courseOrId : (courseOrId && courseOrId.id) || "";
    if (DISCIPLINE_CONFIG[cid]) return DISCIPLINE_CONFIG[cid];
    const courseObj = (typeof courseOrId === "object" && courseOrId)
      ? courseOrId
      : (typeof getAllCoursesMap === "function" ? getAllCoursesMap()[cid] : null);
    const faculty = getCourseFaculty(courseObj);
    const isNahw = faculty === "nahw";
    return {
      faculty,
      allowedTabs: isNahw ? [...BASE_LESSON_TABS, "nahw-ajurumiyah"] : [...BASE_LESSON_TABS],
      extraTab: isNahw ? "nahw-ajurumiyah" : null,
      hasHashiyaPanel: false,
      hasBookReader: false,
      hasSlides: false,
      hasDebateSimulator: false
    };
  }

  window.DISCIPLINE_CONFIG = DISCIPLINE_CONFIG;
  window.getDisciplineConfig = getDisciplineConfig;

  let activeFacultyFilter = "all";
  window.activeFacultyFilter = activeFacultyFilter;
  let activeUnifiedTab = "matn";
  let activeHashiyaKey = "";

  function getCourseFaculty(course) {
    if (!course) return "all";
    if (COURSE_FACULTY_MAP[course.id]) return COURSE_FACULTY_MAP[course.id];
    const hay = `${course.category || ""} ${course.title || ""}`.toLowerCase();
    for (const f of FACULTY_DEFINITIONS) {
      if (f.keywords && f.keywords.some(kw => hay.includes(kw))) {
        return f.id;
      }
    }
    return "all";
  }
  window.getCourseFaculty = getCourseFaculty;

  function getFacultyLabel(facultyId) {
    const f = FACULTY_DEFINITIONS.find(x => x.id === facultyId);
    return f ? `${f.icon} ${f.label}` : "🏛️ العلوم الشرعية والعقلية";
  }

  function renderFacultyQuickCourses() {
    const strip = document.getElementById("facultyQuickCoursesStrip");
    if (!strip || typeof getAllCoursesMap !== "function") return;
    const dropdownPanel = document.getElementById("courseDropdownPanel");
    const isDropdownOpen = dropdownPanel && !dropdownPanel.classList.contains("hidden");

    // Hide quick strip when "All" is selected or when full course cards dropdown is open (no duplicate course list)
    if (activeFacultyFilter === "all" || isDropdownOpen) {
      strip.innerHTML = "";
      strip.style.display = "none";
      return;
    }

    strip.style.display = "flex";
    const allCourses = Object.values(getAllCoursesMap());
    const activeId = (typeof state !== "undefined" && state.activeCourseId) ? state.activeCourseId : "alfiyyah";

    const filtered = allCourses.filter(c => getCourseFaculty(c) === activeFacultyFilter);

    strip.innerHTML = "";

    if (!filtered.length) {
      const fObj = FACULTY_DEFINITIONS.find(x => x.id === activeFacultyFilter);
      const box = document.createElement("div");
      box.className = "quick-course-empty-cta";
      box.innerHTML = `
        <span>لا توجد مقررات مضافة في قسم «${fObj ? fObj.label : ""}» بعد.</span>
        <button type="button" class="btn btn-gold btn-xs" id="quickAddFacultyCourseBtn">➕ إضافة سلسلة في هذا العلم</button>
      `;
      strip.appendChild(box);
      const btn = document.getElementById("quickAddFacultyCourseBtn");
      if (btn) {
        btn.addEventListener("click", () => {
          const catInput = document.getElementById("customCourseCategory");
          if (catInput && fObj) catInput.value = fObj.label;
          const modal = document.getElementById("addCourseModal");
          if (modal) modal.classList.remove("hidden");
        });
      }
      return;
    }

    filtered.forEach(course => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `quick-course-chip ${course.id === activeId ? "active" : ""}`;
      btn.innerHTML = `<span>${course.icon || "📘"}</span><span>${course.title}</span>`;
      btn.addEventListener("click", () => {
        if (typeof switchCourse === "function" && course.id !== activeId) {
          switchCourse(course.id, false);
        }
      });
      strip.appendChild(btn);
    });

    if (activeFacultyFilter === "fiqh") {
      const majChip = document.createElement("button");
      majChip.type = "button";
      majChip.className = "quick-course-chip";
      majChip.innerHTML = `<span>🏛️</span><span>مجلة الأحكام العدلية لسنة ١٨٧٦ (مركز عدالة)</span>`;
      majChip.addEventListener("click", () => {
        if (typeof window.openMajallahModal === "function") {
          window.openMajallahModal(1, "adaleh");
        }
      });
      strip.appendChild(majChip);
    }
  }

  window.syncQuickCoursesVisibility = renderFacultyQuickCourses;

  window.selectFacultyFilter = function (facultyId) {
    activeFacultyFilter = facultyId || "all";
    window.activeFacultyFilter = activeFacultyFilter;
    document.querySelectorAll(".faculty-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.faculty === activeFacultyFilter);
    });
    renderFacultyQuickCourses();
    if (typeof renderCourseSwitcher === "function") {
      renderCourseSwitcher();
    }
    const selectedPill = document.querySelector(`.faculty-pill[data-faculty="${CSS.escape(activeFacultyFilter)}"]`);
    if (typeof window.showIlmToast === "function" && selectedPill) {
      window.showIlmToast(`تم تطبيق تصنيف: ${selectedPill.textContent.replace(/\d+$/, "").trim()}`);
    }

    if (activeFacultyFilter !== "all" && typeof getAllCoursesMap === "function") {
      const allCourses = Object.values(getAllCoursesMap());
      const matching = allCourses.filter(c => getCourseFaculty(c) === activeFacultyFilter);
      const activeId = (typeof state !== "undefined" && state.activeCourseId) ? state.activeCourseId : "alfiyyah";
      if (matching.length > 0 && !matching.some(c => c.id === activeId)) {
        if (typeof switchCourse === "function") {
          switchCourse(matching[0].id, false);
        }
      }
    }
    const curCourse = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
    const curProg = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    if (curCourse) {
      syncDisciplineWorkspace(curCourse.id, curProg.currentLesson || 1);
    }
  };

  // ====== UNIFIED TAB SWITCHER ======
  window.switchUnifiedLessonTab = function (tabKey) {
    const allowed = ["matn", "sharh", "hashiya", "terms", "pdf", "quiz", "notes", "interactive-lab", "mantiq-lab", "fiqh-majlis", "nahw-ajurumiyah"];
    const targetKey = allowed.includes(tabKey) ? tabKey : "matn";
    activeUnifiedTab = targetKey;

    document.querySelectorAll(".unified-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.utab === targetKey);
    });
    document.querySelectorAll(".unified-tab-panel").forEach(panel => {
      panel.classList.toggle("active", panel.id === `utab-${targetKey}`);
    });

    if (targetKey === "pdf" && typeof window.refreshCurrentLessonPdfUI === "function") {
      window.refreshCurrentLessonPdfUI();
    }
    if (targetKey === "notes" && typeof renderTimestampNotes === "function") {
      renderTimestampNotes();
    }
    if (targetKey === "quiz") {
      syncUnifiedQuizVisibility();
    }
    if ((targetKey === "interactive-lab" || targetKey === "mantiq-lab") && typeof window.renderInteractiveAcademyLab === "function") {
      window.renderInteractiveAcademyLab();
    }
    if (targetKey === "fiqh-majlis" && typeof window.renderFiqhMajlis === "function") {
      window.renderFiqhMajlis();
    }
    if (targetKey === "nahw-ajurumiyah") {
      const iframe = document.getElementById("nahwAjurumiyahIframe");
      if (iframe && !iframe.getAttribute("src")) {
        iframe.setAttribute("src", iframe.dataset.src || "/nahw-academy/?v=1");
      }
    }
  };

  // ====== EXTRACT & RENDER MATN TAB ======
  function getMatnPayload(course, lessonNum) {
    const cid = course.id;
    const n = Math.max(1, parseInt(lessonNum, 10) || 1);

    if (cid === "alfiyyah" && typeof getAlfiyyahLessonData === "function") {
      const lesson = getAlfiyyahLessonData(n);
      if (lesson) {
        const versesHtml = (lesson.verses || []).map(v => `
          <div class="alfiyyah-verse-row" style="margin-bottom:8px;">
            <span class="alfiyyah-verse-badge">البيت ${v.num || ""}</span>
            <span class="alfiyyah-sadr">${v.sadr || ""}</span>
            <span class="alfiyyah-ornament">۞</span>
            <span class="alfiyyah-ajuz">${v.ajuz || ""}</span>
          </div>
        `).join("");
        return {
          badge: `📖 متن ألفية ابن مالك • ${lesson.chapter || "النحو والصرف"} (${lesson.sourceCitation || ""})`,
          title: lesson.topic || `الدرس ${n}`,
          html: versesHtml || `<div class="matn-prose-block">الأبيات المقررة في الدرس ${n} من ألفية الإمام ابن مالك رحمه الله.</div>`
        };
      }
    }

    if (cid === "fiqh") {
      const lesson = (typeof getLubabLessonData === "function")
        ? getLubabLessonData(n)
        : ((typeof LUBAB_30_LESSONS !== "undefined") ? LUBAB_30_LESSONS[String(n)] : null);
      if (lesson) {
        return {
          badge: `⚖️ متن مختصر القدوري • ${lesson.moduleTitleAr || "الفقه الحنفي"} (${lesson.pagesDisplay || `ص ${lesson.startPage}–${lesson.endPage}`})`,
          title: lesson.titleAr || `الدرس ${n}`,
          html: `<div class="matn-prose-block" lang="ar" dir="rtl">${lesson.matnExcerpt || "متن القدوري المقرر لهذا الدرس."}</div>${lesson.matnNote ? `<p class="lubab-lesson-note" lang="ar" dir="rtl">تنبيه على خطأ طباعي: ${lesson.matnNote}</p>` : ""}${lesson.textNote ? `<p class="lubab-lesson-note" lang="ru" dir="ltr">${lesson.textNote}</p>` : ""}`
        };
      }
    }

    if (cid === "hidayah" && typeof getHidayahLessonMeta === "function") {
      const meta = getHidayahLessonMeta(n);
      let pageText = "";
      if (typeof HIDAYAH_BOOK_PAGES !== "undefined" && HIDAYAH_BOOK_PAGES[meta.startPage]) {
        pageText = String(HIDAYAH_BOOK_PAGES[meta.startPage]).slice(0, 1400);
      }
      return {
        badge: `⚖️ متن بداية المبتدي والهداية • ص ${meta.startPage}–${meta.endPage}`,
        title: meta.topicAr || `الدرس ${n}`,
        html: `<div class="matn-prose-block">${pageText || "نص الهداية المقرر لهذا الدرس."}</div>`
      };
    }

    if (cid === "mantiq") {
      if (typeof TAHDHIB_DIPLOMATIC_PAGES !== "undefined") {
        const pKeys = Object.keys(TAHDHIB_DIPLOMATIC_PAGES).sort((a, b) => Number(a) - Number(b));
        const targetKey = pKeys[Math.min(n - 1, pKeys.length - 1)];
        const pageObj = targetKey ? TAHDHIB_DIPLOMATIC_PAGES[targetKey] : null;
        if (pageObj && pageObj.matn) {
          return {
            badge: `🧠 متن تهذيب المنطق للإمام التفتازاني • ${pageObj.header || `ص ${pageObj.printPage}`}`,
            title: `الدرس ${n} — من متن تهذيب المنطق`,
            html: `<div class="matn-prose-block">${pageObj.matn}</div>`
          };
        }
      }
      if (typeof MANTIQ_BOOK_PAGES !== "undefined") {
        const pageText = MANTIQ_BOOK_PAGES[String(n + 10)] || MANTIQ_BOOK_PAGES["11"] || "";
        if (pageText) {
          return {
            badge: `🧠 متن تهذيب المنطق للإمام التفتازاني • الدرس ${n}`,
            title: `الدرس ${n} — تهذيب المنطق`,
            html: `<div class="matn-prose-block" style="white-space:pre-wrap;">${String(pageText).slice(0, 1400)}</div>`
          };
        }
      }
    }

    if (cid === "munazara" && typeof MUNAZARA_10_LESSONS !== "undefined") {
      const lesson = MUNAZARA_10_LESSONS[String(n)] || MUNAZARA_10_LESSONS[n];
      if (lesson) {
        const quotesHtml = Array.isArray(lesson.quotations) && lesson.quotations.length
          ? lesson.quotations.map(q => `
              <div class="matn-prose-block" style="margin-bottom:10px;">
                <div style="font-size:0.85rem; color:var(--gold); font-weight:700; margin-bottom:4px;">📖 ${q.source || "آداب البحث والمناظرة"} ${q.page ? `(ص ${q.page})` : ""}</div>
                <div>«${q.ar || q.text || ""}»</div>
              </div>
            `).join("")
          : `<div class="matn-prose-block">${(lesson.summary && lesson.summary.ar) || lesson.explanationHtml || "النص المقرر من كتاب آداب البحث والمناظرة."}</div>`;
        return {
          badge: `🗣️ متن آداب البحث والمناظرة • ${lesson.moduleTitleAr || `الدرس ${n}`}`,
          title: lesson.titleAr || `الدرس ${n}`,
          html: quotesHtml
        };
      }
    }

    const meta = (typeof getLessonMetaForCourse === "function") ? getLessonMetaForCourse(course, n) : { title: `الدرس ${n}` };
    return {
      badge: `${course.icon || "📘"} ${course.category || "المتن المقرر"}`,
      title: meta.title || `${course.title} — الدرس ${n}`,
      html: `<div class="matn-prose-block">هذا المقرر يعتمد على المتابعة الصوتية والمرئية للدرس ${n}: «${meta.title}». يمكنك الانتقال إلى تبويب «ملفات الدرس (PDF)» لإرفاق متن الكتاب أو مذكرتك الخاصة، وتدوين الفوائد في تبويب «ملاحظاتي».</div>`
    };
  }

  function renderUnifiedMatnTab(course, lessonNum) {
    const badgeEl = document.getElementById("utabMatnBadge");
    const titleEl = document.getElementById("utabMatnTitle");
    const bodyEl = document.getElementById("unifiedMatnContent");
    if (!bodyEl) return;

    const payload = getMatnPayload(course, lessonNum);
    if (badgeEl) badgeEl.textContent = payload.badge;
    if (titleEl) titleEl.textContent = payload.title;
    bodyEl.innerHTML = payload.html;
  }

  // ====== HAWASHI (SUPERCOMMENTARIES) TAB ======
  function getHawashiListForCourse(course, lessonNum) {
    const cid = course.id;
    const n = Math.max(1, parseInt(lessonNum, 10) || 1);

    if (cid === "fiqh" || cid === "hidayah") {
      const lessonTitle = (cid === "fiqh" && typeof LUBAB_30_LESSONS !== "undefined" && LUBAB_30_LESSONS[String(n)])
        ? LUBAB_30_LESSONS[String(n)].titleAr
        : (typeof getHidayahLessonMeta === "function" ? getHidayahLessonMeta(n).topicAr : `الدرس ${n}`);

      return [
        {
          key: "ibn_abidin",
          label: "حاشية ابن عابدين (رد المحتار)",
          author: "الإمام محمد أمين بن عمر عابدين الدمشقي (ت 1252 هـ)",
          edition: "رد المحتار على الدر المختار — المرجع المعتمد في الفتوى الحنفية",
          body: `في مبحث «${lessonTitle}» يُرجع في تحرير المفتى به والراجح عند متأخري الحنفية إلى «رد المحتار على الدر المختار» للعلامة ابن عابدين رحمه الله، حيث يجمع بين روايات ظاهر الرواية وتخريجات المشايخ، ويقيّد إطلاقات المتون كالقدوري والوقاية والكنز.`
        },
        {
          key: "tahtawi",
          label: "حاشية الطحطاوي",
          author: "العلامة أحمد بن محمد بن إسماعيل الطحطاوي الحنفي (ت 1231 هـ)",
          edition: "حاشية الطحطاوي على مراقي الفلاح / على الدر المختار",
          body: `تُعنى حاشية الطحطاوي في موضوع «${lessonTitle}» ببيان المسائل العملية في العبادات، وتحرير شروط الصحة والفساد والكراهة بأسلوب ميسّر واضح، مع ربط المسألة بأدلتها من السنة وآثار الصحابة وفق أصول الحنفية.`
        },
        {
          key: "durar",
          label: "درر الحكام (ملا خسرو)",
          author: "العلامة محمد بن فرامرز الشهير بملا خسرو (ت 885 هـ)",
          edition: "درر الحكام شرح غرر الأحكام",
          body: `يمتاز «درر الحكام» في مباحث «${lessonTitle}» بدقة العبارة، وتلخيص وجوه الترجيح والعلل الفقهية، والتنبيه على الفروق بين المسائل المتشابهة في المذهب الحنفي.`
        }
      ];
    }

    if (cid === "usul" || cid === "qafw_al_athar") {
      return [
        {
          key: "qamar_al_aqmar",
          label: "حاشية قمر الأقمار على نور الأنوار",
          author: "العلامة محمد عبد الحليم اللكنوي الحنفي (ت 1285 هـ)",
          edition: "قمر الأقمار على نور الأنوار شرح المنار",
          body: `تُعنى حاشية «قمر الأقمار» في الدرس (${n}) بتحرير اصطلاحات المذهب الحنفي في الأصول، ودفع الإشكالات الواردة على عبارة ملا جيون في «نور الأنوار»، وبيان الفروق الدقيقة بين مذهب الحنفية ومذهب الجمهور (المتكلمين) في مباحث الخاص والعام وطرق الدلالة.`
        },
        {
          key: "kashf_al_asrar_nasafi",
          label: "كشف الأسرار شرح المصنف على المنار",
          author: "الإمام حافظ الدين أبو البركات عبد الله بن أحمد النسفي (ت 710 هـ)",
          edition: "كشف الأسرار على متن منار الأنوار",
          body: `الشرح الأصلي لمؤلف متن «المنار» نفسه؛ يُرجع إليه في الدرس (${n}) لفهم مقصود المصنف مباشرةً، وتخريج الفروع الفقهية الحنفية على القواعد الأصولية كالفرق بين الفرض والواجب، ودلالة العبارة والإشارة والاقتضاء.`
        },
        {
          key: "zad_al_muktafi",
          label: "زاد المكتفي وأصول الفقه الحنفي",
          author: "مراجع أصول الفقه الحنفي الميسّر (ق1–ق4 وزاد المكتفي)",
          edition: "تأصيل مقارن لمباحث الألفاظ والأدلة والاستنباط",
          body: `يجمع «زاد المكتفي في أصول الفقه الحنفي» وسلسلة «أصول الفقه الحنفي» بين تقريب القواعد الأصولية وتشجير تقسيمات الألفاظ (باعتبار الوضع، والوضوح والخفاء، والاستعمال، وطرق الدلالة الأربع) مع أمثلة تطبيقية من الفقه الحنفي.`
        }
      ];
    }

    if (cid === "alfiyyah") {
      return [
        {
          key: "minhat_al_jalil",
          label: "حاشية منحة الجليل (محيي الدين)",
          author: "الشيخ محمد محيي الدين عبد الحميد (ت 1392 هـ)",
          edition: "منحة الجليل بتحقيق شرح ابن عقيل على ألفية ابن مالك",
          body: `تشتمل «منحة الجليل» على توجيه الشواهد الشعرية، وبيان مواضع الخلاف بين البصريين والكوفيين في مسائل الدرس (${n})، وتوضيح الإعراب التفصيلي لأمثلة الشارح ابن عقيل رحمه الله.`
        },
        {
          key: "sabban",
          label: "حاشية الصبّان على الأشموني",
          author: "العلامة محمد بن علي الصبان (ت 1206 هـ)",
          edition: "حاشية الصبان على شرح الأشموني على ألفية ابن مالك",
          body: `مرجع موسوعي لتحرير القيود النحوية والاحترازات المنطقية في تعريفات ابن مالك، وبسط التعليلات النحوية الدقيقة للدرس (${n}).`
        }
      ];
    }

    if (cid === "mantiq") {
      return [
        {
          key: "khabisi",
          label: "شرح الخبيصي وحاشية الدسوقي",
          author: "الإمام عبيد الله الخبيصي / الإمام محمد الدسوقي (ت 1230 هـ)",
          edition: "التذهيب على شرح الخبيصي لتهذيب المنطق",
          body: `تحرير قيود متن «التهذيب» للإمام التفتازاني في الدرس (${n})، ودفع الاعتراضات الواردة على التعريفات والأشكال المنطقية من حاشية الدسوقي والعطار.`
        }
      ];
    }

    if (cid === "munazara") {
      return [
        {
          key: "qalanbawi",
          label: "حاشية القلنبوي وطاشكبري زاده",
          author: "إسماعيل القلنبوي (ت 1205 هـ) / أحمد طاشكبري زاده",
          edition: "الآداب العضدية وحواشي فن المناظرة",
          body: `تطبيق ضوابط المنع والنقض والمعارضة والغصب في الدرس (${n}) على ضوء تقريرات الشيخ محيي الدين عبد الحميد وحاشية القلنبوي.`
        }
      ];
    }

    return [
      {
        key: "general_hashiya",
        label: "الحاشية والتعليقات العلمية",
        author: course.instructor || "أكاديمية العلوم الشرعية والعقلية",
        edition: course.title,
        body: `مساحة الحواشي والتعليقات المنهجية للدرس (${n}) من مقرر «${course.title}». يمكنك أيضاً تصفح صفحات الكتاب أدناه أو إرفاق حاشية PDF خاصة في تبويب «ملفات الدرس (PDF)».`
      }
    ];
  }

  window.selectHashiyaSource = function (key) {
    activeHashiyaKey = key;
    if (typeof getActiveCourse === "function" && typeof getActiveProgress === "function") {
      renderUnifiedHashiyaTab(getActiveCourse(), getActiveProgress().currentLesson || 1);
    }
  };

  function renderUnifiedHashiyaTab(course, lessonNum) {
    const barEl = document.getElementById("unifiedHashiyaSelectorBar");
    const contentEl = document.getElementById("unifiedHashiyaContent");
    const bookBlock = document.getElementById("panelBookReaderBlock");
    const lubabHashiyaPanel = document.getElementById("lubabHashiyaReviewPanel");
    if (!barEl || !contentEl) return;

    // On fiqh (Al-Lubab), #lubabHashiyaReviewPanel already provides detailed lesson-specific Hawashi;
    // hide the generic 3-card summary to avoid duplicate Hawashi blocks in the same tab.
    const useDedicatedLubabHawashi = (course.id === "fiqh" && lubabHashiyaPanel);
    barEl.style.display = useDedicatedLubabHawashi ? "none" : "flex";
    contentEl.style.display = useDedicatedLubabHawashi ? "none" : "block";

    const list = getHawashiListForCourse(course, lessonNum);
    if (!list.some(x => x.key === activeHashiyaKey)) {
      activeHashiyaKey = list[0].key;
    }

    barEl.innerHTML = list.map(item => `
      <button type="button" class="hashiya-source-btn ${item.key === activeHashiyaKey ? "active" : ""}" onclick="selectHashiyaSource('${item.key}')">
        📚 ${item.label}
      </button>
    `).join("");

    const current = list.find(x => x.key === activeHashiyaKey) || list[0];
    contentEl.innerHTML = `
      <div class="hashiya-card">
        <div class="hashiya-card-title">${current.label}</div>
        <div class="hashiya-card-meta">👤 ${current.author} • 📖 ${current.edition}</div>
        <div class="hashiya-card-body">${current.body}</div>
      </div>
    `;

    // Show page-by-page book reader strictly via DISCIPLINE_CONFIG
    if (bookBlock) {
      const cfg = getDisciplineConfig(course);
      bookBlock.style.display = cfg.hasBookReader ? "block" : "none";
    }
  }

  // ====== BUILT-IN SOURCE PDF BAR ======
  function renderUnifiedBuiltinPdfBar(course) {
    const bar = document.getElementById("unifiedBuiltinPdfBar");
    if (!bar) return;
    const links = [];

    if (course.id === "alfiyyah") {
      links.push({ label: "📕 فتح PDF شرح ابن عقيل (الشاملة)", href: "assets/ibn_aqil_shamela.pdf" });
    } else if (course.id === "fiqh") {
      links.push({ label: "🌐 اللباب في شرح الكتاب (الشاملة)", href: "https://shamela.ws/book/21496" });
      links.push({ label: "📖 منصة تراث", href: "https://app.turath.io/book/21496?page=1" });
      links.push({ label: "🏛️ مجلة الأحكام العدلية ١٨٧٦ (مركز عدالة)", href: "https://www.adaleh.info/sys/Magazine.aspx" });
    } else if (course.id === "hidayah") {
      links.push({ label: "🌐 الهداية للمرغيناني (الشاملة)", href: "https://shamela.ws/book/11820" });
      links.push({ label: "🏛️ مجلة الأحكام العدلية ١٨٧٦ (مركز عدالة)", href: "https://www.adaleh.info/sys/Magazine.aspx" });
    } else if (course.id === "usul") {
      links.push({ label: "🌐 نور الأنوار شرح المنار (الشاملة)", href: "https://shamela.ws/book/11441" });
      links.push({ label: "📖 كشف الأسرار للنسفي (الشاملة)", href: "https://shamela.ws/book/12224" });
    } else if (course.id === "qafw_al_athar") {
      links.push({ label: "🌐 قفو الأثر في صفو علوم الأثر (الشاملة)", href: "https://shamela.ws/book/11809" });
    } else if (course.id === "mantiq") {
      links.push({ label: "🌐 التهذيب في المنطق (الشاملة)", href: "https://shamela.org/pdf/942b61e3710030900f1144b2b97154eb" });
    } else if (course.id === "munazara") {
      links.push({ label: "🌐 آداب البحث والمناظرة", href: "https://shamela.ws" });
    }

    if (!links.length) {
      bar.classList.add("hidden");
      bar.innerHTML = "";
      return;
    }

    bar.classList.remove("hidden");
    bar.innerHTML = `
      <div>
        <strong>📚 المصادر والطبعات المعتمدة لهذا المقرر:</strong>
        <span class="muted-sm">يمكنك فتح المصدر الأصلي أو رفع نسخة PDF خاصة بهذا الدرس أدناه</span>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${links.map(l => `<a href="${l.href}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${l.label} ↗</a>`).join("")}
      </div>
    `;
  }

  // ====== QUIZ SYNC (NO EMPTY OR DUPLICATE QUIZ) ======
  function syncUnifiedQuizVisibility() {
    const panelQuizBlock = document.getElementById("panelQuizBlock");
    const panelQuizContainer = document.getElementById("panelQuizContainer");
    const drawerQuiz = document.getElementById("lessonQuizDrawer");
    if (!panelQuizBlock || !drawerQuiz) return;

    const hasAcademicQuiz = panelQuizContainer && panelQuizContainer.innerHTML.trim().length > 20;
    panelQuizBlock.style.display = hasAcademicQuiz ? "block" : "none";
    drawerQuiz.style.display = hasAcademicQuiz ? "none" : "block";
  }

  // ====== KEY TERMS TAB ======
  const LUBAB_LESSON_76_TERMS = [
    {
      term: "خِيَارُ الْقَبُولِ",
      def: "حقّ المخاطَب بالإيجاب في أن يقبل العقد أو يردّه ما دام في مجلس العقد قبل قيام أحد المتعاقدين أو اشتغاله بما يدل على الإعراض.",
      ru: "Хияр аль-кабуль — право стороны, получившей оферту (иджаб), принять её или отклонить в пределах той же сессии договора."
    },
    {
      term: "خِيَارُ الرُّجُوعِ",
      def: "حقّ الموجِب في العدول عن إيجابه قبل أن يَصدر القبول من الطرف الآخر، لأن حقّ الغير لم يتعلّق به بعدُ.",
      ru: "Хияр ар-руджу' — право оферента отозвать своё предложение до момента акцепта другой стороной."
    },
    {
      term: "مَجْلِسُ الْعَقْدِ",
      def: "المقام الجامع لِساعات التعاقد بحيث تُعدّ ساعاته ساعةً واحدةً رفعاً للحرج، ويبطل الإيجاب فيه بالقيام أو الإعراض قبل القبول.",
      ru: "Маджлис аль-'акд — сессия заключения договора; объединяет время переговоров, но вставание или переключение на постороннее дело до акцепта аннулирует оферту."
    },
    {
      term: "الْكِتَابُ كَالْخِطَابِ",
      def: "قاعدة حنفية (اللباب ٢/٤؛ المجلة م/٦٩) مفادها أن المكاتبة والرسالة تُنزَّل منزلة المشافهة، ويُعتبَر مجلسُ بلوغ الكتاب وأداءِ الرسالة مجلساً للعقد.",
      ru: "«Аль-китаб ка-ль-хитаб» («письмо подобно устному обращению») — при переписке/посылке вестника сессией договора считается момент получения письма или выслушивания послания."
    },
    {
      term: "نَفْيُ خِيَارِ الْمَجْلِسِ وَلُزُومُ الْبَيْعِ",
      def: "إذا حصل الإيجاب والقبول لَزِمَ البيعُ في المذهب الحنفي فوراً وإن لم يتفرقا بأبدانهما ولم يحصل قبض، ولا يثبت خيارٌ بعد اللزوم إلا بشرطٍ أو عيبٍ أو عدم رؤية.",
      ru: "Отрицание хияр аль-маджлис: как только совпали иджаб и кабуль, купля-продажа у ханафитов сразу становится обязательной (лязим), даже если стороны ещё не разошлись и не передали товар."
    },
    {
      term: "الْأَعْوَاضُ الْمُشَارُ إِلَيْهَا وَالْأَثْمَانُ الْمُطْلَقَةُ",
      def: "المُشار إليه حاضرٌ يزيل الجهالةَ بالإشارة فلا يُشترط بيان مقداره ما لم يكن ربوياً بمثله، أمّا الثمنُ المطلق في الذمة فلا يصح حتى يُعلَم قدراً وصِفةً دفعاً للمنازعة.",
      ru: "Указанные в наличии блага не требуют точной меры (кроме рибавийских одного рода), тогда как невыделенные (абстрактные) деньги/цены недействительны без знания точного количества и вида."
    }
  ];

  function renderUnifiedTermsTab(course, lessonNum) {
    const grid = document.getElementById("unifiedTermsGrid");
    if (!grid || !course) return;
    const cards = [];

    if (course.id === "fiqh" && Number(lessonNum) === 76) {
      LUBAB_LESSON_76_TERMS.forEach(t => cards.push(t));
    } else if (course.id === "fiqh") {
      const structuredMap = (typeof window.LUBAB_STRUCTURED_LESSONS !== "undefined" && window.LUBAB_STRUCTURED_LESSONS)
        || (typeof window.LUBAB_LESSONS_77_97 !== "undefined" && window.LUBAB_LESSONS_77_97)
        || null;
      if (structuredMap && structuredMap[String(lessonNum)] && Array.isArray(structuredMap[String(lessonNum)].terms)) {
        structuredMap[String(lessonNum)].terms.forEach(t => cards.push(t));
      }
    }

    if (typeof GLOSSARY_DATA !== "undefined" && Array.isArray(GLOSSARY_DATA)) {
      GLOSSARY_DATA.filter(g => g.courseId === course.id).forEach(g => {
        cards.push({ term: g.term, def: g.def, ru: g.ru || "" });
      });
    }

    if (Array.isArray(course.defaultFlashcards)) {
      course.defaultFlashcards.forEach(fc => {
        cards.push({ term: fc.bab || fc.verse, def: fc.rule || fc.verse, ru: "" });
      });
    }

    if (!cards.length) {
      grid.innerHTML = `<div class="term-card"><strong>${course.title} — الدرس ${lessonNum}</strong><p>يمكنك استخراج المصطلحات والضوابط من هذا الدرس وحفظها في تبويب «ملاحظاتي».</p></div>`;
      return;
    }

    grid.innerHTML = cards.slice(0, 10).map(c => `
      <div class="term-card">
        <strong>${c.term}</strong>
        <p>${c.def}</p>
        ${c.ru ? `<p style="font-size:0.8rem; color:var(--muted); margin-top:6px; direction:ltr; text-align:left;">${c.ru}</p>` : ""}
      </div>
    `).join("");
  }

  // ====== CHAPTERED & SEARCHABLE LESSONS SIDEBAR ======
  let currentSidebarLevelFilter = "all";

  function getLessonLevel(lessonNum, total) {
    const ratio = lessonNum / Math.max(1, total);
    if (ratio <= 0.26) return 1;
    if (ratio <= 0.56) return 2;
    if (ratio <= 0.83) return 3;
    return 4;
  }

  window.filterSidebarLevel = function (levelId) {
    currentSidebarLevelFilter = levelId === "all" ? "all" : Number(levelId);
    document.querySelectorAll("#sidebarLevelsFilter .level-pill").forEach(btn => {
      const val = btn.dataset.level === "all" ? "all" : Number(btn.dataset.level);
      btn.classList.toggle("active", val === currentSidebarLevelFilter);
    });
    window.filterLessons();
  };
  function buildChaptersForCourse(course) {
    const total = Math.max(1, parseInt(course.totalLessons, 10) || 1);
    if (course && course.id === "fiqh") {
      return [
        { start: 1, end: 18, name: "١. كتاب الطهارة (المياه، الوضوء، المسح، الغسل، التيمم، الحيض)" },
        { start: 19, end: 44, name: "٢. كتاب الصلاة (المواقيت، الأذان، الشروط، الأركان، الجماعة، الجمعة، الجنائز)" },
        { start: 45, end: 58, name: "٣. كتاب الزكاة وصدقة الفطر وكتاب الصوم والاعتكاف" },
        { start: 59, end: 74, name: "٤. كتاب الحج والعمرة ومناسكهما (مع عرض العمرة التفاعلي — Canva)" },
        { start: 75, end: 96, name: "٥. كتاب البيوع والخيارات والربا والسلم والصرف" },
        { start: 97, end: 128, name: "٦. كتاب الرهن والحجر والإقرار والإجارة والشفعة والشركة والمضاربة" },
        { start: 129, end: 157, name: "٧. كتاب الوكالة والكفالة والحوالة والصلح والهبة والوقف والغصب" },
        { start: 158, end: 176, name: "٨. كتاب النكاح والكفاءة والمهر والرضاع" },
        { start: 177, end: 198, name: "٩. كتاب الطلاق والرجعة والخلع والظهار والنفقات" },
        { start: 199, end: 234, name: "١٠. كتاب الجنايات والديات والحدود والسرقة والدعوى" },
        { start: 235, end: total, name: "١١. كتاب الشهادات وأدب القاضي والأيمان والوصايا والفرائض" }
      ];
    }
    if (Array.isArray(course.weeks) && course.weeks.length > 0) {
      const chapters = [];
      course.weeks.forEach(w => {
        const lessons = Array.isArray(w.lessons) ? w.lessons : [];
        if (!lessons.length) return;
        const start = lessons[0];
        const end = lessons[lessons.length - 1];
        const secName = w.section || "الدروس المقررة";
        const last = chapters[chapters.length - 1];
        if (last && last.name === secName) {
          last.end = Math.max(last.end, end);
        } else {
          chapters.push({ start, end, name: secName });
        }
      });
      if (chapters.length > 0) return chapters;
    }
    return [{ start: 1, end: total, name: course.title || "جميع الدروس" }];
  }
  window.buildChaptersForCourse = buildChaptersForCourse;

  function renderLessonsSidebar(course, currentLessonNum) {
    const container = document.getElementById("lessonsListContainer");
    if (!container || !course) return;

    const titleEl = document.getElementById("sidebarCourseTitle");
    const subEl = document.getElementById("sidebarCourseSubtitle");
    const progTextEl = document.getElementById("progressText");
    const progBarEl = document.getElementById("progressBar");

    const total = Math.max(1, parseInt(course.totalLessons, 10) || 1);
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1, completedLessons: {} };
    const completedMap = prog.completedLessons || {};
    const doneCount = Object.keys(completedMap).filter(k => completedMap[k]).length;
    const pct = Math.min(100, Math.round((doneCount / total) * 100));

    if (titleEl) titleEl.textContent = course.title || "المقرر الدراسي";
    if (subEl) subEl.textContent = `${course.instructor || "منهج الأكاديمية"} (${total} درساً)`;
    if (progTextEl) progTextEl.textContent = `${pct}% (${doneCount}/${total})`;
    if (progBarEl) progBarEl.style.width = `${pct}%`;

    const chapters = buildChaptersForCourse(course);
    container.innerHTML = "";

    chapters.forEach((ch, chIdx) => {
      const header = document.createElement("div");
      header.className = "chapter-header";
      header.dataset.chapterIdx = String(chIdx);
      header.style.cssText = "cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:6px;";
      header.innerHTML = `<span>📂 ${ch.name}</span><span style="font-size:0.75rem; opacity:0.85;">(${ch.start}–${ch.end}) ▾</span>`;
      header.addEventListener("click", () => {
        const isCollapsed = header.classList.toggle("chapter-collapsed");
        container.querySelectorAll(`.lesson-item[data-chapter-idx="${chIdx}"]`).forEach(el => {
          el.style.display = isCollapsed ? "none" : "flex";
        });
      });
      container.appendChild(header);

      for (let i = ch.start; i <= ch.end; i++) {
        const isDone = !!completedMap[i];
        const meta = (typeof getLessonMetaForCourse === "function") ? getLessonMetaForCourse(course, i) : { title: `الدرس ${i}` };
        const cleanTitle = (meta.title || `الدرس ${i}`).replace(/^الدرس\s*\d+\s*[:|\-–—]?\s*/i, "").trim() || meta.title || `الدرس ${i}`;

        const lvl = getLessonLevel(i, total);
        const item = document.createElement("div");
        item.className = `lesson-item ${i === currentLessonNum ? "active" : ""} ${isDone ? "done" : ""}`;
        item.id = `lesson-item-${i}`;
        item.dataset.chapterIdx = String(chIdx);
        item.dataset.level = String(lvl);
        item.title = `الدرس ${i}: ${cleanTitle}`;
        item.innerHTML = `<span class="lesson-item-title">الدرس ${i}: ${cleanTitle}</span><span class="lesson-num">م${lvl} • ${i}/${total}</span>`;
        item.addEventListener("click", () => {
          if (typeof selectAndPlayLesson === "function") {
            selectAndPlayLesson(i, true);
          }
        });
        container.appendChild(item);
      }
    });

    const searchInput = document.getElementById("lessonSearch");
    if (searchInput && searchInput.value.trim()) {
      window.filterLessons();
    } else {
      const activeEl = document.getElementById(`lesson-item-${currentLessonNum}`);
      if (activeEl && typeof activeEl.scrollIntoView === "function") {
        try {
          activeEl.scrollIntoView({ block: "nearest" });
        } catch (e) {}
      }
    }
  }

  window.filterLessons = function () {
    const input = document.getElementById("lessonSearch");
    const container = document.getElementById("lessonsListContainer");
    if (!input || !container) return;
    const query = input.value.trim().toLowerCase();
    const chapterVisibleCount = {};

    container.querySelectorAll(".lesson-item").forEach(el => {
      const chIdx = el.dataset.chapterIdx || "0";
      const lvl = Number(el.dataset.level || 1);
      const levelMatch = currentSidebarLevelFilter === "all" || lvl === currentSidebarLevelFilter;
      const textMatch = !query || el.innerText.toLowerCase().includes(query);
      const match = levelMatch && textMatch;
      el.style.display = match ? "flex" : "none";
      if (match) {
        chapterVisibleCount[chIdx] = (chapterVisibleCount[chIdx] || 0) + 1;
      }
    });

    container.querySelectorAll(".chapter-header").forEach(h => {
      const chIdx = h.dataset.chapterIdx || "0";
      h.style.display = (chapterVisibleCount[chIdx] || 0) > 0 ? "block" : "none";
    });
  };

  window.toggleLessonsSidebar = function () {
    const shell = document.getElementById("academyWorkspaceShell");
    if (!shell) return;
    shell.classList.toggle("sidebar-collapsed");
  };

  // ====== LUBAB QAWAID FIQHIYYAH INTEGRATION ======
  function renderLubabQawaidForLesson(course, lessonNum) {
    const box = document.getElementById("lubabQawaidLessonBlock");
    if (!box) return;
    if (!course || course.id !== "fiqh" || typeof LUBAB_QAWAID_MATCHED === "undefined") {
      box.innerHTML = "";
      box.style.display = "none";
      return;
    }

    const matches = [];
    LUBAB_QAWAID_MATCHED.forEach(rule => {
      const link = (rule.links || []).find(lk => Number(lk.lesson) === Number(lessonNum));
      if (link) matches.push({ rule, link });
    });

    if (!matches.length) {
      box.innerHTML = "";
      box.style.display = "none";
      return;
    }

    box.style.display = "block";
    box.innerHTML = matches.slice(0, 3).map(({ rule, link }) => `
      <div class="unified-card" style="margin-bottom:14px; border-right:4px solid var(--gold);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <span class="unified-card-badge">📐 قاعدة فقهية مرتبطة • إضافة مرتبطة بقاعدة من كتاب قواعد الفقه الحنفي</span>
          <button type="button" class="btn btn-gold btn-xs" onclick="openQaidahCard('${rule.id}', ${lessonNum})">📖 فتح بطاقة القاعدة ↗</button>
        </div>
        <h3 style="font-family:'Amiri',serif; font-size:1.25rem; color:var(--primary); margin:0 0 8px 0;">
          <a href="javascript:void(0)" onclick="openQaidahCard('${rule.id}', ${lessonNum})" style="color:inherit; text-decoration:underline;">${rule.label}</a>
        </h3>
        <blockquote style="background:var(--bg); border-right:3px solid var(--primary); padding:10px 14px; margin:0 0 10px 0; font-family:'Amiri',serif; font-size:1.15rem;">
          «${rule.ruleText}»
        </blockquote>
        <div style="font-size:0.86rem; color:var(--muted); margin-bottom:6px;">
          <strong>المصدر:</strong> «قواعد الفقه الحنفي» (شرح القواعد الفقهية)، ${rule.section}، ص ${rule.page}.
        </div>
        <div style="font-size:0.92rem; margin-bottom:4px;"><strong>الربط بالدرس:</strong> ${link.reason}</div>
        <div style="font-size:0.92rem;"><strong>مثال تطبيقي:</strong> ${link.example}</div>
      </div>
    `).join("");
  }

  window.openQaidahCard = function (ruleId, fromLessonNum, customContext) {
    const matchedList = (typeof LUBAB_QAWAID_MATCHED !== "undefined") ? LUBAB_QAWAID_MATCHED : [];
    const unmatchedList = (typeof LUBAB_QAWAID_UNMATCHED !== "undefined") ? LUBAB_QAWAID_UNMATCHED : [];
    const rule = matchedList.find(r => r.id === ruleId) || unmatchedList.find(r => r.id === ruleId);
    const modal = document.getElementById("qaidahDetailModal");
    const titleEl = document.getElementById("qaidahModalTitle");
    const bodyEl = document.getElementById("qaidahModalBody");
    if (!rule || !modal || !bodyEl) return;

    if (titleEl) titleEl.textContent = `📐 ${rule.label} (ص ${rule.page})`;
    const firstLink = (rule.links && rule.links[0]) || null;
    const reasonText = customContext || (firstLink && firstLink.reason) || rule.reason || "";
    const exampleText = (firstLink && firstLink.example) || "";

    bodyEl.innerHTML = `
      <div style="background:var(--bg); border:1px solid var(--border); border-right:4px solid var(--gold); border-radius:10px; padding:14px 16px; margin-bottom:14px;">
        <div style="font-size:0.82rem; color:var(--muted); margin-bottom:6px;">${rule.section} • ص ${rule.page} • <a href="https://shamela.ws/book/6330/${rule.page}" target="_blank" rel="noopener">رابط الشاملة ↗</a></div>
        <div style="font-family:'Amiri',serif; font-size:1.3rem; color:var(--primary); font-weight:700;">«${rule.ruleText}»</div>
      </div>
      ${reasonText ? `<p style="margin-bottom:8px;"><strong>أساس الربط:</strong> ${reasonText}</p>` : ""}
      ${exampleText ? `<p style="margin-bottom:14px;"><strong>مثال تطبيقي:</strong> ${exampleText}</p>` : ""}
      ${(rule.links && rule.links.length) ? `
        <div style="margin-bottom:16px;">
          <strong>الدروس المرتبطة في «اللباب في شرح الكتاب»:</strong>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
            ${rule.links.map(lk => `
              <button type="button" class="btn btn-outline btn-sm" onclick="closeQaidahCard(); if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${lk.lesson}, true);">
                الدرس ${lk.lesson}: ${lk.lessonTitle}
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}
      <div style="display:flex; justify-content:flex-end;">
        <button type="button" class="btn btn-primary btn-sm" onclick="closeQaidahCard()">العودة إلى الدرس ${fromLessonNum || ""}</button>
      </div>
    `;
    modal.classList.remove("hidden");
  };

  window.closeQaidahCard = function () {
    const modal = document.getElementById("qaidahDetailModal");
    if (modal) modal.classList.add("hidden");
  };

  // ====== FULL QAWAID AL-FIQHIYYAH READER (ALL 99 RULES) ======
  let qawaidReaderFilter = "all";

  window.openQawaidFullReader = function () {
    const modal = document.getElementById("qaidahFullReaderModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    window.renderQawaidFullReaderList();
  };

  window.closeQaidahFullReader = function () {
    const modal = document.getElementById("qaidahFullReaderModal");
    if (modal) modal.classList.add("hidden");
  };

  window.setQawaidReaderFilter = function (filterKey) {
    qawaidReaderFilter = filterKey || "all";
    document.querySelectorAll(".qawaid-filter-btn").forEach(btn => {
      const isAct = btn.dataset.qfilter === qawaidReaderFilter;
      btn.classList.toggle("btn-primary", isAct);
      btn.classList.toggle("btn-outline", !isAct);
    });
    window.renderQawaidFullReaderList();
  };

  window.renderQawaidFullReaderList = function () {
    const listEl = document.getElementById("qawaidFullReaderList");
    if (!listEl) return;
    const matched = (typeof LUBAB_QAWAID_MATCHED !== "undefined") ? LUBAB_QAWAID_MATCHED.map(r => ({ ...r, isMatched: true })) : [];
    const unmatched = (typeof LUBAB_QAWAID_UNMATCHED !== "undefined") ? LUBAB_QAWAID_UNMATCHED.map(r => ({ ...r, isMatched: false })) : [];
    const all = [...matched, ...unmatched].sort((a, b) => (a.num || 0) - (b.num || 0));

    const query = (document.getElementById("qawaidReaderSearch")?.value || "").trim().toLowerCase();
    const filtered = all.filter(r => {
      if (qawaidReaderFilter === "matched" && !r.isMatched) return false;
      if (qawaidReaderFilter === "unmatched" && r.isMatched) return false;
      if (!query) return true;
      return `${r.label || ""} ${r.ruleText || ""}`.toLowerCase().includes(query);
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="muted-sm" style="padding:16px; text-align:center;">لا توجد قواعد مطابقة للبحث.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(r => `
      <div style="background:var(--bg); border:1px solid var(--border); border-right:4px solid ${r.isMatched ? "var(--primary)" : "var(--gold)"}; border-radius:10px; padding:14px 16px; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <strong style="color:var(--primary); font-family:'Amiri',serif; font-size:1.15rem;">${r.num}. ${r.label}</strong>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="tag">ص ${r.page}</span>
            <a href="https://shamela.ws/book/6330/${r.page}" target="_blank" rel="noopener" class="btn btn-outline btn-xs">الشاملة ↗</a>
          </div>
        </div>
        <div style="font-family:'Amiri',serif; font-size:1.22rem; line-height:1.9; margin-bottom:8px;">«${r.ruleText}»</div>
        ${r.isMatched && Array.isArray(r.links) ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <span class="muted-sm">دروس اللباب المرتبطة:</span>
            ${r.links.map(lk => `<button type="button" class="btn btn-gold btn-xs" onclick="closeQaidahFullReader(); if(typeof switchCourse==='function') switchCourse('fiqh', false); if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${lk.lesson}, true);">الدرس ${lk.lesson}</button>`).join("")}
          </div>
        ` : `<div class="muted-sm">تصنيف: قواعد بلا درس مناسب (${r.reason || ""})</div>`}
      </div>
    `).join("");
  };

  // ====== KITAB AL-BUYU OVERVIEW ENGINE (LESSON 75 OF AL-LUBAB) ======
  const BUYU_CHAPTER_SEQUENCE = [
    {
      num: "1",
      title: "مقدمة الكتاب وفصل انعقاد البيع والتسليم",
      pages: "اللباب ج ٢، ص ٣–١٢ • القدوري ص ٧٨–٧٩",
      shamelaPage: 227,
      lessons: [75, 76, 77, 78, 79, 80],
      focus: "تعريف البيع، انعقاده بالماضي وبالتعاطي، خيار القبول ومجلس العقد، شروط الثمن والمبيع، الزيادة والنقصان في المذروع والمكيل، ما يدخل تبعاً في البيع، وأجرة الكيال والناقد وترتيب التسليم."
    },
    {
      num: "2",
      title: "باب خيار الشرط",
      pages: "اللباب ج ٢، ص ١٢–١٥ • القدوري ص ٨٠",
      shamelaPage: 236,
      lessons: [80, 81],
      focus: "جواز الخيار للبائع والمشتري أو غيرهما ثلاثة أيام فأقل عند أبي حنيفة، وأثره في خروج المبيع عن الملك والضمان، الفسخ والإجازة بالحضور والغيبة، وبطلان الخيار بالموت، وفقدان الوصف المشروط."
    },
    {
      num: "3",
      title: "باب خيار الرؤية",
      pages: "اللباب ج ٢، ص ١٥–١٩ • القدوري ص ٨١",
      shamelaPage: 239,
      lessons: [82, 83],
      focus: "جواز شراء الغائب المشار إليه أو إلى مكانه وثبوت الخيار عند الرؤية، حدود ما يُكتفى برؤيته، بيع الأعمى وشراؤه، وبيع الفضولي وإجازة المالك للمعقود عليه الباقي."
    },
    {
      num: "4",
      title: "باب خيار العيب",
      pages: "اللباب ج ٢، ص ١٩–٢٤ • القدوري ص ٨١–٨٢",
      shamelaPage: 243,
      lessons: [83, 84, 85],
      focus: "التخيير بين أخذ المبيع بجميع الثمن أو رده بلا أرش، ضابط العيب في عادة التجار، موانع الرد بالزيادة أو الحدوث أو القطع والخياطة، الرد بحكم القاضي، وشرط البراءة من كل عيب."
    },
    {
      num: "5",
      title: "باب البيع الفاسد (والباطل والمكروه)",
      pages: "اللباب ج ٢، ص ٢٤–٣١ • القدوري ص ٨٣–٨٤",
      shamelaPage: 248,
      lessons: [85, 86, 87, 88],
      focus: "الفرق بين الباطل والفاسد والمكروه، بيع المحرمات وغير المملوك، بيوع الغرر والجهالة (السمك، الحمل، المزابنة، الملامسة، إلقاء الحجر)، الشروط الفاسدة، وحكم القبض في الفاسد، والنجش والسوم وتلقي الجلب والتفريق بين الصغيرين."
    },
    {
      num: "6",
      title: "باب الإقالة",
      pages: "اللباب ج ٢، ص ٣١–٣٢ • القدوري ص ٨٥",
      shamelaPage: 255,
      lessons: [89],
      focus: "رفع عقد البيع بمثل الثمن الأول، بطلان شرط الزيادة أو النقصان، تكييفها (فسخ في حق المتعاقدين وبيع جديد في حق غيرهما عند أبي حنيفة)، وأثر هلاك الثمن والمبيع."
    },
    {
      num: "7",
      title: "باب المرابحة والتولية (والتصرف قبل القبض)",
      pages: "اللباب ج ٢، ص ٣٣–٣٦ • القدوري ص ٨٦",
      shamelaPage: 257,
      lessons: [90, 91, 92],
      focus: "نقل المبيع بالثمن الأول بربح أو بدونه، شرط المثلية، إلحاق أجرة الصنعة والحمل بقوله «قام عليّ بكذا»، حكم الخيانة، منع بيع المنقول قبل القبض وإعادة الكيل والوزن، والزيادة والحط وتأجيل الدين الحال سوى القرض."
    },
    {
      num: "8",
      title: "باب الربا",
      pages: "اللباب ج ٢، ص ٣٧–٤١ • القدوري ص ٨٧",
      shamelaPage: 261,
      lessons: [92, 93],
      focus: "علة التحريم (الكيل أو الوزن مع الجنس)، قواعد حل التفاضل والنساء أو حرمتهما، بقاء الأشياء الستة المنصوصة على أصلها، أحكام اللحم بالحيوان والزيت بالزيتون والخبز بالحنطة، ولا ربا بين السيد وعبده ولا مع الحربي في دار الحرب."
    },
    {
      num: "9",
      title: "باب السلم (وختام متعلقات البيع)",
      pages: "اللباب ج ٢، ص ٤٢–٤٦ • القدوري ص ٨٨–٨٩",
      shamelaPage: 266,
      lessons: [94, 95],
      focus: "بيع آجل بعاجل، ما يجوز فيه السلم وما يمتنع، شرائط السلم السبعة عند أبي حنيفة وقبض رأس المال في المجلس، منع التصرف قبل القبض، وملحق في بيع الكلب والسباع وأحكام أهل الذمة في الخمر والخنزير."
    },
    {
      num: "10",
      title: "كتاب الصرف",
      pages: "اللباب ج ٢، ص ٤٧–٥٣ • القدوري ص ٩٠–٩١",
      shamelaPage: 271,
      lessons: [95, 96],
      focus: "مبادلة الأثمان بعضها ببعض، شرط التماثل والتقابض قبل الافتراق، بيع السيف المحلى بالفضة وإناء الفضة، الدراهم المغشوشة والغالب فيها، وبيان حكم الفلوس النافقة والكاسدة عند الكساد."
    }
  ];

  const BUYU_LESSONS_ROADMAP = [
    { lesson: 75, title: "الدرس ٧٥: افتتاح كتاب البيوع والانعقاد", pages: "ج ٢، ص ٣–٤", shamela: 227, summary: "مناسبة تقديم البيوع، تعريف البيع لغة وشرعاً، انعقاده بالإيجاب والقبول بلفظ الماضي وبالتعاطي في النفيس والخسيس." },
    { lesson: 76, title: "الدرس ٧٦: خيار القبول ومجلس العقد والأثمان المطلقة", pages: "ج ٢، ص ٤–٦", shamela: 228, summary: "أحكام مجلس العقد وبطلان الإيجاب بالقيام، المراسلة «والكتاب كالخطاب»، نفي خيار المجلس، والأعواض المشار إليها مقابل الأثمان المطلقة." },
    { lesson: 77, title: "الدرس ٧٧: الأجل وغالب نقد البلد والمكيل والمجازفة", pages: "ج ٢، ص ٦–٧", shamela: 230, summary: "البيع بثمن حال ومؤجل معلوم، انصراف الثمن المطلق إلى غالب نقد البلد، وبيع الطعام والحبوب مكايلة ومجازفة وبإناء أو حجر بعينه." },
    { lesson: 78, title: "الدرس ٧٨: بيع الصبرة والقطيع والزيادة والنقصان", pages: "ج ٢، ص ٧–٩", shamela: 231, summary: "قوله: «ومن باع صبرة طعام كل قفيز بدرهم»، بيع القطيع والثوب مذارعة، وأحكام النقص والزيادة في الصبرة والثوب والأرض." },
    { lesson: 79, title: "الدرس ٧٩: التوابع في الدار والأرض وبيع الثمار", pages: "ج ٢، ص ٩–١١", shamela: 233, summary: "دخول البناء والشجر تبعاً دون الزرع والثمرة إلا بالشرط، بيع الثمرة قبل بدو صلاحها وبعده ووجوب القطع، وبيع الحنطة في سنبلها." },
    { lesson: 80, title: "الدرس ٨٠: أجرة الكيال والتسليم وبداية خيار الشرط", pages: "ج ٢، ص ١١–١٢", shamela: 235, summary: "مفاتيح الأغلاق، أجرة الكيال والناقد والوزان، الترتيب بين تسليم الثمن والمبيع، ومقدمة باب خيار الشرط ومدته عند أبي حنيفة وصاحبيه." },
    { lesson: 81, title: "الدرس ٨١: أثر خيار الشرط في الملك والضمان والموت", pages: "ج ٢، ص ١٢–١٥", shamela: 237, summary: "ضمان المبيع إذا هلك في مدة خيار البائع أو المشتري، الإجازة والفسخ بالحضور والغيبة، بطلان الخيار بالموت، واشتراط الصنعة كخباز وكاتب." },
    { lesson: 82, title: "الدرس ٨٢: باب خيار الرؤية وبيع الأعمى", pages: "ج ٢، ص ١٥–١٧", shamela: 239, summary: "شراء ما لم يُرَ بشرط الإشارة إليه أو إلى مكانه، حدود الرؤية في الصبرة والثوب والدار، وبيع الأعمى وشراؤه وما يسقط به خياره." },
    { lesson: 83, title: "الدرس ٨٣: بيع الفضولي وبداية باب خيار العيب", pages: "ج ٢، ص ١٨–٢٠", shamela: 242, summary: "توقف بيع الفضولي على إجازة المالك، شراء أحد ثوبين، انتفاء الخيار بتجدد الشراء إن بقي على صفته، وضابط العيب في عادة التجار." },
    { lesson: 84, title: "الدرس ٨٤: عيوب الرقيق وموانع الرد بالعيب", pages: "ج ٢، ص ٢٠–٢٢", shamela: 244, summary: "الإباق والسرقة والبول في الفراش في الصغير والكبير، البخر والدفر، حدثان عيب عند المشتري أو الخياطة والصبغ والعتق والأكل." },
    { lesson: 85, title: "الدرس ٨٥: البراءة من العيوب وبداية البيع الفاسد", pages: "ج ٢، ص ٢٣–٢٥", shamela: 247, summary: "الرد بقضاء القاضي وبدونه، شرط البراءة من كل عيب، وتقسيم الممنوع إلى باطل وفاسد ومكروه، وبيع المحرمات وغير المملوك." },
    { lesson: 86, title: "الدرس ٨٦: بيوع الغرر والجهالة والمنابذة والمزابنة", pages: "ج ٢، ص ٢٥–٢٦", shamela: 249, summary: "منع بيع السمك في الماء والطير في الهواء والحمل واللبن في الضرع والصوف وجذع السقف وضربة القانص والمزابنة والملامسة وثوب من ثوبين." },
    { lesson: 87, title: "الدرس ٨٧: الشروط الفاسدة واستثناء الحمل والآجال المجهولة", pages: "ج ٢، ص ٢٧–٢٨", shamela: 251, summary: "شروط العتق والاستخدام والسكنى والقرض والهدية والخياطة، استثناء حمل الجارية، والتأجيل إلى النيروز والحصاد وقدوم الحاج." },
    { lesson: 88, title: "الدرس ٨٨: آثار القبض في الفاسد والبيوع المكروهة", pages: "ج ٢، ص ٢٨–٣١", shamela: 252, summary: "ثبوت الملك بالقبض بإذن البائع ولزوم القيمة، تفريق الصفقة في الجمع، والنهي عن النجش والسوم وتلقي الجلب والبيع عند أذان الجمعة وتفريق الصغيرين." },
    { lesson: 89, title: "الدرس ٨٩: باب الإقالة وأحكامها", pages: "ج ٢، ص ٣١–٣٢", shamela: 255, summary: "جواز الإقالة بمثل الثمن الأول وبطلان الزيادة، كونها فسخاً بين المتعاقدين وبيعاً جديداً لغيرهما، وحكم هلاك الثمن والمبيع." },
    { lesson: 90, title: "الدرس ٩٠: باب المرابحة والتولية وأحكام الخيانة", pages: "ج ٢، ص ٣٣–٣٤", shamela: 257, summary: "شروط المرابحة والتولية، ما يُضم إلى رأس المال بعبارة «قام عليّ بكذا»، وخيارات المشتري عند ظهور الخيانة عند الإمامين ومحمد." },
    { lesson: 91, title: "الدرس ٩١: التصرف قبل القبض وإعادة الكيل والوزن", pages: "ج ٢، ص ٣٤–٣٦", shamela: 258, summary: "منع بيع المنقول قبل قبضه، جواز بيع العقار قبل قبضه عند أبي حنيفة وأبي يوسف، إعادة الكيل والوزن على المشتري الثاني، والتصرف في الثمن." },
    { lesson: 92, title: "الدرس ٩٢: الزيادة والحط وتأجيل الدين وبداية باب الربا", pages: "ج ٢، ص ٣٦–٣٩", shamela: 260, summary: "إلحاق الزيادة والحط بأصل العقد، صحة تأجيل الديون إلا القرض، ومفتتح باب الربا: العلة الربوية وقواعد الحل والحرمة." },
    { lesson: 93, title: "الدرس ٩٣: فروع الربا واشتراط التعيين دون التقابض في غير الصرف", pages: "ج ٢، ص ٣٩–٤١", shamela: 263, summary: "اشتراط التقابض في جنس الأثمان دون غيره، الحنطة بالدقيق، اللحم بالحيوان، الرطب بالتمر، الزيت بالزيتون، الخبز بالحنطة، ودار الحرب." },
    { lesson: 94, title: "الدرس ٩٤: باب السلم وشروطه السبعة", pages: "ج ٢، ص ٤٢–٤٤", shamela: 266, summary: "معنى السلم، ما يجوز السلم فيه وما يمتنع، شرط الوجود إلى المحل، شروط السلم السبعة عند أبي حنيفة، وقبض رأس المال في المجلس." },
    { lesson: 95, title: "الدرس ٩٥: إتمام السلم وأحكام أهل الذمة ومقدمة كتاب الصرف", pages: "ج ٢، ص ٤٥–٤٧", shamela: 269, summary: "السلم في الثياب والآجر، بيع الكلب والسباع، معاملات أهل الذمة في الخمر والخنزير، ومفتتح «كتاب الصرف» وشرط التقابض قبل الافتراق." },
    { lesson: 96, title: "الدرس ٩٦: مسائل الصرف والسيف المحلى والفلوس والغش", pages: "ج ٢، ص ٤٨–٥٣", shamela: 272, summary: "المنع من التصرف في ثمن الصرف قبل قبضه، السيف المحلى وإناء الفضة، المغشوش الغالب فضته أو غشه، وحكم كساد الفلوس والدراهم." }
  ];

  const BUYU_QAWAID_LINKS = [
    {
      ruleId: "q_2",
      maxim: "«العبرة في العقود للمقاصد والمعاني، لا للألفاظ والمباني»",
      source: "القاعدة ٢ (المادة ٣، ص ٨)",
      lubabLink: "يرتبط بتقرير الميداني في مفتتح البيوع (ج ٢، ص ٣–٤؛ الدرس ٧٥–٧٦) من انعقاد البيع بألفاظ «رضيت» و«أعطيتك بكذا» وبالتعاطي في النفيس والخسيس لأن المعنى هو المعتبر في العقود لتحقق المراضاة."
    },
    {
      ruleId: "q_68",
      maxim: "«الكتاب كالخطاب»",
      source: "القاعدة ٦٨ (المادة ٦٩، ص ٣٠٢)",
      lubabLink: "أوردها الميداني بنصها الحرفي في شرح مجلس العقد (اللباب ج ٢، ص ٤؛ الدرس ٧٦): «والكتاب كالخطاب، وكذا الإرسال حتى اعتبر مجلس بلوغ الكتاب وأداء الرسالة»."
    },
    {
      ruleId: "q_46",
      maxim: "«التابع تابع» • «التابع لا يفرد بالحكم ما لم يصر مقصوداً» • «من ملك شيئاً ملك ما هو من ضروراته»",
      source: "القواعد ٤٦–٤٨ (المواد ٤٧–٤٩، ص ٢٠٦–٢١٤)",
      lubabLink: "تُبنى عليها فروع اللباب في دخول البناء والشجر ومفاتيح الأغلاق في البيع بلا تسمية (ج ٢، ص ٩–١١؛ الدروس ٧٨–٨٠)، وكون الوصف لا يقابله ثمن إلا بإفراده (ص ٨)، وامتناع بيع الجذع في السقف أو استثناء الحمل منفرداً (ص ٢٥–٢٧؛ الدروس ٨٦–٨٧)."
    },
    {
      ruleId: "q_43",
      maxim: "«العادة محكمة» • «المعروف بين التجار كالمشروط بينهم» • «التعيين بالعرف كالتعيين بالنص»",
      source: "القواعد ٣٥ و٤٣–٤٤ (المواد ٣٦، ٤٤–٤٥، ص ١٧٢، ١٩٢–١٩٤)",
      lubabLink: "تنضبط بها عدة أبواب في نص القدوري وشرحه: صرف الثمن المطلق لغالب نقد البلد (ج ٢، ص ٦؛ الدرس ٧٧)، تعريف العيب بما يوجب نقصان الثمن في عادة التجار (ص ١٩؛ الدرس ٨٣)، إلحاق أجرة الصباغ والحمل برأس مال المرابحة (ص ٣٣؛ الدرس ٩٠)، وردّ ما لم يُنص عليه في الربا إلى عادات الناس (ص ٣٨؛ الدرس ٩٢)."
    },
    {
      ruleId: "q_14",
      maxim: "«ما ثبت على خلاف القياس فغيره لا يقاس عليه»",
      source: "القاعدة ١٤ (المادة ١٥، ص ١٠٤)",
      lubabLink: "يُعلل بها اللباب اقتصار مدة خيار الشرط عند أبي حنيفة على ثلاثة أيام فما دونها لثبوته على خلاف القياس بالنص (ج ٢، ص ١٢؛ الدرس ٨٠)، وقصر المنع عن التفريق بين المملوكين على القرابة المحرمة للرحم لا كل محرم (ج ٢، ص ٣١؛ الدرس ٨٨)."
    },
    {
      ruleId: "q_95",
      maxim: "«لا يجوز لأحد أن يتصرف في ملك الغير بلا إذنه»",
      source: "القاعدة ٩٥ (المادة ٩٦، ص ٤١٤)",
      lubabLink: "توضح توقف بيع الفضولي على إجازة المالك مع بقاء الأربعة (ج ٢، ص ١٨؛ الدرس ٨٣)، وفساد شرط ترك الثمرة على النخل لأن فيه شغل ملك الغير بغير رضا (ج ٢، ص ١٠؛ الدرس ٧٩)."
    },
    {
      ruleId: "q_84",
      maxim: "«الخراج بالضمان» • «الغرم بالغنم»",
      source: "القاعدتان ٨٤ و٨٦ (المادتان ٨٥ و٨٧، ص ٣٨٢، ٣٩٠)",
      lubabLink: "يظهران في أحكام ضمان المبيع أثناء خيار الشرط للمشتري أو البائع (ج ٢، ص ١٣؛ الدرس ٨١)، وفي تعليل منع بيع المنقول قبل قبضه لما فيه من غرر انفساخ العقد بالهلاك قبل انتقال الضمان التام (ج ٢، ص ٣٤–٣٥؛ الدرس ٩١)."
    }
  ];

  const BUYU_EDUCATIONAL_EXAMPLES = [
    {
      title: "١. التعاقد بالمراسلة وخيار المجلس",
      scenario: "أرسل تاجر رسالة مكتوبة أو إلكترونية موثقة إلى آخر يعرض عليه شراء بضاعة معينة بمبلغ محدد.",
      ruling: "ينعقد البيع إذا قبل المرسل إليه في «مجلس بلوغ الكتاب» أو أداء الرسالة، ولو تغيّر المكان أو تفرقا بعد انعقاد الإيجاب والقبول فالعقد لازم ولا يثبت في المذهب الحنفي «خيار المجلس» بعد تمام القبول؛ غير أن انصراف المخاطَب أو اشتغاله بعمل آخر قبل القبول يبطل الإيجاب (انظر: اللباب ج ٢، ص ٤ — الدرس ٧٦)."
    },
    {
      title: "٢. التفاوت في بيع الكيل مقابل بيع الذرع",
      scenario: "باع كومة قمح على أنها ١٠٠ صاع بـ ١٠٠٠ دينار فظهرت ٩٠ صاعاً، وفي صفقة أخرى باع قطعة أرض على أنها ١٠٠ ذراع بـ ١٠٠٠ دينار فظهرت ٩٠ ذراعاً (دون تفصيل ثمن كل ذراع).",
      ruling: "في كومة القمح (المثلي الموزون أو المكيل): يتخير المشتري بين فسخ البيع أو أخذ الموجود بحصته (٩٠ صاعاً بـ ٩٠٠ دينار) لأن المقدار أصل يقابله الثمن. أما في الأرض دون تقسيط الثمن على الذرعان: فالذرع وصف تابع لا يقابله جزء مستقل من الثمن، فيتخير المشتري بين فسخ العقد أو أخذها بكل الثمن (١٠٠٠ دينار) ما لم يقل البائع: «كل ذراع بعشرة» (اللباب ج ٢، ص ٨–٩ — الدرس ٧٨)."
    },
    {
      title: "٣. التوابع في بيع الدار والبستان",
      scenario: "اشترى شخص منزلاً وبستاناً متصلاً به دون أن ينص في العقد على الأبواب والمفاتيح والأشجار، وكان في البستان ثمار قائمة على الشجر ومحصول قمح مزروع.",
      ruling: "يدخل البناء ومفاتيح الأغلاق والأشجار تبعاً في البيع وإن لم يُسمّها العقد لأنها متصلة للبقاء والقرار، أما الزرع والثمرة البارزة على الشجر فلا يدخلان في البيع إلا إذا اشترطهما المشتري، ويُؤمر البائع بقطع الثمر وتسليم الشجر مفرّغاً للمشتري (اللباب ج ٢، ص ٩–١١ — الدروس ٧٩–٨٠)."
    },
    {
      title: "٤. موانع الرد بخيار العيب",
      scenario: "اشترى شخص قماشاً ففصّله وخاطه ثوباً، ثم اكتشف به عيباً قديماً كان عند البائع.",
      ruling: "يمتنع رد القماش بعد الخياطة أو الصباغة لأن صنع المشتري أحدث فيه تغييراً متصلاً، ويكون حق المشتري في هذه الحال هو الرجوع على البائع بنقصان قيمة العيب (الفرق بين قيمته سالماً ومعيباً) دون أن يأخذ البائع الثوب المخيط (اللباب ج ٢، ص ٢١ — الدرس ٨٤)."
    },
    {
      title: "٥. حساب رأس المال والصدق في المرابحة",
      scenario: "اشترى تاجر قماشاً بـ ١٠٠ درهم، ودفع للصبّاغ ٢٠ درهماً، ولدفع أجرة حفظ البضاعة في المستودع ١٠ دراهم، ثم أراد بيعه مرابحة بربح ١٠٪.",
      ruling: "يجوز له إلحاق أجرة الصباغة والقصارة والطراز والحمل برأس المال لأنها تزيد في العين أو القيمة عرفاً، ولا يدخل كراء بيت الحفظ (لأنه لا يزيد في العين ولا القيمة)؛ كما يجب عليه في صيغة الإخبار أن يقول: «قام عليّ بـ ١٢٠»، ولا يقول: «اشتريته بـ ١٢٠» احترازاً من الكذب وخيانة المرابحة (اللباب ج ٢، ص ٣٣–٣٤ — الدرس ٩٠)."
    },
    {
      title: "٦. مبادلة العملات والذهب والمكيلات",
      scenario: "أراد صائغ مبادلة ١٠٠ غرام من الذهب المصاغ الخالص بـ ١١٠ غرامات من الذهب الخام غير المصاغ، أو مبادلة عملة ذهبية بفضية إلى أجل.",
      ruling: "يحرم مبادلة الذهب بالذهب متفاضلاً وإن اختلفا في الجودة والصياغة لأن الجودة لا قيمة لها عند مقابلة الجنس الربوي بجنسه ويشترط التماثل والتقابض؛ أما مبادلة الذهب بالفضة فيجوز فيها التفاضل لاختلاف الجنس، ولكن يجب فيها التقابض في المجلس ويحرم التأجيل؛ فإن افترقا قبل قبض العوضين بطل عقد الصرف (اللباب ج ٢، ص ٣٧، ٤٧ — الدروس ٩٢، ٩٥)."
    }
  ];

  function renderBuyuSectionCard(id, num, title, bodyHtml) {
    return `
      <section class="buyu-section-card" id="${id}">
        <h4 class="buyu-section-heading">
          <span><span class="buyu-section-num">${num}</span>${title}</span>
        </h4>
        ${bodyHtml}
      </section>
    `;
  }

  function renderBuyuQawaidHtml(lessonNum) {
    return `
      <div class="buyu-layer-pedagogical">
        <span class="buyu-layer-label">💡 إيضاح الربط الفقهي</span>
        <p class="buyu-prose-text">القواعد التالية مأخوذة بنصوصها من كتاب «قواعد الفقه الحنفي» (شرح القواعد الفقهية للزرقا — الشاملة 6330) أو مذكورة بعبارتها في «اللباب»، وقد اقتصرنا على ما يتصل مباشرة بنصوص «كتاب البيوع» في مختصر القدوري وشرحه دون تكلّف.</p>
      </div>
      <div class="buyu-qawaid-list">
        ${BUYU_QAWAID_LINKS.map(item => `
          <div class="buyu-qaida-row">
            <div class="buyu-qaida-head">
              <span class="buyu-qaida-maxim">${item.maxim}</span>
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <span class="tag">${item.source}</span>
                <button type="button" class="buyu-lesson-jump-btn" onclick="openQaidahCard('${item.ruleId}', ${lessonNum}, '${item.lubabLink.replace(/'/g, "\\'")}')">📐 بطاقة القاعدة ↗</button>
              </div>
            </div>
            <p class="buyu-prose-text">${item.lubabLink}</p>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderBuyuExamplesHtml() {
    return `
      <div class="buyu-layer-pedagogical">
        <span class="buyu-layer-label">💡 تنبيه منهجي</span>
        <p class="buyu-prose-text">الأمثلة الآتية <strong>أمثلة تعليمية توضيحية</strong> مصاغة لتقريب مسائل «مختصر القدوري» وشرحه «اللباب» وتطبيقها، وليست نصوصاً حرفية من الكتاب.</p>
      </div>
      <div class="buyu-examples-grid">
        ${BUYU_EDUCATIONAL_EXAMPLES.map(ex => `
          <div class="buyu-example-card">
            <span class="buyu-example-badge">[مثال تعليمي توضيحي — Учебный пример]</span>
            <h5 class="buyu-mini-card-title">${ex.title}</h5>
            <p class="buyu-prose-text"><strong>الصورة:</strong> ${ex.scenario}</p>
            <p class="buyu-prose-text"><strong>التخريج الفقهي على اللباب:</strong> ${ex.ruling}</p>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderBuyuTopicMapHtml(currentLessonNum) {
    return `
      <div class="buyu-layer-pedagogical">
        <span class="buyu-layer-label">💡 خريطة الانتقال بين دروس البيوع</span>
        <p class="buyu-prose-text">يمتد «كتاب البيوع» (بما فيه باب الربا والسلم وكتاب الصرف) عبر <strong>٢٢ درساً</strong> من <strong>الدرس ٧٥</strong> إلى <strong>الدرس ٩٦</strong>. اضغط على زر أي درس للانتقال المباشر إلى فيديوه ومواده داخل الدورة، أو افتح صفحته في المكتبة الشاملة:</p>
      </div>
      <div class="buyu-map-table-wrap">
        <table class="buyu-data-table">
          <thead>
            <tr>
              <th>الانتقال للدرس</th>
              <th>الموضوع المقرر في القدوري واللباب</th>
              <th>الجزء والصفحة في اللباب</th>
            </tr>
          </thead>
          <tbody>
            ${BUYU_LESSONS_ROADMAP.map(row => {
              const isCur = Number(currentLessonNum) === row.lesson;
              return `
                <tr>
                  <td>
                    <button type="button" class="buyu-lesson-jump-btn ${isCur ? "is-current" : ""}" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${row.lesson}, true, true);">
                      ▶ ${row.title}
                    </button>
                  </td>
                  <td>${row.summary}</td>
                  <td style="white-space:nowrap;">
                    <div>${row.pages}</div>
                    <a href="https://shamela.ws/book/21496/${row.shamela}" target="_blank" rel="noopener noreferrer" class="buyu-citation-link">الشاملة (ص ${row.shamela}) ↗</a>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  const LUBAB_LESSON_76_SELFCHECK = [
    {
      title: "الحالة ١: التراجع عن البيع داخل الدكان بعد تمام الإيجاب والقبول",
      qAr: "أَوْجَبَ البائعُ بقوله: «بِعْتُكَ هذا الثوبَ بألفٍ»، فقال المشتري في المجلس: «قَبِلْتُ» أو «اشْتَرَيْتُ». وبعد دقيقةٍ وقبل قيامهما أو قبض الثوب قال المشتري: «ندمتُ وأريد الفسخَ الآن بمفردي». فهل يُجبَر البائع على الفسخ في المذهب الحنفي؟",
      qRu: "Кейс 1: Продавец сказал «продал за 1000», покупатель ответил «купил», а через минуту, ещё не выходя из лавки и не получив товар, передумал и требует расторжения в одностороннем порядке. Обязан ли продавец согласиться?",
      aAr: "لا يُجبَر البائع على الفسخ؛ لأن البيعَ لَزِمَ بمجرّد تطابُق الإيجاب والقبول في المجلس («وإذا حصل الإيجاب والقبول لزم البيع ولا خيار لواحدٍ منهما» — اللباب ٢/ ٤)، ولا يثبت في المذهب الحنفي «خيار المجلس» بعد تمام العقد، وإنما يرتفع العقد بالتراضي («الإقالة») أو لسببٍ مستقلّ كالعيب أو عدم الرؤية أو خيار الشرط المتّفَق عليه.",
      aRu: "Нет, договор стал обязательным (лязим) сразу после совпадения иджаба и кабуля в сессии (Аль-Любаб, 2/4). У ханафитов нет «хияр аль-маджлис» после акцепта; расторгнуть сделку можно только по обоюдному согласию (икаля) либо при наличии хияр аш-шарт, ру'я или 'айб."
    },
    {
      title: "الحالة ٢: قبول رسالةٍ تجاريةٍ بعد الانصراف إلى أعمال أخرى",
      qAr: "أرسل التاجر خطاباً موثّقاً يعرض فيه بيع بضاعةٍ بسعرٍ محددٍ. قرأ المرسَلُ إليه الخطابَ وقت وصوله، لكنه لم يُجِبْ واشتغل بأمورٍ أخرى خارجةٍ عن العقد ساعاتٍ، ثم كتب في المساء: «قبلتُ». فهل ينعقد البيع بذلك القبول؟",
      qRu: "Кейс 2: Купец прислал письмо с офертой. Адресат прочёл его, но сразу не ответил, занялся другими делами на несколько часов, а вечером написал «согласен». Заключён ли договор?",
      aAr: "لا ينعقد البيعُ بهذا القبول المتأخّر؛ لأن «الكتاب كالخطاب» (اللباب ٢/ ٤؛ المجلة م/ ٦٩)، فيُعتبَر «مجلسُ بلوغ الكتاب» هو مجلس العقد. ولما اشتغل المخاطَب بعملٍ آخر يدلّ على الإعراض قبل القبول، بَطَلَ الإيجابُ السابق واحتاج الطرفان إلى إيجابٍ وقبولٍ جديدين.",
      aRu: "Нет, договор не заключён. По правилу «الكتاب كالخطاب» (Аль-Любаб, 2/4; Маджалла, ст. 69) сессией договора считается сессия прочтения письма/сообщения. Отвлечение адресата на посторонние дела до ответа является знаком отказа (и'рад) и аннулирует оферту."
    },
    {
      title: "الحالة ٣: التمييز بين العِوض المُشار إليه والثمن المطلق في الذمة",
      qAr: "قارن بين مسألتين: (أ) باع صُبْرة قمحٍ حاضرةٍ مُشارٍ إليها بمئةٍ من الدراهم الحاضرةِ المُشارِ إليها جزافاً من غير كيلٍ ولا وزنٍ؛ (ب) باع ثوباً «بمئة درهمٍ» مطلقةً في بلدةٍ تتعامل بنوعين من الدراهم مختلفي القيمة ومُتساويَين في الرواج دون تعيين أحدهما. ما حكم كلِّ عقدٍ؟",
      qRu: "Кейс 3: Сравните: (а) продажа наличной указанной кучи пшеницы за указанную наличную сумму монет «на глаз» без взвешивания; (б) продажа «за 100 дирхамов» без уточнения вида в городе, где в равном ходу два разных по цене дирхама.",
      aAr: "في (أ): البيعُ صحيحٌ جائزٌ لأن العِوضين مشارٌ إليهما من غير جنسين ربويّين، والإشارة ترفع الجهالة المفضية للمنازعة («والأعواض المشار إليها لا يحتاج إلى معرفة مقدارها... ما لم يكن ربوياً قوبل بجنسه» — اللباب ٢/ ٥). وفي (ب): البيعُ فاسدٌ لأن المئةَ «ثمنٌ مطلقٌ» في الذمة لم يُعرفْ صفتُه عند اختلاف النقود مالياً وتساويها رواجاً، إلا أن يبيّن أحدَها في المجلس (اللباب ٢/ ٦).",
      aRu: "В (а) сделка действительна: оба встречных имущества указаны в наличии (аль-а'вад аль-мушар илейха) и относятся к разным родам, поэтому указание снимает неопределённость (Аль-Любаб, 2/5). В (б) сделка порочна (фасид), так как 100 дирхамов — абсолютная цена в обязательстве без указания вида при равноходовых разных валютах, если вид не уточнён в сессии (Аль-Любаб, 2/6)."
    }
  ];

  function buildLubabLesson76AnalysisHtml() {
    const termsHtml = LUBAB_LESSON_76_TERMS.map(item => `
      <div class="buyu-mini-card">
        <div class="buyu-mini-card-title" dir="rtl">${item.term}</div>
        <p class="buyu-prose-text" dir="rtl">${item.def}</p>
        <p class="l76-ru-sub" dir="ltr">${item.ru}</p>
      </div>
    `).join("");

    const rulesRows = [
      {
        topicAr: "خِيَارُ الْقَبُولِ مُقَابِلَ خِيَارِ الْمَجْلِسِ",
        ruleAr: "للمُخاطَب بالإيجاب الخيارُ ما دام في مجلس العقد، وللموجِب الرجوعُ قبل القبول. فإذا قَبِل لزم البيعُ فوراً ولا خيارَ مجلسٍ عند الحنفية.",
        ruleRu: "Хияр аль-кабуль есть до акцепта; как только звучит «кабуль», сделка становится обязательной и хияр аль-маджлис отсутствует."
      },
      {
        topicAr: "الْقِيَامُ وَالْإِعْرَاضُ قَبْلَ الْقَبُولِ",
        ruleAr: "أيُّهما قام من المجلس (ولو لم يذهب بعيداً) أو اشتغل بعملٍ آخر يدلّ على الإعراض قبل القبول بَطَلَ الإيجابُ، ولا ينفعه القبول بعده.",
        ruleRu: "Вставание с сессии либо занятие посторонним делом до акцепта аннулирует оферту (баталь аль-иджаб)."
      },
      {
        topicAr: "اسْتِيعَابُ الْقَبُولِ لِلْإِيجَابِ",
        ruleAr: "يشترط قبولُ كلِّ المبيع بكلِّ الثمن، ولا يصحّ تبعيض الصفقةِ بقبول البعض بحصته إلا إذا فُصِّل ثمنُ كلِّ واحدٍ على حدة.",
        ruleRu: "Акцепт должен охватывать весь предмет за всю цену; дробление сделки без раздельной цены недействительно."
      },
      {
        topicAr: "الْكِتَابُ كَالْخِطَابِ وَالْإِرْسَالُ",
        ruleAr: "تنعقد الصفقاتُ بالمراسلة وتبليغِ الرسول، والمعتبر فيهما مجلسُ بلوغِ الكتاب وأداءِ الرسالة (اللباب ٢/ ٤؛ المجلة م/ ٦٩).",
        ruleRu: "Переписка и посылка представителя действительны: точкой отсчёта сессии является момент прочтения/передачи послания."
      },
      {
        topicAr: "الْأَعْوَاضُ الْمُشَارُ إِلَيْهَا وَالْأَثْمَانُ الْمُطْلَقَةُ",
        ruleAr: "المُشار إليه الحاضرُ يصحّ دون تقديرٍ ما لم يكن ربوياً بجنسه؛ أمّا الثمنُ المطلقُ في الذمة فيشترط علمُه قدراً وصِفةً وإلا فسد للجهالة.",
        ruleRu: "Наличной указанной вещи не нужна мера (кроме однородного риба); абстрактная цена в долг требует точного количества и вида."
      }
    ].map(r => `
      <tr>
        <td><strong>${r.topicAr}</strong></td>
        <td>
          <div dir="rtl">${r.ruleAr}</div>
          <div class="l76-ru-sub" dir="ltr">${r.ruleRu}</div>
        </td>
      </tr>
    `).join("");

    const trapsHtml = [
      {
        titleAr: "١. الخَلْطُ بَيْنَ خِيَارِ الْقَبُولِ وَخِيَارِ الْمَجْلِسِ",
        bodyAr: "يظنّ البعض أن بقاء المتبايعين جالسين في المكان بعد «قَبِلْتُ» يبيح لكلٍّ منهما فسخ البيع متى شاء. الصواب في المذهب الحنفي أن الحديثَ محمولٌ على خيار القبول وتفرّق الأقوال، لا على الفسخ بعد تمام العقد (اللباب ٢/ ٤–٥).",
        bodyRu: "Ошибка: думать, что пока стороны не вышли из помещения после слов «купил», сделку можно расторгнуть в одностороннем порядке. У ханафитов договор становится обязательным в момент акцепта."
      },
      {
        titleAr: "٢. تَعْمِيمُ جَوَازِ الْإِشَارَةِ عَلَى الرِّبَوِيِّ بِجِنْسِهِ",
        bodyAr: "قول القدوري «والأعواض المشار إليها لا يحتاج إلى معرفة مقدارها» مقصورٌ على غير الربويِّ بجنسه؛ فلو باع كومة حنطةٍ مشاراً إليها بكومة حنطةٍ مشارٍ إليها جزافاً لم يجز لاحتمال التفاضل الربوي (اللباب ٢/ ٥؛ النهاية ١٣/ ٢٢).",
        bodyRu: "Ошибка: продавать «на глаз» (без взвешивания/отмеривания) однородные рибавийские товары друг за друга. Указание рукой здесь не спасает от вероятности ростовщического перевеса (риба аль-фадль)."
      },
      {
        titleAr: "٣. قَبُولُ نِصْفِ الصَّفْقَةِ بِغَيْرِ تَفْصِيلٍ",
        bodyAr: "إذا قال: «أبيعك هذين الثوبين بمئتين» فقال المشتري: «أخذتُ أحدَهما بمئةٍ»، لم ينعقد العقد؛ لأن الموجِب لم يرضَ بتبعيض الصفقة ما لم يُفْرِد ثمنَ كلِّ ثوبٍ عند الإيجاب (اللباب ٢/ ٤).",
        bodyRu: "Ошибка: принимать только часть неделимой оферты («возьму один из двух за половину цены»), если продавец изначально не указал отдельную цену за каждую вещь."
      },
      {
        titleAr: "٤. قَصْرُ بُطْلَانِ الْإِيجَابِ عَلَى الْخُرُوجِ مِنَ الدَّارِ",
        bodyAr: "لا يُشترط لبطلان الإيجاب ذهابُ أحدِهما من المكان كله؛ بل يكفي القيامُ قبل القبول أو الاشتغالُ بحديثٍ أو عملٍ أجنبيٍّ يدل على الإعراض (الفتح والنهر في اللباب ٢/ ٤).",
        bodyRu: "Ошибка: считать, что оферта действует до физического ухода с места. В ханафитском праве даже вставание или явное переключение на постороннее занятие до акцепта обнуляет иджаб."
      }
    ].map(t => `
      <div class="l76-trap-card">
        <div class="buyu-mini-card-title" dir="rtl">${t.titleAr}</div>
        <p class="buyu-prose-text" dir="rtl">${t.bodyAr}</p>
        <p class="l76-ru-sub" dir="ltr">${t.bodyRu}</p>
      </div>
    `).join("");

    const selfCheckHtml = LUBAB_LESSON_76_SELFCHECK.map((sc, idx) => `
      <details class="l76-selfcheck-item">
        <summary class="l76-selfcheck-summary">
          <div style="flex:1 1 auto;">
            <div class="l76-selfcheck-title">${sc.title}</div>
            <p class="buyu-prose-text" dir="rtl" style="margin:4px 0;">${sc.qAr}</p>
            <p class="l76-ru-sub" dir="ltr" style="margin:0;">${sc.qRu}</p>
          </div>
          <span class="btn btn-outline btn-xs l76-selfcheck-toggle-badge">🔍 عرض الجواب والتعليل ▾</span>
        </summary>
        <div class="l76-selfcheck-answer">
          <div class="buyu-layer-label" style="color:var(--primary);">✅ الجواب وفق المذهب الحنفي (اللباب ٢/ ٤–٦)</div>
          <p class="buyu-prose-text" dir="rtl" style="margin:4px 0 6px;">${sc.aAr}</p>
          <p class="l76-ru-sub" dir="ltr" style="margin:0;">${sc.aRu}</p>
        </div>
      </details>
    `).join("");

    return `
      <div class="lubab-buyu-body" id="lubabLesson76Body">
        <div class="majallah-buyu-inline-bar" style="margin:0 0 12px 0;">
          <span>⚖️ <strong>الربط بالمجلة والتنقل:</strong> يوافق هذا الدرس «الفصل الثالث: في حق مجلس البيع» (المادة ١٨١+) و«الكتاب كالخطاب» (المادة ٦٩) في «كتاب البيوع».</span>
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <button type="button" class="btn btn-gold btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(134, 'index', 'book_1');">
              ⚖️ مجلة الأحكام: كتاب البيوع (المواد ١٠١–٤٠٣) ↩
            </button>
            <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(134, 'turath', 'book_1');">
              🌐 مجلس البيع في تراث (ص ١٣٤)
            </button>
            <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(75, false, true);">
              ➡ الدرس ٧٥ (النظرة العامة)
            </button>
            <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(77, false, true);">
              الدرس ٧٧ ⬅
            </button>
          </div>
        </div>

        <nav class="buyu-toc-pills" aria-label="أقسام شرح الدرس ٧٦">
          <a href="#l76-sec-matn" class="buyu-toc-link">١. المتن الأصيل وموضعه</a>
          <a href="#l76-sec-terms" class="buyu-toc-link">٢. المصطلحات والمفاهيم</a>
          <a href="#l76-sec-rules" class="buyu-toc-link">٣. القواعد والفروق الحنفية</a>
          <a href="#l76-sec-traps" class="buyu-toc-link">٤. اللوافت والأخطاء الشائعة</a>
          <a href="#l76-sec-check" class="buyu-toc-link">٥. اختبار ذاتي (٣ مسائل)</a>
        </nav>

        ${renderBuyuSectionCard("l76-sec-matn", "١", "النص الأصيل لمختصر القدوري واللباب (ج ٢، ص ٤–٦)", `
          <div class="buyu-layer-matn">
            <span class="buyu-layer-label">📜 متن مختصر القدوري (ص ٧٨) • شرح اللباب (ج ٢، ص ٤–٥)</span>
            <p class="buyu-quote-text" dir="rtl">«وَإِذَا أَوْجَبَ أَحَدُ الْمُتَعَاقِدَيْنِ الْبَيْعَ فَالْآخَرُ بِالْخِيَارِ: إِنْ شَاءَ قَبِلَ فِي الْمَجْلِسِ وَإِنْ شَاءَ رَدَّهُ، وَأَيُّهُمَا قَامَ مِنَ الْمَجْلِسِ قَبْلَ الْقَبُولِ بَطَلَ الْإِيجَابُ. وَإِذَا حَصَلَ الْإِيجَابُ وَالْقَبُولُ لَزِمَ الْبَيْعُ وَلَا خِيَارَ لِوَاحِدٍ مِنْهُمَا إِلَّا مِنْ عَيْبٍ أَوْ عَدَمِ رُؤْيَةٍ. وَالْأَعْوَاضُ الْمُشَارُ إِلَيْهَا لَا يُحْتَاجُ إِلَى مَعْرِفَةِ مِقْدَارِهَا فِي جَوَازِ الْبَيْعِ، وَالْأَثْمَانُ الْمُطْلَقَةُ لَا تَصِحُّ إِلَّا أَنْ تَكُونَ مَعْرُوفَةَ الْقَدْرِ وَالصِّفَةِ.»</p>
            <p class="l76-ru-sub" dir="ltr"><strong>Суть урока 76 (Аль-Любаб, т. 2, с. 4–6):</strong> Ханафитская концепция сессии договора (маджлис аль-'акд), право выбора акцепта и его утрата при вставании/отвлечении, заключение сделки по переписке («письмо подобно устному обращению»), отрицание хияр аль-маджлис после акцепта и разграничение между указанными в наличии благами и невыделенными (абстрактными) ценами.</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
              <a class="buyu-citation-link" href="https://shamela.ws/book/21496/228" target="_blank" rel="noopener noreferrer">🌐 اللباب (ج ٢، ص ٤ • الشاملة ٢٢٨) ↗</a>
              <a class="buyu-citation-link" href="https://app.turath.io/book/21496?page=228" target="_blank" rel="noopener noreferrer">📚 منصة تراث (ص ٢٢٨) ↗</a>
              <a class="buyu-citation-link" href="https://shamela.ws/book/11820/589" target="_blank" rel="noopener noreferrer">📖 الهداية (٣/ ٢٣ • الشاملة ٥٨٩) ↗</a>
            </div>
          </div>
        `)}

        ${renderBuyuSectionCard("l76-sec-terms", "٢", "المفاهيم والمصطلحات المفتاحية (بالتشكيل والشرح الروسي)", `
          <div class="buyu-concepts-grid">${termsHtml}</div>
        `)}

        ${renderBuyuSectionCard("l76-sec-rules", "٣", "القواعد والضوابط والفروق الحاكمة في الدرس ٧٦", `
          <div class="buyu-chapters-table-wrap">
            <table class="buyu-data-table">
              <thead>
                <tr>
                  <th style="width:28%;">المحور الفقهي</th>
                  <th>الضابط المعتمد في «اللباب» وتوضيحه بالروسية</th>
                </tr>
              </thead>
              <tbody>${rulesRows}</tbody>
            </table>
          </div>
          <div style="margin-top:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <span class="muted-sm">قاعدة متصلة مباشرة بالدرس:</span>
            <button type="button" class="buyu-lesson-jump-btn" onclick="openQaidahCard('q_68', 76, 'أوردها الميداني بنصها الحرفي في شرح مجلس العقد (اللباب ج ٢، ص ٤؛ الدرس ٧٦): «والكتاب كالخطاب، وكذا الإرسال حتى اعتبر مجلس بلوغ الكتاب وأداء الرسالة».')">
              📐 القاعدة ٦٨: «الْكِتَابُ كَالْخِطَابِ» (المجلة م/ ٦٩) ↗
            </button>
          </div>
        `)}

        ${renderBuyuSectionCard("l76-sec-traps", "٤", "اللَّوَافِتُ وَالْمَزَالِقُ الشَّائِعَةُ (Ловушки и частые ошибки)", `
          <div class="buyu-examples-grid">${trapsHtml}</div>
        `)}

        ${renderBuyuSectionCard("l76-sec-check", "٥", "اختبار ذاتي قصير: ٣ مسائل تطبيقية (Мини-самопроверка)", `
          <div class="l76-selfcheck-list">${selfCheckHtml}</div>
        `)}
      </div>
    `;
  }

  function buildStructuredLubabLessonHtml(lessonNum, data) {
    const esc = (s) => String(s || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));
    const n = parseInt(lessonNum, 10) || 77;
    const turathTargetPage = data.majallahTurathPage || 85;
    const isPostBuyu = Boolean(data.isPostBuyuTransition);

    const termsHtml = (data.terms || []).map(item => `
      <div class="buyu-mini-card">
        <div class="buyu-mini-card-title" dir="rtl">${esc(item.term)}</div>
        <p class="buyu-prose-text" dir="rtl">${esc(item.def)}</p>
        <p class="l76-ru-sub" dir="ltr">${esc(item.ru)}</p>
      </div>
    `).join("");

    const rulesRows = (data.rulesTable || []).map(r => `
      <tr>
        <td><strong>${esc(r.topicAr)}</strong></td>
        <td>
          <div dir="rtl">${esc(r.ruleAr)}</div>
          <div class="l76-ru-sub" dir="ltr">${esc(r.ruleRu)}</div>
        </td>
      </tr>
    `).join("");

    const trapsHtml = (data.traps || []).map(t => `
      <div class="l76-trap-card">
        <div class="buyu-mini-card-title" dir="rtl">${esc(t.titleAr)}</div>
        <p class="buyu-prose-text" dir="rtl">${esc(t.bodyAr)}</p>
        <p class="l76-ru-sub" dir="ltr">${esc(t.bodyRu)}</p>
      </div>
    `).join("");

    const selfCheckHtml = (data.selfCheck || []).map(sc => `
      <details class="l76-selfcheck-item">
        <summary class="l76-selfcheck-summary">
          <div style="flex:1 1 auto;">
            <div class="l76-selfcheck-title">${esc(sc.title)}</div>
            <p class="buyu-prose-text" dir="rtl" style="margin:4px 0;">${esc(sc.qAr)}</p>
            <p class="l76-ru-sub" dir="ltr" style="margin:0;">${esc(sc.qRu)}</p>
          </div>
          <span class="btn btn-outline btn-xs l76-selfcheck-toggle-badge">🔍 عرض الجواب والتعليل ▾</span>
        </summary>
        <div class="l76-selfcheck-answer">
          <div class="buyu-layer-label" style="color:var(--primary);">✅ الجواب وفق المذهب الحنفي (اللباب)</div>
          <p class="buyu-prose-text" dir="rtl" style="margin:4px 0 6px;">${esc(sc.aAr)}</p>
          <p class="l76-ru-sub" dir="ltr" style="margin:0;">${esc(sc.aRu)}</p>
        </div>
      </details>
    `).join("");

    const customMajallahLinks = Array.isArray(data.majallahLinks) && data.majallahLinks.length ? data.majallahLinks : null;
    const primaryMajallahLink = customMajallahLinks ? (customMajallahLinks.find(l => l.primary) || customMajallahLinks[0]) : null;

    const navBarHtml = isPostBuyu ? `
      <div class="majallah-buyu-inline-bar" style="margin:0 0 12px 0;">
        <span>⚖️ <strong>${esc(data.majallahNoteAr)}</strong></span>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <button type="button" class="btn btn-gold btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(390, 'index', 'book_1');">
            ⚖️ مجلة الأحكام: كتاب البيوع والصرف (المواد ١٠١–٤٠٣) ↩
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(851, 'index', 'book_5');">
            ⚖️ مجلة الأحكام: كتاب الرهن (المواد ٧٠١–٧٦١) ↩
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(403, 'index', 'book_2');">
            ⚖️ مجلة الأحكام: كتاب الإجارات — ربط الفهرس (المواد ٤٠٤–٦١١) ↩
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(96, false, true);">
            ➡ الدرس ٩٦ (مسائل الصرف)
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(98, false, true);">
            الدرس ٩٨ ⬅
          </button>
        </div>
      </div>
    ` : customMajallahLinks ? `
      <div class="majallah-buyu-inline-bar" style="margin:0 0 12px 0;">
        <span>⚖️ <strong>الربط بمجلة الأحكام والتنقل:</strong> ${esc(data.majallahNoteAr)}</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          ${customMajallahLinks.map(lk => `
            <button type="button" class="btn ${lk.primary ? "btn-gold" : "btn-outline"} btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${Number(lk.page) || turathTargetPage}, 'index', '${esc(lk.id)}');">
              ${esc(lk.label)}
            </button>
          `).join("")}
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${turathTargetPage}, 'turath', '${esc(primaryMajallahLink ? primaryMajallahLink.id : "book_5")}');">
            🌐 قراءة المبحث في تراث (ص ${turathTargetPage})
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${n - 1}, false, true);">
            ➡ الدرس ${n - 1}
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${n + 1}, false, true);">
            الدرس ${n + 1} ⬅
          </button>
        </div>
      </div>
    ` : `
      <div class="majallah-buyu-inline-bar" style="margin:0 0 12px 0;">
        <span>⚖️ <strong>الربط بالمجلة والتنقل:</strong> ${esc(data.majallahNoteAr)}</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <button type="button" class="btn btn-gold btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${turathTargetPage}, 'index', 'book_1');">
            ⚖️ مجلة الأحكام: كتاب البيوع (المواد ١٠١–٤٠٣) ↩
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${turathTargetPage}, 'turath', 'book_1');">
            🌐 قراءة المبحث في تراث (ص ${turathTargetPage})
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(75, false, true);">
            📖 النظرة العامة (د ٧٥)
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${n - 1}, false, true);">
            ➡ الدرس ${n - 1}
          </button>
          <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${n + 1}, false, true);">
            الدرس ${n + 1} ⬅
          </button>
        </div>
      </div>
    `;

    const scholarlyNoteHtml = data.scholarlyNoteAr ? `
      <div class="majallah-lesson-status-note" style="margin-bottom:12px;">
        <div dir="rtl">${esc(data.scholarlyNoteAr)}</div>
        ${data.scholarlyNoteRu ? `<div class="l76-ru-sub" dir="ltr" style="margin-top:6px;">${esc(data.scholarlyNoteRu)}</div>` : ""}
      </div>
    ` : "";

    return `
      <div class="lubab-buyu-body" id="lubabStructuredLessonBody_${n}">
        ${navBarHtml}
        ${scholarlyNoteHtml}
        <nav class="buyu-toc-pills" aria-label="أقسام شرح الدرس ${n}">
          <a href="#l${n}-sec-matn" class="buyu-toc-link">١. الموضوع والمتن والمصطلحات</a>
          <a href="#l${n}-sec-rules" class="buyu-toc-link">٢. القواعد والضوابط الحنفية</a>
          <a href="#l${n}-sec-traps" class="buyu-toc-link">٣. اللوافت والأخطاء الشائعة</a>
          <a href="#l${n}-sec-check" class="buyu-toc-link">٤. سؤال وتطبيق ذاتي</a>
        </nav>

        ${renderBuyuSectionCard(`l${n}-sec-matn`, "١", `النص الأصيل والمصطلحات المفتاحية (${esc(data.pagesDisplay || "")})`, `
          <div class="buyu-layer-matn" style="margin-bottom:12px;">
            <span class="buyu-layer-label">📜 متن مختصر القدوري وشرح اللباب (${esc(data.pagesDisplay || "")})</span>
            <p class="buyu-quote-text" dir="rtl">«${esc(data.matnExcerpt)}»</p>
            <p class="l76-ru-sub" dir="ltr">${esc(data.summaryRu)}</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
              <a class="buyu-citation-link" href="${esc(data.shamelaUrl)}" target="_blank" rel="noopener noreferrer">🌐 اللباب في المكتبة الشاملة (ص ${data.startPage}) ↗</a>
              <a class="buyu-citation-link" href="${esc(data.turathUrl)}" target="_blank" rel="noopener noreferrer">📚 منصة تراث (ص ${data.startPage}) ↗</a>
            </div>
          </div>
          <div class="buyu-concepts-grid">${termsHtml}</div>
        `)}

        ${renderBuyuSectionCard(`l${n}-sec-rules`, "٢", `القواعد والشروط والفروق الحاكمة في الدرس ${n}`, `
          <div class="buyu-chapters-table-wrap">
            <table class="buyu-data-table">
              <thead>
                <tr>
                  <th style="width:28%;">المحور الفقهي</th>
                  <th>الضابط المعتمد في «اللباب» وتوضيحه بالروسية</th>
                </tr>
              </thead>
              <tbody>${rulesRows}</tbody>
            </table>
          </div>
        `)}

        ${renderBuyuSectionCard(`l${n}-sec-traps`, "٣", "اللَّوَافِتُ وَالْمَزَالِقُ الشَّائِعَةُ (Ловушки и частые ошибки)", `
          <div class="buyu-examples-grid">${trapsHtml}</div>
        `)}

        ${renderBuyuSectionCard(`l${n}-sec-check`, "٤", "اختبار ذاتي قصير (Мини-самопроверка)", `
          <div class="l76-selfcheck-list">${selfCheckHtml}</div>
        `)}
      </div>
    `;
  }

  function buildBuyuOverviewInnerHtml(lessonNum) {
    const s1 = `
      <div class="buyu-layer-sharh">
        <span class="buyu-layer-label">📖 تلخيص وعرض شرح «اللباب» للميداني (ج ٢، ص ٣)</span>
        <p class="buyu-prose-text">
          بعد أن أتمّ الإمام القدوري في «مختصره» قسم العبادات (كتاب الطهارة، والصلاة، والزكاة، والصوم، والحج؛ الدروس ١–٧٤ في الجزء الأول من «اللباب»، ص ٤–٢٢٦)، افتتح الجزء الثاني من «اللباب» بـ <strong>كتاب البيوع</strong> بدءاً من <strong>الدرس ٧٥</strong> (ج ٢، ص ٣؛ الشاملة ص ٢٢٧). ويمتد هذا القسم حتى ختام «كتاب الصرف» في <strong>الدرس ٩٦</strong> (ج ٢، ص ٥٣؛ الشاملة ص ٢٧٧)، ليليه بعد ذلك «كتاب الرهن» (ج ٢، ص ٥٤) وسائر المعاملات.
        </p>
      </div>
      <div class="buyu-layer-matn">
        <span class="buyu-layer-label">📜 نص شرح «اللباب» في تعليل الترتيب <a class="buyu-citation-link" href="https://shamela.ws/book/21496/227" target="_blank" rel="noopener">اللباب (٢/ ٣) ↗</a></span>
        <blockquote class="buyu-quote-text">«عقّب البيع للعبادات وأخّر النكاح؛ لأن الاحتياج إلى البيع أعمّ، لأنه يعم الصغير والكبير، وبه قيام المعيشة التي هي قوام الأجسام»</blockquote>
      </div>
      <div class="buyu-layer-pedagogical">
        <span class="buyu-layer-label">💡 إيضاح منهجي لموقع القسم في الدورة</span>
        <p class="buyu-prose-text">
          يُمثّل الدرس ٧٥ بوابة الانتقال الكبرى في مقرر الفقه الحنفي من فقه العبادات الفردية إلى فقه المعاملات المالية والالتزامات التعاقدية، ولذلك خصّه المصنف المنهجي ببداية الجزء الثاني من الكتاب.
        </p>
      </div>
    `;

    const s2 = `
      <div class="buyu-layer-sharh">
        <span class="buyu-layer-label">📖 تعليل تسلسل الأبواب عند الميداني (ج ٢، ص ١٢، ٢٤، ٤٧)</span>
        <ul class="buyu-list">
          <li><strong>ترتيب الخيارات الثلاثة (ج ٢، ص ١٢):</strong> قدّم القدوري <em>خيار الشرط</em> لأنه «يمنع ابتداء الحكم»، وعقّبه بـ <em>خيار الرؤية</em> لأنه «يمنع تمامه»، وأخّر <em>خيار العيب</em> لأنه «يمنع اللزوم».</li>
          <li><strong>انتقاله إلى الفساد والإقالة والمرابحة:</strong> بعد استكمال العقود الصحيحة اللازمة وما يدخلها من خيارات، عرض موانع الصحة (باب البيع الفاسد)، ثم رفع العقد الصحيح بالتراضي (باب الإقالة)، ثم البيوع المبنية على الثمن الأول (باب المرابحة والتولية).</li>
          <li><strong>ترتيب الربا والسلم والصرف (ج ٢، ص ٤٧):</strong> قرّر الميداني أن البيع بالنظر إلى المبيع أربعة أنواع: بيع العين بالعين، والعين بالدين، والدين بالعين (وهو <em>السلم</em>)، والدين بالدين (وهو <em>الصرف</em> في الأثمان غالباً؛ فختم به).</li>
        </ul>
      </div>
      <div class="buyu-chapters-table-wrap">
        <table class="buyu-data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>الباب / الفصل</th>
              <th>الموضوعات الرئيسة وفق النص</th>
              <th>الدروس والمصدر</th>
            </tr>
          </thead>
          <tbody>
            ${BUYU_CHAPTER_SEQUENCE.map(ch => `
              <tr>
                <td><strong>${ch.num}</strong></td>
                <td><strong>${ch.title}</strong></td>
                <td>${ch.focus}</td>
                <td>
                  <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:4px;">
                    ${ch.lessons.map(ln => `<button type="button" class="buyu-lesson-jump-btn" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${ln}, true, true);">د ${ln}</button>`).join("")}
                  </div>
                  <div class="muted-sm">${ch.pages} • <a href="https://shamela.ws/book/21496/${ch.shamelaPage}" target="_blank" rel="noopener">الشاملة ↗</a></div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    const s3 = `
      <div class="buyu-layer-matn">
        <span class="buyu-layer-label">📜 اقتباس متن «مختصر القدوري» <a class="buyu-citation-link" href="https://shamela.ws/book/124336/68" target="_blank" rel="noopener">القدوري (ص ٧٨) ↗</a></span>
        <blockquote class="buyu-quote-text">«البيع: ينعقد بالإيجاب والقبول إذا كانا بلفظ الماضي. وإذا أوجب أحد المتعاقدين البيع فالآخر بالخيار: إن شاء قبل في المجلس وإن شاء رده، وأيهما قام من المجلس قبل القبول بطل الإيجاب، وإذا حصل الإيجاب والقبول لزم البيع ولا خيار لواحد منهما إلا من عيب أو عدم رؤية»</blockquote>
      </div>
      <div class="buyu-layer-sharh">
        <span class="buyu-layer-label">📖 تعريف البيع وصيغه في شرح «اللباب» (ج ٢، ص ٣–٤)</span>
        <p class="buyu-prose-text">
          يعرّف الميداني البيع لغة بأنه «مبادلة شيء بشيء، مالاً أو لا»، وشرعاً بأنه <strong>«مبادلة مال بمال بالتراضي»</strong>. وبيّن أن <em>الإيجاب</em> هو ما يُذكر أولاً من كلام أحد العاقدين، و<em>القبول</em> ما يُذكر ثانياً، وينعقدان بلفظ الماضي («بعتُ» و«اشتريتُ») وبكل ما يؤدي معناه كـ «رضيتُ» و«أعطيتك بكذا»؛ ولهذا <strong>ينعقد بالتعاطي في النفيس والخسيس</strong> على الصحيح لتحقق المراضاة (ج ٢، ص ٤). كما بيّن أن «خيار القبول» يمتد إلى آخر مجلس العقد، فإذا تم القبول لزم البيع ولم يثبت «خيار المجلس» في المذهب الحنفي.
        </p>
      </div>
      <div class="buyu-concepts-grid">
        <div class="buyu-mini-card">
          <h5 class="buyu-mini-card-title">١. طرق تقدير المبيع (ج ٢، ص ٧–٨)</h5>
          <p class="buyu-prose-text"><strong>المكايلة</strong> (بالكيل)، و<strong>الموازنة</strong> (بالوزن)، و<strong>المذارعة</strong> (بالذراع)، و<strong>المجازفة</strong> (البيع بلا كيل ولا وزن أو بإناء وحجر بعينه لا يُعرف مقداره).</p>
        </div>
        <div class="buyu-mini-card">
          <h5 class="buyu-mini-card-title">٢. عقود الأمانة في الثمن (ج ٢، ص ٣٣)</h5>
          <p class="buyu-prose-text"><strong>المرابحة:</strong> نقل ما ملكه بالعقد الأول بالثمن الأول مع زيادة ربح.<br><strong>التولية:</strong> نقله بالثمن الأول من غير زيادة ربح ولا نقصان.</p>
        </div>
        <div class="buyu-mini-card">
          <h5 class="buyu-mini-card-title">٣. الإقالة والسلم والصرف (ج ٢، ص ٣١، ٤٢، ٤٧)</h5>
          <p class="buyu-prose-text"><strong>الإقالة:</strong> رفع عقد البيع بمثل الثمن الأول.<br><strong>السلم:</strong> بيع آجل موصوف في الذمة بعاجل مقبوض في المجلس.<br><strong>الصرف:</strong> بيع كل واحد من عوضيه من جنس الأثمان.</p>
        </div>
        <div class="buyu-mini-card">
          <h5 class="buyu-mini-card-title">٤. الخيارات الثلاثة (ج ٢، ص ١٢–٢٤)</h5>
          <p class="buyu-prose-text"><strong>خيار الشرط:</strong> لتروّي العاقدين في مدة ٣ أيام فأقل.<br><strong>خيار الرؤية:</strong> لمن اشترى ما لم يره.<br><strong>خيار العيب:</strong> لفوات وصف السلامة في عادة التجار.</p>
        </div>
      </div>
    `;

    const s4 = `
      <div class="buyu-layer-matn">
        <span class="buyu-layer-label">📜 من ضوابط الصحة والفساد في المتن والشرح <a class="buyu-citation-link" href="https://shamela.ws/book/21496/229" target="_blank" rel="noopener">اللباب (٢/ ٥–٦، ٢٤) ↗</a></span>
        <blockquote class="buyu-quote-text">«والأعواض المشار إليها لا يحتاج إلى معرفة مقدارها في جواز البيع، والأثمان المطلقة لا تصح إلا أن تكون معروفة القدر والصفة، ويجوز البيع بثمن حال ومؤجل إذا كان الأجل معلوماً»</blockquote>
      </div>
      <div class="buyu-layer-sharh">
        <span class="buyu-layer-label">📖 شروط صحة البيع وأسباب البطلان والفساد في «اللباب» (ج ٢، ص ٥–١١، ٢٤–٣١)</span>
        <ul class="buyu-list">
          <li><strong>أصل المعلومية ونفي المنازعة (ج ٢، ص ٦):</strong> كل جهالة مفضية إلى المنازعة تمنع جواز العقد؛ فالأعواض المشار إليها تندفع جهالتها بالإشارة (إلا في الربويات بمثل جنسها)، والأثمان المطلقة لا بد فيها من بيان القدر والصفة والأجل إن كان مؤجلاً، وإلا انصرفت لغالب نقد البلد؛ فإن اختلفت النقود رواجاً وماليةً بلا بيان فسد البيع.</li>
          <li><strong>تقسيم الميداني للممنوع إلى ثلاثة مراتب (باب البيع الفاسد، ج ٢، ص ٢٤):</strong> نبّه الشارح على أن المصنف أطلق «الفاسد» هنا ليشمل الممنوع بأقسامه الثلاثة، ثم فصلها على المذهب الحنفي:</li>
        </ul>
      </div>
      <div class="buyu-triad-grid">
        <div class="buyu-mini-card buyu-triad-card is-batil">
          <h5 class="buyu-mini-card-title">١. البيع الباطل (غير مشروع أصلاً ووصفاً)</h5>
          <p class="buyu-prose-text">ما انعدم فيه ركن البيع أو محله الشرعي (مبادلة مال بمال مملوك): كالبيع بالميتة والدم، وبيع الحر، وبيع أم الولد والمدبر والمكاتب (ج ٢، ص ٢٤)، وبيع المعدوم أو الحمل والنتاج (ص ٢٥). <em>حكمه: لا يفيد ملكاً أصلاً ولو بالقبض.</em></p>
        </div>
        <div class="buyu-mini-card buyu-triad-card is-fasid">
          <h5 class="buyu-mini-card-title">٢. البيع الفاسد (مشروع أصلاً لا وصفاً)</h5>
          <p class="buyu-prose-text">ما صح أصله واختل وصفه لثلاثة أسباب رئيسة في الكتاب: <strong>(أ) المحرمية عند القوم دون المالية</strong> كالخمر والخنزير للمسلم؛ <strong>(ب) الغرر وعجز التسليم أو ضرره</strong> كالسمك في الماء والطير في الهواء واللبن في الضرع والصوف على الغنم وجذع السقف وثوب من ثوبين وبيع الملامسة وإلقاء الحجر؛ <strong>(ج) الشرط الفاسد والجهالة</strong> كاشتراط العتق أو الاستخدام أو القرض أو الهدية، وتأخير تسليم العين، واستثناء الحمل، والتأجيل إلى النيروز والحصاد وقدوم الحاج، والربا. <em>حكمه: يملك المشتري المبيع بالقبض بإذن البائع وتلزمه قيمته مع وجوب الفسخ على كل منهما ما لم يتصرف فيه (ج ٢، ص ٢٨–٢٩).</em></p>
        </div>
        <div class="buyu-mini-card buyu-triad-card is-makruh">
          <h5 class="buyu-mini-card-title">٣. البيع المكروه (مشروع أصلاً ووصفاً مع نهي مجاور)</h5>
          <p class="buyu-prose-text">ينعقد صحيحاً ويفيد الملك قبل القبض ويجب فيه الثمن، لكنه حرام أو مكروه تحريماً لمعنى مجاور خارج عن صلب العقد (ج ٢، ص ٢٩–٣١): وهو <strong>النجش</strong>، و<strong>السوم على سوم غيره</strong>، و<strong>تلقي الجلب</strong>، و<strong>بيع الحاضر للبادي</strong>، و<strong>البيع عند أذان الجمعة</strong>، و<strong>التفريق بين مملوكين صغيرين</strong> بينهما قرابة رحم محرم.</p>
        </div>
      </div>
    `;

    return `
      <div class="lubab-buyu-body">
        <div class="buyu-legend-bar">
          <strong>تمييز الطبقات العلمية في هذا العرض:</strong>
          <span class="buyu-legend-pill is-matn">📜 اقتباس متن القدوري</span>
          <span class="buyu-legend-pill is-sharh">📖 عرض شرح اللباب للميداني</span>
          <span class="buyu-legend-pill is-note">💡 إيضاح تعليمي وأمثلة تطبيقية</span>
        </div>

        <nav class="buyu-toc-pills" aria-label="أقسام النظرة العامة">
          <a href="#buyu-sec-1" class="buyu-toc-link">١. موقع القسم في الدورة</a>
          <a href="#buyu-sec-2" class="buyu-toc-link">٢. تسلسل الأبواب والفصول</a>
          <a href="#buyu-sec-3" class="buyu-toc-link">٣. المفاهيم وأنواع العقود</a>
          <a href="#buyu-sec-4" class="buyu-toc-link">٤. الصحة والفساد والبطلان</a>
          <a href="#buyu-sec-5" class="buyu-toc-link">٥. القواعد الفقهية الحنفية</a>
          <a href="#buyu-sec-6" class="buyu-toc-link">٦. أمثلة تعليمية تطبيقية</a>
          <a href="#buyu-sec-7" class="buyu-toc-link">٧. خريطة الدروس (٧٥–٩٦)</a>
        </nav>

        ${renderBuyuSectionCard("buyu-sec-1", "١", "موقع «كتاب البيوع» في بنية الكتاب والدورة", s1)}
        ${renderBuyuSectionCard("buyu-sec-2", "٢", "الموضوعات الرئيسة والتسلسل المنهجي لأبواب القسم", s2)}
        ${renderBuyuSectionCard("buyu-sec-3", "٣", "المفاهيم المفتاحية وأنواع العقود والبيوع في الكتاب", s3)}
        ${renderBuyuSectionCard("buyu-sec-4", "٤", "شروط صحة البيع ومراتب البطلان والفساد والكراهة", s4)}
        ${renderBuyuSectionCard("buyu-sec-5", "٥", "القواعد الفقهية الحنفية المؤصلة لنصوص «كتاب البيوع»", renderBuyuQawaidHtml(lessonNum))}
        ${renderBuyuSectionCard("buyu-sec-6", "٦", "أمثلة تطبيقية تعليمية على قواعد البيوع", renderBuyuExamplesHtml())}
        ${renderBuyuSectionCard("buyu-sec-7", "٧", "خريطة موضوعات «كتاب البيوع» والانتقال إلى الدروس (٧٥–٩٦)", renderBuyuTopicMapHtml(lessonNum))}
      </div>
    `;
  }

  // ====== KITAB AL-HAJJ WA AL-UMRAH & CANVA PRESENTATION ENGINE (25 SLIDES) ======
  const CANVA_UMRAH_SHORT_URL = "https://canva.link/e71ok03m42rxegf";
  const CANVA_UMRAH_VIEW_URL = "https://www.canva.com/design/DAGK6He331U/M1dVEI0P6_Htdj2rbpt-OQ/view";
  const CANVA_UMRAH_EMBED_URL = "https://www.canva.com/design/DAGK6He331U/M1dVEI0P6_Htdj2rbpt-OQ/view?embed";

  const CANVA_UMRAH_SLIDES = [
    {
      num: 1,
      group: "intro",
      groupLabel: "١. مدخل العمرة وأركانها",
      titleKy: "УМРА — المراحل الست لأداء العمرة",
      titleAr: "العمرة: فضلها ومراحلها الست على المذهب الحنفي",
      arabicDua: "«العُمْرَةُ إِلَى العُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا، وَالحَجُّ المَبْرُورُ لَيْسَ لَهُ جَزَاءٌ إِلَّا الجَنَّةُ»",
      kyText: "Умра менен кийинки умра экөөнүн ортосундагы күнөөлөрдү өчүрөт. Ал эми кабыл болгон ажынын сыйы - бейиш (хадис).\nКадамдар: 1) Ихрам · 2) Ихрам намазы жана ниет · 3) Таваф · 4) Таваф намазы · 5) Сайы · 6) Чач алдыруу же кырктыруу.",
      fiqhNoteAr: "اللباب (كتاب الحج، الدروس 59–60): العمرة في المذهب الحنفي تشمل شرطاً (الإحرام) وركناً فرضاً (أكثر الطواف: 4 أشواط) وواجبين رئيسين (السعي بين الصفا والمروة، والحلق أو التقصير).",
      fiqhNoteRu: "Шесть последовательных шагов умры: 1) Ихрам, 2) Намаз ихрама и намерение (ният), 3) Таваф вокруг Каабы, 4) Двухракаатный намаз тавафа, 5) Са'й между Сафой и Марвой, 6) Бритьё головы (хальк) или укорачивание волос (таксыр)."
    },
    {
      num: 2,
      group: "intro",
      groupLabel: "١. مدخل العمرة وأركانها",
      titleKy: "УМРА: Лексика, Термин, Өкүмү, Парз, Важиб, Убактысы",
      titleAr: "تعريف العمرة وحكمها وفرائضها وواجباتها ووقتها",
      arabicDua: "",
      kyText: "Умра ибадаты – Исламда өзгөчө орду бар ыйык ибадаттардын бири. Пенденин акысынан башка күнөөлөрдүн кечирилишин камсыздайт, жан дүйнөнү тазалайт, ыйманды бекемдейт.\n• Лексика: Умра — араб тилинде «зыярат» деген маанини туюндурат.\n• Термин: Каабаны зыярат кылып, ал жерде атайын дайындалган ибадаттарды аткаруу.\n• Өкүмү: Өмүрүндө бир жолу аткаруу — бекемделген сүннөт (سنة مؤكدة).\n• Парз: 1. Ихрамга кирүү (шарт) · 2. Каабаны таваф кылуу (негизги парз).\n• Важиб: 1. Сафаа менен Марванын арасында сайы кылуу · 2. Акырында чач алдыруу же кырктыруу.\n• Убактысы: Белгилүү убакыт жок (Арафа күнү жана Курман айттын 4 күнү — макрух).",
      fiqhNoteAr: "قال القدوري في المختصر (اللباب ج ١، كتاب الحج): «العمرة سنة»، وفرائضها اثنان: الإحرام (وهو شرط ابتداءً) والطواف (وهو الركن)، وواجباها: السعي والحلق أو التقصير، وتجوز في جميع السنة إلا خمسة أيام تكره فيها تحريماً (يوم عرفة ويوم النحر وأيام التشريق الثلاثة).",
      fiqhNoteRu: "По ханафитскому мазхабу умра — сунна муаккада раз в жизни. Фарды: ихрам (условие) и таваф (столп). Ваджибы: са'й между Сафой и Марвой и бритьё/стрижка волос. Совершается круглый год, кроме 5 дней хаджа (9–13 зуль-хиджа), когда она макрух."
    },
    {
      num: 3,
      group: "ihram",
      groupLabel: "٢. الإحرام والميقات والتلبية",
      titleKy: "Умрага биринчи кадам: Ихрам, Ниет, Талбия жана Мийкат",
      titleAr: "الخطوة الأولى: الإحرام، النية، التلبية، والمواقيت المكانية",
      arabicDua: "«لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ»",
      kyText: "• Термин: Ихрам — ажылыкты, умраны же экөөнү тең аткаруу ниети менен башка убакыттарда уруксат берилген кээ бир иш-аракеттерди өзүнө харам кылуу.\n• Ниет жана Талбия: Ниет кылуу жана талбия айтуу — ихрамга кирүүнүн эки негизи. Булардан бирөөнү жасабаган адам ихрамга кирген болуп эсептелбейт.\n• Талбия мааниси: «Аллахым! Мен Сенин буйругуңду аткарууга келдим! Сенин шеригиң жок! Чынында бардык мактоо-даңазалар Өзүңө тиешелүү, сый-жакшылыктар Сеники!»\n• Важиптери: 1. Белгиленген мийкат чектеринен ихрамсыз өтпөө · 2. Ихрамда тыйылган нерселерден сактануу.\n• Мийкат: Меккенин айланасындагы ихрамга кирүү үчүн белгиленген географиялык чектер.",
      fiqhNoteAr: "عند الحنفية (اللباب، الدرس 59–60): لا يصير شارعاً في الإحرام بمجرد النية ما لم يقرنها بالتلبية (أو ما يقوم مقامها من ذكر يقصد به التعظيم). ومجاوزة الميقات بغير إحرام لمن يريد مكة حرام توجب دماً ما لم يعد فيحرم منه.",
      fiqhNoteRu: "В ханафитском фикхе вступление в ихрам требует сочетания намерения (ният) и произнесения тальбии («Ляббайка-Ллахумма ляббайк...»). Пересекать границу миката без ихрама запрещено."
    },
    {
      num: 4,
      group: "ihram",
      groupLabel: "٢. الإحرام والميقات والتلبية",
      titleKy: "Ихрам кийими (Эркектер жана Аялдар үчүн)",
      titleAr: "لباس الإحرام للرجل والمرأة (الإزار والرداء)",
      arabicDua: "",
      kyText: "Эркектер жөрөлгөлүү тикме кийимдерин чечип, Изар жана Рида деп аталган эки барча таза кездемеге оронуу. Изар менен киндиктен ылдый оронуп, Рида менен дененин жогорку бөлүгү оролот. Баш кийим кийилбейт. Бутка сүйрөмө (шлепка) кепич кийилет.\nИхрамга кирген аялдар демейдеги кийимдери менен эле жүрө беришет. Баштары жабык, бирок беттери ачык болуусу керек.",
      fiqhNoteAr: "اللباب (الدرس 60–61): يلبس الرجل إزاراً ورداءً غير مخيطين، ولا يغطي رأسه ولا وجهه ولا يلبس الخفين إلا ألا يجد نعلين فيقطعهما أسفل من الكعبين؛ أما المرأة فتلبس المخيط المعتاد وتستر رأسها وتكشف وجهها.",
      fiqhNoteRu: "Мужчины снимают сшитую одежду и облачаются в два полотна (изар и рида), оставляя голову и подъём стоп открытыми. Женщины остаются в обычной скромной одежде, закрывая голову, но оставляя лицо открытым."
    },
    {
      num: 5,
      group: "ihram",
      groupLabel: "٢. الإحرام والميقات والتلبية",
      titleKy: "Ихрамдын сүннөттөрү (Тазалануу, Кийим, Намаз, Талбия, Дуба, Атыр)",
      titleAr: "سنن الإحرام ومستحباته قبل عقد النية",
      arabicDua: "",
      kyText: "1. ТАЗАЛАНУУ: Ихрамга кирүүдөн мурда гусул алып, толук жуунуу.\n2. ТАЗАЛАНУУ: Тырмак алуу, чач түзөө, колтук жана чурай түктөрүн тазалоо.\n3. КИЙИМ: Эркектер эки ак кездемеге (Изар, Рида) оронуу, аялдар демейдеги кийимдери менен беттери ачык жүрүү.\n4. НАМАЗ: Ихрамга кирүүдөн мурда 2 рекет намаздын 1-рекетинде «Каафируун», 2-рекетинде «Ихлас» сүрөсүн окуу.\n5. ТАЛБИЯ: Парз намаздардан кийин, адырлуу жолдордо, таң саарда талбия айтуу.\n6. ДУБА: Талбиядан соң салават айтып, дуба-тилек кылуу.\n7. АТЫР: Ихрамга кирүүдөн мурун денеге жыпар жыт себинүү сүннөт (ихрамга кирген соң жыпар жыт колдонууга болбойт).",
      fiqhNoteAr: "نص القدوري والميداني (اللباب، الدرس 60): «فإذا أراد الإحرام اغتسل أو توضأ، والغسل أفضل، ولبس ثوبين جديدين أو غسيلين إزاراً ورداءً، ومسّ طيباً إن كان له، وصلى ركعتين».",
      fiqhNoteRu: "Сунны перед ихрамом: полное омовение (гусль), подстригание ногтей и удаление лишних волос, умащение тела благовониями до намерения, 2 ракаата намаза (с сурами «Аль-Кафирун» и «Аль-Ихляс»), частое повторение тальбии и салавата."
    },
    {
      num: 6,
      group: "tawaf",
      groupLabel: "٣. الكعبة المشرفة وأحكام الطواف",
      titleKy: "Каабанын бурчтары (3D схемасы)",
      titleAr: "أركان الكعبة المشرفة الأربعة ومعالم الطواف",
      arabicDua: "",
      hasKaabaDiagram: true,
      kyText: "Каабанын төрт бурчу:\n• КАРА ТАШ (الحجر الأسود — Хажарул-Асвад) — Таваф башталуучу бурч.\n• ИРАК БУРЧУ (الركن العراقي — Түндүк-чыгыш бурчу).\n• СИРИЯ БУРЧУ (الركن الشامي — Түндүк-батыш бурчу, Хатиим тарап).\n• ЙЕМЕН БУРЧУ (الركن اليماني — Түштүк-батыш бурчу).",
      fiqhNoteAr: "يبدأ الطائف من الحجر الأسود جاعلاً الكعبة عن يساره، فيمر بالركن العراقي، ثم يدور من وراء الحِجر (الحطيم) نحو الركن الشامي، ثم الركن اليماني، ثم يختم الشوط عند الحجر الأسود.",
      fiqhNoteRu: "Четыре угла Каабы по направлению обхода (против часовой стрелки, Кааба слева): 1) Угол Чёрного камня (Аль-Хаджар аль-Асвад) — начало каждого круга, 2) Иракский угол, 3) Сирийский угол (снаружи стены Хатим), 4) Йеменский угол."
    },
    {
      num: 7,
      group: "ihram",
      groupLabel: "٢. الإحرام والميقات والتلبية",
      titleKy: "Ихрамда тыйылган амалдар жана уруксат болгон иштер",
      titleAr: "محظورات الإحرام الخمسة ومباحاته",
      arabicDua: "",
      kyText: "Тыйылган амалдар (5 топ):\n1) Дене-боюна: чач-сакал, тырмак алуу, түктөрдү жулуу, боёо, атыр жана косметика.\n2) Кийим-кечеге (эркектерге): тигилген кийим кийүү, баш-бетти жабуу, колкап, байпак, кызыл ашыкты жапкан бут кийим. (Аялдарга: бетти жабууга тыюу салынат).\n3) Харам чөлкөмүнө: жапайы аңдарды уулоо, өсүмдүктөрүн жулуу же кесүү.\n4) Жыныстык катнашка: жыныстык байланыш, өбүшүү, кумарды козгоочу сөз-аракеттер.\n5) Жалпы күнөөлөр: талаш-тартыш, урушуп-сөгүшүү.\n\nУруксат болгон иштер: көлөкөдө туруу, кол чатыр, ихрамды жууш/которуу, жытсыз самын менен жуунуу, тиш пастасы, сурма, тиш жулдуруу/ийне/таңуу, өзү сынган тырмакты алуу, шакек/саат/кур/сумка тагынуу, гүл-жемиш жыттоо, баш-бетти жаппай одеяло жамынуу, жеңине кол салбай чапан жамынуу, түк жулбай кашынуу, жылан-чаян өлтүрүү.",
      fiqhNoteAr: "اللباب (الدرس 61 و68–72): فصّل القدوري والميداني محظورات الإحرام وما يترتب عليها من دم أو صدقة، ومباحات الإحرام كالاستظلال والاغتسال وارتداء الهميان والخاتم وقتل الهوام المؤذية.",
      fiqhNoteRu: "Подробный перечень 5 категорий запретов ихрама (тело, сшитая одежда для мужчин и закрытие лица, охота и растения Харама, супружеская близость, ссоры) и 14 разрешённых действий (зонт, душ без запаха, ремень, сумка, часы, укрывание одеялом без покрытия головы и лица)."
    },
    {
      num: 8,
      group: "tawaf",
      groupLabel: "٣. الكعبة المشرفة وأحكام الطواف",
      titleKy: "Таваф жана анын жарамдуулугунун 4 шарты",
      titleAr: "تعريف الطواف وفريضته وشروط صحته الأربعة",
      arabicDua: "",
      kyText: "• Таваф — Каабаны Алла Таалага ибадат кылуу ниети менен 7 ирет айлануу. Каабада нафил таваф жасоо нафил намаздан да абзел.\n• Умра тавафында 7 айлануунун алгачкы 4 жолкусу — парз (ансыз умра жарамсыз), калган 3 жолкусу — важип.\n• Шарттары:\n1. Ниет: жүрөк менен ниет кылуу (тил менен айтуу мустахаб).\n2. Тартип: өз убагында (ихрамдан кийин) жасалуусу.\n3. Орун: Харам мечитинин ичинде Каабанын айланасында (үстүңкү кабаттарында да болот).\n4. Сан: кем дегенде 4 айлампаны бүтүрүү.",
      fiqhNoteAr: "ضابط دقيق في الفقه الحنفي (اللباب): ركن طواف العمرة (وطواف الإفاضة) هو أكثر الطواف أي أربعة أشواط، والثلاثة الباقية واجبة؛ ويشترط لصحته النية وإيقاعه داخل المسجد الحرام حول الكعبة.",
      fiqhNoteRu: "Ключевое ханафитское правило: из 7 кругов тавафа умры первые 4 круга являются фардом (рукном), а оставшиеся 3 круга — ваджибом. Условия действительности: намерение, совершение после ихрама, внутри Мечети аль-Харам, минимум 4 круга."
    },
    {
      num: 9,
      group: "tawaf",
      groupLabel: "٣. الكعبة المشرفة وأحكام الطواف",
      titleKy: "Тавафтын 8 важиби",
      titleAr: "واجبات الطواف الثمانية في المذهب الحنفي",
      arabicDua: "",
      hasKaabaDiagram: true,
      kyText: "1. Даараттуу болуу (жунуп, хайз, нифастан таза болуу).\n2. Аурат жерлери жабык болуу.\n3. Хажарул-асваддын (Кара таш) тушунан баштоо.\n4. Каабаны сол тарапка алып, оңго карай айлануу (التيامن).\n5. «Хатиим» дубалынын сыртынан айлануу (ал Каабанын бөлүгү).\n6. 7 «шаут» (айлампа) менен толук бүтүрүү.\n7. Чамасы жеткендер жөө басып аткаруу (үзүрлүүлөр коляска менен).\n8. Тавафтан кийин 2 рекет таваф намазын окуу.",
      fiqhNoteAr: "اللباب (الدرس 62 و70): الطهارة عن الحدثين وستر العورة والتيامن والمشي للقادر والبدء بالحجر الأسود وضم الحطيم وإكمال الأشواط السبعة وركعتا الطواف كلها واجبات في الطواف عند الحنفية، يُجبر تركها بالدم أو الصدقة أو الإعادة ما دام بمكة.",
      fiqhNoteRu: "Восемь ваджибов тавафа по ханафитскому мазхабу: ритуальная чистота (тахарат), укрытие аурата, начало от Чёрного камня, обход с Каабой слева, обход снаружи полукруглой стены Хатим, завершение всех 7 кругов, пеший обход при наличии сил и 2 ракаата намаза после тавафа."
    },
    {
      num: 10,
      group: "tawaf",
      groupLabel: "٣. الكعبة المشرفة وأحكام الطواف",
      titleKy: "Тавафтын эрежелери, Таваф намазы жана Замзам",
      titleAr: "كيفية أداء الطواف والاضطباع وركعتا الطواف وماء زمزم",
      arabicDua: "«بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ»",
      hasKaabaDiagram: true,
      kyText: "1. Тавафка ниет жана Истилам: Кара таштын тушуна келип ниет кылуу жана «Бисмиллах, Аллаху Акбар, ва лиллаахил хамд!» деп салам берүү.\n2. Тавафты аткаруу: Такбир-тахлил, салават, дуба жана Куран окуу. Эркектер оң ийнин ачып, сол ийнин жабат (Идтиба'). Йемен бурчу менен Кара таштын ортосунда «Раббана атина...» дубасын окуу.\n3. Айлануу санынан күмөн санаса — эң аз ишенген сандан эсептөө.\n4. Таваф намазы: Макам Ибрахим артында (же мечиттин каалаган жеринде) эки ийинди жаап, 2 рекет намаз окуу (1-рекетте «Каафируун», 2-рекетте «Ихлас»).\n5. Замзам суусун ичип, Сафаа тоосуна бет алуу.",
      fiqhNoteAr: "اللباب (الدرس 62): يضطبع الرجل في الطواف الذي بعده سعي، ويرمل في الأشواط الثلاثة الأولى، فإذا فرغ من السبعة غطى كتفيه وصلى ركعتين خلف مقام إبراهيم أو حيث تيسر من المسجد، ثم يشرب من زمزم.",
      fiqhNoteRu: "Практический порядок: намерение и приветствие Чёрного камня, идтиба' (открытие правого плеча у мужчин во время тавафа перед са'ем), закрытие обоих плеч перед 2-ракаатным намазом за Макамом Ибрахима, питьё воды Замзам перед выходом к Сафе."
    },
    {
      num: 11,
      group: "tawaf",
      groupLabel: "٣. الكعبة المشرفة وأحكام الطواف",
      titleKy: "Йемен бурчу менен Кара таштын ортосундагы дуба",
      titleAr: "الدعاء المأثور بين الركن اليماني والحجر الأسود واستلام الحجر",
      arabicDua: "«اللَّهُمَّ رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ، وَأَدْخِلْنَا الْجَنَّةَ مَعَ الْأَبْرَارِ، يَا عَزِيزُ يَا غَفَّارُ»",
      kyText: "Окулушу: Раббана атина фиддунйа хасанатан, ва фил-ахироти хасанатан, ва кинаа аъзабаннар!\nМааниси: «Оо Раббибиз! Бизге бул дүйнөдө жана акыретте жакшылыктарды берип, бизди тозок отунан сактай көр».\nХажарул-асвадга салам берүү: «Бисмиллах, Аллооху Акбар, ва лиллаахил хамд!»",
      fiqhNoteAr: "يُستحب في كل شوط بين الركن اليماني والحجر الأسود الإكثار من هذه الآية والدعاء المأثور، مع التكبير والتهليل عند محاذاة الحجر الأسود.",
      fiqhNoteRu: "В каждом круге между Йеменским углом и Чёрным камнем читается кораническая мольба «Раббана атина фи-д-дунья хасанатан...», а напротив Чёрного камня — «Бисмилляхи, Аллаху Акбар, ва лилляхи-ль-хамд»."
    },
    {
      num: 12,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 1-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط الأول من الطواف",
      arabicDua: "«سُبْحَانَ اللهِ وَالْحَمْدُ للهِ وَلَا إِلَهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللهِ ﷺ، اللَّهُمَّ إِيمَاناً بِكَ وَتَصْدِيقاً بِكِتَابِكَ وَوَفَاءً بِعَهْدِكَ وَاتِّبَاعاً لِسُنَّةِ نَبِيِّكَ وَحَبِيبِكَ مُحَمَّدٍ ﷺ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ وَالْمُعَافَاةَ الدَّائِمَةَ فِي الدِّينِ وَالدُّنْيَا وَالْآخِرَةِ وَالْفَوْزَ بِالْجَنَّةِ وَالنَّجَاةَ مِنَ النَّارِ»",
      kyText: "Окулушу: Субханаллахи валь-хамду лилляхи ва лаа илааха иллаллаху валлаху акбар. Ва ла хавла ва лаа куввата илла биллахиль-алиййиль-азыйм. Ва-с-солаату ва-с-салааму а'ла расуулиллахи ﷺ. Аллахумма имаанан бика, ва тасдиикан бикитаабика, ва вафаа-ан би'ахдика, ва итбаа'ан лисуннати набиййика... Аллахумма инни ас-алука аль-афва валь-аафията валь-муафаата ад-дааимата фид-диини ва-д-дунйа валь-ахироти валь-фавза биль-жаннати ван-нажаата минан-нар!\nМааниси: «Оо Аллахым, Сага ыйман келтирип, китебиңди тастыктап, убадамды тутуп, Пайгамбарыңдын сүннөтүн ээрчип бул ибадатты аткаруудамын. Күнөөлөрүмдү кечирип, динимде, дүйнө жана акыретимде саламаттык, жаннатыңа жетип тозоктон кутулууну насип кыл».",
      fiqhNoteAr: "دعاء الشوط الأول: يتضمن التسبيح والتهليل وتجديد الإيمان والوفاء بالعهد واتباع السنة النبوية وسؤال العفو والعافية الدائمة.",
      fiqhNoteRu: "Дуа 1-го круга тавафа: прославление Аллаха, подтверждение веры в Его Книгу, верности завету и следования Сунне Пророка ﷺ, мольба о прощении и благополучии в религии, этом мире и вечной жизни."
    },
    {
      num: 13,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 2-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط الثاني من الطواف",
      arabicDua: "«اللَّهُمَّ إِنَّ هَذَا الْبَيْتَ بَيْتُكَ وَالْحَرَمَ حَرَمُكَ وَالْأَمْنَ أَمْنُكَ وَالْعَبْدَ عَبْدُكَ وَابْنُ عَبْدِكَ وَهَذَا مَقَامُ الْعَائِذِ بِكَ مِنَ النَّارِ، فَحَرِّمْ لُحُومَنَا وَبَشَرَتَنَا عَلَى النَّارِ، اللَّهُمَّ حَبِّبْ إِلَيْنَا الْإِيمَانَ وَزَيِّنْهُ فِي قُلُوبِنَا وَكَرِّهْ إِلَيْنَا الْكُفْرَ وَالْفُسُوقَ وَالْعِصْيَانَ وَاجْعَلْنَا مِنَ الرَّاشِدِينَ، اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ، اللَّهُمَّ ارْزُقْنِي الْجَنَّةَ بِغَيْرِ حِسَابٍ»",
      kyText: "Окулушу: Аллахумма инна хааза аль-байта байтука, валь-харома харамука, валь-амна амнука, валь-абду абдука, вабна абдика ва хаза макааму аль-аъаизу бика минаннар, фахаррим лухумана ва башшаротана аъла аннар... Аллахумма кини азабака йавма табъаса ибадака. Аллахумма урзукни аль-жанната бигайри хисаб.\nМааниси: «Оо Аллахым! Бул Кааба — Сага таандык үй, бул харам — Сенин харамың. Бул орун — тозоктон Сага баш калкалагандардын макамы. Бизге ыйманды сүйдүрүп, жүрөгүбүздө кооздо, кулдарыңды тирилте турган күнү азабыңдан сактап, эсеп-кысапсыз бейишиңе кирүүнү насип кыл».",
      fiqhNoteAr: "دعاء الشوط الثاني: استعاذة بالله في مقام البيت الحرام من النار، وسؤال محبة الإيمان وكراهة الفسوق والعصيان ودخول الجنة بغير حساب.",
      fiqhNoteRu: "Дуа 2-го круга тавафа: признание величия Дома Аллаха и Заповедной территории, мольба защитить тело от Огня, внушить любовь к вере и даровать Рай без расчёта."
    },
    {
      num: 14,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 3-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط الثالث من الطواف",
      arabicDua: "«اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الشَّكِّ وَالشِّرْكِ وَالشِّقَاقِ وَالنِّفَاقِ وَسُوءِ الْأَخْلَاقِ وَسُوءِ الْمَنْظَرِ وَالْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ وَالْوَلَدِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ رِضَاكَ وَالْجَنَّةَ وَأَعُوذُ بِكَ مِنْ سَخَطِكَ وَالنَّارِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ فِتْنَةِ الْقَبْرِ وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ»",
      kyText: "Окулушу: Аллахумма инни аъузу бика минаш-шакки ва-ширки ва-шикаки ва-нифак ва су-и аль-ахлаки ва су-и аль-манзари валь-мункалаби филь-мали валь-ахли валь-валад. Аллахумма инни ас-алука ридаака валь-жанната ва аъузу бика мин сахатика ван-нар. Аллахумма инни аъузу бика мин фитнати аль-кабри ва фитнати аль-махйа валь-мамаат.\nМааниси: «Оо Аллахым! Күмөн саноодон, ширктен, талаш-тартыштан, эки жүздүүлүктөн, жаман мүнөздөн, мал-мүлкүмө жана үй-бүлөмө келе турган балээлерден, кабыр азабынан жана жашоо-өлүм фитнасынан Сага баш калкалайм».",
      fiqhNoteAr: "دعاء الشوط الثالث: الاستعاذة من الشك والشرك والشقاق والنفاق وسوء الأخلاق وفتنة القبر والمحيا والممات.",
      fiqhNoteRu: "Дуа 3-го круга тавафа: мольба о защите от сомнений, многобожия, раскола, лицемерия, дурного нрава, бедствий в имуществе и семье, а также испытаний могилы, жизни и смерти."
    },
    {
      num: 15,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 4-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط الرابع من الطواف (تمام الركن المفروض)",
      arabicDua: "«اللَّهُمَّ اجْعَلْهُ طَوَافاً مَقْبُولاً وَسَعْياً مَشْكُوراً وَذَنْباً مَغْفُوراً وَعَمَلاً صَالِحاً مَقْبُولاً وَتِجَارَةً لَنْ تَبُورَ، يَا عَالِمَ مَا فِي الصُّدُورِ أَخْرِجْنِي يَا اللهُ مِنَ الظُّلُمَاتِ إِلَى النُّورِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مُوجِبَاتِ رَحْمَتِكَ وَعَزَائِمَ مَغْفِرَتِكَ وَالسَّلَامَةَ مِنْ كُلِّ إِثْمٍ وَالْغَنِيمَةَ مِنْ كُلِّ بِرٍّ وَالْفَوْزَ بِالْجَنَّةِ وَالنَّجَاةَ مِنَ النَّارِ، رَبِّ قَنِّعْنِي بِمَا رَزَقْتَنِي وَبَارِكْ لِي فِيمَا أَعْطَيْتَنِي وَاخْلُفْ عَلَيَّ كُلَّ غَائِبَةٍ لِي مِنْكَ بِخَيْرٍ»",
      kyText: "Окулушу: Аллахумма ижъалху таваафан макбуулан, ва сайъан машкууран, ва занбан магфууран, ва ъамалан саалихан макбуулан, ва тижааратан лан табуур. Йаа ъалиму маа фи-ссудуур, ахрижни йаа Аллааху миназ-зулумати илан-нуур... Робби конниънии бимаа разактании ва баарик лии фии маа аътайтании ва-хлиф ъалаййа кулла гаа-ибатин лии минка бихайр.\nМааниси: «Оо Аллахым! Бул умра тавафын кабыл болгон тавафтан, аракетимди сооптуу иштерден, күнөөлөрүмдү кечирилген кыл! Мени караңгылыктан ыйман жана илимдин жарыгына чыгар, ырыскыңа канаат берип, бергендериңди берекелүү кыл!»",
      fiqhNoteAr: "بإتمام الشوط الرابع يتم الركن المفروض من طواف العمرة عند الحنفية، وفيه يسأل الطائف قبول الطواف وشكر السعي ومغفرة الذنب والبركة في الرزق.",
      fiqhNoteRu: "С завершением 4-го круга выполняется обязательный столп (фард) тавафа умры по ханафитам. Мольба о принятии тавафа и са'я, прощении грехов, выводе из мрака к свету и благодати в уделе."
    },
    {
      num: 16,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 5-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط الخامس من الطواف",
      arabicDua: "«اللَّهُمَّ أَظِلَّنِي تَحْتَ ظِلِّ عَرْشِكَ يَوْمَ لَا ظِلَّ إِلَّا ظِلُّكَ وَلَا بَاقِيَ إِلَّا وَجْهُكَ، وَاسْقِنِي مِنْ حَوْضِ نَبِيِّكَ مُحَمَّدٍ ﷺ شَرْبَةً هَنِيئَةً مَرِيئَةً لَا أَظْمَأُ بَعْدَهَا أَبَداً، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ خَيْرِ مَا سَأَلَكَ مِنْهُ نَبِيُّكَ سَيِّدُنَا مُحَمَّدٌ ﷺ وَعِبَادُكَ الصَّالِحُونَ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا اسْتَعَاذَكَ مِنْهُ نَبِيُّكَ سَيِّدُنَا مُحَمَّدٌ ﷺ وَعِبَادُكَ الصَّالِحُونَ»",
      kyText: "Окулушу: Аллахумма азилни тахта зилли аршика йавма лаа зилла илла зиллак, ва лаа бааки илла важхук, васкини мин хавди набийика сайидина Мухаммадин ﷺ شربتان ханиа-тан мариа-тан ла азма-у баъдаха абадан...\nМааниси: «Оо Аллахым! Аршыңдын көлөкөсүнөн башка эч бир көлөкө болбогон Махшар күнүндө мени Аршыңдын көлөкөсүндө коргой көр. Пайгамбарың Мухаммаддын ﷺ Кавсар көлмөсүнөн такыр чаңкагыс кылып ичире көр! Пайгамбарыбыз сураган бүткүл жакшылыктарды сурайм жана ал сактанган жамандыктардан Сага баш калкалайм».",
      fiqhNoteAr: "دعاء الشوط الخامس: سؤال الاستظلال بظل العرش يوم القيامة والشرب من حوض النبي ﷺ وجوامع الخير.",
      fiqhNoteRu: "Дуа 5-го круга тавафа: мольба о тени Трона Аллаха в Судный день, испитии из водоёма (Хауд) Пророка ﷺ и обо всём благе, которого просил Посланник Аллаха ﷺ."
    },
    {
      num: 17,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 6-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط السادس من الطواف",
      arabicDua: "«اللَّهُمَّ إِنَّ لَكَ عَلَيَّ حُقُوقاً كَثِيرَةً فِيمَا بَيْنِي وَبَيْنَكَ، وَحُقُوقاً كَثِيرَةً فِيمَا بَيْنِي وَبَيْنَ خَلْقِكَ، اللَّهُمَّ مَا كَانَ لَكَ مِنْهَا فَاغْفِرْهُ لِي وَمَا كَانَ لِخَلْقِكَ فَتَحَمَّلْهُ عَنِّي، وَأَغْنِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَبِطَاعَتِكَ عَنْ مَعْصِيَتِكَ وَبِفَضْلِكَ عَمَّنْ سِوَاكَ يَا وَاسِعَ الْمَغْفِرَةِ، اللَّهُمَّ إِنَّ بَيْتَكَ عَظِيمٌ وَوَجْهَكَ كَرِيمٌ وَأَنْتَ يَا اللهُ حَلِيمٌ كَرِيمٌ عَظِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي»",
      kyText: "Окулушу: Аллахумма инна лака алаййа хукукан касиротан фиима байни ва байнака, ва хукуукан касиротан фиима байни ва байна холкика. Аллахумма ма каана лака минха фагфирху ли ва ма кана ли холкика фатахаммальху анни, ва агнини бихалалика ан хароомика...\nМааниси: «Оо Аллахым! Менин мойнумда Сенин жана пенделериңдин көптөгөн акылары бар: Өзүңө таандык акыларды кечир, кулдарыңа таандык жүктү үстүмдөн ал, адал ырыскың менен арамдан сакта. Сен кечиргенди жакшы көрөсүң, мени кечире көр!»",
      fiqhNoteAr: "دعاء الشوط السادس: التضرع إلى الله في مغفرة حقوقه سبحانه وتحمّل تبعات الخلق والإغناء بالحلال عن الحرام.",
      fiqhNoteRu: "Дуа 6-го круга тавафа: мольба о прощении обязанностей перед Аллахом, помощи в урегулировании прав творений и достатке в дозволенном (халяль)."
    },
    {
      num: 18,
      group: "duas",
      groupLabel: "٤. أدعية أشواط الطواف السبعة (١–٧)",
      titleKy: "Тавафтын 7-айлампасында окула турган дуба",
      titleAr: "دعاء الشوط السابع وختام الطواف",
      arabicDua: "«اللَّهُمَّ إِنِّي أَسْأَلُكَ إِيمَاناً كَامِلاً، وَيَقِيناً صَادِقاً، وَرِزْقاً وَاسِعاً، وَقَلْباً خَاشِعاً، وَلِسَاناً ذَاكِراً، وَحَلَالاً طَيِّباً، وَتَوْبَةً نَصُوحاً، وَتَوْبَةً قَبْلَ الْمَوْتِ، وَرَاحَةً عِنْدَ الْمَوْتِ، وَمَغْفِرَةً وَرَحْمَةً بَعْدَ الْمَوْتِ، وَالْعَفْوَ عِنْدَ الْحِسَابِ، وَالْفَوْزَ بِالْجَنَّةِ، وَالنَّجَاةَ مِنَ النَّارِ، بِرَحْمَتِكَ يَا عَزِيزُ يَا غَفَّارُ، رَبِّ زِدْنِي عِلْماً وَأَلْحِقْنِي بِالصَّالِحِينَ»",
      kyText: "Окулушу: Аллахумма инни ас-алука ийманан камилан, ва йакиинан соодикан, ва ризкон васиъан, ва колбан хашиъан, ва лисанан закирон, ва халаалан тойибан, ва тавбатан насуухан... робби зидни илман, ва алхикни биссоолихин.\nМааниси: «Оо Аллахым, мен Өзүңдөн толук ыйман, чыныгы ишеним, кенен жана адал ырыскы, корккон жүрөк, зикир кылуучу тил, өлүмдөн мурун чыныгы тооба, суракта кечирим сурайм. Оо Рабби, илимимди арттыр жана салих пенделериңе кош!»",
      fiqhNoteAr: "دعاء الشوط السابع (إتمام الواجب): سؤال كمال الإيمان واليقين والقلب الخاشع والتوبة النصوح وزيادة العلم واللحاق بالصالحين، ثم يصلي ركعتي الطواف.",
      fiqhNoteRu: "Дуа 7-го круга тавафа: мольба о совершенной вере, искренней убеждённости, смиренном сердце, поминающем языке, искреннем покаянии и приумножении знаний («Рабби зидни 'ильман»). После 7-го круга совершаются 2 ракаата намаза тавафа."
    },
    {
      num: 19,
      group: "sai",
      groupLabel: "٥. السعي بين الصفا والمروة",
      titleKy: "Сафаа, Марва дөңсөөлөрү жана Сайы кылуу",
      titleAr: "تعريف السعي بين الصفا والمروة ومقداره (٧ أشواط)",
      arabicDua: "﴿إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ﴾",
      kyText: "• «Сайы» — лексикалык жактан «жүгүрүү, күчтөнүү» деген мааниде.\n• Термин катары: Каабанын чыгыш жагында жайгашкан Сафа жана Марва аттуу эки дөңсөөнүн арасында, Сафадан баштап Марвада аяктоо ыкмасы менен 4 ирет барып, 3 ирет кайтып келүүдөн турган 7 жолу кайталанган жүрүү кыймылы.\n• Сафадан Марвага баруу — 1 «шаут», Марвадан Сафага кайтуу — дагы 1 «шаут» (болжолу 350 м аралык).",
      fiqhNoteAr: "اللباب (الدرس 62 و67): السعي بين الصفا والمروة سبعة أشواط يبدأ بالصفا ويختم بالمروة، وهو واجب من واجبات الحج والعمرة عند الحنفية.",
      fiqhNoteRu: "Са'й — семикратный переход между холмами Сафа и Марва (около 350 м в одну сторону): 4 прохода от Сафы к Марве и 3 прохода от Марвы к Сафе (начало на Сафе, завершение 7-го круга на Марве)."
    },
    {
      num: 20,
      group: "sai",
      groupLabel: "٥. السعي بين الصفا والمروة",
      titleKy: "Сайынын важиптери",
      titleAr: "واجبات السعي بين الصفا والمروة",
      arabicDua: "",
      kyText: "1. Сайынын жөө кадамдар менен жасалуусу (оору-сыркоо же үзүр ээлери атайын араба менен жасоого уруксат).\n2. Сайынын 7 каттам менен толук бүтүрүлүүсү (Сафадан Марвага — 1 каттам, Марвадан Сафага — дагы 1 каттам).",
      fiqhNoteAr: "من واجبات السعي عند الحنفية: المشي فيه للقادر وإكمال الأشواط السبعة (الأربعة الأولى شرط لبقاء أصل السعي، والثلاثة الأخيرة تكميل للواجب).",
      fiqhNoteRu: "Два главных ваджиба са'я: 1) совершение его пешком (при отсутствии уважительной причины болезни/слабости) и 2) доведение числа проходов до полных 7 кругов."
    },
    {
      num: 21,
      group: "sai",
      groupLabel: "٥. السعي بين الصفا والمروة",
      titleKy: "Сайынын 3 шарты (Ханафий мазхабы боюнча)",
      titleAr: "شروط صحة السعي الثلاثة عند السادة الحنفية",
      arabicDua: "",
      kyText: "1. Жарамдуу бир тавафтын артынан жасалуусу шарт (Сайы өз алдынча жеке ибадат эмес; жунуптук, хайз же нифас сыртында аткарылган тавафтан кийин болот).\n2. Жети каттамдын кем дегенде 4 каттамы (жарымынан көбү) аткарылуусу шарт. Ханафийлер боюнча 7 каттамдын төртөө — негизги шарт, үчөө — важип.\n3. Сайыны Сафаа дөбөсүнөн баштоо шарт (Марвадан башталса, биринчи каттам эсептелбейт).",
      fiqhNoteAr: "تحرير فقهي حنفي دقيق (اللباب): يشترط لصحة السعي ثلاثة شروط: (١) تقدّم طواف معتدّ به، (٢) البدء بالصفا قبل المروة، (٣) أداء أكثر السعي (أربعة أشواط فأكثر).",
      fiqhNoteRu: "Три условия действительности са'я по ханафитам: 1) совершение после действительного тавафа, 2) выполнение большинства кругов (минимум 4 из 7), 3) начало именно с холма Сафа (если начать с Марвы, первый проход не засчитывается)."
    },
    {
      num: 22,
      group: "sai",
      groupLabel: "٥. السعي بين الصفا والمروة",
      titleKy: "Сайы кандайча жасалат? (Жашыл мамылар арасындагы дуба)",
      titleAr: "كيفية أداء السعي والهرولة بين الميلين الأخضرين",
      arabicDua: "«رَبِّ اغْفِرْ وَارْحَمْ وَتَجَاوَزْ عَمَّا تَعْلَمُ، إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ»",
      kyText: "1. Тавафтан кийин Хажарул-асвадга салам берип, Сафаа дөбөсүнө чыгуу.\n2. Умра сайысына ниет кылуу: «Аллахым! Сенин ыраазычылыгың үчүн Сафаа менен Марванын арасында 7 ирет умра сайысын жасоону ниеттендим».\n3. Такбир-тахлил, зикир-дубалар менен Марвага карай жүрүү.\n4. Эки жашыл мамынын ортосунда жортуп жүгүрүү (эркектер үчүн — Харвала) жана дуба кылуу: «Оо, Жаратканым! Күнөөлөрүмдү кечире көр! Бизге мээримиңди төгө көр, өзүң билген бүткүл күнөөлөрүбүздү кечире көр! Өзүң чексиз кудуреттүүсүң жана жоомартсың!»\n5. Сайынын бүтүшү: Сафаадан Марвага 4 жолу, Марвадан Сафаага 3 жолу каттоо.\n• Эскертүү: Сайынын нафил түрү жок.",
      fiqhNoteAr: "اللباب (الدرس 62): يصعد على الصفا فيستقبل القبلة ويكبر ويهلل ويدعو، ثم يسعى نحو المروة، ويسن للرجل أن يهرول بين الميلين الأخضرين، ولا سعي تطوعاً في الشريعة.",
      fiqhNoteRu: "Порядок са'я: приветствие Чёрного камня, подъём на Сафу, намерение и зикр, ускоренный шаг (харваля — только для мужчин) между двумя зелёными столбами с мольбой «Рабби-гфир вархам...», завершение 7-го круга на Марве. Добровольного (нафль) са'я не существует."
    },
    {
      num: 23,
      group: "tahallul",
      groupLabel: "٦. التحلل بالحلق أو التقصير",
      titleKy: "Умрадан чыгуу: Чач алдыруу же кырктыруу (Важип)",
      titleAr: "واجب الحلق أو التقصير للتحلل من إحرام العمرة",
      arabicDua: "",
      kyText: "Умранын важип милдеттеринин бири — чачты устара менен толук кырдыруу (Халк) же чачтын төрттөн бир бөлүгүн кырктыруу (Таксыр) болуп саналат.",
      fiqhNoteAr: "اللباب (الدرس 64 و67): إذا فرغ المعتمر من السعي تحلّل بالحلق أو التقصير، والحلق للرجل أفضل، وبذلك تكمُل عمرته ويحل له كل ما كان محظوراً بالإحرام.",
      fiqhNoteRu: "Завершающий ваджиб умры — бритьё головы бритвой (хальк) или укорачивание волос (таксыр), после чего паломник полностью выходит из состояния ихрама."
    },
    {
      num: 24,
      group: "tahallul",
      groupLabel: "٦. التحلل بالحلق أو التقصير",
      titleKy: "Тахаллуль: Баштын төрттөн бир бөлүгү (5 эреже)",
      titleAr: "أحكام التحلل الخمسة ومقدار ربع الرأس في الفقه الحنفي",
      arabicDua: "",
      kyText: "01. Умранын важип милдеттеринин бири — чачты устара менен толук кырдыруу же төрттөн бир бөлүгүн кырктыруу.\n02. Важип болгон өлчөм — дааратта масх кылынуучу өлчөм менен бирдей, б.а. баштын төрттөн бир бөлүгү (ربع الرأس).\n03. Башынын төрттөн бир бөлүгүндө же андан аз жеринде гана чачы бар адам ал чачынын бардыгын алдыруусу же кырктыруусу керек.\n04. Аялдар чачынын кем дегенде төрттөн бир бөлүгүнүн учунан бир элидей (أنملة) кырктырса жетиштүү; аялдардын чачын устара менен алдыруусу — макрух.\n05. Чачтын бардыгын алдыруу же кырктыруу — сүннөт, ал эми эркектердин такырайта алдыруусу кырктыргандан абзел.",
      fiqhNoteAr: "ضابط حنفي أصيل (اللباب ورد المحتار): المقدار الواجب في الحلق أو التقصير هو ربع الرأس (قياساً على مسح الرأس في الوضوء) بمقدار أنملة فأكثر، واستيعاب الرأس كله سنة، والحلق للرجل أفضل ويُكره للمرأة بل تقصّر قدر أنملة.",
      fiqhNoteRu: "Пять точных правил ханафитского мазхаба о тахаллюле: 1) Хальк или таксыр — ваджиб умры; 2) Обязательный минимум — 1/4 головы (как при масхе в омовении); 3) Если волос меньше четверти головы — подстричь/сбрить все имеющиеся; 4) Женщинам брить голову макрух, они укорачивают кончики волос (на четверти головы) на длину фаланги пальца; 5) Охватить всю голову — сунна, а полное бритьё для мужчин лучше стрижки."
    }
  ];

  const HAJJ_LESSONS_ROADMAP = [
    { lesson: 59, title: "الدرس ٥٩: افتتاح كتاب الحج وشروط الفرضية والمواقيت", summary: "تعريف الحج والعمرة، شروط وجوب الحج وأدائه، والمواقيت المكانية الخمسة والزمانية." },
    { lesson: 60, title: "الدرس ٦٠: صفة الإحرام بالحج والعمرة والتلبية", summary: "الغسل للإحرام، لبس الإزار والرداء، ركعتا الإحرام، النية المقترنة بالتلبية، وصيغة تلبية النبي ﷺ." },
    { lesson: 61, title: "الدرس ٦١: محظورات الإحرام وما يباح للمحرم", summary: "حكم حلق الشعر وتقليم الأظفار والطيب ولبس المخيط وتغطية الرأس والوجه والصيد، وما يباح للمحرم." },
    { lesson: 62, title: "الدرس ٦٢: دخول مكة، طواف القدوم، الرمل، والسعي بين الصفا والمروة", summary: "استلام الحجر الأسود، التيامن، الأشواط السبعة، ركعتا الطواف، وواجبات وشروط السعي بين الصفا والمروة." },
    { lesson: 63, title: "الدرس ٦٣: خطبة الإمام، التوجه إلى منى، والوقوف بعرفة والمبيت بمزدلفة", summary: "أعمال يوم التروية ويوم عرفة، ركن الوقوف بعرفة ووقته، والجمع بين المغرب والعشاء بمزدلفة." },
    { lesson: 64, title: "الدرس ٦٤: أعمال يوم النحر (الرمي، الذبح، الحلق، طواف الإفاضة) وأيام منى", summary: "رمي جمرة العقبة، التحلل بالحلق أو التقصير، طواف الزيارة (الإفاضة)، رمي الجمار الثلاث، وطواف الوداع." },
    { lesson: 65, title: "الدرس ٦٥: باب القِران (أفضل الأنساك عند الحنفية)", summary: "تعريف القران، الجمع بين العمرة والحج بإحرام واحد، طوافاه وسعياه، ودم شكران القران." },
    { lesson: 66, title: "الدرس ٦٦: باب التمتع وأحكام المتمتع", summary: "إحرام المتمتع بالعمرة في أشهر الحج، التحلل منها، ثم الإحرام بالحج يوم التروية ودم التمتع." },
    { lesson: 67, title: "الدرس ٦٧: طواف المتمتع وسعيه، وأحكام العمرة وأوقاتها", summary: "تفصيل أفعال العمرة (الإحرام، الطواف، السعي، الحلق أو التقصير)، حكم العمرة في السنة والأيام الخمسة المكروهة." },
    { lesson: 68, title: "الدرس ٦٨: باب الجنايات (١): جنايات اللبس والطيب والحلق", summary: "ضوابط الكفارة في لبس المخيط أو التطيب أو حلق ربع الرأس: الدم، أو إطعام ستة مساكين، أو صيام ثلاثة أيام." },
    { lesson: 69, title: "الدرس ٦٩: باب الجنايات (٢): جناية الجماع والطواف بغير طهارة", summary: "أثر الجماع قبل الوقوف بعرفة وبعده، وجزاء الطواف جنباً أو محدثاً أو ترك أشواط من الطواف والسعي." },
    { lesson: 70, title: "الدرس ٧٠: باب الجنايات (٣): الإفاضة قبل الإمام وتأخير الرمي والطواف", summary: "أحكام ترك الواجبات في الوقوف والرمي وطواف الصدر (الوداع) وما يجبر بالدم أو الصدقة." },
    { lesson: 71, title: "الدرس ٧١: باب جزاء الصيد والتخيير في الكفارات", summary: "قتل المحرم لصيد البر، تقويمه بعدلين، والتخيير بين الهدي والإطعام والصيام." },
    { lesson: 72, title: "الدرس ٧٢: صيد الحرم ونباته ومجاوزة الميقات بغير إحرام", summary: "حرمة صيد الحرم وشجره للمحرم والحلال، وحكم من جاوز الميقات بلا إحرام ثم عاد أو لم يعد." },
    { lesson: 73, title: "الدرس ٧٣: باب الإحصار وفوات الحج", summary: "حكم المحصر بعدو أو مرض، بعث هدي الإحصار للذبح في الحرم، ومن فاته الوقوف بعرفة فإنه يتحلل بعمرة." },
    { lesson: 74, title: "الدرس ٧٤: باب الهدي والحج عن الغير (ختام قسم العبادات)", summary: "الهدي من الإبل والبقر والغنم، زمان ومكان ذبحه، وشروط الحج عن الغير при العجز الدائم." }
  ];

  let currentCanvaUmrahSlideIdx = 0;
  let currentCanvaUmrahGroup = "all";
  let currentCanvaUmrahViewMode = "interactive"; // "interactive" | "embed"

  function buildKaabaCornersSvgHtml() {
    return `
      <div class="umrah-kaaba-diagram" dir="ltr" aria-label="Схема углов Каабы и направления Тавафа">
        <svg viewBox="0 0 420 220" style="width:100%; max-width:440px; height:auto; display:block; margin:0 auto;">
          <defs>
            <linearGradient id="kaabaCubeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1a2420"/>
              <stop offset="100%" stop-color="#0b110e"/>
            </linearGradient>
          </defs>
          <!-- Tawaf orbit ellipse -->
          <ellipse cx="210" cy="118" rx="165" ry="74" fill="none" stroke="#d4af37" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.7"/>
          <!-- Hatim semi-circle (North-West / Syria-Iraq side) -->
          <path d="M 162 66 A 48 26 0 0 1 258 66" fill="rgba(212,175,55,0.12)" stroke="#d4af37" stroke-width="2"/>
          <text x="210" y="54" text-anchor="middle" fill="#e2c275" font-size="11" font-weight="700">الحطيم (Хатиим)</text>
          <!-- Kaaba body -->
          <polygon points="160,72 260,72 260,152 160,152" fill="url(#kaabaCubeGrad)" stroke="#d4af37" stroke-width="2.2"/>
          <line x1="160" y1="92" x2="260" y2="92" stroke="#d4af37" stroke-width="4" opacity="0.85"/>
          <text x="210" y="122" text-anchor="middle" fill="#f7f1e3" font-size="14" font-weight="700">الكعبة المشرفة</text>
          <text x="210" y="139" text-anchor="middle" fill="#8fd0ad" font-size="10">Кааба (Таваф: 7 кругов ↺)</text>
          <!-- 4 Corners -->
          <!-- 1. Black Stone (South-East: bottom-right) -->
          <circle cx="260" cy="152" r="7" fill="#d4af37" stroke="#fff" stroke-width="1.5"/>
          <text x="274" y="168" text-anchor="start" fill="#ffd97d" font-size="11" font-weight="800">★ КАРА ТАШ (الحجر الأسود)</text>
          <!-- 2. Iraq Corner (North-East: top-right) -->
          <circle cx="260" cy="72" r="5.5" fill="#8fd0ad"/>
          <text x="272" y="74" text-anchor="start" fill="#f3efe4" font-size="11" font-weight="700">ИРАК БУРЧУ (الركن العراقي)</text>
          <!-- 3. Syria Corner (North-West: top-left) -->
          <circle cx="160" cy="72" r="5.5" fill="#8fd0ad"/>
          <text x="148" y="74" text-anchor="end" fill="#f3efe4" font-size="11" font-weight="700">СИРИЯ БУРЧУ (الركن الشامي)</text>
          <!-- 4. Yemen Corner (South-West: bottom-left) -->
          <circle cx="160" cy="152" r="6" fill="#e2c275"/>
          <text x="148" y="168" text-anchor="end" fill="#e2c275" font-size="11" font-weight="700">ЙЕМЕН БУРЧУ (الركن اليماني)</text>
        </svg>
      </div>
    `;
  }

  function getFilteredCanvaUmrahSlides() {
    if (currentCanvaUmrahGroup === "all") return CANVA_UMRAH_SLIDES;
    return CANVA_UMRAH_SLIDES.filter(s => s.group === currentCanvaUmrahGroup);
  }

  function renderCanvaUmrahViewerHtml(containerPrefix) {
    const filtered = getFilteredCanvaUmrahSlides();
    const activeSlide = CANVA_UMRAH_SLIDES[currentCanvaUmrahSlideIdx] || CANVA_UMRAH_SLIDES[0];
    const groups = [
      { id: "all", label: "جميع الشرائح • Все (24)" },
      { id: "intro", label: "١. مدخل العمرة (1–2)" },
      { id: "ihram", label: "٢. الإحرام والتلبية (3–5, 7)" },
      { id: "tawaf", label: "٣. الطواف والكعبة (6, 8–11)" },
      { id: "duas", label: "٤. أدعية الأشواط ١–٧ (12–18)" },
      { id: "sai", label: "٥. السعي: الصفا والمروة (19–22)" },
      { id: "tahallul", label: "٦. التحلل والحلق (23–24)" }
    ];

    const groupPillsHtml = groups.map(g => `
      <button type="button" class="buyu-lesson-jump-btn ${currentCanvaUmrahGroup === g.id ? "is-current" : ""}" onclick="window.setCanvaUmrahGroup('${g.id}')">
        ${g.label}
      </button>
    `).join("");

    const slideNumsHtml = filtered.map(s => {
      const idx = s.num - 1;
      const isCur = idx === currentCanvaUmrahSlideIdx;
      return `
        <button type="button" class="umrah-slide-num-btn ${isCur ? "active" : ""}" onclick="window.goToCanvaUmrahSlide(${idx})" title="Слайд ${s.num}: ${s.titleKy}">
          ${s.num}
        </button>
      `;
    }).join("");

    const kyLinesHtml = activeSlide.kyText
      .split("\n")
      .filter(Boolean)
      .map(line => `<p style="margin:0 0 6px 0; line-height:1.65;">${line}</p>`)
      .join("");

    const slideImgSrc = `umrah_slides/slide_${String(activeSlide.num).padStart(2, "0")}.webp`;

    const galleryCardsHtml = filtered.map(s => {
      const idx = s.num - 1;
      const imgPath = `umrah_slides/slide_${String(s.num).padStart(2, "0")}.webp`;
      return `
        <div class="umrah-gallery-card" onclick="window.goToCanvaUmrahSlide(${idx})" style="cursor:pointer; background:var(--bg); border:1px solid var(--border); border-radius:10px; overflow:hidden; display:flex; flex-direction:column;">
          <div style="position:relative; aspect-ratio:16/9; background:#fff; border-bottom:1px solid var(--border);">
            <img src="${imgPath}" alt="Слайд ${s.num}: ${s.titleKy}" loading="lazy" style="width:100%; height:100%; object-fit:contain; display:block;" />
            <span style="position:absolute; top:8px; right:8px; background:rgba(11,21,18,0.84); color:#ffd97d; padding:2px 8px; border-radius:999px; font-size:0.74rem; font-weight:700;">#${s.num}</span>
          </div>
          <div style="padding:8px 10px;">
            <div style="font-weight:700; font-size:0.84rem; color:var(--primary); margin-bottom:2px;">${s.titleAr}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);" dir="ltr">${s.titleKy}</div>
          </div>
        </div>
      `;
    }).join("");

    return `
      <div class="umrah-canva-deck-shell" id="${containerPrefix}_shell" dir="rtl">
        <!-- TOP BAR: MODE SWITCHER & DIRECT CANVA LINK -->
        <div class="umrah-canva-toolbar">
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <span class="buyu-badge-source" style="background:#064e3b; color:#fef08a; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:700;">
              🕋 Умра — Презентация (25 оригинальных слайдов Canva)
            </span>
            <button type="button" class="btn ${currentCanvaUmrahViewMode === "interactive" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setCanvaUmrahViewMode('interactive')">
              🖼️ عرض الشريحة + الشرح الفقهي (Слайд + Фикх)
            </button>
            <button type="button" class="btn ${currentCanvaUmrahViewMode === "gallery" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setCanvaUmrahViewMode('gallery')">
              🗂️ شبكة جميع الشرائح (Все слайды сеткой)
            </button>
            <button type="button" class="btn ${currentCanvaUmrahViewMode === "embed" ? "btn-gold" : "btn-outline"} btn-xs" onclick="window.setCanvaUmrahViewMode('embed')">
              🌐 تضمين Canva المباشر
            </button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <a href="${CANVA_UMRAH_SHORT_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
              ↗ فتح في Canva (canva.link)
            </a>
            ${containerPrefix !== "umrahModal" ? `
              <button type="button" class="btn btn-outline btn-xs" onclick="window.openUmrahCanvaModal(${currentCanvaUmrahSlideIdx}, '${currentCanvaUmrahViewMode}')">
                ⛶ عرض بملء الشاشة
              </button>
            ` : ""}
          </div>
        </div>

        ${currentCanvaUmrahViewMode === "embed" ? `
          <div class="umrah-canva-embed-box">
            <div style="position:relative; width:100%; padding-top:56.25%; border-radius:12px; overflow:hidden; border:1px solid var(--gold); background:#0b1512;">
              <iframe
                loading="lazy"
                style="position:absolute; width:100%; height:100%; top:0; left:0; border:none; padding:0; margin:0;"
                src="${CANVA_UMRAH_EMBED_URL}"
                allowfullscreen="allowfullscreen"
                allow="fullscreen"
                title="Умра — Презентация (Canva)"
              ></iframe>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:10px; font-size:0.84rem;">
              <span>📌 يمكنك تصفّح الشرائح المصورة الأصلية بجودة عالية في «عرض الشريحة + الشرح الفقهي» أو «شبكة جميع الشرائح»:</span>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-gold btn-xs" onclick="window.setCanvaUmrahViewMode('interactive')">🖼️ فتح الشرائح المصورة الأصلية</button>
                <a href="${CANVA_UMRAH_SHORT_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs">↗ فتح الرابط الأصلي: ${CANVA_UMRAH_SHORT_URL}</a>
              </div>
            </div>
          </div>
        ` : currentCanvaUmrahViewMode === "gallery" ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin:10px 0;">
            ${groupPillsHtml}
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:12px; margin-top:10px;">
            ${galleryCardsHtml}
          </div>
        ` : `
          <!-- CHAPTER FILTER PILLS -->
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin:10px 0 8px 0;">
            ${groupPillsHtml}
          </div>

          <!-- SLIDE NUMBER SELECTOR BAR -->
          <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center; margin-bottom:12px;">
            <span class="muted-sm" style="margin-left:4px;">الشريحة / Слайд:</span>
            ${slideNumsHtml}
          </div>

          <!-- ACTIVE SLIDE CARD -->
          <div class="umrah-slide-stage">
            <div class="umrah-slide-stage-head">
              <div>
                <span class="tag gold-tag">${activeSlide.groupLabel} • الشريحة ${activeSlide.num} من 25</span>
                <h4 style="font-family:'Amiri',serif; font-size:1.38rem; color:var(--primary); margin:6px 0 2px 0;">${activeSlide.titleAr}</h4>
                <div style="font-weight:700; font-size:0.98rem; color:var(--text);" dir="ltr">${activeSlide.num}. ${activeSlide.titleKy}</div>
              </div>
              <div style="display:flex; gap:6px; align-items:center;">
                <button type="button" class="btn btn-outline btn-sm" onclick="window.stepCanvaUmrahSlide(-1)">➡ السابقة / Назад</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="window.stepCanvaUmrahSlide(1)">التالية / Вперёд ⬅</button>
              </div>
            </div>

            <!-- ORIGINAL EXPORTED CANVA WEBP SLIDE IMAGE -->
            <div class="umrah-webp-frame" style="position:relative; width:100%; background:#ffffff; border:1.5px solid var(--gold, #d4af37); border-radius:12px; overflow:hidden; margin-bottom:14px; box-shadow:0 8px 24px rgba(0,0,0,0.14);">
              <img
                src="${slideImgSrc}"
                alt="Умра — Слайд ${activeSlide.num}: ${activeSlide.titleKy}"
                class="umrah-webp-slide-img"
                style="width:100%; max-height:560px; object-fit:contain; display:block; margin:0 auto; background:#ffffff;"
              />
            </div>

            ${activeSlide.arabicDua ? `
              <div class="buyu-layer-matn" style="margin:12px 0;">
                <span class="buyu-layer-label">🤲 النص العربي المأثور (الدعاء / التلبية / الذكر في الشريحة)</span>
                <blockquote class="buyu-quote-text" style="font-family:'Amiri',serif; font-size:1.32rem; line-height:2.05;">${activeSlide.arabicDua}</blockquote>
              </div>
            ` : ""}

            <details class="umrah-slide-text-details" open style="margin-top:8px;">
              <summary style="cursor:pointer; font-weight:700; color:var(--primary); padding:6px 0;">📖 نص الشريحة والتأصيل الفقهي الحنفي (Кыргызча • العربية • Русский)</summary>
              <div class="buyu-layer-sharh" dir="ltr" style="text-align:left; margin:10px 0;">
                <span class="buyu-layer-label" dir="rtl" style="display:inline-block; margin-bottom:6px;">📜 Текст слайда презентации (Кыргызча / Арабча окулушу жана мааниси)</span>
                <div style="font-size:0.95rem; color:var(--text);">${kyLinesHtml}</div>
              </div>

              <div class="buyu-layer-pedagogical" style="margin-top:10px;">
                <span class="buyu-layer-label">⚖️ التأصيل الفقهي الحنفي («اللباب في شرح الكتاب» و«الهداية»)</span>
                <p class="buyu-prose-text" style="margin-bottom:6px;">${activeSlide.fiqhNoteAr}</p>
                <p class="buyu-prose-text" dir="ltr" style="text-align:left; font-size:0.9rem; opacity:0.92; margin:0;"><strong>Ханафитский фикх (комментарий):</strong> ${activeSlide.fiqhNoteRu}</p>
              </div>
            </details>
          </div>
        `}
      </div>
    `;
  }

  function refreshAllCanvaUmrahViewers() {
    const inlineWrap = document.getElementById("lubabHajjCanvaInlineWrap");
    if (inlineWrap) {
      inlineWrap.innerHTML = renderCanvaUmrahViewerHtml("umrahInline");
    }
    const majlisWrap = document.getElementById("fiqhMajlisCanvaUmrahWrap");
    if (majlisWrap) {
      majlisWrap.innerHTML = renderCanvaUmrahViewerHtml("umrahMajlis");
    }
    const modalBody = document.getElementById("ilmUmrahCanvaModalBody");
    if (modalBody) {
      modalBody.innerHTML = renderCanvaUmrahViewerHtml("umrahModal");
    }
  }

  window.renderCanvaUmrahViewerHtml = renderCanvaUmrahViewerHtml;

  window.goToCanvaUmrahSlide = function (idx) {
    const max = CANVA_UMRAH_SLIDES.length;
    currentCanvaUmrahSlideIdx = ((Number(idx) || 0) % max + max) % max;
    currentCanvaUmrahViewMode = "interactive";
    refreshAllCanvaUmrahViewers();
  };

  window.stepCanvaUmrahSlide = function (delta) {
    const filtered = getFilteredCanvaUmrahSlides();
    if (!filtered.length) return;
    const curSlide = CANVA_UMRAH_SLIDES[currentCanvaUmrahSlideIdx] || filtered[0];
    let pos = filtered.findIndex(s => s.num === curSlide.num);
    if (pos === -1) pos = 0;
    const nextSlide = filtered[(pos + delta + filtered.length) % filtered.length];
    currentCanvaUmrahSlideIdx = nextSlide.num - 1;
    currentCanvaUmrahViewMode = "interactive";
    refreshAllCanvaUmrahViewers();
  };

  window.setCanvaUmrahGroup = function (groupId) {
    currentCanvaUmrahGroup = groupId || "all";
    const filtered = getFilteredCanvaUmrahSlides();
    if (filtered.length && !filtered.some(s => (s.num - 1) === currentCanvaUmrahSlideIdx)) {
      currentCanvaUmrahSlideIdx = filtered[0].num - 1;
    }
    currentCanvaUmrahViewMode = "interactive";
    refreshAllCanvaUmrahViewers();
  };

  window.setCanvaUmrahViewMode = function (mode) {
    currentCanvaUmrahViewMode = (mode === "embed" || mode === "gallery") ? mode : "interactive";
    refreshAllCanvaUmrahViewers();
  };

  window.openUmrahCanvaModal = function (initialSlideIdx, initialMode) {
    if (typeof initialSlideIdx === "number" && !isNaN(initialSlideIdx)) {
      currentCanvaUmrahSlideIdx = Math.max(0, Math.min(CANVA_UMRAH_SLIDES.length - 1, initialSlideIdx));
    }
    if (initialMode === "embed" || initialMode === "interactive") {
      currentCanvaUmrahViewMode = initialMode;
    }
    let modal = document.getElementById("ilmUmrahCanvaModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ilmUmrahCanvaModal";
      modal.className = "modal-backdrop hidden";
      modal.setAttribute("dir", "rtl");
      modal.style.zIndex = "10005";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:1080px; width:96%; max-height:92vh; display:flex; flex-direction:column; overflow:hidden;">
          <div class="modal-header" style="border-bottom:1px solid var(--border); padding-bottom:12px;">
            <div>
              <span class="badge-pill" style="background:var(--gold-light); color:var(--gold); border:1px solid var(--gold);">🕋 قسم الحج والعمرة في الفقه الحنفي • Canva (25 слайдов)</span>
              <h2 style="margin:6px 0 2px 0; font-family:'Amiri',serif; font-size:1.55rem; color:var(--primary);">العرض التقديمي الشامل لمناسك العمرة والحج («Умра — Презентация»)</h2>
              <p class="muted-sm" style="margin:0;">الإحرام والمواقيت • الطواف وأدعية الأشواط السبعة • السعي بين الصفا والمروة • التحلل بالحلق أو التقصير — مع التأصيل الفقهي من «اللباب» و«الهداية»</p>
            </div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-gold btn-sm" onclick="window.closeUmrahCanvaModal(); window.openFiqhHajjUmrahSection('lesson');">
                📖 دروس كتاب الحج (٥٩–٧٤)
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.closeUmrahCanvaModal(); window.openFiqhHajjUmrahSection('majlis');">
                🕌 المجلس الفقهي (الحج والعمرة)
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.closeUmrahCanvaModal()">✕ إغلاق</button>
            </div>
          </div>
          <div id="ilmUmrahCanvaModalBody" style="flex:1 1 auto; overflow-y:auto; padding:14px 4px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) window.closeUmrahCanvaModal();
      });
    }
    const body = document.getElementById("ilmUmrahCanvaModalBody");
    if (body) {
      body.innerHTML = renderCanvaUmrahViewerHtml("umrahModal");
    }
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  };

  window.closeUmrahCanvaModal = function () {
    const modal = document.getElementById("ilmUmrahCanvaModal");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  };

  window.openFiqhHajjUmrahSection = function (mode) {
    if (mode === "modal") {
      window.openUmrahCanvaModal(0, "interactive");
      return;
    }
    if (typeof window.switchCourse === "function") {
      window.switchCourse("fiqh", false);
    }
    if (typeof window.selectAndPlayLesson === "function") {
      window.selectAndPlayLesson(59, false, true);
    }
    if (mode === "majlis") {
      if (typeof window.switchUnifiedLessonTab === "function") {
        window.switchUnifiedLessonTab("fiqh-majlis");
      }
      if (typeof window.selectFiqhMajlisTopic === "function") {
        window.selectFiqhMajlisTopic("hajj");
      }
      const majlisEl = document.getElementById("utab-fiqh-majlis");
      if (majlisEl) majlisEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const mount = document.getElementById("lubabBuyuOverviewMount");
    if (mount) {
      mount.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  function buildHajjUmrahOverviewInnerHtml(course, lessonNum) {
    const isHidayah = course && course.id === "hidayah";
    return `
      <div class="lubab-buyu-body">
        <div class="buyu-legend-bar" style="justify-content:space-between;">
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <strong>🕋 محتويات قسم الحج والعمرة في الفقه الحنفي:</strong>
            <span class="buyu-legend-pill is-matn">📜 متن القدوري واللباب (الدروس ٥٩–٧٤)</span>
            <span class="buyu-legend-pill is-sharh">🖼️ عرض العمرة التفاعلي (Canva — 25 слайдов)</span>
            <span class="buyu-legend-pill is-note">🤲 أدعية الأشواط السبعة وأحكام الإحرام والطواف والسعي والتحلل</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="${CANVA_UMRAH_SHORT_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs" style="text-decoration:none;">
              ↗ رابط Canva المباشر (canva.link/e71ok03m42rxegf)
            </a>
            <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof switchUnifiedLessonTab==='function') switchUnifiedLessonTab('fiqh-majlis'); if(typeof selectFiqhMajlisTopic==='function') selectFiqhMajlisTopic('hajj');">
              🕌 فتح مختبر الحج والعمرة في المجلس الفقهي
            </button>
          </div>
        </div>

        <nav class="buyu-toc-pills" aria-label="أقسام كتاب الحج والعمرة">
          <a href="#hajj-sec-canva" class="buyu-toc-link">١. العرض التقديمي للعمرة (Canva — 25 شريحة)</a>
          <a href="#hajj-sec-summary" class="buyu-toc-link">٢. خلاصة أحكام العمرة والحج عند الحنفية</a>
          <a href="#hajj-sec-roadmap" class="buyu-toc-link">٣. خريطة دروس كتاب الحج والعمرة (٥٩–٧٤)</a>
        </nav>

        ${renderBuyuSectionCard(
          "hajj-sec-canva",
          "١",
          "العرض التقديمي التفاعلي لمناسك العمرة («Умра — Презентация» • Canva 25 слайдов)",
          `<div id="lubabHajjCanvaInlineWrap">${renderCanvaUmrahViewerHtml("umrahInline")}</div>`
        )}

        ${renderBuyuSectionCard(
          "hajj-sec-summary",
          "٢",
          "خلاصة فرائض وواجبات وسنن العمرة والحج على المذهب الحنفي",
          `
            <div class="buyu-concepts-grid">
              <div class="buyu-mini-card">
                <h5 class="buyu-mini-card-title">١. حكم العمرة وفرائضها (الشرائح ١–٢، ٨)</h5>
                <p class="buyu-prose-text"><strong>الحكم:</strong> سنة مؤكدة في العمر مرة.<br><strong>الشرط والركن:</strong> الإحرام (شرط بالنية مع التلبية)، والطواف حول الكعبة (الركن المفروض أربعة أشواط، والثلاثة الباقية واجبة).</p>
              </div>
              <div class="buyu-mini-card">
                <h5 class="buyu-mini-card-title">٢. الإحرام والميقات والتلبية (الشرائح ٣–٥، ٧)</h5>
                <p class="buyu-prose-text"><strong>انعقاده:</strong> لا ينعقد إلا بالنية المقترنة بالتلبية أو ذكر تعظيم.<br><strong>واجباته:</strong> عدم مجاوزة الميقات بلا إحرام، واجتناب محظورات الإحرام الخمسة (المخيط للرجل، تغطية الرأس والوجه، الطيب، الشعر والأظفار، الصيد والرفث).</p>
              </div>
              <div class="buyu-mini-card">
                <h5 class="buyu-mini-card-title">٣. واجبات الطواف والسعي (الشرائح ٩–١٠، ١٩–٢٢)</h5>
                <p class="buyu-prose-text"><strong>في الطواف:</strong> الطهارة، ستر العورة، البدء بالحجر الأسود، التيامن، الطواف وراء الحطيم، إكمال ٧ أشواط، المشي للقادر، وركعتا الطواف.<br><strong>في السعي:</strong> أن يكون بعد طواف صحيح، البدء بالصفا والختم بالمروة (٧ أشواط)، والمشي للقادر.</p>
              </div>
              <div class="buyu-mini-card">
                <h5 class="buyu-mini-card-title">٤. التحلل بالحلق أو التقصير (الشرائح ٢٣–٢٤)</h5>
                <p class="buyu-prose-text"><strong>المقدار الواجب:</strong> حلق أو تقصير <strong>ربع الرأس</strong> على الأقل (كالمسح في الوضوء) قدر أنملة، واستيعاب الرأس سنة. الحلق للرجل أفضل، ويُكره الحلق للمرأة بل تقصّر من أطراف شعرها قدر أنملة.</p>
              </div>
            </div>
          `
        )}

        ${renderBuyuSectionCard(
          "hajj-sec-roadmap",
          "٣",
          "خريطة دروس «كتاب الحج والعمرة» في شرح اللباب (الدروس ٥٩–٧٤)",
          `
            <div class="buyu-map-table-wrap">
              <table class="buyu-data-table">
                <thead>
                  <tr>
                    <th>الانتقال للدرس</th>
                    <th>الموضوع المقرر في مختصر القدوري وشرح اللباب</th>
                  </tr>
                </thead>
                <tbody>
                  ${HAJJ_LESSONS_ROADMAP.map(row => {
                    const isCur = !isHidayah && Number(lessonNum) === row.lesson;
                    return `
                      <tr>
                        <td style="white-space:nowrap;">
                          <button type="button" class="buyu-lesson-jump-btn ${isCur ? "is-current" : ""}" onclick="if(typeof switchCourse==='function' && '${course ? course.id : "fiqh"}' !== 'fiqh') switchCourse('fiqh', false); if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(${row.lesson}, true, true);">
                            ▶ ${row.title}
                          </button>
                        </td>
                        <td>${row.summary}</td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
          `
        )}
      </div>
    `;
  }

  function renderMajallahLessonBackBadge(course, lessonNum) {
    const metaBox = document.querySelector("#videoTheater .theater-title-meta");
    if (!metaBox) return;

    let mount = document.getElementById("majallahLessonBackMount");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "majallahLessonBackMount";
      mount.className = "majallah-lesson-back-mount hidden";
      metaBox.appendChild(mount);
    }

    const n = parseInt(lessonNum, 10) || 1;
    const book = (course && course.id === "fiqh" && typeof window.getMajallahBookForLubabLesson === "function")
      ? window.getMajallahBookForLubabLesson(n)
      : null;

    if (!book) {
      mount.innerHTML = "";
      mount.classList.add("hidden");
      return;
    }

    const esc = (s) => String(s || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[c]));

    mount.classList.remove("hidden");
    mount.innerHTML = `
      <button type="button" id="majallahLessonBackBtn" class="majallah-back-pill-btn"
        onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${book.turathPage}, 'index', '${esc(book.id)}');">
        ⚖️ مجلة الأحكام: ${esc(book.shortTitleAr || book.titleAr)} (${esc(book.articles)}) ↩
      </button>
    `;
  }

  function renderLubabBuyuOverview(course, lessonNum) {
    const mount = document.getElementById("lubabBuyuOverviewMount");
    if (!mount) return;

    const n = parseInt(lessonNum, 10) || 1;
    const isFiqhHajj = course && course.id === "fiqh" && ((n >= 59 && n <= 74) || n === 29 || n === 30);
    const isHidayahHajj = course && course.id === "hidayah" && (n >= 69 && n <= 79);

    if (isFiqhHajj || isHidayahHajj) {
      mount.classList.remove("hidden");
      const renderKey = `hajj_${course.id}_${n}`;
      if (mount.dataset.renderedLesson === renderKey && document.getElementById("lubabHajjOverviewDetails")) {
        return;
      }
      mount.dataset.renderedLesson = renderKey;
      mount.innerHTML = `
        <details id="lubabHajjOverviewDetails" class="lubab-buyu-details" open dir="rtl">
          <summary class="lubab-buyu-summary">
            <div class="buyu-summary-main">
              <div class="buyu-summary-badges">
                <span class="buyu-badge-source">🕋 كتاب الحج والعمرة • مختصر القدوري وشرح اللباب والهداية</span>
                <span class="buyu-badge-scope">العرض التقديمي للعمرة (Canva — 25 شريحة) + الدروس ٥٩–٧٤</span>
              </div>
              <h3 class="buyu-summary-title">قسم الحج والعمرة ومناسكهما — العرض التفاعلي الشامل («Умра — Презентация»)</h3>
              <p class="buyu-summary-sub">دليل العمرة والحج خطوةً بخطوة: الإحرام والتلبية، الطواف وأدعية الأشواط السبعة، السعي بين الصفا والمروة، والتحلل بالحلق أو التقصير</p>
            </div>
            <span class="buyu-toggle-indicator" aria-hidden="true">
              <span class="buyu-toggle-label-open">▲ طي قسم الحج والعمرة</span>
              <span class="buyu-toggle-label-closed">▼ فتح قسم الحج والعمرة</span>
            </span>
          </summary>
          ${buildHajjUmrahOverviewInnerHtml(course, n)}
        </details>
      `;
      return;
    }

    const majallahBook = (course && course.id === "fiqh" && typeof window.getMajallahBookForLubabLesson === "function")
      ? window.getMajallahBookForLubabLesson(n)
      : null;

    const structuredMap = (course && course.id === "fiqh")
      ? ((typeof window.LUBAB_STRUCTURED_LESSONS !== "undefined" && window.LUBAB_STRUCTURED_LESSONS)
        || (typeof window.LUBAB_LESSONS_77_97 !== "undefined" && window.LUBAB_LESSONS_77_97)
        || null)
      : null;
    const structuredLesson = structuredMap ? structuredMap[String(n)] : null;

    if (!course || course.id !== "fiqh" || ((n < 75 || n > 96) && !majallahBook && !structuredLesson)) {
      mount.dataset.renderedLesson = "";
      mount.innerHTML = "";
      mount.classList.add("hidden");
      return;
    }

    mount.classList.remove("hidden");

    if (n === 75) {
      const existingDetails = document.getElementById("lubabBuyuOverviewDetails");
      if (existingDetails && mount.dataset.renderedLesson === "75") {
        return;
      }
      mount.dataset.renderedLesson = "75";
      mount.innerHTML = `
        <details id="lubabBuyuOverviewDetails" class="lubab-buyu-details" open dir="rtl">
          <summary class="lubab-buyu-summary">
            <div class="buyu-summary-main">
              <div class="buyu-summary-badges">
                <span class="buyu-badge-source">📚 مستند إلى: مختصر القدوري (ص ٧٨–٩١) وشرح اللباب (ج ٢، ص ٣–٥٣)</span>
                <span class="buyu-badge-scope">الدروس ٧٥ – ٩٦ (٢٢ درساً)</span>
              </div>
              <h3 class="buyu-summary-title">نظرة عامة على كتاب البيوع</h3>
              <p class="buyu-summary-sub">تمهيد منهجي وخريطة شاملة لأبواب البيوع والخيارات والربا والسلم والصرف قبل محتوى الدرس ٧٥ المعتاد</p>
            </div>
            <span class="buyu-toggle-indicator" aria-hidden="true">
              <span class="buyu-toggle-label-open">▲ طي النظرة العامة</span>
              <span class="buyu-toggle-label-closed">▼ فتح النظرة العامة</span>
            </span>
          </summary>
          <div class="majallah-buyu-inline-bar">
            <span>⚖️ <strong>ربط مجلة الأحكام العدلية:</strong> يقابل هذا الباب «الكتاب الأول — في البيوع» (المواد ١٠١–٤٠٣).</span>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-gold btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(85, 'index', 'book_1');">
                ⚖️ العودة إلى مجلة الأحكام: كتاب البيوع (المواد ١٠١–٤٠٣) ↩
              </button>
              <button type="button" class="btn btn-outline btn-xs" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(85, 'turath', 'book_1');">
                🌐 قراءة في منصة تراث (ص ٨٥)
              </button>
            </div>
          </div>
          ${buildBuyuOverviewInnerHtml(n)}
        </details>
      `;
      return;
    }

    if (n === 76) {
      const existing76 = document.getElementById("lubabLesson76Details");
      if (existing76 && mount.dataset.renderedLesson === "76") {
        return;
      }
      mount.dataset.renderedLesson = "76";
      mount.innerHTML = `
        <details id="lubabLesson76Details" class="lubab-buyu-details" open dir="rtl">
          <summary class="lubab-buyu-summary">
            <div class="buyu-summary-main">
              <div class="buyu-summary-badges">
                <span class="buyu-badge-source">📚 مستند إلى: مختصر القدوري (ص ٧٨) وشرح اللباب (ج ٢، ص ٤–٦)</span>
                <span class="buyu-badge-scope">الدرس ٧٦ من الدروس ٧٥–٩٦ (كتاب البيوع)</span>
              </div>
              <h3 class="buyu-summary-title">الدرس ٧٦: خِيَارُ الْقَبُولِ وَمَجْلِسُ الْعَقْدِ وَالْأَثْمَانُ الْمُطْلَقَةُ</h3>
              <p class="buyu-summary-sub">التحليل المنهجي الكامل: المفاهيم بالتشكيل، الفروق الحنفية، اللوافت الشائعة، ومسائل الاختبار الذاتي مع الربط المباشر بكتاب البيوع في المجلة</p>
            </div>
            <span class="buyu-toggle-indicator" aria-hidden="true">
              <span class="buyu-toggle-label-open">▲ طي تحليل الدرس ٧٦</span>
              <span class="buyu-toggle-label-closed">▼ فتح تحليل الدرس ٧٦</span>
            </span>
          </summary>
          ${buildLubabLesson76AnalysisHtml()}
        </details>
      `;
      return;
    }

    if (structuredLesson) {
      const renderKey = `structured_${n}`;
      if (mount.dataset.renderedLesson === renderKey && document.getElementById("lubabStructuredLessonDetails")) {
        return;
      }
      mount.dataset.renderedLesson = renderKey;
      const escTitle = String(structuredLesson.titleAr || `الدرس ${n}`).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
      }[c]));
      const escScope = String(structuredLesson.pagesDisplay || "اللباب ج ٢").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
      }[c]));
      const escModTitle = String(structuredLesson.moduleTitleAr || "فقه المعاملات").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
      }[c]));
      const escSub = String(structuredLesson.titleRu || "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
      }[c]));
      mount.innerHTML = `
        <details id="lubabStructuredLessonDetails" class="lubab-buyu-details" open dir="rtl">
          <summary class="lubab-buyu-summary">
            <div class="buyu-summary-main">
              <div class="buyu-summary-badges">
                <span class="buyu-badge-source">📚 مستند إلى: مختصر القدوري وشرح اللباب (${escScope})</span>
                <span class="buyu-badge-scope">${n <= 96 ? `الدرس ${n} من قسم كتاب البيوع (٧٥–٩٦)` : `الدرس ${n} • ${escModTitle} وربط المجلة`}</span>
              </div>
              <h3 class="buyu-summary-title">الدرس ${n}: ${escTitle}</h3>
              <p class="buyu-summary-sub" dir="ltr" style="text-align:left;">${escSub}</p>
            </div>
            <span class="buyu-toggle-indicator" aria-hidden="true">
              <span class="buyu-toggle-label-open">▲ طي تحليل الدرس ${n}</span>
              <span class="buyu-toggle-label-closed">▼ فتح تحليل الدرس ${n}</span>
            </span>
          </summary>
          ${buildStructuredLubabLessonHtml(n, structuredLesson)}
        </details>
      `;
      return;
    }

    if (n >= 77 && n <= 96) {
      mount.dataset.renderedLesson = String(n);
      const curRow = BUYU_LESSONS_ROADMAP.find(r => r.lesson === n);
      mount.innerHTML = `
        <div class="lubab-buyu-helper-bar" dir="rtl">
          <div class="lubab-buyu-helper-text">
            <strong>⚖️ قسم كتاب البيوع (الدرس ${n} من الدروس ٧٥–٩٦):</strong>
            <span>${curRow ? curRow.pages : "اللباب ج ٢"} — يمكنك الرجوع في أي وقت إلى العرض الشامل أو إلى كتاب البيوع في المجلة.</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(85, 'index', 'book_1');">
              ⚖️ مجلة الأحكام: كتاب البيوع (المواد ١٠١–٤٠٣) ↩
            </button>
            <button type="button" class="btn btn-gold btn-sm" onclick="if(typeof selectAndPlayLesson==='function') selectAndPlayLesson(75, true, true);">
              📖 نظرة عامة على كتاب البيوع (الدرس ٧٥) ↩
            </button>
          </div>
        </div>
      `;
      return;
    }

    // Other Majallah-linked Al-Lubab lessons (1, 97, 104, 115, 118, 129, 132, 136, 138, 140, 141, 145, 229, 230, 235, 241)
    if (majallahBook) {
      const renderKey = `majallah_${majallahBook.id}_${n}`;
      if (mount.dataset.renderedLesson === renderKey && document.getElementById("lubabMajallahLessonDetails")) {
        return;
      }
      mount.dataset.renderedLesson = renderKey;
      const esc = (s) => String(s || "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
      }[c]));
      const hasFullLubabLesson = (typeof LUBAB_30_LESSONS !== "undefined") && Boolean(LUBAB_30_LESSONS[String(n)]);
      const statusHtml = hasFullLubabLesson
        ? `<div class="majallah-lesson-status-note is-ready">✅ <strong>مرتبط بالمقالة الأولى:</strong> النص والشرح المنهجي لهذا الدرس متاحان في التبويبات أدناه، مع ربط مباشر بالمادة المقابلة في مجلة الأحكام العدلية.</div>`
        : `<div class="majallah-lesson-status-note">📌 <strong>تنويه منهجي (حالة التحليل):</strong> التحليل النصي المفصّل لهذا الدرس (${n}) من اللباب قيد الإعداد والتحرير العلمي، ويمكنك الآن متابعة الدرس المرئي أعلاه ومراجعة المواد والنصوص المقابلة له في «مجلة الأحكام العدلية» وشرحها «درر الحكام».</div>`;

      mount.innerHTML = `
        <details id="lubabMajallahLessonDetails" class="lubab-buyu-details majallah-lesson-bridge-card" open dir="rtl">
          <summary class="lubab-buyu-summary">
            <div class="buyu-summary-main">
              <div class="buyu-summary-badges">
                <span class="buyu-badge-source">⚖️ ربط مباشر بمجلة الأحكام العدلية • ${esc(majallahBook.num)} (${esc(majallahBook.articles)})</span>
                <span class="buyu-badge-scope">${esc(majallahBook.volPage)} • تراث (ص ${majallahBook.turathPage}) • الدرس ${n}</span>
              </div>
              <h3 class="buyu-summary-title">${esc(majallahBook.titleAr)}</h3>
              <p class="buyu-summary-sub">درر الحكام في شرح مجلة الأحكام للعلامة علي حيدر (ت ١٣٥٤ هـ) — ربط موضوعي مباشر مع الدرس ${n} من «اللباب في شرح الكتاب»</p>
            </div>
            <span class="buyu-toggle-indicator" aria-hidden="true">
              <span class="buyu-toggle-label-open">▲ طي بطاقة الربط</span>
              <span class="buyu-toggle-label-closed">▼ فتح بطاقة الربط</span>
            </span>
          </summary>
          <div class="lubab-buyu-body" style="padding:14px 18px;">
            ${statusHtml}
            <blockquote style="margin:10px 0; padding:10px 14px; background:var(--surface); border-right:3px solid var(--gold, #d4af37); border-radius:8px; font-family:'Amiri',serif; font-size:1.08rem; line-height:1.85;">
              ${esc(majallahBook.excerptAr)}
            </blockquote>
            <p dir="ltr" style="text-align:left; font-size:0.88rem; color:var(--text-muted); margin:0 0 12px 0; line-height:1.55;">
              ${esc(majallahBook.noteRu)}
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              <button type="button" class="btn btn-gold btn-sm" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${majallahBook.turathPage}, 'index', '${esc(majallahBook.id)}');">
                ⚖️ مجلة الأحكام: ${esc(majallahBook.shortTitleAr || majallahBook.titleAr)} (${esc(majallahBook.articles)}) ↩
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="if(typeof window.openMajallahModal==='function') window.openMajallahModal(${majallahBook.turathPage}, 'turath', '${esc(majallahBook.id)}');">
                🖥️ قراءة الشرح في قارئ تراث (ص ${majallahBook.turathPage})
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="if(typeof window.openQawaidFullReader==='function') window.openQawaidFullReader();">
                📐 القواعد الفقهية الـ ٩٩
              </button>
            </div>
          </div>
        </details>
      `;
    }
  }

  // ====== STRICT DISCIPLINE ISOLATION & WORKSPACE CONTROLLER ======
  function renderCourseScopedSharhFallback(course, n) {
    const hasDedicatedAcademicCore = ["munazara", "fiqh", "mantiq", "alfiyyah"].includes(course.id);
    if (hasDedicatedAcademicCore) return;

    const sel = document.getElementById("academicLessonSelect");
    const total = Math.max(1, parseInt(course.totalLessons, 10) || 1);
    if (sel) {
      if (sel.options.length !== total || sel.dataset.courseId !== course.id) {
        sel.dataset.courseId = course.id;
        sel.innerHTML = Array.from({ length: total }, (_, idx) => {
          const lNum = idx + 1;
          const m = (typeof getLessonMetaForCourse === "function") ? getLessonMetaForCourse(course, lNum) : { title: `الدرس ${lNum}` };
          return `<option value="${lNum}">الدرس ${lNum}: ${(m.title || "").slice(0, 52)}</option>`;
        }).join("");
      }
      sel.value = String(n);
    }

    const leadH2 = document.querySelector("#panelExplanationBlock .lead-title-text h2");
    const leadP = document.querySelector("#panelExplanationBlock .lead-title-text p");
    if (leadH2) leadH2.textContent = `الشرح المنهجي — ${course.title} (الدرس ${n})`;
    if (leadP) leadP.textContent = `${course.category || "العلوم الشرعية"} • ${course.instructor || "منهج الأكاديمية"}`;

    const meta = (typeof getLessonMetaForCourse === "function") ? getLessonMetaForCourse(course, n) : { title: `الدرس ${n}` };
    const expContent = document.getElementById("academicLessonExplanationContent");
    if (expContent) {
      let extraHtml = "";
      if (course.id === "hidayah" && typeof getHidayahLessonMeta === "function") {
        const hm = getHidayahLessonMeta(n);
        extraHtml = `<p style="margin-top:8px;"><strong>المبحث المقرر في الهداية:</strong> ${hm.topicAr || meta.title} (ص ${hm.startPage}–${hm.endPage}).</p>`;
      }
      expContent.innerHTML = `
        <div class="matn-prose-block">
          <div style="font-weight:700; color:var(--primary); margin-bottom:6px;">📌 محور الدرس ${n}: ${meta.title || `${course.title} — الدرس ${n}`}</div>
          <p style="margin:0;">يُدرس هذا المبحث ضمن مقرر «${course.title}» (${course.instructor || ""}) بالتزامن مع التسجيل المرئي أعلاه. يمكنك تدوين الفوائد والضوابط في تبويب «ملاحظاتي» ومراجعة الحواشي والمصطلحات المخصصة لهذا المقرر.</p>
          ${extraHtml}
        </div>
      `;
    }

    const panelQuizContainer = document.getElementById("panelQuizContainer");
    if (panelQuizContainer) panelQuizContainer.innerHTML = "";
  }

  function syncDisciplineWorkspace(courseId, lessonNum) {
    if (typeof getActiveCourse !== "function") return;
    const course = getActiveCourse();
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    const n = parseInt(lessonNum || prog.currentLesson || 1, 10) || 1;
    const cfg = getDisciplineConfig(course);

    // 1. Strict visibility for every tab button in #mainTabsNav based on cfg.allowedTabs
    document.querySelectorAll("#mainTabsNav .unified-tab-btn[data-utab]").forEach(btn => {
      const tabKey = btn.dataset.utab;
      const isAllowed = cfg.allowedTabs.includes(tabKey);
      btn.style.display = isAllowed ? "inline-flex" : "none";
    });

    // 2. Automatic reset to safe base tab if current tab is not allowed in the new course
    if (!cfg.allowedTabs.includes(activeUnifiedTab)) {
      window.switchUnifiedLessonTab(cfg.allowedTabs[0] || "matn");
    }

    // 3. Strict isolation of course-specific panels & tools (prevent cross-course leaks)
    const lubabHashiyaPanel = document.getElementById("lubabHashiyaReviewPanel");
    if (lubabHashiyaPanel) {
      if (!cfg.hasHashiyaPanel || course.id !== "fiqh") {
        lubabHashiyaPanel.classList.add("hidden");
        lubabHashiyaPanel.style.display = "none";
      } else {
        lubabHashiyaPanel.style.display = "";
      }
    }

    const lubabQawaidBlock = document.getElementById("lubabQawaidLessonBlock");
    if (lubabQawaidBlock && course.id !== "fiqh") {
      lubabQawaidBlock.innerHTML = "";
      lubabQawaidBlock.classList.add("hidden");
    }

    const bookBlock = document.getElementById("panelBookReaderBlock");
    if (bookBlock) {
      bookBlock.style.display = cfg.hasBookReader ? "block" : "none";
    }

    const openSlidesModalBtn = document.getElementById("openSlidesModalBtn");
    if (openSlidesModalBtn) {
      openSlidesModalBtn.style.display = cfg.hasSlides ? "inline-flex" : "none";
    }

    const sharhHeader = document.querySelector("#utab-sharh .academic-panel-header");
    if (sharhHeader) {
      sharhHeader.style.display = cfg.hasDebateSimulator ? "flex" : "none";
    }

    const sharhTools = document.querySelector("#utab-sharh .academic-tools-cluster");
    if (sharhTools) {
      const slidesBtn = sharhTools.querySelector("[onclick*='openAcademicLessonSlides']");
      const debateBtn = sharhTools.querySelector("[onclick*='openDebateSimulator']");
      if (slidesBtn) slidesBtn.style.display = "none";
      if (debateBtn) debateBtn.style.display = cfg.hasDebateSimulator ? "inline-flex" : "none";
    }

    ["openDedicatedLessonBtn", "openDebateSimulatorBtn", "openSourceRegistryBtn", "openAcademicSlidesBtn"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = cfg.hasDebateSimulator ? "inline-flex" : "none";
    });

    ["openSyllogismModalBtn", "openSyllogismStandaloneBtn", "downloadPptxBtn"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = (course.id === "mantiq") ? "inline-flex" : "none";
    });

    // Show Qawaid Reader button in top header ONLY for Fiqh & Usul courses
    const qawaidTopBtn = document.getElementById("openQawaidReaderBtn");
    if (qawaidTopBtn) {
      qawaidTopBtn.style.display = (cfg.faculty === "fiqh") ? "inline-flex" : "none";
    }

    // 4. Sync Fiqh Majlis topic when active course is fiqh or hidayah
    if (cfg.extraTab === "fiqh-majlis" && typeof window.syncFiqhMajlisForCourseLesson === "function") {
      window.syncFiqhMajlisForCourseLesson(course.id, n);
    }

    // 5. Ensure Sharh & Quiz never retain stale content from other courses
    renderCourseScopedSharhFallback(course, n);
  }

  window.syncDisciplineWorkspace = syncDisciplineWorkspace;

  // ====== 3-LAYER NAVIGATION CONTROLLER (CATALOG -> COURSE LESSONS -> LESSON) ======
  let currentAcademyLayer = "catalog";

  // ====== LESSON LINKS: #/course/<id>, #/lesson/<id>/<n> ======
  let routeTimer = null;

  function currentRoute() {
    if (currentAcademyLayer === "catalog") return "";
    const id = encodeURIComponent(getActiveCourse().id);
    return currentAcademyLayer === "course"
      ? `#/course/${id}`
      : `#/lesson/${id}/${getActiveProgress().currentLesson || 1}`;
  }

  function syncRoute(replace) {
    clearTimeout(routeTimer);
    routeTimer = null;
    const route = currentRoute();
    if (location.hash === route || location.hash.startsWith("#/labs/")) return;
    history[replace ? "replaceState" : "pushState"](null, "", route || location.pathname + location.search);
  }

  // Отложено, чтобы switchCourse + setAcademyLayer за один клик дали одну запись в истории.
  function scheduleRouteSync() {
    if (!routeTimer) routeTimer = setTimeout(() => syncRoute(false), 0);
  }

  function applyRoute() {
    const hash = location.hash;
    if (hash.startsWith("#/labs/")) return;
    if (hash !== currentRoute()) {
      const m = hash.match(/^#\/(course|lesson)\/([^/]+)(?:\/(\d+))?$/);
      let id = "";
      try { id = m ? decodeURIComponent(m[2]) : ""; } catch (e) {}
      if (Object.hasOwn(getAllCoursesMap(), id)) {
        if (getActiveCourse().id !== id) window.switchCourse(id, false);
        if (m[1] === "lesson") window.selectAndPlayLesson(Number(m[3]) || 1, false);
        else window.setAcademyLayer("course");
      } else if (!hash || hash.startsWith("#/")) {
        window.setAcademyLayer("catalog");
      }
      // Иначе это якорь внутри урока (#l76-sec-matn): остаёмся в уроке, syncRoute вернёт его адрес.
    }
    syncRoute(true);
  }

  function updateLayerBreadcrumbs(course, lessonNum) {
    if (!course) return;
    const n = parseInt(lessonNum, 10) || 1;
    const courseCrumb = document.getElementById("layerCourseCrumbTitle");
    if (courseCrumb) courseCrumb.textContent = course.title || "قائمة دروس المقرر";

    const openCurBtn = document.getElementById("openCurrentLessonFromListBtn");
    if (openCurBtn) openCurBtn.textContent = `▶ فتح الدرس الحالي (${n})`;

    const lessonCrumb = document.getElementById("layerLessonCrumbTitle");
    if (lessonCrumb) lessonCrumb.textContent = `${course.title} • الدرس ${n} من ${course.totalLessons}`;
  }

  window.setAcademyLayer = function (layer, opts) {
    const allowedLayers = ["catalog", "course", "lesson"];
    const nextLayer = allowedLayers.includes(layer) ? layer : "catalog";
    currentAcademyLayer = nextLayer;
    scheduleRouteSync();

    document.body.classList.remove("layer-catalog", "layer-course", "layer-lesson");
    document.body.classList.add(`layer-${nextLayer}`);

    // Explicitly hide all layers first, then show ONLY the active layer (CSS-independent safety)
    const catalogPanel = document.getElementById("courseDropdownPanel");
    const facultyBar = document.getElementById("facultyDisciplineBar");
    const focusStrip = document.querySelector(".hero .focus-progress-strip");
    const workspaceShell = document.getElementById("academyWorkspaceShell");
    const courseNavBar = document.getElementById("layerCourseNavBar");
    const lessonNavBar = document.getElementById("layerLessonNavBar");
    const sidebar = document.getElementById("sidebar");
    const mainCol = document.querySelector(".academy-main-column");

    if (catalogPanel) {
      catalogPanel.classList.toggle("hidden", nextLayer !== "catalog");
      catalogPanel.style.setProperty("display", nextLayer === "catalog" ? "block" : "none", "important");
    }
    if (facultyBar) {
      facultyBar.style.setProperty("display", nextLayer === "catalog" ? "flex" : "none", "important");
    }
    if (focusStrip) {
      focusStrip.style.setProperty("display", nextLayer === "catalog" ? "block" : "none", "important");
    }
    if (workspaceShell) {
      workspaceShell.style.setProperty("display", nextLayer === "catalog" ? "none" : "block", "important");
    }
    if (courseNavBar) {
      courseNavBar.style.setProperty("display", nextLayer === "course" ? "flex" : "none", "important");
    }
    if (lessonNavBar) {
      lessonNavBar.style.setProperty("display", nextLayer === "lesson" ? "flex" : "none", "important");
    }
    if (sidebar) {
      sidebar.style.setProperty("display", nextLayer === "course" ? "block" : "none", "important");
    }
    if (mainCol) {
      mainCol.style.setProperty("display", nextLayer === "lesson" ? "block" : "none", "important");
    }

    // Pause video & close floating miniplayer cleanly when leaving the lesson layer
    if (nextLayer !== "lesson") {
      if (typeof toggleFloatingMiniplayer === "function" && typeof state !== "undefined" && state.isMiniplayer) {
        try { toggleFloatingMiniplayer(false); } catch (e) {}
      }
      if (window.ytPlayer && typeof window.ytPlayer.pauseVideo === "function") {
        try { window.ytPlayer.pauseVideo(); } catch (e) {}
      }
    }

    const course = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    if (course) {
      if (course.id === "alfiyyah" && nextLayer !== "catalog" && typeof loadAlfiyyahCorpus === "function") {
        loadAlfiyyahCorpus();
      }
      updateLayerBreadcrumbs(course, prog.currentLesson || 1);
      if (nextLayer === "course") {
        renderLessonsSidebar(course, prog.currentLesson || 1);
      }
    }

    if (!opts || opts.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  window.showLayer = window.setAcademyLayer;
  window.goHome = function () {
    window.setAcademyLayer("catalog");
  };

  window.openActiveCourseCurrentLesson = function () {
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    if (typeof window.selectAndPlayLesson === "function") {
      window.selectAndPlayLesson(prog.currentLesson || 1, true);
    } else {
      window.setAcademyLayer("lesson");
    }
  };

  window.toggleLessonsSidebar = function () {
    if (currentAcademyLayer === "lesson") {
      window.setAcademyLayer("course");
    } else if (currentAcademyLayer === "course") {
      window.setAcademyLayer("catalog");
    } else {
      window.setAcademyLayer("course");
    }
  };

  // ====== FULL HEADER & WORKSPACE SYNC ======
  function syncUnifiedWorkspace(courseId, lessonNum) {
    if (typeof getActiveCourse !== "function") return;
    const course = getActiveCourse();
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    const n = parseInt(lessonNum || prog.currentLesson || 1, 10) || 1;
    scheduleRouteSync();

    // 1. Compact counter & course pill with Madrasa Level
    const lvlInfo = COURSE_LEVEL_MAP[course.id] || { level: 1, label: "المستوى 1: المبتدئ" };
    const counterEl = document.getElementById("compactLessonCounter");
    if (counterEl) counterEl.textContent = `الدرس ${n} من ${course.totalLessons}`;
    const pillEl = document.getElementById("playerCoursePill");
    if (pillEl) pillEl.textContent = `${course.icon || "📘"} ${course.category || course.title} • ${lvlInfo.label}`;

    // 2. Suppress duplicate bottom matn block
    const dupBlock = document.getElementById("currentLessonMatnBlock");
    if (dupBlock) {
      dupBlock.classList.add("hidden");
      dupBlock.style.display = "none";
    }

    // 3. Always keep video theater visible unless user collapsed it
    if (typeof applyTheaterVisibility === "function") {
      applyTheaterVisibility();
    }

    // 4. Run strict discipline isolation first, then update active course views
    syncDisciplineWorkspace(course.id, n);
    updateLayerBreadcrumbs(course, n);
    renderMajallahLessonBackBadge(course, n);
    renderLubabBuyuOverview(course, n);
    renderUnifiedMatnTab(course, n);
    renderUnifiedHashiyaTab(course, n);
    renderUnifiedTermsTab(course, n);
    renderLubabQawaidForLesson(course, n);
    renderUnifiedBuiltinPdfBar(course);
    syncUnifiedQuizVisibility();
    renderFacultyQuickCourses();
    renderLessonsSidebar(course, n);
  }

  window.syncMajallahBackBadge = function () {
    if (typeof getActiveCourse !== "function") return;
    const course = getActiveCourse();
    const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
    const n = parseInt(prog.currentLesson || 1, 10) || 1;
    renderMajallahLessonBackBadge(course, n);
    renderLubabBuyuOverview(course, n);
  };

  // ====== HOOK EXISTING FUNCTIONS CLEANLY ======
  function installHooks() {
    window.setPlatformMode = function () {
      if (typeof applyTheaterVisibility === "function") {
        applyTheaterVisibility();
      }
    };

    if (typeof window.switchCourse === "function") {
      const origSwitchCourse = window.switchCourse;
      window.switchCourse = function (courseId, autoplay) {
        const prevTab = activeUnifiedTab || "matn";
        origSwitchCourse(courseId, autoplay);
        const cfg = getDisciplineConfig(courseId);
        const safeTab = cfg.allowedTabs.includes(prevTab) ? prevTab : "matn";
        window.switchUnifiedLessonTab(safeTab);
        const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
        syncUnifiedWorkspace(courseId, prog.currentLesson || 1);
      };
    }

    if (typeof window.selectAndPlayLesson === "function") {
      const origSelectLesson = window.selectAndPlayLesson;
      window.selectAndPlayLesson = function (lessonNum, autoplay, scrollToPlayer) {
        origSelectLesson(lessonNum, autoplay, scrollToPlayer);
        const course = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
        if (course) syncUnifiedWorkspace(course.id, lessonNum);
        window.setAcademyLayer("lesson", { scroll: true });
      };
    }

    if (typeof window.renderAcademicLessonPanel === "function") {
      const origRenderAcademic = window.renderAcademicLessonPanel;
      window.renderAcademicLessonPanel = function (lessonNum) {
        origRenderAcademic(lessonNum);
        const course = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
        if (course) syncUnifiedWorkspace(course.id, lessonNum);
      };
    }

    if (typeof window.loadCourseVideoInPlayer === "function") {
      const origLoadVideo = window.loadCourseVideoInPlayer;
      window.loadCourseVideoInPlayer = function (lessonNum, autoplay) {
        origLoadVideo(lessonNum, autoplay);
        const dupBlock = document.getElementById("currentLessonMatnBlock");
        if (dupBlock) {
          dupBlock.classList.add("hidden");
          dupBlock.style.display = "none";
        }
      };
    }

    if (typeof window.saveState === "function") {
      const origSaveState = window.saveState;
      window.saveState = function () {
        origSaveState();
        const course = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
        const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : { currentLesson: 1 };
        if (course) renderLessonsSidebar(course, prog.currentLesson || 1);
      };
    }

    window.syncUnifiedWorkspace = syncUnifiedWorkspace;

    // Initial sync — start on Layer 1 (Main Menu / Course Catalog)
    if (typeof getActiveCourse === "function" && typeof getActiveProgress === "function") {
      const c = getActiveCourse();
      const p = getActiveProgress();
      syncUnifiedWorkspace(c.id, p.currentLesson || 1);
    }
    window.setAcademyLayer("catalog", { scroll: false });
    const openHajj = window.location.hash === "#hajj-umrah";
    applyRoute();
    window.addEventListener("hashchange", applyRoute);

    if (openHajj) {
      setTimeout(() => {
        if (typeof window.openFiqhHajjUmrahSection === "function") {
          window.openFiqhHajjUmrahSection("lesson");
        }
      }, 120);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks);
  } else {
    installHooks();
  }
})();
