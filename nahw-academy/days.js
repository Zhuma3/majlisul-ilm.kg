/* «30 шагов по нахву», «Манхадж» и «Фаваид» для академии Ажуррумии.
   Данные: data/days/base.json (арабский, общий) + ru.json / ky.json / ar.json (пояснения).
   В base.json правильный ответ каждого вопроса стоит ПЕРВЫМ; порядок на экране перемешивает shuffled(). */
(function () {
  "use strict";

  const TOTAL = 30;
  const PASS = 80;

  const UI = {
    ru: {
      nav: { path: "30 шагов", manhaj: "Манхадж: путь изучения нахва", matn: "Матн", tools: "Фаваид" },
      navAria: "Разделы академии",
      manhajSub: "Что учить после «Аджуррумии», как построить учебный день и когда идти дальше.",
      title: "30 шагов по нахву",
      sub: "Один шаг в день, 45–60 минут. Вы всегда видите, где находитесь.",
      start: "Начать шаг 1",
      cont: (n) => `Продолжить: шаг ${n}`,
      finished: "Открыть манхадж: что дальше",
      pass: (a) => `Пройдено: ${a} из ${TOTAL}`,
      streak: (n) => `Дней подряд: ${n}`,
      mapAria: "Карта 30 шагов",
      stage: (n) => `Этап ${n}`,
      range: (a, b) => `шаги ${a}–${b}`,
      day: (n) => `Шаг ${n}`,
      review: "повторение",
      stDone: "пройден", stNow: "вы здесь", stNext: "впереди",
      saved: "Путь сохраняется в этом браузере. Уроки открыты все, но идти лучше по порядку.",
      back: "← К карте",
      warm: "Разминка: вспомните прошлые шаги",
      fromDay: (n) => `шаг ${n}`,
      rule: "Урок", check: "Проверьте себя",
      ex: "Примеры", showIrab: "Показать иъраб", tryFirst: "Сначала разберите сами.",
      toolsSub: "Полезные советы, таблицы и словарь (فوائد).",
      hack: "Фаида", err: "Частая ошибка",
      quiz: "Вопросы", right: "Верно.", wrong: "Неверно. Правильный ответ:",
      score: (a, b) => `Результат: ${a} из ${b}`,
      good: "Этап усвоен, можно идти дальше.",
      weak: `Меньше ${PASS}%. Вернитесь к урокам, где были ошибки, и пройдите повторение ещё раз.`,
      again: "Пройти ещё раз",
      task: "Задание", goal: "Цель",
      matn: (n) => `Матн к этой теме: урок ${n} →`,
      done: "Отметить шаг пройденным", undo: "Снять отметку",
      doneMsg: "Шаг пройден.",
      prev: "← Предыдущий", next: "Следующий шаг →",
      loadErr: "Не удалось загрузить уроки. Проверьте интернет и обновите страницу.",
      quran: "Коран"
    },
    ky: {
      nav: { path: "30 кадам", manhaj: "Манхаж: нахвды үйрөнүү жолу", matn: "Матн", tools: "Фаваид" },
      navAria: "Академиянын бөлүмдөрү",
      manhajSub: "«Ажуррумиядан» кийин эмнени окуу керек, окуу күнүн кантип түзүү керек жана качан алга жылуу керек.",
      title: "Нахв боюнча 30 кадам",
      sub: "Күнүнө бир кадам, 45–60 мүнөт. Кайсы жерде экениңиз дайыма көрүнүп турат.",
      start: "1-кадамды баштоо",
      cont: (n) => `Улантуу: ${n}-кадам`,
      finished: "Манхажды ачуу: андан ары эмне",
      pass: (a) => `Өтүлдү: ${TOTAL} кадамдан ${a}`,
      streak: (n) => `Катары менен: ${n} күн`,
      mapAria: "30 кадамдын картасы",
      stage: (n) => `${n}-баскыч`,
      range: (a, b) => `${a}–${b}-кадамдар`,
      day: (n) => `${n}-кадам`,
      review: "кайталоо",
      stDone: "өтүлдү", stNow: "сиз ушул жердесиз", stNext: "алдыда",
      saved: "Жолуңуз ушул браузерде сакталат. Сабактардын баары ачык, бирок ирети менен өткөн жакшы.",
      back: "← Картага",
      warm: "Кызытуу: өткөн кадамдарды эстеңиз",
      fromDay: (n) => `${n}-кадам`,
      rule: "Сабак", check: "Өзүңүздү текшериңиз",
      ex: "Мисалдар", showIrab: "Иърабын көрсөтүү", tryFirst: "Адегенде өзүңүз талдаңыз.",
      toolsSub: "Пайдалуу кеңештер, таблицалар жана сөздүк (فوائد).",
      hack: "Фаида", err: "Көп кездешкен ката",
      quiz: "Суроолор", right: "Туура.", wrong: "Туура эмес. Туура жооп:",
      score: (a, b) => `Жыйынтык: ${b} суроодон ${a}`,
      good: "Баскыч өздөштүрүлдү, алга жылсаңыз болот.",
      weak: `${PASS}%дан аз. Ката кетирген сабактарга кайтып, кайталоону дагы бир жолу өтүңүз.`,
      again: "Дагы бир жолу өтүү",
      task: "Тапшырма", goal: "Максат",
      matn: (n) => `Бул теманын матны: ${n}-сабак →`,
      done: "Кадамды өтүлдү деп белгилөө", undo: "Белгини алып салуу",
      doneMsg: "Кадам өтүлдү.",
      prev: "← Мурунку", next: "Кийинки кадам →",
      loadErr: "Сабактар жүктөлгөн жок. Интернетти текшерип, баракты жаңылаңыз.",
      quran: "Куран"
    },
    ar: {
      nav: { path: "30 خطوة", manhaj: "المنهج: طريق دراسة النحو", matn: "المتن", tools: "فوائد" },
      navAria: "أقسام الأكاديمية",
      manhajSub: "ماذا تدرس بعد الآجرومية، وكيف ترتب يومك الدراسي، ومتى تنتقل.",
      title: "ثلاثون خطوة في النحو",
      sub: "خطوة كل يوم، من 45 إلى 60 دقيقة، وترى دائمًا أين وصلت.",
      start: "ابدأ الخطوة الأولى",
      cont: (n) => `أكمل: الخطوة ${n}`,
      finished: "افتح المنهج: ماذا بعد",
      pass: (a) => `تم: ${a} من ${TOTAL}`,
      streak: (n) => `أيام متتابعة: ${n}`,
      mapAria: "خريطة الخطوات الثلاثين",
      stage: (n) => `المرحلة ${n}`,
      range: (a, b) => `الخطوات ${a}–${b}`,
      day: (n) => `الخطوة ${n}`,
      review: "مراجعة",
      stDone: "تم", stNow: "أنت هنا", stNext: "لاحقًا",
      saved: "يُحفظ تقدمك في هذا المتصفح. الدروس كلها مفتوحة، والأفضل أن تسير بالترتيب.",
      back: "→ إلى الخريطة",
      warm: "تنشيط: تذكّر الخطوات السابقة",
      fromDay: (n) => `الخطوة ${n}`,
      rule: "الدرس", check: "اختبر نفسك",
      ex: "الأمثلة", showIrab: "أظهر الإعراب", tryFirst: "أعرب بنفسك أولًا.",
      toolsSub: "نصائح وجداول نافعة.",
      hack: "فائدة", err: "خطأ شائع",
      quiz: "الأسئلة", right: "صحيح.", wrong: "غير صحيح. الجواب:",
      score: (a, b) => `النتيجة: ${a} من ${b}`,
      good: "أتقنت المرحلة، فانتقل إلى ما بعدها.",
      weak: `أقل من ${PASS}%. ارجع إلى الدروس التي أخطأت فيها ثم أعد المراجعة.`,
      again: "أعد الأسئلة",
      task: "الواجب", goal: "الهدف",
      matn: (n) => `متن هذا الباب: الوحدة ${n} ←`,
      done: "علّم الخطوة بأنها تمت", undo: "أزل العلامة",
      doneMsg: "تمت هذه الخطوة.",
      prev: "→ السابق", next: "الخطوة التالية ←",
      loadErr: "تعذّر تحميل الدروس. تحقق من الاتصال وحدّث الصفحة.",
      quran: "القرآن"
    }
  };

  /* Общие арабские таблицы для раздела «Фаваид» */
  const SIGNS = [
    ["raf", "الرَّفْعُ", [
      ["الضَّمَّةُ", "الْمُفْرَدُ، جَمْعُ التَّكْسِيرِ، جَمْعُ الْمُؤَنَّثِ السَّالِمُ، الْمُضَارِعُ الَّذِي لَمْ يَتَّصِلْ بِآخِرِهِ شَيْءٌ"],
      ["الْوَاوُ", "جَمْعُ الْمُذَكَّرِ السَّالِمُ، الْأَسْمَاءُ الْخَمْسَةُ"],
      ["الْأَلِفُ", "الْمُثَنَّى"],
      ["النُّونُ", "الْأَفْعَالُ الْخَمْسَةُ"]]],
    ["nasb", "النَّصْبُ", [
      ["الْفَتْحَةُ", "الْمُفْرَدُ، جَمْعُ التَّكْسِيرِ، الْمُضَارِعُ بَعْدَ نَاصِبٍ"],
      ["الْأَلِفُ", "الْأَسْمَاءُ الْخَمْسَةُ"],
      ["الْكَسْرَةُ", "جَمْعُ الْمُؤَنَّثِ السَّالِمُ"],
      ["الْيَاءُ", "الْمُثَنَّى، جَمْعُ الْمُذَكَّرِ السَّالِمُ"],
      ["حَذْفُ النُّونِ", "الْأَفْعَالُ الْخَمْسَةُ"]]],
    ["khafd", "الْخَفْضُ", [
      ["الْكَسْرَةُ", "الْمُفْرَدُ الْمُنْصَرِفُ، جَمْعُ التَّكْسِيرِ الْمُنْصَرِفُ، جَمْعُ الْمُؤَنَّثِ السَّالِمُ"],
      ["الْيَاءُ", "الْأَسْمَاءُ الْخَمْسَةُ، الْمُثَنَّى، جَمْعُ الْمُذَكَّرِ السَّالِمُ"],
      ["الْفَتْحَةُ", "الْمَمْنُوعُ مِنَ الصَّرْفِ"]]],
    ["jazm", "الْجَزْمُ", [
      ["السُّكُونُ", "الْمُضَارِعُ الصَّحِيحُ الْآخِرِ"],
      ["الْحَذْفُ", "الْمُضَارِعُ الْمُعْتَلُّ الْآخِرِ، الْأَفْعَالُ الْخَمْسَةُ"]]]
  ];
  const RAF = ["raf", "رَفْعٌ"], NASB = ["nasb", "نَصْبٌ"], KHAFD = ["khafd", "خَفْضٌ"];
  const ASKS = [
    ["فَاعِلٌ", RAF], ["نَائِبُ فَاعِلٍ", RAF], ["مَفْعُولٌ بِهِ", NASB], ["مَفْعُولٌ مُطْلَقٌ", NASB],
    ["ظَرْفُ زَمَانٍ / مَكَانٍ", NASB], ["مَفْعُولٌ مِنْ أَجْلِهِ", NASB], ["مَفْعُولٌ مَعَهُ", NASB],
    ["حَالٌ", NASB], ["تَمْيِيزٌ", NASB], ["مُضَافٌ إِلَيْهِ", KHAFD], ["نَعْتٌ", ["", "يَتْبَعُ مَا قَبْلَهُ"]]
  ];

  let ctx = null;
  let base = null;
  const texts = {};
  const warmAnswers = {};
  let failed = false;

  const lang = () => ctx.getLang();
  const u = () => UI[lang()];
  const tx = () => texts[lang()];
  const esc = (v) => ctx.esc(v);

  /* Арабские слова внутри русского и кыргызского текста получают свой язык и направление */
  function mix(s) {
    const safe = esc(s);
    if (lang() === "ar") return safe;
    return safe.replace(/[\u0600-\u06FF]+(?:[ …]+[\u0600-\u06FF]+)*(?: ?…)?/g, (m) => `<bdi class="nd-ar" lang="ar" dir="rtl">${m}</bdi>`);
  }

  function st() {
    const s = ctx.state();
    const d = s.days && typeof s.days === "object" ? s.days : (s.days = {});
    d.done = d.done || {};
    d.quiz = d.quiz || {};
    return d;
  }
  const isDone = (n) => Boolean(st().done[n]);
  const doneCount = () => base.days.filter((x) => isDone(x.n)).length;
  function currentDay() {
    const d = base.days.find((x) => !isDone(x.n));
    return d ? d.n : null;
  }
  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function streak() {
    const dates = new Set(Object.values(st().done));
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    if (!dates.has(dateKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (dates.has(dateKey(d))) { n += 1; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* Постоянный порядок вариантов: одинаковый при каждой перерисовке */
  function shuffled(opts, seed) {
    const order = opts.map((_, i) => i);
    let x = (seed * 7919 + 104729) % 233280;
    for (let i = order.length - 1; i > 0; i -= 1) {
      x = (x * 9301 + 49297) % 233280;
      const j = Math.floor((x / 233280) * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  const lessons = (from, to) => base.days.filter((x) => !x.review && x.n >= from && x.n <= to);

  /* Вопросы дня: свои, а в день повторения ещё четыре из уроков этапа (в последний день из всего курса) */
  function questionsFor(n) {
    const day = base.days[n - 1];
    const own = day.quiz.map((_, i) => ({ d: n, i }));
    if (!day.review) return own;
    const stage = base.stages.find((s) => n >= s.from && n <= s.to);
    const pool = n === TOTAL ? lessons(1, n) : lessons(stage.from, n);
    for (let k = 0; k < 4; k += 1) {
      const src = pool[Math.floor((k * pool.length) / 4)];
      own.push({ d: src.n, i: (n + k) % src.quiz.length });
    }
    return own;
  }
  function warmFor(n) {
    return [n - 1, n - 3, n - 7].filter((d) => d >= 1).map((d) => ({ d, i: n % base.days[d - 1].quiz.length }));
  }

  function renderQuestion(q, idx, group, picked, showFrom) {
    const opts = base.days[q.d - 1].quiz[q.i];
    const [question, why] = tx().days[q.d].q[q.i];
    const answered = picked !== undefined;
    const order = shuffled(opts, q.d * 31 + q.i);
    return `
      <div class="nd-q" id="nd-${group}-${idx}" tabindex="-1">
        <p class="nd-q-text">${idx + 1}. ${mix(question)}${showFrom ? ` <span class="muted nd-small">(${esc(u().fromDay(q.d))})</span>` : ""}</p>
        <div class="nd-opts">
          ${order.map((o) => {
            let cls = "";
            if (answered && o === 0) cls = " is-right";
            else if (answered && o === picked) cls = " is-wrong";
            return `<button type="button" class="nd-opt ar${cls}" data-nd-answer="${group}:${idx}:${o}" ${answered ? "disabled" : ""}>${esc(opts[o])}</button>`;
          }).join("")}
        </div>
        ${answered ? `
          <p class="nd-why ${picked === 0 ? "is-right" : "is-wrong"}" role="status">
            <strong>${picked === 0 ? esc(u().right) : `${esc(u().wrong)} <bdi class="nd-ar" lang="ar" dir="rtl">${esc(opts[0])}</bdi>.`}</strong>
            ${mix(why)}
          </p>` : ""}
      </div>`;
  }

  const NAV_ICONS = {
    path: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    matn: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    tools: '<path d="m3 8 4 4 5-7 5 7 4-4-2 10H5zM5 21h14"/>'
  };

  function renderNav() {
    const cur = ctx.section() === "manhaj" ? "path" : ctx.section();
    return `
      <nav class="nd-nav" aria-label="${esc(u().navAria)}">
        ${["path", "matn", "tools"].map((k) => `
          <button type="button" data-nd-section="${k}" ${cur === k ? 'aria-current="page"' : ""}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${NAV_ICONS[k]}</svg>${esc(u().nav[k])}</button>`).join("")}
      </nav>`;
  }

  function dayTitle(n) {
    return tx().days[n].t;
  }

  function renderPath() {
    const now = currentDay();
    const done = doneCount();
    const pct = Math.round((done / TOTAL) * 100);
    const str = streak();
    const status = (n) => (isDone(n) ? "done" : n === now ? "now" : "next");
    const stText = { done: u().stDone, now: u().stNow, next: u().stNext };
    return `
      <section class="card nd-hero">
        <div class="nd-hero-top">
          ${ctx.ring(pct, 78, 7)}
          <div class="nd-hero-text">
            <h1>${esc(u().title)}</h1>
            <p class="muted">${esc(u().sub)}</p>
          </div>
        </div>
        <div class="nd-map" role="group" aria-label="${esc(u().mapAria)}">
          ${base.stages.map((s) => `
            <div class="nd-map-stage">
              ${base.days.filter((d) => d.n >= s.from && d.n <= s.to).map((d) => `
                <button type="button" class="nd-dot is-${status(d.n)}${d.review ? " is-review" : ""}" data-nd-day="${d.n}"
                  aria-label="${esc(`${u().day(d.n)}: ${dayTitle(d.n)}. ${stText[status(d.n)]}`)}">${d.n}</button>`).join("")}
            </div>`).join("")}
        </div>
        <div class="nd-hero-foot">
          <button type="button" class="btn btn-primary" ${now ? `data-nd-day="${now}"` : 'data-nd-section="manhaj"'}>
            ${esc(now ? (done ? u().cont(now) : u().start) : u().finished)}
          </button>
          <span class="stat-pill">${esc(u().pass(done))}</span>
          ${str > 1 ? `<span class="stat-pill">${esc(u().streak(str))}</span>` : ""}
        </div>
      </section>
      <button type="button" class="nd-manhaj-btn" data-nd-section="manhaj">
        <span>
          <strong>${esc(u().nav.manhaj)}</strong>
          <span class="muted">${esc(u().manhajSub)}</span>
        </span>
        <span class="nd-manhaj-go" aria-hidden="true">${lang() === "ar" ? "‹" : "›"}</span>
      </button>
      ${base.stages.map((s) => {
        const list = base.days.filter((d) => d.n >= s.from && d.n <= s.to);
        const k = list.filter((d) => isDone(d.n)).length;
        const open = now ? now >= s.from && now <= s.to : false;
        return `
          <details class="phase-block" ${open ? "open" : ""}>
            <summary class="row-btn">
              <span class="phase-num" aria-hidden="true">${esc(s.id)}</span>
              <h2><span>${esc(u().stage(s.id))}. ${esc(s[lang()])}</span><small class="muted">${esc(u().range(s.from, s.to))} · ${k}/${list.length}</small></h2>
              <svg class="ico ico-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <ol class="nd-trail">
              ${list.map((d) => `
                <li class="is-${status(d.n)}${d.review ? " is-review" : ""}">
                  <button type="button" data-nd-day="${d.n}">
                    <span class="nd-node" aria-hidden="true">${isDone(d.n) ? "✓" : d.n}</span>
                    <span class="nd-trail-text">
                      <span class="nd-trail-t">${esc(dayTitle(d.n))}</span>
                      ${lang() === "ar" ? "" : `<span class="ar muted nd-trail-ar">${esc(d.ar)}</span>`}
                    </span>
                    <span class="nd-trail-st muted">${esc(status(d.n) === "next" ? (d.review ? u().review : "") : stText[status(d.n)])}</span>
                  </button>
                </li>`).join("")}
            </ol>
          </details>`;
      }).join("")}
      <p class="muted nd-small">${esc(u().saved)}</p>`;
  }

  function renderExample(e) {
    const tr = e.tr && e.tr[lang()];
    return `
      <div class="nd-ex">
        <p class="ar nd-ex-s">${esc(e.s)}</p>
        ${e.ref ? `<span class="muted nd-small">${esc(u().quran)}, <bdi dir="ltr">${esc(e.ref)}</bdi></span>` : ""}
        ${tr ? `<p class="nd-ex-tr">${mix(tr)}</p>` : ""}
        ${e.irab ? `
          <details class="nd-irab">
            <summary>${esc(u().showIrab)}</summary>
            ${e.irab.map((l) => `<p class="ar">${esc(l)}</p>`).join("")}
          </details>` : ""}
      </div>`;
  }

  function renderDay(n) {
    const day = base.days[n - 1];
    const d = tx().days[n];
    const warm = day.review ? [] : warmFor(n);
    const qs = questionsFor(n);
    const ans = st().quiz[n] || {};
    const answered = qs.filter((_, i) => ans[i] !== undefined).length;
    const right = qs.filter((_, i) => ans[i] === 0).length;
    const full = answered === qs.length;
    const good = right / qs.length >= PASS / 100;
    const modNo = Number(day.mod.slice(1));
    return `
      <div class="nd-day-top">
        <button type="button" class="btn btn-sm" data-nd-day="0">${esc(u().back)}</button>
        <span class="muted nd-small">${esc(u().pass(doneCount()))}</span>
      </div>
      <section class="card nd-day-head">
        <p class="nd-eyebrow">${esc(u().day(n))}${day.review ? ` · ${esc(u().review)}` : ""}</p>
        <h1 id="nd-day-title" tabindex="-1">${esc(d.t)}</h1>
        ${lang() === "ar" ? "" : `<p class="ar nd-day-ar">${esc(day.ar)}</p>`}
        <p><strong>${esc(u().goal)}:</strong> ${mix(d.goal)}</p>
      </section>
      ${warm.length ? `
        <section class="card">
          <h2>${esc(u().warm)}</h2>
          ${warm.map((q, i) => renderQuestion(q, i, "w", (warmAnswers[n] || {})[i], true)).join("")}
        </section>` : ""}
      <section class="card">
        <h2>${esc(day.review ? u().check : u().rule)}</h2>
        <ul class="nd-points${day.review ? " is-check" : ""}">${d.p.map((p) => `<li>${mix(p)}</li>`).join("")}</ul>
        ${day.table ? `
          <div class="table-wrap"><table class="legend-table nd-table">
            <thead><tr>${day.table.h[lang()].map((h) => `<th>${mix(h)}</th>`).join("")}</tr></thead>
            <tbody>${day.table.r.map((r) => `<tr>${r.map((c) => `<td><span class="ar">${esc(c)}</span></td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>` : ""}
      </section>
      ${day.ex && day.ex.length ? `
        <section class="card">
          <h2>${esc(u().ex)}</h2>
          ${day.ex.some((e) => e.irab) ? `<p class="muted nd-small">${esc(u().tryFirst)}</p>` : ""}
          ${day.ex.map(renderExample).join("")}
        </section>` : ""}
      <div class="nd-two">
        <section class="card nd-hack"><h2>${esc(u().hack)}</h2><p>${mix(d.hack)}</p></section>
        <section class="card nd-err"><h2>${esc(u().err)}</h2><p>${mix(d.err)}</p></section>
      </div>
      <section class="card">
        <h2>${esc(u().quiz)}</h2>
        ${qs.map((q, i) => renderQuestion(q, i, "q", ans[i], q.d !== n)).join("")}
        ${full ? `
          <div class="nd-score ${good ? "is-right" : "is-wrong"}" role="status">
            <strong>${esc(u().score(right, qs.length))}</strong>
            ${day.review ? `<span>${esc(good ? u().good : u().weak)}</span>` : ""}
            <button type="button" class="btn btn-sm" data-nd-reset="${n}">${esc(u().again)}</button>
          </div>` : ""}
      </section>
      <section class="card">
        <h2>${esc(u().task)}</h2>
        <p>${mix(d.task)}</p>
        <div class="nd-actions">
          ${isDone(n)
            ? `<span class="nd-done-msg" role="status">✓ ${esc(u().doneMsg)}</span><button type="button" class="btn btn-sm" data-nd-done="${n}">${esc(u().undo)}</button>`
            : `<button type="button" class="btn btn-primary" data-nd-done="${n}">${esc(u().done)}</button>`}
          <button type="button" class="btn" data-open-module="${esc(day.mod)}">${esc(u().matn(modNo))}</button>
        </div>
      </section>
      <div class="nd-day-top">
        ${n > 1 ? `<button type="button" class="btn" data-nd-day="${n - 1}">${esc(u().prev)}</button>` : "<span></span>"}
        ${n < TOTAL
          ? `<button type="button" class="btn${isDone(n) ? " btn-primary" : ""}" data-nd-day="${n + 1}">${esc(u().next)}</button>`
          : `<button type="button" class="btn${isDone(n) ? " btn-primary" : ""}" data-nd-day="0">${esc(u().back)}</button>`}
      </div>`;
  }

  function renderManhaj() {
    const m = tx().manhaj;
    const pathDone = doneCount() === TOTAL;
    return `
      <div class="nd-day-top"><button type="button" class="btn btn-sm" data-nd-section="path">${esc(u().back)}</button></div>
      <section class="card"><h1>${esc(u().nav.manhaj)}</h1><p>${mix(m.intro)}</p></section>
      <section class="card">
        <h2>${esc(m.levelsTitle)}</h2>
        <ol class="nd-levels">
          ${m.levels.map((l, i) => `
            <li class="${(l.here === "path" && !pathDone) || (l.here === "modules" && pathDone) ? "is-now" : ""}${l.here === "path" && pathDone ? "is-done" : ""}">
              <span class="nd-node" aria-hidden="true">${l.here === "path" && pathDone ? "✓" : i}</span>
              <div>
                <h3>${esc(l.t)} <span class="badge">${esc(l.time)}</span></h3>
                <p><strong>${esc(m.booksLabel)}:</strong> ${mix(l.books)}</p>
                <p><strong>${esc(m.goalLabel)}:</strong> ${mix(l.goal)}</p>
                <p class="muted"><strong>${esc(m.exitLabel)}:</strong> ${mix(l.exit)}</p>
                ${l.here === "path" ? `<button type="button" class="btn btn-sm" data-nd-section="path">${esc(m.openPath)}</button>` : ""}
                ${l.here === "modules" ? `<button type="button" class="btn btn-sm" data-nd-section="matn">${esc(m.openModules)}</button>` : ""}
                ${l.link ? `<a class="btn btn-sm" href="${esc(l.link)}">${esc(m.openLink)}</a>` : ""}
              </div>
            </li>`).join("")}
        </ol>
      </section>
      <section class="card">
        <h2>${esc(m.dayTitle)}</h2>
        <ol class="nd-plan">${m.day.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${mix(b)}</span></li>`).join("")}</ol>
      </section>
      <section class="card">
        <h2>${esc(m.honestTitle)}</h2>
        <div class="nd-two">
          <div><h3>${esc(m.givesTitle)}</h3><ul class="nd-points">${m.gives.map((x) => `<li>${mix(x)}</li>`).join("")}</ul></div>
          <div><h3>${esc(m.givesNotTitle)}</h3><ul class="nd-points">${m.givesNot.map((x) => `<li>${mix(x)}</li>`).join("")}</ul></div>
        </div>
      </section>
      <section class="card">
        <h2>${esc(m.rulesTitle)}</h2>
        <dl class="nd-dl">${m.rules.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${mix(b)}</dd>`).join("")}</dl>
      </section>
      <section class="card"><h2>${esc(m.sourceTitle)}</h2><p class="muted">${mix(m.source)}</p></section>`;
  }

  function renderTools() {
    const k = tx().tools;
    const ar = lang() === "ar";
    return `
      <section class="card"><h1>${esc(u().nav.tools)}</h1><p>${mix(u().toolsSub)} ${mix(k.intro)}</p></section>
      <section class="card">
        <h2>${esc(k.hackTitle)}</h2>
        <dl class="nd-dl">${k.hacks.map(([a, b]) => `<dt>${mix(a)}</dt><dd>${mix(b)}</dd>`).join("")}</dl>
      </section>
      <section class="card">
        <h2>${esc(k.algoTitle)}</h2>
        <ol class="nd-algo">${k.algo.map(([a, b]) => `<li><strong>${mix(a)}</strong> ${mix(b)}</li>`).join("")}</ol>
      </section>
      <section class="card">
        <h2>${esc(k.askTitle)}</h2>
        <div class="table-wrap"><table class="legend-table nd-table">
          <thead><tr>${k.askHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${k.asks.map((q, i) => `<tr><td>${mix(q)}</td><td><span class="ar">${esc(ASKS[i][0])}</span></td><td><span class="ar nd-chip ${ASKS[i][1][0] ? `c-${ASKS[i][1][0]}` : ""}">${esc(ASKS[i][1][1])}</span></td></tr>`).join("")}</tbody>
        </table></div>
      </section>
      <section class="card">
        <h2>${esc(k.signTitle)}</h2>
        <div class="table-wrap"><table class="legend-table nd-table">
          <thead><tr>${k.signHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${SIGNS.map(([c, name, rows]) => rows.map((r, i) => `<tr>${i === 0 ? `<td rowspan="${rows.length}"><span class="ar nd-chip c-${c}">${esc(name)}</span></td>` : ""}<td><span class="ar">${esc(r[0])}</span></td><td><span class="ar">${esc(r[1])}</span></td></tr>`).join("")).join("")}</tbody>
        </table></div>
      </section>
      <section class="card">
        <h2>${esc(k.formTitle)}</h2>
        <p class="muted">${esc(k.formIntro)}</p>
        <dl class="nd-dl">${k.forms.map(([a, b]) => `<dt>${esc(a)}</dt><dd><span class="ar nd-form">${esc(b)}</span></dd>`).join("")}</dl>
      </section>
      <section class="card">
        <h2>${esc(k.errTitle)}</h2>
        <ul class="nd-errs">${base.days.filter((d) => !d.review).map((d) => `
          <li><p>${mix(tx().days[d.n].err)}</p><button type="button" class="nd-link" data-nd-day="${d.n}">${esc(u().day(d.n))}: ${esc(dayTitle(d.n))}</button></li>`).join("")}</ul>
      </section>
      ${!ar && k.gloss.length ? `
        <section class="card">
          <h2>${esc(k.glossTitle)}</h2>
          <div class="table-wrap"><table class="legend-table nd-table">
            <thead><tr>${k.glossHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${k.gloss.map((g) => `<tr><td><span class="ar">${esc(g[0])}</span></td><td>${esc(g[1])}</td><td>${mix(g[2])}</td></tr>`).join("")}</tbody>
          </table></div>
        </section>` : ""}`;
  }

  async function getJson(name) {
    const res = await fetch(`data/days/${name}.json`, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading data/days/${name}.json`);
    return res.json();
  }

  async function load(l) {
    try {
      const [b, x] = await Promise.all([base || getJson("base"), texts[l] || getJson(l)]);
      base = b;
      texts[l] = x;
      failed = false;
    } catch (err) {
      console.error(err);
      failed = true;
    }
  }

  function render() {
    const s = ctx.section();
    let html;
    if (!base || !tx()) html = `<div class="card">${esc(failed ? u().loadErr : "…")}</div>`;
    else if (s === "manhaj") html = renderManhaj();
    else if (s === "tools") html = renderTools();
    else {
      const open = Number(st().open);
      html = open >= 1 && open <= TOTAL ? renderDay(open) : renderPath();
    }
    return `<div class="stack nd ${lang() === "ar" ? "nd-rtl" : ""}">${html}</div>`;
  }

  function toTop() {
    window.scrollTo(0, 0);
  }

  function bind() {
    const root = document.getElementById("appRoot");
    root.querySelectorAll("[data-nd-section]").forEach((b) => {
      b.onclick = () => {
        const k = b.getAttribute("data-nd-section");
        if (k === "path") st().open = 0;
        ctx.go(k);
        toTop();
      };
    });
    root.querySelectorAll("[data-nd-day]").forEach((b) => {
      b.onclick = () => {
        st().open = Number(b.getAttribute("data-nd-day"));
        ctx.go("path");
        toTop();
        const h = document.getElementById("nd-day-title");
        if (h) h.focus({ preventScroll: true });
      };
    });
    root.querySelectorAll("[data-nd-answer]").forEach((b) => {
      b.onclick = () => {
        const [group, idx, opt] = b.getAttribute("data-nd-answer").split(":");
        const n = Number(st().open);
        const store = group === "w" ? (warmAnswers[n] = warmAnswers[n] || {}) : (st().quiz[n] = st().quiz[n] || {});
        if (store[idx] !== undefined) return;
        store[idx] = Number(opt);
        keepOpen(() => ctx.go("path"));
        const q = document.getElementById(`nd-${group}-${idx}`);
        if (q) q.focus({ preventScroll: true });
      };
    });
    root.querySelectorAll("[data-nd-reset]").forEach((b) => {
      b.onclick = () => {
        delete st().quiz[b.getAttribute("data-nd-reset")];
        keepOpen(() => ctx.go("path"));
        const q = document.getElementById("nd-q-0");
        if (q) { q.scrollIntoView({ block: "center" }); q.focus({ preventScroll: true }); }
      };
    });
    root.querySelectorAll("[data-nd-done]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nd-done");
        if (st().done[n]) delete st().done[n];
        else st().done[n] = dateKey(new Date());
        keepOpen(() => ctx.go("path"));
      };
    });
  }

  /* Перерисовка не должна закрывать раскрытый иъраб и сдвигать страницу */
  function keepOpen(fn) {
    const open = [...document.querySelectorAll("#appRoot .nd-irab")].map((d) => d.open);
    const y = window.scrollY;
    fn();
    document.querySelectorAll("#appRoot .nd-irab").forEach((d, i) => { d.open = Boolean(open[i]); });
    window.scrollTo(0, y);
  }

  window.NahwDays = {
    init(c) { ctx = c; },
    load, render, renderNav, bind
  };
})();
