/* Живой слой интерфейса: розетка прогресса и отклик на действия.
   Только читает состояние и оборачивает готовые функции, данные не меняет. */
(function () {
  "use strict";

  const PETALS = 16;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const animate = (el, frames, opts) =>
    el && el.animate && !calm.matches ? el.animate(frames, opts) : null;

  // ---- Розетка: 16 лепестков = весь курс ----
  let rosette = null;
  let shownShare = 0;

  function petalPath(r0, rMid, r1, half) {
    const at = (r, a) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
    return `M${at(r0, 0)}L${at(rMid, half)}L${at(r1, 0)}L${at(rMid, -half)}Z`;
  }

  function buildRosette(card) {
    const step = 360 / PETALS;
    const outer = petalPath(54, 78, 97, (Math.PI / PETALS) * 0.98);
    const inner = petalPath(38, 46, 54, Math.PI / PETALS);
    let lines = "";
    let fills = "";
    for (let i = 0; i < PETALS; i++) {
      // Заполнение идёт справа налево, против часовой стрелки
      const turn = `rotate(${-(i * step).toFixed(2)})`;
      fills += `<path class="r-fill" d="${outer}" transform="${turn}"/>`;
      lines += `<path class="r-line r-petal" pathLength="1" style="--i:${i}" d="${outer}" transform="${turn}"/>`;
      lines += `<path class="r-line" pathLength="1" style="--i:${i}" d="${inner}" transform="${turn}"/>`;
    }
    const box = document.createElement("div");
    box.className = "ilm-rosette";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML =
      `<svg viewBox="-100 -100 200 200">${fills}${lines}` +
      `<text class="r-done" y="4"></text><text class="r-total" y="21"></text></svg>`;
    card.appendChild(box);
    return box;
  }

  function readProgress() {
    if (typeof getActiveCourse !== "function" || typeof getActiveProgress !== "function") return null;
    const course = getActiveCourse();
    const done = (getActiveProgress() || {}).completedLessons || {};
    if (!course || !course.totalLessons) return null;
    return {
      done: Object.keys(done).filter((k) => done[k]).length,
      total: course.totalLessons
    };
  }

  function updateRosette() {
    if (!rosette) return;
    const p = readProgress();
    if (!p) return;
    const share = Math.min(1, p.done / p.total) * PETALS;
    const from = Math.floor(Math.min(share, shownShare));
    rosette.querySelectorAll(".r-fill").forEach((el, i) => {
      const part = Math.max(0, Math.min(1, share - i));
      el.style.transitionDelay = `${Math.max(0, i - from) * 70}ms`;
      // Начатый лепесток виден сразу, даже после первого урока
      el.style.opacity = part === 0 ? 0 : (0.3 + part * 0.62).toFixed(2);
    });
    rosette.querySelectorAll(".r-petal").forEach((el, i) =>
      el.classList.toggle("r-next", share < PETALS && i === Math.floor(share))
    );
    rosette.querySelector(".r-done").textContent = p.done;
    rosette.querySelector(".r-total").textContent = `من ${p.total}`;
    shownShare = share;
  }

  function initRosette() {
    const card = document.getElementById("ilmHeroContinueCard");
    const bar = document.getElementById("lessonsProgressBar");
    if (!card || !bar) return;
    rosette = buildRosette(card);
    if (!calm.matches) {
      rosette.classList.add("is-drawing");
      setTimeout(() => rosette.classList.remove("is-drawing"), 2200);
    }
    updateRosette();
    // Полоса и счётчик обновляются приложением: розетка идёт за ними
    const watch = new MutationObserver(updateRosette);
    watch.observe(bar, { attributes: true, attributeFilter: ["style"] });
    const counter = document.getElementById("focusLessonCounter");
    if (counter) watch.observe(counter, { childList: true });
  }

  // ---- Девиз: один раз за посещение ----
  function initSlogan() {
    const slogan = document.getElementById("siteSloganHero");
    if (!slogan || calm.matches) return;
    try {
      if (sessionStorage.getItem("ilmSloganSeen")) return;
      sessionStorage.setItem("ilmSloganSeen", "1");
    } catch (e) { /* хранилище закрыто: просто показать */ }
    slogan.classList.add("is-writing");
    slogan.addEventListener("animationend", () => slogan.classList.remove("is-writing"), { once: true });
  }

  // ---- Переход между слоями: вглубь — слева, назад — справа ----
  function wrapLayers() {
    const original = window.setAcademyLayer;
    if (typeof original !== "function") return;
    const order = ["catalog", "course", "lesson"];
    const current = () => order.findIndex((l) => document.body.classList.contains(`layer-${l}`));
    window.setAcademyLayer = function () {
      const before = current();
      const result = original.apply(this, arguments);
      const after = current();
      if (before !== after && before !== -1) {
        const target = document.getElementById(after === 0 ? "courseDropdownPanel" : "academyWorkspaceShell");
        const dx = after > before ? -36 : 36;
        animate(target, [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: "none" }], {
          duration: 380,
          easing: EASE
        });
        if (after === 0) updateRosette();
      }
      return result;
    };
  }

  // ---- Выбор науки: карточки раскладываются справа налево ----
  function wrapFaculty() {
    const original = window.selectFacultyFilter;
    if (typeof original !== "function") return;
    window.selectFacultyFilter = function () {
      const result = original.apply(this, arguments);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const cards = Array.from(document.querySelectorAll("#courseSwitcherBar .course-card-btn, #courseSwitcherBar .ilm-module-card-btn"))
          .filter((el) => el.offsetParent);
        cards.slice(0, 12).forEach((el, i) =>
          animate(el, [{ opacity: 0, transform: "translateX(28px) rotate(1.2deg)" }, { opacity: 1, transform: "none" }], {
            duration: 420,
            delay: i * 55,
            easing: EASE,
            fill: "backwards"
          })
        );
      }));
      return result;
    };
  }

  // ---- Урок завершён: 16 лепестков из кнопки ----
  function burst(button) {
    if (calm.matches) return;
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    for (let i = 0; i < PETALS; i++) {
      const deg = (360 / PETALS) * i;
      const petal = document.createElement("span");
      petal.className = "ilm-petal";
      petal.style.left = `${x}px`;
      petal.style.top = `${y}px`;
      document.body.appendChild(petal);
      const run = petal.animate(
        [
          { transform: `rotate(${deg}deg) translateY(-12px) scale(0.3)`, opacity: 0 },
          { transform: `rotate(${deg}deg) translateY(-58px) scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `rotate(${deg + 22}deg) translateY(-84px) scale(0.5)`, opacity: 0 }
        ],
        { duration: 1100, easing: "ease-out" }
      );
      run.onfinish = run.oncancel = () => petal.remove();
    }
  }

  function initLessonDone() {
    const button = document.getElementById("markCurrentDoneBtn");
    if (!button) return;
    const count = () => (readProgress() || { done: 0 }).done;
    let before = 0;
    button.addEventListener("click", () => { before = count(); }, true);
    button.addEventListener("click", () => setTimeout(() => {
      if (count() > before) burst(button);
    }, 0));
  }

  // ---- Тест: верный ответ «встаёт», неверный качает головой ----
  function initQuiz() {
    const panel = document.getElementById("utab-quiz");
    if (!panel) return;
    // В курсах три вида тестов: у каждого своя отметка верного и неверного ответа
    const marks = {
      right: ".quiz-opt-label.correct, .quiz-option-btn.correct-answer, .alfiyyah-quiz-btn[style*='#10b981']",
      wrong: ".quiz-opt-label.wrong, .quiz-option-btn.wrong-answer, .alfiyyah-quiz-btn[style*='#ef4444']"
    };
    const find = (kind) => {
      const sign = kind === "right" ? "✓" : "✕";
      const bySign = Array.from(panel.querySelectorAll(".quiz-option-btn"))
        .filter((el) => (el.querySelector(".opt-indicator") || {}).textContent === sign);
      return Array.from(new Set([...panel.querySelectorAll(marks[kind]), ...bySign]));
    };
    const key = (el) => el.textContent.replace(/\s+/g, " ").trim().slice(-60);
    panel.addEventListener("click", (event) => {
      if (!event.target.closest("button")) return;
      const seen = new Set(find("right").map(key));
      setTimeout(() => {
        const right = find("right").filter((el) => !seen.has(key(el)));
        if (!right.length) return;
        right.forEach((el, i) => animate(el, [{ transform: "scale(1)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }],
          { duration: 420, delay: i * 90, easing: EASE }));
        const lists = new Set(right.map((el) => el.parentElement));
        find("wrong").filter((el) => lists.has(el.parentElement)).forEach((el) =>
          animate(el, [0, 6, -5, 3, 0].map((v) => ({ transform: `translateX(${v}px)` })), { duration: 360 }));
      }, 0);
    }, true);
  }

  // ---- Тема: свет расходится кругом от кнопки ----
  function initTheme() {
    const button = document.getElementById("themeToggle");
    if (!button || typeof document.startViewTransition !== "function") return;
    let passing = false;
    button.addEventListener("click", (event) => {
      if (passing || calm.matches) return;
      event.stopImmediatePropagation();
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const root = document.documentElement;
      root.classList.add("ilm-theme-swap");
      const swap = document.startViewTransition(() => {
        passing = true;
        try { button.click(); } finally { passing = false; }
      });
      swap.ready.then(() => root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
      )).catch(() => {});
      swap.finished.finally(() => root.classList.remove("ilm-theme-swap"));
    }, true);
  }

  function init() {
    [initSlogan, initRosette, wrapLayers, wrapFaculty, initLessonDone, initQuiz, initTheme].forEach((step) => {
      try { step(); } catch (e) { console.warn("ilm_life:", e); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
