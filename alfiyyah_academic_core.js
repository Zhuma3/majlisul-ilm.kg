// ==========================================================================
// ACADEMIC CORE & CRITICAL EDITION READER: «ألفية ابن مالك | شرح ابن عقيل»
// MATN: «ألفية ابن مالك (الخلاصة في النحو)» — جمال الدين محمد بن عبد الله بن مالك الطائي الجياني (600–672 هـ)
// SHARH: «شرح ابن عقيل على ألفية ابن مالك» — بهاء الدين عبد الله بن عبد الرحمن بن عقيل القرشي الهاشمي (698–769 هـ)
// HASHIYAH: «منحة الجليل بتحقيق شرح ابن عقيل» — الشيخ محمد محيي الدين عبد الحميد (ت 1392 هـ)
// EDITION: دار التراث بالقاهرة / دار مصر للطباعة (الطبعة العشرون، 1400 هـ / 1980 م — 4 أجزاء؛ الشاملة: 9904؛ PDF: 416 صفحة)
// ==========================================================================

let currentAlfiyyahLessonId = 1;
let currentAlfiyyahPdfPage = 10;
let currentAlfiyyahQuizAnswers = {};
let showFullCurriculumTable = false;

const ALFIYYAH_AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
function toAlfiyyahArDigits(val) {
  return String(val ?? "").replace(/\d/g, d => ALFIYYAH_AR_DIGITS[Number(d)]);
}

function escapeAlfiyyahHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getAlfiyyahCorpus() {
  return (typeof window !== "undefined" && window.ALFIYYAH_CORPUS) ? window.ALFIYYAH_CORPUS : null;
}

