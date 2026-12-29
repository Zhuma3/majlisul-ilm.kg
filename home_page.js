/* Home page in Arabic and Russian. Sits in front of the course catalogue and uses the existing
   app functions (switchCourse, selectAndPlayLesson, setAcademyLayer) to open courses and lessons.
   Loaded early, right after the header, so the page appears before the large book files arrive. */
(function () {
  "use strict";

  const root = document.getElementById("homePage");
  if (!root) return;

  const LANG_KEY = "ilm_home_lang";
  const FIRST_COURSE = "alfiyyah";
  const LEVELS = { ar: ["مبتدئ", "متوسط", "متقدم"], ru: ["Начальный", "Средний", "Продвинутый"] };

  const TEXT = {
    ar: {
      otherLang: "Русский", dark: "الوضع الليلي", light: "الوضع النهاري",
      nav: { courses: "المقررات", library: "المكتبة", practice: "التطبيق" },
      search: "ابحث في الدروس",
      h1: "درس واحد كل يوم",
      sub: "علوم الشريعة والعقل من كتبها المعتمدة: شاهد الدرس، واقرأ المتن وشرحه، ثم اختبر فهمك في صفحة واحدة.",
      start: "ابدأ الدرس الأول", resume: (n) => `تابع من الدرس ${n}`, browse: "تصفّح المقررات",
      caption: "ألفية ابن مالك بشرح ابن عقيل، الدرس 1 من 133",
      irab: "إعراب البيت", noteTitle: "الناظم", note: "محمد بن عبد الله بن مالك، المتوفى سنة 672 هـ",
      courses: "المقررات", intro: "اختر علمًا وابدأ من مستواك.",
      mine: "سلاسلي", done: (d, n) => `${d} من ${n}`,
      full: "الفهرس الكامل مع التصفية والترتيب",
      library: "المكتبة", practice: "التطبيق",
      ayahSrc: "سورة طه، الآية 114", academy: "أكاديمية العلوم الشرعية والعقلية",
      local: "تُحفظ ملاحظاتك وتقدّمك في هذا المتصفح", back: "العودة إلى الصفحة الرئيسية",
      dock: ["الرئيسية", "المقررات", "بحث", "متابعة"]
    },
    ru: {
      otherLang: "العربية", dark: "Тёмная тема", light: "Светлая тема",
      nav: { courses: "Курсы", library: "Библиотека", practice: "Практика" },
      search: "Поиск по урокам",
      h1: "Один урок каждый день",
      sub: "Исламские науки по классическим книгам. Смотрите урок, читайте текст с комментарием и проверяйте себя на одной странице.",
      start: "Начать первый урок", resume: (n) => `Продолжить с урока ${n}`, browse: "Посмотреть курсы",
      caption: "«Альфия» Ибн Малика с комментарием Ибн Акиля, урок 1 из 133",
      irab: "Разбор строки", noteTitle: "Перевод",
      note: "Говорит Мухаммад, он же Ибн Малик: хвалю Господа моего Аллаха, лучшего из владык",
      courses: "Курсы", intro: "Выберите науку и начните со своего уровня. Сами уроки идут на арабском или кыргызском.",
      mine: "Мои серии", done: (d, n) => `${d} из ${n}`,
      full: "Полный каталог с фильтрами и сортировкой",
      library: "Библиотека", practice: "Практика",
      ayahSrc: "Сура «Та Ха», аят 114. «И говори: Господи, приумножь мои знания»",
      academy: "Академия шариатских и рациональных наук",
      local: "Заметки и прогресс хранятся в этом браузере", back: "Вернуться на главную",
      dock: ["Главная", "Курсы", "Поиск", "Продолжить"]
    }
  };

  // Course ids match BUILTIN_COURSES in app.js; lesson counts are read from there once it loads.
  const SCIENCES = [
    { ar: "الفقه الحنفي", ru: "Ханафитский фикх", items: [
      { id: "fiqh", n: 271, level: 1, ar: ["اللباب في شرح الكتاب", "الشيخ عبد السلام شنار"], ru: ["«Аль-Любаб», комментарий к «Мухтасару» аль-Кудури", "Шейх Абд ас-Салям Шаннар"] },
      { id: "hidayah", n: 79, level: 2, ar: ["الهداية شرح بداية المبتدي", "الشيخ حازم الكيلاني"], ru: ["«Аль-Хидая» аль-Маргинани", "Шейх Хазим аль-Кайлани"] }
    ] },
    { ar: "أصول الفقه", ru: "Основы фикха", items: [
      { id: "usul", n: 112, level: 2, ar: ["نور الأنوار شرح المنار", "شرح متن المنار للنسفي"], ru: ["«Нур аль-анвар», комментарий к «аль-Манар»", "По тексту ан-Насафи"] },
      { id: "qafw_al_athar", n: 48, level: 1, ar: ["شرح قفو الأثر", "الشيخ حازم الكيلاني"], ru: ["Комментарий к «Кафв аль-асар»", "Шейх Хазим аль-Кайлани"] }
    ] },
    { ar: "علم المنطق", ru: "Логика", items: [
      { id: "mantiq_beginners", n: 8, level: 0, ar: ["دروس المنطق للمبتدئين", "الشيخ عبد الحميد التركماني"], ru: ["Логика для начинающих", "Шейх Абд аль-Хамид ат-Туркмани"] },
      { id: "mantiq_kyrgyz", n: 46, level: 0, ar: ["Мантык илими (إيساغوجي)", "Устаз Кубанычбек Токтомамбетов"], ru: ["«Исагуджи» на кыргызском, Мантык илими", "Устаз Кубанычбек Токтомамбетов"] },
      { id: "mantiq", n: 48, level: 1, ar: ["شرح التهذيب في المنطق", "الشيخ عبد الحميد التركماني"], ru: ["Комментарий к «ат-Тахзиб»", "Шейх Абд аль-Хамид ат-Туркмани"] }
    ] },
    { ar: "آداب البحث والمناظرة", ru: "Искусство диспута", items: [
      { id: "munazara", n: 10, level: 1, ar: ["فن آداب البحث والمناظرة", "كتاب الشيخ محمد محيي الدين عبد الحميد"], ru: ["Правила исследования и диспута", "По книге шейха Мухаммада Мухйиддина Абд аль-Хамида"] }
    ] },
    { ar: "النحو والصرف", ru: "Арабская грамматика", items: [
      { id: "alfiyyah", n: 133, level: 1, ar: ["ألفية ابن مالك بشرح ابن عقيل", "الأستاذ أحمد شوقي"], ru: ["«Альфия» Ибн Малика с комментарием Ибн Акиля", "Устаз Ахмад Шауки"] }
    ] },
    { ar: "السيرة والشمائل", ru: "Сира и шамаиль", items: [
      { id: "seerah", n: 90, level: 0, ar: ["الشمائل المحمدية ﷺ", "Шейх Чубак ажы"], ru: ["«Шамаиль Мухаммадийя» ﷺ", "Шейх Чубак ажы"] }
    ] }
  ];

  const TOOLS = {
    library: [
      { act: "majallah", ar: ["مجلة الأحكام العدلية", "1851 مادة مرتبطة بدروس اللباب"], ru: ["Маджалла аль-ахкям аль-адлийя", "1851 статья, связанная с уроками «аль-Любаб»"] },
      { act: "qawaid", ar: ["شرح القواعد الفقهية", "99 قاعدة بشرح الشيخ أحمد الزرقا"], ru: ["Правила фикха", "99 правил с комментарием шейха Ахмада аз-Зарка"] },
      { act: "reference", ar: ["البحث في القرآن والحديث", "الآيات والأحاديث مع مصادرها"], ru: ["Поиск по Корану и хадисам", "Аяты и хадисы со ссылкой на источник"] },
      { act: "books", ar: ["المكتبة العلمية", "19 كتابًا في نسخ محققة"], ru: ["Научная библиотека", "19 книг в выверенных изданиях"] }
    ],
    practice: [
      { act: "ajurumiyah", ar: ["أكاديمية الآجرومية", "أسس النحو في وحدات تفاعلية"], ru: ["Академия «Аджуррумийи»", "Основы грамматики в интерактивных модулях"] },
      { act: "syllogism", ar: ["مختبر القياس", "الأشكال الأربعة مع شرائح بالروسية والإنجليزية"], ru: ["Лаборатория силлогизма", "Четыре фигуры со слайдами на русском и английском"] },
      { act: "majlis", ar: ["المجلس الفقهي", "شجرة الأحكام ومقارنة المذاهب وتحليل النوازل"], ru: ["Маджлис по фикху", "Дерево решений, сравнение мазхабов, разбор случаев"] },
      { act: "aqida", ar: ["علم الكلام", "منصة «مذاكرة» في العقيدة والمقولات"], ru: ["Калям", "Платформа «Музакара» по вероучению и категориям"] }
    ]
  };

  const body = document.body;
  const searchWrap = document.getElementById("globalSearchWrap");
  const searchInput = document.getElementById("globalSearchInput");
  const searchHome = searchWrap ? { parent: searchWrap.parentNode, next: searchWrap.nextSibling, text: searchInput.placeholder } : null;
  const waiting = [];
  let lang = readLang();
  let shown = null;

  function readLang() {
    const asked = new URLSearchParams(location.search).get("lang");
    if (asked === "ru" || asked === "ar") return asked;
    try { return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "ar"; } catch (e) { return "ar"; }
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // The app is ready once unified_lesson_tabs.js has put a layer-* class on the body.
  function appReady() { return /\blayer-(catalog|course|lesson)\b/.test(body.className); }
  function whenReady(fn) { if (appReady()) fn(); else waiting.push(fn); }

  function progressOf(id) {
    if (!appReady()) return null;
    const p = state.courseProgress && state.courseProgress[id];
    if (!p) return null;
    const marks = p.completedLessons || {};
    return { current: Number(p.currentLesson) || 1, done: Object.keys(marks).filter((k) => marks[k]).length };
  }

  function resumePoint() {
    if (!appReady()) return null;
    const p = progressOf(state.activeCourseId);
    return p && (p.current > 1 || p.done > 0) ? { id: state.activeCourseId, lesson: p.current } : null;
  }

  function lessonWord(n) {
    if (lang === "ar") return n % 100 >= 3 && n % 100 <= 10 ? "دروس" : "درسًا";
    if (n % 10 === 1 && n % 100 !== 11) return "урок";
    return [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "урока" : "уроков";
  }

  function courseRow(id, title, by, level, n) {
    const p = progressOf(id);
    const count = p && p.done > 0 ? TEXT[lang].done(p.done, n) : `${n} ${lessonWord(n)}`;
    return `<li><button type="button" class="hp-course" data-act="course" data-id="${esc(id)}">
      <span class="hp-course-main"><span class="hp-course-title">${esc(title)}</span><span class="hp-course-by">${esc(by)}</span></span>
      <span class="hp-course-level">${esc(level)}</span><span class="hp-course-count">${esc(count)}</span></button></li>`;
  }

  function coursesHtml() {
    const map = appReady() ? getAllCoursesMap() : {};
    const groups = SCIENCES.map((s) => ({
      name: s[lang],
      rows: s.items.map((c) => courseRow(c.id, c[lang][0], c[lang][1], LEVELS[lang][c.level], (map[c.id] && map[c.id].totalLessons) || c.n))
    }));
    const known = new Set(SCIENCES.flatMap((s) => s.items.map((c) => c.id)));
    const own = Object.values(map).filter((c) => !known.has(c.id));
    if (own.length) groups.push({ name: TEXT[lang].mine, rows: own.map((c) => courseRow(c.id, c.title, c.instructor, "", c.totalLessons)) });
    return groups.map((g) => `<section class="hp-science"><h3>${esc(g.name)}</h3><ul>${g.rows.join("")}</ul></section>`).join("");
  }

  function toolsHtml(key) {
    const items = TOOLS[key].map((x) => `<li><button type="button" class="hp-item" data-act="${x.act}">
      <span class="hp-item-title">${esc(x[lang][0])}</span><span class="hp-item-text">${esc(x[lang][1])}</span></button></li>`).join("");
    return `<section id="hp-${key}"><h2>${esc(TEXT[lang][key])}</h2><ul>${items}</ul></section>`;
  }

  function render() {
    const t = TEXT[lang];
    const at = resumePoint();
    const hadFocus = searchInput && document.activeElement === searchInput;
    if (searchWrap && root.contains(searchWrap)) searchWrap.remove();

    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.innerHTML = `
      <div class="hp-wrap hp-head">
        <div class="hp-brand"><span class="hp-mark" lang="ar">عِلْم</span><span class="hp-domain" dir="ltr">majlisul-ilm.kg</span></div>
        <nav class="hp-nav">
          ${Object.keys(t.nav).map((k) => `<button type="button" data-act="goto" data-id="hp-${k}">${esc(t.nav[k])}</button>`).join("")}
          <button type="button" data-act="theme">${esc(body.classList.contains("dark") ? t.light : t.dark)}</button>
          <button type="button" class="hp-lang" data-act="lang" lang="${lang === "ar" ? "ru" : "ar"}">${esc(t.otherLang)}</button>
        </nav>
        <div class="hp-search"></div>
      </div>
      <div class="hp-band"><div class="hp-wrap hp-hero">
        <div class="hp-lead">
          <h1>${esc(t.h1)}</h1>
          <p class="hp-sub">${esc(t.sub)}</p>
          <div class="hp-actions">
            <button type="button" class="hp-btn hp-btn-main" data-act="resume">${esc(at ? t.resume(at.lesson) : t.start)}</button>
            <button type="button" class="hp-btn hp-btn-quiet" data-act="goto" data-id="hp-courses">${esc(t.browse)}</button>
          </div>
        </div>
        <figure class="hp-page">
          <div class="hp-frame"><div class="hp-frame-in">
            <div class="hp-matn" dir="rtl" lang="ar"><div>قَالَ مُحَمَّدٌ هُوَ ابْنُ مَالِكِ</div><div>أَحْمَدُ رَبِّي اللَّهَ خَيْرَ مَالِكِ</div></div>
            <div class="hp-notes">
              <div><p class="hp-note-title">${esc(t.irab)}</p><p class="hp-irab" dir="rtl" lang="ar">«قال» فعل ماض، «محمد» فاعل، «هو» مبتدأ، «ابن» خبره، «مالك» مضاف إليه</p></div>
              <div><p class="hp-note-title">${esc(t.noteTitle)}</p><p class="hp-note-text">${esc(t.note)}</p></div>
            </div>
          </div></div>
          <figcaption>${esc(t.caption)}</figcaption>
        </figure>
      </div></div>
      <section class="hp-wrap hp-courses" id="hp-courses">
        <h2>${esc(t.courses)}</h2><p class="hp-intro">${esc(t.intro)}</p>
        ${coursesHtml()}
        <button type="button" class="hp-btn hp-btn-quiet" data-act="catalog">${esc(t.full)}</button>
      </section>
      <div class="hp-wrap hp-tools">${toolsHtml("library")}${toolsHtml("practice")}</div>
      <div class="hp-foot"><div class="hp-wrap">
        <p class="hp-ayah" dir="rtl" lang="ar">وَقُل رَّبِّ زِدْنِي عِلْمًا</p>
        <p class="hp-ayah-src">${esc(t.ayahSrc)}</p>
        <div class="hp-foot-row"><span>${esc(t.academy)}</span><span>${esc(t.local)}</span></div>
      </div></div>`;

    if (searchWrap) {
      root.querySelector(".hp-search").appendChild(searchWrap);
      searchInput.placeholder = t.search;
      if (hadFocus) searchInput.focus();
    }
    document.querySelector("#homeBackBar button").textContent = t.back;
    setDock(t.dock);
  }

  function setDock(labels) {
    document.querySelectorAll(".ilm-mobile-dock-btn > span:last-child").forEach((el, i) => { el.textContent = labels[i]; });
  }

  // Show the home page only on the catalogue layer, unless the full catalogue or the kalam embed is open.
  function apply() {
    const inCourse = /\blayer-(course|lesson)\b/.test(body.className);
    // Check first: classList.remove() notifies the observer below even when the class is absent.
    if (inCourse && body.classList.contains("home-classic")) body.classList.remove("home-classic");
    const show = !inCourse && !body.classList.contains("home-classic") && !body.classList.contains("ilm-aqida-embed-open");
    if (show !== shown) {
      shown = show;
      body.classList.toggle("home-active", show);
      if (show) {
        render();
      } else if (searchWrap) {
        searchHome.parent.insertBefore(searchWrap, searchHome.next);
        searchInput.placeholder = searchHome.text;
        setDock(TEXT.ar.dock);
      }
    }
    if (appReady() && waiting.length) waiting.splice(0).forEach((fn) => fn());
  }

  function openCourse(id) {
    window.switchCourse(id, false);
    window.setAcademyLayer("course");
  }
  function openLesson(id, n) {
    if (state.activeCourseId !== id) window.switchCourse(id, false);
    window.selectAndPlayLesson(n, false);
  }
  function openCatalog(then) {
    body.classList.add("home-classic");
    apply();
    window.scrollTo(0, 0);
    if (then) then();
  }
  function press(id) { const el = document.getElementById(id); if (el) el.click(); }

  const ACTIONS = {
    course: (id) => openCourse(id),
    resume: () => { const at = resumePoint(); openLesson(at ? at.id : FIRST_COURSE, at ? at.lesson : 1); },
    catalog: () => openCatalog(),
    majallah: () => window.openMajallahModal(1),
    qawaid: () => window.openQawaidFullReader(),
    reference: () => openCatalog(() => window.openIlmReference("quran")),
    books: () => openCatalog(() => {
      const btn = document.getElementById("toggleIlmAcademicLibraryBtn");
      if (btn && btn.getAttribute("aria-expanded") !== "true") btn.click();
      const lib = document.getElementById("ilmAcademicLibrarySection");
      if (lib) lib.scrollIntoView({ block: "start" });
    }),
    ajurumiyah: () => press("openAjurumiyahBtn"),
    syllogism: () => { location.href = "mantiq/index.html"; },
    majlis: () => {
      const p = progressOf("fiqh");
      openLesson("fiqh", p ? p.current : 1);
      window.switchUnifiedLessonTab("fiqh-majlis");
    },
    aqida: () => press("openAqidaBtn"),
    theme: () => { press("themeToggle"); render(); }
  };

  root.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "goto") {
      goTo(btn.dataset.id);
    } else if (act === "lang") {
      lang = lang === "ar" ? "ru" : "ar";
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      render();
      root.querySelector(".hp-lang").focus();
    } else {
      whenReady(() => ACTIONS[act](btn.dataset.id));
    }
  });

  function goTo(id) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }

  document.querySelector("#homeBackBar button").addEventListener("click", () => {
    body.classList.remove("home-classic");
    apply();
    window.scrollTo(0, 0);
  });

  // The phone dock targets parts of the old header; point it at the home page while that is open.
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".ilm-mobile-dock-btn");
    if (!btn || !shown) return;
    const target = btn.dataset.mobileTarget;
    if (target === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (target === "catalog") goTo("hp-courses");
    else if (target === "learning") whenReady(ACTIONS.resume);
  });

  apply();
  new MutationObserver(apply).observe(body, { attributes: true, attributeFilter: ["class"] });
  // Second pass once saved progress, custom series and the dock are available.
  document.addEventListener("DOMContentLoaded", () => whenReady(() => { if (shown) render(); }));
})();
