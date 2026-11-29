import { esc, on, arDigits, toast, normAr } from "../core/dom.js";
import { allCourses, FACULTIES, lessonCount } from "../core/catalog.js";
import { getState, completedCount, update, progressOf } from "../core/store.js";
import { getJSON } from "../core/data.js";
import { href } from "../core/router.js";
import { parseYouTubeInput } from "../core/youtube.js";

function parseVideoLines(raw) {
  return String(raw || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line, i) => {
      const parts = line.split("|").map((x) => x.trim());
      const media = parts.map((part) => parseYouTubeInput(part)).find(Boolean) || parseYouTubeInput(line);
      const title = parts.length > 1 ? parts.slice(1).join(" | ") : `الدرس ${arDigits(i + 1)}`;
      if (!media) return { lesson: i + 1, videoId: "", title };
      return media.kind === "playlist"
        ? { lesson: i + 1, playlistId: media.id, title }
        : { lesson: i + 1, videoId: media.id, title };
    });
}

export async function mountHome({ view, query }) {
  const routines = await getJSON("app/routine_modes.json").catch(() => null);
  let fac = query.f || "all";
  let q = "";
  let rMode = "one";

  function buildShell() {
    const courses = allCourses();
    const st = getState();
    const total = courses.reduce((a, c) => a + lessonCount(c), 0);
    const done = courses.reduce((a, c) => a + completedCount(c.id), 0);
    const lw = st.lastWatched || {};
    const lc = courses.find((c) => c.id === lw.courseId);

    view.innerHTML = `
      <section class="hero">
        <h1>أكاديمية العلوم الشرعية والعقلية</h1>
        <p>الفقه الحنفي · النحو والصرف · المنطق · آداب البحث والمناظرة · أصول الفقه · السيرة</p>
        <div class="stats">
          <div><b>${arDigits(courses.length)}</b><span>مساقات</span></div>
          <div><b>${arDigits(total)}</b><span>درساً</span></div>
          <div><b>${arDigits(done)}</b><span>مكتمل</span></div>
        </div>
        ${lc ? `<a class="btn btn-gold" href="${href(`/lesson/${lc.id}/${lw.lesson || 1}`)}">▶ متابعة: ${esc(lc.title)} — الدرس ${arDigits(lw.lesson || 1)}</a>` : ""}
      </section>
      <section class="toolbar">
        <div class="chips" id="facChips">${FACULTIES.map((f) => `<button type="button" class="chip" data-fac="${f.id}">${f.icon} ${esc(f.label)}</button>`).join("")}</div>
        <input id="courseSearch" type="search" value="${esc(q)}" placeholder="ابحث عن مساق…" aria-label="بحث في المساقات">
      </section>
      <section id="courseGrid" class="grid"></section>
      ${routines ? `<details class="card" id="routineCard">
        <summary><b>⏱️ البرنامج اليومي المقترح (أوضاع الدراسة)</b></summary>
        <div class="chips" style="margin-top:12px;">
          <button type="button" class="chip" data-rmode="one">درس واحد يومياً</button>
          <button type="button" class="chip" data-rmode="two">درسان يومياً</button>
          <button type="button" class="chip" data-rmode="three">٣ دروس يومياً</button>
        </div>
        <div id="routineBody" class="stack"></div>
      </details>` : ""}
      <details class="card" id="customCourseCard">
        <summary><b>➕ إضافة مساق مخصص (من قائمة يوتيوب أو دروس خاصة)</b></summary>
        <form id="customCourseForm" class="stack" style="margin-top:12px;">
          <div class="row">
            <input name="title" type="text" required placeholder="عنوان المساق (مثلاً: شرح قطر الندى)" aria-label="عنوان المساق">
            <input name="instructor" type="text" placeholder="الشيخ / الأستاذ" aria-label="الأستاذ">
            <select name="faculty" aria-label="الكلية">
              ${FACULTIES.filter((f) => f.id !== "all").map((f) => `<option value="${f.id}">${f.icon} ${esc(f.label)}</option>`).join("")}
            </select>
          </div>
          <label class="muted">أضف سطراً لكل درس بصيغة <code>VideoID | عنوان الدرس</code> أو رابط يوتيوب:</label>
          <textarea name="videos" rows="4" placeholder="V1VsNpIFrhc | الدرس الأول: مقدمة الكتاب"></textarea>
          <div class="row"><button type="submit" class="btn btn-gold">حفظ المساق المخصص</button></div>
        </form>
      </details>`;

    view.querySelector("#courseSearch").addEventListener("input", (e) => {
      q = e.target.value.trim();
      renderGrid();
    });
    view.querySelector("#customCourseForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get("title") || "").trim();
      if (!title) return;
      const instructor = String(fd.get("instructor") || "").trim();
      const faculty = String(fd.get("faculty") || "fiqh");
      const videos = parseVideoLines(fd.get("videos"));
      const finalVideos = videos.length ? videos : [{ lesson: 1, videoId: "", title: "الدرس ١" }];
      const playlistId = finalVideos.find((video) => video.playlistId)?.playlistId || "";
      const id = "custom_" + Date.now();
      update((s) => {
        s.customCourses[id] = {
          id,
          icon: "📘",
          category: "مساق مخصص",
          faculty,
          title,
          instructor,
          totalLessons: finalVideos.length,
          videos: finalVideos,
          playlistId,
          defaultFlashcards: [],
        };
        progressOf(id, s.customCourses[id]);
      }, { immediate: true });
      toast("تمت إضافة المساق المخصص");
      buildShell();
    });
    renderGrid();
    renderRoutine();
  }

  function renderGrid() {
    const courses = allCourses();
    const grid = view.querySelector("#courseGrid");
    view.querySelectorAll("[data-fac]").forEach((b) => b.classList.toggle("on", b.dataset.fac === fac));
    const nq = normAr(q);
    const list = courses.filter((c) => (fac === "all" || c.faculty === fac) && (!nq || normAr(c.title + " " + c.category + " " + (c.instructor || "")).includes(nq)));
    grid.innerHTML = list.length
      ? list
          .map((c) => {
            const n = lessonCount(c);
            const d = completedCount(c.id);
            const pct = n ? Math.round((d / n) * 100) : 0;
            return `
        <article class="card course-card">
          <a class="course-link" href="${href("/course/" + c.id)}" style="display:block;text-decoration:none;color:inherit;">
            <div class="course-ico" aria-hidden="true">${esc(c.icon || "📘")}</div>
            <h3>${esc(c.title)}</h3>
            <p class="muted">${esc(c.category || "")}${c.instructor ? " · " + esc(c.instructor) : ""}</p>
            ${c.level ? `<span class="badge">${esc(c.level)}</span>` : ""}
            <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
            <small>${arDigits(d)} / ${arDigits(n)} درساً · ${arDigits(pct)}٪</small>
          </a>
          ${c.custom ? `<div class="row" style="margin-top:8px;"><button type="button" class="btn btn-xs btn-outline" data-del-course="${esc(c.id)}">حذف المساق</button></div>` : ""}
        </article>`;
          })
          .join("")
      : `<p class="muted">لا توجد مساقات مطابقة.</p>`;
  }

  function renderRoutine() {
    if (!routines) return;
    const body = view.querySelector("#routineBody");
    if (!body) return;
    view.querySelectorAll("[data-rmode]").forEach((b) => b.classList.toggle("on", b.dataset.rmode === rMode));
    const items = routines[rMode] || [];
    body.innerHTML = items
      .map((r) => `<div class="mini-card"><b>${esc(r.title)}</b> <span class="badge">${arDigits(r.mins)} د</span><p class="txt">${esc(r.desc)}</p></div>`)
      .join("");
  }

  on(view, "click", "[data-fac]", (e, t) => { fac = t.dataset.fac; renderGrid(); });
  on(view, "click", "[data-rmode]", (e, t) => { rMode = t.dataset.rmode; renderRoutine(); });
  on(view, "click", "[data-del-course]", (e, t) => {
    const id = t.dataset.delCourse;
    if (!confirm("حذف هذا المساق المخصص؟")) return;
    update((s) => { delete s.customCourses[id]; delete s.courseProgress[id]; }, { immediate: true });
    toast("تم حذف المساق");
    buildShell();
  });

  buildShell();
}
