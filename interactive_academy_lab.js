// ==========================================================================
// INTERACTIVE ACADEMY LAB:
// 1) Interactive Syllogism Builder (S, P, M) + Mood Checker (A/E/I/O)
// 2) "Fix the Error" Syllogism Trainer
// 3) Interactive Hifz (Memorization) Flip Cards (Al-Sullam al-Munawwaraq & Matns)
// ==========================================================================

(function () {
  "use strict";

  const HIFZ_STORAGE_KEY = "islamic_academy_hifz_mastery_v1";

  const TERM_META = {
    M: { code: "M", ar: "الحد الأوسط", ru: "Средний термин" },
    S: { code: "S", ar: "الحد الأصغر", ru: "Меньший термин (подлежащее вывода)" },
    P: { code: "P", ar: "الحد الأكبر", ru: "Больший термин (сказуемое вывода)" }
  };

  const FIGURES_INFO = {
    1: {
      nameAr: "الشكل الأول",
      nameRu: "1-я фигура (естественная / البديهي)",
      pattern: ["S", "M", "M", "P"],
      ruleAr: "الحد الأوسط (M) محمولٌ في الصغرى وموضوعٌ في الكبرى.",
      ruleRu: "Средний термин (M) — сказуемое в меньшей посылке и подлежащее в большей.",
      conditionsAr: "شروط إنتاجه: إيجاب الصغرى + كلية الكبرى.",
      conditionsRu: "Условия продуктивности: меньшая посылка утвердительная, большая — общая.",
      exampleAr: "العالم (S) متغيّر (M) + وكل متغيّر (M) حادث (P) ← العالم (S) حادث (P).",
      exampleRu: "Мир (S) изменчив (M) + Всё изменчивое (M) возникло во времени (P) → Мир (S) возник во времени (P)."
    },
    2: {
      nameAr: "الشكل الثاني",
      nameRu: "2-я фигура",
      pattern: ["S", "M", "P", "M"],
      ruleAr: "الحد الأوسط (M) محمولٌ في كلتا المقدمتين (الصغرى والكبرى).",
      ruleRu: "Средний термин (M) является сказуемым в обеих посылках.",
      conditionsAr: "شروط إنتاجه: اختلاف المقدمتين بالإيجاب والسلب + كلية الكبرى.",
      conditionsRu: "Условия продуктивности: посылки различаются по качеству (+ / −) и большая посылка общая.",
      exampleAr: "كل إنسان (S) ناطق (M) + ولا شيء من الحجر (P) بناطق (M) ← لا شيء من الإنسان (S) بحجر (P).",
      exampleRu: "Всякий человек (S) разумен (M) + Ни один камень (P) не разумен (M) → Ни один человек (S) не камень (P)."
    },
    3: {
      nameAr: "الشكل الثالث",
      nameRu: "3-я фигура",
      pattern: ["M", "S", "M", "P"],
      ruleAr: "الحد الأوسط (M) موضوعٌ في كلتا المقدمتين (الصغرى والكبرى).",
      ruleRu: "Средний термин (M) является подлежащим в обеих посылках.",
      conditionsAr: "شروط إنتاجه: إيجاب الصغرى + كلية إحدى المقدمتين (والنتيجة دائماً جزئية).",
      conditionsRu: "Условия продуктивности: меньшая посылка утвердительная, хотя бы одна посылка общая (вывод всегда частный).",
      exampleAr: "كل إنسان (M) حيوان (S) + وكل إنسان (M) ناطق (P) ← بعض الحيوان (S) ناطق (P).",
      exampleRu: "Всякий человек (M) — живое существо (S) + Всякий человек (M) разумен (P) → Некоторые живые существа (S) разумны (P)."
    },
    4: {
      nameAr: "الشكل الرابع",
      nameRu: "4-я фигура (الأبعد عن الطبع)",
      pattern: ["M", "S", "P", "M"],
      ruleAr: "الحد الأوسط (M) موضوعٌ في الصغرى ومحمولٌ في الكبرى (عكس الشكل الأول).",
      ruleRu: "Средний термин (M) — подлежащее в меньшей посылке и сказуемое в большей (обратно 1-й фигуре).",
      conditionsAr: "شروط إنتاجه: عدم اجتماع الخسّتين (السلب والجزئية) في مقدمة أو مقدمتين إلا في «جزئية موجبة صغرى + كلية سالبة كبرى».",
      conditionsRu: "Условия продуктивности: сложные ограничения по качеству и количеству (5 продуктивных модусов).",
      exampleAr: "كل إنسان (M) حيوان (S) + وكل ناطق (P) إنسان (M) ← بعض الحيوان (S) ناطق (P).",
      exampleRu: "Всякий человек (M) — живое существо (S) + Всякое разумное (P) — человек (M) → Некоторые живые существа (S) разумны (P)."
    }
  };

  // Classical valid moods keyed as `${fig}:${minor}${major}${conclusion}`
  // Note: Arabic tradition lists Minor (الصغرى) first, then Major (الكبرى), then Conclusion (النتيجة).
  const VALID_MOODS = {
    "1:AAA": { name: "Barbara (الضرب الأول)", ar: "صغرى كلية موجبة + كبرى كلية موجبة ← كلية موجبة" },
    "1:AEA": null,
    "1:AEE": { name: "Celarent (الضرب الثاني)", ar: "صغرى كلية موجبة + كبرى كلية سالبة ← كلية سالبة" },
    "1:IAI": { name: "Darii (الضرب الثالث)", ar: "صغرى جزئية موجبة + كبرى كلية موجبة ← جزئية موجبة" },
    "1:IEO": { name: "Ferio (الضرب الرابع)", ar: "صغرى جزئية موجبة + كبرى كلية سالبة ← جزئية سالبة" },

    "2:AEE": { name: "Camestres (الضرب الأول)", ar: "صغرى كلية موجبة + كبرى كلية سالبة ← كلية سالبة" },
    "2:EAE": { name: "Cesare (الضرب الثاني)", ar: "صغرى كلية سالبة + كبرى كلية موجبة ← كلية سالبة" },
    "2:IEO": { name: "Festino (الضرب الثالث)", ar: "صغرى جزئية موجبة + كبرى كلية سالبة ← جزئية سالبة" },
    "2:OAO": { name: "Baroco (الضرب الرابع)", ar: "صغرى جزئية سالبة + كبرى كلية موجبة ← جزئية سالبة" },

    "3:AAI": { name: "Darapti (الضرب الأول)", ar: "كلية موجبة + كلية موجبة ← جزئية موجبة" },
    "3:AEO": { name: "Felapton (الضرب الثاني)", ar: "كلية موجبة + كلية سالبة ← جزئية سالبة" },
    "3:IAI": { name: "Datisi (الضرب الثالث)", ar: "جزئية موجبة + كلية موجبة ← جزئية موجبة" },
    "3:AII": { name: "Disamis (الضرب الرابع)", ar: "كلية موجبة + جزئية موجبة ← جزئية موجبة" },
    "3:IEO": { name: "Ferison (الضرب الخامس)", ar: "جزئية موجبة + كلية سالبة ← جزئية سالبة" },
    "3:AOO": { name: "Bocardo (الضرب السادس)", ar: "كلية موجبة + جزئية سالبة ← جزئية سالبة" },

    "4:AAI": { name: "Bamalip (الضرب الأول)", ar: "كلية موجبة + كلية موجبة ← جزئية موجبة" },
    "4:AII": { name: "Dimatis (الضرب الثاني)", ar: "كلية موجبة + جزئية موجبة ← جزئية موجبة" },
    "4:EAE": { name: "Camenes (الضرب الثالث)", ar: "كلية سالبة + كلية موجبة ← كلية سالبة" },
    "4:AEO": { name: "Fesapo (الضرب الرابع)", ar: "كلية موجبة + كلية سالبة ← جزئية سالبة" },
    "4:IEO": { name: "Fresison (الضرب الخامس)", ar: "جزئية موجبة + كلية سالبة ← جزئية سالبة" }
  };

  const FLAWED_SYLLOGISMS = [
    {
      id: "err_undistributed_m",
      minorAr: "الصغرى: كل إنسانٍ حيوانٌ.",
      majorAr: "الكبرى: وكل فرسٍ حيوانٌ.",
      conclusionAr: "النتيجة المزعومة: كل إنسانٍ فرسٌ!",
      ruSummary: "Все люди — животные. Все лошади — животные. → Все люди — лошади!",
      options: [
        "عدم استغراق الحد الأوسط (اجتماع موجبتين في الشكل الثاني) / Нераспределённый средний термин",
        "لا إنتاج من سالبتين / Две отрицательные посылки",
        "لا إنتاج من جزئيتين / Две частные посылки",
        "النتيجة سالبة مع أن المقدمتين موجبتان / Отрицательный вывод при утвердительных посылках"
      ],
      correctIdx: 0,
      explainAr: "الحد الأوسط «حيوان» محمولٌ في كلتا المقدمتين (الشكل الثاني)، وكلتاهما موجبة؛ فلم يُستغرق الحد الأوسط في أي مقدمة، وشرط الشكل الثاني اختلاف المقدمتين بالإيجاب والسلب.",
      explainRu: "Это 2-я фигура, где обе посылки утвердительные. Средний термин «животное» не распределён ни в одной посылке — связь между крайними терминами не доказана.",
      fixAr: "التصحيح (Cesare): كل إنسان ناطق + ولا شيء من الفرس بناطق ← لا شيء من الإنسان بفرس."
    },
    {
      id: "err_two_negatives",
      minorAr: "الصغرى: لا شيء من الحجر بإنسان.",
      majorAr: "الكبرى: ولا شيء من الإنسان بفرس.",
      conclusionAr: "النتيجة المزعومة: لا شيء من الحجر بفرس.",
      ruSummary: "Ни один камень не человек. Ни один человек не лошадь. → Ни один камень не лошадь.",
      options: [
        "النتيجة كلية مع أن الصغرى جزئية / Общий вывод из частной посылки",
        "لا إنتاج من سالبتين / Из двух отрицательных посылок ничего не следует",
        "الحد الأوسط غير موجود في الصغرى / Средний термин отсутствует в меньшей посылке",
        "المقدمة الكبرى جزئية في الشكل الأول / Частная большая посылка в 1-й фигуре"
      ],
      correctIdx: 1,
      explainAr: "قاعدة كلية في القياس: «لا إنتاج من سالبتين»؛ لأن سلب الوسط عن الطرفين لا يثبت بينهما نفياً ولا إثباتاً (ولو صدقت النتيجة بالاتفاق كما هنا، فالصورة باطلة منطقياً).",
      explainRu: "Общее правило силлогизма: из двух отрицательных посылок достоверный вывод невозможен, даже если заключение случайно истинно по факту.",
      fixAr: "التصحيح: اجعل الصغرى موجبة في الشكل الأول (Celarent): كل حجر جماد + ولا شيء من الجماد بفرس ← لا شيء من الحجر بفرس."
    },
    {
      id: "err_two_particulars",
      minorAr: "الصغرى: بعض الحيوان إنسان.",
      majorAr: "الكبرى: وبعض الحيوان فرس.",
      conclusionAr: "النتيجة المزعومة: بعض الإنسان فرس!",
      ruSummary: "Некоторые животные — люди. Некоторые животные — лошади. → Некоторые люди — лошади!",
      options: [
        "لا إنتاج من سالبتين / Две отрицательные посылки",
        "لا إنتاج من جزئيتين / Из двух частных посылок вывод не следует",
        "الحد الأكبر في غير موضعه / Больший термин не на месте",
        "النتيجة تتبع أخس المقدمتين / Вывод следует за более слабой посылкой"
      ],
      correctIdx: 1,
      explainAr: "من القواعد العامة للقياس: «لا إنتاج من جزئيتين»، لأن البعض المذكور في الصغرى قد يكون غير البعض المذكور في الكبرى فلا يتحقق تكرر الوسط على فرد واحد.",
      explainRu: "Из двух частных посылок нельзя сделать вывод: «некоторые животные» в первой посылке и во второй могут относиться к разным группам.",
      fixAr: "التصحيح (الشكل الثالث — Datisi): بعض الحيوان إنسان + وكل حيوان حساس ← بعض الإنسان حساس."
    },
    {
      id: "err_fig1_neg_minor",
      minorAr: "الصغرى: لا شيء من الفرس بإنسان.",
      majorAr: "الكبرى: وكل إنسان حيوان.",
      conclusionAr: "النتيجة المزعومة: لا شيء من الفرس بحيوان!",
      ruSummary: "Ни одна лошадь не человек. Всякий человек — животное. → Ни одна лошадь не животное!",
      options: [
        "اختلال شرط الشكل الأول: الصغرى سالبة وليست موجبة / Отрицательная меньшая посылка в 1-й фигуре",
        "لا إنتاج من جزئيتين / Две частные посылки",
        "لا إنتاج من سالبتين / Две отрицательные посылки",
        "المقدمة الكبرى غير كلية / Большая посылка не общая"
      ],
      correctIdx: 0,
      explainAr: "في الشكل الأول يشترط «إيجاب الصغرى وكلية الكبرى». هنا الصغرى سالبة، فلا يندرج الأصغر (الفرس) تحت الأوسط (الإنسان) حتى يسري إليه حكم الكبرى.",
      explainRu: "В 1-й фигуре меньшая посылка обязана быть утвердительной, иначе меньший термин не попадает под объём среднего термина.",
      fixAr: "التصحيح (Celarent): كل إنسان ناطق + ولا شيء من الناطق بحجر ← لا شيء من الإنسان بحجر."
    },
    {
      id: "err_fig1_part_major",
      minorAr: "الصغرى: كل إنسان حيوان.",
      majorAr: "الكبرى: وبعض الحيوان أبيض.",
      conclusionAr: "النتيجة المزعومة: بعض الإنسان أبيض.",
      ruSummary: "Всякий человек — животное. Некоторые животные белые. → Некоторые люди белые.",
      options: [
        "لا إنتاج من سالبتين / Две отрицательные посылки",
        "اختلال شرط الشكل الأول: الكبرى جزئية وليست كلية / Частная большая посылка в 1-й фигуре",
        "الشكل غير صحيح لأن الحد الأوسط مفقود / Отсутствует средний термин",
        "النتيجة سالبة بغير موجب / Безосновательно отрицательный вывод"
      ],
      correctIdx: 1,
      explainAr: "يشترط في الشكل الأول «كلية الكبرى» حتى يشمل الحكم جميع أفراد الحد الأوسط (الحيوان) فيتعدى إلى الأصغر (الإنسان).",
      explainRu: "В 1-й фигуре большая посылка должна быть общей; частная большая посылка не гарантирует, что признак относится именно к меньшей группе.",
      fixAr: "التصحيح (Barbara): كل إنسان حيوان + وكل حيوان حساس ← كل إنسان حساس."
    },
    {
      id: "err_strong_conclusion",
      minorAr: "الصغرى: بعض المعدن ذهب.",
      majorAr: "الكبرى: وكل ذهب نفيس.",
      conclusionAr: "النتيجة المزعومة: كل معدن نفيس!",
      ruSummary: "Некоторые металлы — золото. Всё золото ценно. → Все металлы ценны!",
      options: [
        "لا إنتاج من جزئيتين / Две частные посылки",
        "النتيجة خالفت قاعدة «النتيجة تتبع أخسّ المقدمتين» (جزئية لا كلية) / Вывод слишком общий (нарушено правило слабейшей посылки)",
        "الصغرى سالبة في الشكل الأول / Отрицательная меньшая посылка",
        "الحد الأوسط غير مكرر / Средний термин не повторяется"
      ],
      correctIdx: 1,
      explainAr: "المقدمتان صحيحتان في الشكل الأول (ضرب Darii)، لكن الصغرى جزئية؛ والنتيجة تتبع أخسّ المقدمتين في الكم والكيف، فيجب أن تكون جزئية: «بعض المعدن نفيس» لا «كل معدن».",
      explainRu: "Посылки верны (1-я фигура, Darii), но вывод обязан следовать за более слабой (частной) посылкой: «Некоторые металлы ценны», а не «Все металлы».",
      fixAr: "التصحيح (Darii): بعض المعدن ذهب + وكل ذهب نفيس ← بعض المعدن نفيس."
    }
  ];

  const HIFZ_DECKS = {
    sullam: {
      label: "📜 السلم المنورق (المنطق)",
      cards: [
        {
          id: "sul_1",
          topic: "التصور والتصديق",
          front: "إِدْرَاكُ مُفْرَدٍ تَصَوُّرًا عُلِمْ ...",
          back: "... وَدَرْكُ نِسْبَةٍ بِتَصْدِيقٍ وُسِمْ",
          explainAr: "التصور هو إدراك المفرد بلا حكم، والتصديق هو إدراك النسبة مع الحكم عليها بالإيجاب أو السلب.",
          explainRu: "Тасаввур — постижение единичного понятия без суждения; тасдик — постижение связи (суждения) с утверждением или отрицанием."
        },
        {
          id: "sul_2",
          topic: "الدلالة اللفظية الوضعية",
          front: "دَلَالَةُ اللَّفْظِ عَلَى مَا وَافَقَهْ ...",
          back: "... يَدْعُونَهَا دَلَالَةَ الْمُطَابَقَهْ — وَجُزْئِهِ تَضَمُّنًا وَمَا لَزِمْ ... فَهْوَ الْتِزَامٌ إِنْ بِعَقْلٍ الْتُزِمْ",
          explainAr: "دلالة اللفظ على تمام المعنى مطابقة، وعلى جزئه تضمن، وعلى لازمه الذهني التزام.",
          explainRu: "Три вида словесного указания: мутабака (полное значение), тадаммун (часть значения), ильтизам (необходимое мысленное следствие)."
        },
        {
          id: "sul_3",
          topic: "الكليات الخمس",
          front: "وَالْكُلِّيَّاتُ خَمْسَةٌ دُونَ انْتِقَاصْ ...",
          back: "... جِنْسٌ وَفَصْلٌ عَرَضٌ نَوْعٌ وَخَاصْ",
          explainAr: "الكليات الخمس: الذاتيات الثلاث (الجنس، النوع، الفصل) والعرضيان (الخاصة، العرض العام).",
          explainRu: "Пять универсалий (куллият): род (джинс), вид (нау‘), видовое отличие (фасл), собственный признак (хасса), общий акцидентальный признак (‘арад ‘амм)."
        },
        {
          id: "sul_4",
          topic: "شروط المعرِّف (الحد)",
          front: "وَشَرْطُ كُلٍّ أَنْ يُرَى مُطَّرِدَا ...",
          back: "... مُنْعَكِسًا وَظَاهِرًا لَا أَبْعَدَا",
          explainAr: "يشترط في التعريف أن يكون جامعاً (منعكساً) مانعاً (مطّرداً) وأوضح من المعرَّف.",
          explainRu: "Условия верного определения: оно должно охватывать всё определяемое (джами‘), исключать всё чужое (мани‘) и быть яснее определяемого."
        },
        {
          id: "sul_5",
          topic: "تعريف القضية",
          front: "مَا احْتَمَلَ الصِّدْقَ لِذَاتِهِ جَرَى ...",
          back: "... بَيْنَهُمُ قَضِيَّةً وَخَبَرَا",
          explainAr: "القضية (الخبر) قولٌ يحتمل الصدق والكذب لذاته، وتنقسم إلى حملية وشرطية.",
          explainRu: "Суждение (кадийя) — высказывание, которое по своей сути может быть истинным или ложным; делится на атрибутивное (хамлийя) и условное (шартийя)."
        },
        {
          id: "sul_6",
          topic: "تعريف القياس",
          front: "إِنَّ الْقِيَاسَ مِنْ قَضَايَا صُوِّرَا ...",
          back: "... مُسْتَلْزِمًا بِالذَّاتِ قَوْلًا آخَرَا",
          explainAr: "القياس قول مؤلف من قضيتين فأكثر متى سُلّمتا لزم عنهما لذاتهما قولٌ آخر (النتيجة).",
          explainRu: "Силлогизм (кияс) — рассуждение из посылок, из принятия которых само по себе с необходимостью вытекает новое суждение (вывод)."
        },
        {
          id: "sul_7",
          topic: "ترتيب الأشكال الأربعة",
          front: "حَمْلٌ بِصُغْرَى وَضْعُهُ بِكُبْرَى ...",
          back: "... يُدْعَى بِشَكْلٍ أَوَّلٍ وَيُدْرَى — وَحَمْلُهُ فِي الْكُلِّ ثَانِيًا عُرِفْ ... وَوَضْعُهُ فِي الْكُلِّ ثَالِثًا أُلِفْ — وَرَابِعُ الْأَشْكَالِ عَكْسُ الْأَوَّلِ",
          explainAr: "ضابط الأشكال الأربعة بحسب موقع الحد الأوسط (M) في الصغرى والكبرى.",
          explainRu: "Мнемоническое правило 4 фигур силлогизма по положению среднего термина M: 1-я (S–M, M–P), 2-я (S–M, P–M), 3-я (M–S, M–P), 4-я (M–S, P–M)."
        },
        {
          id: "sul_8",
          topic: "شرط إنتاج الشكل الأول",
          front: "فَشَرْطُ الِاوَّلِ إِيجَابُ الصُّغْرَى ...",
          back: "... وَأَنْ تُرَى كُلِّيَّةً ذِي الْكُبْرَى",
          explainAr: "لا ينتج الشكل الأول إلا بشرطين: أن تكون الصغرى موجبة، وأن تكون الكبرى كلية.",
          explainRu: "Два условия продуктивности 1-й фигуры: утвердительность меньшей посылки и общность большей посылки."
        },
        {
          id: "sul_9",
          topic: "تبعية النتيجة لأخسّ المقدمتين",
          front: "وَتَتْبَعُ النَّتِيجَةُ الْأَخَسَّ مِنْ ...",
          back: "... تِلْكَ الْمُقَدِّمَاتِ هَكَذَا زُكِنْ",
          explainAr: "إذا كانت إحدى المقدمتين سالبة كانت النتيجة سالبة، وإذا كانت إحداهما جزئية كانت النتيجة جزئية.",
          explainRu: "Вывод всегда следует за «слабейшей» посылкой: если есть отрицательная посылка — вывод отрицательный; если частная — вывод частный."
        },
        {
          id: "sul_10",
          topic: "شروط الشكل الثاني",
          front: "وَالثَّانِ أَنْ يَخْتَلِفَا فِي الْكَيْفِ مَعْ ...",
          back: "... كُلِّيَّةِ الْكُبْرَى لَهُ شَرْطٌ وَقَعْ",
          explainAr: "شرط الشكل الثاني: اختلاف المقدمتين بالإيجاب والسلب، وكلية الكبرى.",
          explainRu: "Условия 2-й фигуры: различие посылок по качеству (одна утвердительная, другая отрицательная) и общность большей посылки."
        }
      ]
    },
    alfiyyah: {
      label: "📖 ألفية ابن مالك (النحو)",
      cards: [
        {
          id: "alf_1",
          topic: "الكلام وما يتألف منه",
          front: "كَلَامُنَا لَفْظٌ مُفِيدٌ كَاسْتَقِمْ ...",
          back: "... وَاسْمٌ وَفِعْلٌ ثُمَّ حَرْفٌ الْكَلِمْ",
          explainAr: "الكلام عند النحاة هو اللفظ المفيد فائدة يحسن السكوت عليها، وأقسام الكلم ثلاثة: اسم وفعل وحرف.",
          explainRu: "Речь (калам) — осмысленное высказывание (например: «иди прямо»); слова делятся на имя, глагол и частицу."
        },
        {
          id: "alf_2",
          topic: "علامات الاسم",
          front: "بِالْجَرِّ وَالتَّنْوِينِ وَالنِّدَا وَأَلْ ...",
          back: "... وَمُسْنَدٍ لِلِاسْمِ تَمْيِيزٌ حَصَلْ",
          explainAr: "يمتاز الاسم بخمس علامات: الجر، والتنوين، والنداء، ودخول «أل»، والإسناد إليه.",
          explainRu: "Пять признаков имени: родительный падеж (джарр), танвин, звательная форма, артикль «аль» и способность быть подлежащим (иснад)."
        },
        {
          id: "alf_3",
          topic: "المعرب والمبني",
          front: "وَالِاسْمُ مِنْهُ مُعْرَبٌ وَمَبْنِي ...",
          back: "... لِشَبَهٍ مِنَ الْحُرُوفِ مُدْنِي",
          explainAr: "الأصل في الأسماء الإعراب، ولا يُبنى منها إلا ما أشبه الحرف شبهاً قريباً.",
          explainRu: "Имена по основе склоняемы (му‘раб), а неизменяемы (мабни) лишь те, что близки по свойствам к частицам."
        },
        {
          id: "alf_4",
          topic: "المبتدأ والخبر",
          front: "مُبْتَدَأٌ زَيْدٌ وَعَاذِرٌ خَبَرْ ...",
          back: "... إِنْ قُلْتَ زَيْدٌ عَاذِرٌ مَنِ اعْتَذَرْ",
          explainAr: "المبتدأ هو الاسم المرفوع العاري عن العوامل اللفظية للإسناد، والخبر هو الجزء المتمّ الفائدة.",
          explainRu: "Мубтада — подлежащее именного предложения, хабар — сказуемое, завершающее смысл."
        }
      ]
    },
    fiqh: {
      label: "⚖️ اللباب والقواعد الفقهية",
      cards: [
        {
          id: "fiq_1",
          topic: "انعقاد البيع (القدوري)",
          front: "الْبَيْعُ يَنْعَقِدُ بِالْإِيجَابِ وَالْقَبُولِ ...",
          back: "... إِذَا كَانَا بِلَفْظِ الْمَاضِي (اللباب ج ٢، ص ٣)",
          explainAr: "ينعقد البيع بالإيجاب والقبول الدالَّين على التمليك في الحال كلفظ الماضي، وينعقد كذلك بالتعاطي.",
          explainRu: "Купля-продажа заключается через оферту (иджаб) и акцепт (кабуль) в форме прошедшего времени (или фактической передачей — та‘ати)."
        },
        {
          id: "fiq_2",
          topic: "قاعدة العقود (القاعدة ٢)",
          front: "الْعِبْرَةُ فِي الْعُقُودِ لِلْمَقَاصِدِ وَالْمَعَانِي ...",
          back: "... لَا لِلْأَلْفَاظِ وَالْمَبَانِي",
          explainAr: "يُحكم على العقد بحقيقته ومقصوده لا بمجرد اسمه اللفظي؛ كالهبة بشرط العوض فهي بيع معنىً.",
          explainRu: "В договорах решающее значение имеют смысл и намерение, а не формальные слова."
        },
        {
          id: "fiq_3",
          topic: "اليقين والشك (القاعدة ٣)",
          front: "الْيَقِينُ لَا يَزُولُ ...",
          back: "... بِالشَّكِّ",
          explainAr: "ما ثبت بيقين كالطهارة أو الملك أو بقاء الذمة لا يرتفع بمجرد الشك الطارئ.",
          explainRu: "Достоверное (якин) не устраняется сомнением (шакк)."
        },
        {
          id: "fiq_4",
          topic: "ترتيب الخيارات (اللباب ج ٢، ص ١٢)",
          front: "لماذا رتّب القدوري: خيار الشرط ← خيار الرؤية ← خيار العيب؟",
          back: "خيار الشرط يمنع ابتداء الحكم، وخيار الرؤية يمنع تمامه، وخيار العيب يمنع اللزوم.",
          explainAr: "التدرج المنطقي عند الحنفية من أقوى الخيارات أثراً في العقد إلى أدناها.",
          explainRu: "Последовательность хияров у ханафитов: условие препятствует началу действия, осмотр — завершению, порок — обязательности."
        }
      ]
    }
  };

  // ====== STATE ======
  const labState = {
    activeTool: "syllogism", // syllogism | error | hifz
    targetFigure: 1, // 1..4 or 0 (free)
    selectedTerm: null, // for tap-to-place on mobile
    slots: { minorSubj: null, minorPred: null, majorSubj: null, majorPred: null },
    mood: { minor: "A", major: "A", conc: "A" },
    errIndex: 0,
    errAnswered: {}, // { [id]: chosenIdx }
    hifzDeck: "sullam",
    hifzIndex: 0,
    hifzFlipped: false,
    hifzMastered: loadHifzMastery()
  };

  function loadHifzMastery() {
    try {
      const raw = localStorage.getItem(HIFZ_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveHifzMastery() {
    try {
      localStorage.setItem(HIFZ_STORAGE_KEY, JSON.stringify(labState.hifzMastered));
    } catch (e) {}
  }

  function getActiveHifzCards() {
    if (labState.hifzDeck === "current_course") {
      const course = (typeof getActiveCourse === "function") ? getActiveCourse() : null;
      const prog = (typeof getActiveProgress === "function") ? getActiveProgress() : null;
      const list = [];
      const src = (prog && Array.isArray(prog.flashcards) && prog.flashcards.length)
        ? prog.flashcards
        : (course && Array.isArray(course.defaultFlashcards) ? course.defaultFlashcards : []);
      src.forEach((fc, idx) => {
        list.push({
          id: `cur_${course ? course.id : "c"}_${idx}`,
          topic: fc.bab || (course ? course.title : "المقرر الحالي"),
          front: fc.verse || fc.front || fc.term || `بطاقة ${idx + 1}`,
          back: fc.rule || fc.back || fc.def || "",
          explainAr: fc.explain || "",
          explainRu: fc.ru || ""
        });
      });
      if (list.length) return list;
      return HIFZ_DECKS.sullam.cards;
    }
    return (HIFZ_DECKS[labState.hifzDeck] || HIFZ_DECKS.sullam).cards;
  }

  // ====== SYLLOGISM EVALUATION ======
  function detectFigureFromSlots() {
    const { minorSubj, minorPred, majorSubj, majorPred } = labState.slots;
    if (!minorSubj || !minorPred || !majorSubj || !majorPred) {
      return { status: "incomplete" };
    }
    const minor = [minorSubj, minorPred];
    const major = [majorSubj, majorPred];

    if (minorSubj === minorPred || majorSubj === majorPred) {
      return {
        status: "error",
        titleAr: "خطأ: تكرار نفس الحد في مقدمة واحدة",
        descAr: "لا يجوز وضع الحد نفسه موضوعاً ومحمولا في المقدمة الواحدة (مثل M ← M).",
        descRu: "Ошибка: один и тот же термин поставлен и подлежащим, и сказуемым в одной посылке."
      };
    }
    if (!minor.includes("M") || !major.includes("M")) {
      return {
        status: "error",
        titleAr: "خطأ: الحد الأوسط (M) يجب أن يتكرر في المقدمتين",
        descAr: "الحد الأوسط (M) هو الجسر الرابط بين الصغرى والكبرى؛ يجب أن يظهر مرةً في الصغرى ومرةً في الكبرى.",
        descRu: "Ошибка: средний термин (M) должен присутствовать и в меньшей, и в большей посылке, чтобы связать S и P."
      };
    }
    if (!minor.includes("S")) {
      return {
        status: "error",
        titleAr: "خطأ: الحد الأصغر (S) مكانه في المقدمة الصغرى",
        descAr: "المقدمة الصغرى سُمّيت صغرى لاشتمالها على الحد الأصغر (S) الذي سيكون موضوع النتيجة.",
        descRu: "Ошибка: меньший термин (S) должен находиться в меньшей посылке (الصغرى)."
      };
    }
    if (!major.includes("P")) {
      return {
        status: "error",
        titleAr: "خطأ: الحد الأكبر (P) مكانه في المقدمة الكبرى",
        descAr: "المقدمة الكبرى سُمّيت كبرى لاشتمالها على الحد الأكبر (P) الذي سيكون محمول النتيجة.",
        descRu: "Ошибка: больший термин (P) должен находиться в большей посылке (الكبرى)."
      };
    }

    const sig = `${minorSubj}${minorPred}${majorSubj}${majorPred}`;
    const map = { SMMP: 1, SMPM: 2, MSMP: 3, MSPM: 4 };
    const fig = map[sig] || 0;
    return { status: "valid", figure: fig };
  }

  function evaluateMood(figNum) {
    const { minor, major, conc } = labState.mood;
    const key = `${figNum}:${minor}${major}${conc}`;
    const match = VALID_MOODS[key];
    if (match) {
      return {
        ok: true,
        titleAr: `✓ ضرب مُنتِج صحيح: ${match.name}`,
        descAr: match.ar,
        descRu: `Валидный модус ${figNum}-й фигуры (${minor}-${major}-${conc}): ${match.name}.`
      };
    }

    const isNeg = q => q === "E" || q === "O";
    const isPart = q => q === "I" || q === "O";
    const reasonsAr = [];
    const reasonsRu = [];

    if (isNeg(minor) && isNeg(major)) {
      reasonsAr.push("لا إنتاج من سالبتين.");
      reasonsRu.push("Из двух отрицательных посылок вывод не следует.");
    }
    if (isPart(minor) && isPart(major)) {
      reasonsAr.push("لا إنتاج من جزئيتين.");
      reasonsRu.push("Из двух частных посылок вывод не следует.");
    }
    if (figNum === 1) {
      if (isNeg(minor)) {
        reasonsAr.push("شرط الشكل الأول: إيجاب الصغرى (يجب أن تكون A أو I).");
        reasonsRu.push("Для 1-й фигуры меньшая посылка должна быть утвердительной (A или I).");
      }
      if (isPart(major)) {
        reasonsAr.push("شرط الشكل الأول: كلية الكبرى (يجب أن تكون A أو E).");
        reasonsRu.push("Для 1-й фигуры большая посылка должна быть общей (A или E).");
      }
    } else if (figNum === 2) {
      if (isNeg(minor) === isNeg(major)) {
        reasonsAr.push("شرط الشكل الثاني: اختلاف المقدمتين بالإيجاب والسلب.");
        reasonsRu.push("Для 2-й фигуры одна посылка должна быть утвердительной, а другая отрицательной.");
      }
      if (isPart(major)) {
        reasonsAr.push("شرط الشكل الثاني: كلية الكبرى (A أو E).");
        reasonsRu.push("Для 2-й фигуры большая посылка должна быть общей.");
      }
    } else if (figNum === 3) {
      if (isNeg(minor)) {
        reasonsAr.push("شرط الشكل الثالث: إيجاب الصغرى.");
        reasonsRu.push("Для 3-й фигуры меньшая посылка должна быть утвердительной.");
      }
      if (!isPart(conc)) {
        reasonsAr.push("الشكل الثالث لا ينتج إلا جزئية (I أو O).");
        reasonsRu.push("3-я фигура всегда даёт только частный вывод (I или O).");
      }
    }

    if ((isNeg(minor) || isNeg(major)) && !isNeg(conc)) {
      reasonsAr.push("النتيجة تتبع أخسّ المقدمتين: يجب أن تكون سالبة (E أو O).");
      reasonsRu.push("Вывод следует за отрицательной посылкой и должен быть отрицательным (E или O).");
    } else if (!isNeg(minor) && !isNeg(major) && isNeg(conc)) {
      reasonsAr.push("المقدمتان موجبتان فلا تكون النتيجة سالبة.");
      reasonsRu.push("Из двух утвердительных посылок не может следовать отрицательный вывод.");
    }
    if ((isPart(minor) || isPart(major)) && !isPart(conc)) {
      reasonsAr.push("النتيجة تتبع أخسّ المقدمتين: يجب أن تكون جزئية (I أو O).");
      reasonsRu.push("Вывод следует за частной посылкой и должен быть частным (I или O).");
    }

    if (!reasonsAr.length) {
      reasonsAr.push(`التركيب (${minor}-${major}-${conc}) غير منتج في ${FIGURES_INFO[figNum].nameAr}.`);
      reasonsRu.push(`Комбинация (${minor}-${major}-${conc}) не является продуктивным модусом ${figNum}-й фигуры.`);
    }

    return {
      ok: false,
      titleAr: `✕ ضرب غير مُنتِج (${minor}-${major} ← ${conc})`,
      descAr: reasonsAr.join(" "),
      descRu: reasonsRu.join(" ")
    };
  }

  // ====== RENDERING ======
  function renderSlotHtml(slotKey, placeholderAr, placeholderRu) {
    const val = labState.slots[slotKey];
    if (!val) {
      return `
        <div class="syl-slot" data-slot="${slotKey}" onclick="ilabPlaceInSlot('${slotKey}')">
          <span class="syl-slot-hint">${placeholderAr}</span>
          <span class="syl-slot-hint" style="font-size:0.72rem; opacity:0.85;">${placeholderRu}</span>
        </div>
      `;
    }
    const meta = TERM_META[val];
    return `
      <div class="syl-slot filled" data-slot="${slotKey}" onclick="ilabClearOrReplaceSlot('${slotKey}')" title="اضغط للتغيير أو التفريغ">
        <span class="syl-term-chip" data-term="${val}" style="padding:5px 12px; font-size:0.86rem; box-shadow:none;">
          <span class="syl-term-code">${meta.code}</span>
          <span>${meta.ar}</span>
        </span>
      </div>
    `;
  }

  function renderSyllogismModule() {
    const evalRes = detectFigureFromSlots();
    const activeFigForMood = (evalRes.status === "valid" && evalRes.figure) ? evalRes.figure : (labState.targetFigure || 1);
    const moodRes = evaluateMood(activeFigForMood);

    let feedbackHtml = `
      <div class="syl-feedback">
        <div class="syl-feedback-title">🧭 اسحب بطاقات S و P و M إلى الخانات الأربع (أو اضغط البطاقة ثم اضغط الخانة)</div>
        <p style="margin:0; font-size:0.9rem;">الهدف الحالي: <strong>${labState.targetFigure ? FIGURES_INFO[labState.targetFigure].nameAr : "استكشاف حر للأشكال الأربعة"}</strong>${labState.targetFigure ? ` — ${FIGURES_INFO[labState.targetFigure].ruleAr}` : ""}</p>
        <span class="ilab-ru-note">Перетащите карточки S, P, M в 4 слота (или нажмите на карточку, затем на слот).</span>
      </div>
    `;

    if (evalRes.status === "error") {
      feedbackHtml = `
        <div class="syl-feedback err">
          <div class="syl-feedback-title">⚠️ ${evalRes.titleAr}</div>
          <p style="margin:0 0 4px 0;">${evalRes.descAr}</p>
          <span class="ilab-ru-note">${evalRes.descRu}</span>
        </div>
      `;
    } else if (evalRes.status === "valid") {
      const fInfo = FIGURES_INFO[evalRes.figure];
      const matchesTarget = !labState.targetFigure || labState.targetFigure === evalRes.figure;
      feedbackHtml = `
        <div class="syl-feedback ${matchesTarget ? "ok" : "err"}">
          <div class="syl-feedback-title">
            ${matchesTarget ? `✅ أحسنت! هذا هو ${fInfo.nameAr}` : `ℹ️ جمعتَ ${fInfo.nameAr}، والمطلوب حالياً ${FIGURES_INFO[labState.targetFigure].nameAr}`}
          </div>
          <p style="margin:0 0 4px 0;"><strong>الضابط:</strong> ${fInfo.ruleAr} • <strong>${fInfo.conditionsAr}</strong></p>
          <p style="margin:0 0 4px 0; font-family:'Amiri',serif; font-size:1.1rem; color:var(--primary);"><strong>مثال:</strong> ${fInfo.exampleAr}</p>
          <span class="ilab-ru-note">${fInfo.nameRu}: ${fInfo.ruleRu} ${fInfo.conditionsRu}</span>
          <span class="ilab-ru-note">Пример: ${fInfo.exampleRu}</span>
        </div>
      `;
    }

    const moodLetters = [
      { k: "A", label: "A", title: "كلية موجبة" },
      { k: "E", label: "E", title: "كلية سالبة" },
      { k: "I", label: "I", title: "جزئية موجبة" },
      { k: "O", label: "O", title: "جزئية سالبة" }
    ];

    const renderMoodRow = (field, labelAr, labelRu) => `
      <div class="syl-mood-group">
        <label>${labelAr} <span style="font-weight:400; color:var(--muted);">(${labelRu})</span></label>
        <div class="syl-mood-pills">
          ${moodLetters.map(m => `
            <button type="button" class="syl-mood-pill ${labState.mood[field] === m.k ? "active" : ""}" title="${m.title}" onclick="ilabSetMood('${field}', '${m.k}')">${m.label}</button>
          `).join("")}
        </div>
      </div>
    `;

    return `
      <div class="ilab-header-row">
        <div>
          <span class="unified-card-badge">⚖️ التمرين التفاعلي ١ • علم المنطق</span>
          <h3 class="unified-card-heading" style="margin-top:6px;">مختبر تركيب الأشكال الأربعة وفحص الضروب (S / P / M)</h3>
          <span class="ilab-ru-note">Интерактивная схема القياس: соберите 1–4 фигуру и проверьте модус (A / E / I / O)</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-gold btn-sm" onclick="ilabFillTargetFigure()">✨ ملء مثال الشكل</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="ilabResetSyllogism()">↺ تفريغ الخانات</button>
        </div>
      </div>

      <div class="syl-figures-bar">
        ${[1, 2, 3, 4, 0].map(f => `
          <button type="button" class="syl-fig-btn ${labState.targetFigure === f ? "active" : ""}" onclick="ilabSetTargetFigure(${f})">
            ${f === 0 ? "🔍 استكشاف حر" : `${FIGURES_INFO[f].nameAr}`}
          </button>
        `).join("")}
      </div>

      <div class="syl-bank" id="sylTermBank">
        <span class="syl-bank-label">بطاقات الحدود (اسحب أو اضغط):</span>
        ${["M", "S", "P"].map(code => `
          <div class="syl-term-chip ${labState.selectedTerm === code ? "selected-tap" : ""}" draggable="true" data-term="${code}" onclick="ilabSelectTerm('${code}')">
            <span class="syl-term-code">${code}</span>
            <span>${TERM_META[code].ar}</span>
          </div>
        `).join("")}
      </div>

      <div class="syl-board">
        <div class="syl-premise-row">
          <div class="syl-premise-title">١. المقدمة الصغرى <small>Меньшая посылка</small></div>
          ${renderSlotHtml("minorSubj", "الموضوع (أفلت هنا)", "Подлежащее")}
          <div class="syl-arrow">←</div>
          ${renderSlotHtml("minorPred", "المحمول (أفلت هنا)", "Сказуемое")}
        </div>
        <div class="syl-premise-row">
          <div class="syl-premise-title">٢. المقدمة الكبرى <small>Большая посылка</small></div>
          ${renderSlotHtml("majorSubj", "الموضوع (أفلت هنا)", "Подлежащее")}
          <div class="syl-arrow">←</div>
          ${renderSlotHtml("majorPred", "المحمول (أفلت هنا)", "Сказуемое")}
        </div>
        <div class="syl-premise-row syl-conclusion-row">
          <div class="syl-premise-title">٣. النتيجة اللازمة <small>Вывод (S ← P)</small></div>
          <div class="syl-conclusion-box">S — الحد الأصغر (الموضوع)</div>
          <div class="syl-arrow">←</div>
          <div class="syl-conclusion-box">P — الحد الأكبر (المحمول)</div>
        </div>
      </div>

      ${feedbackHtml}

      <div class="syl-mood-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="color:var(--primary);">🧪 فحص الضروب (A / E / I / O) — على ${FIGURES_INFO[activeFigForMood].nameAr}</strong>
          <span class="muted-sm">A كلية موجبة • E كلية سالبة • I جزئية موجبة • O جزئية سالبة</span>
        </div>
        <div class="syl-mood-grid">
          ${renderMoodRow("minor", "الصغرى", "Меньшая")}
          ${renderMoodRow("major", "الكبرى", "Большая")}
          ${renderMoodRow("conc", "النتيجة", "Вывод")}
        </div>
        <div class="syl-feedback ${moodRes.ok ? "ok" : "err"}" style="margin-bottom:0;">
          <div class="syl-feedback-title">${moodRes.titleAr}</div>
          <p style="margin:0;">${moodRes.descAr}</p>
          <span class="ilab-ru-note">${moodRes.descRu}</span>
        </div>
      </div>
    `;
  }

  function renderErrorFixerModule() {
    const item = FLAWED_SYLLOGISMS[labState.errIndex] || FLAWED_SYLLOGISMS[0];
    const chosen = labState.errAnswered[item.id];
    const hasAnswered = typeof chosen === "number";
    const correctCount = FLAWED_SYLLOGISMS.filter(x => labState.errAnswered[x.id] === x.correctIdx).length;

    return `
      <div class="ilab-header-row">
        <div>
          <span class="unified-card-badge">🛠️ التمرين التفاعلي ٢ • اكتشف الخطأ المنطقي</span>
          <h3 class="unified-card-heading" style="margin-top:6px;">«أصلح القياس الفاسد» — السؤال ${labState.errIndex + 1} من ${FLAWED_SYLLOGISMS.length}</h3>
          <span class="ilab-ru-note">«Исправь ошибку»: найдите нарушение правил силлогизма (Верно: ${correctCount} / ${FLAWED_SYLLOGISMS.length})</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="tag">النتيجة: ${correctCount} / ${FLAWED_SYLLOGISMS.length}</span>
          <button type="button" class="btn btn-outline btn-sm" onclick="ilabResetErrors()">↺ إعادة المحاولة</button>
        </div>
      </div>

      <div class="err-card-syllogism">
        <div class="err-premise-line">${item.minorAr}</div>
        <div class="err-premise-line">${item.majorAr}</div>
        <div class="err-conclusion-line">∴ ${item.conclusionAr}</div>
        <span class="ilab-ru-note" style="margin-top:8px;">${item.ruSummary}</span>
      </div>

      <p style="font-weight:700; color:var(--primary); margin-bottom:10px;">ما موضع الخلل المنطقي في هذا القياس؟</p>
      <div class="err-options-grid">
        ${item.options.map((opt, idx) => {
          let cls = "";
          if (hasAnswered) {
            if (idx === item.correctIdx) cls = "is-correct";
            else if (idx === chosen) cls = "is-wrong";
          }
          return `
            <button type="button" class="err-option-btn ${cls}" onclick="ilabAnswerError('${item.id}', ${idx})">
              ${idx + 1}. ${opt}
            </button>
          `;
        }).join("")}
      </div>

      ${hasAnswered ? `
        <div class="syl-feedback ${chosen === item.correctIdx ? "ok" : "err"}">
          <div class="syl-feedback-title">${chosen === item.correctIdx ? "✅ تشخيص دقيق! أحسنت" : "❌ ليست هذه العلة الرئيسة — إليك البيان"}</div>
          <p style="margin:0 0 6px 0;">${item.explainAr}</p>
          <p style="margin:0 0 6px 0; font-family:'Amiri',serif; font-size:1.08rem; color:var(--primary);"><strong>✓ ${item.fixAr}</strong></p>
          <span class="ilab-ru-note">${item.explainRu}</span>
        </div>
      ` : ""}

      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:12px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="ilabStepError(-1)" ${labState.errIndex <= 0 ? "disabled" : ""}>➡ السابق</button>
        <span class="muted-sm">بطاقة ${labState.errIndex + 1} من ${FLAWED_SYLLOGISMS.length}</span>
        <button type="button" class="btn btn-primary btn-sm" onclick="ilabStepError(1)" ${labState.errIndex >= FLAWED_SYLLOGISMS.length - 1 ? "disabled" : ""}>التالي ⬅</button>
      </div>
    `;
  }

  function renderHifzModule() {
    const cards = getActiveHifzCards();
    if (labState.hifzIndex >= cards.length) labState.hifzIndex = 0;
    const card = cards[labState.hifzIndex];
    const masteredCount = cards.filter(c => !!labState.hifzMastered[c.id]).length;
    const pct = Math.round((masteredCount / Math.max(1, cards.length)) * 100);
    const isMastered = !!labState.hifzMastered[card.id];

    const decks = [
      { id: "sullam", label: HIFZ_DECKS.sullam.label },
      { id: "alfiyyah", label: HIFZ_DECKS.alfiyyah.label },
      { id: "fiqh", label: HIFZ_DECKS.fiqh.label },
      { id: "current_course", label: "📚 بطاقات المقرر الحالي" }
    ];

    return `
      <div class="ilab-header-row">
        <div>
          <span class="unified-card-badge">🎴 التمرين التفاعلي ٣ • بطاقات الحفظ التفاعلية</span>
          <h3 class="unified-card-heading" style="margin-top:6px;">بطاقات حفظ المتون والقواعد (اضغط على البطاقة لقلبها)</h3>
          <span class="ilab-ru-note">Карточки для заучивания المتن (السلم المنورق и др.): лицевая сторона — начало, обратная — продолжение и разбор</span>
        </div>
        <span class="tag">المُتقَن: ${masteredCount} / ${cards.length} (${pct}%)</span>
      </div>

      <div class="hifz-deck-bar">
        ${decks.map(d => `
          <button type="button" class="syl-fig-btn ${labState.hifzDeck === d.id ? "active" : ""}" onclick="ilabSetHifzDeck('${d.id}')">${d.label}</button>
        `).join("")}
      </div>

      <div class="progress-bar-container" style="margin-bottom:14px;">
        <div class="progress-bar" style="width:${pct}%"></div>
      </div>

      <div class="hifz-card-stage">
        <div class="hifz-card ${labState.hifzFlipped ? "flipped" : ""}" id="ilabHifzCard" onclick="ilabToggleHifzFlip()">
          <span class="hifz-side-badge">
            ${labState.hifzFlipped ? "📜 الوجه الخلفي — التتمة والشرح" : "🔖 الوجه الأمامي — أكمل البيت / القاعدة"} • ${card.topic} ${isMastered ? "• ✓ متقنة" : ""}
          </span>
          ${!labState.hifzFlipped ? `
            <div class="hifz-verse-main">${card.front}</div>
            <p class="muted-sm">اضغط هنا لإظهار التتمة والشرح الميسر</p>
          ` : `
            <div class="hifz-verse-main">${card.back}</div>
            ${card.explainAr ? `<p class="hifz-explain-ar">${card.explainAr}</p>` : ""}
            ${card.explainRu ? `<span class="ilab-ru-note" style="text-align:center;">${card.explainRu}</span>` : ""}
          `}
        </div>
      </div>

      <div class="hifz-controls-row">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="ilabStepHifz(-1)">➡ السابقة</button>
          <button type="button" class="btn btn-gold btn-sm" onclick="ilabToggleHifzFlip()">🔄 اقلب البطاقة</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="ilabStepHifz(1)">التالية ⬅</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="ilabMarkHifz('${card.id}', true)">✓ أتقنتها</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="ilabMarkHifz('${card.id}', false)">↻ أعد المراجعة</button>
        </div>
      </div>
    `;
  }

  function bindDragDropEvents(root) {
    if (!root) return;
    root.querySelectorAll(".syl-term-chip[draggable='true']").forEach(chip => {
      chip.addEventListener("dragstart", ev => {
        const term = chip.dataset.term;
        if (ev.dataTransfer) {
          ev.dataTransfer.setData("text/plain", term);
          ev.dataTransfer.effectAllowed = "copy";
        }
        labState.selectedTerm = term;
      });
    });

    root.querySelectorAll(".syl-slot[data-slot]").forEach(slot => {
      slot.addEventListener("dragover", ev => {
        ev.preventDefault();
        slot.classList.add("drag-over");
      });
      slot.addEventListener("dragleave", () => {
        slot.classList.remove("drag-over");
      });
      slot.addEventListener("drop", ev => {
        ev.preventDefault();
        slot.classList.remove("drag-over");
        const term = (ev.dataTransfer && ev.dataTransfer.getData("text/plain")) || labState.selectedTerm;
        if (term && TERM_META[term]) {
          labState.slots[slot.dataset.slot] = term;
          labState.selectedTerm = null;
          renderInteractiveLab();
        }
      });
    });
  }

  function renderInteractiveLab() {
    const mount = document.getElementById("interactiveAcademyLabRoot");
    if (!mount) return;

    mount.innerHTML = `
      <div class="ilab-shell" dir="rtl">
        <div class="ilab-subnav" role="tablist" aria-label="أدوات المختبر التفاعلي">
          <button type="button" class="ilab-subnav-btn ${labState.activeTool === "syllogism" ? "active" : ""}" onclick="ilabSwitchTool('syllogism')">
            ⚖️ ١. مخطط القياس (S/P/M) وفحص الضروب
          </button>
          <button type="button" class="ilab-subnav-btn ${labState.activeTool === "error" ? "active" : ""}" onclick="ilabSwitchTool('error')">
            🛠️ ٢. «أصلح الخطأ المنطقي»
          </button>
          <button type="button" class="ilab-subnav-btn ${labState.activeTool === "hifz" ? "active" : ""}" onclick="ilabSwitchTool('hifz')">
            🎴 ٣. بطاقات حفظ المتن (السلم وغيرها)
          </button>
        </div>

        <div class="ilab-panel ${labState.activeTool === "syllogism" ? "active" : ""}">
          ${labState.activeTool === "syllogism" ? renderSyllogismModule() : ""}
        </div>
        <div class="ilab-panel ${labState.activeTool === "error" ? "active" : ""}">
          ${labState.activeTool === "error" ? renderErrorFixerModule() : ""}
        </div>
        <div class="ilab-panel ${labState.activeTool === "hifz" ? "active" : ""}">
          ${labState.activeTool === "hifz" ? renderHifzModule() : ""}
        </div>
      </div>
    `;

    if (labState.activeTool === "syllogism") {
      bindDragDropEvents(mount);
    }
  }

  // ====== PUBLIC INTERACTION HANDLERS ======
  window.ilabSwitchTool = function (tool) {
    labState.activeTool = tool;
    renderInteractiveLab();
  };

  window.ilabSetTargetFigure = function (fig) {
    labState.targetFigure = Number(fig) || 0;
    renderInteractiveLab();
  };

  window.ilabSelectTerm = function (term) {
    labState.selectedTerm = (labState.selectedTerm === term) ? null : term;
    renderInteractiveLab();
  };

  window.ilabPlaceInSlot = function (slotKey) {
    if (labState.selectedTerm && TERM_META[labState.selectedTerm]) {
      labState.slots[slotKey] = labState.selectedTerm;
      labState.selectedTerm = null;
      renderInteractiveLab();
    }
  };

  window.ilabClearOrReplaceSlot = function (slotKey) {
    if (labState.selectedTerm && TERM_META[labState.selectedTerm]) {
      labState.slots[slotKey] = labState.selectedTerm;
      labState.selectedTerm = null;
    } else {
      labState.slots[slotKey] = null;
    }
    renderInteractiveLab();
  };

  window.ilabFillTargetFigure = function () {
    const f = labState.targetFigure || 1;
    const pat = FIGURES_INFO[f].pattern;
    labState.slots = {
      minorSubj: pat[0],
      minorPred: pat[1],
      majorSubj: pat[2],
      majorPred: pat[3]
    };
    labState.selectedTerm = null;
    renderInteractiveLab();
  };

  window.ilabResetSyllogism = function () {
    labState.slots = { minorSubj: null, minorPred: null, majorSubj: null, majorPred: null };
    labState.selectedTerm = null;
    renderInteractiveLab();
  };

  window.ilabSetMood = function (field, val) {
    labState.mood[field] = val;
    renderInteractiveLab();
  };

  window.ilabAnswerError = function (id, idx) {
    labState.errAnswered[id] = idx;
    renderInteractiveLab();
  };

  window.ilabStepError = function (delta) {
    const next = labState.errIndex + delta;
    if (next >= 0 && next < FLAWED_SYLLOGISMS.length) {
      labState.errIndex = next;
      renderInteractiveLab();
    }
  };

  window.ilabResetErrors = function () {
    labState.errAnswered = {};
    labState.errIndex = 0;
    renderInteractiveLab();
  };

  window.ilabSetHifzDeck = function (deckId) {
    labState.hifzDeck = deckId;
    labState.hifzIndex = 0;
    labState.hifzFlipped = false;
    renderInteractiveLab();
  };

  window.ilabToggleHifzFlip = function () {
    labState.hifzFlipped = !labState.hifzFlipped;
    renderInteractiveLab();
  };

  window.ilabStepHifz = function (delta) {
    const cards = getActiveHifzCards();
    labState.hifzIndex = (labState.hifzIndex + delta + cards.length) % cards.length;
    labState.hifzFlipped = false;
    renderInteractiveLab();
  };

  window.ilabMarkHifz = function (cardId, mastered) {
    labState.hifzMastered[cardId] = !!mastered;
    saveHifzMastery();
    window.ilabStepHifz(1);
  };

  window.renderInteractiveAcademyLab = renderInteractiveLab;

  function initInteractiveLab() {
    renderInteractiveLab();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractiveLab);
  } else {
    initInteractiveLab();
  }
})();

// ====== INTERACTIVE FIQH MAJLIS ENGINE (المجلس الفقهي التفاعلي) ======
const FIQH_MAJLIS_DATA = {
  tahara: {
    id: "tahara",
    title: "كتاب الطهارة (الوضوء والغسل والتيمم)",
    lessonsBadge: "اللباب: الدروس 1 – 18 | الهداية: الدروس 1 – 22",
    hukmTree: {
      "واجب / فرض": {
        rule: "ما ثبت بدليل قطعي (فرض) أو ظني (واجب عند الحنفية) ويأثم تاركه.",
        examples: [
          "غسل الوجه واليدين إلى المرفقين ومسح ربع الرأس وغسل الرجلين في الوضوء.",
          "المضمضة والاستنشاق في الغسل عند الحنفية (واجب/فرض عملي)."
        ]
      },
      "مندوب / سنة": {
        rule: "ما واظب عليه النبي ﷺ أو ندب إليه من غير إلزام.",
        examples: [
          "التسمية عند ابتداء الوضوء، واستعمال السواك، وتخليل الأصابع واللحية.",
          "البدء بالميامن ومسح جميع الرأس مرة واحدة."
        ]
      },
      "مباح": {
        rule: "ما استوى طرفاه؛ لا ثواب في فعله مجرداً ولا عقاب في تركه.",
        examples: [
          "التوضؤ بالماء المسخّن بالشمس أو النار ما لم يبلغ حدّ الإضرار.",
          "تنشيف الأعضاء بالمنديل بعد الفراغ من الوضوء."
        ]
      },
      "مكروه": {
        rule: "ما يُثاب تاركه امتثالاً ولا يُعاقب فاعله (تنزيهاً أو تحريماً).",
        examples: [
          "الإسراف في صبّ الماء ولو كان المتوضئ على شاطئ نهر جارٍ.",
          "الكلام بكلام الناس أثناء الوضوء بغير حاجة، أو الاستعانة بغيره بلا عذر."
        ]
      },
      "حرام": {
        rule: "ما ثبت النهي عنه بدليل قطعي ويستحق فاعله العقوبة.",
        examples: [
          "الوضوء بماء مغصوب أو مسروق مع صحة الوضوء ديانةً عند الجمهور وحرمة الفعل.",
          "مسّ المصحف الشريف للمُحدِث حدثاً أصغر أو أكبر بغير حائل منفصل."
        ]
      }
    },
    situation: {
      prompt: "توضأ رجلٌ وضوءاً كاملاً وتيقّن طهارته، ثم بعد ساعة شكّ: هل انتقض وضوؤه بخروج شيء أم لا؟ ما الحكم؟",
      ruHint: "Человек точно помнит, что совершил омовение, но позже усомнился, не нарушилось ли оно.",
      options: [
        { text: "وضوؤه صحيح وصلاته جائزة، ولا يلزمه إعادة الوضوء", correct: true },
        { text: "انتقض وضوؤه بالشك ويجب عليه الوضوء فوراً", correct: false },
        { text: "يتيمم احتياطاً ويصلي", correct: false }
      ],
      explanation: "القاعدة الفقهية: «اليقين لا يزول بالشك». الطهارة متيقَّنة والحدث مشكوك فيه، فيُبنى على اليقين السابق حتى يتيقن الناقض (حديث: لا ينصرف حتى يسمع صوتاً أو يجد ريحاً)."
    },
    ibadahSteps: {
      title: "ترتيب أفعال الوضوء المسنون (اسحب أو استخدم الأسهم للترتيب):",
      correctOrder: [
        "النية والتسمية وغسل الكفين ثلاثاً",
        "المضمضة والاستنشاق ثلاثاً",
        "غسل الوجه كاملاً ثلاثاً",
        "غسل اليدين مع المرفقين ثلاثاً",
        "مسح الرأس والأذنين",
        "غسل الرجلين مع الكعبين ثلاثاً"
      ]
    },
    conditionsMap: [
      { cat: "شروط", label: "طهارة الماء وإطلاقه", def: "أن يكون الماء طاهراً في نفسه مطهّراً لغيره غير مقيد بعصر أو طبخ.", ex: "ماء المطر والآبار والأنهار (دون ماء الورد والمرق)." },
      { cat: "أركان", label: "غسل الأعضاء الأربعة", def: "ما تتوقف عليه ماهية الوضوء بنص آية المائدة (الوجه، اليدان، مسح الرأس، الرجلان).", ex: "مسح ربع الرأس فرضٌ عند الحنفية، وكل الرأس عند المالكية." },
      { cat: "واجبات", label: "المضمضة والاستنشاق في الغسل", def: "ما وجب إيصال الماء إليه من باطن الفم والأنف في الغسل الواجب عند الحنفية.", ex: "لو اغتسل الجنب ونسي المضمضة لم يصح غسله عند الحنفية." },
      { cat: "سنن", label: "التسمية والسواك والتثليث", def: "الأفعال المكملة لهيئة الوضوء الواردة عن النبي ﷺ.", ex: "غسل كل عضو ثلاث مرات وتخليل الأصابع." },
      { cat: "مفسدات", label: "نواقض الوضوء", def: "الأسباب التي تُنهي حكم الطهارة وتُوجب إعادة الوضوء للصلاة.", ex: "الخارج من السبيلين، النوم مضطجعاً، والقيء ملء الفم (عند الحنفية)." }
    ],
    madhahib: {
      issue: "مقدار مسح الرأس الواجب في الوضوء",
      note: "تبسيط تعليمي للمقارنة الفقهية",
      rows: [
        { name: "الحنفية", ruling: "مسح ربع الرأس (مقدار الناصية)", source: "اللباب في شرح الكتاب (1/13) — حديث المغيرة بن شعبة" },
        { name: "المالكية", ruling: "مسح جميع الرأس", source: "مختصر خليل — حمل الباء في الآية على الإلصاق" },
        { name: "الشافعية", ruling: "مسح أقل ما يطلق عليه اسم المسح (ولو شعرات في حد الرأس)", source: "المنهاج للنووي — حمل الباء على التبعيض" },
        { name: "الحنابلة", ruling: "مسح جميع الرأس للرجل (ويجزئ أكثره)", source: "زاد المستقنع — فعله ﷺ الدائم" }
      ]
    },
    gapChain: {
      title: "سلسلة فرائض الوضوء الأربعة (آية المائدة: 6) — أي ركن سقط من السلسلة؟",
      chain: ["1. غسل الوجه", "2. غسل اليدين مع المرفقين", "3. [ ؟؟؟ ]", "4. غسل الرجلين مع الكعبين"],
      options: [
        { text: "مسح الرأس", correct: true },
        { text: "المضمضة والاستنشاق", correct: false },
        { text: "التسمية والنية", correct: false }
      ],
      explanation: "الركن الثالث المنصوص في القرآن الكريم هو مسح الرأس: ﴿وَامْسَحُوا بِرُءُوسِكُمْ﴾."
    },
    terms: [
      { ar: "الطَّهَارَة", ru: "Ритуальная чистота", def: "نظافةٌ شرعيةٌ من الحدث والخبث تُبيح ما تُمنع منه الصلاة ونحوها.", ex: "الوضوء، الغسل، التيمم، وإزالة النجاسة." },
      { ar: "النَّجَاسَة (الخَبَث)", ru: "Нечистота (наджаса)", def: "قذارةٌ مخصوصةٌ منع الشارع من الصلاة معها عند القدرة على إزالتها.", ex: "الدم المسفوح والبول، وتنقسم عند الحنفية إلى مغلّظة ومخفّفة." },
      { ar: "الرُّكْن", ru: "Столп (рукн)", def: "ما كان جزءاً داخلاً في ماهية العبادة لا تُتصور إلا به.", ex: "غسل الوجه في الوضوء، والركوع في الصلاة." },
      { ar: "الشَّرْط", ru: "Условие (шарт)", def: "ما يتوقف عليه وجود الحكم الشرعي ويكون خارجاً عن ماهية العبادة.", ex: "طهارة الماء للوضوء، ودخول الوقت للصلاة." },
      { ar: "السَّبَب", ru: "Причина (сабаб)", def: "ما يلزم من وجوده الوجود ومن عدمه العدم لذاته.", ex: "إرادة القيام إلى الصلاة مع الحدث سببٌ لوجوب الوضوء." },
      { ar: "المَانِع", ru: "Препятствие (мани‘)", def: "وصفٌ ظاهرٌ منضبطٌ يوجب وجوده عدم الحكم أو عدم السبب.", ex: "الحيض مانعٌ من صحة الصلاة والصوم." }
    ],
    qaida: {
      principle: "«اليَقِينُ لَا يَزُولُ بِالشَّكِّ»",
      ru: "Убеждённость (якин) не устраняется сомнением (шакк).",
      example: "من تيقن الطهارة وشك في الحدث فهو متطهر، ومن تيقن الحدث وشك في الطهارة فهو محدث.",
      exception: "يُستثنى عند المالكية مسألة المستنكح (كثير الشك والوسواس) فإنه يبني على الأكثر أو يطرح الشك دفعاً للحرج."
    },
    caseStudy: {
      facts: "مسافرٌ في طريق صحراوي حضر وقت الظهر، ومعه ماءٌ قليلٌ يكفي فقط للشرب وحفظ النفس من العطش.",
      rule: "حفظ النفس مقدّم على طهارة الماء، والماء المستحق لحاجة العطش كالمعدوم شرعاً (اللباب: باب التيمم).",
      hukm: "يجوز بل يجب عليه التيمم بالصعيد الطاهر ويدّخر الماء لشربه.",
      rationale: "لأن العجز الحكمي (خوف الهلاك أو المرض) يُنَزَّل منزلة العجز الحقيقي عن الماء."
    }
  },

  salah: {
    id: "salah",
    title: "كتاب الصلاة (الشروط والأركان والواجبات وسجود السهو)",
    lessonsBadge: "اللباب: الدروس 19 – 45 | الهداية: الدروس 23 – 48",
    hukmTree: {
      "واجب / فرض": {
        rule: "الفرض ركنٌ لا تُجبر الصلاة عند تركه، والواجب عند الحنفية يُجبر سهوه بسجود السهو.",
        examples: [
          "تكبيرة الإحرام، القيام، القراءة، الركوع، السجود، والقعدة الأخيرة (فرائض).",
          "قراءة الفاتحة، ضمّ سورة، القعدة الأولى، والتسليم بلفظ السلام (واجبات)."
        ]
      },
      "مندوب / سنة": {
        rule: "سنن الصلاة وهيئاتها المكملة للخشوع.",
        examples: ["رفع اليدين عند تكبيرة الإحرام، دعاء الاستفتاح، والتسبيح في الركوع والسجود."]
      },
      "مباح": {
        rule: "ما يُباح عند الحاجة ولا يبطل الصلاة.",
        examples: ["قتل الحية والعقرب في الصلاة (الأسودين)، أو الإشارة باليد لردّ السلام."]
      },
      "مكروه": {
        rule: "مكروهات الصلاة التي تُنقص أجرها (تحريماً أو تنزيهاً).",
        examples: ["الالتفات بالوجه يميناً وشمالاً، فرقعة الأصابع، أو الصلاة بحضرة طعام تتوق إليه النفس."]
      },
      "حرام": {
        rule: "ما يُبطل الصلاة ويحرم تعمّده فيها.",
        examples: ["الكلام العمد بغير قرآن أو ذكر، والأكل والشرب، والعمل الكثير المتوالي."]
      }
    },
    situation: {
      prompt: "نسي المصلّي قراءة سورة الفاتحة في الركعة الأولى وقرأ سورة الإخلاص فقط، ثم تذكّر في الركعة الثانية. ماذا يصنع؟",
      ruHint: "Молящийся забыл прочитать «Аль-Фатиху» в первом ракаате и прочитал только «Аль-Ихляс».",
      options: [
        { text: "يكمل صلاته ويسجد للسهو في آخرها، وصلاته صحيحة (عند الحنفية)", correct: true },
        { text: "تبطل صلاته فوراً ويلزمه قطعها وإعادتها", correct: false },
        { text: "يسجد للسهو قبل الركوع في الركعة الثانية", correct: false }
      ],
      explanation: "عند الحنفية: مطلق القراءة فرضٌ وقد تحقق بسورة الإخلاص، أما تعيين الفاتحة فواجبٌ يُجبر تركه سهواً بسجود السهو (اللباب: باب صفة الصلاة وسجود السهو)."
    },
    ibadahSteps: {
      title: "ترتيب أركان الركعة الواحدة في الصلاة:",
      correctOrder: [
        "تكبيرة الإحرام (في الركعة الأولى)",
        "القيام مع القراءة",
        "الركوع والاطمئنان فيه",
        "الرفع من الركوع والاعتدال",
        "السجدة الأولى ثم الجلسة بين السجدتين ثم السجدة الثانية",
        "القعدة الأخيرة مقدار التشهد"
      ]
    },
    conditionsMap: [
      { cat: "شروط", label: "شروط صحة الصلاة الستة", def: "ما يتقدم على الصلاة ويستمر فيها.", ex: "الطهارة، ستر العورة، استقبال القبلة، الوقت، النية، والتحريمة." },
      { cat: "أركان", label: "أركان الصلاة الستة", def: "الأفعال الداخلية التي تتركب منها الصلاة.", ex: "التحريمة، القيام، القراءة، الركوع، السجود، القعدة الأخيرة." },
      { cat: "واجبات", label: "واجبات الصلاة (تُجبر بالسهو)", def: "ما ثبت بدليل ظني كخبر الواحد.", ex: "الفاتحة، السورة، تعديل الأركان، القعدة الأولى، التشهدان." },
      { cat: "سنن", label: "سنن الصلاة", def: "الأذكار والهيئات المسنونة.", ex: "التعوذ، البسملة سراً، التأمين، وتكبيرات الانتقال." },
      { cat: "مفسدات", label: "مبطلات الصلاة", def: "كل ما ينافي هيئة الصلاة.", ex: "الحدث، الكلام، الضحك بصوت (القهقهة وتنقض الوضوء أيضاً عند الحنفية)." }
    ],
    madhahib: {
      issue: "حكم قراءة الفاتحة للمأموم خلف الإمام في الصلاة الجهرية",
      note: "تبسيط تعليمي للمقارنة الفقهية",
      rows: [
        { name: "الحنفية", ruling: "لا يقرأ المأموم مطلقاً لا في السرية ولا الجهرية (قراءة الإمام له قراءة)", source: "اللباب (1/79) — حديث: من كان له إمام فقراءة الإمام له قراءة" },
        { name: "المالكية", ruling: "يقرأ في السرية ويستمع في الجهرية", source: "مختصر خليل — جمعاً بين الأدلة" },
        { name: "الشافعية", ruling: "تجب قراءة الفاتحة على المأموم في كل ركعة سرية وجهرية", source: "المنهاج — حديث: لا صلاة لمن لم يقرأ بفاتحة الكتاب" },
        { name: "الحنابلة", ruling: "تُستحب في السرية وتُكره حال جهر الإمام", source: "زاد المستقنع — آية: وإذا قرئ القرآن فاستمعوا له" }
      ]
    },
    gapChain: {
      title: "شروط صحة الصلاة المتقدمة عليها — أي شرط مفقود؟",
      chain: ["1. طهارة البدن والثوب والمكان", "2. ستر العورة", "3. [ ؟؟؟ ]", "4. دخول الوقت والنية"],
      options: [
        { text: "استقبال القبلة", correct: true },
        { text: "قراءة الفاتحة", correct: false },
        { text: "الجلوس للتشهد", correct: false }
      ],
      explanation: "استقبال القبلة شرطٌ من شروط صحة الصلاة المتقدمة عليها، أما الفاتحة والتشهد فمن أجزاء الصلاة الداخلية."
    },
    terms: [
      { ar: "الفَرْض", ru: "Фард (категорически обязательное)", def: "ما ثبت بدليل قطعي الثبوت والدلالة لا شبهة فيه.", ex: "الركوع والسجود في الصلاة." },
      { ar: "الوَاجِب", ru: "Ваджиб (обязательное по доказательству занни)", def: "ما ثبت بدليل ظني (كخبر الآحاد)؛ يُجبر سهوه بسجود السهو.", ex: "قراءة الفاتحة في الصلاة عند الحنفية." },
      { ar: "المُدْرِك", ru: "Мудрик (успевший на весь намаз)", def: "من أدرك الركعة الأولى مع الإمام من أولها.", ex: "يصلي صلاته كاملة خلف الإمام." },
      { ar: "المَسْبُوق", ru: "Масбук (опоздавший на часть ракаатов)", def: "من سبقه الإمام بركعة أو أكثر.", ex: "يقضي ما فاته بعد تسليم الإمام." }
    ],
    qaida: {
      principle: "«المَشَقَّةُ تَجْلِبُ التَّيْسِيرَ»",
      ru: "Затруднение влечёт за собой облегчение.",
      example: "صلاة المريض قاعداً أو مستلقياً بالإيماء، وقصر الصلاة الرباعية في السفر.",
      exception: "لا تُسقط المشقةُ أصلَ وجوب الصلاة ما دام العقل ثابتاً."
    },
    caseStudy: {
      facts: "مصلٍّ نسي القعدة الأولى (التشهد الأوسط) في صلاة الظهر، ونهض قائماً إلى الركعة الثالثة واستتمّ قائماً.",
      rule: "القيام فرضٌ والقعدة الأولى واجبٌ، فلا يُرجع من الفرض إلى الواجب بعد استتمام القيام (اللباب: باب سجود السهو).",
      hukm: "لا يعود للجلوس، بل يمضي في صلاته ويسجد للسهو في آخرها.",
      rationale: "لأنه تلبّس بفرضٍ (القيام للثالثة) فلا يقطعه لأجل واجبٍ فائت."
    }
  },

  zakah: {
    id: "zakah",
    title: "كتاب الزكاة (النصاب والحول والمصارف)",
    lessonsBadge: "اللباب: الدروس 46 – 53 | الهداية: الدروس 49 – 64",
    hukmTree: {
      "واجب / فرض": {
        rule: "ركنٌ من أركان الإسلام في المال البالغ نصاباً الحائل عليه الحول.",
        examples: ["إخراج ربع العشر (2.5%) من الذهب والفضة وعروض التجارة.", "إخراج صدقة الفطر واجبٌ عند الحنفية على كل حرّ مسلم يملك نصاباً فاضلاً."]
      },
      "مندوب / سنة": {
        rule: "صدقة التطوع في كل وقت دون تقيد بنصاب أو حول.",
        examples: ["الصدقة الجارية والإنفاق على الأقارب المحتاجين."]
      },
      "مباح": {
        rule: "تعجيل الزكاة قبل تمام الحول لمن ملك النصاب.",
        examples: ["إخراج زكاة سنة أو سنتين مقدماً لحاجة الفقراء."]
      },
      "مكروه": {
        rule: "نقل الزكاة من بلد المال إلى بلد آخر بغير حاجة أو قرابة.",
        examples: ["إرسال الزكاة لبلد بعيد مع وجود فقراء أشد حاجة في بلد المال (عند الحنفية)."]
      },
      "حرام": {
        rule: "منع الزكاة أو التحايل لإسقاطها، أو دفعها لغير مستحقيها.",
        examples: ["دفع الزكاة للأصول (الآباء) أو الفروع (الأبناء) أو الزوجة."]
      }
    },
    situation: {
      prompt: "رجلٌ عنده مالٌ بلغ النصاب، وعليه دَينٌ مستغرقٌ للناس يساوي ما في يده من المال، وحال عليه الحول. هل تجب عليه الزكاة؟",
      ruHint: "У человека есть сумма, равная нисабу, но имеется долг, покрывающий всё его имущество.",
      options: [
        { text: "لا تجب عليه الزكاة لأن الدَّين يمنع وجوبها (عند الحنفية)", correct: true },
        { text: "تجب عليه الزكاة كاملة دون النظر إلى الدين", correct: false },
        { text: "يخرج نصف الزكاة فقط", correct: false }
      ],
      explanation: "من شروط وجوب الزكاة عند الحنفية: فراغ المال عن الدَّين المطالب به من جهة العباد؛ لأن المشغول بالحاجة الأصلية كالمعدوم (اللباب: كتاب الزكاة)."
    },
    ibadahSteps: {
      title: "خطوات حساب وإخراج زكاة المال وعروض التجارة:",
      correctOrder: [
        "حصر النقدين وعروض التجارة بسعر السوق يوم الوجوب",
        "طرح الديون الحالة المطالب بها",
        "التحقق من بلوغ الصافي نصاب 85 جراماً من الذهب",
        "التحقق من تمام حولٍ قمري كامل",
        "إخراج ربع العشر (2.5%) بنية الزكاة لمصارفها الثمانية"
      ]
    },
    conditionsMap: [
      { cat: "شروط", label: "شروط وجوب الزكاة", def: "الإسلام، الحرية، البلوغ والعقل (عند الحنفية)، وملك النصاب التام.", ex: "نصاب الذهب 20 مثقالاً (85 جم) والفضة 200 درهم (595 جم)." },
      { cat: "أركان", label: "التمليك للفقير", def: "نقل ملكية المال المخرج إلى الفقير أو المسكين.", ex: "لا يكفي إطعام الفقير إباحةً بلا تمليك في الزكاة." },
      { cat: "واجبات", label: "النية المقارنة للأداء أو العزل", def: "قصد أداء فرض الزكاة عند الدفع أو عند عزل المال.", ex: "لو تصدق بكل ماله بلا نية سقطت عنه الزكاة استحساناً عند الحنفية." },
      { cat: "سنن", label: "البدء بالأقارب المحاويج", def: "تقديم ذوي الرحم غير الأصول والفروع.", ex: "دفع الزكاة للأخ الفقير أو العم المحتاج." },
      { cat: "مفسدات", label: "الدفع لمن لا يجوز صرفها إليه", def: "صرف الزكاة لغني أو أصل أو فرع أو بناء مسجد مباشرة.", ex: "إعطاء الزكاة للوالد أو الولد لا يُجزئ." }
    ],
    madhahib: {
      issue: "إخراج القيمة (النقود) في الزكاة وصدقة الفطر بدل العين",
      note: "تبسيط تعليمي للمقارنة الفقهية",
      rows: [
        { name: "الحنفية", ruling: "يجوز مطلقاً في الزكاة وصدقة الفطر والكفارات، بل هو أنفع للفقير في زماننا", source: "اللباب (1/145) — المقصود سدّ خَلّة الفقير" },
        { name: "المالكية", ruling: "لا يُجزئ إخراج القيمة في الفطرة إلا لضرورة أو مصلحة راجحة عند بعض المتأخرين", source: "مواهب الجليل" },
        { name: "الشافعية", ruling: "لا يُجزئ إخراج القيمة في زكاة الفطر والزروع، وتُخرج من غالب قوت البلد", source: "المجموع للنووي" },
        { name: "الحنابلة", ruling: "الأصل إخراج العين، وأجازه ابن تيمية عند الحاجة والمصلحة الراجحة", source: "الإنصاف ومجموع الفتاوى" }
      ]
    },
    gapChain: {
      title: "شروط وجوب الزكاة في المال — أكمل الشرط الناقص:",
      chain: ["1. الملك التام", "2. بلوغ النصاب", "3. [ ؟؟؟ ]", "4. الخلوّ من الدَّين"],
      options: [
        { text: "حولان الحول القمري (سنة قمرية كاملة)", correct: true },
        { text: "أن يكون المال عقاراً سكنياً", correct: false },
        { text: "موافقة الحاكم في كل دينار", correct: false }
      ],
      explanation: "يشترط في زكاة النقدين والسوائم وعروض التجارة مضيّ حولٍ قمري كامل (بخلاف الزروع والثمار فتجب عند الحصاد)."
    },
    terms: [
      { ar: "النِّصَاب", ru: "Нисаб (минимальный облагаемый порог)", def: "القدر المعيّن شرعاً الذي لا تجب الزكاة فيما دونه.", ex: "85 جراماً من الذهب الخالص." },
      { ar: "الحَوْل", ru: "Хауль (лунный год)", def: "مرور سنة قمرية كاملة على ملك النصاب.", ex: "من رمضان إلى رمضان الذي يليه." },
      { ar: "العُشْر", ru: "Ушр (десятина с урожая)", def: "الواجب في الخارج من الأرض المسقية بماء السماء دون مؤنة.", ex: "10% فيما سُقي بالمطر، ونصف العشر (5%) فيما سُقي بالآلة." }
    ],
    qaida: {
      principle: "«العِبْرَةُ فِي العُقُودِ لِلْمَقَاصِدِ وَالمَعَانِي لَا لِلْأَلْفَاظِ وَالمَبَانِي»",
      ru: "В договорах и предписаниях учитываются цели и смысл, а не только внешняя форма.",
      example: "جواز إخراج النقود في الزكاة لأن مقصودها إغناء الفقير وسدّ حاجته.",
      exception: "العبادات المحضة التي لم يُعقل معناها تبقى على التوقيف."
    },
    caseStudy: {
      facts: "تاجرٌ يملك بضاعةً في متجره بقيمة 10,000 دولار، وعنده سيولة نقدية 2,000 دولار، ولا ديون عليه.",
      rule: "تُضمّ عروض التجارة إلى النقود في تكميل النصاب وحساب الحول (اللباب: زكاة المال).",
      hukm: "يزكّي المجموع (12,000 دولار) بنسبة 2.5% فيخرج 300 دولار.",
      rationale: "لأن عروض التجارة مُعدّة للنماء والتقليب كالنقدين."
    }
  },

  siyam: {
    id: "siyam",
    title: "كتاب الصوم والاعتكاف",
    lessonsBadge: "اللباب: الدروس 54 – 58 | الهداية: الدروس 65 – 68",
    hukmTree: {
      "واجب / فرض": {
        rule: "صوم شهر رمضان أداءً وقضاءً، وصوم النذر والكفارة.",
        examples: ["الإمساك عن المفطرات من طلوع الفجر الصادق إلى غروب الشمس بنية."]
      },
      "مندوب / سنة": {
        rule: "صيام النوافل المرغّب فيها شرعاً.",
        examples: ["صيام الإثنين والخميس، ثلاثة أيام من كل شهر، وعاشوراء وعرفة."]
      },
      "مباح": {
        rule: "ما يُباح للصائم فعله ولا يؤثر في صومه.",
        examples: ["الاغتسال للتبرّد، واستعمال السواك، وذوق الطعام بطرف اللسان لحاجة دون بلع."]
      },
      "مكروه": {
        rule: "ما يُعرّض الصوم للفساد أو يُنقص أجره.",
        examples: ["المبالغة في المضمضة والاستنشاق، ومضغ العلك الذي لا يتحلل منه شيء."]
      },
      "حرام": {
        rule: "صيام الأيام المنهي عنها أو الفطر في رمضان بلا عذر.",
        examples: ["صيام يومي العيدين (الفطر والأضحى) وأيام التشريق الثلاثة."]
      }
    },
    situation: {
      prompt: "أكل الصائم أو شرب في نهار رمضان ناسياً تماماً لصومه، ثم تذكّر بعد أن شبع. ما الحكم؟",
      ruHint: "Постящийся поел и попил в Рамадан по забывчивости, а затем вспомнил.",
      options: [
        { text: "يتمّ صومه وصومه صحيح تام، ولا قضاء عليه ولا كفارة", correct: true },
        { text: "يفطر بقية اليوم ويقضي يوماً مكانه", correct: false },
        { text: "يلزمه القضاء والكفارة معاً", correct: false }
      ],
      explanation: "النسيان غير مفسد للصوم بإجماع الفقهاء لحديث الصحيحين: «من نسي وهو صائم فأكل أو شرب فليتمّ صومه، فإنما أطعمه الله وسقاه»."
    },
    ibadahSteps: {
      title: "ترتيب سنن وآداب الصائم في يومه:",
      correctOrder: [
        "تبييت النية (أو تجديدها قبل الضحى في رمضان عند الحنفية)",
        "تأخير السحور إلى قبيل الفجر الصادق",
        "حفظ اللسان والجوارح عن اللغو والرفث",
        "تعجيل الفطر عند تحقق غروب الشمس",
        "الإفطار على رطب أو تمر أو ماء والدعاء عند الفطر"
      ]
    },
    conditionsMap: [
      { cat: "شروط", label: "شروط وجوب الصوم وصحته", def: "الإسلام، البلوغ، العقل، الصحة، الإقامة، والخلو من الحيض والنفاس.", ex: "المسافر والمريض لهما رخصة الفطر مع القضاء." },
      { cat: "أركان", label: "الإمساك عن المفطرات", def: "الكفّ عن شهوتي البطن والفرج من الفجر إلى الغروب.", ex: "الامتناع عن الطعام والشراب والجماع." },
      { cat: "واجبات", label: "النية المعتبرة", def: "قصد الصوم وتمييز الفرض عن النفل.", ex: "تُجزئ نية رمضان من الليل إلى ما قبل نصف النهار الشرعي عند الحنفية." },
      { cat: "سنن", label: "السحور وتعجيل الفطر", def: "الهدي النبوي في الصيام.", ex: "قوله ﷺ: «تسحّروا فإن في السحور بركة»." },
      { cat: "مفسدات", label: "موجبات القضاء فقط vs القضاء والكفارة", def: "التفريق بين ما يوجب القضاء وحده وما يوجب الكفارة العظمى.", ex: "الأكل عمداً في رمضان يوجب القضاء والكفارة عند الحنفية، والقيء عمداً يوجب القضاء فقط." }
    ],
    madhahib: {
      issue: "موجب الكفارة العظمى في نهار رمضان",
      note: "تبسيط تعليمي للمقارنة الفقهية",
      rows: [
        { name: "الحنفية", ruling: "تجب الكفارة بالجماع وبكل أكلٍ أو شربٍ متعمّدٍ لغذاءٍ أو دواءٍ بلا عذر", source: "اللباب (1/166) — هتك حرمة الشهر متعمداً" },
        { name: "المالكية", ruling: "تجب الكفارة بالجماع وبالأكل والشرب المتعمدين انتهاكاً لحرمة الصوم", source: "مختصر خليل" },
        { name: "الشافعية", ruling: "تجب الكفارة بالجماع في نهار رمضان خاصةً، والأكل عمداً يوجب القضاء والتوبة", source: "المنهاج للنووي" },
        { name: "الحنابلة", ruling: "تجب الكفارة بالجماع خاصةً دون الأكل والشرب", source: "زاد المستقنع" }
      ]
    },
    gapChain: {
      title: "ترتيب خصال كفارة الصيام العظمى — أكمل الخصلة الناقصة:",
      chain: ["1. عتق رقبة مؤمنة (عند وجودها)", "2. [ ؟؟؟ ]", "3. إطعام ستين مسكيناً"],
      options: [
        { text: "صيام شهرين متتابعين", correct: true },
        { text: "صيام عشرة أيام متفرقة", correct: false },
        { text: "التصدق بربع العشر", correct: false }
      ],
      explanation: "كفارة رمضان على الترتيب: عتق رقبة، فإن عجز فصيام شهرين متتابعين، فإن عجز فإطعام ستين مسكيناً."
    },
    terms: [
      { ar: "الفَجْر الصَّادِق", ru: "Истинный рассвет (Фаджр садык)", def: "البياض المستطير المعترض في الأفق؛ وبه يبدأ وقت الصوم وصلاة الفجر.", ex: "يُحرَّم عند طلوعه الطعام والشراب على الصائم." },
      { ar: "القَضَاء", ru: "Када (восполнение пропущенного дня)", def: "صيام يومٍ مكان اليوم الذي أفطره بعذر أو بغير عذر.", ex: "قضاء الحائض والمسافر أيام رمضان." },
      { ar: "الاعْتِكَاف", ru: "И‘тикаф (пребывание в мечети)", def: "لزوم المسجد بنية العبادة والتفرغ لطاعة الله.", ex: "الاعتكاف المسنون في العشر الأواخر من رمضان." }
    ],
    qaida: {
      principle: "«الضَّرُورَاتُ تُبِيحُ المَحْظُورَاتِ»",
      ru: "Крайняя необходимость делает дозволенным запретное.",
      example: "جواز الفطر للصائم إذا خاف على نفسه الهلاك أو شدة المرض.",
      exception: "«الضَّرُورَةُ تُقَدَّرُ بِقَدَرِهَا» — فلا يتوسع في الفطر بعد زوال العذر."
    },
    caseStudy: {
      facts: "صائمٌ تمضمض للوضوء في نهار رمضان من غير مبالغة، فسبق الماء إلى حلقه خطأً وهو ذاكرٌ لصومه.",
      rule: "الخطأ مع تذكّر الصوم مفسدٌ للصوم وموجبٌ للقضاء دون الكفارة (اللباب: كتاب الصوم).",
      hukm: "يفسد صومه وعليه قضاء يومٍ واحدٍ فقط بعد رمضان، ولا كفارة عليه.",
      rationale: "لأن الكفارة إنما تجب بالجناية الكاملة (التعمد بلا شبهة ولا خطأ)."
    }
  },

  hajj: {
    id: "hajj",
    title: "كتاب الحج والعمرة ومناسكهما",
    lessonsBadge: "اللباب: الدروس 59 – 74 | الهداية: الدروس 69 – 79",
    hukmTree: {
      "واجب / فرض": {
        rule: "الفرض ما يفوت الحج بفواته (الوقوف بعرفة وطواف الإفاضة)، والواجب يُجبر تركه بدم.",
        examples: [
          "الإحرام، الوقوف بعرفة، وطواف الإفاضة (فرائض الحج).",
          "السعي بين الصفا والمروة، المبيت بمزدلفة، رمي الجمار، والحلق أو التقصير (واجبات عند الحنفية)."
        ]
      },
      "مندوب / سنة": {
        rule: "سنن الحج المؤكدة وهيئاته.",
        examples: ["طواف القدوم للآفاقي، الرَّمَل في الأشواط الثلاثة الأولى، والاضطباع."]
      },
      "مباح": {
        rule: "ما يُباح للمُحرم فعله ولا فدية فيه.",
        examples: ["الاستظلال بالمظلة أو الخيمة أو السيارة، والاغتسال بغير طيب، ولبس الخاتم والحزام."]
      },
      "مكروه": {
        rule: "مكروهات الإحرام والطواف.",
        examples: ["الجدال والمراء في الحج، ومزاحمة النساء عند الحجر الأسود."]
      },
      "حرام": {
        rule: "محظورات الإحرام التي توجب الفدية أو تُفسد النسك.",
        examples: ["لبس المخيط للرجل، تغطية الرأس، التطيّب، قص الشعر والأظفار، والجماع قبل التحلل."]
      }
    },
    situation: {
      prompt: "محرمٌ بالحج نسي في اليوم الأول من إحرامه فلبس قميصاً مخيطاً لمدة ساعة، ثم تذكّر فنزعه فوراً. ما الحكم؟",
      ruHint: "Паломник в состоянии ихрама по забывчивости надел сшитую одежду, а вспомнив — сразу снял.",
      options: [
        { text: "عليه صدقة (أو دم إذا لبسه يوماً كاملاً) عند الحنفية، وحجّه صحيح", correct: true },
        { text: "فسد حجّه ويلزمه العودة إلى بلده فوراً", correct: false },
        { text: "لا شيء عليه مطلقاً ولو لبسه أسبوعاً", correct: false }
      ],
      explanation: "عند الحنفية: محظورات الإحرام في اللبس والطيب والحلق يستوي فيها العامد والناسي في وجوب الجزاء (الدم إن استمر يوماً كاملاً، والصدقة فيما دونه) مع سقوط الإثم عن الناسي (اللباب: باب الجنايات)."
    },
    ibadahSteps: {
      title: "ترتيب أعمال الحج الأساسية (من الميقات إلى طواف الوداع):",
      correctOrder: [
        "الإحرام من الميقات والتلبية",
        "الوقوف بعرفة يوم التاسع من ذي الحجة",
        "المبيت بمزدلفة وجمع الحصى",
        "رمي جمرة العقبة ثم النحر ثم الحلق أو التقصير (يوم النحر)",
        "طواف الإفاضة والسعي بين الصفا والمروة",
        "رمي الجمار أيام التشريق ثم طواف الوداع للآفاقي"
      ]
    },
    conditionsMap: [
      { cat: "شروط", label: "شروط وجوب الحج", def: "الإسلام، البلوغ، العقل، الحرية، والاستطاعة (الزاد والراحلة وأمن الطريق).", ex: "ويُشترط للمرأة وجود زوج أو محرم في السفر عند الحنفية." },
      { cat: "أركان", label: "أركان الحج (فرائضه)", def: "الإحرام (شرط/ركن)، الوقوف بعرفة، وطواف الإفاضة.", ex: "من فاته الوقوف بعرفة فاته الحج وتحلل بعمرة." },
      { cat: "واجبات", label: "واجبات الحج عند الحنفية", def: "ما يُجبر تركه بدمٍ ولا يفسد الحج بفواته.", ex: "السعي بين الصفا والمروة، الوقوف بمزدلفة، رمي الجمار، الحلق، وطواف الصدر." },
      { cat: "سنن", label: "سنن الحج", def: "أفعال الإحرام والتروية والخطب.", ex: "الإكثار من التلبية، والمبيت بمنى ليلة عرفة." },
      { cat: "مفسدات", label: "مفسد الحج الوحيد", def: "الجماع قبل الوقوف بعرفة.", ex: "يُفسد الحج ويمضي فيه ويقضيه من قابل وعليه شاة." }
    ],
    madhahib: {
      issue: "حكم السعي بين الصفا والمروة في الحج والعمرة",
      note: "تبسيط تعليمي للمقارنة الفقهية",
      rows: [
        { name: "الحنفية", ruling: "واجبٌ من واجبات الحج والعمرة، يُجبر تركه بدمٍ ويصح الحج بدونه", source: "اللباب (1/183) — لأن الركن المنصوص في القرآن هو الطواف بالبيت" },
        { name: "المالكية", ruling: "ركنٌ من أركان الحج والعمرة لا يتم النسك إلا به", source: "مختصر خليل" },
        { name: "الشافعية", ruling: "ركنٌ من أركان الحج والعمرة لا يُجبر بدم", source: "المنهاج للنووي" },
        { name: "الحنابلة", ruling: "ركنٌ لا يتم الحج ولا العمرة إلا به", source: "زاد المستقنع" }
      ]
    },
    gapChain: {
      title: "أعمال يوم النحر (العاشر من ذي الحجة) بالترتيب المسنون — أكمل العمل الناقص:",
      chain: ["1. رمي جمرة العقبة الكبرى", "2. ذبح الهدي (للمتمتع والقارن)", "3. [ ؟؟؟ ]", "4. طواف الإفاضة"],
      options: [
        { text: "الحلق أو التقصير", correct: true },
        { text: "الوقوف بعرفة", correct: false },
        { text: "طواف القدوم", correct: false }
      ],
      explanation: "الترتيب المسنون يوم العيد: الرمي، ثم النحر، ثم الحلق أو التقصير (وبه يحصل التحلل الأصغر)، ثم طواف الإفاضة."
    },
    terms: [
      { ar: "التَّمَتُّع", ru: "Таматту‘ (хадж с умрой в один сезон)", def: "أن يُحرم بالعمرة في أشهر الحج ويفرغ منها، ثم يُحرم بالحج من مكة في عامه.", ex: "أفضل الأنساك عند الحنابلة، وعليه دم شكران." },
      { ar: "القِرَان", ru: "Киран (совмещение умры и хаджа)", def: "أن يُحرم بالعمرة والحج معاً من الميقات بإحرام واحد.", ex: "أفضل الأنساك عند الحنفية، وعليه دم شكران." },
      { ar: "الإِفْرَاد", ru: "Ифрад (только хадж)", def: "أن يُحرم بالحج وحده من الميقات دون عمرة في سفرته.", ex: "لا دم عليه، وهو أفضل الأنساك عند الشافعية والمالكية." }
    ],
    qaida: {
      principle: "«إِذَا ضَاقَ الأَمْرُ اتَّسَعَ»",
      ru: "Когда дело стесняется, оно расширяется (облегчается).",
      example: "جواز تأخير طواف الإفاضة للمرأة الحائض أو الرمي ليلاً عند شدة الزحام.",
      exception: "لا يُترخّص في ترك ركن الوقوف بعرفة لأن وقته محدد شرعاً."
    },
    caseStudy: {
      facts: "حاجٌّ آفاقيٌّ (من خارج مكة) أتمّ مناسك الحج كلها، ثم سافر إلى بلده نسياناً دون أن يطوف طواف الوداع (طواف الصَّدَر).",
      rule: "طواف الوداع واجبٌ على الآفاقي غير الحائض والنفساء عند الحنفية (اللباب: باب الجنايات).",
      hukm: "حجّه صحيح ويلزمه دمٌ (ذبح شاة في الحرم) لترك الواجب، فإن عاد وطاف قبل مجاوزة الميقات سقط عنه الدم.",
      rationale: "لأن الواجب في الحج يُجبر بالدم إذا تعذّر تداركه."
    }
  },

  buyu: {
    id: "buyu",
    title: "كتاب البيوع والمعاملات (الانعقاد والخيارات والفساد والربا والسلم والصرف)",
    lessonsBadge: "اللباب: الدروس 75 – 96 (ج ٢، ص ٣–٥٣) | فقه البيوع",
    hukmTree: {
      "واجب / فرض": {
        rule: "ما يلزم لصحة البيع ولزومه شرعاً في المعاملات المالية.",
        examples: [
          "التراضي والانعقاد بالإيجاب والقبول (أو التعاطي) مع معلومية المبيع والثمن (اللباب ج ٢، ص ٣–٥).",
          "التقابض في مجلس العقد في باب الصرف (بيع الأثمان بعضها ببعض) قبل التفرق بالأبدان (اللباب ج ٢، ص ٤٧)."
        ]
      },
      "مندوب / سنة": {
        rule: "ما يُندب إليه في البيع والشراء تحرياً للبركة ودفعاً للنزاع.",
        examples: [
          "السماحة في البيع والشراء والإقالة للندمان (اللباب: باب الإقالة ج ٢، ص ٣١).",
          "بيان أوصاف المبيع وتوثيق الديون بالكتابة والإشهاد."
        ]
      },
      "مباح": {
        rule: "الأصل في البيوع والمعاملات الإباحة ما لم يقم دليل على التحريم أو الفساد.",
        examples: [
          "اشتراط خيار الشرط للبائع أو المشتري ثلاثة أيام فأقل عند أبي حنيفة (اللباب ج ٢، ص ١٢).",
          "بيع المرابحة والتولية مع بيان رأس المال الأول بصدق وأمانة (اللباب ج ٢، ص ٣٣)."
        ]
      },
      "مكروه": {
        rule: "بيوع صحيحة في أصلها لكنها مكروهة تحريماً أو تنزيهاً لأمر خارج عن العقد.",
        examples: [
          "السوم على سوم أخيه بعد استقرار التراضي، والنجش، وتلقي الجلب مع الإضرار، والبيع وقت النداء للجمعة (اللباب ج ٢، ص ٣٠).",
          "التفريق بين الصغيرين ذوي الرحم المحرم في البيع."
        ]
      },
      "حرام": {
        rule: "البيوع الباطلة أو الفاسدة المنهي عنها شرعاً.",
        examples: [
          "الربا بنوعيه (ربا الفضل وربا النسيئة) في المكيل والموزون عند اتحاد الجنس (اللباب ج ٢، ص ٣٦).",
          "بيع المعدوم والغرر الفاحش كبيع السمك في الماء قبل اصطياده والطير في الهواء (اللباب ج ٢، ص ٢٤)."
        ]
      }
    },
    situation: {
      prompt: "اشترى رجلٌ سلعةً غائبةً لم يرها وقت العقد، فلما رآها بعد يومين لم تعجبه فأراد فسخ البيع من غير عيبٍ فيها. ما الحكم عند الحنفية؟",
      ruHint: "Покупатель приобрёл товар, не видя его при заключении договора; увидев через два дня, он захотел расторгнуть сделку без наличия дефекта.",
      options: [
        { text: "له حق الفسخ بـ «خيار الرؤية» عند الحنفية، ولا يلزم البيع إلا بعد الرؤية والرضا", correct: true },
        { text: "البيع باطل من أصله ولا يجوز شراء الغائب مطلقاً", correct: false },
        { text: "ليس له الفسخ إلا إذا وجد عيباً فاحشاً في السلعة", correct: false }
      ],
      explanation: "عند الحنفية يصح شراء العين الغائبة ويثبت للمشتري «خيار الرؤية» بمجرد الرؤية؛ فله أن يمضي العقد أو يفسخه بلا عيب (اللباب في شرح الكتاب ج ٢، ص ١٥؛ فقه البيوع)."
    },
    ibadahSteps: {
      title: "ترتيب أبواب كتاب البيوع في مختصر القدوري وشرح اللباب:",
      correctOrder: [
        "انعقاد البيع بالإيجاب والقبول والتسليم",
        "خيار الشرط (يمنع ابتداء الحكم)",
        "خيار الرؤية (يمنع تمام الحكم)",
        "خيار العيب (يمنع لزوم العقد)",
        "البيع الفاسد والباطل والمكروه",
        "الإقالة والمرابحة والربا والسلم والصرف"
      ]
    },
    conditionsMap: [
      { cat: "أركان", label: "الإيجاب والقبول", def: "الصيغة الدالة على التمليك والتملك بلفظ الماضي أو ما يقوم مقامه كالتعاطي.", ex: "بعتك هذا الكتاب بعشرة، فقال: اشتريت (اللباب ج ٢، ص ٣)." },
      { cat: "شروط", label: "شروط الانعقاد والصحة", def: "أهلية العاقدين، ومالية المبيع وتقوّمه، والقدرة على التسليم، ومعلومية الثمن والمبيع.", ex: "انتفاء الجهالة الفاحشة والغرر والشرط الفاسد." },
      { cat: "خيارات", label: "الخيارات الثلاثة", def: "خيار الشرط (يمنع ابتداء الحكم)، خيار الرؤية (يمنع تمامه)، خيار العيب (يمنع اللزوم).", ex: "اللباب ج ٢، ص ١٢–٢٤." },
      { cat: "فساد", label: "الفرق بين الباطل والفاسد", def: "الباطل ما اختل ركنه أو محله فلا يفيد ملكاً أصلاً؛ والفاسد ما شُرع بأصله دون وصفه فيفيد الملك بالقبض مع وجوب الفسخ.", ex: "بيع الميتة باطل؛ والبيع بثمن مجهول أو إلى أجل مجهول فاسد (اللباب ج ٢، ص ٢٤)." },
      { cat: "مفسدات", label: "الربا والشرط الفاسد", def: "فضل خالٍ عن عوض مشروط في البيع، أو شرط لا يقتضيه العقد وفيه منفعة لأحد العاقدين.", ex: "بيع القمح بالقمح متفاضلاً، أو بيع دار بشرط أن يسكنها البائع شهراً." }
    ],
    madhahib: {
      issue: "ثبوت «خيار المجلس» بعد الإيجاب والقبول قبل تفرق العاقدين",
      note: "تبسيط تعليمي للمقارنة الفقهية (اللباب وفقه البيوع)",
      rows: [
        { name: "الحنفية", ruling: "لا يثبت خيار المجلس؛ بل يلزم البيع بمجرد الإيجاب والقبول في المجلس", source: "اللباب (ج ٢، ص ٤) — والمراد بالتفرق التفرق بالأقوال" },
        { name: "المالكية", ruling: "لا يثبت خيار المجلس كالحنفية، ويلزم العقد بالصيغة التامة", source: "مختصر خليل — عمل أهل المدينة" },
        { name: "الشافعية", ruling: "يثبت خيار المجلس لكل من العاقدين ما لم يتفرقا بأبدانهما أو يتخايرا", source: "المنهاج للنووي — حديث: البيّعان بالخيار ما لم يتفرقا" },
        { name: "الحنابلة", ruling: "يثبت خيار المجلس كالشافعية حتى يتفرقا بأبدانهما عرفاً", source: "زاد المستقنع" }
      ]
    },
    gapChain: {
      title: "ترتيب الخيارات الثلاثة عند القدوري والميداني — أكمل الخيار الأوسط:",
      chain: ["1. خيار الشرط (يمنع ابتداء الحكم)", "2. [ ؟؟؟ ] (يمنع تمام الحكم)", "3. خيار العيب (يمنع اللزوم)"],
      options: [
        { text: "خيار الرؤية", correct: true },
        { text: "خيار المجلس", correct: false },
        { text: "خيار الغبن", correct: false }
      ],
      explanation: "قدّم القدوري خيار الشرط لأنه يمنع ابتداء الحكم، وعقّبه بخيار الرؤية لأنه يمنع تمامه، وأخّر خيار العيب لأنه يمنع اللزوم (اللباب ج ٢، ص ١٢)."
    },
    terms: [
      { ar: "البَيْعُ الفَاسِد", ru: "Недействительная по описанию сделка (фасид)", def: "ما كان مشروعاً بأصله دون وصفه؛ كالبيع بشرط فاسد أو ثمن مجهول، ويفيد الملك بالقبض مع وجوب فسخه.", ex: "بيع السلعة إلى أجل مجهول كقدوم فلان (اللباب ج ٢، ص ٢٤)." },
      { ar: "الإِقَالَة", ru: "Икаля (взаимное расторжение сделки)", def: "رفع عقد البيع الصحيح وإلغاء أثره بتراضي العاقدين بمثل الثمن الأول.", ex: "هي فسخٌ في حق المتعاقدين، وبيع جديد في حق غيرهما عند أبي حنيفة (اللباب ج ٢، ص ٣١)." },
      { ar: "السَّلَم", ru: "Салям (предоплата за товар с отсроченной поставкой)", def: "بيع آجلٍ بعاجل؛ أي تسليم رأس المال في المجلس لسلعة موصوفة في الذمة إلى أجل معلوم.", ex: "دفع ثمن قمح موصوف يُسلَّم بعد ستة أشهر (اللباب ج ٢، ص ٤٠)." },
      { ar: "الصَّرْف", ru: "Сарф (обмен валют / золота и серебра)", def: "بيع الأثمان بعضها ببعض (الذهب والفضة والنقود)؛ ويشترط فيه التقابض في المجلس.", ex: "صرف الدولار بالريال يداً بيد في مجلس العقد (اللباب ج ٢، ص ٤٧)." }
    ],
    qaida: {
      principle: "«العِبْرَةُ فِي العُقُودِ لِلْمَقَاصِدِ وَالمَعَانِي لَا لِلْأَلْفَاظِ وَالمَبَانِي»",
      ru: "В договорах решающее значение имеют цели и смысл, а не внешняя словесная форма.",
      example: "الهبة بشرط العوض تأخذ حكم البيع؛ والكفالة بشرط براءة الأصيل تأخذ حكم الحوالة (شرح القواعد الفقهية ص ٥٥).",
      exception: "العقود التي يُشترط فيها لفظ خاص أو صيغة توقيفية لا تتسع للمعنى وحده."
    },
    caseStudy: {
      facts: "اتفق تاجران على صرف مبلغ 1,000 دولار بعملة أخرى، فسلّم أحدهما المبلغ واتفقا على أن يُسلّم الآخر البدل في اليوم التالي ثم افترقا.",
      rule: "يشترط في عقد الصرف (بيع الأثمان بالأثمان) التقابض في مجلس العقد قبل الافتراق بالأبدان (اللباب ج ٢، ص ٤٧؛ فقه البيوع).",
      hukm: "يبطل عقد الصرف بالافتراق قبل القبض، ويجب ردّ ما قُبض أو إنشاء عقد جديد بالتقابض الفوري.",
      rationale: "لتحقق ربا النسيئة المحرم بنص حديث عبادة بن الصامت: «فإذا اختلفت هذه الأصناف فبيعوا كيف شئتم إذا كان يداً بيد»."
    }
  }
};

const FIQH_ROADMAP_ORDER = [
  { id: "tahara", label: "الطهارة" },
  { id: "salah", label: "الصلاة" },
  { id: "zakah", label: "الزكاة" },
  { id: "siyam", label: "الصيام" },
  { id: "hajj", label: "الحج" },
  { id: "buyu", label: "البيوع" }
];

let currentFiqhTopic = "tahara";
let currentFiqhToolFilter = "all";
let currentHukmBranch = "واجب / فرض";
let currentTermIdx = 0;
let currentTermFlipped = false;
let currentStepsState = [];
let lastSyncedCourseLessonKey = "";

window.selectFiqhMajlisTopic = function (topicId) {
  if (!FIQH_MAJLIS_DATA[topicId]) return;
  currentFiqhTopic = topicId;
  const data = FIQH_MAJLIS_DATA[topicId];
  currentHukmBranch = Object.keys(data.hukmTree)[0];
  currentTermIdx = 0;
  currentTermFlipped = false;
  const orig = [...data.ibadahSteps.correctOrder];
  currentStepsState = orig.length > 2 ? [orig[1], orig[0], ...orig.slice(2)] : orig;

  document.querySelectorAll("#fiqhTopicSwitcher .chip").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.ftopic === topicId);
  });
  window.renderFiqhMajlis();
};

