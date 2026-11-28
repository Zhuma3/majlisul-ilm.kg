import { esc, on, arDigits, normAr } from "../core/dom.js";
import { getJSON } from "../core/data.js";
import { href } from "../core/router.js";

const TURATH = (p) => `https://app.turath.io/book/21692?page=${p}`;
const SHAMELA = (p) => `https://shamela.ws/book/21692/${p}`;

export async function mountMajallah({ query, view }) {
  const [idx, adaleh] = await Promise.all([getJSON("majallah/books_index.json"), getJSON("majallah/adaleh_outline.json")]);
  let tab = query.tab === "adaleh" ? "adaleh" : "index";
  const target = query.book || "";
  if (target && !idx.some((b) => b.id === target) && adaleh.some((a) => a.bookId === target)) tab = "adaleh";

  view.innerHTML = `
    <h1>مجلة الأحكام العدلية</h1>
    <p class="muted">القراءة تُفتح في تراث أو الشاملة في تبويب خارجي (لا يسمح موقع تراث بتضمينه داخل إطار)، والربط بدروس «اللباب» من هنا مباشرة. صفحات تراث والشاملة متطابقة ١:١ للكتاب ٢١٦٩٢.</p>
    <div class="tabs"><button class="tab" data-tab="index" type="button">فهرس الكتب (${arDigits(idx.length)})</button><button class="tab" data-tab="adaleh" type="button">فهرس مركز عدالة (${arDigits(adaleh.length)})</button></div>
    <section id="mjBody" class="stack"></section>`;
  const body = view.querySelector("#mjBody");

  function show(t) {
    tab = t;
    view.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
    if (t === "index") {
      body.innerHTML = idx
        .map(
          (b) => `<article class="card ${b.id === target ? "hl" : ""}" id="mj-${esc(b.id)}">
        <h3><span class="badge">${esc(b.num)}</span> ${esc(b.titleAr)}</h3>
        <p class="muted">${esc(b.articles)} · ${esc(b.volPage)}</p>
        <blockquote class="quote">${esc(b.excerptAr)}</blockquote>
        ${b.noteRu ? `<p class="ru muted">${esc(b.noteRu)}</p>` : ""}
        <div class="row">
          <a class="btn btn-xs btn-gold" target="_blank" rel="noopener noreferrer" href="${TURATH(b.turathPage)}">قراءة في تراث ↗</a>
          <a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${SHAMELA(b.turathPage)}">الشاملة ↗</a>
          ${b.lubabLesson ? `<a class="btn btn-xs btn-outline" href="${href(`/lesson/fiqh/${b.lubabLesson}`, { tab: "explain" })}">درس «اللباب» ${arDigits(b.lubabLesson)}</a>` : ""}
        </div></article>`
        )
        .join("");
    } else {
      body.innerHTML = `<div class="row"><input id="as" type="search" placeholder="ابحث في الأبواب والفصول…" aria-label="بحث"><a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="https://www.adaleh.info/sys/Magazine.aspx">المصدر: مركز عدالة ↗</a></div><div id="al" class="stack"></div>`;
      const al = body.querySelector("#al");
      const paint = (q = "") => {
        const nq = normAr(q);
        al.innerHTML = adaleh
          .filter((a) => !nq || normAr(a.headingAr + " " + (a.chapters || []).join(" ")).includes(nq))
          .map(
            (a) => `<article class="card ${a.bookId === target ? "hl" : ""}" id="mj-${esc(a.bookId)}">
          <h3>${esc(a.headingAr)}</h3>
          <p class="muted">${esc(a.articlesRange || "")}${a.lubabRangeLabel ? " · " + esc(a.lubabRangeLabel) : ""}</p>
          ${(a.chapters || []).length ? `<details><summary>الأبواب والفصول (${arDigits(a.chapters.length)})</summary><ul class="list">${a.chapters.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></details>` : ""}
          <div class="row">
            ${a.turathPage ? `<a class="btn btn-xs btn-gold" target="_blank" rel="noopener noreferrer" href="${TURATH(a.turathPage)}">قراءة في تراث ↗</a>` : ""}
            ${a.lubabLesson ? `<a class="btn btn-xs btn-outline" href="${href(`/lesson/fiqh/${a.lubabLesson}`, { tab: "explain" })}">درس «اللباب» ${arDigits(a.lubabLesson)}</a>` : ""}
          </div></article>`
          )
          .join("");
      };
      paint();
      body.querySelector("#as").addEventListener("input", (e) => paint(e.target.value.trim()));
    }
    const el = target && document.getElementById("mj-" + target);
    if (el) el.scrollIntoView({ block: "center" });
  }
  on(view, "click", "[data-tab]", (e, t) => show(t.dataset.tab));
  show(tab);
}
