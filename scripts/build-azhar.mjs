import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, process.env.AZHAR_APP_DIR || "../azhar-exam-prep");

const CSS_FILES = ["css/tokens.css", "css/layout.css", "css/components.css"];

const JS_ORDER = [
  "js/data/syllabus.js",
  "js/data/sheets.js",
  "js/data/tf.js",
  "js/data/flashcards.js",
  "js/data/quiz.js",
  "js/data/essays.js",
  "js/utils/arabic.js",
  "js/utils/icons.js",
  "js/state/store.js",
  "js/views/home.js",
  "js/views/sheets.js",
  "js/views/tf.js",
  "js/views/cards.js",
  "js/views/quiz.js",
  "js/views/essays.js",
  "js/views/syllabus.js",
  "js/views/search.js",
  "js/app.js",
];

function stripModuleSyntax(code) {
  let out = code;
  // إزالة جمل الاستيراد المفردة ومتعددة الأسطر
  out = out.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  // إزالة جمل الاستيراد المباشر دون from
  out = out.replace(/^import\s+["'][^"']+["'];?\s*$/gm, "");
  // إزالة التصدير المجمّع export { ... };
  out = out.replace(/^export\s+\{[\s\S]*?\};?\s*$/gm, "");
  // إزالة كلمة export قبل التصريحات
  out = out.replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, "");
  return out.trim();
}

function buildCss() {
  return CSS_FILES.map((rel) => {
    const content = fs.readFileSync(path.join(APP_DIR, rel), "utf8");
    return `/* === ${rel} === */\n${content.trim()}`;
  }).join("\n\n");
}

function buildJs() {
  const parts = JS_ORDER.map((rel) => {
    const raw = fs.readFileSync(path.join(APP_DIR, rel), "utf8");
    const stripped = stripModuleSyntax(raw);
    return `/* === ${rel} === */\n${stripped}`;
  });
  const bundled = `(function () {\n"use strict";\n\n${parts.join("\n\n")}\n})();\n`;
  // التحقق من سلامة الصياغة وعدم تعارض المعرّفات
  new Function(bundled);
  // حماية وسم script عند الحقن داخل HTML
  return bundled.replace(/<\/script/gi, "<\\/script");
}

function buildIconAssets() {
  const rawSvg = fs.readFileSync(path.join(APP_DIR, "assets/icon.svg"), "utf8").trim();
  const inlineSvg = rawSvg.replace(
    "<svg ",
    '<svg class="brand-icon" width="40" height="40" '
  );
  const encodedUri = `data:image/svg+xml;utf8,${encodeURIComponent(rawSvg)}`;
  return { inlineSvg, encodedUri };
}

