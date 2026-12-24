// ==========================================================================
// ILM ACADEMY — CANONICAL ACADEMIC REPOSITORY (IlmAcademicRepo) • CP2 V1.9.1
// 16 Normalized Tables • Strict Evidentiary Verification • Read-Only Selectors
// Zero mutations to legacy localStorage or IndexedDB
// ==========================================================================

(function () {
  "use strict";

  const REPO_META = Object.freeze({
    schemaVersion: "1.9.1",
    checkpoint: "Checkpoint 2",
    tablesCount: 16,
    totalBooks: 19,
    totalAuthors: 17,
    reservedOmittedAuthorId: 15,
    totalAuthorDateVariants: 16,
    totalBookAuthors: 19,
    totalBookCategories: 24,
    totalBookRelations: 9,
    totalBookEditions: 19,
    totalBookEditionContributors: 4,
    totalTeachers: 6,
    totalCourseTeachers: 8,
    totalCourseBookLinks: 15,
    totalLearningPaths: 4,
    totalLearningPathStages: 9,
    totalLearningPathStageDependencies: 6,
    totalLearningPathItems: 33
  });

  const SOURCE_TYPE_ENUM = Object.freeze([
    // Group I — Primary witnesses (verified: true allowed)
    "own_printed_title_page_in_corpus",
    "own_corpus_internal_text",
    "shamela_own_book_text_page",
    // Group II — Secondary / indirect witnesses (verified: false, needs_review mandatory)
    "companion_work_title_page_or_text",
    "biographical_or_bibliographical_reference_work",
    "js_metadata_or_comment_only",
    "unverified_pending_source"
  ]);

  const GROUP_I_SOURCE_TYPES = new Set([
    "own_printed_title_page_in_corpus",
    "own_corpus_internal_text",
    "shamela_own_book_text_page"
  ]);

  const RELATION_TYPE_ENUM = Object.freeze([
    "شرح على",
    "حاشية على",
    "تصحيح وترجيح على",
    "جمع وبناء على",
    "تخريج أحاديث لـ"
  ]);

  const DIGITAL_CORPUS_KEYS = Object.freeze([
    "has_local_corpus",
    "corpus_nature",
    "global_var_name",
    "source_js_file",
    "total_page_keys",
    "non_empty_pages_count",
    "empty_page_keys_count",
    "counted_layer",
    "content_page_range",
    "has_facsimiles",
    "facsimiles_dir",
    "facsimiles_count"
  ]);

  const EXPECTED_CP1_COURSES = Object.freeze([
    { course_id: 1, legacy_course_id: "alfiyyah", total_lessons: 133 },
    { course_id: 2, legacy_course_id: "seerah", total_lessons: 90 },
    { course_id: 3, legacy_course_id: "fiqh", total_lessons: 271 },
    { course_id: 4, legacy_course_id: "hidayah", total_lessons: 79 },
    { course_id: 5, legacy_course_id: "usul", total_lessons: 112 },
    { course_id: 6, legacy_course_id: "qafw_al_athar", total_lessons: 48 },
    { course_id: 7, legacy_course_id: "mantiq_beginners", total_lessons: 8 },
    { course_id: 8, legacy_course_id: "mantiq_kyrgyz", total_lessons: 46 },
    { course_id: 9, legacy_course_id: "mantiq", total_lessons: 48 },
    { course_id: 10, legacy_course_id: "munazara", total_lessons: 10 }
  ]);

  function mkVerif(verified, source_type, source_reference) {
    return {
      verified: !!verified,
      verification_status: verified ? "verified" : "needs_review",
      source_type,
      source_reference
    };
  }

  function mkCorpus(
    has_local_corpus,
    corpus_nature,
    global_var_name,
    source_js_file,
    total_page_keys,
    non_empty_pages_count,
    empty_page_keys_count,
    counted_layer,
    content_page_range,
    has_facsimiles = false,
    facsimiles_dir = null,
    facsimiles_count = 0
  ) {
    return {
      has_local_corpus,
      corpus_nature,
      global_var_name,
      source_js_file,
      total_page_keys,
      non_empty_pages_count,
      empty_page_keys_count,
      counted_layer,
      content_page_range,
      has_facsimiles,
      facsimiles_dir,
      facsimiles_count
    };
  }

  // ==========================================================================
  // 16 NORMALIZED TABLES
  // ==========================================================================

  const categories = [
    { id: 1, parent_id: null, slug: "fiqh_hanafi", faculty_key: "fiqh", name_ar: "الفقه الحنفي", name_ru: "Ханафитский фикх", description_ar: "فروع الفقه الحنفي ومتونه وشروحه المعتمدة.", display_order: 1 },
    { id: 2, parent_id: null, slug: "usul_al_fiqh", faculty_key: "fiqh", name_ar: "أصول الفقه", name_ru: "Усуль аль-фикх", description_ar: "قواعد الاستنباط ومباحث الألفاظ والأحكام عند الحنفية.", display_order: 2 },
    { id: 3, parent_id: 1, slug: "qawaid_fiqhiyyah", faculty_key: "fiqh", name_ar: "القواعد الفقهية", name_ru: "Фикховые правила (аль-Кава‘ид)", description_ar: "القواعد الكلية الضابطة للفروع الفقهية.", display_order: 3 },
    { id: 4, parent_id: null, slug: "nahw_sarf", faculty_key: "nahw", name_ar: "النحو والصرف", name_ru: "Арабская грамматика и морфология", description_ar: "علم النحو والتصريف العربي.", display_order: 4 },
    { id: 5, parent_id: null, slug: "mantiq_munazara", faculty_key: "aqliyyah", name_ar: "المنطق وآداب البحث والمناظرة", name_ru: "Логика и адаб научного диспута", description_ar: "قوانين الفكر والمناظرة العلمية.", display_order: 5 },
    { id: 6, parent_id: null, slug: "mustalah_hadith", faculty_key: "hadith_tafsir", name_ar: "مصطلح الحديث وعلوم الأثر", name_ru: "Терминология хадиса и Шамаиль", description_ar: "علوم الحديث النبوي والشمائل المحمدية.", display_order: 6 }
  ];

  // 17 authors (author_id: 15 is reserved/omitted after removing unverified attribution for book_id 16)
  const authors = [
    { id: 1, slug: "al_quduri", name_ar: "أبو الحسين أحمد بن محمد القدوري", full_name_ar: "أبو الحسين أحمد بن محمد بن أحمد بن جعفر القدوري البغدادي", laqab_kunyah_ar: "أبو الحسين", madhhab_ar: "حنفي", era_region_ar: "بغداد، القرن 4–5 هـ", is_contemporary_or_living: false, bio_summary_ar: "إمام الحنفية في بغداد وصاحب المختصر المشتهر بالكتاب.", verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 2, slug: "al_maydani", name_ar: "عبد الغني الغنيمي الميداني", full_name_ar: "عبد الغني بن طالب بن حمادة الغنيمي الدمشقي الميداني", laqab_kunyah_ar: "الغنيمي الميداني", madhhab_ar: "حنفي", era_region_ar: "دمشق، القرن 13 هـ", is_contemporary_or_living: false, bio_summary_ar: "فقيه دمشق الحنفي وشارح مختصر القدوري.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 3, slug: "al_marghinani", name_ar: "برهان الدين علي بن أبي بكر المرغيناني", full_name_ar: "علي بن أبي بكر بن عبد الجليل الفرغاني المرغيناني", laqab_kunyah_ar: "برهان الدين", madhhab_ar: "حنفي", era_region_ar: "فرغانة، القرن 6 هـ", is_contemporary_or_living: false, bio_summary_ar: "صاحب بداية المبتدي وشرحه الهداية.", verification: mkVerif(false, "js_metadata_or_comment_only", "hidayah_book_data.js:3") },
    { id: 4, slug: "ibn_malik", name_ar: "جمال الدين محمد بن عبد الله بن مالك", full_name_ar: "أبو عبد الله جمال الدين محمد بن عبد الله بن مالك الطائي الجياني", laqab_kunyah_ar: "جمال الدين ابن مالك", madhhab_ar: "شافعي / نحوي", era_region_ar: "جيان / دمشق، القرن 7 هـ", is_contemporary_or_living: false, bio_summary_ar: "إمام النحاة وناظم الخلاصة الألفية.", verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[0],[9]") },
    { id: 5, slug: "ibn_aqil", name_ar: "بهاء الدين عبد الله بن عقيل", full_name_ar: "قاضي القضاة بهاء الدين أبو محمد عبد الله بن عبد الرحمن بن عقيل العقيلي", laqab_kunyah_ar: "بهاء الدين ابن عقيل", madhhab_ar: "شافعي", era_region_ar: "مصر، القرن 8 هـ", is_contemporary_or_living: false, bio_summary_ar: "أحد أشهر شراح ألفية ابن مالك.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "ALFIYYAH_CORPUS.pages[0]") },
    { id: 6, slug: "al_nasafi", name_ar: "أبو البركات عبد الله بن أحمد النسفي", full_name_ar: "حافظ الدين أبو البركات عبد الله بن أحمد بن محمود النسفي", laqab_kunyah_ar: "حافظ الدين أبو البركات", madhhab_ar: "حنفي", era_region_ar: "نسف / سمرقند، القرن 7–8 هـ", is_contemporary_or_living: false, bio_summary_ar: "إمام الأصول والفقه الحنفي وصاحب متن المنار.", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 3901 (6/32)") },
    { id: 7, slug: "muhyi_al_din", name_ar: "محمد محيي الدين عبد الحميد", full_name_ar: "أبو رجاء محمد محيي الدين بن عبد الحميد", laqab_kunyah_ar: "أبو رجاء", madhhab_ar: "أزهري", era_region_ar: "مصر، القرن 14 هـ", is_contemporary_or_living: false, bio_summary_ar: "محقق التراث النحوي ومؤلف رسالة آداب البحث والمناظرة.", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.munazara; alfiyyah_book_data.js:8") },
    { id: 8, slug: "al_taftazani", name_ar: "سعد الدين مسعود بن عمر التفتازاني", full_name_ar: "سعد الدين مسعود بن عمر بن عبد الله التفتازاني الشافعي", laqab_kunyah_ar: "سعد الدين التفتازاني", madhhab_ar: "شافعي", era_region_ar: "تفتازان / سمرقند، القرن 8 هـ", is_contemporary_or_living: false, bio_summary_ar: "إمام المعقول والمنقول وصاحب تهذيب المنطق والكلام.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"12\"]") },
    { id: 9, slug: "al_yazdi", name_ar: "عبد الله بن الحسين اليزدي", full_name_ar: "نجم الدين عبد الله بن شهاب الدين الحسين اليزدي", laqab_kunyah_ar: "المولى عبد الله اليزدي", madhhab_ar: "إمامي", era_region_ar: "أصبهان، القرن 10–11 هـ", is_contemporary_or_living: false, bio_summary_ar: "شارح تهذيب المنطق بالشرح المشهور المقرر دراسياً.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 10, slug: "kamran_al_attari", name_ar: "كامران أحمد العطاري المدني", full_name_ar: "كامران أحمد العطاري المدني", laqab_kunyah_ar: "العطاري المدني", madhhab_ar: "حنفي", era_region_ar: "كراتشي، العصر الحاضر", is_contemporary_or_living: true, bio_summary_ar: "محشّي شرح التهذيب بحاشية فرح التقريب.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 11, slug: "madinah_ilmiyyah", name_ar: "مجلس المدينة العلمية (شعبة الكتب الدراسية)", full_name_ar: "مجلس المدينة العلمية (الدعوة الإسلامية) — شعبة الكتب الدراسية", laqab_kunyah_ar: "مؤسسة علمية", madhhab_ar: "حنفي", era_region_ar: "كراتشي، العصر الحاضر", is_contemporary_or_living: true, bio_summary_ar: "هيئة التحقيق والنشر العلمي المشرفة على طبعة فرح التقريب.", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"7\",\"8\",\"11\"]") },
    { id: 12, slug: "mulla_jiwan", name_ar: "أحمد بن أبي سعيد (ملا جيون)", full_name_ar: "أحمد بن أبي سعيد بن عبيد الله الصديقي الحنفي اللكهنوي", laqab_kunyah_ar: "ملا جيون", madhhab_ar: "حنفي", era_region_ar: "الهند، القرن 11–12 هـ", is_contemporary_or_living: false, bio_summary_ar: "شارح متن المنار في أصول الفقه بنور الأنوار.", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 435 (2/152)") },
    { id: 13, slug: "al_tirmidhi", name_ar: "أبو عيسى محمد بن عيسى الترمذي", full_name_ar: "أبو عيسى محمد بن عيسى بن سورة الترمذي", laqab_kunyah_ar: "الإمام الترمذي", madhhab_ar: "محدث", era_region_ar: "ترمذ، القرن 3 هـ", is_contemporary_or_living: false, bio_summary_ar: "الإمام المحدث جامع الشمائل المحمدية.", verification: mkVerif(false, "unverified_pending_source", "app.js:BUILTIN_COURSES.seerah") },
    { id: 14, slug: "ibn_al_hanbali", name_ar: "رضي الدين محمد بن إبراهيم بن الحنبلي", full_name_ar: "رضي الدين محمد بن إبراهيم بن يوسف الحلبي الحنفي المعروف بابن الحنبلي", laqab_kunyah_ar: "ابن الحنبلي", madhhab_ar: "حنفي", era_region_ar: "حلب، القرن 10 هـ", is_contemporary_or_living: false, bio_summary_ar: "مؤلف متن قفو الأثر في صفو علوم الأثر.", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1531") },
    { id: 16, slug: "ibn_qutlubugha", name_ar: "زين الدين قاسم بن قطلوبغا", full_name_ar: "زين الدين أبو العدل قاسم بن قطلوبغا السودوني الحنفي", laqab_kunyah_ar: "ابن قطلوبغا", madhhab_ar: "حنفي", era_region_ar: "القاهرة، القرن 9 هـ", is_contemporary_or_living: false, bio_summary_ar: "محقق المذهب الحنفي وصاحب التصحيح والترجيح على القدوري.", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 985") },
    { id: 17, slug: "al_mawsili", name_ar: "مجد الدين عبد الله بن محمود الموصلي", full_name_ar: "مجد الدين أبو الفضل عبد الله بن محمود بن مودود الموصلي", laqab_kunyah_ar: "الموصلي", madhhab_ar: "حنفي", era_region_ar: "الموصل / بغداد، القرن 7 هـ", is_contemporary_or_living: false, bio_summary_ar: "صاحب المختار وشرحه الاختيار لتعليل المختار.", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1066") },
    { id: 18, slug: "al_abhari", name_ar: "أثير الدين المفضل بن عمر الأبهري", full_name_ar: "أثير الدين المفضل بن عمر بن المفضل الأبهري", laqab_kunyah_ar: "أثير الدين الأبهري", madhhab_ar: "حكيم / منطقي", era_region_ar: "أبهر / الموصل، القرن 7 هـ", is_contemporary_or_living: false, bio_summary_ar: "صاحب الرسالة الأثيرية في المنطق المعروفة بإيساغوجي.", verification: mkVerif(false, "unverified_pending_source", "app.js:BUILTIN_COURSES.mantiq_kyrgyz") }
  ];

  // 16 documented date variants (all with explicit source_type, source_reference, raw_digit_order)
  const author_date_variants = [
    { id: 1, author_id: 1, event_type: "birth", year_hijri: 362, year_hijri_raw: "٣٦٢", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "مذكور على غلاف شرح اللباب للميداني", source_type: "companion_work_title_page_or_text", source_reference: "LUBAB_BOOK_PAGES[\"1\"]", verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 2, author_id: 1, event_type: "death", year_hijri: 428, year_hijri_raw: "٤٢٨", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "مذكور على غلاف شرح اللباب للميداني", source_type: "companion_work_title_page_or_text", source_reference: "LUBAB_BOOK_PAGES[\"1\"]", verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 3, author_id: 2, event_type: "death", year_hijri: 1298, year_hijri_raw: "1298", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "مذكور في وصف مدرّس مقرر الفقه: (عن اللباب للميداني ت 1298 هـ)", source_type: "js_metadata_or_comment_only", source_reference: "app.js:BUILTIN_COURSES.fiqh.instructor", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.fiqh.instructor") },
    { id: 4, author_id: 3, event_type: "death", year_hijri: 593, year_hijri_raw: "٥٩٣", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "موسوعة الإجماع (٣/ ١٧)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "Shamela 32535 (3/17)", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 32535 (3/17)") },
    { id: 5, author_id: 5, event_type: "birth", year_hijri: 694, year_hijri_raw: "٤٩٦", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: 1294, place_ar: null, is_primary_in_source: false, variant_note_ar: "منقول عن الأعلام للزركلي في pdf_page 6؛ الرقم مطبوع مقلوباً (٤٩٦) بسبب تصدير PDF.", source_type: "biographical_or_bibliographical_reference_work", source_reference: "ALFIYYAH_CORPUS.pages[5]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "ALFIYYAH_CORPUS.pages[5]") },
    { id: 6, author_id: 5, event_type: "birth", year_hijri: 698, year_hijri_raw: "٨٩٦", raw_digit_order: "rtl_reversed", month_hijri_ar: "المحرم", year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "في مقدمة الطبعة الأولى (pdf_page 9) مطبوع رقمياً مقلوباً (٨٩٦)، وفي مقدمة الطبعة الثانية (pdf_page 7) مكتوب بالحروف: «سنة ثمان وتسعين وستمائة».", source_type: "biographical_or_bibliographical_reference_work", source_reference: "ALFIYYAH_CORPUS.pages[6],[8]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "ALFIYYAH_CORPUS.pages[6],[8]") },
    { id: 7, author_id: 5, event_type: "death", year_hijri: 769, year_hijri_raw: "٩٦٧", raw_digit_order: "rtl_reversed", month_hijri_ar: "ربيع الأول", year_greg: 1367, place_ar: "القاهرة", is_primary_in_source: true, variant_note_ar: "مطبوع رقمياً مقلوباً (٩٦٧ هـ) في pdf_page 1,5,6,7,9؛ ومكتوب بالحروف في pdf_page 7: «تسع وستين وسبعمائة» (769 هـ).", source_type: "biographical_or_bibliographical_reference_work", source_reference: "ALFIYYAH_CORPUS.pages[0,4,5,6,8]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "ALFIYYAH_CORPUS.pages[0,4,5,6,8]") },
    { id: 8, author_id: 6, event_type: "death", year_hijri: 710, year_hijri_raw: "710", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "معجم المؤلفين (٦/ ٣٢) وفهرس مخطوطات فيينا (ص ٧٥)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "Shamela 3901 (6/32); Shamela 133381 (p.75)", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 3901 (6/32); Shamela 133381 (p.75)") },
    { id: 9, author_id: 7, event_type: "death", year_hijri: 1392, year_hijri_raw: "1392", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "مذكور في بيانات مقرر المناظرة وبيانات الألفية البرمجية", source_type: "js_metadata_or_comment_only", source_reference: "app.js:BUILTIN_COURSES.munazara; alfiyyah_book_data.js:8", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.munazara; alfiyyah_book_data.js:8") },
    { id: 10, author_id: 8, event_type: "birth", year_hijri: 712, year_hijri_raw: "٢١٧", raw_digit_order: "rtl_reversed", month_hijri_ar: "صفر", year_greg: null, place_ar: "تفتازان", is_primary_in_source: true, variant_note_ar: "القول الأول في ترجمة المصنف بمقدمة شرح التهذيب (ص ١١)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"11\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"11\"]") },
    { id: 11, author_id: 8, event_type: "birth", year_hijri: 722, year_hijri_raw: "٢٢٧", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: false, variant_note_ar: "القول الثاني في ترجمة المصنف بمقدمة شرح التهذيب (ص ١١)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"11\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"11\"]") },
    { id: 12, author_id: 8, event_type: "death", year_hijri: 791, year_hijri_raw: "١٩٧", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "القول الأول في ترجمة المصنف بمقدمة شرح التهذيب (ص ١١)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"11\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"11\"]") },
    { id: 13, author_id: 8, event_type: "death", year_hijri: 792, year_hijri_raw: "٢٩٧", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: null, place_ar: "سمرقند", is_primary_in_source: false, variant_note_ar: "القول الثاني في ترجمة المصنف (ص ١١): توفي بسمرقند ونُقل إلى سرخس", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"11\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"11\"]") },
    { id: 14, author_id: 8, event_type: "death", year_hijri: 793, year_hijri_raw: "٣٩٧", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: false, variant_note_ar: "مثبت في بطاقة الشاملة (ص ٥، ٧)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"5\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"5\"]") },
    { id: 15, author_id: 9, event_type: "death", year_hijri: 1015, year_hijri_raw: "٥١٠١", raw_digit_order: "rtl_reversed", month_hijri_ar: null, year_greg: 1606, place_ar: "أصبهان", is_primary_in_source: true, variant_note_ar: "منقول عن خلاصة الأثر والأعلام للزركلي في مقدمة الشرح (ص ٦، ١٣)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "MANTIQ_BOOK_PAGES[\"5\",\"6\",\"7\",\"13\"]", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "MANTIQ_BOOK_PAGES[\"5\",\"6\",\"7\",\"13\"]") },
    { id: 16, author_id: 12, event_type: "death", year_hijri: 1130, year_hijri_raw: "1130", raw_digit_order: "standard", month_hijri_ar: null, year_greg: null, place_ar: null, is_primary_in_source: true, variant_note_ar: "موسوعة الأعلام — الأوقاف المصرية (٢/ ١٥٢)", source_type: "biographical_or_bibliographical_reference_work", source_reference: "Shamela 435 (2/152)", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 435 (2/152)") }
  ];

  const books = [
    { id: 1, slug: "mukhtasar_al_quduri", title_ar: "مختصر القدوري (الكتاب)", short_title_ar: "مختصر القدوري", book_type: "متن", academic_level: "تأسيسي", description_ar: "المتن الأساسي في الفقه الحنفي، مدمج داخل شرح اللباب.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "LUBAB_BOOK_PAGES", "lubab_book_data.js", 203, 203, 0, "body", "4-203"), shamela_book_id: null, verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 2, slug: "al_lubab", title_ar: "اللباب في شرح الكتاب", short_title_ar: "اللباب", book_type: "شرح", academic_level: "متوسط", description_ar: "شرح الشيخ عبد الغني الميداني على مختصر القدوري.", digital_corpus: mkCorpus(true, "standalone_full_text", "LUBAB_BOOK_PAGES", "lubab_book_data.js", 203, 203, 0, "body", "4-203"), shamela_book_id: 12286, verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 3, slug: "bidayat_al_mubtadi", title_ar: "بداية المبتدي", short_title_ar: "بداية المبتدي", book_type: "متن", academic_level: "متوسط", description_ar: "المتن الفقهي للإمام المرغيناني، مدمج داخل الهداية.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "HIDAYAH_BOOK_PAGES", "hidayah_book_data.js", 240, 231, 9, "body", "11-240"), shamela_book_id: 851, verification: mkVerif(false, "companion_work_title_page_or_text", "HIDAYAH_BOOK_PAGES[\"10\"]") },
    { id: 4, slug: "al_hidayah", title_ar: "الهداية في شرح بداية المبتدي", short_title_ar: "الهداية", book_type: "شرح", academic_level: "متقدم", description_ar: "الشرح الاستدلالي المقارن على بداية المبتدي في الفقه الحنفي.", digital_corpus: mkCorpus(true, "standalone_full_text", "HIDAYAH_BOOK_PAGES", "hidayah_book_data.js", 240, 231, 9, "body", "10-240"), shamela_book_id: 23647, verification: mkVerif(true, "own_corpus_internal_text", "HIDAYAH_BOOK_PAGES[\"10\"]") },
    { id: 5, slug: "alfiyyat_ibn_malik", title_ar: "ألفية ابن مالك (الخلاصة)", short_title_ar: "ألفية ابن مالك", book_type: "منظومة", academic_level: "متوسط", description_ar: "المنظومة الألفية في النحو والصرف لابن مالك.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "ALFIYYAH_CORPUS", "alfiyyah_book_data.js", 416, 416, 0, "body", "10-398"), shamela_book_id: null, verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[0],[9]") },
    { id: 6, slug: "sharh_ibn_aqil", title_ar: "شرح ابن عقيل على ألفية ابن مالك", short_title_ar: "شرح ابن عقيل", book_type: "شرح", academic_level: "متوسط", description_ar: "الشرح المعتمد لألفية ابن مالك في النحو والصرف.", digital_corpus: mkCorpus(true, "standalone_full_text", "ALFIYYAH_CORPUS", "alfiyyah_book_data.js", 416, 416, 0, "body", "10-398"), shamela_book_id: 4099, verification: mkVerif(true, "own_printed_title_page_in_corpus", "ALFIYYAH_CORPUS.pages[0]") },
    { id: 7, slug: "minhat_al_jalil", title_ar: "حاشية منحة الجليل بتحقيق شرح ابن عقيل", short_title_ar: "منحة الجليل", book_type: "حاشية", academic_level: "متوسط", description_ar: "الحاشية التحقيقية المذيّلة في هوامش المجلدين الأولين من شرح ابن عقيل.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "ALFIYYAH_CORPUS", "alfiyyah_book_data.js", 416, 300, 116, "footnotes", "8-307"), shamela_book_id: 4099, verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[4],[6]") },
    { id: 8, slug: "matn_al_manar", title_ar: "متن المنار في أصول الفقه", short_title_ar: "المنار", book_type: "متن", academic_level: "متقدم", description_ar: "المتن الأصولي الجامع عند الحنفية للإمام النسفي.", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: 133381, verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1242 (2/1853); Shamela 133381 (p.75)") },
    { id: 9, slug: "nur_al_anwar", title_ar: "نور الأنوار على المنار", short_title_ar: "نور الأنوار", book_type: "شرح", academic_level: "متقدم", description_ar: "شرح ملا جيون على متن المنار في أصول الفقه.", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: null, verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1242 (2/1853); Shamela 435 (2/152)") },
    { id: 10, slug: "tahdhib_al_mantiq", title_ar: "متن تهذيب المنطق والكلام", short_title_ar: "تهذيب المنطق", book_type: "متن", academic_level: "متوسط", description_ar: "القسم الأول في المنطق من كتاب التهذيب لسعد الدين التفتازاني.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "MANTIQ_BOOK_PAGES", "mantiq_book_data.js", 185, 185, 0, "body", "13-16", true, "assets/tahdhib_facsimiles", 30), shamela_book_id: 38553, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"13\"]") },
    { id: 11, slug: "sharh_al_tahdhib", title_ar: "شرح التهذيب في المنطق", short_title_ar: "شرح التهذيب", book_type: "شرح", academic_level: "متوسط", description_ar: "شرح المولى عبد الله اليزدي على تهذيب المنطق.", digital_corpus: mkCorpus(true, "standalone_full_text", "MANTIQ_BOOK_PAGES", "mantiq_book_data.js", 185, 185, 0, "body", "23-184", true, "assets/tahdhib_facsimiles", 30), shamela_book_id: 38553, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 12, slug: "farah_al_taqrib", title_ar: "حاشية فرح التقريب على شرح التهذيب", short_title_ar: "فرح التقريب", book_type: "حاشية", academic_level: "متوسط", description_ar: "الحاشية المدرسية الجديدة على شرح التهذيب.", digital_corpus: mkCorpus(true, "embedded_in_companion_corpus", "MANTIQ_BOOK_PAGES", "mantiq_book_data.js", 185, 185, 0, "body", "23-184", true, "assets/tahdhib_facsimiles", 30), shamela_book_id: 38553, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 13, slug: "adab_al_bahth", title_ar: "رسالة في آداب البحث والمناظرة", short_title_ar: "آداب البحث والمناظرة", book_type: "كتاب منهجي", academic_level: "تخصصي", description_ar: "كتاب منهجي في أصول المناظرة وآداب الحوار العلمي.", digital_corpus: mkCorpus(true, "standalone_full_text", "MUHYI_AL_DIN_BOOK_PAGES", "munazara_book_data.js", 107, 106, 1, "body", "3-107"), shamela_book_id: null, verification: mkVerif(false, "js_metadata_or_comment_only", "munazara_book_data.js (титул отсутствует)") },
    { id: 14, slug: "al_shamail", title_ar: "الشمائل المحمدية", short_title_ar: "الشمائل المحمدية", book_type: "مصنف حديثي", academic_level: "تأسيسي", description_ar: "المصنف الحديثي للإمام الترمذي في صفات النبي ﷺ وأخلاقه.", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: null, verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.seerah") },
    { id: 15, slug: "qafw_al_athar", title_ar: "قفو الأثر في صفو علوم الأثر", short_title_ar: "قفو الأثر", book_type: "متن", academic_level: "متوسط", description_ar: "متن مختصر محرر في مصطلح الحديث وعلوم الأثر.", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: 1531, verification: mkVerif(true, "shamela_own_book_text_page", "Shamela 1531, page_id: 10 (ص 46): «وسميته قفو الأثر في صفو علوم الأثر»") },
    { id: 16, slug: "sharh_al_qawaid_excerpts", title_ar: "شرح القواعد الفقهية", short_title_ar: "شرح القواعد الفقهية", book_type: "قواعد فقهية", academic_level: "متوسط", description_ar: "مقتطفات قواعد المجلة المربوطة بمسائل اللباب (99 قاعدة، 6 منها مربوطة نشطة).", digital_corpus: mkCorpus(true, "excerpts_collection", "LUBAB_QAWAID_MATCHED", "lubab_qawaid_data.js", 99, 99, 0, "cards", null), shamela_book_id: 6330, verification: mkVerif(false, "js_metadata_or_comment_only", "lubab_qawaid_data.js:1 (Shamela 6330)") },
    { id: 17, slug: "al_tashih_wal_tarjih", title_ar: "التصحيح والترجيح على مختصر القدوري", short_title_ar: "التصحيح والترجيح", book_type: "تصحيح وترجيح", academic_level: "متقدم", description_ar: "مرجع فقهي للترجيح بين الأقوال في مسائل مختصر القدوري (reference-only).", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: 985, verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 985") },
    { id: 18, slug: "al_ikhtiyar", title_ar: "الاختيار لتعليل المختار", short_title_ar: "الاختيار", book_type: "شرح", academic_level: "متقدم", description_ar: "شرح فقهي استدلالي على المختار للفتوى (reference-only).", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: 1066, verification: mkVerif(true, "shamela_own_book_text_page", "Shamela 1066, page_id: 345 (2/173): «تم الجزء الثاني من الاختيار لتعليل المختار»") },
    { id: 19, slug: "isagogi", title_ar: "إيساغوجي في المنطق", short_title_ar: "إيساغوجي", book_type: "متن", academic_level: "تأسيسي", description_ar: "المتن التأسيسي المختصر في علم المنطق.", digital_corpus: mkCorpus(false, "none", null, null, 0, 0, 0, "none", null), shamela_book_id: null, verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.mantiq_kyrgyz") }
  ];

  // 19 records across 18 books (book_id 16 has 0 author records; book_id 12 has 2 verified roles)
  const book_authors = [
    { id: 1, book_id: 1, author_id: 1, role: "matn_author", display_order: 1, role_description_ar: "مصنف متن المختصر", verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 2, book_id: 2, author_id: 2, role: "sharh_author", display_order: 1, role_description_ar: "مؤلف شرح اللباب", verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 3, book_id: 3, author_id: 3, role: "matn_author", display_order: 1, role_description_ar: "مصنف متن بداية المبتدي", verification: mkVerif(false, "js_metadata_or_comment_only", "hidayah_book_data.js:3") },
    { id: 4, book_id: 4, author_id: 3, role: "sharh_author", display_order: 1, role_description_ar: "مؤلف شرح الهداية", verification: mkVerif(false, "js_metadata_or_comment_only", "hidayah_book_data.js:3") },
    { id: 5, book_id: 5, author_id: 4, role: "matn_author", display_order: 1, role_description_ar: "ناظم الألفية", verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[0],[9]") },
    { id: 6, book_id: 6, author_id: 5, role: "sharh_author", display_order: 1, role_description_ar: "شارح الألفية", verification: mkVerif(true, "own_printed_title_page_in_corpus", "ALFIYYAH_CORPUS.pages[0]") },
    { id: 7, book_id: 7, author_id: 7, role: "hashiya_author", display_order: 1, role_description_ar: "صاحب حاشية منحة الجليل", verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[4],[6]") },
    { id: 8, book_id: 8, author_id: 6, role: "matn_author", display_order: 1, role_description_ar: "مصنف متن المنار", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1242 (2/1853); 133381 (p.75)") },
    { id: 9, book_id: 9, author_id: 12, role: "sharh_author", display_order: 1, role_description_ar: "شارح المنار بنور الأنوار", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1242 (2/1853); 435 (2/152)") },
    { id: 10, book_id: 10, author_id: 8, role: "matn_author", display_order: 1, role_description_ar: "مصنف متن تهذيب المنطق", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"12\",\"13\"]") },
    { id: 11, book_id: 11, author_id: 9, role: "sharh_author", display_order: 1, role_description_ar: "شارح التهذيب", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\",\"13\"]") },
    { id: 12, book_id: 12, author_id: 10, role: "hashiya_author", display_order: 1, role_description_ar: "محشّي شرح التهذيب بحاشية فرح التقريب", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 13, book_id: 12, author_id: 11, role: "collective_council", display_order: 2, role_description_ar: "المجلس العلمي المنفذ للحاشية", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"7\",\"8\",\"11\"]") },
    { id: 14, book_id: 13, author_id: 7, role: "matn_author", display_order: 1, role_description_ar: "مؤلف رسالة آداب البحث والمناظرة", verification: mkVerif(false, "js_metadata_or_comment_only", "munazara_book_data.js; BUILTIN_COURSES.munazara") },
    { id: 15, book_id: 14, author_id: 13, role: "compiler", display_order: 1, role_description_ar: "مصنف الشمائل المحمدية", verification: mkVerif(false, "unverified_pending_source", "app.js:BUILTIN_COURSES.seerah") },
    { id: 16, book_id: 15, author_id: 14, role: "matn_author", display_order: 1, role_description_ar: "مؤلف قفو الأثر", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1531") },
    { id: 17, book_id: 17, author_id: 16, role: "sharh_author", display_order: 1, role_description_ar: "مؤلف التصحيح والترجيح", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 985") },
    { id: 18, book_id: 18, author_id: 17, role: "sharh_author", display_order: 1, role_description_ar: "مؤلف الاختيار لتعليل المختار", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 1066") },
    { id: 19, book_id: 19, author_id: 18, role: "matn_author", display_order: 1, role_description_ar: "مؤلف متن إيساغوجي", verification: mkVerif(false, "unverified_pending_source", "app.js:BUILTIN_COURSES.mantiq_kyrgyz") }
  ];

  // 24 records (19 primary_discipline + 5 secondary_discipline)
  const book_categories = [
    { id: 1, book_id: 1, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 2, book_id: 2, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 3, book_id: 3, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 4, book_id: 4, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 5, book_id: 5, category_id: 4, relation_type: "primary_discipline", notes_ar: null },
    { id: 6, book_id: 6, category_id: 4, relation_type: "primary_discipline", notes_ar: null },
    { id: 7, book_id: 7, category_id: 4, relation_type: "primary_discipline", notes_ar: null },
    { id: 8, book_id: 8, category_id: 2, relation_type: "primary_discipline", notes_ar: null },
    { id: 9, book_id: 9, category_id: 2, relation_type: "primary_discipline", notes_ar: null },
    { id: 10, book_id: 10, category_id: 5, relation_type: "primary_discipline", notes_ar: null },
    { id: 11, book_id: 11, category_id: 5, relation_type: "primary_discipline", notes_ar: null },
    { id: 12, book_id: 12, category_id: 5, relation_type: "primary_discipline", notes_ar: null },
    { id: 13, book_id: 13, category_id: 5, relation_type: "primary_discipline", notes_ar: null },
    { id: 14, book_id: 14, category_id: 6, relation_type: "primary_discipline", notes_ar: null },
    { id: 15, book_id: 15, category_id: 6, relation_type: "primary_discipline", notes_ar: null },
    { id: 16, book_id: 16, category_id: 3, relation_type: "primary_discipline", notes_ar: null },
    { id: 17, book_id: 17, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 18, book_id: 18, category_id: 1, relation_type: "primary_discipline", notes_ar: null },
    { id: 19, book_id: 19, category_id: 5, relation_type: "primary_discipline", notes_ar: null },
    { id: 20, book_id: 2, category_id: 3, relation_type: "secondary_discipline", notes_ar: "يشتمل اللباب على تطبيقات القواعد الفقهية المربوطة" },
    { id: 21, book_id: 4, category_id: 2, relation_type: "secondary_discipline", notes_ar: "تُطبق الهداية أصول الاستدلال الحنفي" },
    { id: 22, book_id: 9, category_id: 1, relation_type: "secondary_discipline", notes_ar: "أصول الفقه على مذهب الحنفية" },
    { id: 23, book_id: 13, category_id: 2, relation_type: "secondary_discipline", notes_ar: "تفيد آداب المناظرة في مسائل الجدل الأصولي" },
    { id: 24, book_id: 16, category_id: 1, relation_type: "secondary_discipline", notes_ar: "قواعد فقهية تطبيقية في الفقه الحنفي" }
  ];

  // 9 records (5 verified / 4 needs_review)
  const book_relations = [
    { id: 1, source_book_id: 2, target_book_id: 1, relation_type: "شرح على", is_partial_relation: false, description_ar: "اللباب شرح على مختصر القدوري", verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\",\"2\"]") },
    { id: 2, source_book_id: 17, target_book_id: 1, relation_type: "تصحيح وترجيح على", is_partial_relation: false, description_ar: "التصحيح والترجيح لابن قطلوبغا على مختصر القدوري", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 985, ص 121") },
    { id: 3, source_book_id: 3, target_book_id: 1, relation_type: "جمع وبناء على", is_partial_relation: true, description_ar: "بداية المبتدي مبني على مختصر القدوري والجامع الصغير (علاقة جزئية لعدم إدراج الجامع الصغير)", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js flashcard metadata") },
    { id: 4, source_book_id: 4, target_book_id: 3, relation_type: "شرح على", is_partial_relation: false, description_ar: "الهداية شرح على بداية المبتدي", verification: mkVerif(true, "own_corpus_internal_text", "HIDAYAH_BOOK_PAGES[\"10\"]") },
    { id: 5, source_book_id: 6, target_book_id: 5, relation_type: "شرح على", is_partial_relation: false, description_ar: "شرح ابن عقيل على ألفية ابن مالك", verification: mkVerif(true, "own_printed_title_page_in_corpus", "ALFIYYAH_CORPUS.pages[0]") },
    { id: 6, source_book_id: 7, target_book_id: 6, relation_type: "حاشية على", is_partial_relation: false, description_ar: "حاشية منحة الجليل بتحقيق شرح ابن عقيل", verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[4,6]") },
    { id: 7, source_book_id: 9, target_book_id: 8, relation_type: "شرح على", is_partial_relation: false, description_ar: "نور الأنوار شرح على متن المنار", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "Shamela 851 (2/554); Shamela 1242 (2/1853)") },
    { id: 8, source_book_id: 11, target_book_id: 10, relation_type: "شرح على", is_partial_relation: false, description_ar: "شرح اليزدي على متن تهذيب المنطق", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"13\"]") },
    { id: 9, source_book_id: 12, target_book_id: 11, relation_type: "حاشية على", is_partial_relation: false, description_ar: "حاشية فرح التقريب على شرح التهذيب", verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") }
  ];

  // 19 records (1:1 with books; 2 verified / 17 needs_review)
  const book_editions = [
    { id: 1, book_id: 1, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "مختصر القدوري (ضمن اللباب)", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "companion_work_title_page_or_text", "LUBAB_BOOK_PAGES[\"1\"]") },
    { id: 2, book_id: 2, edition_scope: "standalone_work_edition", composite_volume_key: null, edition_title_ar: "اللباب في شرح الكتاب (بتحقيق محمود أمين النواوي)", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: 4, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/12286", local_pdf_path: null, verification: mkVerif(false, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\"] (اسم الناشر وسنة الطبع غير مذكورين)") },
    { id: 3, book_id: 3, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "بداية المبتدي (ضمن الهداية)", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/851", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "HIDAYAH_BOOK_PAGES[\"1\"..\"9\"] فارغة") },
    { id: 4, book_id: 4, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "الهداية في شرح بداية المبتدي", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/23647", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "HIDAYAH_BOOK_PAGES[\"1\"..\"9\"] فارغة") },
    { id: 5, book_id: 5, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "ألفية ابن مالك (ضمن شرح ابن عقيل)", publisher_ar: null, publication_year_hijri: null, publisher_ar_note: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[0]") },
    { id: 6, book_id: 6, edition_scope: "standalone_work_edition", composite_volume_key: null, edition_title_ar: "شرح ابن عقيل على ألفية ابن مالك", publisher_ar: "دار التراث / دار مصر للطباعة", publication_place_ar: "القاهرة", edition_number_ar: "العشرون", publication_year_hijri: null, publication_year_hijri_raw: "٠٠٤١", publication_year_greg: null, publication_year_greg_raw: "٠٨٩١", volumes_count: 4, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: "rtl_reversed", shamela_url: "https://shamela.ws/book/4099", local_pdf_path: "assets/ibn_aqil_shamela.pdf", verification: mkVerif(false, "biographical_or_bibliographical_reference_work", "ALFIYYAH_CORPUS.pages[4] (بطاقة الشاملة)") },
    { id: 7, book_id: 7, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "حاشية منحة الجليل بتحقيق شرح ابن عقيل", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: 2, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/4099", local_pdf_path: null, verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[4],[6]") },
    { id: 8, book_id: 8, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "متن المنار في أصول الفقه", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/133381", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "لا يوجد ملف محلي") },
    { id: 9, book_id: 9, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "نور الأنوار على المنار", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "لا يوجد ملف محلي") },
    { id: 10, book_id: 10, edition_scope: "composite_volume_member", composite_volume_key: "madinah_ilmiyyah_1439_sharh_tahdhib", edition_title_ar: "متن تهذيب المنطق (ضمن المجلد الجامع لشرح التهذيب)", publisher_ar: "مكتبة المدينة", publication_place_ar: "كراتشي - باكستان", edition_number_ar: "الطبعة الأولى", publication_year_hijri: 1439, publication_year_hijri_raw: "٩٣٤١", publication_year_greg: 2018, publication_year_greg_raw: "٨١٠٢", volumes_count: 1, printed_pages_count: null, composite_volume_printed_pages: 306, composite_volume_printed_pages_raw: "٦٠٣", raw_digit_order: "rtl_reversed", shamela_url: "https://shamela.ws/book/38553", local_pdf_path: null, verification: mkVerif(false, "companion_work_title_page_or_text", "MANTIQ_BOOK_PAGES[\"7\",\"8\"] (مدرج داخل المجلد وليس عنواناً مستقلاً على الغلاف)") },
    { id: 11, book_id: 11, edition_scope: "composite_volume_member", composite_volume_key: "madinah_ilmiyyah_1439_sharh_tahdhib", edition_title_ar: "شرح التهذيب مع حاشيته فرح التقريب", publisher_ar: "مكتبة المدينة", publication_place_ar: "كراتشي - باكستان", edition_number_ar: "الطبعة الأولى", publication_year_hijri: 1439, publication_year_hijri_raw: "٩٣٤١", publication_year_greg: 2018, publication_year_greg_raw: "٨١٠٢", volumes_count: 1, printed_pages_count: null, composite_volume_printed_pages: 306, composite_volume_printed_pages_raw: "٦٠٣", raw_digit_order: "rtl_reversed", shamela_url: "https://shamela.ws/book/38553", local_pdf_path: null, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 12, book_id: 12, edition_scope: "composite_volume_member", composite_volume_key: "madinah_ilmiyyah_1439_sharh_tahdhib", edition_title_ar: "حاشية فرح التقريب على شرح التهذيب", publisher_ar: "مكتبة المدينة", publication_place_ar: "كراتشي - باكستان", edition_number_ar: "الطبعة الأولى", publication_year_hijri: 1439, publication_year_hijri_raw: "٩٣٤١", publication_year_greg: 2018, publication_year_greg_raw: "٨١٠٢", volumes_count: 1, printed_pages_count: null, composite_volume_printed_pages: 306, composite_volume_printed_pages_raw: "٦٠٣", raw_digit_order: "rtl_reversed", shamela_url: "https://shamela.ws/book/38553", local_pdf_path: null, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\",\"8\"]") },
    { id: 13, book_id: 13, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "رسالة في آداب البحث والمناظرة", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "MUHYI_AL_DIN_BOOK_PAGES (صفحة العنوان مفقودة)") },
    { id: 14, book_id: 14, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "الشمائل المحمدية", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "لا يوجد ملف محلي") },
    { id: 15, book_id: 15, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "قفو الأثر في صفو علوم الأثر", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/1531", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "Shamela 1531") },
    { id: 16, book_id: 16, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "شرح القواعد الفقهية (مقتطفات)", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/6330", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "lubab_qawaid_data.js (Shamela 6330)") },
    { id: 17, book_id: 17, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "التصحيح والترجيح على مختصر القدوري", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/985", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "Shamela 985") },
    { id: 18, book_id: 18, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "الاختيار لتعليل المختار", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: "https://shamela.ws/book/1066", local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "Shamela 1066") },
    { id: 19, book_id: 19, edition_scope: "unspecified_edition", composite_volume_key: null, edition_title_ar: "إيساغوجي في المنطق", publisher_ar: null, publication_place_ar: null, edition_number_ar: null, publication_year_hijri: null, publication_year_hijri_raw: null, publication_year_greg: null, publication_year_greg_raw: null, volumes_count: null, printed_pages_count: null, composite_volume_printed_pages: null, composite_volume_printed_pages_raw: null, raw_digit_order: null, shamela_url: null, local_pdf_path: null, verification: mkVerif(false, "unverified_pending_source", "لا يوجد ملف محلي") }
  ];
  // Remove accidental extra key publisher_ar_note from book_editions[4]
  delete book_editions[4].publisher_ar_note;

  // 4 records (3 verified / 1 needs_review)
  const book_edition_contributors = [
    { id: 1, edition_id: 2, contributor_name_ar: "محمود أمين النواوي", contributor_role: "muhaqqiq", role_statement_ar: "حققه وضبطه (المفتش بالأزهر)", related_author_id: null, verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\",\"3\"]") },
    { id: 2, edition_id: 2, contributor_name_ar: "محمود أمين النواوي", contributor_role: "edition_annotator", role_statement_ar: "وعلق حواشيه", related_author_id: null, verification: mkVerif(true, "own_printed_title_page_in_corpus", "LUBAB_BOOK_PAGES[\"1\",\"3\"]") },
    { id: 3, edition_id: 6, contributor_name_ar: "محمد محيي الدين عبد الحميد", contributor_role: "muhaqqiq", role_statement_ar: "المحقق (في بطاقة الشاملة ومقدمة الطبعة الثانية)", related_author_id: 7, verification: mkVerif(false, "companion_work_title_page_or_text", "ALFIYYAH_CORPUS.pages[4,6]") },
    { id: 4, edition_id: 11, contributor_name_ar: "مجاهد صغير أحمد صودهوري", contributor_role: "shamela_preparer", role_statement_ar: "أعده للشاملة", related_author_id: null, verification: mkVerif(true, "own_printed_title_page_in_corpus", "MANTIQ_BOOK_PAGES[\"5\",\"7\"]") }
  ];

  // 6 teachers (all needs_review, js_metadata_or_comment_only)
  const teachers = [
    { id: 1, slug: "ahmad_shawqi", name_ar: "الأستاذ أحمد شوقي", title_honorific_ar: "الأستاذ", author_id: null, primary_language: "ar", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.alfiyyah.instructor") },
    { id: 2, slug: "chubak_ajy", name_ar: "Шейх Чубак ажы", title_honorific_ar: "Шейх", author_id: null, primary_language: "ky", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.seerah.instructor") },
    { id: 3, slug: "abd_al_salam_shannar", name_ar: "الشيخ عبد السلام بن عبد الهادي شنار", title_honorific_ar: "الشيخ", author_id: null, primary_language: "ar", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.fiqh.instructor") },
    { id: 4, slug: "hazim_al_kaylani", name_ar: "فضيلة الشيخ حازم الكيلاني", title_honorific_ar: "فضيلة الشيخ", author_id: null, primary_language: "ar", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.hidayah & qafw_al_athar") },
    { id: 5, slug: "abd_al_hamid_turkmani", name_ar: "الشيخ عبد الحميد التركماني", title_honorific_ar: "الشيخ", author_id: null, primary_language: "ar", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.mantiq & mantiq_beginners") },
    { id: 6, slug: "kubanychbek_toktomambetov", name_ar: "Устаз Кубанычбек Токтомамбетов", title_honorific_ar: "Устаз", author_id: null, primary_language: "ky", verification: mkVerif(false, "js_metadata_or_comment_only", "app.js:BUILTIN_COURSES.mantiq_kyrgyz.instructor") }
  ];

  // 8 course_teachers (courses 5 "usul" and 10 "munazara" have no lecturer in BUILTIN_COURSES)
  const course_teachers = [
    { id: 1, course_id: 1, legacy_course_id: "alfiyyah", teacher_id: 1, role: "primary_lecturer" },
    { id: 2, course_id: 2, legacy_course_id: "seerah", teacher_id: 2, role: "primary_lecturer" },
    { id: 3, course_id: 3, legacy_course_id: "fiqh", teacher_id: 3, role: "primary_lecturer" },
    { id: 4, course_id: 4, legacy_course_id: "hidayah", teacher_id: 4, role: "primary_lecturer" },
    { id: 5, course_id: 6, legacy_course_id: "qafw_al_athar", teacher_id: 4, role: "primary_lecturer" },
    { id: 6, course_id: 7, legacy_course_id: "mantiq_beginners", teacher_id: 5, role: "primary_lecturer" },
    { id: 7, course_id: 8, legacy_course_id: "mantiq_kyrgyz", teacher_id: 6, role: "primary_lecturer" },
    { id: 8, course_id: 9, legacy_course_id: "mantiq", teacher_id: 5, role: "primary_lecturer" }
  ];

  // 15 confirmed course_book_links (5 unconfirmed removed: fiqh<->17, hidayah<->18, mantiq_beginners<->19, mantiq<->10, mantiq<->12)
  const course_book_links = [
    { id: 1, course_id: 1, legacy_course_id: "alfiyyah", book_id: 6, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.alfiyyah.title", notes_ar: "شرح ابن عقيل على ألفية ابن مالك" },
    { id: 2, course_id: 1, legacy_course_id: "alfiyyah", book_id: 5, role_in_course: "base_matn", is_primary: false, source_reference: "app.js:BUILTIN_COURSES.alfiyyah.title", notes_ar: "أبيات ألفية ابن مالك" },
    { id: 3, course_id: 1, legacy_course_id: "alfiyyah", book_id: 7, role_in_course: "companion_hashiya", is_primary: false, source_reference: "alfiyyah_book_data.js:4; unified_lesson_tabs.js:478", notes_ar: "حاشية منحة الجليل" },
    { id: 4, course_id: 2, legacy_course_id: "seerah", book_id: 14, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.seerah.title", notes_ar: "الشمائل المحمدية ﷺ" },
    { id: 5, course_id: 3, legacy_course_id: "fiqh", book_id: 2, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.fiqh.title", notes_ar: "اللباب في شرح الكتاب" },
    { id: 6, course_id: 3, legacy_course_id: "fiqh", book_id: 1, role_in_course: "base_matn", is_primary: false, source_reference: "app.js:BUILTIN_COURSES.fiqh.title", notes_ar: "مختصر القدوري" },
    { id: 7, course_id: 3, legacy_course_id: "fiqh", book_id: 16, role_in_course: "qawaid_companion", is_primary: false, source_reference: "lubab_qawaid_data.js:LUBAB_QAWAID_MATCHED", notes_ar: "6 قواعد مربوطة بدروس اللباب" },
    { id: 8, course_id: 4, legacy_course_id: "hidayah", book_id: 4, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.hidayah.title", notes_ar: "الهداية شرح بداية المبتدي" },
    { id: 9, course_id: 4, legacy_course_id: "hidayah", book_id: 3, role_in_course: "base_matn", is_primary: false, source_reference: "app.js:BUILTIN_COURSES.hidayah.title", notes_ar: "بداية المبتدي" },
    { id: 10, course_id: 5, legacy_course_id: "usul", book_id: 9, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.usul.title", notes_ar: "نور الأنوار شرح المنار" },
    { id: 11, course_id: 5, legacy_course_id: "usul", book_id: 8, role_in_course: "base_matn", is_primary: false, source_reference: "app.js:BUILTIN_COURSES.usul.instructor", notes_ar: "متن المنار للنسفي" },
    { id: 12, course_id: 6, legacy_course_id: "qafw_al_athar", book_id: 15, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.qafw_al_athar.title", notes_ar: "شرح قفو الأثر" },
    { id: 13, course_id: 8, legacy_course_id: "mantiq_kyrgyz", book_id: 19, role_in_course: "base_matn", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.mantiq_kyrgyz.title", notes_ar: "إيساغوجي في المنطق" },
    { id: 14, course_id: 9, legacy_course_id: "mantiq", book_id: 11, role_in_course: "primary_sharh", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.mantiq.title; unified_lesson_tabs.js:362", notes_ar: "شرح التهذيب في المنطق" },
    { id: 15, course_id: 10, legacy_course_id: "munazara", book_id: 13, role_in_course: "base_matn", is_primary: true, source_reference: "app.js:BUILTIN_COURSES.munazara.title; lessons_data.js", notes_ar: "آداب البحث والمناظرة (ص 3–107)" }
  ];

  // 4 learning_paths (all approval_status: "proposed")
  const learning_paths = [
    { id: 1, slug: "path_hanafi_fiqh_usul", title_ar: "مسار الفقه الحنفي وأصوله", subtitle_ar: "من الفروع التأسيسية إلى الأصول والاستدلال", faculty_key: "fiqh", educational_goal_ar: "التدرج المنهجي في فروع المذهب الحنفي وأصوله.", approval_status: "proposed", display_order: 1 },
    { id: 2, slug: "path_aqliyyah_mantiq_munazara", title_ar: "مسار المنطق وآداب البحث والمناظرة", subtitle_ar: "من مقدمات المنطق إلى التهذيب والمناظرة", faculty_key: "aqliyyah", educational_goal_ar: "بناء الملكة المنطقية وضبط قواعد الاستدلال والمناظرة.", approval_status: "proposed", display_order: 2 },
    { id: 3, slug: "path_arabic_nahw_sarf", title_ar: "مسار النحو العربي (الألفية وشرح ابن عقيل)", subtitle_ar: "دراسة الألفية وشرحها المعتمد", faculty_key: "nahw", educational_goal_ar: "إتقان النحو والصرف عبر منظومة الألفية وشرح ابن عقيل.", approval_status: "proposed", display_order: 3 },
    { id: 4, slug: "path_seerah_and_athar", title_ar: "مسار الشمائل النبوية ومصطلح الحديث", subtitle_ar: "تزكية السيرة وضبط مصطلحات الحديث", faculty_key: "hadith_tafsir", educational_goal_ar: "الجمع بين دراسة الشمائل النبوية وقواعد مصطلح الحديث.", approval_status: "proposed", display_order: 4 }
  ];

  // 9 learning_path_stages
  const learning_path_stages = [
    { id: 101, path_id: 1, stage_order: 1, academic_level: "تأسيسي", title_ar: "المرحلة الأولى: تأسيس الفروع الفقهية (مختصر القدوري واللباب)", educational_objective_ar: "ضبط مسائل العبادات والمعاملات في المذهب الحنفي.", methodology_note_ar: "يُدرس متن القدوري مدمجاً داخل شرح اللباب مع ربط القواعد التطبيقية.", completion_criteria_ar: "إتمام دروس متن «اللباب» وفهم مسائل الفروع الأساسية." },
    { id: 102, path_id: 1, stage_order: 2, academic_level: "متوسط", title_ar: "المرحلة الثانية: أصول الفقه الحنفي (المنار ونور الأنوار)", educational_objective_ar: "فهم دلالات الألفاظ والأدلة الشرعية عند الحنفية.", methodology_note_ar: "دراسة نور الأنوار مع الاستعانة بمباحث قفو الأثر في الأخبار.", completion_criteria_ar: "استيعاب مباحث الألفاظ والأحكام والاستدلال في «نور الأنوار»." },
    { id: 103, path_id: 1, stage_order: 3, academic_level: "متقدم", title_ar: "المرحلة الثالثة: الفقه الاستدلالي المقارن (بداية المبتدي والهداية)", educational_objective_ar: "الترقي إلى الفقه الاستدلالي ومقارنة الأدلة.", methodology_note_ar: "الاعتماد على الهداية مع مراجعة الاختيار للمقارنة عند الحاجة.", completion_criteria_ar: "إتمام دروس «الهداية» والقدرة على تتبع التعليل والترجيح." },
    { id: 201, path_id: 2, stage_order: 1, academic_level: "تأسيسي", title_ar: "المرحلة الأولى: مقدمات المنطق (دروس المبتدئين وإيساغوجي)", educational_objective_ar: "إتقان التصورات الأساسية والكليات الخمس.", methodology_note_ar: "البدء بدروس المبتدئين مع دعم إيساغوجي ومختبر المنطق.", completion_criteria_ar: "إتقان التصورات الأساسية والكليات الخمس." },
    { id: 202, path_id: 2, stage_order: 2, academic_level: "متوسط", title_ar: "المرحلة الثانية: تهذيب المنطق وشرح اليزدي", educational_objective_ar: "إحكام التصديقات والقضايا والقياس.", methodology_note_ar: "قراءة متن التهذيب مع شرح اليزدي وحاشية فرح التقريب.", completion_criteria_ar: "إتمام «شرح التهذيب» وضبط القضايا والقياس." },
    { id: 203, path_id: 2, stage_order: 3, academic_level: "تخصصي", title_ar: "المرحلة الثالثة: آداب البحث والمناظرة", educational_objective_ar: "تطبيق القواعد المنطقية في الحوار العلمي.", methodology_note_ar: "تطبيق وظائف السائل والمعلل في الدروس العشرة المحققة.", completion_criteria_ar: "إتمام الدروس العشرة المحققة وإتقان وظائف السائل والمعلل." },
    { id: 301, path_id: 3, stage_order: 1, academic_level: "متوسط", title_ar: "المرحلة الوحيدة: منظومة الألفية وشرح ابن عقيل", educational_objective_ar: "إحكام قواعد النحو والصرف عبر ألفية ابن مالك.", methodology_note_ar: "حفظ الأبيات وقراءة شرح ابن عقيل مع مراجعة منحة الجليل.", completion_criteria_ar: "إتمام شرح ابن عقيل على ألفية ابن مالك كاملاً (133 درساً)." },
    { id: 401, path_id: 4, stage_order: 1, academic_level: "تأسيسي", title_ar: "المرحلة الأولى: الشمائل المحمدية ﷺ", educational_objective_ar: "التعرف على صفات النبي ﷺ وأخلاقه وآدابه.", methodology_note_ar: "دراسة أبواب الشمائل متسلسلةً.", completion_criteria_ar: "إتمام قراءة ودراسة أبواب «الشمائل المحمدية»." },
    { id: 402, path_id: 4, stage_order: 2, academic_level: "متوسط", title_ar: "المرحلة الثانية: مصطلح الحديث وعلوم الأثر (قفو الأثر)", educational_objective_ar: "ضبط مصطلحات المحدثين وقواعد القبول والرد.", methodology_note_ar: "دراسة متن قفو الأثر مع الشرح الصوتي.", completion_criteria_ar: "إتمام شرح «قفو الأثر» وضبط مصطلحات الحديث." }
  ];

  // 6 dependencies (ALL "recommended")
  const learning_path_stage_dependencies = [
    { id: 1, path_id: 1, stage_id: 102, prerequisite_stage_id: 101, dependency_type: "recommended", rationale_ar: "يُستحسن ضبط الفروع الأساسية قبل التوسع في أصول الفقه." },
    { id: 2, path_id: 1, stage_id: 103, prerequisite_stage_id: 101, dependency_type: "recommended", rationale_ar: "بداية المبتدي يجمع مختصر القدوري، فالإلمام باللباب يمهد للهداية." },
    { id: 3, path_id: 1, stage_id: 103, prerequisite_stage_id: 102, dependency_type: "recommended", rationale_ar: "الاستدلال الفقهي في الهداية يثمر بعد معرفة مباحث الأصول." },
    { id: 4, path_id: 2, stage_id: 202, prerequisite_stage_id: 201, dependency_type: "recommended", rationale_ar: "مقدمات المنطق وإيساغوجي تمهد لشرح التهذيب." },
    { id: 5, path_id: 2, stage_id: 203, prerequisite_stage_id: 202, dependency_type: "recommended", rationale_ar: "آداب المناظرة مبنية على ضبط الحدود والأقيسة المنطقية." },
    { id: 6, path_id: 4, stage_id: 402, prerequisite_stage_id: 401, dependency_type: "recommended", rationale_ar: "الانتقال من الرواية في الشمائل إلى قواعد مصطلح الحديث." }
  ];

  // 33 learning_path_items (11 course + 20 book + 2 interactive_module; strict XOR)
  const learning_path_items = [
    { id: 1, path_id: 1, stage_id: 101, item_order: 1, item_type: "course", is_mandatory: true, course_id: 3, legacy_course_id: "fiqh", book_id: null, interactive_module_key: null, study_guidance_ar: "الدراسة المنهجية لمتن وشرح اللباب (271 درساً)" },
    { id: 2, path_id: 1, stage_id: 101, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 1, interactive_module_key: null, study_guidance_ar: "ضبط متن مختصر القدوري داخل اللباب" },
    { id: 3, path_id: 1, stage_id: 101, item_order: 3, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 2, interactive_module_key: null, study_guidance_ar: "مراجعة الشرح النصي في اللباب" },
    { id: 4, path_id: 1, stage_id: 101, item_order: 4, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 16, interactive_module_key: null, study_guidance_ar: "قواعد فقهية تطبيقية مقتبسة من «شرح القواعد الفقهية» (قواعد المجلة) ومربوطة بستة مواضع من دروس «اللباب»" },
    { id: 5, path_id: 1, stage_id: 101, item_order: 5, item_type: "interactive_module", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: null, interactive_module_key: "fiqh-majlis", study_guidance_ar: "تطبيق عملي في مجلس الفقه" },
    { id: 6, path_id: 1, stage_id: 102, item_order: 1, item_type: "course", is_mandatory: true, course_id: 5, legacy_course_id: "usul", book_id: null, interactive_module_key: null, study_guidance_ar: "دراسة أصول الفقه الحنفي (112 درساً)" },
    { id: 7, path_id: 1, stage_id: 102, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 8, interactive_module_key: null, study_guidance_ar: "ضبط متن المنار للنسفي" },
    { id: 8, path_id: 1, stage_id: 102, item_order: 3, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 9, interactive_module_key: null, study_guidance_ar: "مطالعة شرح نور الأنوار" },
    { id: 9, path_id: 1, stage_id: 102, item_order: 4, item_type: "course", is_mandatory: false, course_id: 6, legacy_course_id: "qafw_al_athar", book_id: null, interactive_module_key: null, study_guidance_ar: "مادة مساندة لمباحث السنة والأخبار (48 درساً)" },
    { id: 10, path_id: 1, stage_id: 102, item_order: 5, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 15, interactive_module_key: null, study_guidance_ar: "متن قفو الأثر المساند" },
    { id: 11, path_id: 1, stage_id: 103, item_order: 1, item_type: "course", is_mandatory: true, course_id: 4, legacy_course_id: "hidayah", book_id: null, interactive_module_key: null, study_guidance_ar: "دراسة الهداية قسم العبادات (79 درساً)" },
    { id: 12, path_id: 1, stage_id: 103, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 3, interactive_module_key: null, study_guidance_ar: "مراجعة متن بداية المبتدي" },
    { id: 13, path_id: 1, stage_id: 103, item_order: 3, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 4, interactive_module_key: null, study_guidance_ar: "متابعة نص الهداية" },
    { id: 14, path_id: 1, stage_id: 103, item_order: 4, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 18, interactive_module_key: null, study_guidance_ar: "مرجع مقارن في التعليل الحنفي (reference-only)" },
    { id: 15, path_id: 2, stage_id: 201, item_order: 1, item_type: "course", is_mandatory: true, course_id: 7, legacy_course_id: "mantiq_beginners", book_id: null, interactive_module_key: null, study_guidance_ar: "مدخل المنطق للمبتدئين (8 دروس)" },
    { id: 16, path_id: 2, stage_id: 201, item_order: 2, item_type: "course", is_mandatory: false, course_id: 8, legacy_course_id: "mantiq_kyrgyz", book_id: null, interactive_module_key: null, study_guidance_ar: "شرح إيساغوجي باللغة القيرغيزية (46 درساً)" },
    { id: 17, path_id: 2, stage_id: 201, item_order: 3, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 19, interactive_module_key: null, study_guidance_ar: "متن إيساغوجي التمهيدي" },
    { id: 18, path_id: 2, stage_id: 201, item_order: 4, item_type: "interactive_module", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: null, interactive_module_key: "mantiq-lab", study_guidance_ar: "مختبر المنطق التفاعلي" },
    { id: 19, path_id: 2, stage_id: 202, item_order: 1, item_type: "course", is_mandatory: true, course_id: 9, legacy_course_id: "mantiq", book_id: null, interactive_module_key: null, study_guidance_ar: "شرح التهذيب في المنطق (48 درساً)" },
    { id: 20, path_id: 2, stage_id: 202, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 10, interactive_module_key: null, study_guidance_ar: "حفظ وضبط متن تهذيب المنطق" },
    { id: 21, path_id: 2, stage_id: 202, item_order: 3, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 11, interactive_module_key: null, study_guidance_ar: "قراءة شرح اليزدي على التهذيب" },
    { id: 22, path_id: 2, stage_id: 202, item_order: 4, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 12, interactive_module_key: null, study_guidance_ar: "الاستعانة بحاشية فرح التقريب" },
    { id: 23, path_id: 2, stage_id: 203, item_order: 1, item_type: "course", is_mandatory: true, course_id: 10, legacy_course_id: "munazara", book_id: null, interactive_module_key: null, study_guidance_ar: "فن آداب البحث والمناظرة (10 دروس)" },
    { id: 24, path_id: 2, stage_id: 203, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 13, interactive_module_key: null, study_guidance_ar: "دراسة رسالة آداب البحث والمناظرة" },
    { id: 25, path_id: 3, stage_id: 301, item_order: 1, item_type: "course", is_mandatory: true, course_id: 1, legacy_course_id: "alfiyyah", book_id: null, interactive_module_key: null, study_guidance_ar: "شرح ابن عقيل على الألفية (133 درساً)" },
    { id: 26, path_id: 3, stage_id: 301, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 5, interactive_module_key: null, study_guidance_ar: "ضبط أبيات ألفية ابن مالك" },
    { id: 27, path_id: 3, stage_id: 301, item_order: 3, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 6, interactive_module_key: null, study_guidance_ar: "متابعة شرح ابن عقيل" },
    { id: 28, path_id: 3, stage_id: 301, item_order: 4, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 7, interactive_module_key: null, study_guidance_ar: "مراجعة حاشية منحة الجليل في المجلدين الأولين" },
    { id: 29, path_id: 4, stage_id: 401, item_order: 1, item_type: "course", is_mandatory: true, course_id: 2, legacy_course_id: "seerah", book_id: null, interactive_module_key: null, study_guidance_ar: "دروس الشمائل المحمدية (90 درساً)" },
    { id: 30, path_id: 4, stage_id: 401, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 14, interactive_module_key: null, study_guidance_ar: "مطالعة كتاب الشمائل المحمدية" },
    { id: 31, path_id: 4, stage_id: 402, item_order: 1, item_type: "course", is_mandatory: true, course_id: 6, legacy_course_id: "qafw_al_athar", book_id: null, interactive_module_key: null, study_guidance_ar: "دروس مصطلح الحديث — قفو الأثر (48 درساً)" },
    { id: 32, path_id: 4, stage_id: 402, item_order: 2, item_type: "book", is_mandatory: true, course_id: null, legacy_course_id: null, book_id: 15, interactive_module_key: null, study_guidance_ar: "ضبط متن قفو الأثر في صفو علوم الأثر" },
    { id: 33, path_id: 1, stage_id: 101, item_order: 6, item_type: "book", is_mandatory: false, course_id: null, legacy_course_id: null, book_id: 17, interactive_module_key: null, study_guidance_ar: "مرجع تكميلي للمقارنة والترجيح الفقهي على مختصر القدوري (reference-only)" }
  ];

  const CANONICAL_TABLES = Object.freeze({
    categories,
    authors,
    author_date_variants,
    books,
    book_authors,
    book_categories,
    book_relations,
    book_editions,
    book_edition_contributors,
    teachers,
    course_teachers,
    course_book_links,
    learning_paths,
    learning_path_stages,
    learning_path_stage_dependencies,
    learning_path_items
  });

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ==========================================================================
  // READ-ONLY SELECTORS
  // ==========================================================================

  function getCatalogSnapshot() {
    return deepClone(CANONICAL_TABLES);
  }

  function getBookPassport(bookId) {
    const id = Number(bookId);
    const book = books.find(b => b.id === id);
    if (!book) return null;
    const edition = book_editions.find(e => e.book_id === id) || null;
    const contributors = edition
      ? book_edition_contributors.filter(c => c.edition_id === edition.id)
      : [];
    const authorLinks = book_authors
      .filter(ba => ba.book_id === id)
      .sort((a, b) => a.display_order - b.display_order)
      .map(ba => {
        const author = authors.find(a => a.id === ba.author_id) || null;
        const dates = author ? author_date_variants.filter(d => d.author_id === author.id) : [];
        return { link: deepClone(ba), author: deepClone(author), dateVariants: deepClone(dates) };
      });
    const cats = book_categories
      .filter(bc => bc.book_id === id)
      .map(bc => ({ link: deepClone(bc), category: deepClone(categories.find(c => c.id === bc.category_id) || null) }));
    const outgoingRelations = book_relations
      .filter(r => r.source_book_id === id)
      .map(r => ({ relation: deepClone(r), targetBook: deepClone(books.find(b => b.id === r.target_book_id) || null) }));
    const incomingRelations = book_relations
      .filter(r => r.target_book_id === id)
      .map(r => ({ relation: deepClone(r), sourceBook: deepClone(books.find(b => b.id === r.source_book_id) || null) }));
    const courseLinks = course_book_links
      .filter(cl => cl.book_id === id)
      .map(cl => {
        const ct = course_teachers.find(x => x.course_id === cl.course_id);
        const teacher = ct ? teachers.find(t => t.id === ct.teacher_id) : null;
        return { link: deepClone(cl), teacher: deepClone(teacher) };
      });
    return {
      book: deepClone(book),
      edition: deepClone(edition),
      contributors: deepClone(contributors),
      authors: authorLinks,
      categories: cats,
      outgoingRelations,
      incomingRelations,
      courseLinks
    };
  }

  function getLocalCorpusPageText(bookId, pageKey) {
    const book = books.find(b => b.id === Number(bookId));
    if (!book || !book.digital_corpus || !book.digital_corpus.has_local_corpus) return null;
    const varName = book.digital_corpus.global_var_name;
    const g = typeof window !== "undefined" ? window : globalThis;

    if (varName === "LUBAB_BOOK_PAGES" && typeof LUBAB_BOOK_PAGES !== "undefined") {
      const k = String(pageKey || "4");
      return { pageKey: k, body: LUBAB_BOOK_PAGES[k] || "", footnotes: "" };
    }
    if (varName === "HIDAYAH_BOOK_PAGES" && typeof HIDAYAH_BOOK_PAGES !== "undefined") {
      const k = String(pageKey || "10");
      return { pageKey: k, body: HIDAYAH_BOOK_PAGES[k] || "", footnotes: "" };
    }
    if (varName === "MANTIQ_BOOK_PAGES" && typeof MANTIQ_BOOK_PAGES !== "undefined") {
      const k = String(pageKey || "13");
      return { pageKey: k, body: MANTIQ_BOOK_PAGES[k] || "", footnotes: "" };
    }
    if (varName === "MUHYI_AL_DIN_BOOK_PAGES" && typeof MUHYI_AL_DIN_BOOK_PAGES !== "undefined") {
      const k = String(pageKey || "3");
      return { pageKey: k, body: MUHYI_AL_DIN_BOOK_PAGES[k] || "", footnotes: "" };
    }
    if (varName === "ALFIYYAH_CORPUS" && g.ALFIYYAH_CORPUS && Array.isArray(g.ALFIYYAH_CORPUS.pages)) {
      const num = Number(pageKey || 10);
      const pg = g.ALFIYYAH_CORPUS.pages.find(p => Number(p.pdf_page) === num);
      return pg ? { pageKey: num, body: pg.body || "", footnotes: pg.footnotes || "" } : null;
    }
    if (varName === "LUBAB_QAWAID_MATCHED" && typeof LUBAB_QAWAID_MATCHED !== "undefined") {
      const idx = Math.max(0, Number(pageKey || 1) - 1);
      const card = LUBAB_QAWAID_MATCHED[idx];
      return card ? { pageKey: idx + 1, body: `${card.label || ""}\n${card.ruleText || ""}`, footnotes: "" } : null;
    }
    return null;
  }

  // ==========================================================================
  // STRICT VALIDATOR (Positive + Negative Suite Support)
  // ==========================================================================

  function validateVerificationObject(v, ctx, errors) {
    if (!v || typeof v !== "object") {
      errors.push({ code: "INVALID_VERIFICATION_OBJECT", context: ctx });
      return;
    }
    if (!SOURCE_TYPE_ENUM.includes(v.source_type)) {
      errors.push({ code: "INVALID_SOURCE_TYPE", context: ctx, source_type: v.source_type });
      return;
    }
    if (!((v.verified === true && v.verification_status === "verified") || (v.verified === false && v.verification_status === "needs_review"))) {
      errors.push({ code: "VERIFICATION_BIJECTION_MISMATCH", context: ctx, v });
      return;
    }
    if (v.verified === true) {
      if (!GROUP_I_SOURCE_TYPES.has(v.source_type)) {
        errors.push({ code: "SECONDARY_SOURCE_MARKED_VERIFIED", context: ctx, source_type: v.source_type });
      }
      if (typeof v.source_reference !== "string" || !v.source_reference.trim()) {
        errors.push({ code: "MISSING_SOURCE_REFERENCE_FOR_VERIFIED", context: ctx });
      }
    }
  }

  function validateAcademicCatalog(tables, options = {}) {
    const errors = [];
    const requiredTableNames = Object.keys(CANONICAL_TABLES);
    for (const tName of requiredTableNames) {
      if (!tables || !Array.isArray(tables[tName])) {
        errors.push({ code: "MISSING_TABLE", table: tName });
      }
    }
    if (errors.length > 0) return { valid: false, errors };

    // Authors ID 15 reserved/omitted invariant
    if (tables.authors.some(a => a.id === 15)) {
      errors.push({ code: "RESERVED_AUTHOR_ID_15_PRESENT" });
    }

    // Primary keys & UNIQUE constraints
    function checkUnique(arr, keyFn, code) {
      const seen = new Set();
      for (const row of arr) {
        const k = keyFn(row);
        if (seen.has(k)) errors.push({ code, key: k });
        seen.add(k);
      }
    }

    checkUnique(tables.categories, r => r.id, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.categories, r => r.slug, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.authors, r => r.id, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.authors, r => r.slug, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.author_date_variants, r => `${r.author_id}|${r.event_type}|${r.year_hijri}|${r.source_reference}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.books, r => r.id, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.books, r => r.slug, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.book_authors, r => `${r.book_id}|${r.author_id}|${r.role}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.book_categories, r => `${r.book_id}|${r.category_id}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.book_relations, r => `${r.source_book_id}|${r.target_book_id}|${r.relation_type}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.book_editions, r => r.book_id, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.book_edition_contributors, r => `${r.edition_id}|${r.contributor_name_ar}|${r.contributor_role}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.teachers, r => r.slug, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.course_teachers, r => `${r.course_id}|${r.teacher_id}|${r.role}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.course_book_links, r => `${r.course_id}|${r.book_id}|${r.role_in_course}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.learning_paths, r => r.slug, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.learning_path_stages, r => `${r.path_id}|${r.stage_order}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.learning_path_stage_dependencies, r => `${r.stage_id}|${r.prerequisite_stage_id}`, "UNIQUE_CONSTRAINT_VIOLATION");
    checkUnique(tables.learning_path_items, r => `${r.stage_id}|${r.item_order}`, "UNIQUE_CONSTRAINT_VIOLATION");

    const catIds = new Set(tables.categories.map(c => c.id));
    const authorIds = new Set(tables.authors.map(a => a.id));
    const bookIds = new Set(tables.books.map(b => b.id));
    const editionIds = new Set(tables.book_editions.map(e => e.id));
    const teacherIds = new Set(tables.teachers.map(t => t.id));
    const pathIds = new Set(tables.learning_paths.map(p => p.id));
    const stageMap = new Map(tables.learning_path_stages.map(s => [s.id, s]));
    const cp1CourseMap = new Map(EXPECTED_CP1_COURSES.map(c => [c.course_id, c.legacy_course_id]));

    // Books: digital_corpus 12-field rule + verification
    for (const b of tables.books) {
      validateVerificationObject(b.verification, `books[${b.id}]`, errors);
      const dc = b.digital_corpus;
      if (!dc || typeof dc !== "object") {
        errors.push({ code: "DIGITAL_CORPUS_MISSING", book_id: b.id });
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(dc, "local_pdf_path")) {
        errors.push({ code: "DIGITAL_CORPUS_LOCAL_PDF_FORBIDDEN", book_id: b.id });
      }
      const dcKeys = Object.keys(dc);
      if (dcKeys.length !== DIGITAL_CORPUS_KEYS.length || !DIGITAL_CORPUS_KEYS.every(k => dcKeys.includes(k))) {
        errors.push({ code: "DIGITAL_CORPUS_FIELD_COUNT_MISMATCH", book_id: b.id, keys: dcKeys });
      }
      if (b.id === 7 && dc.counted_layer !== "footnotes") {
        errors.push({ code: "BOOK7_COUNTED_LAYER_INVALID", counted_layer: dc.counted_layer });
      }
    }

    // Authors & author_date_variants
    for (const a of tables.authors) {
      validateVerificationObject(a.verification, `authors[${a.id}]`, errors);
    }
    for (const d of tables.author_date_variants) {
      if (!authorIds.has(d.author_id)) errors.push({ code: "DANGLING_FOREIGN_KEY", table: "author_date_variants", field: "author_id", value: d.author_id });
      validateVerificationObject(d.verification, `author_date_variants[${d.id}]`, errors);
      if (d.verification && d.verification.verified === true) {
        errors.push({ code: "VERIFIED_DATE_WITHOUT_PRIMARY_MANUSCRIPT_COLOPHON", id: d.id });
      }
      if (d.source_type !== d.verification?.source_type || d.source_reference !== d.verification?.source_reference) {
        errors.push({ code: "DATE_SOURCE_SYNC_MISMATCH", id: d.id });
      }
      if (!["rtl_reversed", "standard"].includes(d.raw_digit_order)) {
        errors.push({ code: "INVALID_RAW_DIGIT_ORDER", table: "author_date_variants", id: d.id });
      }
    }

    // Book authors & categories
    for (const ba of tables.book_authors) {
      if (!bookIds.has(ba.book_id) || !authorIds.has(ba.author_id)) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "book_authors", id: ba.id });
      }
      validateVerificationObject(ba.verification, `book_authors[${ba.id}]`, errors);
    }
    for (const bc of tables.book_categories) {
      if (!bookIds.has(bc.book_id) || !catIds.has(bc.category_id)) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "book_categories", id: bc.id });
      }
    }
    for (const bid of bookIds) {
      if (!tables.book_categories.some(bc => bc.book_id === bid && bc.relation_type === "primary_discipline")) {
        errors.push({ code: "BOOK_WITHOUT_PRIMARY_CATEGORY", book_id: bid });
      }
    }

    // Book relations & DAG
    for (const br of tables.book_relations) {
      if (!bookIds.has(br.source_book_id) || !bookIds.has(br.target_book_id)) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "book_relations", id: br.id });
      }
      if (br.source_book_id === br.target_book_id) {
        errors.push({ code: "SELF_REFERENTIAL_BOOK_RELATION", id: br.id });
      }
      if (!RELATION_TYPE_ENUM.includes(br.relation_type)) {
        errors.push({ code: "INVALID_BOOK_RELATION_TYPE", id: br.id, relation_type: br.relation_type });
      }
      validateVerificationObject(br.verification, `book_relations[${br.id}]`, errors);
    }

    // Book editions & contributors
    for (const ed of tables.book_editions) {
      if (!bookIds.has(ed.book_id)) errors.push({ code: "DANGLING_FOREIGN_KEY", table: "book_editions", id: ed.id });
      validateVerificationObject(ed.verification, `book_editions[${ed.id}]`, errors);
      if (ed.edition_scope === "composite_volume_member" && !ed.composite_volume_key) {
        errors.push({ code: "MISSING_COMPOSITE_VOLUME_KEY", id: ed.id });
      }
    }
    for (const c of tables.book_edition_contributors) {
      if (!editionIds.has(c.edition_id) || (c.related_author_id !== null && !authorIds.has(c.related_author_id))) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "book_edition_contributors", id: c.id });
      }
      validateVerificationObject(c.verification, `book_edition_contributors[${c.id}]`, errors);
    }

    // Teachers & Course links (CP1 mapping check)
    for (const t of tables.teachers) {
      validateVerificationObject(t.verification, `teachers[${t.id}]`, errors);
    }
    for (const ct of tables.course_teachers) {
      if (!teacherIds.has(ct.teacher_id)) errors.push({ code: "DANGLING_FOREIGN_KEY", table: "course_teachers", id: ct.id });
      if (cp1CourseMap.get(ct.course_id) !== ct.legacy_course_id) {
        errors.push({ code: "COURSE_ID_MAPPING_MISMATCH", table: "course_teachers", id: ct.id });
      }
    }
    for (const cl of tables.course_book_links) {
      if (!bookIds.has(cl.book_id)) errors.push({ code: "DANGLING_FOREIGN_KEY", table: "course_book_links", id: cl.id });
      if (cp1CourseMap.get(cl.course_id) !== cl.legacy_course_id) {
        errors.push({ code: "COURSE_ID_MAPPING_MISMATCH", table: "course_book_links", id: cl.id });
      }
    }

    // Learning paths, stages, dependencies (3-color DFS DAG), items (XOR invariant)
    for (const lp of tables.learning_paths) {
      if (lp.approval_status !== "proposed") {
        errors.push({ code: "INVALID_PATH_APPROVAL_STATUS", id: lp.id, status: lp.approval_status });
      }
    }
    for (const st of tables.learning_path_stages) {
      if (!pathIds.has(st.path_id)) errors.push({ code: "DANGLING_FOREIGN_KEY", table: "learning_path_stages", id: st.id });
    }
    const adj = new Map();
    for (const dep of tables.learning_path_stage_dependencies) {
      const st = stageMap.get(dep.stage_id);
      const pre = stageMap.get(dep.prerequisite_stage_id);
      if (!st || !pre || !pathIds.has(dep.path_id)) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "learning_path_stage_dependencies", id: dep.id });
        continue;
      }
      if (dep.stage_id === dep.prerequisite_stage_id) {
        errors.push({ code: "SELF_REFERENTIAL_STAGE_DEPENDENCY", id: dep.id });
      }
      if (st.path_id !== dep.path_id || pre.path_id !== dep.path_id) {
        errors.push({ code: "CROSS_PATH_STAGE_DEPENDENCY", id: dep.id });
      }
      if (dep.dependency_type !== "recommended") {
        errors.push({ code: "INVALID_DEPENDENCY_TYPE", id: dep.id, dependency_type: dep.dependency_type });
      }
      if (!adj.has(dep.prerequisite_stage_id)) adj.set(dep.prerequisite_stage_id, []);
      adj.get(dep.prerequisite_stage_id).push(dep.stage_id);
    }

    // 3-color DFS (0=WHITE, 1=GRAY, 2=BLACK)
    const color = new Map();
    function dfs(nodeId) {
      color.set(nodeId, 1);
      for (const nxt of (adj.get(nodeId) || [])) {
        const c = color.get(nxt) || 0;
        if (c === 1) {
          errors.push({ code: "STAGE_DEPENDENCY_CYCLE_DETECTED", from: nodeId, to: nxt });
        } else if (c === 0) {
          dfs(nxt);
        }
      }
      color.set(nodeId, 2);
    }
    for (const s of tables.learning_path_stages) {
      if ((color.get(s.id) || 0) === 0) dfs(s.id);
    }

    for (const it of tables.learning_path_items) {
      const st = stageMap.get(it.stage_id);
      if (!st || !pathIds.has(it.path_id)) {
        errors.push({ code: "DANGLING_FOREIGN_KEY", table: "learning_path_items", id: it.id });
        continue;
      }
      if (st.path_id !== it.path_id) {
        errors.push({ code: "ITEM_STAGE_PATH_MISMATCH", id: it.id });
      }
      if (it.item_type === "course") {
        if (typeof it.course_id !== "number" || typeof it.legacy_course_id !== "string" || !it.legacy_course_id || it.book_id !== null || it.interactive_module_key !== null) {
          errors.push({ code: "LEARNING_PATH_ITEM_XOR_VIOLATION", item_type: "course", id: it.id });
        } else if (cp1CourseMap.get(it.course_id) !== it.legacy_course_id) {
          errors.push({ code: "COURSE_ID_MAPPING_MISMATCH", table: "learning_path_items", id: it.id });
        }
      } else if (it.item_type === "book") {
        if (typeof it.book_id !== "number" || !bookIds.has(it.book_id) || it.course_id !== null || it.legacy_course_id !== null || it.interactive_module_key !== null) {
          errors.push({ code: "LEARNING_PATH_ITEM_XOR_VIOLATION", item_type: "book", id: it.id });
        }
      } else if (it.item_type === "interactive_module") {
        if (typeof it.interactive_module_key !== "string" || !it.interactive_module_key.trim() || it.course_id !== null || it.legacy_course_id !== null || it.book_id !== null) {
          errors.push({ code: "LEARNING_PATH_ITEM_XOR_VIOLATION", item_type: "interactive_module", id: it.id });
        }
      } else {
        errors.push({ code: "INVALID_ITEM_TYPE", id: it.id, item_type: it.item_type });
      }
    }

    if (options.checkDomInteractiveKeys && typeof document !== "undefined") {
      for (const it of tables.learning_path_items) {
        if (it.item_type === "interactive_module" && it.interactive_module_key) {
          const btn = document.querySelector(`[data-utab="${it.interactive_module_key}"]`);
          const panel = document.getElementById(`utab-${it.interactive_module_key}`);
          if (!btn && !panel) {
            errors.push({ code: "MISSING_INTERACTIVE_MODULE_IN_DOM", key: it.interactive_module_key });
          }
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // ==========================================================================
  // CP2 AUDIT SUITE (Tests 6.1 – 6.5)
  // ==========================================================================

  function runCp2AuditSuite() {
    const tables = getCatalogSnapshot();

    // 6.1 Schema & exact table counts
    const counts = {};
    Object.keys(tables).forEach(k => { counts[k] = tables[k].length; });
    const authorIdSetOk = tables.authors.length === 17 && !tables.authors.some(a => a.id === 15);
    const schemaValidation = validateAcademicCatalog(tables);
    const test61Ok =
      schemaValidation.valid &&
      authorIdSetOk &&
      counts.categories === 6 &&
      counts.authors === 17 &&
      counts.author_date_variants === 16 &&
      counts.books === 19 &&
      counts.book_authors === 19 &&
      counts.book_categories === 24 &&
      counts.book_relations === 9 &&
      counts.book_editions === 19 &&
      counts.book_edition_contributors === 4 &&
      counts.teachers === 6 &&
      counts.course_teachers === 8 &&
      counts.course_book_links === 15 &&
      counts.learning_paths === 4 &&
      counts.learning_path_stages === 9 &&
      counts.learning_path_stage_dependencies === 6 &&
      counts.learning_path_items === 33;

    // 6.2 Verification counters across all 8 verification-bearing tables (109 = 30 / 79)
    const verifTables = [
      "books", "book_authors", "authors", "author_date_variants",
      "book_editions", "book_edition_contributors", "book_relations", "teachers"
    ];
    const verifSummary = {};
    let sumTotal = 0, sumVerified = 0, sumNeedsReview = 0;
    for (const vt of verifTables) {
      const arr = tables[vt];
      const vCnt = arr.filter(r => r.verification && r.verification.verified === true).length;
      const nrCnt = arr.filter(r => r.verification && r.verification.verified === false).length;
      verifSummary[vt] = { total: arr.length, verified: vCnt, needs_review: nrCnt };
      sumTotal += arr.length;
      sumVerified += vCnt;
      sumNeedsReview += nrCnt;
    }
    const uniqueVerifiedBookAuthors = new Set(tables.book_authors.filter(r => r.verification.verified).map(r => r.book_id)).size;
    const test62Ok =
      sumTotal === 109 &&
      sumVerified === 30 &&
      sumNeedsReview === 79 &&
      verifSummary.books.verified === 8 &&
      verifSummary.book_authors.verified === 6 &&
      uniqueVerifiedBookAuthors === 5 &&
      verifSummary.authors.verified === 6 &&
      verifSummary.author_date_variants.verified === 0 &&
      verifSummary.book_editions.verified === 2 &&
      verifSummary.book_edition_contributors.verified === 3 &&
      verifSummary.book_relations.verified === 5 &&
      verifSummary.teachers.verified === 0;

    // 6.3 Runtime digital corpus measurements (where globals are loaded)
    const runtimeChecks = [];
    const g = typeof window !== "undefined" ? window : globalThis;
    if (typeof LUBAB_BOOK_PAGES !== "undefined") {
      const keys = Object.keys(LUBAB_BOOK_PAGES);
      runtimeChecks.push({ varName: "LUBAB_BOOK_PAGES", expected: 203, actual: keys.length, ok: keys.length === 203 && Boolean(LUBAB_BOOK_PAGES["4"]) });
    }
    if (typeof HIDAYAH_BOOK_PAGES !== "undefined") {
      const keys = Object.keys(HIDAYAH_BOOK_PAGES);
      const nonEmpty = keys.filter(k => String(HIDAYAH_BOOK_PAGES[k] || "").trim().length > 0).length;
      runtimeChecks.push({ varName: "HIDAYAH_BOOK_PAGES", expected: 240, actual: keys.length, nonEmpty, ok: keys.length === 240 && nonEmpty === 231 });
    }
    if (g.ALFIYYAH_CORPUS && Array.isArray(g.ALFIYYAH_CORPUS.pages)) {
      const pCount = g.ALFIYYAH_CORPUS.pages.length;
      const fnCount = g.ALFIYYAH_CORPUS.pages.filter(p => String(p.footnotes || "").trim().length > 0).length;
      runtimeChecks.push({ varName: "ALFIYYAH_CORPUS", expected: 416, actual: pCount, footnotesNonEmpty: fnCount, ok: pCount === 416 && fnCount === 300 });
    }
    if (typeof MANTIQ_BOOK_PAGES !== "undefined") {
      const keys = Object.keys(MANTIQ_BOOK_PAGES);
      runtimeChecks.push({ varName: "MANTIQ_BOOK_PAGES", expected: 185, actual: keys.length, ok: keys.length === 185 && Boolean(MANTIQ_BOOK_PAGES["23"]) && Boolean(MANTIQ_BOOK_PAGES["184"]) });
    }
    if (typeof MUHYI_AL_DIN_BOOK_PAGES !== "undefined") {
      const keys = Object.keys(MUHYI_AL_DIN_BOOK_PAGES);
      const nonEmpty = keys.filter(k => String(MUHYI_AL_DIN_BOOK_PAGES[k] || "").trim().length > 0).length;
      runtimeChecks.push({ varName: "MUHYI_AL_DIN_BOOK_PAGES", expected: 107, actual: keys.length, nonEmpty, ok: keys.length === 107 && nonEmpty === 106 });
    }
    if (typeof LUBAB_QAWAID_MATCHED !== "undefined" && typeof LUBAB_QAWAID_UNMATCHED !== "undefined") {
      const totalQ = LUBAB_QAWAID_MATCHED.length + LUBAB_QAWAID_UNMATCHED.length;
      runtimeChecks.push({ varName: "LUBAB_QAWAID_MATCHED+UNMATCHED", expected: 99, actual: totalQ, matched: LUBAB_QAWAID_MATCHED.length, ok: LUBAB_QAWAID_MATCHED.length === 6 && totalQ === 99 });
    }
    const test63Ok = runtimeChecks.every(c => c.ok);

    // 6.4 CP1 10-course parity + interactive_module_key check
    const totalLessonsSum = EXPECTED_CP1_COURSES.reduce((acc, c) => acc + c.total_lessons, 0);
    const interactiveKeys = tables.learning_path_items.filter(i => i.item_type === "interactive_module").map(i => i.interactive_module_key);
    const test64Ok = totalLessonsSum === 845 && interactiveKeys.length === 2;

    // 6.5 15 Isolated Negative Tests on deep clones (zero live state mutation)
    const preCanonicalJson = JSON.stringify(CANONICAL_TABLES);
    const negativeCases = [
      { id: "6.5.1", expectedCode: "SECONDARY_SOURCE_MARKED_VERIFIED", mutate: c => { c.books[0].verification.verified = true; c.books[0].verification.verification_status = "verified"; } },
      { id: "6.5.2", expectedCode: "SECONDARY_SOURCE_MARKED_VERIFIED", mutate: c => { c.book_editions[5].verification.verified = true; c.book_editions[5].verification.verification_status = "verified"; } },
      { id: "6.5.3", expectedCode: "SECONDARY_SOURCE_MARKED_VERIFIED", mutate: c => { c.teachers[0].verification.verified = true; c.teachers[0].verification.verification_status = "verified"; } },
      { id: "6.5.4", expectedCode: "VERIFIED_DATE_WITHOUT_PRIMARY_MANUSCRIPT_COLOPHON", mutate: c => { c.author_date_variants[6].verification.verified = true; c.author_date_variants[6].verification.verification_status = "verified"; c.author_date_variants[6].verification.source_type = "own_printed_title_page_in_corpus"; c.author_date_variants[6].source_type = "own_printed_title_page_in_corpus"; } },
      { id: "6.5.5", expectedCode: "LEARNING_PATH_ITEM_XOR_VIOLATION", mutate: c => { c.learning_path_items[0].legacy_course_id = null; } },
      { id: "6.5.6", expectedCode: "LEARNING_PATH_ITEM_XOR_VIOLATION", mutate: c => { c.learning_path_items[0].book_id = 2; } },
      { id: "6.5.7", expectedCode: "LEARNING_PATH_ITEM_XOR_VIOLATION", mutate: c => { c.learning_path_items[1].course_id = 3; } },
      { id: "6.5.8", expectedCode: "LEARNING_PATH_ITEM_XOR_VIOLATION", mutate: c => { c.learning_path_items[4].book_id = 1; } },
      { id: "6.5.9", expectedCode: "STAGE_DEPENDENCY_CYCLE_DETECTED", mutate: c => { c.learning_path_stage_dependencies.push({ id: 99, path_id: 1, stage_id: 101, prerequisite_stage_id: 103, dependency_type: "recommended", rationale_ar: "cycle" }); } },
      { id: "6.5.10", expectedCode: "CROSS_PATH_STAGE_DEPENDENCY", mutate: c => { c.learning_path_stage_dependencies.push({ id: 99, path_id: 1, stage_id: 301, prerequisite_stage_id: 101, dependency_type: "recommended", rationale_ar: "cross" }); } },
      { id: 11, idLabel: "6.5.11", expectedCode: "UNIQUE_CONSTRAINT_VIOLATION", mutate: c => { c.book_categories.push({ id: 99, book_id: 1, category_id: 1, relation_type: "secondary_discipline", notes_ar: null }); } },
      { id: "6.5.12", expectedCode: "DANGLING_FOREIGN_KEY", mutate: c => { c.book_authors.push({ id: 99, book_id: 1, author_id: 9999, role: "matn_author", display_order: 2, role_description_ar: "x", verification: mkVerif(false, "unverified_pending_source", "x") }); } },
      { id: "6.5.13", expectedCode: "COURSE_ID_MAPPING_MISMATCH", mutate: c => { c.course_book_links[0].legacy_course_id = "fiqh"; } },
      { id: "6.5.14", expectedCode: "DIGITAL_CORPUS_LOCAL_PDF_FORBIDDEN", mutate: c => { c.books[5].digital_corpus.local_pdf_path = "assets/ibn_aqil_shamela.pdf"; } },
      { id: "6.5.15", expectedCode: "INVALID_BOOK_RELATION_TYPE", mutate: c => { c.book_relations[0].relation_type = "invalid_rel"; } }
    ];

    const negativeResults = negativeCases.map(tc => {
      const clone = deepClone(CANONICAL_TABLES);
      tc.mutate(clone);
      const res = validateAcademicCatalog(clone);
      const matched = !res.valid && res.errors.some(e => e.code === tc.expectedCode);
      return {
        id: tc.idLabel || tc.id,
        expectedCode: tc.expectedCode,
        rejected: !res.valid,
        matchedExpectedCode: matched,
        returnedCodes: res.errors.map(e => e.code)
      };
    });
    const postCanonicalJson = JSON.stringify(CANONICAL_TABLES);
    const canonicalImmutable = preCanonicalJson === postCanonicalJson;
    const test65Ok = negativeResults.every(r => r.matchedExpectedCode) && canonicalImmutable;

    return {
      ok: test61Ok && test62Ok && test63Ok && test64Ok && test65Ok,
      meta: REPO_META,
      test61_schemaAndCounts: { ok: test61Ok, counts, authorId15Omitted: authorIdSetOk, errors: schemaValidation.errors },
      test62_verificationMatrix: { ok: test62Ok, sumTotal, sumVerified, sumNeedsReview, uniqueVerifiedBookAuthors, byTable: verifSummary },
      test63_digitalCorporaRuntime: { ok: test63Ok, runtimeChecks },
      test64_cp1CoursesAndInteractiveModules: { ok: test64Ok, coursesCount: EXPECTED_CP1_COURSES.length, totalLessonsSum, interactiveKeys },
      test65_isolatedNegativeTests: { ok: test65Ok, total: negativeResults.length, canonicalImmutable, results: negativeResults }
    };
  }

  function disableAcademicModules() {
    if (typeof window !== "undefined" && window.IlmAcademicLibraryUI && typeof window.IlmAcademicLibraryUI.disable === "function") {
      window.IlmAcademicLibraryUI.disable();
    }
    return { disabled: true };
  }

  function enableAcademicModules() {
    if (typeof window !== "undefined" && window.IlmAcademicLibraryUI && typeof window.IlmAcademicLibraryUI.enable === "function") {
      window.IlmAcademicLibraryUI.enable();
    }
    return { enabled: true };
  }

  window.IlmAcademicRepo = {
    getMeta: () => REPO_META,
    SOURCE_TYPE_ENUM,
    RELATION_TYPE_ENUM,
    DIGITAL_CORPUS_KEYS,
    EXPECTED_CP1_COURSES,
    getCatalogSnapshot,
    getBookPassport,
    getLocalCorpusPageText,
    validateAcademicCatalog,
    runCp2AuditSuite,
    disableAcademicModules,
    enableAcademicModules
  };
})();
