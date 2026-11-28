import { esc, on, arDigits } from "../core/dom.js";
import { getJSON, mediaUrl } from "../core/data.js";
import { href, replaceQuery } from "../core/router.js";

export async function mountUmrah({ query, view }) {
  const [slides, hajj] = await Promise.all([getJSON("umrah/canva_slides.json"), getJSON("umrah/hajj_lessons_roadmap.json")]);
  let cur = Math.min(slides.length, Math.max(1, Number(query.n) || 1));
  const groups = [...new Map(slides.map((s) => [s.group, s.groupLabel])).entries()];

  view.innerHTML = `
    <h1>الحج والعمرة — الشرح المصوّر</h1>
    <p class="muted">${arDigits(slides.length)} شريحة بالعربية والقيرغيزية مع الملاحظات الفقهية الحنفية.</p>
    <div class="chips">${groups.map(([g, l]) => `<button type="button" class="chip" data-g="${esc(g)}">${esc(l)}</button>`).join("")}</div>
    <section class="card" id="slide"></section>
    <section class="card"><h2>دروس «اللباب» في كتاب الحج</h2><div class="lesson-list">${hajj.map((h) => `<a class="lesson-item" href="${href(`/lesson/fiqh/${h.lesson}`, { tab: "explain" })}"><span class="num">${arDigits(h.lesson)}</span><span class="t">${esc(h.title)}<br><small class="muted">${esc(h.summary)}</small></span></a>`).join("")}</div></section>`;

  function paint() {
    const s = slides[cur - 1];
    replaceQuery({ n: cur });
    view.querySelectorAll("[data-g]").forEach((b) => b.classList.toggle("on", b.dataset.g === s.group));
    view.querySelector("#slide").innerHTML = `
      <div class="reader-bar"><button class="btn btn-xs" data-nav="-1" type="button">‹ السابقة</button><span>شريحة ${arDigits(s.num)} / ${arDigits(slides.length)}</span><button class="btn btn-xs" data-nav="1" type="button">التالية ›</button></div>
      <div class="slide-grid">
        <img class="slide-img" alt="شريحة ${esc(s.num)}: ${esc(s.titleAr)}" src="${esc(mediaUrl(`umrah_slides/slide_${String(s.num).padStart(2, "0")}.webp`))}">
        <div><h2>${esc(s.titleAr)}</h2><p class="muted ru">${esc(s.titleKy)}</p>
          <p class="matn">${esc(s.arabicDua)}</p><p class="ru">${esc(s.kyText)}</p>
          <div class="note"><b>تنبيه فقهي:</b> ${esc(s.fiqhNoteAr)}<p class="ru muted">${esc(s.fiqhNoteRu || "")}</p></div></div>
      </div>`;
  }
  on(view, "click", "[data-nav]", (e, t) => {
    cur = Math.min(slides.length, Math.max(1, cur + Number(t.dataset.nav)));
    paint();
  });
  on(view, "click", "[data-g]", (e, t) => {
    cur = slides.find((s) => s.group === t.dataset.g).num;
    paint();
  });
  paint();
}