function renderTemplate({ css, js, inlineSvg, encodedUri, includeExternal }) {
  const externalHead = includeExternal
    ? `  <link rel="canonical" href="https://majlisul-ilm.pages.dev/azhar-exam-prep/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="عِلْم" />
  <meta property="og:locale" content="ar" />
  <meta property="og:url" content="https://majlisul-ilm.pages.dev/azhar-exam-prep/" />
  <meta property="og:title" content="منصة مراجعة امتحانات الأزهر — الفرقة الأولى شريعة إسلامية" />
  <meta property="og:description" content="ملخصات وصواب وخطأ وبطاقات مراجعة ومحاكي امتحان وأسئلة مقالية للفرقة الأولى بكلية الشريعة الإسلامية." />
  <meta property="og:image" content="https://majlisul-ilm.pages.dev/assets/og-preview.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="أكاديمية العلوم الشرعية والعقلية" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="manifest" href="./manifest.webmanifest" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Tajawal:wght@400;500;700;800&display=swap"
    rel="stylesheet"
  />`
    : "";

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light" data-font="md">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>منصة مراجعة امتحانات الأزهر — الفرقة الأولى شريعة إسلامية</title>
  <meta
    name="description"
    content="تطبيق عربي متكامل لمراجعة امتحانات الفرقة الأولى بكلية الشريعة الإسلامية في جامعة الأزهر: ملخصات، صواب وخطأ، بطاقات مراجعة، محاكي امتحان بمؤقت، وأسئلة مقالية نموذجية وفق مقرر 19 ديسمبر 2026م."
  />
  <meta name="theme-color" content="#14533B" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="مراجعة الأزهر" />
  <link rel="icon" type="image/svg+xml" href="${encodedUri}" />
  <link rel="apple-touch-icon" href="${encodedUri}" />
${externalHead}
  <style>
${css}
  </style>
</head>
<body>
  <div id="zenExitBar" class="zen-exit-bar" role="region" aria-label="شريط الخروج من وضع التركيز">
    <span>وضع التركيز مفعّل</span>
    <button type="button" class="btn btn-sm btn-gold" id="exitZenBtn">الخروج (زر خروج)</button>
  </div>

  <header class="site-header" id="siteHeader">
    <div class="container header-inner">
      <a href="#home" class="brand-link" id="brandHomeLink">
        ${inlineSvg}
        <span class="brand-text">
          <span class="brand-title">منصة مراجعة الأزهر</span>
          <span class="brand-sub">الفرقة الأولى — كلية الشريعة الإسلامية · الفصل الأول</span>
        </span>
      </a>

      <div class="header-tools">
        <button type="button" class="search-trigger" id="openSearchBtn" aria-label="فتح البحث الشامل في المقرر">
          ابحث في المقرر...
        </button>

        <div class="font-control" role="group" aria-label="تعديل حجم الخط">
          <button type="button" class="font-btn" id="fontIncBtn" title="تكبير الخط" aria-label="تكبير الخط">أ+</button>
          <button type="button" class="font-btn" id="fontDecBtn" title="تصغير الخط" aria-label="تصغير الخط">أ-</button>
        </div>

        <button type="button" class="icon-btn" id="zenModeBtn" title="وضع التركيز" aria-label="تفعيل وضع التركيز">
          تركيز
        </button>

        <button type="button" class="icon-btn" id="themeToggleBtn" title="تبديل المظهر" aria-label="التبديل إلى الوضع الليلي">
          ليلي
        </button>${includeExternal ? `\n\n        <a href="../index.html" class="icon-btn back-academy-link" id="backToAcademyLink" title="العودة إلى أكاديمية عِلْم" aria-label="العودة إلى أكاديمية عِلْم">← الأكاديمية</a>` : ""}
      </div>
    </div>
  </header>

  <nav class="desktop-nav" aria-label="التنقل الرئيسي">
    <div class="container">
      <ul class="nav-list">
        <li>
          <a href="#home" class="nav-link" data-nav-route="home">
            <span class="icon-home"></span>
            <span>الرئيسية</span>
          </a>
        </li>
        <li>
          <a href="#sheets" class="nav-link" data-nav-route="sheets">
            <span class="icon-sheets"></span>
            <span>الدروس والملخصات</span>
            <span class="nav-count" data-nav-count="sheets">43</span>
          </a>
        </li>
        <li>
          <a href="#tf" class="nav-link" data-nav-route="tf">
            <span class="icon-tf"></span>
            <span>صواب وخطأ</span>
            <span class="nav-count" data-nav-count="tf">97</span>
          </a>
        </li>
        <li>
          <a href="#cards" class="nav-link" data-nav-route="cards">
            <span class="icon-cards"></span>
            <span>البطاقات</span>
            <span class="nav-count" data-nav-count="cards">120</span>
          </a>
        </li>
        <li>
          <a href="#quiz" class="nav-link" data-nav-route="quiz">
            <span class="icon-quiz"></span>
            <span>الاختبارات</span>
            <span class="nav-count" data-nav-count="quiz">130</span>
          </a>
        </li>
        <li>
          <a href="#essays" class="nav-link" data-nav-route="essays">
            <span class="icon-essays"></span>
            <span>المقالي</span>
            <span class="nav-count" data-nav-count="essays">33</span>
          </a>
        </li>
        <li>
          <a href="#syllabus" class="nav-link" data-nav-route="syllabus">
            <span class="icon-syllabus"></span>
            <span>خريطة المقرر</span>
          </a>
        </li>
      </ul>
    </div>
  </nav>

  <main id="appMain" class="container app-main" tabindex="-1"></main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>منصة مراجعة امتحانات الأزهر — منسجمة مع هوية «عِلْم» · جميع البيانات محفوظة محلياً على جهازك.</div>
      <div class="footer-links">
        <a href="#syllabus?tab=omissions">المقرر والمحذوفات</a>
        <a href="#syllabus?tab=errata">تصويبات الملخصات</a>
        <a href="#syllabus?tab=backup">النسخ الاحتياطي</a>
        <button type="button" class="btn btn-sm btn-ghost" id="footerSearchBtn">بحث سريع</button>
      </div>
    </div>
  </footer>

  <nav class="mobile-nav" aria-label="التنقل السفلي للجوال">
    <div class="mobile-nav-grid">
      <a href="#home" class="m-nav-link" data-nav-route="home">
        <span class="icon-home"></span>
        <span>الرئيسية</span>
      </a>
      <a href="#sheets" class="m-nav-link" data-nav-route="sheets">
        <span class="icon-sheets"></span>
        <span>الدروس</span>
      </a>
      <a href="#tf" class="m-nav-link" data-nav-route="tf">
        <span class="icon-tf"></span>
        <span>صواب</span>
      </a>
      <a href="#cards" class="m-nav-link" data-nav-route="cards">
        <span class="icon-cards"></span>
        <span>البطاقات</span>
      </a>
      <a href="#quiz" class="m-nav-link" data-nav-route="quiz">
        <span class="icon-quiz"></span>
        <span>اختبار</span>
      </a>
      <a href="#essays" class="m-nav-link" data-nav-route="essays">
        <span class="icon-essays"></span>
        <span>مقالي</span>
      </a>
    </div>
  </nav>

  <div id="confirmModal" class="modal-backdrop centered" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle">
    <div class="modal-dialog compact">
      <div class="modal-head">
        <h2 id="confirmModalTitle">تأكيد الإجراء</h2>
        <button type="button" class="icon-btn" id="confirmModalCloseBtn" aria-label="إغلاق">×</button>
      </div>
      <div class="modal-body">
        <p id="confirmModalMsg" style="color:var(--text-soft);"></p>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-secondary" id="confirmModalCancelBtn">إلغاء</button>
        <button type="button" class="btn btn-primary" id="confirmModalOkBtn">تأكيد</button>
      </div>
    </div>
  </div>

  <div id="toastRegion" class="toast-region" aria-live="polite" aria-atomic="true"></div>

  <script>
${js}
  </script>
</body>
</html>
`;
}

const css = buildCss();
const js = buildJs();
const { inlineSvg, encodedUri } = buildIconAssets();

const indexOut = path.join(APP_DIR, "index.html");
const indexHtml = renderTemplate({ css, js, inlineSvg, encodedUri, includeExternal: true });
fs.writeFileSync(indexOut, indexHtml, "utf8");
console.log(`Built self-contained index.html (${indexHtml.length} bytes)`);

const artifactFlagIdx = process.argv.indexOf("--artifact");
if (artifactFlagIdx !== -1 && process.argv[artifactFlagIdx + 1]) {
  const artifactOut = path.resolve(process.argv[artifactFlagIdx + 1]);
  const artifactHtml = renderTemplate({ css, js, inlineSvg, encodedUri, includeExternal: false });
  fs.writeFileSync(artifactOut, artifactHtml, "utf8");
  console.log(`Built CSP-clean artifact (${artifactHtml.length} bytes) -> ${artifactOut}`);
}