// alfiyyah_book_data.js (9 МБ) загружается только при открытии курса; до этого хватает ALFIYYAH_INDEX.
let alfiyyahCorpusPromise = null;
// Возвращает promise: true — текст загружен, false — загрузить не удалось (можно вызвать снова).
function loadAlfiyyahCorpus() {
  if (!alfiyyahCorpusPromise) {
    alfiyyahCorpusPromise = new Promise(resolve => {
      const script = document.createElement("script");
      script.src = "alfiyyah_book_data.js?v=6";
      script.onload = () => {
        if (state.activeCourseId === "alfiyyah") {
          window.renderAcademicLessonPanel(getActiveProgress().currentLesson || 1);
        }
        resolve(true);
      };
      script.onerror = () => {
        alfiyyahCorpusPromise = null;
        script.remove();
        if (state.activeCourseId === "alfiyyah") renderAlfiyyahCorpusStatus(true);
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }
  return alfiyyahCorpusPromise;
}

function retryAlfiyyahCorpus() {
  renderAlfiyyahCorpusStatus(false);
  loadAlfiyyahCorpus();
}

function renderAlfiyyahCorpusStatus(failed) {
  const html = failed
    ? `<div class="matn-prose-block" role="alert">تعذّر تحميل نص الشرح. <button type="button" class="btn btn-gold btn-xs" onclick="retryAlfiyyahCorpus()">إعادة المحاولة</button></div>`
    : `<div class="matn-prose-block" role="status">جارٍ تحميل نص الشرح…</div>`;
  ["academicLessonExplanationContent", "bookPageTextContent"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  });
  const quizContainer = document.getElementById("panelQuizContainer");
  if (quizContainer) quizContainer.innerHTML = "";
}

function getAlfiyyahLessonData(lessonNum) {
  const corpus = getAlfiyyahCorpus() || window.ALFIYYAH_INDEX;
  if (!corpus || !Array.isArray(corpus.lessons)) return null;
  const idx = Math.max(1, Math.min(corpus.lessons.length, Number(lessonNum) || 1));
  return corpus.lessons[idx - 1] || corpus.lessons[0];
}

function getAlfiyyahPageData(pdfPageNum) {
  const corpus = getAlfiyyahCorpus();
  if (!corpus || !Array.isArray(corpus.pages)) return null;
  const p = Math.max(1, Math.min(corpus.pages.length, Number(pdfPageNum) || 10));
  return corpus.pages[p - 1] || corpus.pages[9];
}

function populateAlfiyyahAcademicLessonSelect(selectedLessonId) {
  const sel = document.getElementById("academicLessonSelect");
  const corpus = getAlfiyyahCorpus();
  if (!sel || !corpus) return;
  sel.innerHTML = corpus.lessons.map(l => {
    const vRange = l.verseStart === l.verseEnd
      ? `البيت ${toAlfiyyahArDigits(l.verseStart)}`
      : `الأبيات ${toAlfiyyahArDigits(l.verseStart)}–${toAlfiyyahArDigits(l.verseEnd)}`;
    return `<option value="${l.lesson}" ${l.lesson === Number(selectedLessonId) ? "selected" : ""}>الدرس ${l.lesson}: ${l.chapter} (${vRange}) — ${l.sourceCitation}</option>`;
  }).join("");
}

function populateAlfiyyahBookPageSelect() {
  const sel = document.getElementById("bookPageSelect");
  const corpus = getAlfiyyahCorpus();
  if (!sel || !corpus) return;
  sel.innerHTML = corpus.pages.map(p => {
    const volStr = p.vol ? `ج ${toAlfiyyahArDigits(p.vol)}` : "مقدمة";
    const prStr = p.printed_page ? `ص ${p.printed_page}` : `PDF ${toAlfiyyahArDigits(p.pdf_page)}`;
    return `<option value="${p.pdf_page}">PDF ص ${p.pdf_page} — [${volStr} / ${prStr}]</option>`;
  }).join("");
  sel.value = String(currentAlfiyyahPdfPage);
}

function renderAlfiyyahLessonPageChips(lessonId) {
  const list = document.getElementById("lessonPagesChipsList");
  if (!list) return;
  const lesson = getAlfiyyahLessonData(lessonId);
  if (!lesson) return;
  const chips = [];
  for (let p = lesson.pdfPageStart; p <= lesson.pdfPageEnd; p++) {
    const pData = getAlfiyyahPageData(p);
    const active = (Number(currentAlfiyyahPdfPage) === p) ? "active" : "";
    const volLabel = pData && pData.vol ? `ج${toAlfiyyahArDigits(pData.vol)}/` : "";
    const prLabel = pData && pData.printed_page ? `ص${pData.printed_page}` : `ص${toAlfiyyahArDigits(p)}`;
    chips.push(`<button type="button" class="page-chip-btn ${active}" onclick="jumpToBookPage(${p})">PDF ص ${p} (${volLabel}${prLabel})</button>`);
  }
  list.innerHTML = chips.join("");
}

function renderAlfiyyahBookPage(pdfPageNum) {
  const pData = getAlfiyyahPageData(pdfPageNum);
  if (!pData) return;
  currentAlfiyyahPdfPage = pData.pdf_page;

  const sel = document.getElementById("bookPageSelect");
  if (sel) sel.value = String(currentAlfiyyahPdfPage);

  const headNum = document.getElementById("bookPageHeadNumber");
  const footNum = document.getElementById("bookPageFootNumber");
  const indEl = document.getElementById("bookPageIndicator");

  const volLabel = pData.vol ? `المجلد ${toAlfiyyahArDigits(pData.vol)}` : "فهرس ومقدمة";
  const prPageLabel = pData.printed_page || toAlfiyyahArDigits(pData.pdf_page);

  if (headNum) headNum.textContent = `${volLabel} — ص ${prPageLabel} (PDF ص ${pData.pdf_page})`;
  if (footNum) footNum.textContent = `— ${volLabel} / ص ${prPageLabel} (PDF ${pData.pdf_page} / 416) —`;
  if (indEl) {
    indEl.innerHTML = `📖 <strong>طبعة دار التراث:</strong> ${volLabel}، ص <strong>${prPageLabel}</strong> &nbsp;|&nbsp; <strong>صفحة PDF الشاملة:</strong> <strong>${pData.pdf_page}</strong> من 416`;
  }

  // Find verses that belong to this PDF page so we can highlight them in their own top box!
  const corpus = getAlfiyyahCorpus();
  const pageVerses = corpus ? corpus.verses.filter(v => v.pdf_page === pData.pdf_page) : [];

  const versesHtml = pageVerses.length ? `
    <div class="alfiyyah-layer-matn" style="margin-bottom: 16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px; border-bottom:1px dashed rgba(16,185,129,0.35); padding-bottom:8px;">
        <span class="alfiyyah-title-matn" style="font-size:1.05rem;">📜 الطبقة الأولى: أبيات متن «ألفية ابن مالك» الواردة في هذه الصفحة (${toAlfiyyahArDigits(pageVerses.length)})</span>
        <span class="alfiyyah-badge-matn">متن ابن مالك (ت ٦٧٢ هـ)</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${pageVerses.map(v => `
          <div class="alfiyyah-verse-row" style="font-size:1.22rem; padding:10px 14px;">
            <span class="alfiyyah-verse-badge">البيت ${toAlfiyyahArDigits(v.num)}</span>
            <span class="alfiyyah-sadr">${escapeAlfiyyahHtml(v.sadr)}</span>
            <span class="alfiyyah-ornament">۞</span>
            <span class="alfiyyah-ajuz">${escapeAlfiyyahHtml(v.ajuz)}</span>
          </div>
        `).join("")}
      </div>
    </div>
  ` : "";

  const bodyHtml = pData.body ? `
    <div class="alfiyyah-layer-sharh" style="margin-bottom: 16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px solid rgba(96,165,250,0.25); padding-bottom:8px;">
        <strong class="alfiyyah-title-sharh" style="font-size:1.12rem;">📘 الطبقة الثانية: نص «شرح ابن عقيل» وأعلى الصفحة (${volLabel}، ص ${prPageLabel})</strong>
        <span class="alfiyyah-sub-sharh">بهاء الدين ابن عقيل (ت ٧٦٩ هـ)</span>
      </div>
      <div class="alfiyyah-sharh-text">${escapeAlfiyyahHtml(pData.body)}</div>
    </div>
  ` : `<div style="padding:14px; opacity:0.75;">لا يوجد نص في أعلى هذه الصفحة.</div>`;

  const fnHtml = pData.footnotes ? `
    <div class="alfiyyah-hashiyah-details" style="margin-top:0;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px dashed rgba(245,158,11,0.3); padding-bottom:8px;">
        <strong class="alfiyyah-hashiyah-summary" style="font-size:1.05rem;">📙 الطبقة الثالثة (في ذيل الصفحة): حاشية «منحة الجليل بتحقيق شرح ابن عقيل»</strong>
        <span style="font-size:0.85rem; opacity:0.85;">تحقيق الشيخ محمد محيي الدين عبد الحميد (ت ١٣٩٢ هـ)</span>
      </div>
      <div class="alfiyyah-hashiyah-text">${escapeAlfiyyahHtml(pData.footnotes)}</div>
    </div>
  ` : "";

  const textContainer = document.getElementById("bookPageTextContent");
  if (textContainer) {
    textContainer.innerHTML = `
      <div class="alfiyyah-book-topbar">
        <div>
          <span class="badge-pill" style="background:#065f46; color:#a7f3d0; font-weight:700;">شرح ابن عقيل على ألفية ابن مالك — الشاملة (9904)</span>
          <strong style="margin-right:8px; font-size:1.05rem;">${volLabel} — ص ${prPageLabel} (PDF ص ${pData.pdf_page} / 416)</strong>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="assets/ibn_aqil_shamela.pdf#page=${pData.pdf_page}" target="_blank" class="btn btn-gold btn-xs" title="فتح الصفحة المقابلة في ملف PDF الكامل المحفوظ محلياً">📄 فتح صفحة PDF المصورة (ص ${pData.pdf_page}) ↗</a>
          <a href="https://shamela.org/pdf/ccf6eb9c45f11292762ad11a0965a6ce" target="_blank" rel="noreferrer" class="btn btn-outline btn-xs" title="الرابط الأصلي لملف الشاملة">🔗 رابط الشاملة الأصلي ↗</a>
        </div>
      </div>
      ${versesHtml}
      ${bodyHtml}
      ${fnHtml}
    `;
  }

  renderAlfiyyahLessonPageChips(currentAlfiyyahLessonId);
}

function flipAlfiyyahBookPage(delta) {
  const nextP = Math.max(1, Math.min(416, Number(currentAlfiyyahPdfPage) + Number(delta)));
  renderAlfiyyahBookPage(nextP);
}

function toggleFullAlfiyyahCurriculumTable() {
  showFullCurriculumTable = !showFullCurriculumTable;
  const container = document.getElementById("alfiyyahFullCurriculumWrap");
  if (container) {
    container.style.display = showFullCurriculumTable ? "block" : "none";
  }
  const btn = document.getElementById("toggleAlfiyyahCurriculumBtn");
  if (btn) {
    btn.textContent = showFullCurriculumTable
      ? "🔼 إخفاء الفهرس الشامل للدروس الـ ١٣٣"
      : "📋 عرض الفهرس الشامل لجميع دروس الدورة (١٣٣ درساً • ١٠٠٢ بيتاً • ٤١٦ صفحة)";
  }
}
window.toggleFullAlfiyyahCurriculumTable = toggleFullAlfiyyahCurriculumTable;

function generateAlfiyyahAcademicExplanationHtml(lessonNum) {
  const lesson = getAlfiyyahLessonData(lessonNum);
  const corpus = getAlfiyyahCorpus();
  if (!lesson || !corpus) return "<p>جاري تحميل بيانات الدرس...</p>";

  const langMode = (typeof currentAcademicLang !== "undefined") ? currentAcademicLang : "ar";
  const showAr = (langMode === "ar" || langMode === "both");
  const showRu = (langMode === "ru" || langMode === "both");

  const vRangeStr = lesson.verseStart === lesson.verseEnd
    ? `البيت (${toAlfiyyahArDigits(lesson.verseStart)})`
    : `الأبيات (${toAlfiyyahArDigits(lesson.verseStart)}–${toAlfiyyahArDigits(lesson.verseEnd)})`;

  // 1. Verses Card (Main Study Text — Strictly Separated)
  const mainVersesHtml = lesson.verses.map(v => `
    <div class="alfiyyah-verse-row">
      <span class="alfiyyah-verse-badge">البيت ${toAlfiyyahArDigits(v.num)}</span>
      <span class="alfiyyah-sadr">${escapeAlfiyyahHtml(v.sadr)}</span>
      <span class="alfiyyah-ornament">۞</span>
      <span class="alfiyyah-ajuz">${escapeAlfiyyahHtml(v.ajuz)}</span>
    </div>
  `).join("");

  const extVersesHtml = (lesson.extendedVerses && lesson.extendedVerses.length) ? `
    <div class="alfiyyah-verify-box" style="margin-top:14px; padding:14px 18px; border-radius:10px;">
      <div style="font-size:0.95rem; font-weight:700; margin-bottom:10px;">
        📌 أبيات إضافية قُرئت في الثلث الأخير من تسجيل الدرس الأول (الدقيقة ٤٠:٥٠ – ٦٠:٢٣) في مطلع باب «الكلام وما يتألف منه» (الأبيات ٩–١٠):
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${lesson.extendedVerses.map(v => `
          <div class="alfiyyah-verse-row" style="font-size:1.22rem; padding:10px 14px;">
            <span class="alfiyyah-verse-badge">البيت ${toAlfiyyahArDigits(v.num)}</span>
            <span class="alfiyyah-sadr">${escapeAlfiyyahHtml(v.sadr)}</span>
            <span class="alfiyyah-ornament">۞</span>
            <span class="alfiyyah-ajuz">${escapeAlfiyyahHtml(v.ajuz)}</span>
          </div>
        `).join("")}
      </div>
    </div>
  ` : "";

  // 2. Examples HTML
  const examplesHtml = (lesson.examples || []).map((ex, idx) => `
    <div class="alfiyyah-example-card">
      <div class="alfiyyah-example-title">
        ${toAlfiyyahArDigits(idx + 1)}. المثال / الشاهد: ${escapeAlfiyyahHtml(ex.ex)}
      </div>
      <div class="alfiyyah-example-analysis">
        <strong>التوجيه والإعراب:</strong> ${escapeAlfiyyahHtml(ex.analysis)}
      </div>
    </div>
  `).join("");

  // 3. Full 133-lesson Curriculum Table (collapsible)
  const curriculumRowsHtml = corpus.lessons.map(item => {
    const isCur = item.lesson === lesson.lesson;
    const vStr = item.verseStart === item.verseEnd
      ? `${toAlfiyyahArDigits(item.verseStart)}`
      : `${toAlfiyyahArDigits(item.verseStart)}–${toAlfiyyahArDigits(item.verseEnd)}`;
    return `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.08); background:${isCur ? "rgba(212,175,55,0.18)" : "transparent"}; cursor:pointer;" onclick="selectAndPlayLesson(${item.lesson}, false, false); switchAcademicLesson(${item.lesson});">
        <td style="padding:10px; font-weight:700; color:var(--gold,#b45309);">الدرس ${toAlfiyyahArDigits(item.lesson)}</td>
        <td style="padding:10px; font-weight:600;">${escapeAlfiyyahHtml(item.chapter)}</td>
        <td style="padding:10px;">${escapeAlfiyyahHtml(item.topic)}</td>
        <td style="padding:10px; text-align:center; font-weight:700;">${vStr}</td>
        <td style="padding:10px; white-space:nowrap;">${escapeAlfiyyahHtml(item.sourceCitation)}</td>
        <td style="padding:10px; font-size:0.85rem;">
          ${item.verifiedFromVideoAudio ? "✓ متحقق من الصوت والكتاب" : "✓ متحقق في الكتاب (تسلسل منهجي)"}
        </td>
      </tr>
    `;
  }).join("");

  return `
    <div style="display:flex; flex-direction:column; gap:22px; direction:rtl; text-align:right;">

      <!-- 1. LESSON HEADER, GOAL & SOURCE VERIFICATION BANNER -->
      <div class="alfiyyah-lesson-hero">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
          <div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:10px;">
              <span class="alfiyyah-badge-matn">الدرس ${toAlfiyyahArDigits(lesson.lesson)} من ١٣٣</span>
              <span class="badge-pill" style="border:1px solid currentColor;">باب: ${escapeAlfiyyahHtml(lesson.chapter)}</span>
              <span class="badge-pill" style="border:1px solid currentColor;">${vRangeStr}</span>
              <span class="badge-pill" style="border:1px solid currentColor;">📄 المصدر: ${escapeAlfiyyahHtml(lesson.sourceCitation)}</span>
            </div>
            <h3 class="alfiyyah-hero-title">
              ${escapeAlfiyyahHtml(lesson.topic)}
            </h3>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-gold btn-xs" onclick="jumpToBookPage(${lesson.pdfPageStart}); document.getElementById('panelBookReaderBlock').scrollIntoView({behavior:'smooth'});">
              📖 افتح صفحة الكتاب (PDF ص ${lesson.pdfPageStart})
            </button>
            <a href="assets/ibn_aqil_shamela.pdf#page=${lesson.pdfPageStart}" target="_blank" class="btn btn-outline btn-xs">
              📥 فتح PDF الشاملة الأصلي (ص ${lesson.pdfPageStart}) ↗
            </a>
          </div>
        </div>

        <!-- Goal Box -->
        <div class="alfiyyah-goal-box">
          ${showAr ? `<div class="alfiyyah-goal-ar"><strong>🎯 الهدف المختصر للدرس:</strong> ${escapeAlfiyyahHtml(lesson.goalAr)}</div>` : ""}
          ${showRu ? `<div class="alfiyyah-goal-ru"><strong>🎯 Краткая цель урока:</strong> ${escapeAlfiyyahHtml(lesson.goalRu)}</div>` : ""}
        </div>

        <!-- Verification Status Box -->
        <div class="alfiyyah-verify-box">
          <strong>🔍 حالة التحقق والمقابلة المصدرية:</strong> ${escapeAlfiyyahHtml(lesson.verificationNote)}
        </div>
      </div>

      <!-- 2. LAYER 1: MATN ALFIYYAT IBN MALIK (STRICTLY ISOLATED) -->
      <div class="alfiyyah-layer-matn">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; border-bottom:1px solid rgba(16,185,129,0.3); padding-bottom:10px;">
          <div>
            <span class="alfiyyah-badge-matn">الطبقة النصية الأولى (المتن الأساسي)</span>
            <h4 class="alfiyyah-title-matn">
              📜 نص أبيات «ألفية ابن مالك» المقررة في الدرس (${vRangeStr})
            </h4>
          </div>
          <span class="alfiyyah-sub-matn">الناظم: الإمام جمال الدين ابن مالك (٦٠٠–٦٧٢ هـ) — معزول تماماً عن الشرح</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${mainVersesHtml}
        </div>
        ${extVersesHtml}
      </div>

      <!-- 3. LAYER 2: SHARH IBN AQIL (VERBATIM FROM SOURCE, STRICTLY SEPARATED FROM MATN) -->
      <div class="alfiyyah-layer-sharh">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; border-bottom:1px solid rgba(96,165,250,0.3); padding-bottom:10px;">
          <div>
            <span class="alfiyyah-badge-sharh">الطبقة النصية الثانية (شرح ابن عقيل)</span>
            <h4 class="alfiyyah-title-sharh">
              📘 نص «شرح ابن عقيل على ألفية ابن مالك» (${escapeAlfiyyahHtml(lesson.sourceCitation)})
            </h4>
          </div>
          <span class="alfiyyah-sub-sharh">الشارح: قاضي القضاة بهاء الدين ابن عقيل (٦٩٨–٧٦٩ هـ)</span>
        </div>
        <div class="alfiyyah-sharh-text">${escapeAlfiyyahHtml(lesson.ibnAqilSharh)}</div>

        <!-- Sub-box for Muhyi al-Din Abd al-Hamid's Footnote Commentary (Minhat al-Jalil) -->
        <details class="alfiyyah-hashiyah-details" ${lesson.lesson === 1 ? "open" : ""}>
          <summary class="alfiyyah-hashiyah-summary">
            📙 الطبقة التحقيقية الملحقة: حاشية «منحة الجليل بتحقيق شرح ابن عقيل» للشيخ محمد محيي الدين عبد الحميد (${lesson.lesson === 1 ? "شرح أبيات المقدمة ١–٧ وإعرابها" : "تعليقات المحقق وإعراب الشواهد"})
          </summary>
          <div class="alfiyyah-hashiyah-text">${escapeAlfiyyahHtml(lesson.muhyiAlDinHashiyah)}</div>
        </details>
      </div>

      <!-- 4. LAYER 3: SIMPLE PEDAGOGICAL EXPLANATION (STRICTLY SEPARATED FROM MATN & SHARH) -->
      <div class="alfiyyah-layer-simple">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; border-bottom:1px solid rgba(192,132,252,0.3); padding-bottom:10px;">
          <div>
            <span class="alfiyyah-badge-simple">الطبقة النصية الثالثة (التوضيح التعليمي الميسر)</span>
            <h4 class="alfiyyah-title-simple">
              💡 الشرح الميسر وتلخيص القاعدة للطالب (معزول عن لفظ ابن مالك وابن عقيل)
            </h4>
          </div>
          <span class="alfiyyah-sub-simple">تحرير تعليمي مبسّط خطوةً بخطوة</span>
        </div>
        ${showAr ? `<div class="alfiyyah-simple-ar">${escapeAlfiyyahHtml(lesson.simpleExplanationAr)}</div>` : ""}
        ${showRu ? `<div class="alfiyyah-simple-ru">${escapeAlfiyyahHtml(lesson.simpleExplanationRu)}</div>` : ""}
      </div>

      <!-- 5. EXAMPLES & GRAMMATICAL PARSING -->
      <div class="alfiyyah-layer-examples">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <h4 class="alfiyyah-title-examples">
            🧪 الأمثلة والشواهد والتطبيق الإعرابي (${toAlfiyyahArDigits((lesson.examples || []).length)} أمثلة)
          </h4>
          <span style="font-size:0.88rem; opacity:0.85;">أمثلة مستخرجة من متن الألفية وشرح ابن عقيل</span>
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
          ${examplesHtml}
        </div>
      </div>

      <!-- 6. COLLAPSIBLE FULL 133-LESSON INDEX & SOURCE PAGINATION TABLE -->
      <div style="background:var(--card-bg, #ffffff); border:1px solid rgba(212,175,55,0.4); border-radius:14px; padding:18px 22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <strong style="font-size:1.1rem; color:var(--gold, #b45309);">🗂️ فهرس مطابقة الدروس الـ ١٣٣ مع الأبيات (١–١٠٠٢) وصفحات شرح ابن عقيل (PDF ص ١–٤١٦)</strong>
            <p style="margin:4px 0 0 0; font-size:0.88rem; opacity:0.8;">انقر على أي درس للانتقال المباشر إليه وإلى صفحاته في الكتاب والفيديو</p>
          </div>
          <button type="button" id="toggleAlfiyyahCurriculumBtn" class="btn btn-gold btn-sm" onclick="toggleFullAlfiyyahCurriculumTable()">
            ${showFullCurriculumTable ? "🔼 إخفاء الفهرس الشامل للدروس الـ ١٣٣" : "📋 عرض الفهرس الشامل لجميع دروس الدورة (١٣٣ درساً • ١٠٠٢ بيتاً • ٤١٦ صفحة)"}
          </button>
        </div>
        <div id="alfiyyahFullCurriculumWrap" style="display:${showFullCurriculumTable ? "block" : "none"}; margin-top:16px; max-height:480px; overflow-y:auto; border:1px solid rgba(148,163,184,0.3); border-radius:10px;">
          <table style="width:100%; border-collapse:collapse; font-size:0.92rem; text-align:right;">
            <thead style="position:sticky; top:0; background:var(--header-bg, #0f172a); color:var(--gold, #fde68a); border-bottom:2px solid #d4af37;">
              <tr>
                <th style="padding:10px;">الدرس</th>
                <th style="padding:10px;">الباب في شرح ابن عقيل</th>
                <th style="padding:10px;">الموضوع التفصيلي</th>
                <th style="padding:10px; text-align:center;">الأبيات</th>
                <th style="padding:10px;">صفحات المصدر</th>
                <th style="padding:10px;">حالة التحقق</th>
              </tr>
            </thead>
            <tbody>
              ${curriculumRowsHtml}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;
}

function generateAlfiyyahAcademicQuizHtml(lessonNum) {
  const lesson = getAlfiyyahLessonData(lessonNum);
  if (!lesson || !Array.isArray(lesson.questions)) return "";
  const savedAnswers = currentAlfiyyahQuizAnswers[lesson.lesson] || {};

  const cardsHtml = lesson.questions.map((qObj, qIdx) => {
    const chosen = savedAnswers[qIdx];
    const hasAnswered = (chosen !== undefined);
    const optsHtml = qObj.options.map((optText, oIdx) => {
      let stateStyle = "";
      if (hasAnswered) {
        if (oIdx === qObj.answer) {
          stateStyle = "border-color: #10b981 !important; background: rgba(16,185,129,0.2) !important; font-weight: 700;";
        } else if (chosen === oIdx && chosen !== qObj.answer) {
          stateStyle = "border-color: #ef4444 !important; background: rgba(239,68,68,0.2) !important;";
        }
      }
      return `
        <button type="button"
          class="alfiyyah-quiz-btn"
          onclick="answerAlfiyyahPanelQuiz(${lesson.lesson}, ${qIdx}, ${oIdx})"
          style="${stateStyle}">
          <span class="alfiyyah-quiz-num-circle">${toAlfiyyahArDigits(oIdx + 1)}</span>
          <span style="flex:1;">${escapeAlfiyyahHtml(optText)}</span>
        </button>
      `;
    }).join("");

    return `
      <div class="alfiyyah-quiz-card">
        <div class="alfiyyah-quiz-q-title">
          السؤال ${toAlfiyyahArDigits(qIdx + 1)}: ${escapeAlfiyyahHtml(qObj.q)}
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${optsHtml}
        </div>
        ${hasAnswered ? `
          <div class="alfiyyah-verify-box" style="margin-top:14px;">
            <strong>💡 التوضيح والتوثيق:</strong> ${escapeAlfiyyahHtml(qObj.explanation)}
          </div>
        ` : ""}
      </div>
    `;
  }).join("");

  return `
    <div>
      <div style="margin-bottom:12px; font-size:0.95rem; opacity:0.85;">
        ٣ أسئلة للتحقق من فهم الدرس ${toAlfiyyahArDigits(lesson.lesson)} (${escapeAlfiyyahHtml(lesson.chapter)} — الأبيات ${toAlfiyyahArDigits(lesson.verseStart)}–${toAlfiyyahArDigits(lesson.verseEnd)}):
      </div>
      ${cardsHtml}
    </div>
  `;
}

function answerAlfiyyahPanelQuiz(lessonNum, qIdx, oIdx) {
  if (!currentAlfiyyahQuizAnswers[lessonNum]) {
    currentAlfiyyahQuizAnswers[lessonNum] = {};
  }
  currentAlfiyyahQuizAnswers[lessonNum][qIdx] = oIdx;
  const quizContainer = document.getElementById("panelQuizContainer");
  if (quizContainer) {
    quizContainer.innerHTML = generateAlfiyyahAcademicQuizHtml(lessonNum);
  }
}
window.answerAlfiyyahPanelQuiz = answerAlfiyyahPanelQuiz;

function renderAlfiyyahAcademicLessonPanel(lessonNum) {
  if (!getAlfiyyahCorpus()) {
    renderAlfiyyahCorpusStatus(false);
    if (document.body.matches(".layer-course, .layer-lesson")) loadAlfiyyahCorpus();
    currentAlfiyyahLessonId = Number(lessonNum) || 1;
    return;
  }
  const lesson = getAlfiyyahLessonData(lessonNum);
  if (!lesson) return;
  currentAlfiyyahLessonId = lesson.lesson;

  const badgeEl = document.getElementById("academicUnitBadge");
  if (badgeEl) {
    badgeEl.textContent = `ألفية ابن مالك | شرح ابن عقيل • الدرس ${toAlfiyyahArDigits(lesson.lesson)} من ١٣٣ • ${lesson.sourceCitation}`;
  }

  const explLeadTitle = document.querySelector("#panelExplanationBlock .lead-title-text h2");
  if (explLeadTitle) {
    explLeadTitle.textContent = `دراسة الدرس ${toAlfiyyahArDigits(lesson.lesson)}: متن ألفية ابن مالك وشرح ابن عقيل (${lesson.chapter})`;
  }
  const explLeadSub = document.querySelector("#panelExplanationBlock .lead-title-text p");
  if (explLeadSub) {
    explLeadSub.textContent = "فصلٌ منهجي صارم بين الطبقات الثلاث: (١) أبيات ابن مالك، (٢) شرح ابن عقيل وحاشية منحة الجليل، (٣) الشرح التعليمي الميسر والأمثلة";
  }

  const bookLeadTitle = document.querySelector("#panelBookReaderBlock .lead-title-text h2");
  if (bookLeadTitle) {
    bookLeadTitle.textContent = "نص كتاب «شرح ابن عقيل على ألفية ابن مالك» صفحةً بصفحة (٤١٦ صفحة)";
  }
  const bookLeadSub = document.querySelector("#panelBookReaderBlock .lead-title-text p");
  if (bookLeadSub) {
    bookLeadSub.textContent = "مقابلة مباشرة على نسخة الشاملة المصورة (ccf6eb9c45f11292762ad11a0965a6ce) — طبعة دار التراث بتحقيق الشيخ محمد محيي الدين عبد الحميد";
  }

  const runningHeader = document.querySelector(".book-running-header-title");
  if (runningHeader) {
    runningHeader.textContent = "شرح ابن عقيل على ألفية ابن مالك — مع حاشية منحة الجليل لمحمد محيي الدين عبد الحميد";
  }
  const runningFooter = document.querySelector(".book-running-footer-edition");
  if (runningFooter) {
    runningFooter.textContent = "دار التراث بالقاهرة (الطبعة العشرون، ١٤٠٠ هـ / ١٩٨٠ م — الشاملة 9904)";
  }

  populateAlfiyyahAcademicLessonSelect(lesson.lesson);
  populateAlfiyyahBookPageSelect();

  const explContainer = document.getElementById("academicLessonExplanationContent");
  if (explContainer) {
    explContainer.innerHTML = generateAlfiyyahAcademicExplanationHtml(lesson.lesson);
  }

  renderAlfiyyahBookPage(lesson.pdfPageStart);
  renderAlfiyyahLessonPageChips(lesson.lesson);

  const quizContainer = document.getElementById("panelQuizContainer");
  if (quizContainer) {
    quizContainer.innerHTML = generateAlfiyyahAcademicQuizHtml(lesson.lesson);
  }
}

function renderAlfiyyahBottomMatnForLesson(lessonNum) {
  const container = document.getElementById("currentLessonMatnBlock");
  if (!container) return;
  const lesson = getAlfiyyahLessonData(lessonNum);
  if (!lesson) return;

  const vRangeStr = lesson.verseStart === lesson.verseEnd
    ? `البيت ${toAlfiyyahArDigits(lesson.verseStart)}`
    : `الأبيات ${toAlfiyyahArDigits(lesson.verseStart)}–${toAlfiyyahArDigits(lesson.verseEnd)}`;

  const versesPreviewHtml = lesson.verses.map(v => `
    <div class="alfiyyah-verse-row" style="padding:8px 12px; font-size:1.18rem;">
      <span class="alfiyyah-verse-badge" style="font-size:0.85rem; padding:2px 8px;">[${toAlfiyyahArDigits(v.num)}]</span>
      <span class="alfiyyah-sadr">${escapeAlfiyyahHtml(v.sadr)}</span>
      <span class="alfiyyah-ornament">۞</span>
      <span class="alfiyyah-ajuz">${escapeAlfiyyahHtml(v.ajuz)}</span>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="alfiyyah-bottom-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div>
          <strong style="color:var(--gold,#b45309); font-size:1.18rem;">📗 الدرس ${toAlfiyyahArDigits(lesson.lesson)}: ${escapeAlfiyyahHtml(lesson.topic)}</strong>
          <span style="font-size:0.9rem; margin-right:10px; opacity:0.85;">(${escapeAlfiyyahHtml(lesson.sourceCitation)})</span>
        </div>
        <button type="button" class="btn btn-gold btn-xs" onclick="setPlatformMode('lesson')">📖 فتح لوحة الدرس الكاملة والكتاب صفحةً بصفحة</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
        <div class="alfiyyah-title-matn" style="font-size:1.02rem;">[المتن الأساسي — ${vRangeStr} من ألفية ابن مالك]:</div>
        ${versesPreviewHtml}
      </div>
      <div class="alfiyyah-sharh-text" style="font-size:1.12rem; line-height:2.0; padding:12px 16px;">
        <strong style="color:var(--gold,#b45309);">[من شرح ابن عقيل]:</strong> ${escapeAlfiyyahHtml((lesson.ibnAqilSharh || "").slice(0, 420))}...
      </div>
    </div>
  `;
}
window.renderAlfiyyahBottomMatnForLesson = renderAlfiyyahBottomMatnForLesson;

// Enrich COURSES_VIDEO_DATA.alfiyyah.videos titles with verse range & topic while preserving lesson 1..133 and videoId
(function enrichAlfiyyahVideoTitles() {
  const corpus = window.ALFIYYAH_INDEX;
  if (!corpus || !Array.isArray(corpus.lessons)) return;
  if (typeof COURSES_VIDEO_DATA !== "undefined" && COURSES_VIDEO_DATA.alfiyyah && Array.isArray(COURSES_VIDEO_DATA.alfiyyah.videos)) {
    COURSES_VIDEO_DATA.alfiyyah.videos.forEach((v, idx) => {
      const l = corpus.lessons[idx];
      if (l) {
        const vRange = l.verseStart === l.verseEnd
          ? `البيت ${l.verseStart}`
          : `الأبيات ${l.verseStart}–${l.verseEnd}`;
        v.title = `الدرس ${l.lesson} | ${l.chapter} (${vRange}) | ${l.sourceCitation} | الأستاذ أحمد شوقي`;
        v.chapter = l.chapter;
        v.verseStart = l.verseStart;
        v.verseEnd = l.verseEnd;
        v.sourceCitation = l.sourceCitation;
      }
    });
  }
})();

// HOOK INTO UNIVERSAL ACADEMIC PANEL & QUIZ ENGINE FOR ALFIYYAH
(function hookAlfiyyahAcademicPanel() {
  const _global = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this);
  const _prevRenderAcademicLessonPanel = _global.renderAcademicLessonPanel;
  const _prevSwitchAcademicLesson = _global.switchAcademicLesson;
  const _prevStepAcademicLesson = _global.stepAcademicLesson;
  const _prevJumpToBookPage = _global.jumpToBookPage;
  const _prevFlipBookPage = _global.flipBookPage;
  const _prevRenderLessonPageChips = _global.renderLessonPageChips;
  const _prevGetLessonQuizQuestions = _global.getLessonQuizQuestions;
  const _prevSwitchAcademicLanguage = _global.switchAcademicLanguage;

  _global.renderAcademicLessonPanel = function(lessonId) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      return renderAlfiyyahAcademicLessonPanel(lessonId);
    }
    if (typeof _prevRenderAcademicLessonPanel === "function") {
      return _prevRenderAcademicLessonPanel(lessonId);
    }
  };

  _global.switchAcademicLesson = function(lessonId) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      const num = Math.max(1, Math.min(133, Number(lessonId) || 1));
      if (typeof getActiveProgress === "function") {
        getActiveProgress().currentLesson = num;
      }
      renderAlfiyyahAcademicLessonPanel(num);
      if (typeof loadCourseVideoInPlayer === "function") {
        loadCourseVideoInPlayer(num, false);
      }
      if (typeof updateTheaterUI === "function") {
        updateTheaterUI();
      }
      const panel = document.getElementById("tab-academic-lesson");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (typeof _prevSwitchAcademicLesson === "function") {
      return _prevSwitchAcademicLesson(lessonId);
    }
  };

  _global.stepAcademicLesson = function(delta) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      const nextId = Math.max(1, Math.min(133, (currentAlfiyyahLessonId || 1) + Number(delta)));
      _global.switchAcademicLesson(nextId);
      return;
    }
    if (typeof _prevStepAcademicLesson === "function") {
      return _prevStepAcademicLesson(delta);
    }
  };

  _global.jumpToBookPage = function(pageNum) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      return renderAlfiyyahBookPage(pageNum);
    }
    if (typeof _prevJumpToBookPage === "function") {
      return _prevJumpToBookPage(pageNum);
    }
  };

  _global.flipBookPage = function(delta) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      return flipAlfiyyahBookPage(delta);
    }
    if (typeof _prevFlipBookPage === "function") {
      return _prevFlipBookPage(delta);
    }
  };

  _global.renderLessonPageChips = function(lessonId) {
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      return renderAlfiyyahLessonPageChips(lessonId);
    }
    if (typeof _prevRenderLessonPageChips === "function") {
      return _prevRenderLessonPageChips(lessonId);
    }
  };

  _global.switchAcademicLanguage = function(lang) {
    if (typeof _prevSwitchAcademicLanguage === "function") {
      _prevSwitchAcademicLanguage(lang);
    }
    if (typeof state !== "undefined" && state.activeCourseId === "alfiyyah") {
      renderAlfiyyahAcademicLessonPanel(currentAlfiyyahLessonId || 1);
    }
  };

  if (typeof _prevGetLessonQuizQuestions === "function") {
    _global.getLessonQuizQuestions = function(course, lessonNum) {
      if (course && course.id === "alfiyyah") {
        const l = getAlfiyyahLessonData(lessonNum);
        if (l && Array.isArray(l.questions) && l.questions.length >= 3) {
          return l.questions.slice(0, 3).map(q => ({
            q: q.q,
            opts: q.options,
            ans: q.answer,
            exp: q.explanation
          }));
        }
      }
      return _prevGetLessonQuizQuestions(course, lessonNum);
    };
  }
})();
