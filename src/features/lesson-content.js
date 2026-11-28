// Per-discipline lesson content: explanation HTML, text-reader config, quiz items and terms.
// All content comes from the extracted legacy JSON (no text is rewritten).

import { esc, arDigits, renderValue } from "../core/dom.js";
import { getJSON, bookPages, BOOKS, mediaUrl } from "../core/data.js";
import { href } from "../core/router.js";
import { fromLubab, fromAlfiyyah, fromMunazara } from "../components/quiz.js";

let lubabCache = null;
export async function lubabLessons() {
  if (!lubabCache) {
    const [a, b, c] = await Promise.all([
      getJSON("lubab/lessons_1_76.json"),
      getJSON("lubab/lessons_77_97.json"),
      getJSON("lubab/lessons_98_117.json"),
    ]);
    lubabCache = { ...a, ...b, ...c };
  }
  return lubabCache;
}

/** Port of legacy resolveHashiyaTopicForLubabLesson (same ranges and keywords). */
export function hashiyaKeyFor(num, les) {
  const t = les ? `${les.moduleTitleAr || ""} ${les.titleAr || ""}` : "";
  const r = (a, b) => num >= a && num <= b;
  if (r(98, 100) || /كتاب الرهن/.test(t)) return "rahn";
  if (r(101, 103) || r(114, 118) || /كتاب الحجر|كتاب الشفعة/.test(t)) return "hajr_shufah";
  if (r(104, 107) || /كتاب الإقرار/.test(t)) return "iqrar";
  if (r(108, 113) || /كتاب الإجارة/.test(t)) return "ijarah";
  if (r(75, 97) || /بيوع|بيع|خيار القبول|أثمان|سلم|صرف|ربا|مرابحة/.test(t)) return "buyu";
  if (/حج|عمرة|إحرام|طواف|سعي|عرفة|هدي|إحصار/.test(t) || num === 29 || num === 30 || r(59, 74)) return "hajj";
  if (/زكاة|عشر|فطر|نصاب/.test(t) || r(23, 26) || r(45, 53)) return "zakah";
  if (/صلاة|مواقيت|أذان|إمامة|جماعة|جمعة|وتر|جنائز|ركوع|سجود|ركن|شرط/.test(t) || r(7, 22)) return "salah";
  if (/تيمم|مسح|خفين|جبائر/.test(t) || num === 5 || num === 6) return "tayammum";
  if (/غسل|جنابة|مياه|آبار|أسآر/.test(t) || num === 3 || num === 4) return "ghusl";
  return "wudu";
}

const link = (u, label) => (u ? `<a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(u)}">${esc(label)} ↗</a>` : "");
const ruLine = (s) => (s ? `<p class="ru muted">${esc(s)}</p>` : "");
const block = (title, body) => (body ? `<section class="block"><h3>${esc(title)}</h3>${body}</section>` : "");

