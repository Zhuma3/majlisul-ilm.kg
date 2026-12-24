import { esc, on, arDigits, normAr } from "../core/dom.js";
import { getJSON, labUrl, moduleUrl } from "../core/data.js";
import { href } from "../core/router.js";
import { getState, subscribe } from "../core/store.js";

const EMBEDS = {
  syllogism: { title: "مختبر القياس المنطقي (الأشكال الأربعة)", url: () => labUrl("syllogism/index.html") },
  deck: { title: "عرض الأشكال الأربعة للقياس", url: () => labUrl("syllogism/deck.html") },
  nahw: { title: "أكاديمية الآجرومية (١٢ وحدة)", url: () => moduleUrl("nahw-academy/index.html") },
  aqida: { title: "مُذَاكَرَة — علم الكلام والأمور العامة", url: () => "https://zhuma3.github.io/aqida/" },
};

export async function mountLabs({ view }) {
  const fm = await getJSON("labs/fiqh_majlis.json");
  view.innerHTML = `
    <h1>المختبر التفاعلي</h1>
    <h2>مجلس الفقه</h2>
    <section class="grid">${Object.values(fm).map((m) => `<a class="card course-card" href="${href("/labs/fiqh/" + m.id)}"><h3>${esc(m.title)}</h3><p class="muted">${esc(m.lessonsBadge || "")}</p></a>`).join("")}</section>
    <h2>مختبرات مستقلة</h2>
    <section class="grid">
      <a class="card course-card" href="${href("/labs/munazara")}"><h3>🎭 محاكي المناظرة وسجل المصادر</h3><p class="muted">٣ مسائل تطبيقية في آداب البحث والمناظرة + ٢٠ مصدراً محققاً</p></a>
      ${Object.entries(EMBEDS).map(([k, e]) => `<a class="card course-card" href="${href("/labs/embed/" + k)}"><h3>${esc(e.title)}</h3></a>`).join("")}
    </section>`;
}

export async function mountMunazaraLab({ view }) {
  const [scenarios, sources] = await Promise.all([
    getJSON("munazara/debate_simulator.json"),
    getJSON("munazara/sources.json"),
  ]);
  let sIdx = 0;
  let stepIdx = 0;
  let picked = null;
  let q = "";

  view.innerHTML = `
    <nav class="crumbs"><a href="#/labs">المختبر</a> › <span>محاكي المناظرة التفاعلي</span></nav>
    <h1>🎭 محاكي المناظرة وسجل المصادر</h1>
    <div class="chips" id="scChips">${scenarios.map((s, i) => `<button type="button" class="chip" data-sc="${i}">${esc(s.titleAr)}</button>`).join("")}</div>
    <section class="card" id="simBox"></section>
    <section class="card">
      <div class="row between"><h2>سجل المصادر المحققة (${arDigits(sources.length)})</h2><input id="srcSearch" type="search" placeholder="ابحث في المصادر…" aria-label="بحث في المصادر"></div>
      <div id="srcList" class="stack"></div>
    </section>`;

  const simBox = view.querySelector("#simBox");
  function paintSim() {
    view.querySelectorAll("[data-sc]").forEach((b) => b.classList.toggle("on", Number(b.dataset.sc) === sIdx));
    const sc = scenarios[sIdx];
    const steps = sc.steps || [];
    const st = steps[stepIdx];
    simBox.innerHTML = `
      <h2>${esc(sc.titleAr)}</h2>
      <p class="ru muted">${esc(sc.titleRu || "")}</p>
      <p class="txt">${esc(sc.descriptionAr || "")}</p>
      <p class="ru muted">${esc(sc.descriptionRu || "")}</p>
      <hr>
      ${st ? `
        <p class="badges"><span class="badge">المرحلة ${arDigits(stepIdx + 1)} / ${arDigits(steps.length)}</span><span class="badge">${esc(st.speaker || "")}</span></p>
        <blockquote class="quote">${esc(st.statementAr || "")}<p class="ru muted">${esc(st.statementRu || "")}</p></blockquote>
        <p class="q-text"><b>${esc(st.questionAr || "")}</b></p>
        <p class="ru muted">${esc(st.questionRu || "")}</p>
        <div class="opts">
          ${(st.options || []).map((o, i) => {
            const cls = picked === null ? "" : (o.correct ? "right" : (picked === i ? "wrong" : "wrong-dim"));
            return `<button type="button" class="opt ${cls}" ${picked !== null ? "disabled" : ""} data-opt="${i}">${esc(o.textAr || "")}<small>${esc(o.textRu || "")}</small></button>`;
          }).join("")}
        </div>
        ${picked !== null ? `
          <div class="exp">
            <b>${st.options[picked].correct ? "✔ اختيار صحيح" : "✘ اختيار غير دقيق"}</b> — ${esc(st.options[picked].feedbackAr || "")}
            <p class="ru muted">${esc(st.options[picked].feedbackRu || "")}</p>
          </div>` : ""}
        <div class="row">
          ${stepIdx > 0 ? `<button type="button" class="btn btn-xs btn-outline" data-step="-1">‹ الخطوة السابقة</button>` : ""}
          ${stepIdx + 1 < steps.length ? `<button type="button" class="btn btn-xs btn-gold" data-step="1">الخطوة التالية ›</button>` : ""}
          <button type="button" class="btn btn-xs btn-outline" data-reset="1">إعادة المسألة</button>
        </div>` : `<p class="muted">لا توجد خطوات.</p>`}`;
  }

  function paintSources() {
    const nq = normAr(q);
    const list = sources.filter((s) => !nq || normAr(s.lessonTitle + " " + s.ar + " " + s.ru + " " + s.book + " " + s.author).includes(nq));
    view.querySelector("#srcList").innerHTML = list.map((s) => `
      <details class="mini-card">
        <summary><b>الدرس ${arDigits(s.lessonId)}:</b> ${esc(s.lessonTitle || "")} — <span class="muted">${esc(s.book || "")} (ص ${esc(s.printedPage || "")})</span></summary>
        <blockquote class="quote">${esc(s.ar || "")}</blockquote>
        <p class="ru muted">${esc(s.ru || "")}</p>
        <p class="muted">${esc(s.author || "")} · ${esc(s.edition || "")}</p>
      </details>`).join("") || `<p class="muted">لا نتائج.</p>`;
  }

  on(view, "click", "[data-sc]", (e, t) => { sIdx = Number(t.dataset.sc); stepIdx = 0; picked = null; paintSim(); });
  on(view, "click", "[data-opt]", (e, t) => { picked = Number(t.dataset.opt); paintSim(); });
  on(view, "click", "[data-step]", (e, t) => { stepIdx = Math.min((scenarios[sIdx].steps || []).length - 1, Math.max(0, stepIdx + Number(t.dataset.step))); picked = null; paintSim(); });
  on(view, "click", "[data-reset]", () => { stepIdx = 0; picked = null; paintSim(); });
  view.querySelector("#srcSearch").addEventListener("input", (e) => { q = e.target.value.trim(); paintSources(); });

  paintSim();
  paintSources();
}

