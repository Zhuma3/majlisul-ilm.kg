import { esc, on, arDigits, fmtTime, debounce, toast } from "../core/dom.js";
import { getCourse, lessonCount, videoFor } from "../core/catalog.js";
import { getState, progressOf, update, recordActivity } from "../core/store.js";
import { getJSON, bookPages } from "../core/data.js";
import { href, go, replaceQuery } from "../core/router.js";
import { mountBookReader } from "../components/book-reader.js";
import { mountQuiz } from "../components/quiz.js";
import { savePdf, getPdf, deletePdf } from "../core/pdfs.js";
import { lessonContent } from "./lesson-content.js";
import { loadYouTubeIframeApi, parseYouTubeInput } from "../core/youtube.js";

const TABS = [
  ["video", "▶ الفيديو"],
  ["explain", "📚 الشرح"],
  ["text", "📖 النص"],
  ["terms", "🔤 المصطلحات"],
  ["quiz", "✅ الاختبار"],
  ["notes", "📝 ملاحظاتي"],
  ["pdf", "📄 PDF"],
];

export async function mountLesson({ params, query, view }) {
  const course = getCourse(params.course);
  const n = Number(params.n);
  const video = course && videoFor(course, n);
  if (!course || !video) {
    view.innerHTML = `<section class="card"><h2>الدرس غير موجود</h2><a class="btn" href="#/">عودة</a></section>`;
    return;
  }
  const total = lessonCount(course);
  const prog = progressOf(course.id, course);
  update((s) => {
    s.activeCourseId = course.id;
    s.lastWatched = { courseId: course.id, lesson: n, updatedAt: new Date().toISOString() };
    progressOf(course.id, course).currentLesson = n;
    if (!progressOf(course.id, course).startedAt) progressOf(course.id, course).startedAt = new Date().toISOString();
  });

  const content = await lessonContent(course, n);
  let tab = TABS.some(([k]) => k === query.tab) ? query.tab : "video";
  const cleanups = [];
  let player = null;
  let subtitleTimer = null;
  let playerStartTimer = null;

  const isDone = () => !!getState().courseProgress[course.id].completedLessons[n];
  const prev = n > 1 && videoFor(course, n - 1) ? n - 1 : null;
  const next = videoFor(course, n + 1) ? n + 1 : null;

  view.innerHTML = `
    <nav class="crumbs"><a href="#/">الدروس</a> › <a href="${href("/course/" + course.id)}">${esc(course.title)}</a> › <span>الدرس ${arDigits(n)}</span></nav>
    <section class="card lesson-head">
      <div>
        <h1>${esc(video.title)}</h1>
        <p class="muted">الدرس ${arDigits(n)} من ${arDigits(total)}${video.duration ? " · " + esc(video.duration) : ""}</p>
      </div>
      <div class="row">
        ${prev ? `<a class="btn btn-outline" href="${href(`/lesson/${course.id}/${prev}`)}">‹ السابق</a>` : ""}
        <button id="doneBtn" class="btn" type="button"></button>
        ${next ? `<a class="btn btn-gold" href="${href(`/lesson/${course.id}/${next}`)}">التالي ›</a>` : ""}
      </div>
    </section>
    <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" type="button" class="tab" data-tab="${k}">${l}</button>`).join("")}</div>
    <section id="tabBody" class="card"></section>`;

  const doneBtn = view.querySelector("#doneBtn");
  const paintDone = () => {
    doneBtn.textContent = isDone() ? "✔ مكتمل (إلغاء)" : "تحديد كمكتمل";
    doneBtn.classList.toggle("btn-ok", isDone());
  };
  paintDone();
  on(view, "click", "#doneBtn", () => {
    update((s) => {
      const p = progressOf(course.id, course);
      const was = !!p.completedLessons[n];
      p.completedLessons[n] = !was;
      if (!was) recordActivity({ lessons: 1, minutes: 30 });
    }, { immediate: true });
    paintDone();
    toast(isDone() ? "تم تسجيل إكمال الدرس" : "أُلغي إكمال الدرس");
  });

  const body = view.querySelector("#tabBody");

  function clearTab() {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch (e) { console.error(e); }
    }
    clearInterval(subtitleTimer);
    clearTimeout(playerStartTimer);
    if (player && player.destroy) {
      try { player.destroy(); } catch { /* ignore */ }
    }
    player = null;
  }

  async function showTab(t) {
    const map = { video: tabVideo, explain: tabExplain, text: tabText, terms: tabTerms, quiz: tabQuiz, notes: tabNotes, pdf: tabPdf };
    const fn = map[t];
    if (typeof fn !== "function") return;
    clearTab();
    tab = t;
    replaceQuery({ ...(t === "video" ? {} : { tab: t }) });
    view.querySelectorAll("[data-tab]").forEach((b) => {
      b.classList.toggle("on", b.dataset.tab === t);
      b.setAttribute("aria-selected", b.dataset.tab === t ? "true" : "false");
    });
    body.innerHTML = `<p class="muted">جارٍ التحميل…</p>`;
    await fn();
  }

  async function tabVideo() {
    const media = video.playlistId
      ? parseYouTubeInput(`https://www.youtube.com/playlist?list=${video.playlistId}`)
      : parseYouTubeInput(video.videoId || video.url || video.youtubeUrl);
    const watchUrl = media?.watchUrl || (video.playlistId
      ? `https://www.youtube.com/playlist?list=${encodeURIComponent(video.playlistId)}`
      : `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId || "")}`);
    let subs = null;
    if (media?.kind === "video") {
      try {
        subs = (await getJSON("subtitles.json"))[media.id];
      } catch (e) {
        console.error("تعذّر تحميل ترجمة الفيديو", e);
      }
    }
    body.innerHTML = `
      <div class="video-wrap"><div id="ytHost"></div></div>
      <p class="muted" id="ytFallback" hidden>قد يطلب YouTube تسجيل الدخول أو تأكيد أنك لست روبوتاً. جرّب المشغّل أو افتح الفيديو مباشرة.<br><a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(watchUrl)}">افتح على YouTube ↗</a></p>
      <div class="row"><label>السرعة <select id="speed">${[0.75, 1, 1.25, 1.5, 1.75, 2].map((s) => `<option value="${s}" ${s === (getState().playbackSpeed || 1) ? "selected" : ""}>${s}×</option>`).join("")}</select></label>
      <a class="btn btn-xs btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(watchUrl)}">يوتيوب ↗</a></div>
      <div class="ts-add"><input id="tsText" type="text" placeholder="ملاحظة عند هذه اللحظة من الفيديو…" aria-label="نص الملاحظة"><button id="tsBtn" class="btn btn-xs" type="button">⏱ إضافة</button></div>
      <div id="tsList"></div>
      ${subs ? `<h3>الترجمة التفاعلية (عربي / русский)</h3><div id="subs" class="subs">${subs.phrases.map((p, i) => `<button type="button" class="phrase" data-i="${i}" data-t="${p.start}"><small>${fmtTime(p.start)}</small><span class="ar">${esc(p.ar)}</span><span class="ru">${esc(p.ru || "")}</span></button>`).join("")}</div>` : `<p class="muted">لا توجد ترجمة تفاعلية لهذا الفيديو.</p>`}`;

    const paintTs = () => {
      const list = (getState().courseProgress[course.id].timestampNotes[n] || []).slice().sort((a, b) => a.sec - b.sec);
      body.querySelector("#tsList").innerHTML = list
        .map((x) => `<div class="ts-item"><button type="button" class="btn btn-xs btn-outline" data-seek="${x.sec}">▶ ${fmtTime(x.sec)}</button><span>${esc(x.text)}</span><button type="button" class="btn btn-xs btn-outline" data-del="${esc(x.id)}" aria-label="حذف">✕</button></div>`)
        .join("");
    };
    paintTs();

    const seek = (sec) => {
      if (player && player.seekTo) {
        player.seekTo(sec, true);
        player.playVideo && player.playVideo();
      }
    };
    const onClick = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const phrase = t.closest(".phrase");
      const sk = t.closest("[data-seek]");
      const del = t.closest("[data-del]");
      if (phrase) seek(Number(phrase.dataset.t));
      else if (sk) seek(Number(sk.dataset.seek));
      else if (del) {
        update((s) => {
          const p = progressOf(course.id, course);
          p.timestampNotes[n] = (p.timestampNotes[n] || []).filter((x) => x.id !== del.dataset.del);
        });
        paintTs();
      } else if (t.closest("#tsBtn")) {
        const txt = body.querySelector("#tsText").value.trim();
        if (!txt) return;
        const sec = player && player.getCurrentTime ? Math.floor(player.getCurrentTime()) : 0;
        update((s) => {
          const p = progressOf(course.id, course);
          (p.timestampNotes[n] = p.timestampNotes[n] || []).push({ id: "ts_" + Date.now(), sec, text: txt });
        });
        body.querySelector("#tsText").value = "";
        paintTs();
      }
    };
    body.addEventListener("click", onClick);
    cleanups.push(() => body.removeEventListener("click", onClick));

    body.querySelector("#speed").addEventListener("change", (e) => {
      const v = Number(e.target.value);
      update((s) => (s.playbackSpeed = v));
      player && player.setPlaybackRate && player.setPlaybackRate(v);
    });

    try {
      await loadYouTubeIframeApi();
      const host = body.querySelector("#ytHost");
      if (!host) return;
      const vars = { rel: 0, playsinline: 1 };
      if (/^https?:$/.test(location.protocol) && location.origin && location.origin !== "null") {
        vars.origin = location.origin;
      }
      if (!media) {
        body.querySelector("#ytFallback").hidden = false;
        host.hidden = true;
        return;
      }
      if (media.kind === "playlist") {
        vars.listType = "playlist";
        vars.list = media.id;
      }
      let playerStarted = false;
      playerStartTimer = setTimeout(() => {
        if (!playerStarted) {
          const fb = body.querySelector("#ytFallback");
          if (fb) fb.hidden = false;
        }
      }, 15000);
      player = new window.YT.Player(host, {
        ...(media.kind === "video" ? { videoId: media.id } : {}),
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: vars,
        events: {
          onReady: (ev) => {
            try { ev.target.getIframe()?.setAttribute("referrerpolicy", "strict-origin-when-cross-origin"); } catch { /* ignore */ }
            ev.target.setPlaybackRate(getState().playbackSpeed || 1);
          },
          onError: (ev) => {
            const fb = body.querySelector("#ytFallback");
            const code = ev?.data;
            console.warn("تعذّر تشغيل فيديو YouTube داخل الصفحة", code);
            clearTimeout(playerStartTimer);
            if (fb) fb.hidden = false;
            host.hidden = true;
          },
          onStateChange: (ev) => {
            if (ev.data === window.YT.PlayerState.PLAYING) {
              playerStarted = true;
              clearTimeout(playerStartTimer);
              const fb = body.querySelector("#ytFallback");
              if (fb) fb.hidden = true;
            }
          },
        },
      });
      if (subs) {
        subtitleTimer = setInterval(() => {
          if (!player || !player.getCurrentTime) return;
          const t = player.getCurrentTime();
          let idx = -1;
          for (let i = 0; i < subs.phrases.length; i++) {
            if (t >= subs.phrases[i].start && t < subs.phrases[i].end) { idx = i; break; }
          }
          body.querySelectorAll(".phrase.now").forEach((el) => el.classList.remove("now"));
          if (idx >= 0) body.querySelector(`.phrase[data-i="${idx}"]`)?.classList.add("now");
        }, 400);
      }
    } catch {
      clearTimeout(playerStartTimer);
      const host = body.querySelector("#ytHost");
      if (host) host.hidden = true;
      body.querySelector("#ytFallback").hidden = false;
    }
  }

  async function tabExplain() {
    body.innerHTML = content.html || `<p class="muted">لا يوجد شرح مكتوب لهذا الدرس بعد.</p>`;
  }

  async function tabText() {
    const b = content.book;
    if (!b) {
      body.innerHTML = `<p class="muted">لا يوجد كتاب مرتبط بهذا المساق.</p>`;
      return;
    }
    const pages = await bookPages(b.id);
    const titles = { lubab: "اللباب في شرح الكتاب", hidayah: "الهداية", mantiq: "شرح التهذيب", munazara: "آداب البحث والمناظرة", alfiyyah: "شرح ابن عقيل على الألفية" };
    if (b.start == null) body.innerHTML = `<p class="note">لا يوجد ربط صفحات محدد لهذا الدرس؛ يُعرض الكتاب كاملاً.</p><div id="rd"></div>`;
    else body.innerHTML = `<div id="rd"></div>`;
    cleanups.push(mountBookReader(body.querySelector("#rd"), {
      pages, start: b.start, end: b.end, title: titles[b.id], links: b.links || [],
      pageLabel: b.id === "alfiyyah" ? (p) => `PDF ص ${arDigits(p)}` : null,
    }));
  }

  async function tabTerms() {
    const lesson = content.terms || [];
    const gl = content.glossary || [];
    body.innerHTML = `
      ${lesson.length ? `<h3>مصطلحات الدرس</h3><div class="stack">${lesson.map((t) => `<div class="mini-card"><b>${esc(t.term)}</b><p class="txt">${esc(t.def)}</p>${t.ru ? `<p class="ru muted">${esc(t.ru)}</p>` : ""}${t.extra ? `<p class="note">${esc(t.extra)}</p>` : ""}</div>`).join("")}</div>` : ""}
      ${gl.length ? `<h3>معجم المساق</h3><div class="stack">${gl.map((t) => `<div class="mini-card"><b>${esc(t.term)}</b><p class="txt">${esc(t.def)}</p><p class="ru muted">${esc(t.ru || "")}</p></div>`).join("")}</div>` : ""}
      ${!lesson.length && !gl.length ? `<p class="muted">لا توجد مصطلحات لهذا الدرس بعد. <a href="#/glossary">المعجم العام</a></p>` : ""}`;
  }

  async function tabQuiz() {
    const saved = getState().courseProgress[course.id].quizScores[n];
    const host = document.createElement("div");
    body.innerHTML = "";
    body.appendChild(host);
    cleanups.push(mountQuiz(host, content.quiz, {
      saved,
      onDone: (r) => {
        update(() => {
          const p = progressOf(course.id, course);
          const first = !p.quizScores[n];
          p.quizScores[n] = r;
          if (first) recordActivity({ quizzes: 1, minutes: 5 });
        }, { immediate: true });
        toast(`النتيجة: ${r.score} من ${r.total}`);
      },
    }));
  }

  async function tabNotes() {
    body.innerHTML = `<label for="note"><b>ملاحظاتي على هذا الدرس</b></label>
      <textarea id="note" rows="10" placeholder="اكتب ملاحظاتك…"></textarea><p class="muted" id="saved">يُحفظ تلقائياً</p>`;
    const ta = body.querySelector("#note");
    ta.value = getState().courseProgress[course.id].lessonNotes[n] || "";
    const save = debounce(() => {
      update(() => (progressOf(course.id, course).lessonNotes[n] = ta.value));
      const savedEl = body.querySelector("#saved");
      if (savedEl) savedEl.textContent = "تم الحفظ ✔";
    }, 400);
    ta.addEventListener("input", save);
    cleanups.push(() => save.flush());
  }

  async function tabPdf() {
    let rec = null;
    try { rec = await getPdf(course.id, n); } catch (e) { console.error(e); }
    body.innerHTML = `
      <div class="row"><input id="pdfIn" type="file" accept="application/pdf" aria-label="رفع ملف PDF"><span class="muted">${rec ? `${esc(rec.fileName)} (${Math.round(rec.fileSize / 1024)} KB)` : "لا يوجد ملف محفوظ"}</span>
      ${rec ? `<button id="pdfDel" class="btn btn-xs btn-outline" type="button">حذف الملف</button>` : ""}</div>
      <div id="pdfView"></div>`;
    let url = null;
    if (rec) {
      url = URL.createObjectURL(new Blob([rec.data], { type: rec.mimeType || "application/pdf" }));
      body.querySelector("#pdfView").innerHTML = `<iframe class="pdf-frame" title="ملف PDF" src="${url}"></iframe>`;
      cleanups.push(() => URL.revokeObjectURL(url));
    }
    body.querySelector("#pdfIn").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      await savePdf(course.id, n, f);
      toast("تم حفظ الملف");
      showTab("pdf");
    });
    body.querySelector("#pdfDel")?.addEventListener("click", async () => {
      await deletePdf(course.id, n);
      showTab("pdf");
    });
  }

  on(view, "click", "[data-tab]", (e, t) => showTab(t.dataset.tab));
  await showTab(tab);
  return clearTab;
}
