// Non-invasive Arabic PDF & Books Proofreader + RTL Exporter addon
// Matches the visual design system (Light/Dark, RTL, Amiri) of http://127.0.0.1:8081/
// Also registers the self-cleaning sw.js so returning visitors on pages.dev immediately get the exact site.
(function () {
  "use strict";

  const STORE_KEY = "aalim_proofread_v1";
  const isLocal = /^(127\.0\.0\.1|localhost)$/i.test(location.hostname);
  const OCR_URL = "http://127.0.0.1:5000/";

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveDoc(key, text) {
    try {
      const st = loadStore();
      st[key] = { text: String(text || ""), updatedAt: new Date().toISOString() };
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (_) {
      /* ignore quota errors */
    }
  }

  function getDoc(key) {
    const st = loadStore();
    return (st[key] && typeof st[key].text === "string") ? st[key].text : "";
  }

  function cleanArabicText(raw, removeTatweel) {
    let t = String(raw || "");
    t = t.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "");
    t = t.replace(/\r\n?/g, "\n");
    if (removeTatweel) t = t.replace(/\u0640+/g, "");
    t = t.replace(/[ \t]{2,}/g, " ");
    t = t.replace(/[ \t]+$/gm, "").replace(/^[ \t]+/gm, "");
    t = t.replace(/\n{3,}/g, "\n\n");
    return t.trim();
  }

  function countUncertain(text) {
    const matches = String(text || "").match(/\[[\s؟?]+\]|\[[^\]]*[؟?][^\]]*\]|\?/g);
    return matches ? matches.length : 0;
  }

  function highlightUncertain(text) {
    return esc(text).replace(/(\[[\s؟?]+\]|\[[^\]]*[؟?][^\]]*\]|\?)/g, function (m) {
      return '<mark class="pr-mark">' + m + "</mark>";
    });
  }

  function downloadFile(name, mime, content) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      a.remove();
      URL.revokeObjectURL(url);
    }, 500);
  }

  function buildWordHtml(title, text) {
    const paras = String(text || "")
      .split(/\n{2,}/)
      .map(function (p) {
        return "<p style='margin:0 0 10pt;line-height:1.9;text-align:justify;'>" + esc(p).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
    return (
      '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
      "<title>" + esc(title) + "</title>" +
      "<style>body{font-family:'Amiri','Traditional Arabic','Arial',serif;font-size:14pt;direction:rtl;margin:2cm;color:#1e1b16;}" +
      "h1{color:#1f4d3a;font-size:18pt;border-bottom:2px solid #c9a55a;padding-bottom:6pt;}</style></head>" +
      "<body><h1>" + esc(title) + "</h1>" + paras + "</body></html>"
    );
  }

  function injectStyles() {
    if (document.getElementById("pdfProofAddonStyles")) return;
    const style = document.createElement("style");
    style.id = "pdfProofAddonStyles";
    style.textContent =
      ".pr-card{margin-top:18px;padding:18px 20px;border-radius:16px;border:1px solid var(--border,#e4dccb);border-top:3px solid #c9a55a;background:var(--surface,#fff);color:var(--text,#1e1b16);box-shadow:0 8px 22px rgba(0,0,0,.05);direction:rtl;}" +
      "body.dark .pr-card,body.dark-mode .pr-card{background:#18261f;border-color:#2c3d34;color:#f3efe4;}" +
      ".pr-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;}" +
      ".pr-head h3{margin:0;font-family:'Amiri',serif;font-size:1.3rem;color:#1f4d3a;}" +
      "body.dark .pr-head h3,body.dark-mode .pr-head h3{color:#e2c275;}" +
      ".pr-ta{width:100%;min-height:190px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#e4dccb);background:var(--bg,#fbf7ef);color:inherit;font-family:'Amiri',serif;font-size:1.18rem;line-height:1.95;box-sizing:border-box;resize:vertical;}" +
      "body.dark .pr-ta,body.dark-mode .pr-ta{background:#0f1a15;border-color:#2c3d34;color:#f3efe4;}" +
      ".pr-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;}" +
      ".pr-status{font-size:.82rem;opacity:.82;}" +
      ".pr-preview{margin-top:10px;padding:12px 14px;border-radius:10px;border:1px dashed #c9a55a;background:var(--bg,#fbf7ef);font-family:'Amiri',serif;font-size:1.12rem;line-height:1.95;white-space:pre-wrap;max-height:260px;overflow:auto;}" +
      "body.dark .pr-preview,body.dark-mode .pr-preview{background:#0f1a15;color:#f3efe4;}" +
      ".pr-mark{background:#ffe08a;color:#5c3a00;padding:0 4px;border-radius:4px;font-weight:700;}" +
      "body.dark .pr-mark,body.dark-mode .pr-mark{background:#664a00;color:#ffeb99;}" +
      ".pr-ocr-box{margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#e4dccb);background:rgba(31,77,58,.06);}" +
      ".pr-ocr-frame{width:100%;height:70vh;border:1px solid #c9a55a;border-radius:10px;background:#fff;margin-top:10px;}" +
      ".pr-modal-bg{position:fixed;inset:0;z-index:1200;background:rgba(0,18,14,.72);display:flex;align-items:center;justify-content:center;padding:16px;}" +
      ".pr-modal-bg[hidden]{display:none!important;}" +
      ".pr-modal-shell{width:min(1040px,100%);max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#1e1b16);border-radius:20px;border:1px solid #c9a55a;padding:20px 22px;direction:rtl;}" +
      "body.dark .pr-modal-shell,body.dark-mode .pr-modal-shell{background:#122019;color:#f3efe4;}";
    document.head.appendChild(style);
  }

  function currentDocKey() {
    const titleEl = document.getElementById("playerLessonTitle");
    const courseEl = document.getElementById("courseMainTitle");
    return "pdf:" + ((courseEl ? courseEl.textContent : "") + "_" + (titleEl ? titleEl.textContent : "doc")).trim().slice(0, 80);
  }

  function mountProofWidget(container, keyGetter, titleText) {
    if (!container || container.dataset.proofMounted === "1") return;
    container.dataset.proofMounted = "1";
    const key = keyGetter();
    const wrap = document.createElement("div");
    wrap.className = "pr-card";
    wrap.innerHTML =
      '<div class="pr-head">' +
        '<div><h3>📷 مُدَقِّق الكتب PDF والتصدير العربي (Вычитка и экспорт RTL)</h3>' +
        '<div class="pr-status">تحرير النصوص العربية وتنظيفها وفحص مواضع الشك [؟] وتصدير .txt / .md / .doc — يُحفظ تلقائياً في متصفحك.</div></div>' +
        '<span class="pr-status" data-pr="saved">جاهز</span>' +
      "</div>" +
      '<div class="pr-row">' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="importMatn">📥 استيراد النص الحالي من المتن</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="clean">🧹 تنظيف النص العربي</button>' +
        '<label class="pr-status" style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" data-pr="tatweel"> إزالة التطويل</label>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="scan">🔍 فحص علامات الشك [؟]</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="copy">📋 نسخ</button>' +
      "</div>" +
      '<textarea class="pr-ta" data-pr="ta" placeholder="الصق هنا نص الصفحة المستخرج من PDF أو OCR لتدقيقه وتصديره…"></textarea>' +
      '<div class="pr-row">' +
        '<button type="button" class="btn btn-gold btn-sm" data-pr="expDoc">💾 تصدير Word (.doc RTL)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="expMd">📝 تصدير Markdown (.md)</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-pr="expTxt">📄 تصدير نص (.txt)</button>' +
        '<span class="pr-status" data-pr="stats"></span>' +
      "</div>" +
      '<div class="pr-preview" data-pr="preview" hidden></div>' +
      (isLocal
        ? '<div class="pr-ocr-box"><div class="pr-row" style="margin:0;justify-content:space-between;">' +
            '<span><strong>خادم OCR المحلي (Gemini):</strong> متصل عند تشغيل <code>127.0.0.1:5000</code></span>' +
            '<span class="pr-row" style="margin:0;">' +
              '<button type="button" class="btn btn-outline btn-sm" data-pr="toggleOcr">فتح واجهة OCR هنا</button>' +
              '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="' + OCR_URL + '">فتح مستقل ↗</a>' +
            "</span></div>" +
            '<div data-pr="ocrHost" hidden></div></div>'
        : '<div class="pr-ocr-box"><span class="pr-status">يعمل التدقيق والتنظيف والتصدير (.txt / .md / .doc RTL) بالكامل داخل المتصفح دون خادم. (خادم OCR المحلي متاح عند التشغيل على <code>127.0.0.1:5000</code>.)</span></div>');

    container.appendChild(wrap);

    const ta = wrap.querySelector('[data-pr="ta"]');
    const saved = wrap.querySelector('[data-pr="saved"]');
    const stats = wrap.querySelector('[data-pr="stats"]');
    const preview = wrap.querySelector('[data-pr="preview"]');
    const tatweel = wrap.querySelector('[data-pr="tatweel"]');
    let saveTimer = null;

    function updateStats() {
      const t = ta.value || "";
      const words = t.trim() ? t.trim().split(/\s+/).length : 0;
      const u = countUncertain(t);
      stats.textContent = "عدد الكلمات: " + words + (u ? " · مواضع شك [؟]: " + u : " · لا مواضع شك");
    }

    ta.value = getDoc(key);
    updateStats();

    ta.addEventListener("input", function () {
      updateStats();
      saved.textContent = "جارٍ الحفظ…";
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        saveDoc(keyGetter(), ta.value);
        saved.textContent = "تم الحفظ ✔";
      }, 350);
    });

    wrap.addEventListener("click", function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("[data-pr]") : null;
      if (!btn) return;
      const act = btn.getAttribute("data-pr");
      if (act === "importMatn") {
        const matn = document.getElementById("utab-matn");
        const txt = matn ? (matn.innerText || "").trim() : "";
        if (txt) {
          ta.value = cleanArabicText(txt, false);
          saveDoc(keyGetter(), ta.value);
          updateStats();
          saved.textContent = "تم الاستيراد من المتن ✔";
        } else {
          saved.textContent = "افتح درساً يحوي متناً أولاً";
        }
      } else if (act === "clean") {
        ta.value = cleanArabicText(ta.value, !!tatweel.checked);
        saveDoc(keyGetter(), ta.value);
        updateStats();
        saved.textContent = "تم تنظيف النص ✔";
      } else if (act === "scan") {
        const u = countUncertain(ta.value);
        preview.hidden = false;
        preview.innerHTML = ta.value.trim()
          ? highlightUncertain(ta.value)
          : "لا يوجد نص للفحص.";
        saved.textContent = u ? "وُجد " + u + " موضع شك" : "النص سليم دون [؟]";
      } else if (act === "copy") {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).then(function () {
            saved.textContent = "تم النسخ ✔";
          }).catch(function () {});
        }
      } else if (act === "expTxt") {
        downloadFile("arabic-proofread.txt", "text/plain;charset=utf-8", ta.value);
        saved.textContent = "تم تصدير .txt ✔";
      } else if (act === "expMd") {
        downloadFile("arabic-proofread.md", "text/markdown;charset=utf-8", "# " + titleText + "\n\n" + ta.value);
        saved.textContent = "تم تصدير .md ✔";
      } else if (act === "expDoc") {
        downloadFile("arabic-proofread.doc", "application/msword;charset=utf-8", buildWordHtml(titleText, ta.value));
        saved.textContent = "تم تصدير .doc ✔";
      } else if (act === "toggleOcr") {
        const host = wrap.querySelector('[data-pr="ocrHost"]');
        if (!host) return;
        const willOpen = host.hidden;
        host.hidden = !willOpen;
        btn.textContent = willOpen ? "إخفاء واجهة OCR" : "فتح واجهة OCR هنا";
        if (willOpen && !host.querySelector("iframe")) {
          host.innerHTML = '<iframe class="pr-ocr-frame" title="Arabic PDF Reader & OCR" src="' + OCR_URL + '"></iframe>';
        }
      }
    });
  }

  function openProofModal() {
    let bg = document.getElementById("ilmPdfProofModal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "ilmPdfProofModal";
      bg.className = "pr-modal-bg";
      bg.hidden = true;
      bg.innerHTML =
        '<div class="pr-modal-shell" role="dialog" aria-modal="true" aria-label="مدقق الكتب PDF">' +
          '<div class="pr-row" style="justify-content:space-between;margin-top:0;">' +
            '<h2 style="margin:0;font-family:Amiri,serif;">📷 مُدَقِّق الكتب PDF والتصدير العربي</h2>' +
            '<button type="button" class="btn btn-outline btn-sm" id="closePdfProofModalBtn">✕ إغلاق</button>' +
          "</div>" +
          '<div id="ilmPdfProofModalBody"></div>' +
        "</div>";
      document.body.appendChild(bg);
      bg.addEventListener("click", function (e) {
        if (e.target === bg) bg.hidden = true;
      });
      bg.querySelector("#closePdfProofModalBtn").addEventListener("click", function () {
        bg.hidden = true;
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !bg.hidden) bg.hidden = true;
      });
    }
    const body = bg.querySelector("#ilmPdfProofModalBody");
    mountProofWidget(body, function () { return "pdf:library_studio"; }, "مستند عربي مدقّق — أكاديمية عِلْم");
    bg.hidden = false;
  }

  function mountInPlace() {
    injectStyles();

    // 1. Mount inside #utab-pdf (lesson PDF tab)
    const pdfTab = document.getElementById("utab-pdf");
    if (pdfTab && !pdfTab.querySelector("#pdfAddonHost")) {
      const host = document.createElement("div");
      host.id = "pdfAddonHost";
      pdfTab.appendChild(host);
      mountProofWidget(host, currentDocKey, "تدقيق نص الدرس — أكاديمية عِلْم");
    }

    // 2. Add launcher pill in header utility bar next to #openAjurumiyahBtn (non-invasive)
    const ajBtn = document.getElementById("openAjurumiyahBtn");
    if (ajBtn && !document.getElementById("openPdfProofBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "openPdfProofBtn";
      btn.className = "btn btn-outline";
      btn.title = "مدقق الكتب PDF والتصدير العربي (OCR / .txt / .md / .doc)";
      btn.textContent = "📷 مُدَقِّق PDF";
      btn.addEventListener("click", openProofModal);
      ajBtn.insertAdjacentElement("afterend", btn);
    }

    // 3. Also add launcher button inside Academic Library section if rendered
    const libHead = document.querySelector("#ilmAcademicLibrarySection .ilm-acad-head");
    if (libHead && !libHead.querySelector("#libOpenPdfProofBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "libOpenPdfProofBtn";
      btn.className = "ilm-acad-btn ilm-acad-btn-outline";
      btn.textContent = "📷 مُدَقِّق الكتب PDF والتصدير";
      btn.addEventListener("click", openProofModal);
      libHead.appendChild(btn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountInPlace);
  } else {
    mountInPlace();
  }
  const mo = new MutationObserver(function () {
    if (!document.querySelector("#ilmAcademicLibrarySection #libOpenPdfProofBtn")) {
      const libHead = document.querySelector("#ilmAcademicLibrarySection .ilm-acad-head");
      if (libHead) mountInPlace();
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();

// Non-invasive Mudhakara Aqida (علم الكلام) top-row launcher & in-page wrapper (#/labs/embed/aqida)
(function () {
  "use strict";

  const AQIDA_URL = "https://zhuma3.github.io/aqida/";
  const AQIDA_HASH = "#/labs/embed/aqida";
  let resizeBound = false;

  function injectAqidaStyles() {
    if (document.getElementById("ilmAqidaEmbedStyles")) return;
    const style = document.createElement("style");
    style.id = "ilmAqidaEmbedStyles";
    style.textContent =
      "body.layer-catalog:not(.dark):not(.dark-mode) #openAqidaBtn," +
      "body.layer-catalog:not(.dark):not(.dark-mode) #openPdfProofBtn{" +
        "background:#ffffff!important;color:#1f4d3a!important;border:1px solid #e4dccb!important;border-radius:12px!important;text-decoration:none;display:inline-flex;align-items:center;" +
      "}" +
      "body.layer-catalog.dark #openAqidaBtn," +
      "body.layer-catalog.dark-mode #openAqidaBtn," +
      "body.layer-catalog.dark #openPdfProofBtn," +
      "body.layer-catalog.dark-mode #openPdfProofBtn{" +
        "background:#18261f!important;color:#f3efe4!important;border:1px solid #2c3d34!important;border-radius:12px!important;text-decoration:none;display:inline-flex;align-items:center;" +
      "}" +
      "#openAqidaBtn{text-decoration:none;display:inline-flex;align-items:center;}" +
      "#openAqidaBtn.is-active-aqida{" +
        "border-color:#c9a55a!important;box-shadow:0 0 0 2px rgba(201,165,90,0.28)!important;" +
      "}" +
      "body.ilm-aqida-embed-open #mainHeroHeader{padding-bottom:10px!important;}" +
      "body.ilm-aqida-embed-open #mainHeroHeader .hero-title-group{cursor:pointer;}" +
      "body.ilm-aqida-embed-open #mainHeroHeader > :not(.hero-inner){display:none!important;}" +
      "body.ilm-aqida-embed-open > :not(#mainHeroHeader):not(#ilmAqidaEmbedPage):not(.modal-backdrop):not(.ilm-acad-modal-backdrop):not(.pr-modal-bg):not(#zenExitBar){display:none!important;}" +
      "#ilmAqidaEmbedPage{" +
        "width:100%;min-height:480px;display:flex;flex-direction:column;direction:rtl;background:var(--bg,#fbf7ef);border-top:1px solid var(--border,#e4dccb);" +
      "}" +
      "#ilmAqidaEmbedPage[hidden]{display:none!important;}" +
      "body.dark #ilmAqidaEmbedPage,body.dark-mode #ilmAqidaEmbedPage{background:#0f1a15;border-top-color:#2c3d34;}" +
      ".ilm-aqida-bar{" +
        "height:38px;min-height:38px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;" +
        "background:var(--surface,#fff);border-bottom:1px solid var(--border,#e4dccb);box-sizing:border-box;" +
      "}" +
      "body.dark .ilm-aqida-bar,body.dark-mode .ilm-aqida-bar{background:#18261f;border-bottom-color:#2c3d34;}" +
      ".ilm-aqida-bar-title{font-family:'Amiri',serif;font-size:1rem;color:#1f4d3a;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      "body.dark .ilm-aqida-bar-title,body.dark-mode .ilm-aqida-bar-title{color:#e2c275;}" +
      ".ilm-aqida-body{flex:1 1 auto;min-height:0;width:100%;position:relative;display:flex;flex-direction:column;}" +
      ".ilm-aqida-fallback{margin:32px auto;max-width:540px;width:calc(100% - 32px);padding:24px;text-align:center;box-sizing:border-box;}" +
      ".ilm-aqida-fallback[hidden]{display:none!important;}";
    document.head.appendChild(style);
  }

  function updateEmbedHeight() {
    const page = document.getElementById("ilmAqidaEmbedPage");
    const header = document.getElementById("mainHeroHeader");
    if (!page || page.hidden || !header) return;
    const rect = header.getBoundingClientRect();
    const topOffset = Math.max(0, Math.round(rect.bottom));
    page.style.height = "calc(100vh - " + topOffset + "px)";
  }

  function ensureEmbedPage() {
    let page = document.getElementById("ilmAqidaEmbedPage");
    if (page) return page;
    const header = document.getElementById("mainHeroHeader");
    if (!header) return null;

    page = document.createElement("section");
    page.id = "ilmAqidaEmbedPage";
    page.hidden = true;
    page.setAttribute("aria-label", "علم الكلام — مُذَاكَرَة");
    page.innerHTML =
      '<div class="ilm-aqida-bar">' +
        '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
          '<button type="button" class="btn btn-outline btn-sm" id="closeAqidaEmbedBtn">← العودة إلى الأكاديمية</button>' +
          '<span class="ilm-aqida-bar-title">علم الكلام والمقولات — مُذَاكَرَة</span>' +
        "</div>" +
        '<a href="' + AQIDA_URL + '" target="_blank" rel="noopener" class="btn btn-gold btn-sm" style="text-decoration:none;white-space:nowrap;">فتح في نافذة جديدة ↗</a>' +
      "</div>" +
      '<div class="ilm-aqida-body" id="ilmAqidaEmbedBody">' +
        '<div id="ilmAqidaEmbedFallback" class="ilm-card ilm-aqida-fallback" hidden>' +
          '<h3 style="margin:0 0 10px;font-family:Amiri,serif;color:#1f4d3a;">تعذّر عرض «مُذَاكَرَة» داخل الإطار</h3>' +
          '<p style="margin:0 0 16px;">يمكنك فتح منصة علم الكلام مباشرةً في نافذة جديدة دون أي فقدان للمحتوى.</p>' +
          '<a href="' + AQIDA_URL + '" target="_blank" rel="noopener" class="btn btn-gold" style="text-decoration:none;">فتح في نافذة جديدة ↗</a>' +
        "</div>" +
      "</div>";

    header.insertAdjacentElement("afterend", page);

    const closeBtn = page.querySelector("#closeAqidaEmbedBtn");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeAqidaEmbed(true);
      });
    }
    return page;
  }

  function ensureIframeLoaded() {
    const body = document.getElementById("ilmAqidaEmbedBody");
    const fallback = document.getElementById("ilmAqidaEmbedFallback");
    if (!body) return;
    if (document.getElementById("ilmAqidaEmbedIframe")) return;

    const iframe = document.createElement("iframe");
    iframe.id = "ilmAqidaEmbedIframe";
    iframe.src = AQIDA_URL;
    iframe.setAttribute("loading", "lazy");
    iframe.title = "علم الكلام — مُذَاكَرَة";
    iframe.style.cssText = "border:0;width:100%;height:100%;display:block;";
    iframe.addEventListener("error", function () {
      iframe.style.display = "none";
      if (fallback) fallback.hidden = false;
    });
    body.insertBefore(iframe, fallback || null);
  }

  function openAqidaEmbed() {
    const page = ensureEmbedPage();
    if (!page) return;
    document.body.classList.add("ilm-aqida-embed-open");
    page.hidden = false;
    const btn = document.getElementById("openAqidaBtn");
    if (btn) btn.classList.add("is-active-aqida");
    ensureIframeLoaded();
    updateEmbedHeight();
    requestAnimationFrame(updateEmbedHeight);
    window.scrollTo(0, 0);
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", updateEmbedHeight);
    }
  }

  function closeAqidaEmbed(clearHash) {
    document.body.classList.remove("ilm-aqida-embed-open");
    const page = document.getElementById("ilmAqidaEmbedPage");
    if (page) page.hidden = true;
    const btn = document.getElementById("openAqidaBtn");
    if (btn) btn.classList.remove("is-active-aqida");
    if (clearHash && location.hash === AQIDA_HASH) {
      try {
        history.pushState("", document.title, window.location.pathname + window.location.search);
      } catch (_) {
        location.hash = "";
      }
    }
  }

  function syncFromHash() {
    if (location.hash === AQIDA_HASH) {
      openAqidaEmbed();
    } else if (document.body.classList.contains("ilm-aqida-embed-open")) {
      closeAqidaEmbed(false);
    }
  }

  function mountAqidaLauncher() {
    injectAqidaStyles();
    const header = document.getElementById("mainHeroHeader");
    if (!header) return;

    const actions = header.querySelector(".hero-actions");
    const existing = document.getElementById("openAqidaBtn") || header.querySelector('a[href="' + AQIDA_HASH + '"]');
    if (actions && !existing) {
      const link = document.createElement("a");
      link.id = "openAqidaBtn";
      link.className = "btn btn-outline";
      link.href = AQIDA_HASH;
      link.title = "علم الكلام والمقولات — مُذَاكَرَة";
      link.textContent = "علم الكلام";
      const ajBtn = document.getElementById("openAjurumiyahBtn");
      if (ajBtn) {
        ajBtn.insertAdjacentElement("afterend", link);
      } else {
        actions.appendChild(link);
      }
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (location.hash === AQIDA_HASH) {
          openAqidaEmbed();
        } else {
          location.hash = AQIDA_HASH;
        }
      });
    }

    const brand = header.querySelector(".hero-title-group");
    if (brand && !brand.dataset.aqidaCloseBound) {
      brand.dataset.aqidaCloseBound = "1";
      brand.addEventListener("click", function () {
        if (document.body.classList.contains("ilm-aqida-embed-open")) {
          closeAqidaEmbed(true);
        }
      });
    }

    [
      "toggleCourseDropdownBtn",
      "openQawaidReaderBtn",
      "openMajallahBtn",
      "openAjurumiyahBtn",
      "openAzharExamBtn",
      "openPdfProofBtn",
      "ilmStudentProfileBtn"
    ].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && !el.dataset.aqidaDismissBound) {
        el.dataset.aqidaDismissBound = "1";
        el.addEventListener("click", function () {
          if (document.body.classList.contains("ilm-aqida-embed-open")) {
            closeAqidaEmbed(true);
          }
        });
      }
    });

    ensureEmbedPage();
    syncFromHash();
  }

  window.addEventListener("hashchange", syncFromHash);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAqidaLauncher);
  } else {
    mountAqidaLauncher();
  }
})();
