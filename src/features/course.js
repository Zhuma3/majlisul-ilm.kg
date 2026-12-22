import { esc, on, arDigits, toast, normAr } from "../core/dom.js";
import { getCourse, lessonCount } from "../core/catalog.js";
import { getState, progressOf, completedCount, update, recordActivity } from "../core/store.js";
import { getJSON } from "../core/data.js";
import { mountQuiz } from "../components/quiz.js";
import { href } from "../core/router.js";
import { loadYouTubeIframeApi } from "../core/youtube.js";

export async function mountCourse({ params, view }) {
  let playlistPlayer = null;
  let playlistStartTimer = null;
  let disposed = false;
  const course = getCourse(params.id);
  if (!course) {
    view.innerHTML = `<section class="card"><h2>المساق غير موجود</h2><a class="btn" href="#/">عودة</a></section>`;
    return;
  }
  const prog = progressOf(course.id, course);
  const n = lessonCount(course);
  const done = completedCount(course.id);
  const pct = n ? Math.round((done / n) * 100) : 0;
  const cur = prog.currentLesson || 1;
  const flashcards = (prog.flashcards && prog.flashcards.length) ? prog.flashcards : (course.defaultFlashcards || []);
  const revisions = course.revisions || [];
  const readiness = course.readiness || [];

  view.innerHTML = `
    <nav class="crumbs"><a href="#/">الدروس</a> › <span>${esc(course.title)}</span></nav>
    <section class="card course-head">
      <div class="course-ico big" aria-hidden="true">${esc(course.icon || "📘")}</div>
      <div>
        <h1>${esc(course.title)}</h1>
        <p class="muted">${esc(course.category || "")}${course.instructor ? " · " + esc(course.instructor) : ""}${course.level ? " · " + esc(course.level) : ""}</p>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <small>${arDigits(done)} من ${arDigits(n)} درساً (${arDigits(pct)}٪)</small>
        <div class="row">
          <a class="btn btn-gold" href="${href(`/lesson/${course.id}/${cur}`)}">▶ ${done ? "متابعة" : "ابدأ"} — الدرس ${arDigits(cur)}</a>
          ${course.playlistId ? `<a class="btn btn-outline" href="https://www.youtube.com/playlist?list=${encodeURIComponent(course.playlistId)}" target="_blank" rel="noopener noreferrer">قائمة التشغيل على يوتيوب ↗</a>` : ""}
        </div>
        ${course.playlistId ? `<div class="video-wrap" style="margin-top:14px"><div id="playlistHost"></div></div><p id="playlistFallback" class="muted" hidden>قد يطلب YouTube تسجيل الدخول أو تأكيد أنك لست روبوتاً. جرّب المشغّل أو افتح القائمة مباشرة. <a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/playlist?list=${encodeURIComponent(course.playlistId)}">افتح قائمة التشغيل على YouTube ↗</a></p>` : ""}
      </div>
    </section>
    <section class="card">
      <div class="row between"><h2>الدروس</h2><input id="lessonSearch" type="search" placeholder="ابحث في عناوين الدروس…" aria-label="بحث في الدروس"></div>
      <div id="lessonList" class="lesson-list"></div>
    </section>
    ${course.weeks && course.weeks.length ? `<section class="card"><h2>الخطة الأسبوعية</h2><div id="weeks"></div></section>` : ""}
    ${flashcards.length ? `<section class="card"><h2>🃏 بطاقات الحفظ والمراجعة</h2><div id="flashcardsBox" class="stack"></div></section>` : ""}
    ${revisions.length ? `<section class="card"><h2>🔁 محطات المراجعة الدورية</h2><div id="revisionsBox" class="stack"></div></section>` : ""}
    ${readiness.length ? `<section class="card"><h2>🎓 جاهزية التدريس والإقراء</h2><div id="readinessBox" class="stack"></div></section>` : ""}
    <section class="card" id="bankCard" hidden><h2>تدريب المساق</h2><div id="bank"></div></section>`;

  const listEl = view.querySelector("#lessonList");
  if (course.playlistId) {
    const host = view.querySelector("#playlistHost");
    const fallback = view.querySelector("#playlistFallback");
    (async () => {
      try {
        await loadYouTubeIframeApi();
        if (disposed || !host?.isConnected) return;
        const playerVars = { listType: "playlist", list: course.playlistId, rel: 0, playsinline: 1 };
        if (/^https?:$/.test(location.protocol) && location.origin && location.origin !== "null") {
          playerVars.origin = location.origin;
        }
        let playlistStarted = false;
        playlistStartTimer = setTimeout(() => {
          if (!playlistStarted && fallback) fallback.hidden = false;
        }, 15000);
        playlistPlayer = new window.YT.Player(host, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars,
          events: {
            onReady: (event) => {
              event.target.getIframe()?.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
            },
            onError: (event) => {
              console.warn("تعذّر تشغيل قائمة YouTube داخل الصفحة", event?.data);
              clearTimeout(playlistStartTimer);
              if (fallback) fallback.hidden = false;
              if (host) host.hidden = true;
            },
            onStateChange: (event) => {
              if (event.data === window.YT.PlayerState.PLAYING) {
                playlistStarted = true;
                clearTimeout(playlistStartTimer);
                if (fallback) fallback.hidden = true;
              }
            },
          },
        });
      } catch (e) {
        clearTimeout(playlistStartTimer);
        console.error("تعذّر تحميل مشغّل YouTube", e);
        if (fallback) fallback.hidden = false;
        if (host) host.hidden = true;
      }
    })();
  }
  function renderList(q = "") {
    const cp = getState().courseProgress[course.id] || prog;
    const nq = normAr(q);
    const items = course.videos.filter((v) => !nq || normAr(v.title).includes(nq) || String(v.lesson) === q);
    listEl.innerHTML = items
      .map((v) => {
        const isDone = cp.completedLessons && cp.completedLessons[v.lesson];
        return `<a class="lesson-item ${isDone ? "done" : ""} ${v.lesson === cur ? "current" : ""}" href="${href(`/lesson/${course.id}/${v.lesson}`)}">
          <span class="num">${arDigits(v.lesson)}</span>
          <span class="t">${esc(v.title)}</span>
          <span class="muted dur">${esc(v.duration || "")}</span>
          <span class="tick" aria-label="${isDone ? "مكتمل" : ""}">${isDone ? "✔" : ""}</span>
        </a>`;
      })
      .join("") || `<p class="muted">لا نتائج.</p>`;
  }
  renderList();
  view.querySelector("#lessonSearch").addEventListener("input", (e) => renderList(e.target.value.trim()));

  const weeksEl = view.querySelector("#weeks");
  if (weeksEl) {
    weeksEl.innerHTML = course.weeks
      .map(
        (w) => `<details class="week"><summary><b>الأسبوع ${arDigits(w.week)}</b> · ${esc(w.dates || "")} · ${esc(w.section || "")}${w.isMajor ? " ⭐" : ""}</summary>
        ${w.milestone ? `<p class="note">${esc(w.milestone)}</p>` : ""}
        <div class="week-days">${(w.days || []).map((d) => `<a class="chip" href="${href(`/lesson/${course.id}/${d.lesson}`)}">${esc(d.day || "")} — الدرس ${arDigits(d.lesson)}</a>`).join("")}</div></details>`
      )
      .join("");
  }

  function renderFlashcards() {
    const box = view.querySelector("#flashcardsBox");
    if (!box) return;
    const p = progressOf(course.id, course);
    const list = (p.flashcards && p.flashcards.length) ? p.flashcards : flashcards;
    box.innerHTML = list.map((f, i) => `
      <div class="mini-card">
        <div class="row between">
          <span class="badge">${esc(f.bab || "")}</span>
          <button type="button" class="btn btn-xs ${f.mastered ? "btn-ok" : "btn-outline"}" data-fc="${i}">${f.mastered ? "تم الإتقان ✔" : "قيد المراجعة"}</button>
        </div>
        ${f.verse ? `<p class="matn">${esc(f.verse)}</p>` : ""}
        <p class="txt">${esc(f.rule || "")}</p>
      </div>`).join("");
  }
  renderFlashcards();

  function renderChecklist(sel, items, mapKey, dataAttr) {
    const box = view.querySelector(sel);
    if (!box) return;
    const p = progressOf(course.id, course);
    const map = p[mapKey] || {};
    box.innerHTML = items.map((it) => `
      <label class="mini-card row" style="cursor:pointer;">
        <input type="checkbox" ${map[it.id] ? "checked" : ""} data-${dataAttr}="${esc(it.id)}">
        <span>${esc(it.label || it.text || "")}</span>
      </label>`).join("");
  }
  renderChecklist("#revisionsBox", revisions, "completedRevisions", "rev");
  renderChecklist("#readinessBox", readiness, "teachingReadiness", "ready");

  on(view, "click", "[data-fc]", (e, t) => {
    const idx = Number(t.dataset.fc);
    update(() => {
      const p = progressOf(course.id, course);
      if (!p.flashcards || !p.flashcards.length) p.flashcards = JSON.parse(JSON.stringify(flashcards));
      p.flashcards[idx].mastered = !p.flashcards[idx].mastered;
    }, { immediate: true });
    renderFlashcards();
    toast("تم تحديث حالة البطاقة");
  });

  on(view, "change", "[data-rev]", (e, t) => {
    update(() => {
      const p = progressOf(course.id, course);
      p.completedRevisions[t.dataset.rev] = t.checked;
    }, { immediate: true });
  });

  on(view, "change", "[data-ready]", (e, t) => {
    update(() => {
      const p = progressOf(course.id, course);
      p.teachingReadiness[t.dataset.ready] = t.checked;
    }, { immediate: true });
  });

  const banks = await getJSON("app/course_quiz_banks.json");
  const bank = banks[course.id];
  if (bank && bank.length) {
    view.querySelector("#bankCard").hidden = false;
    mountQuiz(view.querySelector("#bank"), bank.map((x) => ({ q: x.q, opts: x.opts, ans: x.ans, exp: x.exp })), {
      onDone: () => update(() => recordActivity({ quizzes: 1, minutes: 5 })),
    });
  }
  return () => {
    disposed = true;
    clearTimeout(playlistStartTimer);
    if (playlistPlayer && playlistPlayer.destroy) playlistPlayer.destroy();
  };
}
