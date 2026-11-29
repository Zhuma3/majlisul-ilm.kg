import { initState, getState, update } from "./core/store.js";
import { loadCatalog } from "./core/catalog.js";
import { route, start } from "./core/router.js";
import { mountHome } from "./features/home.js";
import { mountCourse } from "./features/course.js";
import { mountLesson } from "./features/lesson.js";
import { mountLibrary, mountBook, mountTahdhib, mountQawaid } from "./features/library.js";
import { mountMajallah } from "./features/majallah.js";
import { mountGlossary } from "./features/glossary.js";
import { mountLabs, mountEmbed, mountFiqhLab, mountMunazaraLab } from "./features/labs.js";
import { mountUmrah } from "./features/umrah.js";
import { mountBackup } from "./features/backup.js";

function applyTheme() {
  document.documentElement.dataset.theme = getState().darkMode ? "dark" : "light";
}

async function boot() {
  const view = document.getElementById("view");
  const topbar = document.querySelector(".topbar");
  const navToggle = document.getElementById("navToggle");
  const setNavOpen = (open) => {
    topbar.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  };
  navToggle.addEventListener("click", () => setNavOpen(!topbar.classList.contains("nav-open")));
  document.getElementById("mainNav").addEventListener("click", (e) => {
    if (e.target.closest("a")) setNavOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && topbar.classList.contains("nav-open")) {
      setNavOpen(false);
      navToggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (topbar.classList.contains("nav-open") && !topbar.contains(e.target)) setNavOpen(false);
  });

  try {
    initState();
    applyTheme();
    await loadCatalog();
  } catch (e) {
    console.error(e);
    view.innerHTML = `<section class="card"><h2>تعذّر تشغيل التطبيق</h2><p>${String(e.message || e)}</p><p class="muted">تأكد من تشغيله عبر خادم محلي (وليس file://).</p></section>`;
    return;
  }

  document.getElementById("themeToggle").addEventListener("click", () => {
    update((s) => (s.darkMode = !s.darkMode), { immediate: true });
    applyTheme();
  });

  document.addEventListener("route", (e) => {
    setNavOpen(false);
    const p = e.detail.path;
    document.querySelectorAll(".nav a[data-nav]").forEach((a) => {
      const n = a.dataset.nav;
      const on = n === "/" ? p === "/" || p.startsWith("/course") || p.startsWith("/lesson") : p.startsWith(n);
      a.classList.toggle("on", on);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  });

  route("/", mountHome);
  route("/course/:id", mountCourse);
  route("/lesson/:course/:n", mountLesson);
  route("/library", mountLibrary);
  route("/library/tahdhib", mountTahdhib);
  route("/library/qawaid", mountQawaid);
  route("/library/:book", mountBook);
  route("/majallah", mountMajallah);
  route("/glossary", mountGlossary);
  route("/labs", mountLabs);
  route("/labs/munazara", mountMunazaraLab);
  route("/labs/fiqh/:id", mountFiqhLab);
  route("/labs/embed/:name", mountEmbed);
  route("/umrah", mountUmrah);
  route("/backup", mountBackup);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js")
      .then((registration) => registration.update())
      .catch((e) => console.error("Не удалось обновить service worker", e));
  }

  await start(view, (v, path) => {
    v.innerHTML = `<section class="card"><h2>الصفحة غير موجودة</h2><p class="muted">${path.replace(/[<>&]/g, "")}</p><a class="btn" href="#/">الرئيسية</a></section>`;
  });
}

boot();
