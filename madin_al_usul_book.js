// ==========================================================================
// ILM ACADEMY — «معدن الأصول (شرح أصول الشاشي)» ADDITIVE BOOK MODULE
// Verified directly from the printed title page of the uploaded thesis PDFs:
// Author: الشيخ صفيّ بن نصير النعماني الهندي الحنفي (توفي سنة ٨١٩ هـ)
// Editor: ردّاد بن سليم بن عبد الله القرشي • Supervisor: د. محمد المختار الشنقيطي
// Islamic University of Madinah — 1433–1434 AH (4 PDF volumes, 757 pages)
// ==========================================================================
(function () {
  "use strict";

  const BOOK_META = {
    titleAr: "معدن الأصول (شرح أصول الشاشي)",
    fullTitleAr: "معدن الأصول (شرح أصول الشاشي) في أصول الفقه على مذهب أبي حنيفة",
    authorAr: "الشيخ صفيّ بن نصير النعماني الهندي الحنفي (توفي سنة ٨١٩ هـ)",
    scopeAr: "من بداية حروف المعاني إلى نهاية الكتاب",
    editorAr: "ردّاد بن سليم بن عبد الله القرشي (رسالة ماجستير)",
    supervisorAr: "فضيلة الدكتور محمد المختار بن محمد الأمين الشنقيطي",
    institutionAr: "الجامعة الإسلامية بالمدينة المنورة — كلية الشريعة — قسم أصول الفقه (١٤٣٣–١٤٣٤ هـ)",
    totalPagesLabel: "٧٥٧ صفحة (٤ أجزاء PDF)",
  };

  const PARTS = [
    { key: "tahqiq", label: "📖 قسم التحقيق (٦٠٤ ص)", shortLabel: "قسم التحقيق", pages: "٦٠٤ ص", size: "9.3 MB", src: "assets/books/madin_al_usul/tahqiq.pdf", downloadName: "madin_al_usul_tahqiq.pdf" },
    { key: "study", label: "📚 قسم الدراسة (٧٧ ص)", shortLabel: "قسم الدراسة", pages: "٧٧ ص", size: "3.1 MB", src: "assets/books/madin_al_usul/study.pdf", downloadName: "madin_al_usul_study.pdf" },
    { key: "indices", label: "📑 قسم الفهارس (٥٩ ص)", shortLabel: "قسم الفهارس العامة", pages: "٥٩ ص", size: "2.5 MB", src: "assets/books/madin_al_usul/indices.pdf", downloadName: "madin_al_usul_indices.pdf" },
    { key: "summary", label: "📝 ملخص الرسالة (١٧ ص)", shortLabel: "ملخص الرسالة", pages: "١٧ ص", size: "0.9 MB", src: "assets/books/madin_al_usul/summary.pdf", downloadName: "madin_al_usul_summary.pdf" },
  ];

  function injectStyles() {
    if (document.getElementById("madinUsulStyles")) return;
    const style = document.createElement("style");
    style.id = "madinUsulStyles";
    style.textContent =
      ".madin-modal-shell{width:min(1180px,96vw);max-height:94vh;display:flex;flex-direction:column;background:var(--surface,#ffffff);color:var(--text,#1e1b16);border-radius:20px;border:1px solid #c9a55a;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);direction:rtl;}" +
      "body.dark .madin-modal-shell,body.dark-mode .madin-modal-shell{background:#122019;color:#f3efe4;border-color:rgba(226,194,117,.45);}" +
      ".madin-modal-head{padding:16px 20px;border-bottom:1px solid var(--border,#e4dccb);background:linear-gradient(135deg,#00221d,#14382a);color:#f7f1e3;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;}" +
      ".madin-modal-head h2{margin:3px 0;font-family:'Amiri',serif;font-size:1.55rem;color:#f7f1e3;}" +
      ".madin-meta-line{font-size:.82rem;color:rgba(247,241,227,.84);line-height:1.55;}" +
      ".madin-parts-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 18px;background:var(--bg,#fbf7ef);border-bottom:1px solid var(--border,#e4dccb);}" +
      "body.dark .madin-parts-bar,body.dark-mode .madin-parts-bar{background:#18261f;border-bottom-color:#2c3d34;}" +
      ".madin-part-btn{padding:6px 13px;border-radius:999px;border:1px solid var(--border,#e4dccb);background:var(--surface,#fff);color:var(--text,#1e1b16);font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;}" +
      "body.dark .madin-part-btn,body.dark-mode .madin-part-btn{background:#1b2a23;color:#f3efe4;border-color:#2c3d34;}" +
      ".madin-part-btn.active{background:#1f4d3a;color:#fbf7ef;border-color:#1f4d3a;}" +
      "body.dark .madin-part-btn.active,body.dark-mode .madin-part-btn.active{background:linear-gradient(180deg,#e9c878,#c79a44);color:#1e1608;border-color:transparent;}" +
      ".madin-frame-wrap{flex:1 1 auto;min-height:62vh;background:#2a2f2c;}" +
      ".madin-frame{width:100%;height:68vh;border:0;display:block;background:#fff;}" +
      ".madin-actions-spacer{flex:1;}" +
      "#madinUsulCloseBtn{background:rgba(255,255,255,.14)!important;color:#f7f1e3!important;border:1px solid rgba(226,194,117,.65)!important;}" +
      "#madinUsulCloseBtn:hover{background:rgba(226,194,117,.28)!important;}" +
      "#ilmMadinUsulDeptCard{text-align:right;font:inherit;}";
    document.head.appendChild(style);
  }

  function ensureModal() {
    let modal = document.getElementById("ilmMadinUsulModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "ilmMadinUsulModal";
    modal.className = "ilm-acad-modal-backdrop hidden";
    modal.style.zIndex = "1150";
    modal.innerHTML =
      '<div class="madin-modal-shell" role="dialog" aria-modal="true" aria-label="' + BOOK_META.titleAr + '">' +
        '<div class="madin-modal-head">' +
          "<div>" +
            '<div style="font-size:.76rem;font-weight:700;color:#e2c275;">قسم أصول الفقه • كتاب محقق موثّق من الغلاف الأصلي</div>' +
            "<h2>" + BOOK_META.fullTitleAr + "</h2>" +
            '<div class="madin-meta-line">' +
              "<strong>المؤلف:</strong> " + BOOK_META.authorAr + " • <strong>النطاق:</strong> " + BOOK_META.scopeAr + "<br>" +
              "<strong>تحقيق:</strong> " + BOOK_META.editorAr + " • <strong>إشراف:</strong> " + BOOK_META.supervisorAr + "<br>" +
              BOOK_META.institutionAr +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-outline btn-sm" id="madinUsulCloseBtn" style="color:#f7f1e3;border-color:rgba(226,194,117,.5);">✕ إغلاق</button>' +
        "</div>" +
        '<div class="madin-parts-bar">' +
          PARTS.map(function (p) {
            return '<button type="button" class="madin-part-btn" data-madin-part="' + p.key + '">' + p.label + "</button>";
          }).join("") +
          '<span class="madin-actions-spacer"></span>' +
          '<a id="madinOpenTabLink" class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + PARTS[0].src + '">↗ فتح PDF في تبويب مستقل</a>' +
          '<a id="madinDownloadLink" class="btn btn-gold btn-sm" download="' + PARTS[0].downloadName + '" href="' + PARTS[0].src + '">⬇ تحميل هذا الجزء (PDF)</a>' +
          '<button type="button" class="btn btn-outline btn-sm" id="madinOpenShashiBtn">📖 افتح المتن: أصول الشاشي ←</button>' +
        "</div>" +
        '<div class="madin-frame-wrap">' +
          '<iframe id="madinUsulIframe" class="madin-frame" title="' + BOOK_META.titleAr + '"></iframe>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    function closeModal() {
      modal.classList.add("hidden");
      const iframe = modal.querySelector("#madinUsulIframe");
      if (iframe) iframe.setAttribute("src", "about:blank");
    }
    modal.querySelector("#madinUsulCloseBtn").addEventListener("click", closeModal);
    modal.querySelector("#madinOpenShashiBtn").addEventListener("click", function () {
      closeModal();
      if (typeof window.openUsulShashiModal === "function") {
        window.openUsulShashiModal();
      }
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    modal.querySelectorAll("[data-madin-part]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectPart(btn.getAttribute("data-madin-part"));
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
    return modal;
  }

  function selectPart(partKey) {
    const modal = ensureModal();
    const part = PARTS.find(function (p) { return p.key === partKey; }) || PARTS[0];
    modal.querySelectorAll("[data-madin-part]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-madin-part") === part.key);
    });
    const iframe = modal.querySelector("#madinUsulIframe");
    if (iframe && iframe.getAttribute("src") !== part.src) {
      iframe.setAttribute("src", part.src);
    }
    const openLink = modal.querySelector("#madinOpenTabLink");
    if (openLink) openLink.setAttribute("href", part.src);
    const dlLink = modal.querySelector("#madinDownloadLink");
    if (dlLink) {
      dlLink.setAttribute("href", part.src);
      dlLink.setAttribute("download", part.downloadName);
    }
  }

  function openMadinAlUsulModal(partKey) {
    injectStyles();
    const modal = ensureModal();
    selectPart(partKey || "tahqiq");
    modal.classList.remove("hidden");
  }

  window.openMadinAlUsulModal = openMadinAlUsulModal;

  function injectDeptCard() {
    const sec = document.querySelector('section.ilm-dept-section[data-dept="usul"]');
    if (!sec) return;
    const grid = sec.querySelector(".ilm-dept-grid");
    if (!grid || grid.querySelector("#ilmMadinUsulDeptCard")) return;

    const card = document.createElement("button");
    card.type = "button";
    card.id = "ilmMadinUsulDeptCard";
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.dataset.ilmLevel = "advanced";
    card.dataset.ilmFeatures = "pdf";
    card.innerHTML =
      '<div class="ilm-course-cover ilm-cover-fiqh">' +
        '<span class="ilm-cover-level-pill ilm-level-advanced">متقدم</span>' +
        '<div class="ilm-cover-calligraphy">' +
          '<div class="ilm-cover-title">معدن الأصول</div>' +
          '<div class="ilm-cover-sub">شرح أصول الشاشي • ٤ أجزاء PDF</div>' +
        "</div>" +
      "</div>" +
      '<div class="course-card-top" style="margin-top:6px;">' +
        '<span class="course-cat-badge">أصول الفقه الحنفي</span>' +
        '<span class="course-pct-badge ilm-badge-start">٧٥٧ صفحة</span>' +
      "</div>" +
      '<div class="course-card-title">' + BOOK_META.titleAr + "</div>" +
      '<div class="course-instructor-line">' + BOOK_META.authorAr + "</div>" +
      '<div class="course-card-meta">تحقيق: ردّاد بن سليم القرشي • الجامعة الإسلامية بالمدينة المنورة (١٤٣٣–١٤٣٤ هـ)</div>' +
      '<div class="ilm-card-cta-footer"><span class="ilm-module-open-link">📖 تصفّح الكتاب (٤ أجزاء PDF) ←</span></div>';
    card.addEventListener("click", function () {
      openMadinAlUsulModal("tahqiq");
    });
    grid.appendChild(card);

    // Update department counter badge cleanly if present
    const countEl = sec.querySelector(".ilm-dept-count");
    if (countEl && !countEl.dataset.madinAdded) {
      countEl.dataset.madinAdded = "1";
      const total = grid.querySelectorAll(".course-card-btn, .ilm-module-card-btn").length;
      countEl.textContent = total + " مواد";
    }
  }

  function injectLibraryCard() {
    const libSec = document.getElementById("ilmAcademicLibrarySection");
    if (!libSec) return;
    const grid = libSec.querySelector(".ilm-acad-grid");
    if (!grid || grid.querySelector("#ilmMadinUsulLibCard")) return;

    // Respect active category chip if present (only show under All or Usul al-Fiqh)
    const activeChip = libSec.querySelector(".ilm-acad-chip.active");
    if (activeChip) {
      const catText = (activeChip.textContent || "").trim();
      const catAttr = activeChip.getAttribute("data-cat") || activeChip.getAttribute("data-category") || "";
      const isAll = catAttr === "all" || catText.indexOf("الكل") !== -1;
      const isUsul = catAttr === "usul_al_fiqh" || catAttr === "2" || catText.indexOf("أصول الفقه") !== -1;
      if (!isAll && !isUsul) return;
    }

    const card = document.createElement("article");
    card.id = "ilmMadinUsulLibCard";
    card.className = "ilm-acad-card";
    card.innerHTML =
      '<div class="ilm-acad-card-top" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span class="ilm-acad-badge verified" title="مأخوذ مباشرة من صفحة الغلاف المطبوع للرسالة">✓ موثّق من الغلاف الأصلي</span>' +
        '<span style="font-size:.76rem;opacity:.75;">أصول الفقه • PDF</span>' +
      "</div>" +
      '<h3 style="font-family:Amiri,serif;margin:8px 0 4px;">' + BOOK_META.fullTitleAr + "</h3>" +
      '<p style="font-size:.86rem;margin:2px 0;"><strong>المؤلف:</strong> ' + BOOK_META.authorAr + "</p>" +
      '<p style="font-size:.82rem;opacity:.82;margin:2px 0;">' + BOOK_META.scopeAr + " • تحقيق: " + BOOK_META.editorAr + "</p>" +
      '<p style="font-size:.8rem;opacity:.75;margin:2px 0 10px;">' + BOOK_META.institutionAr + " — " + BOOK_META.totalPagesLabel + "</p>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
        '<button type="button" class="ilm-acad-btn" id="madinLibOpenBtn">📖 فتح قارئ PDF (٤ أجزاء)</button>' +
      "</div>";
    card.querySelector("#madinLibOpenBtn").addEventListener("click", function () {
      openMadinAlUsulModal("tahqiq");
    });
    grid.prepend(card);
  }

  function sync() {
    injectStyles();
    injectDeptCard();
    injectLibraryCard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sync);
  } else {
    sync();
  }

  let pending = false;
  const mo = new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      injectDeptCard();
      injectLibraryCard();
    });
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
