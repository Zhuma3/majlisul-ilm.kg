// ==========================================================================
// ILM ACADEMY — «شرح ابن ملك على المنار» ADDITIVE BOOK MODULE
// Verified verbatim from Page 1 & TOC of the uploaded 446-page DOCX:
// Title: شَرْحُ ابْنِ مَلَكٍ عَلَى المَنَارِ (نُسْخَةٌ مَشْكُولَةٌ — الطَّبْعَةُ الثَّانِيَةُ)
// Author: عبد اللطيف بن فرشته المعروف بابن ملك (ت نحو ٨٠١ هـ)
// Matn: متن المنار في أصول الفقه لحافظ الدين أبي البركات النسفي (ت ٧١٠ هـ)
// Extent: 446 pages • 154 TOC headings • 67 tree diagrams • 350 footnotes
// ==========================================================================
(function () {
  "use strict";

  const READER_URL = "assets/books/sharh_ibn_malak/reader.html";
  const DOCX_URL = "assets/books/sharh_ibn_malak/sharh_ibn_malak_ala_al_manar.docx";
  const DOCX_DOWNLOAD_NAME = "شرح_ابن_ملك_على_المنار_مشكول_الطبعة_الثانية.docx";

  const BOOK_META = {
    titleAr: "شرح ابن ملك على المنار",
    fullTitleAr: "شَرْحُ ابْنِ مَلَكٍ عَلَى الْمَنَارِ (نُسْخَةٌ مَشْكُولَةٌ — الطَّبْعَةُ الثَّانِيَةُ)",
    authorAr: "عبد اللطيف بن فرشته المعروف بابن ملك (ت نحو ٨٠١ هـ)",
    matnAr: "متن المنار في أصول الفقه لحافظ الدين النسفي (ت ٧١٠ هـ)",
    detailsAr: "٤٤٦ صفحة • ١٥٤ عنواناً مفهرساً • ٦٧ شكلاً وخريطة مشجّرة • ٣٥٠ حاشية",
    pagesBadge: "٤٤٦ ص • مشكول",
  };

  function injectStyles() {
    if (document.getElementById("ibnMalakStyles")) return;
    const style = document.createElement("style");
    style.id = "ibnMalakStyles";
    style.textContent =
      ".ibnmalak-modal-shell{width:min(1220px,96vw);max-height:94vh;display:flex;flex-direction:column;background:var(--surface,#ffffff);color:var(--text,#1e1b16);border-radius:20px;border:1px solid #c9a55a;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);direction:rtl;}" +
      "body.dark .ibnmalak-modal-shell,body.dark-mode .ibnmalak-modal-shell{background:#122019;color:#f3efe4;border-color:rgba(226,194,117,.45);}" +
      ".ibnmalak-modal-head{padding:16px 20px;border-bottom:1px solid var(--border,#e4dccb);background:linear-gradient(135deg,#00221d,#14382a);color:#f7f1e3;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;}" +
      ".ibnmalak-modal-head h2{margin:3px 0;font-family:'Amiri',serif;font-size:1.55rem;color:#f7f1e3;}" +
      ".ibnmalak-meta-line{font-size:.82rem;color:rgba(247,241,227,.86);line-height:1.55;}" +
      ".ibnmalak-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 18px;background:var(--bg,#fbf7ef);border-bottom:1px solid var(--border,#e4dccb);}" +
      "body.dark .ibnmalak-bar,body.dark-mode .ibnmalak-bar{background:#18261f;border-bottom-color:#2c3d34;}" +
      ".ibnmalak-frame-wrap{flex:1 1 auto;min-height:64vh;background:#fbf7ef;}" +
      "body.dark .ibnmalak-frame-wrap,body.dark-mode .ibnmalak-frame-wrap{background:#0f1914;}" +
      ".ibnmalak-frame{width:100%;height:70vh;border:0;display:block;background:#fbf7ef;}" +
      "#ibnMalakCloseBtn{background:rgba(255,255,255,.14)!important;color:#f7f1e3!important;border:1px solid rgba(226,194,117,.65)!important;}" +
      "#ibnMalakCloseBtn:hover{background:rgba(226,194,117,.28)!important;}" +
      "#ilmIbnMalakDeptCard{text-align:right;font:inherit;}";
    document.head.appendChild(style);
  }

  function ensureModal() {
    let modal = document.getElementById("ilmIbnMalakModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "ilmIbnMalakModal";
    modal.className = "ilm-acad-modal-backdrop hidden";
    modal.style.zIndex = "1150";
    modal.innerHTML =
      '<div class="ibnmalak-modal-shell" role="dialog" aria-modal="true" aria-label="' + BOOK_META.titleAr + '">' +
        '<div class="ibnmalak-modal-head">' +
          "<div>" +
            '<div style="font-size:.76rem;font-weight:700;color:#e2c275;">قسم أصول الفقه الحنفي • شروح متن المنار للنسفي • قارئ تفاعلي مشكول</div>' +
            "<h2>" + BOOK_META.fullTitleAr + "</h2>" +
            '<div class="ibnmalak-meta-line">' +
              "<strong>الشارح:</strong> " + BOOK_META.authorAr + " • <strong>المتن:</strong> " + BOOK_META.matnAr + "<br>" +
              BOOK_META.detailsAr + " — المتن بالأحمر بين قوسين والشرح بالأسود" +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-outline btn-sm" id="ibnMalakCloseBtn">✕ إغلاق</button>' +
        "</div>" +
        '<div class="ibnmalak-bar">' +
          '<a class="btn btn-gold btn-sm" download="' + DOCX_DOWNLOAD_NAME + '" href="' + DOCX_URL + '">⬇ تحميل الكتاب الأصلي (DOCX — ٤٤٦ ص)</a>' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + READER_URL + '">↗ فتح القارئ التفاعلي في تبويب مستقل</a>' +
          '<span style="flex:1;"></span>' +
          '<span style="font-size:.8rem;opacity:.8;">بحث دون تشكيل • فهرس ١٥٤ عنواناً • ٦٧ خريطة مشجّرة</span>' +
        "</div>" +
        '<div class="ibnmalak-frame-wrap">' +
          '<iframe id="ibnMalakIframe" class="ibnmalak-frame" title="' + BOOK_META.titleAr + '"></iframe>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    function closeModal() {
      modal.classList.add("hidden");
      const iframe = modal.querySelector("#ibnMalakIframe");
      if (iframe) iframe.setAttribute("src", "about:blank");
    }

    modal.querySelector("#ibnMalakCloseBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
    return modal;
  }

  function openSharhIbnMalakModal() {
    injectStyles();
    const modal = ensureModal();
    const iframe = modal.querySelector("#ibnMalakIframe");
    if (iframe && iframe.getAttribute("src") !== READER_URL) {
      iframe.setAttribute("src", READER_URL);
    }
    modal.classList.remove("hidden");
  }

  window.openSharhIbnMalakModal = openSharhIbnMalakModal;

  function updateUsulDeptCount(sec, grid) {
    const countEl = sec.querySelector(".ilm-dept-count");
    if (!countEl) return;
    const total = grid.querySelectorAll(".course-card-btn, .ilm-module-card-btn").length;
    countEl.textContent = total + " مواد";
  }

  function injectDeptCard() {
    const sec = document.querySelector('section.ilm-dept-section[data-dept="usul"]');
    if (!sec) return;
    const grid = sec.querySelector(".ilm-dept-grid");
    if (!grid || grid.querySelector("#ilmIbnMalakDeptCard")) return;

    const card = document.createElement("button");
    card.type = "button";
    card.id = "ilmIbnMalakDeptCard";
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.dataset.ilmLevel = "advanced";
    card.dataset.ilmFeatures = "pdf";
    card.innerHTML =
      '<div class="ilm-course-cover ilm-cover-fiqh">' +
        '<span class="ilm-cover-level-pill ilm-level-advanced">متقدم</span>' +
        '<div class="ilm-cover-calligraphy">' +
          '<div class="ilm-cover-title">شرح ابن ملك</div>' +
          '<div class="ilm-cover-sub">على متن المنار للنسفي • مشكول ومشجّر</div>' +
        "</div>" +
      "</div>" +
      '<div class="course-card-top" style="margin-top:6px;">' +
        '<span class="course-cat-badge">أصول الفقه الحنفي</span>' +
        '<span class="course-pct-badge ilm-badge-start">' + BOOK_META.pagesBadge + "</span>" +
      "</div>" +
      '<div class="course-card-title">' + BOOK_META.titleAr + "</div>" +
      '<div class="course-instructor-line">عبد اللطيف بن فرشته (ابن ملك) • الطبعة الثانية</div>' +
      '<div class="course-card-meta">المتن بالأحمر والشرح بالأسود • ٦٧ خريطة مشجّرة • ١٥٤ عنواناً • ٣٥٠ حاشية</div>' +
      '<div class="ilm-card-cta-footer"><span class="ilm-module-open-link">📖 افتح القارئ التفاعلي (٤٤٦ ص) ←</span></div>';
    card.addEventListener("click", openSharhIbnMalakModal);
    grid.appendChild(card);
    updateUsulDeptCount(sec, grid);
  }

  function injectLibraryCard() {
    const libSec = document.getElementById("ilmAcademicLibrarySection");
    if (!libSec) return;
    const grid = libSec.querySelector(".ilm-acad-grid");
    if (!grid || grid.querySelector("#ilmIbnMalakLibCard")) return;

    const activeChip = libSec.querySelector(".ilm-acad-chip.active");
    if (activeChip) {
      const catText = (activeChip.textContent || "").trim();
      const catAttr = activeChip.getAttribute("data-cat") || activeChip.getAttribute("data-category") || "";
      const isAll = catAttr === "all" || catText.indexOf("الكل") !== -1;
      const isUsul = catAttr === "usul_al_fiqh" || catAttr === "2" || catText.indexOf("أصول الفقه") !== -1;
      if (!isAll && !isUsul) return;
    }

    const card = document.createElement("article");
    card.id = "ilmIbnMalakLibCard";
    card.className = "ilm-acad-card";
    card.innerHTML =
      '<div class="ilm-acad-card-top" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span class="ilm-acad-badge verified" title="نسخة مشكولة مصححة — الطبعة الثانية">✓ نسخة مشكولة (ط ٢ • ٦٧ مشجّراً)</span>' +
        '<span style="font-size:.76rem;opacity:.75;">أصول الفقه • قارئ تفاعلي + DOCX</span>' +
      "</div>" +
      '<h3 style="font-family:Amiri,serif;margin:8px 0 4px;">' + BOOK_META.fullTitleAr + "</h3>" +
      '<p style="font-size:.86rem;margin:2px 0;"><strong>الشارح:</strong> ' + BOOK_META.authorAr + "</p>" +
      '<p style="font-size:.82rem;opacity:.82;margin:2px 0;"><strong>المتن:</strong> ' + BOOK_META.matnAr + "</p>" +
      '<p style="font-size:.8rem;opacity:.75;margin:2px 0 10px;">' + BOOK_META.detailsAr + "</p>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
        '<button type="button" class="ilm-acad-btn" id="ibnMalakLibOpenBtn">📖 فتح القارئ التفاعلي</button>' +
        '<a class="ilm-acad-btn ilm-acad-btn-outline" target="_blank" rel="noopener noreferrer" href="' + READER_URL + '" style="text-decoration:none;">تبويب مستقل ↗</a>' +
        '<a class="ilm-acad-btn ilm-acad-btn-outline" download="' + DOCX_DOWNLOAD_NAME + '" href="' + DOCX_URL + '" style="text-decoration:none;">⬇ DOCX</a>' +
      "</div>";
    card.querySelector("#ibnMalakLibOpenBtn").addEventListener("click", openSharhIbnMalakModal);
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