window.filterFiqhMajlisTool = function (toolId) {
  currentFiqhToolFilter = toolId;
  document.querySelectorAll("#fiqhToolsNav .fm-tool-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.fmtool === toolId);
  });
  document.querySelectorAll("#fiqhMajlisGrid .fm-widget-card").forEach(card => {
    const show = toolId === "all" || card.dataset.fmcard === toolId;
    card.style.display = show ? "flex" : "none";
  });
};

window.renderFiqhMajlis = function () {
  const roadmapEl = document.getElementById("fiqhRoadmapBar");
  const gridEl = document.getElementById("fiqhMajlisGrid");
  if (!roadmapEl || !gridEl) return;

  const data = FIQH_MAJLIS_DATA[currentFiqhTopic];
  const currentIdx = FIQH_ROADMAP_ORDER.findIndex(r => r.id === currentFiqhTopic);

  roadmapEl.innerHTML = FIQH_ROADMAP_ORDER.map((node, idx) => {
    const cls = idx === currentIdx ? "current" : (idx < currentIdx ? "done" : "");
    const statusIcon = idx === currentIdx ? "📍" : (idx < currentIdx ? "✓" : "○");
    const arrow = idx < FIQH_ROADMAP_ORDER.length - 1 ? `<span class="fm-road-arrow">←</span>` : "";
    return `
      <button type="button" class="fm-road-node ${cls}" onclick="selectFiqhMajlisTopic('${node.id}')">
        <span>${statusIcon}</span>
        <span>${node.label}</span>
      </button>
      ${arrow}
    `;
  }).join("") + `<span class="muted-sm" style="margin-right:auto;">${data.lessonsBadge}</span>`;

  if (!currentStepsState.length) {
    const orig = [...data.ibadahSteps.correctOrder];
    currentStepsState = [orig[1], orig[0], ...orig.slice(2)];
  }

  const branches = Object.keys(data.hukmTree);
  const activeBranch = data.hukmTree[currentHukmBranch] || data.hukmTree[branches[0]];
  const termObj = data.terms[currentTermIdx % data.terms.length];

  const hajjCanvaCardHtml = currentFiqhTopic === "hajj" ? `
    <article class="fm-widget-card gold-top" style="grid-column: 1 / -1;" data-fmcard="all">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🕋 العرض التقديمي التفاعلي لمناسك العمرة والحج («Умра — Презентация» • Canva 25 слайдов)</span>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-gold btn-xs" onclick="if(typeof window.openUmrahCanvaModal==='function') window.openUmrahCanvaModal(0, 'interactive');">
            ⛶ فتح العرض بملء الشاشة
          </button>
          <a href="https://canva.link/e71ok03m42rxegf" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-xs" style="text-decoration:none;">
            ↗ رابط Canva الأصلي (canva.link/e71ok03m42rxegf)
          </a>
        </div>
      </div>
      <div id="fiqhMajlisCanvaUmrahWrap">
        ${typeof window.renderCanvaUmrahViewerHtml === "function" ? window.renderCanvaUmrahViewerHtml("umrahMajlis") : ""}
      </div>
    </article>
  ` : "";

  gridEl.innerHTML = `
    ${hajjCanvaCardHtml}
    <!-- 2. Дерево хукма -->
    <article class="fm-widget-card" data-fmcard="hukm-tree">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🌳 شجرة الحكم التكليفي (${data.title})</span>
        <span class="tag">الأحكام الخمسة</span>
      </div>
      <div class="fm-hukm-branches">
        ${branches.map(b => `
          <button type="button" class="fm-hukm-pill ${b === currentHukmBranch ? "active" : ""}" onclick="selectFiqhHukmBranch('${b}')">${b}</button>
        `).join("")}
      </div>
      <div class="fm-detail-box">
        <p style="margin-bottom:8px;"><strong>الضابط:</strong> ${activeBranch.rule}</p>
        <ul style="padding-right:18px; margin:0;">
          ${activeBranch.examples.map(ex => `<li>${ex}</li>`).join("")}
        </ul>
      </div>
    </article>

    <!-- 3. «Каков الحكم؟» -->
    <article class="fm-widget-card gold-top" data-fmcard="what-hukm">
      <div class="fm-widget-head">
        <span class="fm-widget-title">❓ «ما الحكم؟» — مسألة تطبيقية</span>
        <span class="tag gold-tag">اختبر فقهك</span>
      </div>
      <p style="font-weight:700; font-size:0.98rem;">${data.situation.prompt}</p>
      <div class="ru-note">${data.situation.ruHint}</div>
      <div class="fm-options-col" id="fmSituationOptions">
        ${data.situation.options.map((opt, idx) => `
          <button type="button" class="fm-choice-btn" onclick="checkFiqhSituation(${idx})">${opt.text}</button>
        `).join("")}
      </div>
      <div id="fmSituationExplain" class="fm-detail-box hidden"></div>
    </article>

    <!-- 4. Пошаговая عبادات-схема -->
    <article class="fm-widget-card" data-fmcard="ibadah-steps">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🔢 خطوات العبادة المرتبة</span>
        <button type="button" class="btn btn-primary btn-xs" onclick="verifyFiqhStepsOrder()">✓ تحقق من الترتيب</button>
      </div>
      <p class="muted-sm">${data.ibadahSteps.title}</p>
      <div class="fm-steps-list" id="fmStepsList">
        ${currentStepsState.map((st, idx) => `
          <div class="fm-step-item" draggable="true" data-step-idx="${idx}">
            <span>${idx + 1}. ${st}</span>
            <div class="fm-step-arrows">
              <button type="button" class="btn btn-outline btn-xs" onclick="moveFiqhStep(${idx}, -1)" title="أعلى">↑</button>
              <button type="button" class="btn btn-outline btn-xs" onclick="moveFiqhStep(${idx}, 1)" title="أسفل">↓</button>
            </div>
          </div>
        `).join("")}
      </div>
      <div id="fmStepsFeedback" class="muted-sm"></div>
    </article>

    <!-- 5. Карта условий -->
    <article class="fm-widget-card" data-fmcard="conditions-map">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🧭 خريطة الشروط والأركان والواجبات</span>
        <span class="tag">اضغط للتفصيل</span>
      </div>
      <div class="fm-hukm-branches">
        ${data.conditionsMap.map((c, idx) => `
          <button type="button" class="fm-hukm-pill ${idx === 0 ? "active" : ""}" onclick="showFiqhConditionDetail(${idx}, this)">${c.cat}: ${c.label}</button>
        `).join("")}
      </div>
      <div id="fmConditionDetailBox" class="fm-detail-box">
        <p style="margin-bottom:6px;"><strong>التعريف:</strong> ${data.conditionsMap[0].def}</p>
        <p style="margin:0;"><strong>المثال:</strong> ${data.conditionsMap[0].ex}</p>
      </div>
    </article>

    <!-- 6. Сравнение мазхабов -->
    <article class="fm-widget-card gold-top" data-fmcard="madhahib">
      <div class="fm-widget-head">
        <span class="fm-widget-title">⚖️ مقارنة المذاهب الأربعة</span>
        <span class="fm-simplify-badge">⚠️ ${data.madhahib.note}</span>
      </div>
      <p style="font-weight:700;">المسألة: ${data.madhahib.issue}</p>
      <div style="overflow-x:auto;">
        <table class="fm-madhhab-table">
          <thead>
            <tr>
              <th>المذهب</th>
              <th>الحكم المعتمد</th>
              <th>المصدر / التعليل</th>
            </tr>
          </thead>
          <tbody>
            ${data.madhahib.rows.map(r => `
              <tr class="${r.name === "الحنفية" ? "highlight-madhhab" : ""}">
                <td><strong>${r.name}</strong></td>
                <td>${r.ruling}</td>
                <td class="muted-sm">${r.source}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </article>

    <!-- 7. «Найди пропуск» -->
    <article class="fm-widget-card" data-fmcard="find-gap">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🧩 «اكتشف النقص» في السلسلة الفقهية</span>
        <span class="tag">تمرين استحضار</span>
      </div>
      <p class="muted-sm">${data.gapChain.title}</p>
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        ${data.gapChain.chain.map(item => `
          <span class="tag ${item.includes("؟؟؟") ? "gold-tag" : ""}">${item}</span>
        `).join(" → ")}
      </div>
      <div class="fm-options-col" id="fmGapOptions">
        ${data.gapChain.options.map((opt, idx) => `
          <button type="button" class="fm-choice-btn" onclick="checkFiqhGap(${idx})">${opt.text}</button>
        `).join("")}
      </div>
      <div id="fmGapExplain" class="fm-detail-box hidden"></div>
    </article>

    <!-- 8. Карточки терминов -->
    <article class="fm-widget-card" data-fmcard="terms">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🗂️ بطاقات المصطلحات الفقهية</span>
        <span class="muted-sm">${currentTermIdx + 1} / ${data.terms.length}</span>
      </div>
      <div class="fm-term-flip" onclick="flipFiqhTermCard()">
        <div class="fm-term-ar">${termObj.ar}</div>
        <div class="muted-sm" dir="ltr">${termObj.ru}</div>
        ${currentTermFlipped ? `
          <div class="fm-detail-box" style="text-align:right; margin-top:8px;">
            <p style="margin-bottom:4px;"><strong>التعريف:</strong> ${termObj.def}</p>
            <p style="margin:0;"><strong>المثال:</strong> ${termObj.ex}</p>
          </div>
        ` : `<span class="muted-sm">اضغط على البطاقة لإظهار التعريف والمثال</span>`}
      </div>
      <div style="display:flex; justify-content:space-between; gap:8px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="stepFiqhTerm(-1)">➡ السابق</button>
        <button type="button" class="btn btn-gold btn-sm" onclick="flipFiqhTermCard()">🔄 اقلب البطاقة</button>
        <button type="button" class="btn btn-primary btn-sm" onclick="stepFiqhTerm(1)">التالي ⬅</button>
      </div>
    </article>

    <!-- 9. Правило и исключение -->
    <article class="fm-widget-card gold-top" data-fmcard="qawaid">
      <div class="fm-widget-head">
        <span class="fm-widget-title">📜 القاعدة الفقهية والاستثناء</span>
        <span class="tag gold-tag">الأشباه والنظائر</span>
      </div>
      <div style="font-family:'Amiri',serif; font-size:1.45rem; font-weight:700; color:var(--primary); text-align:center; padding:8px; background:var(--surface-alt); border-radius:10px;">
        ${data.qaida.principle}
        <div class="muted-sm" dir="ltr" style="font-family:'Tajawal',sans-serif; font-size:0.84rem; margin-top:4px;">${data.qaida.ru}</div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('fmQaidaReveal').classList.toggle('hidden')">
        👁️ إظهار / إخفاء المثال والاستثناء
      </button>
      <div id="fmQaidaReveal" class="fm-detail-box hidden">
        <p style="margin-bottom:6px;"><strong>التطبيق:</strong> ${data.qaida.example}</p>
        <p style="margin:0;"><strong>الاستثناء:</strong> ${data.qaida.exception}</p>
      </div>
    </article>

    <!-- 10. Разбор случая -->
    <article class="fm-widget-card" style="grid-column: 1 / -1;" data-fmcard="case-study">
      <div class="fm-widget-head">
        <span class="fm-widget-title">🔍 تحليل نازلة فقهية (الوقائع ← القاعدة ← الحكم ← التعليل)</span>
        <span class="tag">منهج التكييف الفقهي</span>
      </div>
      <div class="fm-case-pipeline">
        <div class="fm-case-step"><strong>1. الوقائع (السؤال)</strong>${data.caseStudy.facts}</div>
        <div class="fm-case-step"><strong>2. القاعدة المنطبقة</strong>${data.caseStudy.rule}</div>
        <div class="fm-case-step"><strong>3. الحكم الشرعي</strong>${data.caseStudy.hukm}</div>
        <div class="fm-case-step"><strong>4. التعليل الفقهي</strong>${data.caseStudy.rationale}</div>
      </div>
    </article>
  `;

  bindFiqhDragAndDrop();
  window.filterFiqhMajlisTool(currentFiqhToolFilter);
};

window.selectFiqhHukmBranch = function (branch) {
  currentHukmBranch = branch;
  window.renderFiqhMajlis();
};

window.checkFiqhSituation = function (idx) {
  const data = FIQH_MAJLIS_DATA[currentFiqhTopic].situation;
  const btns = document.querySelectorAll("#fmSituationOptions .fm-choice-btn");
  btns.forEach((b, i) => {
    b.classList.remove("is-correct", "is-wrong");
    if (data.options[i].correct) b.classList.add("is-correct");
    else if (i === idx) b.classList.add("is-wrong");
  });
  const exp = document.getElementById("fmSituationExplain");
  exp.innerHTML = `<strong>التوجيه الفقهي:</strong> ${data.explanation}`;
  exp.classList.remove("hidden");
};

window.moveFiqhStep = function (idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= currentStepsState.length) return;
  const tmp = currentStepsState[idx];
  currentStepsState[idx] = currentStepsState[target];
  currentStepsState[target] = tmp;
  window.renderFiqhMajlis();
};

window.verifyFiqhStepsOrder = function () {
  const correct = FIQH_MAJLIS_DATA[currentFiqhTopic].ibadahSteps.correctOrder;
  const isOk = currentStepsState.every((val, i) => val === correct[i]);
  const fb = document.getElementById("fmStepsFeedback");
  fb.innerHTML = isOk
    ? `<span style="color:var(--primary); font-weight:700;">✓ أحسنت! الترتيب صحيح ومطابق للمنهج.</span>`
    : `<span style="color:var(--danger); font-weight:700;">✕ يوجد تقديم أو تأخير في الخطوات، أعد الترتيب وحاول مجدداً.</span>`;
};

function bindFiqhDragAndDrop() {
  let dragFrom = null;
  document.querySelectorAll("#fmStepsList .fm-step-item").forEach(item => {
    item.addEventListener("dragstart", () => {
      dragFrom = Number(item.dataset.stepIdx);
      item.classList.add("dragging");
    });
    item.addEventListener("dragend", () => item.classList.remove("dragging"));
    item.addEventListener("dragover", e => e.preventDefault());
    item.addEventListener("drop", () => {
      const dragTo = Number(item.dataset.stepIdx);
      if (dragFrom === null || dragFrom === dragTo) return;
      const moved = currentStepsState.splice(dragFrom, 1)[0];
      currentStepsState.splice(dragTo, 0, moved);
      window.renderFiqhMajlis();
    });
  });
}

window.showFiqhConditionDetail = function (idx, btnEl) {
  const item = FIQH_MAJLIS_DATA[currentFiqhTopic].conditionsMap[idx];
  btnEl.parentElement.querySelectorAll(".fm-hukm-pill").forEach(b => b.classList.remove("active"));
  btnEl.classList.add("active");
  document.getElementById("fmConditionDetailBox").innerHTML = `
    <p style="margin-bottom:6px;"><strong>التعريف:</strong> ${item.def}</p>
    <p style="margin:0;"><strong>المثال:</strong> ${item.ex}</p>
  `;
};

window.checkFiqhGap = function (idx) {
  const data = FIQH_MAJLIS_DATA[currentFiqhTopic].gapChain;
  const btns = document.querySelectorAll("#fmGapOptions .fm-choice-btn");
  btns.forEach((b, i) => {
    b.classList.remove("is-correct", "is-wrong");
    if (data.options[i].correct) b.classList.add("is-correct");
    else if (i === idx) b.classList.add("is-wrong");
  });
  const exp = document.getElementById("fmGapExplain");
  exp.innerHTML = `<strong>التوضيح:</strong> ${data.explanation}`;
  exp.classList.remove("hidden");
};

window.flipFiqhTermCard = function () {
  currentTermFlipped = !currentTermFlipped;
  window.renderFiqhMajlis();
};

window.stepFiqhTerm = function (delta) {
  const len = FIQH_MAJLIS_DATA[currentFiqhTopic].terms.length;
  currentTermIdx = (currentTermIdx + delta + len) % len;
  currentTermFlipped = false;
  window.renderFiqhMajlis();
};

window.syncFiqhMajlisForCourseLesson = function (courseId, lessonNum) {
  const n = Number(lessonNum) || 1;
  const key = `${courseId}:${n}`;
  if (key === lastSyncedCourseLessonKey && document.getElementById("fiqhMajlisGrid")?.innerHTML.trim()) {
    return;
  }
  lastSyncedCourseLessonKey = key;

  let targetTopic = currentFiqhTopic || "tahara";
  if (courseId === "fiqh") {
    if (n <= 18) targetTopic = "tahara";
    else if (n <= 45) targetTopic = "salah";
    else if (n <= 53) targetTopic = "zakah";
    else if (n <= 58) targetTopic = "siyam";
    else if (n <= 74) targetTopic = "hajj";
    else if (n <= 96) targetTopic = "buyu";
  } else if (courseId === "hidayah") {
    if (n <= 22) targetTopic = "tahara";
    else if (n <= 48) targetTopic = "salah";
    else if (n <= 64) targetTopic = "zakah";
    else if (n <= 68) targetTopic = "siyam";
    else targetTopic = "hajj";
  }
  window.selectFiqhMajlisTopic(targetTopic);
};

// Инициализация маджлиса при загрузке
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("fiqhMajlisGrid")?.innerHTML.trim()) {
      window.selectFiqhMajlisTopic("tahara");
    }
  });
} else {
  if (!document.getElementById("fiqhMajlisGrid")?.innerHTML.trim()) {
    window.selectFiqhMajlisTopic("tahara");
  }
}
