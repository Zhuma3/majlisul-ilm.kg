// ==========================================================================
// HIDAYAH BOOK READER & LESSON MAPPER
// «الهداية في شرح بداية المبتدي» للإمام برهان الدين المرغيناني (ت 593 هـ)
// Mapped to the 79-lesson course by فضيلة الشيخ حازم الكيلاني
// Sources: Shamela 11820 | Turath 11820 | KetabOnline 10697
// ==========================================================================

let currentHidayahPage = 10;
let currentHidayahFontSizeStep = 0;

function getHidayahMaxPage() {
  if (typeof HIDAYAH_BOOK_PAGES !== "undefined" && HIDAYAH_BOOK_PAGES) {
    const keys = Object.keys(HIDAYAH_BOOK_PAGES).map(Number).filter(n => !isNaN(n));
    if (keys.length > 0) return Math.max(...keys);
  }
  return 240;
}

function getHidayahLessonMeta(lessonNum) {
  const n = Math.max(1, parseInt(lessonNum, 10) || 1);
  const maxPage = getHidayahMaxPage();

  // Map 4 main sections of Sheikh Hazim al-Kilani's Ibadat course to Shamela 11820 pages
  let startPage = 10;
  let endPage = 13;
  let topicAr = "مقدمات الهداية وكتاب الطهارات";

  if (n <= 22) {
    // Lessons 1-22 -> pages 10..45 (Kitab al-Taharat)
    const span = 45 - 10;
    startPage = 10 + Math.floor(((n - 1) * span) / 22);
    endPage = Math.min(45, startPage + 2);
    if (n === 1) { startPage = 9; endPage = 12; topicAr = "مقدمة الإمام المرغيناني وبدء كتاب الطهارات"; }
    else if (n <= 8) topicAr = "كتاب الطهارات: فروض الوضوء وسننه ونواقضه";
    else if (n <= 12) topicAr = "كتاب الطهارات: الغسل والمياه والآبار";
    else if (n <= 16) topicAr = "كتاب الطهارات: باب التيمم والمسح على الخفين";
    else topicAr = "كتاب الطهارات: باب الحيض والاستحاضة والأنجاس";
  } else if (n <= 48) {
    // Lessons 23-48 -> pages 46..132 (Kitab al-Salah)
    const idx = n - 23;
    const span = 132 - 46;
    startPage = 46 + Math.floor((idx * span) / 26);
    endPage = Math.min(132, startPage + 3);
    if (n <= 26) topicAr = "كتاب الصلاة: المواقيت والأذان وشروط الصلاة";
    else if (n <= 32) topicAr = "كتاب الصلاة: باب صفة الصلاة والقراءة والإمامة";
    else if (n <= 38) topicAr = "كتاب الصلاة: مفسدات الصلاة، الوتر، النوافل، وقضاء الفوائت";
    else if (n <= 43) topicAr = "كتاب الصلاة: سجود السهو والتلاوة وصلاة المريض والمسافر";
    else topicAr = "كتاب الصلاة: الجمعة والعيدين والكسوف والجنائز";
  } else if (n <= 64) {
    // Lessons 49-64 -> pages 133..166 (Kitab al-Zakah)
    const idx = n - 49;
    const span = 166 - 133;
    startPage = 133 + Math.floor((idx * span) / 16);
    endPage = Math.min(166, startPage + 2);
    if (n <= 54) topicAr = "كتاب الزكاة: شروط الوجوب وزكاة السوائم";
    else if (n <= 59) topicAr = "كتاب الزكاة: زكاة المال والمعادن وزكاة الزروع";
    else topicAr = "كتاب الزكاة: مصارف الزكاة وباب صدقة الفطر";
  } else {
    // Lessons 65-79 -> pages 167..240 (Kitab al-Sawm & Kitab al-Hajj)
    const idx = n - 65;
    const span = Math.max(1, maxPage - 167);
    startPage = 167 + Math.floor((idx * span) / 15);
    endPage = Math.min(maxPage, startPage + 4);
    if (n <= 70) topicAr = "كتاب الصوم: ثبوت الهلال، المفسدات، الكفارة، والاعتكاف";
    else topicAr = "كتاب الحج: الإحرام، الأفعال، القِران والتمتع، والجنايات";
  }

  return {
    lessonNum: n,
    topicAr,
    startPage: Math.max(1, Math.min(maxPage, startPage)),
    endPage: Math.max(1, Math.min(maxPage, endPage))
  };
}

function escapeHidayahHtml(str) {
  if (typeof escapeHtml === "function") return escapeHtml(str);
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatHidayahPageText(rawText) {
  if (typeof formatLubabPageText === "function") {
    return formatLubabPageText(rawText);
  }
  if (!rawText || !rawText.trim()) {
    return '<p class="lubab-empty-page">صفحة غلاف أو فهرس في الطبعة المطبوعة — انتقل للصفحة التالية لقراءة النص.</p>';
  }
  return rawText
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => `<p class="lubab-sharh-para">${escapeHidayahHtml(line)}</p>`)
    .join("");
}