export function mountEmbed({ params, view }) {
  const e = EMBEDS[params.name];
  if (!e) {
    view.innerHTML = `<section class="card"><h2>غير موجود</h2><a class="btn" href="#/labs">عودة</a></section>`;
    return;
  }
  view.innerHTML = `<nav class="crumbs"><a href="#/labs">المختبر</a> › <span>${esc(e.title)}</span></nav>
    <div class="row"><a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(e.url())}">فتح في تبويب مستقل ↗</a></div>
    <iframe class="embed-frame" title="${esc(e.title)}" src="${esc(e.url())}"></iframe>`;
  const frame = view.querySelector("iframe");
  const syncTheme = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.documentElement) return;
      const dark = !!getState().darkMode;
      doc.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      if (doc.body) doc.body.classList.toggle("dark-mode", dark);
      const btn = doc.getElementById("themeToggleBtn");
      if (btn) {
        if (params.name === "nahw") btn.textContent = dark ? "☀ فاتح" : "🌙 داكن";
        else btn.textContent = dark ? "☀️" : "🌙";
      }
    } catch { /* cross-origin or unloading */ }
  };
  frame.addEventListener("load", syncTheme);
  return subscribe(syncTheme);
}

export async function mountFiqhLab({ params, view }) {
  const fm = await getJSON("labs/fiqh_majlis.json");
  const m = fm[params.id];
  if (!m) {
    view.innerHTML = `<section class="card"><h2>غير موجود</h2><a class="btn" href="#/labs">عودة</a></section>`;
    return;
  }
  const hukm = Object.entries(m.hukmTree || {});
  const steps = (m.ibadahSteps && m.ibadahSteps.correctOrder) || [];
  let order = steps.map((_, i) => i).reverse();

  view.innerHTML = `
    <nav class="crumbs"><a href="#/labs">المختبر</a> › <span>${esc(m.title)}</span></nav>
    <h1>${esc(m.title)}</h1><p class="muted">${esc(m.lessonsBadge || "")}</p>
    <section class="card"><h2>شجرة الأحكام التكليفية</h2>
      <div class="chips">${hukm.map(([k], i) => `<button type="button" class="chip ${i === 0 ? "on" : ""}" data-hukm="${i}">${esc(k)}</button>`).join("")}</div>
      <div id="hukmBody"></div></section>
    ${m.situation ? `<section class="card"><h2>موقف فقهي</h2><p class="txt">${esc(m.situation.prompt)}</p><p class="ru muted">${esc(m.situation.ruHint || "")}</p>
      <div class="opts" data-quiz="sit">${m.situation.options.map((o, i) => `<button type="button" class="opt" data-ok="${o.correct}" data-i="${i}">${esc(o.text)}</button>`).join("")}</div><div class="exp" id="sitExp" hidden>${esc(m.situation.explanation)}</div></section>` : ""}
    ${steps.length ? `<section class="card"><h2>${esc(m.ibadahSteps.title)}</h2><ol id="steps" class="list"></ol><div class="row"><button id="chkSteps" class="btn btn-xs" type="button">تحقق من الترتيب</button><span id="stepsMsg" class="muted"></span></div></section>` : ""}
    ${(m.conditionsMap || []).length ? `<section class="card"><h2>خريطة الشروط والأركان</h2><div class="stack">${m.conditionsMap.map((c) => `<div class="mini-card"><span class="badge">${esc(c.cat)}</span> <b>${esc(c.label)}</b><p class="txt">${esc(c.def)}</p><p class="note">${esc(c.ex)}</p></div>`).join("")}</div></section>` : ""}
    ${m.madhahib ? `<section class="card"><h2>مقارنة المذاهب: ${esc(m.madhahib.issue)}</h2><p class="muted">${esc(m.madhahib.note || "")}</p><table class="tbl"><thead><tr><th>المذهب</th><th>الحكم</th><th>المصدر</th></tr></thead><tbody>${m.madhahib.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.ruling)}</td><td>${esc(r.source)}</td></tr>`).join("")}</tbody></table></section>` : ""}
    ${m.gapChain ? `<section class="card"><h2>${esc(m.gapChain.title)}</h2><ol class="list">${m.gapChain.chain.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
      <div class="opts" data-quiz="gap">${m.gapChain.options.map((o, i) => `<button type="button" class="opt" data-ok="${o.correct}" data-i="${i}">${esc(o.text)}</button>`).join("")}</div><div class="exp" id="gapExp" hidden>${esc(m.gapChain.explanation)}</div></section>` : ""}
    ${(m.terms || []).length ? `<section class="card"><h2>المصطلحات</h2><div class="stack">${m.terms.map((t) => `<div class="mini-card"><b>${esc(t.ar)}</b> <span class="ru muted">${esc(t.ru)}</span><p class="txt">${esc(t.def)}</p><p class="note">${esc(t.ex)}</p></div>`).join("")}</div></section>` : ""}
    ${m.qaida ? `<section class="card"><h2>القاعدة الفقهية</h2><p class="matn">${esc(m.qaida.principle)}</p><p class="ru muted">${esc(m.qaida.ru)}</p><p class="txt">${esc(m.qaida.example)}</p><p class="note"><b>استثناء:</b> ${esc(m.qaida.exception)}</p></section>` : ""}
    ${m.caseStudy ? `<section class="card"><h2>دراسة حالة</h2><p class="txt"><b>الوقائع:</b> ${esc(m.caseStudy.facts)}</p><details><summary>الحكم والتعليل</summary><p class="txt"><b>القاعدة:</b> ${esc(m.caseStudy.rule)}</p><p class="txt"><b>الحكم:</b> ${esc(m.caseStudy.hukm)}</p><p class="txt"><b>التعليل:</b> ${esc(m.caseStudy.rationale)}</p></details></section>` : ""}`;

  const paintHukm = (i) => {
    const [k, v] = hukm[i];
    view.querySelector("#hukmBody").innerHTML = `<p class="txt"><b>${esc(k)}:</b> ${esc(v.rule)}</p><ul class="list">${(v.examples || []).map((e) => `<li>${esc(e)}</li>`).join("")}</ul>`;
  };
  if (hukm.length) paintHukm(0);
  on(view, "click", "[data-hukm]", (e, t) => {
    view.querySelectorAll("[data-hukm]").forEach((b) => b.classList.toggle("on", b === t));
    paintHukm(Number(t.dataset.hukm));
  });
  on(view, "click", "[data-quiz] .opt", (e, t) => {
    const box = t.closest("[data-quiz]");
    if (!box) return;
    box.querySelectorAll(".opt").forEach((b) => {
      b.disabled = true;
      b.classList.add(b.dataset.ok === "true" ? "right" : "wrong-dim");
    });
    if (t.dataset.ok !== "true") t.classList.add("wrong");
    view.querySelector(box.dataset.quiz === "sit" ? "#sitExp" : "#gapExp").hidden = false;
  });

  const stepsEl = view.querySelector("#steps");
  function paintSteps() {
    stepsEl.innerHTML = order.map((idx, pos) => `<li class="step"><span>${esc(steps[idx])}</span><span class="row"><button type="button" class="btn btn-xs btn-outline" data-mv="-1" data-pos="${pos}" aria-label="أعلى">▲</button><button type="button" class="btn btn-xs btn-outline" data-mv="1" data-pos="${pos}" aria-label="أسفل">▼</button></span></li>`).join("");
  }
  if (stepsEl) {
    paintSteps();
    on(view, "click", "[data-mv]", (e, t) => {
      const p = Number(t.dataset.pos);
      const q = p + Number(t.dataset.mv);
      if (q < 0 || q >= order.length) return;
      [order[p], order[q]] = [order[q], order[p]];
      paintSteps();
    });
    view.querySelector("#chkSteps").addEventListener("click", () => {
      const ok = order.every((v, i) => v === i);
      view.querySelector("#stepsMsg").textContent = ok ? "✔ الترتيب صحيح" : "✘ الترتيب غير صحيح، أعد المحاولة";
    });
  }
}
