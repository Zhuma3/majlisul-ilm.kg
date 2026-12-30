// ==========================================================================
// ILM ACADEMY — «أصول الشاشي وبهامشه عمدة الحواشي» ADDITIVE BOOK MODULE
// Verified verbatim from Waqfeya.net:
// Title: أصول الشاشي وبهامشه عمدة الحواشي (ط. دار الكتاب العربي)
// Author: الشاشي؛ أبو يعقوب إسحاق بن إبراهيم الخراساني الشاشي (القرن ٤ هـ)
// Marginalia: محمد فيض الحسن الكنكوهي
// Publisher: دار الكتاب العربي - بيروت (١٤٠٢ هـ / ١٩٨٢ م) • ٣٩٥ ص • مجلد ١
// ==========================================================================
(function () {
  "use strict";

  const WAQFEYA_URL = "https://waqfeya.net/books/%D8%A3%D8%B5%D9%88%D9%84-%D8%A7%D9%84%D8%B4%D8%A7%D8%B4%D9%8A-%D9%88%D8%A8%D9%87%D8%A7%D9%85%D8%B4%D9%87-%D8%B9%D9%85%D8%AF%D8%A9-%D8%A7%D9%84%D8%AD%D9%88%D8%A7%D8%B4%D9%8A-%D8%B7-%D8%A7%D9%84%D9%83%D8%AA%D8%A7%D8%A8-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A/121c695e44784b1db61ac16c34a6eb12";
  const ARCHIVE_EMBED_URL = "https://archive.org/embed/fp52633_202508";
  const ARCHIVE_PDF_URL = "https://archive.org/download/fp52633_202508/52633.pdf";
  const SHAMELA_URL = "https://shamela.ws/book/6302";

  const BOOK_META = {
    titleAr: "أصول الشاشي وبهامشه عمدة الحواشي",
    fullTitleAr: "أصول الشاشي وبهامشه عمدة الحواشي (ط. دار الكتاب العربي)",
    authorAr: "أبو يعقوب إسحاق بن إبراهيم الخراساني الشاشي الحنفي (القرن ٤ هـ)",
    hawashiAr: "محمد فيض الحسن الكنكوهي (عمدة الحواشي)",
    pubAr: "دار الكتاب العربي — بيروت (١٤٠٢ هـ / ١٩٨٢ م) • ٣٩٥ صفحة • مجلد واحد",
    pagesBadge: "٣٩٥ ص",
  };

  function injectStyles() {
    if (document.getElementById("usulShashiStyles")) return;
    const style = document.createElement("style");
    style.id = "usulShashiStyles";
    style.textContent =
      ".shashi-modal-shell{width:min(1180px,96vw);max-height:94vh;display:flex;flex-direction:column;background:var(--surface,#ffffff);color:var(--text,#1e1b16);border-radius:20px;border:1px solid #c9a55a;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45);direction:rtl;}" +
      "body.dark .shashi-modal-shell,body.dark-mode .shashi-modal-shell{background:#122019;color:#f3efe4;border-color:rgba(226,194,117,.45);}" +
      ".shashi-modal-head{padding:16px 20px;border-bottom:1px solid var(--border,#e4dccb);background:linear-gradient(135deg,#00221d,#14382a);color:#f7f1e3;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;}" +
      ".shashi-modal-head h2{margin:3px 0;font-family:'Amiri',serif;font-size:1.55rem;color:#f7f1e3;}" +
      ".shashi-meta-line{font-size:.82rem;color:rgba(247,241,227,.84);line-height:1.55;}" +
      ".shashi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 18px;background:var(--bg,#fbf7ef);border-bottom:1px solid var(--border,#e4dccb);}" +
      "body.dark .shashi-bar,body.dark-mode .shashi-bar{background:#18261f;border-bottom-color:#2c3d34;}" +
      ".shashi-frame-wrap{flex:1 1 auto;min-height:60vh;background:#2a2f2c;}" +
      ".shashi-frame{width:100%;height:66vh;border:0;display:block;background:#fff;}" +
      "#usulShashiCloseBtn{background:rgba(255,255,255,.14)!important;color:#f7f1e3!important;border:1px solid rgba(226,194,117,.65)!important;}" +
      "#usulShashiCloseBtn:hover{background:rgba(226,194,117,.28)!important;}" +
      "#ilmUsulShashiDeptCard{text-align:right;font:inherit;}";
    document.head.appendChild(style);
  }

  function ensureModal() {
    let modal = document.getElementById("ilmUsulShashiModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "ilmUsulShashiModal";
    modal.className = "ilm-acad-modal-backdrop hidden";
    modal.style.zIndex = "1150";
    modal.innerHTML =
      '<div class="shashi-modal-shell" role="dialog" aria-modal="true" aria-label="' + BOOK_META.titleAr + '">' +
        '<div class="shashi-modal-head">' +
          "<div>" +
            '<div style="font-size:.76rem;font-weight:700;color:#e2c275;">قسم أصول الفقه • متن معتمد وبهامشه عمدة الحواشي (مكتبة الوقفية)</div>' +
            "<h2>" + BOOK_META.fullTitleAr + "</h2>" +
            '<div class="shashi-meta-line">' +
              "<strong>المؤلف:</strong> " + BOOK_META.authorAr + "<br>" +
              "<strong>الحاشية:</strong> " + BOOK_META.hawashiAr + " • <strong>الطبعة:</strong> " + BOOK_META.pubAr +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-outline btn-sm" id="usulShashiCloseBtn">✕ إغلاق</button>' +
        "</div>" +
        '<div class="shashi-bar">' +
          '<a class="btn btn-gold btn-sm" target="_blank" rel="noopener noreferrer" href="' + ARCHIVE_PDF_URL + '">⬇ تحميل PDF (أرشيف) ↗</a>' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + ARCHIVE_EMBED_URL + '">↗ فتح العارض في تبويب مستقل</a>' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + SHAMELA_URL + '">📚 الشاملة (6302) ↗</a>' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + WAQFEYA_URL + '">🌐 الوقفية ↗</a>' +
          '<span style="flex:1;"></span>' +
          '<button type="button" class="btn btn-outline btn-sm" id="shashiOpenMadinBtn">📖 افتح الشرح: معدن الأصول ←</button>' +
        "</div>" +
        '<div class="shashi-frame-wrap">' +
          '<iframe id="usulShashiIframe" class="shashi-frame" title="' + BOOK_META.titleAr + '" loading="lazy"></iframe>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    function closeModal() {
      modal.classList.add("hidden");
      const iframe = modal.querySelector("#usulShashiIframe");
      if (iframe) iframe.setAttribute("src", "about:blank");
    }

    modal.querySelector("#usulShashiCloseBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    modal.querySelector("#shashiOpenMadinBtn").addEventListener("click", function () {
      closeModal();
      if (typeof window.openMadinAlUsulModal === "function") {
        window.openMadinAlUsulModal("tahqiq");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
    return modal;
  }

  function openUsulShashiModal() {
    injectStyles();
    const modal = ensureModal();
    const iframe = modal.querySelector("#usulShashiIframe");
    if (iframe && iframe.getAttribute("src") !== ARCHIVE_EMBED_URL) {
      iframe.setAttribute("src", ARCHIVE_EMBED_URL);
    }
    modal.classList.remove("hidden");
  }

  window.openUsulShashiModal = openUsulShashiModal;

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
    if (!grid || grid.querySelector("#ilmUsulShashiDeptCard")) return;

    const card = document.createElement("button");
    card.type = "button";
    card.id = "ilmUsulShashiDeptCard";
    card.className = "ilm-module-card-btn ilm-showcase-card";
    card.dataset.ilmLevel = "intermediate";
    card.dataset.ilmFeatures = "pdf";
    card.innerHTML =
      '<div class="ilm-course-cover ilm-cover-fiqh">' +
        '<span class="ilm-cover-level-pill ilm-level-intermediate">متوسط</span>' +
        '<div class="ilm-cover-calligraphy">' +
          '<div class="ilm-cover-title">أصول الشاشي</div>' +
          '<div class="ilm-cover-sub">وبهامشه عمدة الحواشي • ط. الكتاب العربي</div>' +
        "</div>" +
      "</div>" +
      '<div class="course-card-top" style="margin-top:6px;">' +
        '<span class="course-cat-badge">أصول الفقه الحنفي</span>' +
        '<span class="course-pct-badge ilm-badge-start">' + BOOK_META.pagesBadge + "</span>" +
      "</div>" +
      '<div class="course-card-title">' + BOOK_META.titleAr + "</div>" +
      '<div class="course-instructor-line">الشاشي الحنفي • عمدة الحواشي: محمد فيض الحسن الكنكوهي</div>' +
      '<div class="course-card-meta">دار الكتاب العربي — بيروت (١٤٠٢ هـ / ١٩٨٢ م) • مفهرس فهرسة كاملة</div>' +
      '<div class="ilm-card-cta-footer"><span class="ilm-module-open-link">📖 تصفّح الكتاب (PDF — ٣٩٥ ص) ←</span></div>';
    card.addEventListener("click", openUsulShashiModal);
    grid.appendChild(card);
    updateUsulDeptCount(sec, grid);
  }

  function injectLibraryCard() {
    const libSec = document.getElementById("ilmAcademicLibrarySection");
    if (!libSec) return;
    const grid = libSec.querySelector(".ilm-acad-grid");
    if (!grid || grid.querySelector("#ilmUsulShashiLibCard")) return;

    const activeChip = libSec.querySelector(".ilm-acad-chip.active");
    if (activeChip) {
      const catText = (activeChip.textContent || "").trim();
      const catAttr = activeChip.getAttribute("data-cat") || activeChip.getAttribute("data-category") || "";
      const isAll = catAttr === "all" || catText.indexOf("الكل") !== -1;
      const isUsul = catAttr === "usul_al_fiqh" || catAttr === "2" || catText.indexOf("أصول الفقه") !== -1;
      if (!isAll && !isUsul) return;
    }

    const card = document.createElement("article");
    card.id = "ilmUsulShashiLibCard";
    card.className = "ilm-acad-card";
    card.innerHTML =
      '<div class="ilm-acad-card-top" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span class="ilm-acad-badge verified" title="موثّق من صفحة الكتاب في المكتبة الوقفية">✓ موثّق (ط. دار الكتاب العربي ١٤٠٢ هـ)</span>' +
        '<span style="font-size:.76rem;opacity:.75;">أصول الفقه • PDF</span>' +
      "</div>" +
      '<h3 style="font-family:Amiri,serif;margin:8px 0 4px;">' + BOOK_META.fullTitleAr + "</h3>" +
      '<p style="font-size:.86rem;margin:2px 0;"><strong>المؤلف:</strong> ' + BOOK_META.authorAr + "</p>" +
      '<p style="font-size:.82rem;opacity:.82;margin:2px 0;"><strong>الحاشية:</strong> ' + BOOK_META.hawashiAr + "</p>" +
      '<p style="font-size:.8rem;opacity:.75;margin:2px 0 10px;">' + BOOK_META.pubAr + "</p>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
        '<button type="button" class="ilm-acad-btn" id="shashiLibOpenBtn">📖 فتح الكتاب (PDF)</button>' +
        '<a class="ilm-acad-btn ilm-acad-btn-outline" target="_blank" rel="noopener noreferrer" href="' + SHAMELA_URL + '" style="text-decoration:none;">الشاملة (6302) ↗</a>' +
        '<a class="ilm-acad-btn ilm-acad-btn-outline" target="_blank" rel="noopener noreferrer" href="' + WAQFEYA_URL + '" style="text-decoration:none;">الوقفية ↗</a>' +
      "</div>";
    card.querySelector("#shashiLibOpenBtn").addEventListener("click", openUsulShashiModal);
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
