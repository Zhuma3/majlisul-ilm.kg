/* Единый путь «30 шагов»: весь матн, образцы иъраба и упражнения внутри шагов, «Фаваид» и «Манхадж» для академии Ажуррумии.
   Данные: data/days/base.json (арабский, общий) + ru.json / ky.json / ar.json (пояснения).
   В base.json правильный ответ каждого вопроса стоит ПЕРВЫМ; порядок на экране перемешивает shuffled(). */
(function () {
  "use strict";

  const TOTAL = 30;
  const PASS = 80;
  /* Вопрос с ошибкой возвращается через 3 дня, после верного ответа ещё раз через 7 */
  const REPEAT_DAYS = [3, 7];
  /* Что из data/modules/mXX.json входит в шаг. matn: номера строк матна с 1. Остальное с 0:
     cond (условия), models (образцы), drills (упражнения), recall (вопросы устно).
     sum, gov, table: 1, если в шаге стоят пояснение правила, амиль и таблица.
     Каждая часть всех 12 файлов стоит хотя бы в одном шаге: проверяет scripts/check-nahw-steps.mjs */
  const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const STEP_PARTS = {
    1: [["m01", { matn: [1, 2], sum: 1, cond: r(0, 3), table: 1, models: [0], drills: [2], recall: [0] }]],
    2: [["m01", { matn: [3], recall: [1] }]],
    3: [["m01", { matn: [4, 5], models: [1], drills: [0] }]],
    4: [["m02", { matn: [1], sum: 1, cond: [0, 1, 2], gov: 1, recall: [0, 1] }]],
    5: [["m02", { matn: [2, 3, 4], table: 1, models: [0, 2], drills: [0, 1, 3, 5], recall: [2] }],
      ["m03", { matn: [1, 2, 6, 7, 12, 16] }], ["m01", { drills: [1] }]],
    6: [["m03", { matn: [3, 4, 10, 14], cond: [1], models: [2, 4], drills: [5, 6, 8] }]],
    7: [["m01", { drills: [3] }]],
    8: [["m03", { matn: [3, 8, 14], cond: [0], models: [1], drills: [0, 2, 3, 4] }]],
    9: [["m03", { matn: [9, 13, 15], cond: [2, 3], models: [0] }], ["m10", { drills: [3] }]],
    10: [["m03", { matn: [5, 11, 17, 18], models: [3], drills: [1] }]],
    11: [["m02", { matn: [1], cond: [3], models: [1], drills: [2, 4], recall: [3] }]],
    12: [["m04", { matn: [1, 2, 3], sum: 1, cond: [0, 1], drills: [7], recall: [0, 3] }]],
    13: [["m04", { matn: [4, 5], cond: [2, 3], gov: 1, table: 1, models: r(0, 4), drills: [0, 2, 3, 4, 5, 6], recall: [1, 2] }]],
    14: [["m03", { matn: [19, 20, 21], sum: 1, gov: 1, table: 1, drills: [7], recall: r(0, 3) }], ["m04", { drills: [1, 8] }]],
    15: [["m05", { matn: [1, 2, 3, 4], sum: 1, cond: [0, 1], gov: 1, models: [0, 1], drills: [0, 2, 3, 7], recall: [0, 1, 3] }]],
    16: [["m05", { matn: [5, 6, 7, 8], cond: [2, 3], table: 1, models: [2, 3, 4], drills: [1, 4, 5, 6, 8], recall: [2] }]],
    17: [["m06", { matn: [1, 2, 3], sum: 1, cond: [0, 1], models: [0], drills: [7], recall: [0, 1] }]],
    18: [["m06", { matn: [4, 5], cond: [2], models: [1, 4], drills: [1, 2, 8], recall: [2] }]],
    19: [["m06", { matn: [6, 7], cond: [2, 3], gov: 1, table: 1, models: [2, 3], drills: [0, 3, 4, 5], recall: [3] }]],
    20: [["m05", { matn: [1] }], ["m06", { drills: [6] }]],
    21: [["m07", { matn: [1, 2, 3], sum: 1, cond: [0, 1], gov: 1, models: [0, 4], drills: [2, 3, 8], recall: [0, 1] }]],
    22: [["m07", { matn: [4, 5, 6, 7], cond: [2, 3], table: 1, models: [1, 2, 3], drills: [0, 1, 4, 5, 6, 7], recall: [2, 3] }]],
    23: [["m08", { matn: r(1, 4), sum: 1, cond: r(0, 3), gov: 1, table: 1, models: r(0, 4), drills: [0, 1, 2, 3, 4, 6, 8], recall: r(0, 3) }]],
    24: [["m09", { matn: r(1, 6), sum: 1, cond: [0], gov: 1, models: [0, 1, 2, 5], drills: [0, 2, 3, 8], recall: [0] }]],
    25: [["m09", { matn: r(7, 12), cond: [1, 2], table: 1, models: [3, 4], drills: [1, 4, 5, 6, 7], recall: [1, 2, 3] }]],
    26: [["m07", { matn: [1] }], ["m08", { drills: [5, 7] }]],
    27: [["m10", { matn: [1, 2, 3], sum: 1, cond: r(0, 3), gov: 1, table: 1, models: r(0, 4), drills: [0, 1, 2, 4, 5, 6, 7, 8], recall: r(0, 3) }]],
    28: [["m11", { matn: [1, 2, 3, 4], sum: 1, cond: [0, 1, 2], gov: 1, models: [0, 1], drills: [1, 2, 3, 6], recall: [0, 1] }]],
    29: [["m11", { matn: [5, 6], cond: [3], table: 1, models: [2, 3, 4], drills: [0, 4, 5, 7, 8], recall: [2, 3] }]],
    30: [["m12", { matn: [1, 2], sum: 1, cond: [0, 1, 2], gov: 1, table: 1, models: r(0, 9), drills: r(0, 8), recall: r(0, 3) }]]
  };
  const stepsWith = (modId, kind) => r(1, TOTAL).filter((n) => STEP_PARTS[n].some(([id, x]) => id === modId && (!kind || x[kind])));

  const UI = {
    ru: {
      nav: { path: "30 шагов", manhaj: "Манхадж: путь изучения нахва", tools: "Фаваид" },
      today: "Сегодняшний урок", allDone: "Все 30 шагов пройдены",
      allDoneSub: "Повторяйте ступени через неделю и через месяц.",
      stepOf: (n) => `Шаг ${n} из ${TOTAL}, 45–60 минут`,
      stagesTitle: "Ступени", stageCount: (a, b) => `${a} из ${b}`,
      stats: { steps: "Шаги", drills: "Упражнения", recall: "Повторение" },
      close: "Закрыть",
      manhajSub: "Что учить после «Аджуррумии», как построить учебный день и когда идти дальше.",
      start: "Начать шаг 1",
      cont: (n) => `Продолжить: шаг ${n}`,
      finished: "Открыть манхадж: что дальше",
      stage: (n) => `Ступень ${n}`,
      day: (n) => `Шаг ${n}`,
      stDone: "пройден", stNow: "вы здесь",
      saved: "Путь сохраняется в этом браузере. Уроки открыты все, но идти лучше по порядку.",
      back: "← Все шаги",
      warm: "Разминка: вспомните прошлые шаги",
      fromDay: (n) => `шаг ${n}`,
      rule: "Урок", check: "Проверьте себя",
      ex: "Примеры", showIrab: "Показать иъраб", tryFirst: "Сначала разберите сами.",
      hack: "Фаида", err: "Частая ошибка",
      quiz: "Вопросы", right: "Верно.", wrong: "Неверно. Правильный ответ:",
      score: (a, b) => `Результат: ${a} из ${b}`,
      good: "Ступень усвоена, можно идти дальше.",
      weak: `Меньше ${PASS}%. Вернитесь к урокам, где были ошибки, и пройдите повторение ещё раз.`,
      again: "Пройти ещё раз",
      task: "Задание", goal: "Цель",
      matnTitle: "Матн", textsTitle: "Тексты для разбора",
      models: "Образцы иъраба", drills: "Упражнения", notes: "Мои заметки", notesHint: "Вопросы, которые наберутся по ходу шага, и слова учителя",
      left: (n) => `Ответьте на вопросы: осталось ${n}`,
      missTitle: "Повтор ошибок",
      missCount: (n) => `Вопросов к повторению: ${n}`,
      missSub: "Вопросы, в которых вы ошиблись. Верный ответ дважды, и вопрос уходит.",
      missNone: "Сейчас повторять нечего. Вопрос с ошибкой вернётся через 3 дня.",
      missBack: "Этот вопрос вернётся на повторение через 3 дня.",
      done: "Отметить шаг пройденным", undo: "Снять отметку",
      doneMsg: "Шаг пройден.",
      prev: "← Предыдущий", next: "Следующий шаг →",
      loadErr: "Не удалось загрузить уроки. Проверьте интернет и обновите страницу.",
      quran: "Коран"
    },
    ky: {
      nav: { path: "30 кадам", manhaj: "Манхаж: нахвды үйрөнүү жолу", tools: "Фаваид" },
      today: "Бүгүнкү сабак", allDone: "30 кадамдын баары өтүлдү",
      allDoneSub: "Баскычтарды бир жумадан жана бир айдан кийин кайталаңыз.",
      stepOf: (n) => `${TOTAL} кадамдын ${n}-кадамы, 45–60 мүнөт`,
      stagesTitle: "Баскычтар", stageCount: (a, b) => `${a}/${b}`,
      stats: { steps: "Кадамдар", drills: "Көнүгүүлөр", recall: "Кайталоо" },
      close: "Жабуу",
      manhajSub: "«Ажуррумиядан» кийин эмнени окуу керек, окуу күнүн кантип түзүү керек жана качан алга жылуу керек.",
      start: "1-кадамды баштоо",
      cont: (n) => `Улантуу: ${n}-кадам`,
      finished: "Манхажды ачуу: андан ары эмне",
      stage: (n) => `${n}-баскыч`,
      day: (n) => `${n}-кадам`,
      stDone: "өтүлдү", stNow: "сиз ушул жердесиз",
      saved: "Жолуңуз ушул браузерде сакталат. Сабактардын баары ачык, бирок ирети менен өткөн жакшы.",
      back: "← Бардык кадамдар",
      warm: "Кызытуу: өткөн кадамдарды эстеңиз",
      fromDay: (n) => `${n}-кадам`,
      rule: "Сабак", check: "Өзүңүздү текшериңиз",
      ex: "Мисалдар", showIrab: "Иърабын көрсөтүү", tryFirst: "Адегенде өзүңүз талдаңыз.",
      hack: "Фаида", err: "Көп кездешкен ката",
      quiz: "Суроолор", right: "Туура.", wrong: "Туура эмес. Туура жооп:",
      score: (a, b) => `Жыйынтык: ${b} суроодон ${a}`,
      good: "Баскыч өздөштүрүлдү, алга жылсаңыз болот.",
      weak: `${PASS}%дан аз. Ката кетирген сабактарга кайтып, кайталоону дагы бир жолу өтүңүз.`,
      again: "Дагы бир жолу өтүү",
      task: "Тапшырма", goal: "Максат",
      matnTitle: "Матн", textsTitle: "Талдоо үчүн тексттер",
      models: "Иърабдын үлгүлөрү", drills: "Көнүгүүлөр", notes: "Менин жазууларым", notesHint: "Кадамда туулган суроолор жана мугалимдин сөздөрү",
      left: (n) => `Суроолорго жооп бериңиз: ${n} калды`,
      missTitle: "Каталарды кайталоо",
      missCount: (n) => `Кайталай турган суроолор: ${n}`,
      missSub: "Сиз жаңылган суроолор. Эки жолу туура жооп берсеңиз, суроо кетет.",
      missNone: "Азыр кайталай турган суроо жок. Ката кеткен суроо 3 күндөн кийин кайтат.",
      missBack: "Бул суроо 3 күндөн кийин кайталоого кайтат.",
      done: "Кадамды өтүлдү деп белгилөө", undo: "Белгини алып салуу",
      doneMsg: "Кадам өтүлдү.",
      prev: "← Мурунку", next: "Кийинки кадам →",
      loadErr: "Сабактар жүктөлгөн жок. Интернетти текшерип, баракты жаңылаңыз.",
      quran: "Куран"
    },
    ar: {
      nav: { path: "30 خطوة", manhaj: "المنهج: طريق دراسة النحو", tools: "فوائد" },
      today: "درس اليوم", allDone: "أتممت الخطوات الثلاثين",
      allDoneSub: "راجع المراحل بعد أسبوع ثم بعد شهر.",
      stepOf: (n) => `الخطوة ${n} من ${TOTAL}، من 45 إلى 60 دقيقة`,
      stagesTitle: "المراحل", stageCount: (a, b) => `${a} من ${b}`,
      stats: { steps: "الخطوات", drills: "التدريبات", recall: "المراجعة" },
      close: "إغلاق",
      manhajSub: "ماذا تدرس بعد الآجرومية، وكيف ترتب يومك الدراسي، ومتى تنتقل.",
      start: "ابدأ الخطوة الأولى",
      cont: (n) => `أكمل: الخطوة ${n}`,
      finished: "افتح المنهج: ماذا بعد",
      stage: (n) => `المرحلة ${n}`,
      day: (n) => `الخطوة ${n}`,
      stDone: "تم", stNow: "أنت هنا",
      saved: "يُحفظ تقدمك في هذا المتصفح. الدروس كلها مفتوحة، والأفضل أن تسير بالترتيب.",
      back: "→ كل الخطوات",
      warm: "تنشيط: تذكّر الخطوات السابقة",
      fromDay: (n) => `الخطوة ${n}`,
      rule: "الدرس", check: "اختبر نفسك",
      ex: "الأمثلة", showIrab: "أظهر الإعراب", tryFirst: "أعرب بنفسك أولًا.",
      hack: "فائدة", err: "خطأ شائع",
      quiz: "الأسئلة", right: "صحيح.", wrong: "غير صحيح. الجواب:",
      score: (a, b) => `النتيجة: ${a} من ${b}`,
      good: "أتقنت المرحلة، فانتقل إلى ما بعدها.",
      weak: `أقل من ${PASS}%. ارجع إلى الدروس التي أخطأت فيها ثم أعد المراجعة.`,
      again: "أعد الأسئلة",
      task: "الواجب", goal: "الهدف",
      matnTitle: "المتن", textsTitle: "نصوص للإعراب",
      models: "نماذج الإعراب", drills: "التدريبات", notes: "ملاحظاتي", notesHint: "أسئلتك في هذه الخطوة وكلام المعلّم",
      left: (n) => `أجب عن الأسئلة: بقي ${n}`,
      missTitle: "مراجعة الأخطاء",
      missCount: (n) => `أسئلة للمراجعة: ${n}`,
      missSub: "أسئلة أخطأت فيها. إذا أجبت صوابًا مرتين خرج السؤال من المراجعة.",
      missNone: "لا شيء للمراجعة الآن. السؤال الذي أخطأت فيه يعود بعد 3 أيام.",
      missBack: "سيعود هذا السؤال للمراجعة بعد 3 أيام.",
      done: "علّم الخطوة بأنها تمت", undo: "أزل العلامة",
      doneMsg: "تمت هذه الخطوة.",
      prev: "→ السابق", next: "الخطوة التالية ←",
      loadErr: "تعذّر تحميل الدروس. تحقق من الاتصال وحدّث الصفحة.",
      quran: "القرآن"
    }
  };

  /* Общие арабские таблицы для «Фаваид» */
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
  let missList = null;
  let missAnswers = {};
  let failed = false;
  let openStage = null;
  let fresh = true;
  let scrollToFav = false;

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
  /* Ошибки: {"шаг:вопрос": {s: сколько раз отвечено верно, due: дата}} */
  const miss = () => st().miss || (st().miss = {});
  function inDays(k) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + k);
    return dateKey(d);
  }
  const addMiss = (q) => { miss()[`${q.d}:${q.i}`] = { s: 0, due: inDays(REPEAT_DAYS[0]) }; };
  function dueMisses() {
    const today = inDays(0);
    return Object.keys(miss()).filter((k) => miss()[k].due <= today)
      .map((k) => ({ d: Number(k.split(":")[0]), i: Number(k.split(":")[1]) }))
      .filter((q) => base.days[q.d - 1] && base.days[q.d - 1].quiz[q.i])
      .sort((a, b) => a.d - b.d || a.i - b.i);
  }
  /* Заметки по шагам. Старые заметки к главам переходят в первый шаг по этой части матна */
  function notes() {
    if (!st().notes) {
      st().notes = {};
      Object.entries(ctx.state().modules || {}).forEach(([id, m]) => {
        const n = stepsWith(id, "matn")[0];
        if (m.notes && n) st().notes[n] = [st().notes[n], m.notes].filter(Boolean).join("\n\n");
      });
    }
    return st().notes;
  }
  /* Ошибки, сделанные до появления повтора */
  function collectOldMisses() {
    if (st().miss) return;
    Object.entries(st().quiz).forEach(([n, ans]) => {
      const qs = base.days[n - 1] ? questionsFor(Number(n)) : [];
      qs.forEach((q, i) => { if (ans[i] > 0) miss()[`${q.d}:${q.i}`] = { s: 0, due: inDays(0) }; });
    });
    miss();
  }
  function streak() {
    const dates = new Set([...Object.values(st().done), ...(ctx.state().activeDates || [])]);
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
            ${picked !== 0 && (miss()[`${q.d}:${q.i}`] || {}).due === inDays(REPEAT_DAYS[0]) ? `<span class="muted">${esc(u().missBack)}</span>` : ""}
          </p>` : ""}
      </div>`;
  }

  const CHEVRON = '<svg class="ico ico-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const GO = '<svg class="ico ico-dir nd-go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const ARROW = '<svg class="ico ico-dir" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
  const STAR = '<svg class="rib-star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 63.500 17.500H82.500V36.500L96 50 82.500 63.500V82.500H63.500L50 96 36.500 82.500H17.500V63.500L4 50 17.500 36.500V17.500H36.500Z"/></svg>';
  /* Знак ступени: слово, сукун глагола, дамма рафъа, фатха насба, кясра хафда */
  const STAGE_SIGN = { 1: "كلمة", 2: "ـْ", 3: "ـُ", 4: "ـَ", 5: "ـِ" };

  function dayTitle(n) {
    return tx().days[n].t;
  }

  const stageDays = (s) => base.days.filter((d) => d.n >= s.from && d.n <= s.to);
  const status = (n) => (isDone(n) ? "done" : n === currentDay() ? "now" : "next");

  /* Арабское название в рамке, как заголовок главы в рукописи */
  function renderPlate(ar) {
    return `
      <div class="plate">
        <svg class="plate-rule" aria-hidden="true"><rect pathLength="1"/></svg>
        <p class="ar plate-ar">${esc(ar)}</p>
      </div>`;
  }

  function renderToday() {
    const now = currentDay();
    return `
      <section class="today">
        ${renderPlate(now ? base.days[now - 1].ar : base.days[TOTAL - 1].ar)}
        <div class="today-body">
          <h1>${esc(now ? u().today : u().allDone)}</h1>
          ${now && lang() === "ar" ? "" : `<p class="today-title">${now ? mix(dayTitle(now)) : esc(u().allDoneSub)}</p>`}
          ${now ? `<p class="muted">${esc(u().stepOf(now))}</p>` : ""}
          <button type="button" class="hero-cta" ${now ? `data-nd-day="${now}"` : 'data-nd-section="manhaj"'}>
            ${esc(now ? (doneCount() ? u().cont(now) : u().start) : u().finished)}${ARROW}
          </button>
        </div>
      </section>`;
  }

  function renderRibbon() {
    const now = currentDay();
    return `
      <div class="ribbon" role="group" aria-label="${esc(u().stagesTitle)}">
        ${base.stages.map((s) => {
          const list = stageDays(s);
          const k = list.filter((d) => isDone(d.n)).length;
          const cls = [k === list.length ? "is-done" : "", now >= s.from && now <= s.to ? "is-now" : ""].join(" ");
          return `
            <button type="button" class="rib ${cls}" data-nd-stage="${s.id}" aria-pressed="${s.id === openStage}" aria-controls="stageSteps" style="--p:${k / list.length}">
              <span class="rib-sign" aria-hidden="true">${STAR}<span class="ar${s.id === 1 ? " is-word" : ""}">${STAGE_SIGN[s.id]}</span></span>
              <span class="rib-t">${esc(s[lang()])}</span>
              <span class="rib-n">${esc(u().stageCount(k, list.length))}</span>
            </button>`;
        }).join("")}
      </div>`;
  }

  function renderStageSteps() {
    const s = base.stages.find((x) => x.id === openStage);
    const stText = { done: u().stDone, now: u().stNow, next: "" };
    const rows = stageDays(s).map((d, i) => {
      return `
        <li class="step is-${status(d.n)}${d.review ? " is-review" : ""}" style="--i:${i}">
          <button type="button" data-nd-day="${d.n}" ${status(d.n) === "now" ? 'aria-current="step"' : ""}>
            <span class="nd-node" aria-hidden="true">${isDone(d.n) ? "✓" : d.n}</span>
            <span class="step-t">
              <span class="step-name"><span class="sr-only">${esc(u().day(d.n))}. </span>${mix(dayTitle(d.n))}</span>
              ${lang() === "ar" ? "" : `<span class="ar step-ar">${esc(d.ar)}</span>`}
            </span>
            <span class="step-st">${esc(stText[status(d.n)])}</span>
          </button>
        </li>`;
    });
    return `
      <h3>${esc(u().stage(s.id))}. ${esc(s[lang()])}</h3>
      <ol class="steps">${rows.join("")}</ol>`;
  }

  function renderPath() {
    const now = currentDay();
    if (!base.stages.some((s) => s.id === openStage)) {
      openStage = (base.stages.find((s) => now >= s.from && now <= s.to) || base.stages[base.stages.length - 1]).id;
    }
    const due = dueMisses().length;
    const sums = ctx.overall();
    const k = tx().tools;
    const tip = k.hacks[Math.floor(Date.now() / 864e5) % k.hacks.length];
    const html = `
      <div class="home${fresh ? " is-fresh" : ""}">
        ${renderToday()}
        ${due ? `
          <button type="button" class="nd-row nd-miss" data-nd-section="review">
            <span><strong>${esc(u().missTitle)}</strong><span class="muted">${esc(u().missCount(due))}</span></span>${GO}
          </button>` : ""}
        <section class="way">
          <h2>${esc(u().stagesTitle)}</h2>
          ${renderRibbon()}
          <div class="card stage-steps" id="stageSteps">${renderStageSteps()}</div>
          <dl class="stats">
            ${Object.keys(sums).map((key) => `<div><dt>${esc(u().stats[key])}</dt><dd><bdi dir="ltr">${sums[key][0]}/${sums[key][1]}</bdi></dd></div>`).join("")}
          </dl>
        </section>
        <div class="side">
          <section id="favaid" class="card fav" tabindex="-1">
            <h2>${esc(u().nav.tools)}</h2>
            <p class="fav-tip"><strong>${mix(tip[0])}</strong> ${mix(tip[1])}</p>
            <ul>
              ${favTopics().map((f) => `<li><button type="button" class="nd-row" data-nd-fav="${f.id}"><span>${esc(f.title)}</span>${GO}</button></li>`).join("")}
            </ul>
          </section>
          <button type="button" class="nd-row nd-manhaj" data-nd-section="manhaj">
            <span><strong>${esc(u().nav.manhaj)}</strong><span class="muted">${esc(u().manhajSub)}</span></span>${GO}
          </button>
          <p class="muted nd-small">${esc(u().saved)}</p>
        </div>
      </div>`;
    fresh = false;
    return html;
  }

  /* Раскрывающаяся строка. key нужен, чтобы после перерисовки она осталась открытой */
  function more(key, title, body, kind, done) {
    return `
      <details class="nd-more" data-k="${esc(key)}">
        <summary>
          <span class="nd-more-t"><span class="${ctx.textCls(title)}">${esc(title)}</span>${kind ? `<span class="muted nd-small">${esc(kind)}</span>` : ""}</span>
          ${done ? '<span class="nd-tick" aria-hidden="true">✓</span>' : ""}${CHEVRON}
        </summary>
        <div class="nd-more-b">${body}</div>
      </details>`;
  }

  function renderExample(e, i) {
    const tr = e.tr && e.tr[lang()];
    return `
      <div class="nd-ex">
        <p class="ar nd-ex-s">${esc(e.s)}</p>
        ${e.ref ? `<span class="muted nd-small">${esc(u().quran)}, <bdi dir="ltr">${esc(e.ref)}</bdi></span>` : ""}
        ${tr ? `<p class="nd-ex-tr">${mix(tr)}</p>` : ""}
        ${e.irab ? `
          <details class="nd-irab" data-k="e-${i}">
            <summary>${esc(u().showIrab)}</summary>
            ${e.irab.map((l) => `<p class="ar">${esc(l)}</p>`).join("")}
          </details>` : ""}
      </div>`;
  }

  function renderReview() {
    if (!missList) { missList = dueMisses(); missAnswers = {}; }
    const qs = missList;
    const right = qs.filter((_, i) => missAnswers[i] === 0).length;
    const full = qs.length > 0 && Object.keys(missAnswers).length === qs.length;
    return `
      <div class="nd-day-top"><button type="button" class="btn btn-sm" data-nd-section="path">${esc(u().back)}</button></div>
      <section class="card">
        <h1>${esc(u().missTitle)}</h1>
        <p class="muted">${esc(qs.length ? u().missSub : u().missNone)}</p>
        ${qs.map((q, i) => renderQuestion(q, i, "r", missAnswers[i], true)).join("")}
        ${full ? `<div class="nd-score ${right === qs.length ? "is-right" : "is-wrong"}" role="status"><strong>${esc(u().score(right, qs.length))}</strong></div>` : ""}
      </section>`;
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
    const parts = STEP_PARTS[n];
    const of = (kind) => parts.flatMap(([id, x]) => [].concat(x[kind] || []).map((i) => [ctx.mod(id), i]));
    const L = ctx.labels();
    const drills = of("drills").map(([m, i]) => [m, m.tabs.drills[i]]);
    /* В день повторения устно спрашиваются все вопросы ступени */
    const stage = base.stages.find((x) => n >= x.from && n <= x.to);
    const recall = day.review
      ? r(stage.from, n).flatMap((k) => STEP_PARTS[k].flatMap(([id, x]) => (x.recall || []).map((i) => [ctx.mod(id), i])))
      : of("recall");
    const matn = parts.map(([id, x]) => (x.matn ? ctx.matn(ctx.mod(id), x.matn) + (stepsWith(id, "matn")[0] === n ? ctx.audio(id) : "") : "")).join("");
    const conds = of("cond").map(([m, i]) => m.tabs.rule.conditions[i]);
    const deeper = [
      ...of("sum").map(([m]) => more(`s-${m.id}`, L.restatementHeading, ctx.text(m.tabs.rule.restatement))),
      conds.length ? more("c", L.conditionsHeading, ctx.conditions(conds)) : "",
      ...of("gov").map(([m]) => more(`g-${m.id}`, L.governorHeading, ctx.text(m.tabs.rule.governor))),
      ...of("table").map(([m]) => more(`t-${m.id}`, m.tabs.rule.contrast.title, ctx.contrast(m.tabs.rule.contrast)))
    ].join("");
    const models = of("models").map(([m, i]) => m.tabs.models[i])
      .map((x) => more(`m-${x.id}`, x.sentence, ctx.model(x))).join("");
    return `
      <div class="nd-day-top">
        <button type="button" class="btn btn-sm" data-nd-day="0">${esc(u().back)}</button>
        <span class="nd-actions">
          <button type="button" class="btn btn-sm" id="openLegendBtn">${esc(L.colors)}</button>
          <button type="button" class="btn btn-sm" data-nd-fav="signs">${esc(u().nav.tools)}</button>
        </span>
      </div>
      ${ctx.legend()}
      <section class="card nd-day-head">
        ${renderPlate(day.ar)}
        <p class="nd-step-n">${esc(u().stepOf(n))}</p>
        <h1 id="nd-day-title" tabindex="-1"${lang() === "ar" ? ' class="sr-only"' : ""}>${mix(d.t)}</h1>
        <p><strong>${esc(u().goal)}:</strong> ${mix(d.goal)}</p>
      </section>
      ${warm.length ? `
        <section class="card">
          <h2>${esc(u().warm)}</h2>
          ${warm.map((q, i) => renderQuestion(q, i, "w", (warmAnswers[n] || {})[i], true)).join("")}
        </section>` : ""}
      ${matn ? `
        <section class="card">
          <h2>${esc(n === TOTAL ? u().textsTitle : u().matnTitle)}</h2>
          <div class="matn-box">${matn}</div>
        </section>` : ""}
      <section class="card">
        <h2>${esc(day.review ? u().check : u().rule)}</h2>
        <ul class="nd-points${day.review ? " is-check" : ""}">${d.p.map((p) => `<li>${mix(p)}</li>`).join("")}</ul>
        ${day.table ? `
          <div class="table-wrap"><table class="legend-table nd-table">
            <thead><tr>${day.table.h[lang()].map((h) => `<th>${mix(h)}</th>`).join("")}</tr></thead>
            <tbody>${day.table.r.map((r) => `<tr>${r.map((c) => `<td><span class="ar">${esc(c)}</span></td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>` : ""}
        ${deeper ? `<div class="nd-mores">${deeper}</div>` : ""}
      </section>
      ${day.ex && day.ex.length ? `
        <section class="card">
          <h2>${esc(u().ex)}</h2>
          ${day.ex.some((e) => e.irab) ? `<p class="muted nd-small">${esc(u().tryFirst)}</p>` : ""}
          ${day.ex.map((e, i) => renderExample(e, i)).join("")}
        </section>` : ""}
      ${models ? `
        <section class="card">
          <h2>${esc(u().models)}</h2>
          <div class="nd-mores">${models}</div>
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
      ${drills.length ? `
        <section class="card">
          <h2>${esc(u().drills)} <span class="nd-count">${esc(u().stageCount(drills.filter(([m, x]) => ctx.drillDone(m.id, x.id)).length, drills.length))}</span></h2>
          <div class="nd-mores">${drills.map(([m, x]) => more(`d-${x.id}`, x.sentence || x.prompt, ctx.drill(m, x), L[`${x.type}Badge`], ctx.drillDone(m.id, x.id))).join("")}</div>
        </section>` : ""}
      ${recall.length ? `
        <section class="card">
          <h2>${esc(L.recallHeading.replace(/ \(.*\)/, ""))} <span class="nd-count">${esc(u().stageCount(recall.filter(([m, i]) => ctx.recallDone(m.id, i)).length, recall.length))}</span></h2>
          ${recall.map(([m, i]) => ctx.recall(m, i)).join("")}
        </section>` : ""}
      <section class="card">
        <h2>${esc(u().task)}</h2>
        <p>${mix(d.task)}</p>
        <div class="nd-actions">
          ${isDone(n)
            ? `<span class="nd-done-msg" role="status">✓ ${esc(u().doneMsg)}</span><button type="button" class="btn btn-sm" data-nd-done="${n}">${esc(u().undo)}</button>`
            : full
              ? `<button type="button" class="btn btn-primary" data-nd-done="${n}">${esc(u().done)}</button>`
              : `<button type="button" class="btn btn-primary" data-nd-jump="${qs.findIndex((_, i) => ans[i] === undefined)}">${esc(u().left(qs.length - answered))}</button>`}
        </div>
        <div class="nd-mores">${more("notes", u().notes, `<textarea class="field-textarea" data-nd-notes="${n}" aria-label="${esc(u().notes)}" placeholder="${esc(u().notesHint)}">${esc(notes()[n] || "")}</textarea>`)}</div>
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
                ${l.here === "modules" ? `<button type="button" class="btn btn-sm" data-nd-section="path">${esc(m.openModules)}</button>` : ""}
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

  /* Темы «Фаваид»: открываются поверх главного экрана и поверх урока */
  function favTopics() {
    const k = tx().tools;
    return [
      { id: "hacks", title: k.hackTitle, html: () => `
        <dl class="nd-dl">${k.hacks.map(([a, b]) => `<dt>${mix(a)}</dt><dd>${mix(b)}</dd>`).join("")}</dl>` },
      { id: "algo", title: k.algoTitle, html: () => `
        <ol class="nd-algo">${k.algo.map(([a, b]) => `<li><strong>${mix(a)}</strong> ${mix(b)}</li>`).join("")}</ol>` },
      { id: "asks", title: k.askTitle, html: () => `
        <div class="table-wrap"><table class="legend-table nd-table">
        <thead><tr>${k.askHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${k.asks.map((q, i) => `<tr><td>${mix(q)}</td><td><span class="ar">${esc(ASKS[i][0])}</span></td><td><span class="ar nd-chip ${ASKS[i][1][0] ? `c-${ASKS[i][1][0]}` : ""}">${esc(ASKS[i][1][1])}</span></td></tr>`).join("")}</tbody>
        </table></div>` },
      { id: "signs", title: k.signTitle, html: () => `
        <div class="table-wrap"><table class="legend-table nd-table nd-signs">
        <thead><tr>${k.signHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${SIGNS.map(([c, name, rows]) => rows.map((r, i) => `<tr>${i === 0 ? `<td rowspan="${rows.length}"><span class="ar nd-chip c-${c}">${esc(name)}</span></td>` : ""}<td><span class="ar">${esc(r[0])}</span></td><td><span class="ar">${esc(r[1])}</span></td></tr>`).join("")).join("")}</tbody>
        </table></div>` },
      { id: "forms", title: k.formTitle, html: () => `
        <p class="muted">${esc(k.formIntro)}</p>
        <dl class="nd-dl">${k.forms.map(([a, b]) => `<dt>${esc(a)}</dt><dd><span class="ar nd-form">${esc(b)}</span></dd>`).join("")}</dl>` },
      { id: "errors", title: k.errTitle, html: () => `
        <ul class="nd-errs">${base.days.filter((d) => !d.review).map((d) => `
        <li><p>${mix(tx().days[d.n].err)}</p><button type="button" class="nd-link" data-nd-day="${d.n}">${esc(u().day(d.n))}: ${esc(dayTitle(d.n))}</button></li>`).join("")}</ul>` },
      { id: "gloss", title: k.glossTitle, html: () => `
        <div class="table-wrap"><table class="legend-table nd-table">
        <thead><tr>${k.glossHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${k.gloss.map((g) => `<tr><td><span class="ar">${esc(g[0])}</span></td><td>${esc(g[1])}</td><td>${mix(g[2])}</td></tr>`).join("")}</tbody>
        </table></div>` }
    ].filter((f) => f.id !== "gloss" || (lang() !== "ar" && k.gloss.length));
  }

  function favDialog() {
    let box = document.getElementById("favDialog");
    if (!box) {
      box = document.createElement("dialog");
      box.id = "favDialog";
      box.className = "fav-dialog";
      box.setAttribute("aria-labelledby", "favTitle");
      box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
      window.addEventListener("popstate", () => box.close());
      document.body.append(box);
    }
    return box;
  }

  function openFav(id) {
    const box = favDialog();
    const topics = favTopics();
    const cur = topics.find((f) => f.id === id) || topics[0];
    box.innerHTML = `
      <div class="fav-head">
        <h2 id="favTitle">${esc(u().nav.tools)}</h2>
        <button type="button" class="btn btn-sm" data-fav-close>${esc(u().close)}</button>
      </div>
      <div class="fav-tabs">
        ${topics.map((f) => `<button type="button" data-fav-topic="${f.id}" aria-pressed="${f === cur}">${esc(f.title)}</button>`).join("")}
      </div>
      <div class="fav-body nd${lang() === "ar" ? " nd-rtl" : ""}" tabindex="-1">${cur.html()}</div>`;
    box.querySelectorAll(".ar").forEach((el) => { el.lang = "ar"; el.dir = "rtl"; });
    box.querySelector("[data-fav-close]").onclick = () => box.close();
    box.querySelectorAll("[data-fav-topic]").forEach((b) => {
      b.onclick = () => {
        openFav(b.getAttribute("data-fav-topic"));
        box.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      };
    });
    box.querySelectorAll("[data-nd-day]").forEach((b) => {
      b.onclick = () => { box.close(); goToDay(Number(b.getAttribute("data-nd-day"))); };
    });
    if (!box.open) box.showModal();
    const tabs = box.querySelector(".fav-tabs");
    centerIn(tabs, tabs.querySelector('[aria-pressed="true"]'), false);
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
      collectOldMisses();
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
    else if (s === "review") html = renderReview();
    else {
      const open = Number(st().open);
      html = open >= 1 && open <= TOTAL ? renderDay(open) : renderPath();
    }
    return `<div class="stack nd ${lang() === "ar" ? "nd-rtl" : ""}">${html}</div>`;
  }

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ставит элемент посередине ленты, не двигая саму страницу */
  function centerIn(strip, el, smooth) {
    const a = strip.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    strip.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: smooth && !calm() ? "smooth" : "instant" });
  }

  function goToDay(n) {
    st().open = n;
    if (n) openStage = base.stages.find((x) => n >= x.from && n <= x.to).id;
    ctx.go("path");
    toTop();
    const h = document.getElementById("nd-day-title");
    if (h) h.focus({ preventScroll: true });
  }

  function bindDays(root) {
    root.querySelectorAll("[data-nd-day]").forEach((b) => {
      b.onclick = () => goToDay(Number(b.getAttribute("data-nd-day")));
    });
  }

  function bindRibbon(root) {
    const ribbon = root.querySelector(".ribbon");
    if (!ribbon) return;
    centerIn(ribbon, ribbon.querySelector('[aria-pressed="true"]'), false);
    ribbon.querySelectorAll("[data-nd-stage]").forEach((b) => {
      b.onclick = () => {
        openStage = Number(b.getAttribute("data-nd-stage"));
        ribbon.querySelectorAll("[data-nd-stage]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        centerIn(ribbon, b, true);
        const box = document.getElementById("stageSteps");
        box.innerHTML = renderStageSteps();
        box.classList.add("is-switching");
        box.querySelectorAll(".ar").forEach((el) => { el.lang = "ar"; el.dir = "rtl"; });
        bindDays(box);
      };
    });
  }

  function toTop() {
    window.scrollTo(0, 0);
  }

  function bind() {
    const root = document.getElementById("appRoot");
    root.querySelectorAll("[data-nd-section]").forEach((b) => {
      b.onclick = () => {
        const k = b.getAttribute("data-nd-section");
        if (k === "path") { st().open = 0; openStage = null; }
        if (k === "review") missList = null;
        ctx.go(k);
        toTop();
      };
    });
    bindDays(root);
    bindRibbon(root);
    root.querySelectorAll("[data-nd-fav]").forEach((b) => {
      b.onclick = () => openFav(b.getAttribute("data-nd-fav"));
    });
    const fav = document.getElementById("favaid");
    if (scrollToFav && fav) {
      scrollToFav = false;
      requestAnimationFrame(() => { fav.scrollIntoView(); fav.focus({ preventScroll: true }); });
    }
    root.querySelectorAll("[data-nd-answer]").forEach((b) => {
      b.onclick = () => {
        const [group, idx, opt] = b.getAttribute("data-nd-answer").split(":");
        const n = Number(st().open);
        const review = group === "r";
        const q0 = (review ? missList : group === "w" ? warmFor(n) : questionsFor(n))[idx];
        const store = review ? missAnswers : group === "w" ? (warmAnswers[n] = warmAnswers[n] || {}) : (st().quiz[n] = st().quiz[n] || {});
        if (store[idx] !== undefined) return;
        store[idx] = Number(opt);
        if (store[idx] !== 0) addMiss(q0);
        else if (review) {
          const key = `${q0.d}:${q0.i}`;
          const s = ((miss()[key] || {}).s || 0) + 1;
          if (s < REPEAT_DAYS.length) miss()[key] = { s, due: inDays(REPEAT_DAYS[s]) };
          else delete miss()[key];
        }
        if (review) {
          const dates = ctx.state().activeDates || [];
          if (!dates.includes(inDays(0))) ctx.state().activeDates = [...dates, inDays(0)];
        }
        keepOpen(() => ctx.go(review ? "review" : "path"));
        const q = document.getElementById(`nd-${group}-${idx}`);
        if (q) q.focus({ preventScroll: true });
      };
    });
    root.querySelectorAll("[data-nd-notes]").forEach((el) => {
      el.oninput = () => { notes()[el.getAttribute("data-nd-notes")] = el.value; ctx.save(); };
    });
    root.querySelectorAll("[data-nd-reset]").forEach((b) => {
      b.onclick = () => {
        delete st().quiz[b.getAttribute("data-nd-reset")];
        keepOpen(() => ctx.go("path"));
        const q = document.getElementById("nd-q-0");
        if (q) { q.scrollIntoView({ block: "center" }); q.focus({ preventScroll: true }); }
      };
    });
    root.querySelectorAll("[data-nd-jump]").forEach((b) => {
      b.onclick = () => {
        const q = document.getElementById(`nd-q-${b.getAttribute("data-nd-jump")}`);
        q.scrollIntoView({ block: "center" });
        q.focus({ preventScroll: true });
      };
    });
    root.querySelectorAll("[data-nd-done]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nd-done");
        if (st().done[n]) delete st().done[n];
        else {
          st().done[n] = dateKey(new Date());
          openStage = null;
          ctx.celebrate(u().doneMsg);
        }
        keepOpen(() => ctx.go("path"));
      };
    });
  }

  /* Перерисовка не должна закрывать раскрытое, сдвигать страницу и терять фокус клавиатуры */
  function keepOpen(fn) {
    const all = () => [...document.querySelectorAll("#appRoot details[data-k]")];
    const open = new Set(all().filter((d) => d.open).map((d) => d.dataset.k));
    const y = window.scrollY;
    const at = document.activeElement;
    const sel = [...at.attributes].filter((a) => a.name.startsWith("data-") && a.name !== "data-k")
      .map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join("");
    fn();
    all().forEach((d) => { d.open = open.has(d.dataset.k); });
    window.scrollTo(0, y);
    const back = sel && document.activeElement === document.body && document.querySelector(`#appRoot ${sel}`);
    if (back) back.focus({ preventScroll: true });
  }

  window.NahwDays = {
    parts: STEP_PARTS,
    init(c) { ctx = c; },
    load, render, bind, streak, keepOpen,
    showFavaid() { scrollToFav = true; },
    today: () => dateKey(new Date()),
    /* Шаги, которые считаются вместе с упражнениями этой части */
    steps: (mod) => (base ? base.days.filter((d) => d.mod === mod) : []).map((d) => ({ n: d.n, done: isDone(d.n) })),
    firstStep: (modId) => stepsWith(modId, "matn")[0] || 0,
    openStep: () => (st().open >= 1 && st().open <= TOTAL ? Number(st().open) : 0),
    setOpenStep(n) { st().open = Number.isInteger(n) && n >= 1 && n <= TOTAL ? n : 0; missList = null; },
    openTitle() {
      if (!base || !tx()) return "";
      const k = ctx.section();
      if (k === "path") return this.openStep() ? `${u().day(this.openStep())}: ${dayTitle(this.openStep())}` : "";
      return k === "review" ? u().missTitle : u().nav[k];
    }
  };
})();
