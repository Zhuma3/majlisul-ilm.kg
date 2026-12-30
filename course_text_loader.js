// ==========================================================================
// COURSE TEXT LOADER (window.IlmCourseText)
// The large book texts (*_book_data.js) are not in index.html: each one is
// loaded once, the first time its course (or its book passport) is opened.
// ==========================================================================

(function () {
  "use strict";

  // Keep ?v= in step with the file: bump it whenever the file changes.
  const BOOKS = {
    alfiyyah: {
      src: "alfiyyah_book_data.js?v=6",
      varName: "ALFIYYAH_CORPUS",
      isDefined: () => typeof ALFIYYAH_CORPUS !== "undefined",
      emptyUntilLoaded: ["unifiedMatnContent", "academicLessonExplanationContent", "bookPageTextContent", "panelQuizContainer"]
    },
    fiqh: {
      src: "lubab_book_data.js?v=6",
      varName: "LUBAB_BOOK_PAGES",
      isDefined: () => typeof LUBAB_BOOK_PAGES !== "undefined",
      emptyUntilLoaded: ["bookPageTextContent"]
    },
    hidayah: {
      src: "hidayah_book_data.js?v=6",
      varName: "HIDAYAH_BOOK_PAGES",
      isDefined: () => typeof HIDAYAH_BOOK_PAGES !== "undefined",
      emptyUntilLoaded: ["unifiedMatnContent"]
    },
    mantiq: {
      src: "mantiq_book_data.js?v=6",
      varName: "MANTIQ_BOOK_PAGES",
      isDefined: () => typeof MANTIQ_BOOK_PAGES !== "undefined",
      emptyUntilLoaded: []
    },
    munazara: {
      src: "munazara_book_data.js?v=6",
      varName: "MUHYI_AL_DIN_BOOK_PAGES",
      isDefined: () => typeof MUHYI_AL_DIN_BOOK_PAGES !== "undefined",
      emptyUntilLoaded: ["bookPageTextContent"]
    }
  };

  const pending = {};

  function isReady(courseId) {
    const book = BOOKS[courseId];
    return !book || book.isDefined();
  }

  function load(courseId) {
    if (isReady(courseId)) return Promise.resolve();
    if (pending[courseId]) return pending[courseId];

    pending[courseId] = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = BOOKS[courseId].src;
      const fail = () => {
        script.remove();
        delete pending[courseId]; // the next call tries again
        reject(new Error(`Could not load ${BOOKS[courseId].src}`));
      };
      script.onload = () => (isReady(courseId) ? resolve() : fail());
      script.onerror = fail;
      document.head.appendChild(script);
    });
    return pending[courseId];
  }

  function courseIdForVar(varName) {
    return Object.keys(BOOKS).find(cid => BOOKS[cid].varName === varName) || null;
  }

  function loadAll() {
    return Promise.all(Object.keys(BOOKS).map(load));
  }

  // ====== LESSON SCREEN ======
  function showNotice(courseId, failed) {
    let notice = document.getElementById("courseTextNotice");
    if (!notice) {
      const tabs = document.getElementById("mainTabsNav");
      if (!tabs) return;
      notice = document.createElement("div");
      notice.id = "courseTextNotice";
      notice.className = "unified-card";
      notice.setAttribute("role", "status");
      tabs.before(notice);
    }
    notice.textContent = failed
      ? "⚠️ تعذّر تحميل نص الكتاب. تحقّق من اتصالك بالإنترنت. "
      : "⏳ جارٍ تحميل نص الكتاب…";
    if (failed) {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "btn btn-primary btn-sm";
      retry.textContent = "إعادة المحاولة";
      retry.onclick = () => showInLesson(courseId);
      notice.appendChild(retry);
    }
  }

  function hideNotice() {
    const notice = document.getElementById("courseTextNotice");
    if (notice) notice.remove();
  }

  // Called after a lesson is rendered. If its book text is missing, clears what
  // the previous course left behind, loads the text and renders the lesson again.
  function showInLesson(courseId) {
    if (isReady(courseId)) {
      hideNotice();
      return;
    }
    showNotice(courseId, false);
    BOOKS[courseId].emptyUntilLoaded.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = "";
    });

    const alreadyWaiting = Boolean(pending[courseId]) && pending[courseId].lessonWaiting;
    const request = load(courseId);
    if (alreadyWaiting) return;
    request.lessonWaiting = true;

    const isStillOpen = () => getActiveCourse().id === courseId;
    request.then(
      () => {
        if (!isStillOpen()) return;
        hideNotice();
        const lessonNum = getActiveProgress().currentLesson || 1;
        if (courseId === "hidayah") {
          window.syncUnifiedWorkspace(courseId, lessonNum);
        } else {
          window.renderAcademicLessonPanel(lessonNum);
        }
      },
      () => {
        if (isStillOpen()) showNotice(courseId, true);
      }
    );
  }

  window.IlmCourseText = { isReady, load, loadAll, courseIdForVar, showInLesson };
})();
