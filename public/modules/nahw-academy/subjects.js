(function () {
      const I18N = {
        en: {
          dir: "ltr",
          brandName: "Dars e Ashrafi",
          brandSub: "Qist · Ajurumiyah Institute",
          navLive: "Live classes",
          navCourses: "Courses",
          navMaktab: "Ajurumiyah",
          navAlimiyyah: "Alimiyyah",
          navResources: "Resources",
          navAbout: "About Us",
          login: "Login",
          startLearning: "Start Learning",
          crumbHome: "Home",
          crumbAll: "All subjects",
          heroTitle: "All subjects",
          searchPlaceholder: "Search in English, Urdu or Arabic",
          resetFilters: "Reset filters",
          seeDetails: "See details",
          courseOne: "course",
          courseMany: "courses",
          lessonsWord: "lessons",
          lessonsPrep: "Lessons in preparation",
          countOf: (shown, total) => `${shown} of ${total} subjects`,
          emptyTitle: "No matching subjects found",
          emptyDesc: "Try another keyword or switch back to all levels.",
          close: "Close",
          openAcademy: "Open Ajurumiyah Academy",
          exploreCurriculum: "Browse Syllabus",
          featured: "12 Modules Live",
          levels: {
            all: "All levels",
            foundation: "Foundation",
            middle: "Middle",
            higher: "Higher",
            advanced: "Advanced"
          }
        },
        ar: {
          dir: "rtl",
          brandName: "درس أشرفي",
          brandSub: "معهد الآجرومية والعلوم الشرعية",
          navLive: "دروس مباشرة",
          navCourses: "المقررات",
          navMaktab: "الآجرومية",
          navAlimiyyah: "العالمية",
          navResources: "المصادر",
          navAbout: "عن المعهد",
          login: "تسجيل الدخول",
          startLearning: "ابدأ التعلّم",
          crumbHome: "الرئيسية",
          crumbAll: "جميع المواد",
          heroTitle: "جميع المواد الدراسية",
          searchPlaceholder: "ابحث بالعربية أو الإنجليزية أو الروسية",
          resetFilters: "إعادة ضبط الفلاتر",
          seeDetails: "عرض التفاصيل",
          courseOne: "مقرر",
          courseMany: "مقررات",
          lessonsWord: "درسًا",
          lessonsPrep: "الدروس قيد الإعداد",
          countOf: (shown, total) => `${shown} من أصل ${total} مادة`,
          emptyTitle: "لم يتم العثور على مواد مطابقة",
          emptyDesc: "جرّب كلمة بحث أخرى أو اختر «جميع المستويات».",
          close: "إغلاق",
          openAcademy: "افتح أكاديمية الآجرومية",
          exploreCurriculum: "استعراض المنهج",
          featured: "١٢ وحدة جاهزة",
          levels: {
            all: "جميع المستويات",
            foundation: "تأسيسي",
            middle: "متوسط",
            higher: "متقدم",
            advanced: "تخصصي"
          }
        },
        ru: {
          dir: "ltr",
          brandName: "Dars e Ashrafi",
          brandSub: "Институт Аль-Аджуррумия",
          navLive: "Онлайн-уроки",
          navCourses: "Курсы",
          navMaktab: "Аджуррумия",
          navAlimiyyah: "Алимийя",
          navResources: "Материалы",
          navAbout: "О проекте",
          login: "Войти",
          startLearning: "Начать обучение",
          crumbHome: "Главная",
          crumbAll: "Все предметы",
          heroTitle: "Все предметы",
          searchPlaceholder: "Поиск на английском, русском или арабском",
          resetFilters: "Сбросить фильтры",
          seeDetails: "Подробнее",
          courseOne: "курс",
          courseMany: "курсов",
          lessonsWord: "уроков",
          lessonsPrep: "Уроки в разработке",
          countOf: (shown, total) => `${shown} из ${total} предметов`,
          emptyTitle: "Предметы не найдены",
          emptyDesc: "Попробуйте изменить поисковый запрос или выбрать все уровни.",
          close: "Закрыть",
          openAcademy: "Открыть Ajurumiyah Academy",
          exploreCurriculum: "Смотреть программу",
          featured: "12 модулей",
          levels: {
            all: "Все уровни",
            foundation: "Начальный",
            middle: "Средний",
            higher: "Высший",
            advanced: "Продвинутый"
          }
        }
      };

      const QUICK_TOPICS = [
        { id: "tajweed", icon: "book", label: { en: "Qur'an & Tajweed", ar: "القرآن والتجويد", ru: "Коран и Таджвид" } },
        { id: "arabic", icon: "globe", label: { en: "Arabic Language", ar: "اللغة العربية", ru: "Арабский язык" } },
        { id: "seerah", icon: "star", label: { en: "Seerat al-Anbiya", ar: "قصص الأنبياء", ru: "Сира пророков" } },
        { id: "mantiq", icon: "logic", label: { en: "Mantiq", ar: "المنطق", ru: "Мантик" } },
        { id: "kalam", icon: "star", label: { en: "Kalam & Philosophy", ar: "الكلام والفلسفة", ru: "Калам и философия" } },
        { id: "usul-fiqh", icon: "book", label: { en: "Usul al-Fiqh", ar: "أصول الفقه", ru: "Усуль аль-фикх" } },
        { id: "usul-hadith", icon: "chain", label: { en: "Usul al-Hadith", ar: "أصول الحديث", ru: "Усуль аль-хадис" } },
        { id: "fiqh", icon: "scale", label: { en: "Fiqh", ar: "الفقه", ru: "Фикх" } },
        { id: "nature", icon: "atom", label: { en: "Study of Nature", ar: "العلوم الطبيعية", ru: "Естествознание" } },
        { id: "math", icon: "compass", label: { en: "Mathematics", ar: "الرياضيات", ru: "Математика" } },
        { id: "skills", icon: "gear", label: { en: "Professional Skills", ar: "المهارات المهنية", ru: "Проф. навыки" } },
        { id: "writing", icon: "quill", label: { en: "Writing & Urdu", ar: "الكتابة والأردية", ru: "Письмо и Урду" } }
      ];

      const SUBJECTS = [
        {
          id: "tajweed",
          topic: "tajweed",
          theme: "theme-emerald",
          icon: "tajweed",
          courses: 3,
          lessons: 93,
          levels: ["foundation", "middle"],
          title: { en: "Tajweed", ar: "التَّجْوِيدُ", ru: "Таджвид" },
          keywords: "quran tajwid tilawah recitation تجويد قرآن",
          desc: {
            en: "Master Qur'anic articulation points (makharij), letter qualities (sifat), and applied recitation rules step by step.",
            ar: "إتقان مخارج الحروف وصفاتها وأحكام التلاوة التطبيقية بأسلوب منهجي متدرج.",
            ru: "Поэтапное освоение махраджей, качеств букв и практических правил чтения Корана."
          }
        },
        {
          id: "arabic",
          topic: "arabic",
          theme: "theme-teal",
          icon: "arabic",
          courses: 5,
          lessons: 970,
          levels: ["foundation", "middle", "higher", "advanced"],
          featuredLink: "index.html",
          title: { en: "Arabic Learning", ar: "تَعَلُّمُ اللُّغَةِ الْعَرَبِيَّةِ", ru: "Изучение арабского языка" },
          keywords: "nahw sarf ajurumiyah grammar arabic نحو صرف آجرومية لغة عربية",
          desc: {
            en: "Complete classical Arabic track featuring Al-Ajurumiyah Academy (12 interactive modules with full tashkil, i'rab models, and drills).",
            ar: "مسار متكامل في اللغة العربية يضم أكاديمية متن الآجرومية (١٢ وحدة تفاعلية بالنماذج الإعرابية والتدريبات).",
            ru: "Полная программа классического арабского языка, включая интерактивную академию Аль-Аджуррумия (12 модулей)."
          }
        },
        {
          id: "mantiq",
          topic: "mantiq",
          theme: "theme-navy",
          icon: "mantiq",
          courses: 6,
          lessons: 100,
          levels: ["middle", "higher"],
          title: { en: "Mantiq", ar: "عِلْمُ الْمَنْطِقِ", ru: "Мантик (Логика)" },
          keywords: "logic syllogism qiyas isagoge منطق قياس تصور تصديق",
          desc: {
            en: "Classical Aristotelian and Islamic logic: definitions, propositions, syllogistic figures, and disciplined argumentation.",
            ar: "علم المنطق الكلاسيكي: التصورات والتصديقات، القضايا، الأشكال القياسية، وآداب البحث.",
            ru: "Классическая исламская логика: определения, суждения, силлогизмы и культура аргументации."
          }
        },
        {
          id: "usul-fiqh",
          topic: "usul-fiqh",
          theme: "theme-olive",
          icon: "usul-fiqh",
          courses: 3,
          lessons: null,
          levels: ["higher", "advanced"],
          title: { en: "Usul al-Fiqh", ar: "أُصُولُ الْفِقْهِ", ru: "Усуль аль-фикх" },
          keywords: "jurisprudence methodology qiyas ijma أصول الفقه دلالة",
          desc: {
            en: "Principles of Islamic legal theory: scriptural hermeneutics, consensus, analogical reasoning, and juristic methodology.",
            ar: "قواعد الاستنباط الشرعي ودلالات الألفاظ والإجماع والقياس ومقاصد الشريعة.",
            ru: "Основы исламского права: методология выведения норм, иджма и кияс."
          }
        },
        {
          id: "usul-hadith",
          topic: "usul-hadith",
          theme: "theme-navy",
          icon: "usul-hadith",
          courses: 3,
          lessons: null,
          levels: ["higher", "advanced"],
          title: { en: "Usul al-Hadith", ar: "أُصُولُ الْحَدِيثِ", ru: "Усуль аль-хадис" },
          keywords: "mustalah isnad sahih hadith مصطلح الحديث سند متن",
          desc: {
            en: "Hadith sciences and transmission criticism: chains (isnad), text evaluation (matn), and classical classification.",
            ar: "علوم مصطلح الحديث ودراسة الأسانيد والمتون ومناهج المحدثين في النقد والتصحيح.",
            ru: "Наука о хадисах: анализ цепочек передатчиков (иснад), текста (матн) и классификация."
          }
        },
        {
          id: "kalam",
          topic: "kalam",
          theme: "theme-burgundy",
          icon: "kalam",
          courses: 5,
          lessons: 9,
          levels: ["higher", "advanced"],
          title: { en: "Kalam & Philosophy", ar: "عِلْمُ الْكَلَامِ وَالْفَلْسَفَةِ", ru: "Калам и философия" },
          keywords: "aqidah theology philosophy theology عقيدة كلام فلسفة",
          desc: {
            en: "Rational theology and philosophical inquiry grounded in classical Sunni kalam texts and contemporary questions.",
            ar: "مباحث العقيدة وعلم الكلام والفلسفة وفق المتون السنية المعتبرة والأسئلة المعاصرة.",
            ru: "Рациональное богословие (калам) и классическая философия в диалоге с современностью."
          }
        },
        {
          id: "nature",
          topic: "nature",
          theme: "theme-teal",
          icon: "nature",
          courses: 9,
          lessons: 144,
          levels: ["foundation", "middle"],
          title: { en: "Study of Nature", ar: "دِرَاسَةُ الطَّبِيعَةِ", ru: "Естествознание" },
          keywords: "science physics biology chemistry طبيعة علوم فيزياء",
          desc: {
            en: "Foundational natural sciences exploring matter, motion, living systems, and scientific observation.",
            ar: "مبادئ العلوم الطبيعية والفيزياء والأحياء ومنهجية الملاحظة والتجريب.",
            ru: "Основы естественных наук: физика, химия, биология и научный метод наблюдения."
          }
        },
        {
          id: "math",
          topic: "math",
          theme: "theme-slate",
          icon: "math",
          courses: 19,
          lessons: 120,
          levels: ["foundation", "middle", "higher"],
          title: { en: "Mathematics", ar: "الرِّيَاضِيَّاتُ", ru: "Математика" },
          keywords: "algebra geometry arithmetic رياضيات جبر هندسة",
          desc: {
            en: "Structured arithmetic, algebra, and classical Euclidean geometry designed to sharpen analytical thinking.",
            ar: "الحساب والجبر والهندسة لبناء التفكير التحليلي والبرهاني المنظم.",
            ru: "Системный курс арифметики, алгебры и геометрии для развития аналитического мышления."
          }
        },
        {
          id: "prophets",
          topic: "seerah",
          theme: "theme-emerald",
          icon: "prophets",
          courses: 9,
          lessons: 84,
          levels: ["foundation", "middle"],
          title: { en: "The Life of the Prophets", ar: "سِيرَةُ الْأَنْبِيَاءِ", ru: "Жизнеописание пророков" },
          keywords: "seerah anbiya qisas history سيرة أنبياء قصص",
          desc: {
            en: "Authentic narratives of the Prophets from Adam to the Seal of the Prophets, with historical and moral lessons.",
            ar: "سير الأنبياء والمرسلين ومواقف الدعوة والعبر التاريخية والتربوية.",
            ru: "Достоверные истории пророков и их историко-нравственные уроки."
          }
        },
        {
          id: "fiqh",
          topic: "fiqh",
          theme: "theme-terracotta",
          icon: "fiqh",
          courses: 5,
          lessons: null,
          levels: ["foundation", "middle", "higher"],
          title: { en: "Fiqh", ar: "الْفِقْهُ الْإِسْلَامِيُّ", ru: "Фикх" },
          keywords: "ibadat muamalat shariah law فقه عبادات معاملات",
          desc: {
            en: "Systematic jurisprudence of worship (ibadat) and transactions (muamalat) based on classical primers.",
            ar: "فقه العبادات والمعاملات بأسلوب ميسر ومبني على المتون الفقهية المعتمدة.",
            ru: "Систематическое изучение фикха поклонения и взаимоотношений по классическим текстам."
          }
        },
        {
          id: "skills",
          topic: "skills",
          theme: "theme-slate",
          icon: "skills",
          courses: 9,
          lessons: 130,
          levels: ["middle", "higher"],
          title: { en: "Professional Skills", ar: "الْمَهَارَاتُ الْمِهْنِيَّةُ", ru: "Профессиональные навыки" },
          keywords: "research leadership productivity communication مهارات بحث إدارة",
          desc: {
            en: "Research methods, communication, digital literacy, and academic study workflows for modern scholars.",
            ar: "مهارات البحث العلمي والتواصل والإنتاجية وتنظيم الدراسة لطلبة العلم.",
            ru: "Навыки академического исследования, коммуникации, продуктивности и организации учёбы."
          }
        },
        {
          id: "islam-india",
          topic: "seerah",
          theme: "theme-burgundy",
          icon: "islam-india",
          courses: 4,
          lessons: null,
          levels: ["middle", "higher"],
          title: { en: "Islam in India", ar: "الْإِسْلَامُ فِي الْهِنْدِ", ru: "Ислам в Индии" },
          keywords: "history subcontinent heritage scholars تاريخ الهند حضارة",
          desc: {
            en: "Historical survey of Islamic scholarship, institutions, and cultural heritage across the Indian subcontinent.",
            ar: "دراسة تاريخية للعلم الإسلامي والمؤسسات العلمية والتراث الحضاري في شبه القارة الهندية.",
            ru: "Исторический обзор исламской науки, школ и культурного наследия Индийского субконтинента."
          }
        },
        {
          id: "writing",
          topic: "writing",
          theme: "theme-navy",
          icon: "writing",
          courses: 3,
          lessons: null,
          levels: ["foundation"],
          title: { en: "Writing Practice", ar: "تَدْرِيبَاتُ الْكِتَابَةِ", ru: "Практика письма" },
          keywords: "calligraphy essay composition khat كتابة خط إنشاء",
          desc: {
            en: "Guided composition, clear scholarly writing, and foundational penmanship exercises.",
            ar: "تمارين الإنشاء والتعبير العلمي الواضح وأساسيات حسن الكتابة والخط.",
            ru: "Практика академического письма, композиции и основы каллиграфического почерка."
          }
        },
        {
          id: "urdu",
          topic: "writing",
          theme: "theme-olive",
          icon: "urdu",
          courses: 1,
          lessons: 34,
          levels: ["foundation", "middle"],
          title: { en: "Urdu", ar: "اللُّغَةُ الْأُرْدِيَّةُ", ru: "Язык урду" },
          keywords: "urdu language literature reading أردو أردية",
          desc: {
            en: "Reading, vocabulary, and grammar fundamentals for accessing classical South Asian Islamic scholarship in Urdu.",
            ar: "أساسيات القراءة والمفردات والقواعد في اللغة الأردية للاستفادة من التراث العلمي.",
            ru: "Основы чтения, лексики и грамматики урду для работы с классическими текстами."
          }
        }
      ];

      const LEVEL_KEYS = ["all", "foundation", "middle", "higher", "advanced"];

      const state = {
        lang: "en",
        search: "",
        level: "all",
        topic: null,
        compact: false
      };

      function getTopicIconSvg(kind) {
        const s = 'width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
        switch (kind) {
          case "book": return `<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
          case "globe": return `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg>`;
          case "star": return `<svg ${s}><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
          case "logic": return `<svg ${s}><circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M10.8 7L7.2 16M13.2 7l3.6 9M8.2 18h7.6"/></svg>`;
          case "chain": return `<svg ${s}><path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.1-1.1"/></svg>`;
          case "scale": return `<svg ${s}><path d="M12 3v18M5 7h14M6 7l-3 6h6l-3-6zm12 0l-3 6h6l-3-6z"/></svg>`;
          case "atom": return `<svg ${s}><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)"/></svg>`;
          case "compass": return `<svg ${s}><path d="M12 3l6 17M12 3L6 20M7.5 14h9"/><circle cx="12" cy="4" r="1.5"/></svg>`;
          case "gear": return `<svg ${s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
          default: return `<svg ${s}><path d="M20 4c-4.5 1-8.5 4.2-11.2 9.2L6 18l4.8-2.8C15.8 12.5 19 8.5 20 4z"/><path d="M6 18l-2 2"/></svg>`;
        }
      }

      function getSubjectEmblem(kind) {
        switch (kind) {
          case "tajweed":
            return `
              <path d="M64 62 Q74 56 85 62 Q96 56 106 62 L106 87 Q96 81 85 87 Q74 81 64 87 Z" fill="rgba(213,178,104,0.08)" stroke="#d9b971" stroke-width="1.35" stroke-linejoin="round"/>
              <line x1="85" y1="62" x2="85" y2="87" stroke="#d9b971" stroke-width="1.2"/>
              <path d="M68 69 Q76 66 82 69 M68 75 Q76 72 82 75 M88 69 Q94 66 102 69 M88 75 Q94 72 102 75" stroke="#d9b971" stroke-width="0.95" stroke-opacity="0.7"/>
              <path d="M67 98 L85 89 L103 98 M71 89 L99 102 M99 89 L71 102" stroke="#d9b971" stroke-width="1.3" stroke-linecap="round"/>
            `;
          case "arabic":
            return `
              <circle cx="85" cy="57" r="4" fill="rgba(213,178,104,0.2)" stroke="#e4c782" stroke-width="1.2"/>
              <path d="M85 48v3M85 63v3M76 57h3M91 57h3M78.5 50.5l2 2M89.5 61.5l2 2M91.5 50.5l-2 2M80.5 61.5l-2 2" stroke="#e4c782" stroke-width="1.1" stroke-linecap="round"/>
              <path d="M64 72 Q74 67 85 73 Q96 67 106 72 L106 96 Q96 91 85 97 Q74 91 64 96 Z" fill="rgba(213,178,104,0.08)" stroke="#d9b971" stroke-width="1.35" stroke-linejoin="round"/>
              <line x1="85" y1="73" x2="85" y2="97" stroke="#d9b971" stroke-width="1.2"/>
              <path d="M69 79h11M69 85h11M90 79h11M90 85h11" stroke="#d9b971" stroke-width="1" stroke-opacity="0.72"/>
            `;
          case "mantiq":
            return `
              <path d="M69 65 L101 65 L85 95 Z" fill="rgba(213,178,104,0.07)" stroke="#d9b971" stroke-width="1.35" stroke-linejoin="round"/>
              <circle cx="69" cy="65" r="5" fill="#172756" stroke="#e4c782" stroke-width="1.4"/>
              <circle cx="101" cy="65" r="5" fill="#172756" stroke="#e4c782" stroke-width="1.4"/>
              <circle cx="85" cy="95" r="5.5" fill="rgba(213,178,104,0.35)" stroke="#e4c782" stroke-width="1.4"/>
              <circle cx="85" cy="76" r="2.2" fill="#e4c782"/>
            `;
          case "usul-fiqh":
            return `
              <path d="M85 62 L85 96" stroke="#d9b971" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M85 78 L72 68 M85 74 L98 64 M85 84 L96 76" stroke="#d9b971" stroke-width="1.3" stroke-linecap="round"/>
              <circle cx="71" cy="66" r="5.5" fill="rgba(213,178,104,0.12)" stroke="#e4c782" stroke-width="1.2"/>
              <circle cx="85" cy="57" r="6" fill="rgba(213,178,104,0.15)" stroke="#e4c782" stroke-width="1.2"/>
              <circle cx="99" cy="64" r="5.5" fill="rgba(213,178,104,0.12)" stroke="#e4c782" stroke-width="1.2"/>
              <path d="M74 101 Q85 94 96 101 M79 104 Q85 99 91 104" stroke="#d9b971" stroke-width="1.1" stroke-opacity="0.75" fill="none"/>
            `;
          case "usul-hadith":
            return `
              <rect x="80" y="51" width="10" height="16" rx="5" fill="rgba(213,178,104,0.1)" stroke="#e4c782" stroke-width="1.4"/>
              <rect x="80" y="69" width="10" height="16" rx="5" fill="rgba(213,178,104,0.18)" stroke="#e4c782" stroke-width="1.4"/>
              <rect x="80" y="87" width="10" height="16" rx="5" fill="rgba(213,178,104,0.1)" stroke="#e4c782" stroke-width="1.4"/>
              <line x1="85" y1="64" x2="85" y2="72" stroke="#e4c782" stroke-width="1.5"/>
              <line x1="85" y1="82" x2="85" y2="90" stroke="#e4c782" stroke-width="1.5"/>
              <circle cx="67" cy="77" r="1.8" fill="#d9b971"/>
              <circle cx="103" cy="77" r="1.8" fill="#d9b971"/>
            `;
          case "kalam":
            return `
              <rect x="70" y="61" width="30" height="30" fill="rgba(213,178,104,0.08)" stroke="#e4c782" stroke-width="1.35"/>
              <rect x="70" y="61" width="30" height="30" transform="rotate(45 85 76)" fill="rgba(213,178,104,0.08)" stroke="#e4c782" stroke-width="1.35"/>
              <circle cx="85" cy="76" r="7.5" fill="rgba(213,178,104,0.22)" stroke="#f0d38c" stroke-width="1.2"/>
              <circle cx="85" cy="76" r="2.5" fill="#f0d38c"/>
            `;
          case "nature":
            return `
              <ellipse cx="85" cy="77" rx="22" ry="9" fill="none" stroke="#d9b971" stroke-width="1.25"/>
              <ellipse cx="85" cy="77" rx="22" ry="9" transform="rotate(60 85 77)" fill="none" stroke="#d9b971" stroke-width="1.25"/>
              <ellipse cx="85" cy="77" rx="22" ry="9" transform="rotate(-60 85 77)" fill="none" stroke="#d9b971" stroke-width="1.25"/>
              <circle cx="85" cy="77" r="4.5" fill="rgba(213,178,104,0.45)" stroke="#f0d38c" stroke-width="1.2"/>
            `;
          case "math":
            return `
              <circle cx="85" cy="83" r="16" fill="rgba(213,178,104,0.06)" stroke="#d9b971" stroke-width="1.1" stroke-dasharray="2.5 2.5"/>
              <path d="M85 55 L70 100 M85 55 L100 100" stroke="#e4c782" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="85" cy="54" r="3.5" fill="#1e2d36" stroke="#e4c782" stroke-width="1.4"/>
              <path d="M75 84 Q85 90 95 84" fill="none" stroke="#d9b971" stroke-width="1.2"/>
            `;
          case "prophets":
            return `
              <path d="M85 55 C82.5 55 81.5 58 83.2 60 C84.5 61 86.5 60.5 87.4 59.4 C85.5 59.5 84.5 57.5 85 55 Z" fill="#f0d38c"/>
              <path d="M68 88 C68 74 75 67 85 64 C95 67 102 74 102 88 Z" fill="rgba(213,178,104,0.12)" stroke="#e4c782" stroke-width="1.35"/>
              <path d="M60 100 L60 76 L64 76 L64 100 M106 100 L106 76 L110 76 L110 100" stroke="#d9b971" stroke-width="1.25"/>
              <rect x="64" y="88" width="42" height="12" fill="rgba(213,178,104,0.08)" stroke="#d9b971" stroke-width="1.25"/>
              <path d="M81 100 L81 93 Q85 89 89 93 L89 100" fill="none" stroke="#e4c782" stroke-width="1.2"/>
            `;
          case "fiqh":
            return `
              <line x1="85" y1="54" x2="85" y2="99" stroke="#e4c782" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="74" y1="99" x2="96" y2="99" stroke="#e4c782" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="65" y1="64" x2="105" y2="64" stroke="#e4c782" stroke-width="1.4" stroke-linecap="round"/>
              <path d="M67 64 L61 81 L73 81 Z M103 64 L97 81 L109 81 Z" fill="rgba(213,178,104,0.12)" stroke="#d9b971" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M59 81 Q67 87 75 81 M95 81 Q103 87 111 81" fill="none" stroke="#e4c782" stroke-width="1.3"/>
            `;
          case "skills":
            return `
              <circle cx="85" cy="77" r="14" fill="rgba(213,178,104,0.08)" stroke="#e4c782" stroke-width="1.4" stroke-dasharray="5 3.5"/>
              <circle cx="85" cy="77" r="9.5" fill="rgba(213,178,104,0.12)" stroke="#d9b971" stroke-width="1.3"/>
              <path d="M80.5 77.5 L83.8 80.8 L90.2 73.5" fill="none" stroke="#f0d38c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            `;
          case "islam-india":
            return `
              <path d="M72 84 C72 72 80 68 85 60 C90 68 98 72 98 84 Z" fill="rgba(213,178,104,0.14)" stroke="#e4c782" stroke-width="1.35"/>
              <line x1="85" y1="54" x2="85" y2="60" stroke="#f0d38c" stroke-width="1.3"/>
              <rect x="65" y="84" width="40" height="15" fill="rgba(213,178,104,0.08)" stroke="#d9b971" stroke-width="1.25"/>
              <path d="M62 99 L62 72 M108 99 L108 72" stroke="#d9b971" stroke-width="1.4" stroke-linecap="round"/>
              <path d="M79 99 L79 90 Q85 85 91 90 L91 99" fill="none" stroke="#e4c782" stroke-width="1.2"/>
            `;
          case "writing":
          case "urdu":
            return `
              <path d="M104 53 C92 56 82 66 76 82 L83 84 C93 77 101 66 104 53 Z" fill="rgba(213,178,104,0.22)" stroke="#e4c782" stroke-width="1.35" stroke-linejoin="round"/>
              <path d="M76 82 L72 90 L83 84" fill="none" stroke="#e4c782" stroke-width="1.3"/>
              <rect x="70" y="90" width="22" height="10" rx="2.5" fill="rgba(213,178,104,0.14)" stroke="#d9b971" stroke-width="1.3"/>
              <line x1="66" y1="100" x2="104" y2="100" stroke="#d9b971" stroke-width="1.2" stroke-opacity="0.75"/>
            `;
          default:
            return `<circle cx="85" cy="77" r="14" stroke="#e4c782" stroke-width="1.4" fill="none"/>`;
        }
      }

      function buildBannerHtml(sub) {
        return `
          <div class="card-banner ${sub.theme}">
            <svg class="banner-sparkles" viewBox="0 0 260 138" preserveAspectRatio="none" aria-hidden="true">
              <circle cx="28" cy="24" r="1.4" fill="#e6c882" fill-opacity="0.5"/>
              <circle cx="232" cy="28" r="1.5" fill="#e6c882" fill-opacity="0.45"/>
              <circle cx="42" cy="108" r="1.1" fill="#e6c882" fill-opacity="0.4"/>
              <circle cx="218" cy="102" r="1.2" fill="#e6c882" fill-opacity="0.4"/>
            </svg>
            <svg class="arch-svg" viewBox="0 0 170 132" aria-hidden="true">
              <path
                d="M36 132 L36 62 C36 37 58 21 85 8 C112 21 134 37 134 62 L134 132"
                fill="rgba(7, 16, 13, 0.28)"
                stroke="#d6b46a"
                stroke-width="1.55"
              />
              <path
                d="M42 132 L42 64 C42 42 61 27 85 15 C109 27 128 42 128 64 L128 132"
                fill="none"
                stroke="#d6b46a"
                stroke-width="0.75"
                stroke-opacity="0.55"
              />
              <circle cx="85" cy="8" r="2.2" fill="#f0d38c"/>
              ${getSubjectEmblem(sub.icon)}
            </svg>
          </div>
        `;
      }

      function getFilteredSubjects() {
        const q = state.search.trim().toLowerCase();
        return SUBJECTS.filter((sub) => {
          if (state.level !== "all" && !sub.levels.includes(state.level)) {
            return false;
          }
          if (state.topic && sub.topic !== state.topic) {
            return false;
          }
          if (q) {
            const haystack = [
              sub.title.en,
              sub.title.ar,
              sub.title.ru,
              sub.keywords,
              sub.desc.en,
              sub.desc.ar,
              sub.desc.ru
            ].join(" ").toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          return true;
        });
      }

      function renderStaticTranslations() {
        const t = I18N[state.lang];
        document.documentElement.lang = state.lang;
        document.documentElement.dir = t.dir;

        document.querySelectorAll("[data-i18n]").forEach((el) => {
          const key = el.getAttribute("data-i18n");
          if (typeof t[key] === "string") {
            el.textContent = t[key];
          }
        });

        const searchInput = document.getElementById("searchInput");
        searchInput.placeholder = t.searchPlaceholder;
        document.title = `${t.heroTitle} · Ajurumiyah Academy`;
      }

      function renderQuickTopics() {
        const container = document.getElementById("quickTopicsScroll");
        container.innerHTML = QUICK_TOPICS.map((item) => `
          <button
            type="button"
            class="topic-pill ${state.topic === item.id ? "active" : ""}"
            data-topic="${item.id}"
          >
            ${getTopicIconSvg(item.icon)}
            <span>${item.label[state.lang]}</span>
          </button>
        `).join("");

        container.querySelectorAll(".topic-pill").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-topic");
            state.topic = state.topic === id ? null : id;
            renderQuickTopics();
            renderGrid();
          });
        });
        updateScrollProgress();
      }

      function renderLevelPills() {
        const t = I18N[state.lang];
        const wrap = document.getElementById("levelPills");
        wrap.innerHTML = LEVEL_KEYS.map((key) => `
          <button
            type="button"
            class="level-pill ${state.level === key ? "active" : ""}"
            data-level="${key}"
            aria-pressed="${state.level === key ? "true" : "false"}"
          >${t.levels[key]}</button>
        `).join("");

        wrap.querySelectorAll(".level-pill").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.level = btn.getAttribute("data-level");
            renderLevelPills();
            renderGrid();
          });
        });
      }

      function renderGrid() {
        const t = I18N[state.lang];
        const filtered = getFilteredSubjects();
        const grid = document.getElementById("subjectsGrid");
        const counter = document.getElementById("resultsCounter");
        const resetBtn = document.getElementById("resetFiltersBtn");
        const clearBtn = document.getElementById("searchClearBtn");

        grid.classList.toggle("compact-mode", state.compact);
        counter.textContent = t.countOf(filtered.length, SUBJECTS.length);
        const hasActiveFilter = state.level !== "all" || Boolean(state.topic) || state.search.trim().length > 0;
        resetBtn.hidden = !hasActiveFilter;
        clearBtn.classList.toggle("visible", state.search.length > 0);

        if (!filtered.length) {
          grid.innerHTML = `
            <div class="empty-state">
              <h3>${t.emptyTitle}</h3>
              <p>${t.emptyDesc}</p>
              <button type="button" class="cta-btn" id="emptyResetBtn">${t.resetFilters}</button>
            </div>
          `;
          document.getElementById("emptyResetBtn").addEventListener("click", resetAllFilters);
          return;
        }

        const coursesIcon = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke-linecap="round"/></svg>`;
        const lessonsIcon = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14.5a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14.5a2 2 0 0 1 2-2h5.5A2.5 2.5 0 0 0 22 15V5.5z"/></svg>`;
        const arrowChar = t.dir === "rtl" ? "←" : "→";

        grid.innerHTML = filtered.map((sub) => {
          const courseLabel = `${sub.courses} ${sub.courses === 1 ? t.courseOne : t.courseMany}`;
          const isPrep = sub.lessons === null;
          const lessonHtml = isPrep
            ? `<span class="meta-item meta-prep">${lessonsIcon}<span>${t.lessonsPrep}</span></span>`
            : `<span class="meta-item">${lessonsIcon}<span>${sub.lessons} ${t.lessonsWord}</span></span>`;

          return `
            <article class="subject-card" data-subject-id="${sub.id}">
              ${buildBannerHtml(sub)}
              <div class="card-body">
                <h2 class="card-title">${sub.title[state.lang]}</h2>
                <div class="card-meta ${isPrep ? "stacked" : ""}">
                  <span class="meta-item">${coursesIcon}<span>${courseLabel}</span></span>
                  ${lessonHtml}
                </div>
                <div class="card-footer">
                  <button type="button" class="details-link" data-open-subject="${sub.id}">
                    <span>${t.seeDetails}</span>
                    <span class="arrow" aria-hidden="true">${arrowChar}</span>
                  </button>
                  ${sub.featuredLink ? `<span class="featured-tag">${t.featured}</span>` : ""}
                </div>
              </div>
            </article>
          `;
        }).join("");

        grid.querySelectorAll("[data-open-subject]").forEach((btn) => {
          btn.addEventListener("click", () => {
            openSubjectModal(btn.getAttribute("data-open-subject"));
          });
        });
      }

      function openSubjectModal(subjectId) {
        const sub = SUBJECTS.find((s) => s.id === subjectId);
        if (!sub) return;
        const t = I18N[state.lang];
        const modal = document.getElementById("detailsModal");
        document.getElementById("modalBannerWrap").innerHTML = buildBannerHtml(sub);
        document.getElementById("modalTitle").textContent = sub.title[state.lang];
        document.getElementById("modalDesc").textContent = sub.desc[state.lang];

        const courseLabel = `${sub.courses} ${sub.courses === 1 ? t.courseOne : t.courseMany}`;
        const lessonLabel = sub.lessons === null ? t.lessonsPrep : `${sub.lessons} ${t.lessonsWord}`;
        const levelBadges = sub.levels.map((lv) => `<span class="modal-badge">${t.levels[lv]}</span>`).join("");

        document.getElementById("modalBadges").innerHTML = `
          <span class="modal-badge">${courseLabel}</span>
          <span class="modal-badge">${lessonLabel}</span>
          ${levelBadges}
        `;

        document.getElementById("modalActions").innerHTML = `
          <button type="button" class="btn-ghost" id="modalDismissBtn">${t.close}</button>
          ${sub.featuredLink
            ? `<a href="${sub.featuredLink}" class="cta-btn">${t.openAcademy}</a>`
            : `<a href="index.html" class="cta-btn">${t.exploreCurriculum}</a>`}
        `;

        document.getElementById("modalDismissBtn").addEventListener("click", closeSubjectModal);
        modal.classList.add("open");
      }

      function closeSubjectModal() {
        document.getElementById("detailsModal").classList.remove("open");
      }

      function resetAllFilters() {
        state.search = "";
        state.level = "all";
        state.topic = null;
        document.getElementById("searchInput").value = "";
        renderQuickTopics();
        renderLevelPills();
        renderGrid();
      }

      function updateScrollProgress() {
        const scroller = document.getElementById("quickTopicsScroll");
        const thumb = document.getElementById("quickProgressThumb");
        if (!scroller || !thumb) return;
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        if (maxScroll <= 2) {
          thumb.style.width = "100%";
          thumb.style.transform = "translateX(0)";
          return;
        }
        const ratio = scroller.clientWidth / scroller.scrollWidth;
        const thumbPct = Math.max(24, Math.min(72, Math.round(ratio * 100)));
        const progress = Math.abs(scroller.scrollLeft) / maxScroll;
        const maxOffsetPct = ((100 - thumbPct) / thumbPct) * 100;
        thumb.style.width = `${thumbPct}%`;
        thumb.style.transform = `translateX(${progress * maxOffsetPct}%)`;
      }

      function bindEvents() {
        const searchInput = document.getElementById("searchInput");
        searchInput.addEventListener("input", (e) => {
          state.search = e.target.value;
          renderGrid();
        });

        document.getElementById("searchClearBtn").addEventListener("click", () => {
          state.search = "";
          searchInput.value = "";
          searchInput.focus();
          renderGrid();
        });

        document.getElementById("resetFiltersBtn").addEventListener("click", resetAllFilters);

        document.getElementById("langSelect").addEventListener("change", (e) => {
          state.lang = e.target.value;
          renderStaticTranslations();
          renderQuickTopics();
          renderLevelPills();
          renderGrid();
        });

        document.getElementById("headerSearchBtn").addEventListener("click", () => {
          searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => searchInput.focus(), 180);
        });

        const viewBtn = document.getElementById("viewModeBtn");
        viewBtn.addEventListener("click", () => {
          state.compact = !state.compact;
          viewBtn.classList.toggle("active", state.compact);
          renderGrid();
        });

        document.getElementById("quickHelpBtn").addEventListener("click", () => {
          openSubjectModal("arabic");
        });

        document.getElementById("mobileMenuBtn").addEventListener("click", () => {
          document.getElementById("mobileDrawer").classList.toggle("open");
        });

        document.getElementById("modalCloseBtn").addEventListener("click", closeSubjectModal);
        document.getElementById("detailsModal").addEventListener("click", (e) => {
          if (e.target.id === "detailsModal") closeSubjectModal();
        });
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape") closeSubjectModal();
        });

        const scroller = document.getElementById("quickTopicsScroll");
        scroller.addEventListener("scroll", updateScrollProgress, { passive: true });
        window.addEventListener("resize", updateScrollProgress);
      }

      renderStaticTranslations();
      renderQuickTopics();
      renderLevelPills();
      renderGrid();
      bindEvents();
    })();