function renderHidayahBottomMatnForLesson(lessonNum, targetPageNum = null) {
  const container = document.getElementById("currentLessonMatnBlock");
  if (!container) return;

  const meta = getHidayahLessonMeta(lessonNum);
  const maxPage = getHidayahMaxPage();

  let pageToDisplay = targetPageNum ? parseInt(targetPageNum, 10) : meta.startPage;
  pageToDisplay = Math.max(1, Math.min(maxPage, pageToDisplay));
  currentHidayahPage = pageToDisplay;

  const rawPageText = (typeof HIDAYAH_BOOK_PAGES !== "undefined" && HIDAYAH_BOOK_PAGES[String(pageToDisplay)]) || "";

  let pageChipsHtml = "";
  for (let p = meta.startPage; p <= meta.endPage; p++) {
    const isActive = (p === pageToDisplay);
    pageChipsHtml += `
      <button type="button" class="lubab-page-chip ${isActive ? 'active' : ''}" onclick="renderHidayahBottomMatnForLesson(${meta.lessonNum}, ${p})" title="عرض الصفحة ${p} من الهداية">
        ص ${p}
      </button>
    `;
  }

  let pageSelectOptions = "";
  for (let p = 1; p <= maxPage; p++) {
    pageSelectOptions += `<option value="${p}" ${p === pageToDisplay ? 'selected' : ''}>صفحة ${p}</option>`;
  }

  container.innerHTML = `
    <div class="lubab-theater-matn-card" dir="rtl">
      <!-- HEADER BAR -->
      <div class="lubab-theater-header">
        <div class="lubab-theater-title-group">
          <div class="lubab-brand-badge">📘 كتاب «الهداية في شرح بداية المبتدي» للإمام برهان الدين المرغيناني (ت 593 هـ)</div>
          <h3 class="lubab-lesson-title">الدرس ${meta.lessonNum}: ${escapeHidayahHtml(meta.topicAr)}</h3>
          <p class="lubab-lesson-sub" dir="ltr">Al-Hidayah fi Sharh Bidayat al-Mubtadi — Sheikh Hazim al-Kilani (Урок ${meta.lessonNum})</p>
        </div>
        <div class="lubab-theater-external-links" dir="ltr">
          <a href="https://shamela.ws/book/11820/${pageToDisplay}" target="_blank" rel="noopener noreferrer" class="lubab-pill-link shamela-pill" title="فتح هذه الصفحة في المكتبة الشاملة">
            🌐 الشاملة ص ${pageToDisplay} ↗
          </a>
          <a href="https://app.turath.io/book/11820?page=${pageToDisplay}" target="_blank" rel="noopener noreferrer" class="lubab-pill-link turath-pill" title="فتح هذه الصفحة في منصة تراث">
            📚 منصة تراث ص ${pageToDisplay} ↗
          </a>
          <a href="https://ketabonline.com/ar/books/10697" target="_blank" rel="noopener noreferrer" class="lubab-pill-link turath-pill" title="فتح الكتاب في منصة كتاب أونلاين">
            📖 كتاب أونلاين ↗
          </a>
        </div>
      </div>

      <!-- LESSON PAGE CHIPS -->
      <div class="lubab-chips-row">
        <span class="lubab-chips-label">📖 صفحات هذا الدرس في كتاب «الهداية»:</span>
        <div class="lubab-chips-container">${pageChipsHtml}</div>
      </div>

      <!-- CONTINUOUS BOOK PAGE TEXT -->
      <div class="lubab-book-page-viewer" id="hidayahBottomPageTextViewer">
        <div class="lubab-viewer-page-head">
          <span>نص الصفحة <strong>${pageToDisplay}</strong> من أصل ${maxPage} صفحة محققة (قسم العبادات):</span>
          <div class="viewer-font-controls" dir="ltr">
            <button type="button" class="lubab-mini-btn" onclick="adjustHidayahBottomFontSize(-1)">A-</button>
            <button type="button" class="lubab-mini-btn" onclick="adjustHidayahBottomFontSize(1)">A+</button>
          </div>
        </div>
        <div class="lubab-viewer-page-body" id="hidayahBottomViewerBody">
          ${formatHidayahPageText(rawPageText)}
        </div>
      </div>

      <!-- BOTTOM NAVIGATION BAR -->
      <div class="lubab-theater-footer-nav">
        <button type="button" class="btn btn-outline btn-sm" onclick="stepHidayahBottomPage(${meta.lessonNum}, -1)" ${pageToDisplay <= 1 ? 'disabled' : ''}>
          ➡ الصفحة السابقة
        </button>
        <div class="page-selector-wrap">
          <label for="hidayahBottomPageSelect">انتقل لصفحة:</label>
          <select id="hidayahBottomPageSelect" class="form-select select-sm" onchange="renderHidayahBottomMatnForLesson(${meta.lessonNum}, this.value)">
            ${pageSelectOptions}
          </select>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="stepHidayahBottomPage(${meta.lessonNum}, 1)" ${pageToDisplay >= maxPage ? 'disabled' : ''}>
          الصفحة التالية ⬅
        </button>
      </div>
    </div>
  `;

  container.classList.remove("hidden");
  container.style.display = "block";
}

function stepHidayahBottomPage(lessonNum, delta) {
  const target = Math.max(1, Math.min(getHidayahMaxPage(), currentHidayahPage + delta));
  renderHidayahBottomMatnForLesson(lessonNum, target);
}

function adjustHidayahBottomFontSize(delta) {
  const body = document.getElementById("hidayahBottomViewerBody");
  if (!body) return;
  currentHidayahFontSizeStep = Math.max(-2, Math.min(4, currentHidayahFontSizeStep + delta));
  const baseSize = 1.05;
  const newSize = baseSize + currentHidayahFontSizeStep * 0.12;
  body.style.fontSize = `${newSize}rem`;
  body.style.lineHeight = `${1.85 + currentHidayahFontSizeStep * 0.08}`;
}