function lubabLessonHtml(les, extra76) {
  const pages = les.pagesDisplay || (les.startPage ? `ص ${arDigits(les.startPage)}–${arDigits(les.endPage)}` : "");
  const mj = (les.majallahLinks || [])
    .map((m) => `<a class="btn btn-xs ${m.primary ? "btn-gold" : "btn-outline"}" href="${href("/majallah", { book: m.id })}">⚖️ ${esc(m.label)}</a>`)
    .join("");
  const terms = [...(les.terms || []), ...((extra76 && extra76.terms) || [])];
  const selfCheck = [...(les.selfCheck || []), ...((extra76 && extra76.selfCheck) || [])];
  return `
    <header class="lesson-sub">
      <p class="muted">${esc(les.moduleTitleAr || "")} <span class="ru">${esc(les.moduleTitleRu || "")}</span></p>
      <h2>${esc(les.titleAr || "")}</h2>${ruLine(les.titleRu)}
      <p class="badges">${pages ? `<span class="badge">${esc(pages)}</span>` : ""}${link(les.shamelaUrl, "الشاملة")}${link(les.turathUrl, "تراث")}</p>
    </header>
    ${mj || les.majallahNoteAr ? block("الربط بمجلة الأحكام العدلية", `${les.majallahNoteAr ? `<p class="txt">${esc(les.majallahNoteAr)}</p>` : ""}<div class="row">${mj}</div>`) : ""}
    ${les.scholarlyNoteAr ? block("تنبيه علمي", `<p class="txt">${esc(les.scholarlyNoteAr)}</p>${ruLine(les.scholarlyNoteRu)}`) : ""}
    ${les.summaryRu ? block("Краткое содержание", `<p class="ru">${esc(les.summaryRu)}</p>`) : ""}
    ${(les.objectives || []).length ? block("أهداف الدرس", `<ul class="list">${les.objectives.map((o) => `<li>${esc(o.ar)}<span class="ru muted">${esc(o.ru || "")}</span></li>`).join("")}</ul>`) : ""}
    ${(les.sections || []).length ? block("محاور الدرس", `<ol class="list">${les.sections.map((s) => `<li>${esc(s.titleAr)}<span class="ru muted">${esc(s.titleRu || "")}</span></li>`).join("")}</ol>`) : ""}
    ${(les.keyRules || []).length ? block("القواعد الرئيسة", `<div class="stack">${les.keyRules.map((k) => `<div class="mini-card"><b>${esc(k.verse || "")}</b><p class="txt">${esc(k.rule)}</p>${ruLine(k.ru)}</div>`).join("")}</div>`) : ""}
    ${les.matnExcerpt ? block("نص المتن (مقتطف)", `<pre class="matn">${esc(les.matnExcerpt)}</pre>`) : ""}
    ${terms.length ? block("المصطلحات", `<div class="stack">${terms.map((t) => `<div class="mini-card"><b>${esc(t.term)}</b><p class="txt">${esc(t.def)}</p>${ruLine(t.ru)}</div>`).join("")}</div>`) : ""}
    ${(les.rulesTable || []).length ? block("جدول الأحكام", `<table class="tbl"><thead><tr><th>المسألة</th><th>الحكم</th><th>Правило</th></tr></thead><tbody>${les.rulesTable.map((r) => `<tr><td>${esc(r.topicAr)}</td><td>${esc(r.ruleAr)}</td><td class="ru">${esc(r.ruleRu || "")}</td></tr>`).join("")}</tbody></table>`) : ""}
    ${(les.traps || []).length ? block("مزالق وتنبيهات", les.traps.map((t) => `<div class="mini-card warn"><b>${esc(t.titleAr)}</b><p class="txt">${esc(t.bodyAr)}</p>${ruLine(t.bodyRu)}</div>`).join("")) : ""}
    ${selfCheck.length ? block("تحقق ذاتي", selfCheck.map((s) => `<details class="mini-card"><summary>${esc(s.title || "")}</summary><p class="txt">${esc(s.qAr || "")}</p>${ruLine(s.qRu)}<div class="note"><b>الجواب:</b> ${esc(s.aAr || "")}${ruLine(s.aRu)}</div></details>`).join("")) : ""}`;
}

async function hashiyaHtml(num, les) {
  const [topics, sources] = await Promise.all([getJSON("lubab/hashiya_topics.json"), getJSON("lubab/hashiya_sources.json")]);
  const t = topics[hashiyaKeyFor(num, les)];
  if (!t) return "";
  const body = sources
    .filter((s) => t[s.key])
    .map((s) => {
      const x = t[s.key];
      return `<details class="mini-card"><summary>${esc(s.shortTitle || s.titleAr)}</summary>
        <p class="muted">${esc(s.authorAr || "")} — ${esc(s.editionInfo || "")}</p>
        <p class="muted">${esc(x.citation || "")}</p>
        <blockquote class="quote">${esc(x.text || "")}</blockquote>${ruLine(x.noteRu)}${link(x.shamelaUrl, "الشاملة")}</details>`;
    })
    .join("");
  return block(`الحواشي: ${t.topicLabelAr}`, body + (t.comparisonNote ? `<p class="note">${esc(t.comparisonNote)}</p>` : ""));
}

