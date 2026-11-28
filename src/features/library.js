import { esc, on, arDigits, normAr } from "../core/dom.js";
import { getJSON, BOOKS, bookPages } from "../core/data.js";
import { href } from "../core/router.js";
import { mountBookReader } from "../components/book-reader.js";
import { mountQuiz, fromMantiq } from "../components/quiz.js";
import { mediaUrl } from "../core/data.js";

const SHELF = [
  { id: "lubab", title: BOOKS.lubab.title, sub: BOOKS.lubab.sub, icon: "⚖️" },
  { id: "hidayah", title: BOOKS.hidayah.title, sub: BOOKS.hidayah.sub, icon: "📗" },
  { id: "alfiyyah", title: "شرح ابن عقيل على ألفية ابن مالك", sub: "النحو والصرف — مع حاشية محيي الدين عبد الحميد", icon: "📖" },
  { id: "mantiq", title: BOOKS.mantiq.title, sub: BOOKS.mantiq.sub, icon: "🧠" },
  { id: "munazara", title: BOOKS.munazara.title, sub: BOOKS.munazara.sub, icon: "🗣️" },
];

export function mountLibrary({ view }) {
  view.innerHTML = `
    <h1>المكتبة</h1>
    <p class="muted">كتب المساقات مرقمنة بالكامل مع بحث نصّي داخل كل كتاب. النصوص كما وردت في المشروع الأصلي دون تعديل.</p>
    <section class="grid">
      ${SHELF.map((b) => `<a class="card course-card" href="${href("/library/" + b.id)}"><div class="course-ico">${b.icon}</div><h3>${esc(b.title)}</h3><p class="muted">${esc(b.sub)}</p></a>`).join("")}
      <a class="card course-card" href="${href("/library/tahdhib")}"><div class="course-ico">📜</div><h3>طبعة التهذيب المحقّقة</h3><p class="muted">المتن والشرح والحاشية مع صور المخطوط والمقابلة</p></a>
      <a class="card course-card" href="${href("/library/qawaid")}"><div class="course-ico">📐</div><h3>القواعد الفقهية (قواعد المجلة)</h3><p class="muted">ربط القواعد بدروس «اللباب»</p></a>
    </section>`;
}

export async function mountBook({ params, query, view }) {
  const id = params.book;
  const meta = SHELF.find((b) => b.id === id);
  if (!meta) {
    view.innerHTML = `<section class="card"><h2>الكتاب غير موجود</h2><a class="btn" href="#/library">عودة</a></section>`;
    return;
  }
  view.innerHTML = `<nav class="crumbs"><a href="#/library">المكتبة</a> › <span>${esc(meta.title)}</span></nav><section class="card"><div id="rd"><p class="muted">جارٍ التحميل…</p></div></section>`;
  const pages = await bookPages(id);
  const links = [];
  if (BOOKS[id] && BOOKS[id].shamela) links.push({ label: "الكتاب في الشاملة", href: BOOKS[id].shamela });
  return mountBookReader(view.querySelector("#rd"), {
    pages,
    title: meta.title,
    links,
    initial: query.page ? Number(query.page) : null,
    pageLabel: id === "alfiyyah" ? (p) => `PDF ص ${arDigits(p)}` : null,
  });
}

