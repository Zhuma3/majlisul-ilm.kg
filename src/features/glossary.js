import { esc, arDigits, normAr } from "../core/dom.js";
import { getJSON } from "../core/data.js";
import { allCourses } from "../core/catalog.js";

export async function mountGlossary({ view }) {
  const [app, tah] = await Promise.all([getJSON("app/glossary.json"), getJSON("mantiq/tahdhib_glossary.json")]);
  const names = Object.fromEntries(allCourses().map((c) => [c.id, c.title]));
  const items = [
    ...app.map((g) => ({ course: g.courseId, cat: g.category, term: g.term, def: g.def, ru: g.ru })),
    ...tah.map((g) => ({ course: "mantiq", cat: "مصطلحات التهذيب", term: g.termAr, def: g.defAr, ru: `${g.termRu} — ${g.defRu}` })),
  ];
  const courseIds = [...new Set(items.map((i) => i.course))];
  let course = "all";
  let q = "";
  view.innerHTML = `
    <h1>معجم المصطلحات</h1>
    <section class="toolbar">
      <select id="gc" aria-label="المساق"><option value="all">كل المساقات</option>${courseIds.map((c) => `<option value="${esc(c)}">${esc(names[c] || c)}</option>`).join("")}</select>
      <input id="gq" type="search" placeholder="ابحث عن مصطلح…" aria-label="بحث">
      <span class="muted" id="gn"></span>
    </section>
    <section id="gl" class="stack"></section>`;
  const gl = view.querySelector("#gl");
  function paint() {
    const nq = normAr(q);
    const list = items.filter((i) => (course === "all" || i.course === course) && (!nq || normAr(i.term + " " + i.def + " " + (i.ru || "")).includes(nq)));
    view.querySelector("#gn").textContent = `${arDigits(list.length)} مصطلحاً`;
    gl.innerHTML = list.map((i) => `<div class="mini-card"><b>${esc(i.term)}</b> <span class="badge">${esc(i.cat || "")}</span><p class="txt">${esc(i.def)}</p><p class="ru muted">${esc(i.ru || "")}</p></div>`).join("");
  }
  view.querySelector("#gc").addEventListener("change", (e) => { course = e.target.value; paint(); });
  view.querySelector("#gq").addEventListener("input", (e) => { q = e.target.value.trim(); paint(); });
  paint();
}