async function majallahForLesson(n, les) {
  const [idx, adaleh] = await Promise.all([getJSON("majallah/books_index.json"), getJSON("majallah/adaleh_outline.json")]);
  let a = idx.filter((b) => Number(b.lubabLesson) === Number(n));
  let b = adaleh.filter((x) => Number(x.lubabLesson) === Number(n));
  if (!a.length && (!les || !(les.majallahLinks && les.majallahLinks.length)) && n >= 75 && n <= 96) {
    a = idx.filter((x) => x.id === "book_1");
    b = adaleh.filter((x) => x.bookId === "book_1");
  }
  if (!a.length && !b.length) return "";
  return block(
    "مجلة الأحكام العدلية — موضع هذا الدرس",
    `<div class="row">${a.map((x) => `<a class="btn btn-xs btn-gold" href="${href("/majallah", { book: x.id })}">⚖️ ${esc(x.shortTitleAr)}</a>`).join("")}${b.map((x) => `<a class="btn btn-xs btn-outline" href="${href("/majallah", { tab: "adaleh", book: x.bookId })}">${esc(x.headingAr.slice(0, 60))}</a>`).join("")}</div>`
  );
}

/** Main entry: returns { html, book, quiz, terms } for a lesson. */
export async function lessonContent(course, n) {
  const out = { html: "", book: null, quiz: [], terms: [] };
  const gloss = (await getJSON("app/glossary.json")).filter((g) => g.courseId === course.id);
  out.glossary = gloss;

  if (course.id === "fiqh") {
    const all = await lubabLessons();
    const les = all[String(n)];
    const lb = BOOKS.lubab;
    let extra76 = null;
    if (n === 76) {
      const [terms, selfCheck] = await Promise.all([getJSON("lubab/lesson76_terms.json"), getJSON("lubab/lesson76_selfcheck.json")]);
      extra76 = { terms, selfCheck };
    }
    if (les) {
      out.html = lubabLessonHtml(les, extra76) + (await hashiyaHtml(n, les));
      out.quiz = fromLubab(les.quiz);
      out.terms = [...(les.terms || []), ...((extra76 && extra76.terms) || [])].map((t) => ({ term: t.term, def: t.def, ru: t.ru }));
      if (les.startPage) out.book = { id: "lubab", start: les.startPage, end: les.endPage, links: [les.shamelaUrl && { label: "الشاملة", href: les.shamelaUrl }, les.turathUrl && { label: "تراث", href: les.turathUrl }].filter(Boolean) };
    } else {
      const [roadmap, hajj] = await Promise.all([getJSON("lubab/buyu_lessons_roadmap.json"), getJSON("umrah/hajj_lessons_roadmap.json")]);
      const r = roadmap.find((x) => x.lesson === n) || hajj.find((x) => x.lesson === n);
      out.html = `<header class="lesson-sub"><h2>الدرس ${arDigits(n)}</h2></header>` +
        (r ? block(r.title, `<p class="txt">${esc(r.summary || "")}</p>${r.pages ? `<p class="muted">${esc(r.pages)}</p>` : ""}`) : `<p class="note">لا يوجد تحليل مكتوب مفصّل لهذا الدرس بعد؛ شاهد الفيديو وراجع نص «اللباب» في تبويب النص.</p>`) +
        (await hashiyaHtml(n, null));
      if (n === 75) {
        const seq = await getJSON("lubab/buyu_chapter_sequence.json");
        out.html += block("خريطة أبواب كتاب البيوع", `<div class="stack">${seq.map((s) => `<div class="mini-card"><b>${esc(s.num)}. ${esc(s.title)}</b><p class="muted">${esc(s.pages || "")}</p><p class="txt">${esc(s.focus || "")}</p><small>الدروس: ${(s.lessons || []).map(arDigits).join("، ")}</small></div>`).join("")}</div>`);
        const ex = await getJSON("lubab/buyu_examples.json");
        out.html += block("أمثلة تعليمية", `<div class="stack">${ex.map((x) => `<div class="mini-card"><b>${esc(x.title)}</b><p class="txt">${esc(x.scenario || "")}</p><p class="note">${esc(x.ruling || "")}</p></div>`).join("")}</div>`);
        const qLinks = await getJSON("lubab/buyu_qawaid_links.json");
        out.html += block("القواعد الفقهية الحاكمة على كتاب البيوع", `<div class="stack">${qLinks.map((q) => `<div class="mini-card"><b>${esc(q.maxim)}</b><p class="muted">${esc(q.source || "")}</p><p class="txt">${esc(q.lubabLink || "")}</p></div>`).join("")}</div>`);
      }
    }
    out.html += await majallahForLesson(n, les);
    if (!out.book) out.book = { id: "lubab", start: null, end: null, links: [] };
    return out;
  }

  if (course.id === "alfiyyah") {
    const c = await getJSON("books/alfiyyah_corpus.json");
    const l = c.lessons.find((x) => x.lesson === n);
    if (l) {
      const verse = (v) => `<div class="verse"><span class="vnum">${arDigits(v.num)}</span><span>${esc(v.sadr)}</span><span class="orn">۞</span><span>${esc(v.ajuz)}</span></div>`;
      out.html = `
        <header class="lesson-sub"><p class="muted">${esc(l.chapter || "")}</p><h2>${esc(l.topic || "")}</h2>
          <p class="badges"><span class="badge">${esc(l.sourceCitation || "")}</span>${l.verificationBadge ? `<span class="badge ok">${esc(l.verificationBadge)}</span>` : ""}</p></header>
        ${block("هدف الدرس", `<p class="txt">${esc(l.goalAr)}</p>${ruLine(l.goalRu)}`)}
        ${block("أبيات الدرس", (l.verses || []).map(verse).join(""))}
        ${(l.extendedVerses || []).length ? block("أبيات ممتدة", l.extendedVerses.map(verse).join("")) : ""}
        ${block("شرح ابن عقيل", `<p class="txt prewrap">${esc(l.ibnAqilSharh)}</p>`)}
        ${block("حاشية محيي الدين عبد الحميد", `<p class="txt prewrap">${esc(l.muhyiAlDinHashiyah)}</p>`)}
        ${block("الشرح المبسّط", `<p class="txt prewrap">${esc(l.simpleExplanationAr)}</p>${ruLine(l.simpleExplanationRu)}`)}
        ${(l.examples || []).length ? block("الأمثلة", `<div class="stack">${l.examples.map((e) => `<div class="mini-card"><b>${esc(e.ex)}</b><p class="txt">${esc(e.analysis)}</p></div>`).join("")}</div>`) : ""}
        ${l.verificationNote ? block("توثيق", `<p class="note">${esc(l.verificationNote)}</p>`) : ""}`;
      out.quiz = fromAlfiyyah(l.questions);
      out.book = { id: "alfiyyah", start: l.pdfPageStart, end: l.pdfPageEnd, links: [{ label: "PDF الشاملة", href: c.metadata.shamelaPdfUrl }, { label: "PDF محلي", href: mediaUrl("ibn_aqil_shamela.pdf") }] };
    }
    return out;
  }

  if (course.id === "munazara") {
    const [all, mapAll, courseSlides, slides10, sources] = await Promise.all([
      getJSON("munazara/lessons.json"),
      getJSON("munazara/lesson_book_pages_map.json"),
      getJSON("munazara/course_slides.json"),
      getJSON("munazara/slides10.json"),
      getJSON("munazara/sources.json"),
    ]);
    const l = all[String(n)];
    const map = mapAll[String(n)];
    const slides = (courseSlides && courseSlides[String(n)]) || (slides10 && slides10[String(n)]) || (l && l.slides) || [];
    const lessonSources = (sources || []).filter((s) => Number(s.lessonId) === Number(n));
    if (l) {
      out.html = `
        <header class="lesson-sub"><p class="muted">${esc(l.moduleTitleAr)} <span class="ru">${esc(l.moduleTitleRu)}</span></p><h2>${esc(l.titleAr)}</h2>${ruLine(l.titleRu)}
          <div class="row"><a class="btn btn-xs btn-gold" href="${href("/labs/munazara")}">🎭 محاكي المناظرة التفاعلي وسجل المصادر</a></div>
        </header>
        ${block("أهداف الدرس", `<ul class="list">${(l.objectives || []).map((o) => `<li>${esc(o.ar)}<span class="ru muted">${esc(o.ru || "")}</span></li>`).join("")}</ul>`)}
        ${block("محاور الدرس", `<ol class="list">${(l.sections || []).map((s) => `<li>${esc(s.titleAr)}<span class="ru muted">${esc(s.titleRu || "")}</span></li>`).join("")}</ol>`)}
        ${(l.quotations || []).length ? block("نصوص من الكتاب", l.quotations.map((q) => `<blockquote class="quote">${esc(q.ar)}<footer>${esc(q.book || "")} — ${esc(q.author || "")} · ص ${esc(q.printedPage)}</footer>${ruLine(q.ru)}</blockquote>`).join("")) : ""}
        ${l.explanationHtml ? block("الشرح", `<div class="rich">${l.explanationHtml}</div>`) : ""}
        ${slides.length ? block("شرائح الدرس التفصيلية", `<div class="stack">${slides.map((s) => `<details class="mini-card" open><summary><b>${esc(s.title)}</b> <span class="badge">${esc(s.category || "")}</span></summary>${ruLine(s.ruLead)}<div class="rich">${s.bodyHtml || ""}</div></details>`).join("")}</div>`) : ""}
        ${lessonSources.length ? block("سجل المصادر المحققة للدرس", `<div class="stack">${lessonSources.map((s) => `<div class="mini-card"><b>${esc(s.book || "")}</b> — <span class="muted">${esc(s.author || "")} (${esc(s.edition || "")} · ص ${esc(s.printedPage || "")})</span><blockquote class="quote">${esc(s.ar || "")}</blockquote>${ruLine(s.ru)}</div>`).join("")}</div>`) : ""}
        ${l.examplesHtml ? block("أمثلة", `<div class="rich">${l.examplesHtml}</div>`) : ""}
        ${l.diagramHtml ? block("مخطط", `<div class="rich">${l.diagramHtml}</div>`) : ""}
        ${(l.summary || []).length ? block("الخلاصة", `<ul class="list">${l.summary.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`) : ""}
        ${(l.reviewQuestions || []).length ? block("أسئلة المراجعة", `<ol class="list">${l.reviewQuestions.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`) : ""}`;
      out.terms = (l.terminology || []).map((t) => ({ term: t.termAr, def: t.definitionAr, ru: `${t.termRu || ""} — ${t.definitionRu || ""}`, extra: t.example }));
      out.quiz = fromMunazara(l.quiz);
    }
    if (map) out.book = { id: "munazara", start: map.startPage, end: map.endPage, links: [] };
    return out;
  }

  if (course.id === "mantiq") {
    const q = (await getJSON("app/course_quiz_banks.json")).mantiq || [];
    out.quiz = fromLubab(q);
    out.book = { id: "mantiq", start: null, end: null, links: [{ label: "طبعة التهذيب المحقّقة", href: href("/library/tahdhib") }] };
    out.html = `<p class="note">شرح هذا المساق في الفيديو. نص «شرح التهذيب» كاملاً في تبويب النص، والطبعة المحقّقة (المتن والشرح والحاشية مع المخطوط) في <a href="${href("/library/tahdhib")}">المكتبة</a>.</p>`;
    return out;
  }

  if (course.id === "hidayah") {
    out.book = { id: "hidayah", start: null, end: null, links: [] };
    out.quiz = fromLubab((await getJSON("app/course_quiz_banks.json")).hidayah || []);
    out.html = `<p class="note">نص «الهداية» كاملاً في تبويب النص.</p>`;
    return out;
  }

  const bank = (await getJSON("app/course_quiz_banks.json"))[course.id];
  if (bank) out.quiz = fromLubab(bank);
  out.html = `<p class="note">لا يوجد شرح مكتوب لهذا المساق بعد؛ الدرس متاح بالفيديو والملاحظات وملف PDF.</p>`;
  return out;
}

export { bookPages };