export async function mountTahdhib({ view }) {
  const [pages, rows, gloss, quiz] = await Promise.all([
    getJSON("mantiq/tahdhib_diplomatic_pages.json"),
    getJSON("mantiq/tahdhib_collation_rows.json"),
    getJSON("mantiq/tahdhib_glossary.json"),
    getJSON("mantiq/tahdhib_quiz.json"),
  ]);
  const order = (await getJSON("mantiq/tahdhib_muqaddimah_order.json")).map(String);
  const keys = order.filter((k) => pages[k]).concat(Object.keys(pages).filter((k) => !order.includes(k)));
  view.innerHTML = `
    <nav class="crumbs"><a href="#/library">المكتبة</a> › <span>طبعة التهذيب المحقّقة</span></nav>
    <div class="tabs"><button class="tab on" data-t="pages" type="button">الصفحات</button><button class="tab" data-t="collation" type="button">جدول المقابلة</button><button class="tab" data-t="glossary" type="button">المصطلحات</button><button class="tab" data-t="quiz" type="button">اختبار</button></div>
    <section class="card" id="body"></section>`;
  const body = view.querySelector("#body");
  let cur = keys[0];
  let cleanup = null;
  function show(t) {
    cleanup && cleanup();
    cleanup = null;
    view.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    if (t === "pages") {
      const p = pages[cur];
      body.innerHTML = `<div class="reader-bar"><select id="pg">${keys.map((k) => `<option value="${k}" ${k === cur ? "selected" : ""}>ص ${arDigits(pages[k].printPage)} (الشاملة ${arDigits(pages[k].wPage)})</option>`).join("")}</select><span class="muted">${esc(p.header || "")}</span></div>
        <div class="tahdhib">
          <figure><img loading="lazy" alt="صورة المخطوط للصفحة ${esc(p.printPage)}" src="${esc(mediaUrl(String(p.facsimileImg).replace(/^assets\//, "")))}"></figure>
          <div><h3>المتن</h3><p class="txt prewrap">${esc(p.matn)}</p><h3>الشرح</h3><p class="txt prewrap">${esc(p.sharh)}</p><h3>الحاشية</h3><p class="txt prewrap">${esc(p.hashiyah)}</p></div>
        </div>`;
      body.querySelector("#pg").addEventListener("change", (e) => {
        cur = e.target.value;
        show("pages");
      });
    } else if (t === "collation") {
      const cols = Object.keys(rows[0]);
      body.innerHTML = `<div class="scroll-x"><table class="tbl"><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${esc(r[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    } else if (t === "glossary") {
      body.innerHTML = `<div class="stack">${gloss.map((g) => `<div class="mini-card"><b>${esc(g.termAr)}</b> <span class="ru muted">${esc(g.termRu)}</span><p class="txt">${esc(g.defAr)}</p><p class="ru muted">${esc(g.defRu)}</p></div>`).join("")}</div>`;
    } else {
      body.innerHTML = "<div id=\"qz\"></div>";
      cleanup = mountQuiz(body.querySelector("#qz"), fromMantiq(quiz));
    }
  }
  on(view, "click", "[data-t]", (e, t) => show(t.dataset.t));
  show("pages");
  return () => cleanup && cleanup();
}

export async function mountQawaid({ view }) {
  const [matched, unmatched] = await Promise.all([getJSON("lubab/qawaid_matched.json"), getJSON("lubab/qawaid_unmatched.json")]);
  view.innerHTML = `
    <nav class="crumbs"><a href="#/library">المكتبة</a> › <span>القواعد الفقهية</span></nav>
    <h1>القواعد الفقهية (قواعد المجلة) والربط بدروس «اللباب»</h1>
    <h2>قواعد مرتبطة (${arDigits(matched.length)})</h2>
    <div class="stack">${matched
      .map((m) => `<div class="card"><h3>${esc(m.label)} — <span class="txt">${esc(m.ruleText)}</span></h3><p class="muted">${esc(m.section)} · مادة ${esc(m.madda)} · ص ${esc(m.page)}</p>
        ${(m.links || []).map((l) => `<div class="mini-card"><a href="${href(`/lesson/fiqh/${l.lesson}`)}"><b>الدرس ${arDigits(l.lesson)}</b>: ${esc(l.lessonTitle)}</a> <span class="badge">${esc(l.strength)}</span><p class="txt">${esc(l.reason)}</p><p class="note">${esc(l.example)}</p></div>`).join("")}</div>`)
      .join("")}</div>
    <h2>بقية القواعد (${arDigits(unmatched.length)})</h2>
    <input id="qs" type="search" placeholder="ابحث في القواعد…" aria-label="بحث في القواعد">
    <div id="ul" class="stack"></div>`;
  const ul = view.querySelector("#ul");
  const paint = (q = "") => {
    const nq = normAr(q);
    ul.innerHTML = unmatched
      .filter((u) => !nq || normAr(u.ruleText + " " + u.label).includes(nq))
      .map((u) => `<div class="mini-card"><b>${esc(u.label)}</b> — <span class="txt">${esc(u.ruleText)}</span><p class="muted">${esc(u.reason || "")}</p></div>`)
      .join("");
  };
  paint();
  view.querySelector("#qs").addEventListener("input", (e) => paint(e.target.value.trim()));
}
