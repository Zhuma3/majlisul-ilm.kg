// ==========================================================================
// ILM ACADEMY — PARITY VERIFIER (IlmParityVerifier) • CHECKPOINT 1 (B+ V1.2)
// Audits 100% parity between Legacy Storage (localStorage + IndexedDB) and
// the one-way mirrored V1.2 database (localStorage["ilm_academy_db_v1"])
// across all 10 mandatory categories, plus extended CP1 verification:
// 1. index.html script & load order audit
// 2. Live existing application functional verification
// 3. saveState interception & fault-isolation audit
// 4. Isolated synthetic non-empty user data audit (custom course, completed
//    lessons, 4 statuses, lesson notes, timestamp notes, binary PDF in IDB)
// 5. MIRROR_ONLY & legacy immutability cryptographic proof
// ==========================================================================

(function () {
  "use strict";

  const LEGACY_STATE_KEY = "islamic_academy_state_v2";
  const LEGACY_HIFZ_KEY = "islamic_academy_hifz_mastery_v1";
  const PROD_IDB_NAME = "AlfiyyahLessonPdfDB";
  const SYNTHETIC_IDB_NAME = "IlmSyntheticTestPdfDB_v1";
  const PROD_IDB_VERSION = 1;
  const PROD_IDB_STORE = "pdfs";

  async function sha256Hex(str) {
    const bytes = new TextEncoder().encode(str);
    const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
    const arr = new Uint8Array(hashBuf);
    let hex = "";
    for (let i = 0; i < arr.length; i++) {
      hex += arr[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  async function readProdIdbSummaryAndHash() {
    if (typeof indexedDB === "undefined") {
      return { count: 0, records: [], sha256: await sha256Hex("[]") };
    }
    if (typeof indexedDB.databases === "function") {
      try {
        const dbs = await indexedDB.databases();
        if (!dbs.some(d => d && d.name === PROD_IDB_NAME)) {
          return { count: 0, records: [], sha256: await sha256Hex("[]") };
        }
      } catch (e) {}
    }

    return new Promise((resolve) => {
      let createdOnFly = false;
      const req = indexedDB.open(PROD_IDB_NAME, PROD_IDB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
          createdOnFly = true;
          db.createObjectStore(PROD_IDB_STORE, { keyPath: "lessonKey" });
        }
      };
      req.onsuccess = async (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
          db.close();
          resolve({ count: 0, records: [], sha256: await sha256Hex("[]") });
          return;
        }
        try {
          const tx = db.transaction(PROD_IDB_STORE, "readonly");
          const getAllReq = tx.objectStore(PROD_IDB_STORE).getAll();
          getAllReq.onsuccess = async () => {
            const rows = Array.isArray(getAllReq.result) ? getAllReq.result : [];
            const records = rows
              .map(r => ({
                lessonKey: r.lessonKey,
                courseId: r.courseId,
                lessonNum: Number(r.lessonNum) || 1,
                fileName: r.fileName || "",
                fileSize: r.fileSize || (r.data ? r.data.byteLength : 0),
                mimeType: r.mimeType || "application/pdf",
                updatedAt: r.updatedAt || 0
              }))
              .sort((a, b) => String(a.lessonKey).localeCompare(String(b.lessonKey)));
            db.close();
            if (createdOnFly && records.length === 0) {
              try { indexedDB.deleteDatabase(PROD_IDB_NAME); } catch (err) {}
            }
            const hash = await sha256Hex(JSON.stringify(records));
            resolve({ count: records.length, records, sha256: hash });
          };
          getAllReq.onerror = async () => {
            db.close();
            resolve({ count: 0, records: [], sha256: await sha256Hex("[]") });
          };
        } catch (err) {
          db.close();
          resolve({ count: 0, records: [], sha256: await sha256Hex("[]") });
        }
      };
      req.onerror = async () => resolve({ count: 0, records: [], sha256: await sha256Hex("[]") });
    });
  }

  // Reusable 10-category comparison engine (used for both Production Storage and Isolated Synthetic Storage)
  async function evaluate10CategoriesParity(params) {
    const {
      legacyState,
      hifzMastery,
      videoDataMap,
      subtitlesMap,
      idbRecords,
      db,
      targetDbForPauseTest
    } = params;

    const categories = [];
    const errors = [];
    let totalMatches = 0;
    let totalMismatches = 0;

    function recordCategory(id, title, legacyCount, mirroredCount, matches, mismatches, details) {
      const passed = mismatches === 0 && legacyCount === mirroredCount;
      totalMatches += matches;
      totalMismatches += mismatches;
      if (!passed) {
        errors.push(`Категория ${id} (${title}): обнаружено расхождений: ${mismatches}`);
      }
      categories.push({
        id,
        title,
        status: passed ? "PASS" : "FAIL",
        legacyCount,
        mirroredCount,
        matches,
        mismatches,
        details
      });
    }

    // CATEGORY 1: Built-in Courses
    {
      const legacyBuiltinIds = Object.keys(videoDataMap);
      const mirroredBuiltins = db.tables.courses.filter(c => !c.is_custom);
      const courseMappings = db.tables.id_mappings.filter(m => m.entity_type === "course");
      let matches = 0;
      let mismatches = 0;

      for (const cid of legacyBuiltinIds) {
        const legCourse = videoDataMap[cid];
        const mirCourse = mirroredBuiltins.find(c => c.legacy_id === cid);
        const mapRow = courseMappings.find(m => m.legacy_id === cid);
        const expectedLessons = Array.isArray(legCourse.videos) ? legCourse.videos.length : 0;

        if (
          mirCourse &&
          mapRow &&
          mapRow.numeric_id === mirCourse.id &&
          mirCourse.total_lessons === expectedLessons &&
          mirCourse.playlist_id === (legCourse.playlistId || "")
        ) {
          matches++;
        } else {
          mismatches++;
        }
      }

      recordCategory(
        "1_builtin_courses",
        "Встроенные курсы (Built-in Courses & id_mappings)",
        legacyBuiltinIds.length,
        mirroredBuiltins.length,
        matches,
        mismatches,
        { courseIds: legacyBuiltinIds }
      );
    }

    // CATEGORY 2: Built-in Video Lessons (845 lessons)
    {
      let legacyLessonsTotal = 0;
      const mirroredBuiltinLessons = db.tables.lessons.filter(l => !l.is_custom);
      const byLegacyKey = {};
      mirroredBuiltinLessons.forEach(l => {
        byLegacyKey[l.legacy_id] = l;
      });

      let matches = 0;
      let mismatches = 0;
      const perCourseLessonCounts = {};

      for (const cid of Object.keys(videoDataMap)) {
        const vids = Array.isArray(videoDataMap[cid].videos) ? videoDataMap[cid].videos : [];
        perCourseLessonCounts[cid] = vids.length;
        for (let i = 0; i < vids.length; i++) {
          legacyLessonsTotal++;
          const v = vids[i];
          const orderNum = Number(v.lesson) || (i + 1);
          const legKey = `${cid}:${orderNum}`;
          const mirLesson = byLegacyKey[legKey];

          if (
            mirLesson &&
            mirLesson.legacy_course_id === cid &&
            mirLesson.order_number === orderNum &&
            mirLesson.video_id === (v.videoId || "") &&
            mirLesson.duration_string === (v.duration || "")
          ) {
            matches++;
          } else {
            mismatches++;
          }
        }
      }

      recordCategory(
        "2_builtin_lessons",
        "Уроки встроенных курсов (845 уроков: videoId, order, duration)",
        legacyLessonsTotal,
        mirroredBuiltinLessons.length,
        matches,
        mismatches,
        { perCourseLessonCounts }
      );
    }

    // CATEGORY 3: Custom User Courses & Lessons
    {
      const customCoursesObj = (legacyState.customCourses && typeof legacyState.customCourses === "object")
        ? legacyState.customCourses
        : {};
      const customIds = Object.keys(customCoursesObj);
      const mirroredCustomCourses = db.tables.courses.filter(c => c.is_custom);
      let matches = 0;
      let mismatches = 0;
      let totalCustomLessonsChecked = 0;

      for (const cid of customIds) {
        const cc = customCoursesObj[cid] || {};
        const mir = mirroredCustomCourses.find(c => c.legacy_id === cid);
        const vids = Array.isArray(cc.videos) ? cc.videos : [];
        const expectedTotal = Math.max(1, Number(cc.totalLessons) || vids.length || 1);
        const mirLessons = db.tables.lessons.filter(l => l.is_custom && l.legacy_course_id === cid);

        let allCustomLessonsMatch = mirLessons.length === expectedTotal;
        for (let i = 1; i <= expectedTotal; i++) {
          const v = vids[i - 1] || {};
          const ml = mirLessons.find(l => l.order_number === i);
          if (!ml || ml.video_id !== (v.videoId || "")) {
            allCustomLessonsMatch = false;
          } else {
            totalCustomLessonsChecked++;
          }
        }

        if (
          mir &&
          mir.title === (cc.title || cid) &&
          mir.total_lessons === expectedTotal &&
          allCustomLessonsMatch
        ) {
          matches++;
        } else {
          mismatches++;
        }
      }

      recordCategory(
        "3_custom_courses",
        "Пользовательские курсы и плейлисты (customCourses)",
        customIds.length,
        mirroredCustomCourses.length,
        matches,
        mismatches,
        { customCourseIds: customIds, customLessonsVerified: totalCustomLessonsChecked }
      );
    }

    // CATEGORY 4: Completed Lessons & 4 Course Statuses
    {
      const progressMap = (legacyState.courseProgress && typeof legacyState.courseProgress === "object")
        ? legacyState.courseProgress
        : {};
      let legacyCompletedTotal = 0;
      const mirroredCompleted = db.tables.lesson_progress.filter(p => p.is_completed);
      let matches = 0;
      let mismatches = 0;
      const observedStatuses = {};

      for (const courseRow of db.tables.courses) {
        const cid = courseRow.legacy_id;
        const cp = progressMap[cid] || {};
        const compMap = (cp.completedLessons && typeof cp.completedLessons === "object") ? cp.completedLessons : {};
        const compNums = Object.keys(compMap).filter(k => !!compMap[k]).map(Number).filter(n => n >= 1);
        legacyCompletedTotal += compNums.length;

        const enr = db.tables.course_enrollments.find(e => e.legacy_course_id === cid);
        const mirCompForCourse = mirroredCompleted.filter(p => p.legacy_course_id === cid);
        if (enr) {
          observedStatuses[cid] = enr.computed_status;
        }

        if (
          enr &&
          enr.completed_lessons_count === compNums.length &&
          mirCompForCourse.length === compNums.length &&
          ["لم يبدأ", "قيد الدراسة", "مكتمل", "متوقف مؤقتاً"].includes(enr.computed_status)
        ) {
          matches += compNums.length;
        } else {
          mismatches += Math.max(1, compNums.length);
        }
      }

      const sampleCourseId = "alfiyyah";
      const beforePauseEnr = db.tables.course_enrollments.find(e => e.legacy_course_id === sampleCourseId);
      const origPausedState = beforePauseEnr ? beforePauseEnr.is_paused_manual : false;
      const pausedEnr = await window.IlmDAL.setCourseManualPauseInMirror(sampleCourseId, true, targetDbForPauseTest);
      const pauseStatusWorked = Boolean(pausedEnr && pausedEnr.is_paused_manual === true && pausedEnr.computed_status === "متوقف مؤقتاً");
      await window.IlmDAL.setCourseManualPauseInMirror(sampleCourseId, origPausedState, targetDbForPauseTest);
      if (!pauseStatusWorked) {
        mismatches++;
      }

      recordCategory(
        "4_completed_lessons_and_statuses",
        "Завершённые уроки и 4 статуса курсов (لم يبدأ / قيد الدراسة / مكتمل / متوقف مؤقتاً)",
        legacyCompletedTotal,
        mirroredCompleted.length,
        matches,
        mismatches,
        {
          totalCoursesEnrolled: db.tables.course_enrollments.length,
          manualPauseStatusVerified: pauseStatusWorked,
          observedStatuses
        }
      );
    }

    // CATEGORY 5: Current Lesson & Saved Video Positions
    {
      const progressMap = (legacyState.courseProgress && typeof legacyState.courseProgress === "object")
        ? legacyState.courseProgress
        : {};
      let checkedItems = 0;
      let mirroredItems = 0;
      let matches = 0;
      let mismatches = 0;
      let videoPositionsChecked = 0;

      for (const courseRow of db.tables.courses) {
        checkedItems++;
        const cid = courseRow.legacy_id;
        const cp = progressMap[cid] || {};
        const expectedCurrent = Math.max(1, Number(cp.currentLesson) || 1);
        const enr = db.tables.course_enrollments.find(e => e.legacy_course_id === cid);
        if (enr) mirroredItems++;

        if (enr && enr.current_lesson_order === expectedCurrent) {
          matches++;
        } else {
          mismatches++;
        }

        const vPos = (cp.videoPositions && typeof cp.videoPositions === "object") ? cp.videoPositions : {};
        for (const lKey of Object.keys(vPos)) {
          const sec = Number(vPos[lKey]) || 0;
          if (sec > 0) {
            checkedItems++;
            videoPositionsChecked++;
            const lNum = Number(lKey) || 1;
            const progRow = db.tables.lesson_progress.find(
              p => p.legacy_course_id === cid && p.order_number === lNum
            );
            if (progRow && progRow.last_position_seconds === sec) {
              mirroredItems++;
              matches++;
            } else {
              mismatches++;
            }
          }
        }
      }

      recordCategory(
        "5_current_lesson_and_positions",
        "Текущий урок (currentLesson) и позиции просмотра по курсам",
        checkedItems,
        mirroredItems,
        matches,
        mismatches,
        { checkedCourses: db.tables.courses.length, videoPositionsChecked }
      );
    }

    // CATEGORY 6: Free-Text Lesson Notes
    {
      const progressMap = (legacyState.courseProgress && typeof legacyState.courseProgress === "object")
        ? legacyState.courseProgress
        : {};
      const mirroredLessonNotes = db.tables.notes.filter(n => n.note_type === "lesson_summary");
      let legacyNotesCount = 0;
      let matches = 0;
      let mismatches = 0;

      for (const cid of Object.keys(progressMap)) {
        const notesMap = (progressMap[cid] && progressMap[cid].lessonNotes) || {};
        for (const lKey of Object.keys(notesMap)) {
          const text = notesMap[lKey];
          if (typeof text === "string" && text.trim().length > 0) {
            legacyNotesCount++;
            const lNum = Number(lKey) || 1;
            const legLessonId = `${cid}:${lNum}`;
            const mirNote = mirroredLessonNotes.find(n => n.legacy_lesson_id === legLessonId);
            if (mirNote && mirNote.content === text) {
              matches++;
            } else {
              mismatches++;
            }
          }
        }
      }

      recordCategory(
        "6_lesson_notes",
        "Текстовые конспекты уроков (lessonNotes)",
        legacyNotesCount,
        mirroredLessonNotes.length,
        matches,
        mismatches,
        { legacyNotesCount }
      );
    }

    // CATEGORY 7: Timestamped Video Notes
    {
      const progressMap = (legacyState.courseProgress && typeof legacyState.courseProgress === "object")
        ? legacyState.courseProgress
        : {};
      const mirroredTsNotes = db.tables.notes.filter(n => n.note_type === "timecode");
      let legacyTsCount = 0;
      let matches = 0;
      let mismatches = 0;

      for (const cid of Object.keys(progressMap)) {
        const tsMap = (progressMap[cid] && progressMap[cid].timestampNotes) || {};
        for (const lKey of Object.keys(tsMap)) {
          const arr = tsMap[lKey];
          if (Array.isArray(arr)) {
            const lNum = Number(lKey) || 1;
            const legLessonId = `${cid}:${lNum}`;
            arr.forEach((item) => {
              if (!item) return;
              legacyTsCount++;
              const found = mirroredTsNotes.find(
                n =>
                  n.legacy_lesson_id === legLessonId &&
                  n.timestamp_seconds === (Number(item.sec) || 0) &&
                  n.content === String(item.text ?? "")
              );
              if (found) {
                matches++;
              } else {
                mismatches++;
              }
            });
          }
        }
      }

      recordCategory(
        "7_timestamp_notes",
        "Таймкод-заметки к видео (timestampNotes)",
        legacyTsCount,
        mirroredTsNotes.length,
        matches,
        mismatches,
        { legacyTsCount }
      );
    }

    // CATEGORY 8: Verified Subtitles & Segments
    {
      const subVideoIds = Object.keys(subtitlesMap).sort();
      let legacySegmentsTotal = 0;
      let matches = 0;
      let mismatches = 0;

      for (const vid of subVideoIds) {
        const track = subtitlesMap[vid];
        const phrases = Array.isArray(track.phrases) ? track.phrases : [];
        legacySegmentsTotal += phrases.length;

        const mirTrack = db.tables.lesson_transcripts.find(t => t.video_id === vid);
        const mirSegments = db.tables.subtitle_segments.filter(s => s.video_id === vid);

        if (!mirTrack || mirTrack.segments_count !== phrases.length || mirSegments.length !== phrases.length) {
          mismatches += Math.max(1, phrases.length);
          continue;
        }

        for (let i = 0; i < phrases.length; i++) {
          const ph = phrases[i];
          const seg = mirSegments[i];
          if (
            seg &&
            seg.order_number === i + 1 &&
            seg.start_time === (Number(ph.start) || 0) &&
            seg.end_time === (Number(ph.end) || 0) &&
            seg.original_text === (ph.ar || "") &&
            seg.translated_text === (ph.ru || "")
          ) {
            matches++;
          } else {
            mismatches++;
          }
        }
      }

      recordCategory(
        "8_subtitles",
        "Субтитры и тайм-сегменты (SUBTITLES_BY_VIDEO_ID -> lesson_transcripts & subtitle_segments)",
        legacySegmentsTotal,
        db.tables.subtitle_segments.length,
        matches,
        mismatches,
        {
          tracksCount: subVideoIds.length,
          mirroredTracksCount: db.tables.lesson_transcripts.length,
          segmentsCount: legacySegmentsTotal
        }
      );
    }

    // CATEGORY 9: Settings, Quizzes, Flashcards & Hifz Mastery
    {
      const progressMap = (legacyState.courseProgress && typeof legacyState.courseProgress === "object")
        ? legacyState.courseProgress
        : {};
      let legacyQuizCount = 0;
      let legacyFlashcardCount = 0;
      let matches = 0;
      let mismatches = 0;

      for (const cid of Object.keys(progressMap)) {
        const qMap = (progressMap[cid] && progressMap[cid].quizScores) || {};
        for (const lKey of Object.keys(qMap)) {
          const qObj = qMap[lKey];
          if (qObj && typeof qObj === "object") {
            legacyQuizCount++;
            const legLessonId = `${cid}:${Number(lKey) || 1}`;
            const mirQ = db.tables.quiz_attempts.find(q => q.legacy_lesson_id === legLessonId);
            if (mirQ && mirQ.score === (Number(qObj.score) || 0) && mirQ.total === (Number(qObj.total) || 3)) {
              matches++;
            } else {
              mismatches++;
            }
          }
        }

        const fcArr = (progressMap[cid] && progressMap[cid].flashcards) || [];
        if (Array.isArray(fcArr)) {
          fcArr.forEach((fc, idx) => {
            if (!fc) return;
            legacyFlashcardCount++;
            const mirFc = db.tables.flashcard_items.find(
              f => f.legacy_course_id === cid && f.order_index === idx
            );
            if (mirFc && mirFc.verse === (fc.verse || "") && mirFc.mastered === !!fc.mastered) {
              matches++;
            } else {
              mismatches++;
            }
          });
        }
      }

      const us = db.tables.user_settings || {};
      const expectedActiveCourse = legacyState.activeCourseId || "alfiyyah";
      const expectedSpeed = Number(legacyState.playbackSpeed) || 1;
      const expectedHifzKeys = Object.keys(hifzMastery).filter(k => !!hifzMastery[k]);

      const settingsMatch =
        us.active_course_id === expectedActiveCourse &&
        us.dark_mode === !!legacyState.darkMode &&
        us.zen_mode === !!legacyState.zenMode &&
        us.playback_speed === expectedSpeed &&
        Array.isArray(us.hifz_mastered_keys) &&
        us.hifz_mastered_keys.length === expectedHifzKeys.length;

      if (settingsMatch) {
        matches++;
      } else {
        mismatches++;
      }

      const legacyTotalItems = 1 + legacyQuizCount + legacyFlashcardCount;
      const mirroredTotalItems = 1 + db.tables.quiz_attempts.length + db.tables.flashcard_items.length;

      recordCategory(
        "9_settings_quizzes_flashcards",
        "Настройки пользователя, результаты тестов (quizScores), карточки (flashcards) и Hifz",
        legacyTotalItems,
        mirroredTotalItems,
        matches,
        mismatches,
        {
          settingsMatch,
          quizAttempts: legacyQuizCount,
          flashcardItems: legacyFlashcardCount,
          hifzMasteredCount: expectedHifzKeys.length
        }
      );
    }

    // CATEGORY 10: IndexedDB Attached PDFs
    {
      const mirroredPdfResources = db.tables.resources.filter(r => r.type === "local_pdf");
      let matches = 0;
      let mismatches = 0;

      for (const pdfRec of idbRecords) {
        const mirRes = mirroredPdfResources.find(r => r.legacy_key === pdfRec.lessonKey);
        const mirLink = mirRes ? db.tables.resource_links.find(rl => rl.resource_id === mirRes.id) : null;
        if (
          mirRes &&
          mirLink &&
          mirRes.title === pdfRec.fileName &&
          mirRes.size_bytes === pdfRec.fileSize &&
          mirRes.mime_type === pdfRec.mimeType
        ) {
          matches++;
        } else {
          mismatches++;
        }
      }

      recordCategory(
        "10_indexeddb_pdfs",
        "Прикреплённые PDF-книги уроков в IndexedDB (AlfiyyahLessonPdfDB -> resources & resource_links)",
        idbRecords.length,
        mirroredPdfResources.length,
        matches,
        mismatches,
        { idbPdfRecordsCount: idbRecords.length }
      );
    }

    const categoriesPassed = categories.filter(c => c.status === "PASS").length;
    return {
      categories,
      errors,
      paritySummary: {
        categoriesTotal: categories.length,
        categoriesPassed,
        categoriesFailed: categories.length - categoriesPassed,
        totalExactMatches: totalMatches,
        totalMismatches
      }
    };
  }

  async function runFullParityAudit() {
    const errors = [];
    const warnings = [];

    if (!window.IlmDAL) {
      throw new Error("IlmDAL не загружен.");
    }

    const preLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const preIdbFp = await readProdIdbSummaryAndHash();

    const currentMode = window.IlmDAL.getStorageMode();
    const dalCfg = window.IlmDAL.getConfig();
    let readVerifyBlocked = false;
    let v1PrimaryBlocked = false;

    try {
      window.IlmDAL.setStorageMode("READ_VERIFY");
    } catch (e) {
      readVerifyBlocked = true;
    }
    try {
      window.IlmDAL.setStorageMode("V1_PRIMARY");
    } catch (e) {
      v1PrimaryBlocked = true;
    }

    if (currentMode !== "MIRROR_ONLY") {
      errors.push(`Неверный режим IlmDAL: ожидался MIRROR_ONLY, получен ${currentMode}`);
    }
    if (!readVerifyBlocked || !v1PrimaryBlocked) {
      errors.push("Блокировка переключения режимов READ_VERIFY / V1_PRIMARY не сработала.");
    }

    await window.IlmDAL.mirrorFromLegacy();
    const db = window.IlmDAL.getMirroredDb();

    if (!db || !db.tables) {
      throw new Error("Зеркальная база ilm_academy_db_v1 не была создана или пуста.");
    }

    let legacyState = {};
    const rawV2 = localStorage.getItem(LEGACY_STATE_KEY);
    if (rawV2) {
      try {
        legacyState = JSON.parse(rawV2) || {};
      } catch (e) {
        errors.push("Ошибка парсинга islamic_academy_state_v2: " + e.message);
      }
    }

    let hifzMastery = {};
    const rawHifz = localStorage.getItem(LEGACY_HIFZ_KEY);
    if (rawHifz) {
      try {
        hifzMastery = JSON.parse(rawHifz) || {};
      } catch (e) {}
    }

    const videoDataMap = (typeof COURSES_VIDEO_DATA !== "undefined" && COURSES_VIDEO_DATA) ? COURSES_VIDEO_DATA : {};
    const subtitlesMap = (typeof SUBTITLES_BY_VIDEO_ID !== "undefined" && SUBTITLES_BY_VIDEO_ID) ? SUBTITLES_BY_VIDEO_ID : {};

    const evalRes = await evaluate10CategoriesParity({
      legacyState,
      hifzMastery,
      videoDataMap,
      subtitlesMap,
      idbRecords: preIdbFp.records,
      db,
      targetDbForPauseTest: null
    });

    errors.push(...evalRes.errors);

    const postLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const postIdbFp = await readProdIdbSummaryAndHash();

    const legacyStorageUntouched =
      preLegacyFp.hash === postLegacyFp.hash &&
      preLegacyFp.keysCount === postLegacyFp.keysCount;
    const indexedDbUntouched =
      preIdbFp.sha256 === postIdbFp.sha256 &&
      preIdbFp.count === postIdbFp.count;

    if (!legacyStorageUntouched) {
      errors.push("КРИТИЧЕСКАЯ ОШИБКА: Хэш старых ключей localStorage изменился во время зеркалирования/сверки!");
    }
    if (!indexedDbUntouched) {
      errors.push("КРИТИЧЕСКАЯ ОШИБКА: Хэш базы IndexedDB AlfiyyahLessonPdfDB изменился во время зеркалирования/сверки!");
    }

    const allPassed =
      evalRes.paritySummary.categoriesPassed === 10 &&
      evalRes.paritySummary.totalMismatches === 0 &&
      legacyStorageUntouched &&
      indexedDbUntouched &&
      errors.length === 0;

    return {
      ok: allPassed,
      checkpoint: "Checkpoint 1 (IlmDAL MIRROR_ONLY + IlmParityVerifier)",
      verifiedAtUtc: new Date().toISOString(),
      storageMode: currentMode,
      modeLocks: {
        allowWriteBackToLegacy: dalCfg.allowWriteBackToLegacy,
        allowModeSwitch: dalCfg.allowModeSwitch,
        readVerifyTransitionBlocked: readVerifyBlocked,
        v1PrimaryTransitionBlocked: v1PrimaryBlocked
      },
      immutabilityProof: {
        legacyLocalStorageKeysCount: postLegacyFp.keysCount,
        legacyLocalStorageKeys: postLegacyFp.keys,
        legacyLocalStorageSha256Before: preLegacyFp.hash,
        legacyLocalStorageSha256After: postLegacyFp.hash,
        legacyLocalStorageUntouched: legacyStorageUntouched,
        indexedDbName: PROD_IDB_NAME,
        indexedDbPdfCount: postIdbFp.count,
        indexedDbSha256Before: preIdbFp.sha256,
        indexedDbSha256After: postIdbFp.sha256,
        indexedDbUntouched: indexedDbUntouched
      },
      mirroredDatabaseSummary: {
        storageKey: "ilm_academy_db_v1",
        schemaVersion: db.schema_version,
        counts: db.counts
      },
      paritySummary: evalRes.paritySummary,
      categories: evalRes.categories,
      errors,
      warnings
    };
  }

  // ==========================================================================
  // EXTENDED VERIFICATION 1: index.html Script Tag Order & Duplicate Check
  // ==========================================================================
  async function runIndexHtmlAndScriptsAudit() {
    const [curRes, cp0Res] = await Promise.all([
      fetch("index.html", { cache: "no-store" }),
      fetch("backups/checkpoint0_pre_v1_2/project_files/index.html", { cache: "no-store" })
    ]);
    const curHtml = await curRes.text();
    const cp0Html = await cp0Res.text();

    function extractScripts(html) {
      const re = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*><\/script>/gi;
      const list = [];
      let m;
      while ((m = re.exec(html)) !== null) {
        list.push(m[1]);
      }
      return list;
    }

    const cp0Scripts = extractScripts(cp0Html);
    const curScripts = extractScripts(curHtml);

    const cp0SubtitlesDataCount = cp0Scripts.filter(s => s.includes("subtitles_data.js")).length;
    const curSubtitlesDataCount = curScripts.filter(s => s.includes("subtitles_data.js")).length;
    const dalIndex = curScripts.findIndex(s => s.includes("ilm_data_access_layer.js"));
    const verifierIndex = curScripts.findIndex(s => s.includes("ilm_parity_verifier.js"));
    const lessonsDataIndex = curScripts.findIndex(s => s.includes("lessons_data.js"));
    const appJsIndex = curScripts.findIndex(s => s.includes("app.js"));
    const subtitlesDataIndex = curScripts.findIndex(s => s.includes("subtitles_data.js"));

    const orderValid =
      lessonsDataIndex === 0 &&
      appJsIndex === 1 &&
      subtitlesDataIndex > appJsIndex &&
      dalIndex > subtitlesDataIndex &&
      verifierIndex > dalIndex;

    return {
      ok: curSubtitlesDataCount === 1 && orderValid,
      cp0ScriptCount: cp0Scripts.length,
      currentScriptCount: curScripts.length,
      cp0SubtitlesDataOccurrences: cp0SubtitlesDataCount,
      currentSubtitlesDataOccurrences: curSubtitlesDataCount,
      subtitlesDataLoadedOnlyOnce: curSubtitlesDataCount === 1,
      scriptLoadOrderValid: orderValid,
      addedScriptsComparedToCp0: curScripts.filter(s => !cp0Scripts.includes(s)),
      orderedScriptsInIndexHtml: curScripts.map((src, idx) => `${idx + 1}. ${src}`)
    };
  }

  // ==========================================================================
  // EXTENDED VERIFICATION 2: saveState Interception & Fault-Isolation Suite
  // ==========================================================================
  async function runSaveStateInterceptionAudit() {
    const preLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();

    // 1. Test single invocation of original saveState
    let mockOrigSaveCalls = 0;
    const mockOrigSave = function (arg1) {
      mockOrigSaveCalls++;
      return `ORIG_OK_${arg1 || ""}`;
    };
    const wrappedSave = window.IlmDAL.createSaveStateWrapper(mockOrigSave);
    const retVal1 = wrappedSave("test1");
    await new Promise(r => setTimeout(r, 30));
    const singleInvocationVerified = (mockOrigSaveCalls === 1 && retVal1 === "ORIG_OK_test1");

    // 2. Test DAL error isolation (original saveState still runs and returns cleanly)
    const diagBeforeErr = window.IlmDAL.getSaveStateHookDiagnostics();
    window.IlmDAL._setSimulateErrorForTest(true);
    let uncaughtErrorThrown = false;
    let retVal2 = null;
    try {
      retVal2 = wrappedSave("test_error_isolation");
      await new Promise(r => setTimeout(r, 30));
    } catch (e) {
      uncaughtErrorThrown = true;
    } finally {
      window.IlmDAL._setSimulateErrorForTest(false);
    }
    const diagAfterErr = window.IlmDAL.getSaveStateHookDiagnostics();
    const dalErrorIsolatedVerified =
      !uncaughtErrorThrown &&
      mockOrigSaveCalls === 2 &&
      retVal2 === "ORIG_OK_test_error_isolation" &&
      diagAfterErr.dalErrorsCaught === diagBeforeErr.dalErrorsCaught + 1;

    // 3. Test repeated (5x sequential) and concurrent (3x Promise.all) mirror calls
    const seqCounts = [];
    for (let i = 0; i < 5; i++) {
      const rep = await window.IlmDAL.mirrorFromLegacy();
      seqCounts.push(JSON.stringify(rep.counts));
    }
    const concurrentReps = await Promise.all([
      window.IlmDAL.mirrorFromLegacy(),
      window.IlmDAL.mirrorFromLegacy(),
      window.IlmDAL.mirrorFromLegacy()
    ]);
    const refCountsJson = seqCounts[0];
    const allCountsIdentical =
      seqCounts.every(c => c === refCountsJson) &&
      concurrentReps.every(r => JSON.stringify(r.counts) === refCountsJson);

    // 4. Test disabling DAL & removing mirror does not break saveState
    const disRes = window.IlmDAL.disableAndRemoveMirror();
    const mirrorGoneWhileDisabled = localStorage.getItem("ilm_academy_db_v1") === null;
    const retVal3 = wrappedSave("while_disabled");
    await new Promise(r => setTimeout(r, 30));
    const mirrorStillGoneAfterSave = localStorage.getItem("ilm_academy_db_v1") === null;
    const disableDalSafeVerified =
      disRes.mirrorKeyRemoved === true &&
      mirrorGoneWhileDisabled &&
      mockOrigSaveCalls === 3 &&
      retVal3 === "ORIG_OK_while_disabled" &&
      mirrorStillGoneAfterSave;

    // Re-enable mirror and re-populate ilm_academy_db_v1
    window.IlmDAL.enableMirror();
    await window.IlmDAL.mirrorFromLegacy();
    const mirrorRestored = localStorage.getItem("ilm_academy_db_v1") !== null;

    const postLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const legacyUntouched = preLegacyFp.hash === postLegacyFp.hash;

    return {
      ok:
        singleInvocationVerified &&
        dalErrorIsolatedVerified &&
        allCountsIdentical &&
        disableDalSafeVerified &&
        mirrorRestored &&
        legacyUntouched,
      singleInvocationVerified,
      dalErrorIsolatedVerified,
      repeatedAndConcurrentNoConflictsVerified: allCountsIdentical,
      disableDalSafeVerified,
      mirrorRestoredAfterReEnable: mirrorRestored,
      legacyStorageUntouched: legacyUntouched,
      legacySha256Before: preLegacyFp.hash,
      legacySha256After: postLegacyFp.hash
    };
  }

  // ==========================================================================
  // EXTENDED VERIFICATION 3: Isolated Synthetic Non-Empty User Data Audit
  // (Tests customCourse, completedLessons, 4 statuses, lessonNotes,
  //  timestampNotes, videoPositions, and binary PDF in isolated IndexedDB)
  // ==========================================================================
  async function writeSyntheticPdfsToIsolatedIdb() {
    return new Promise((resolve, reject) => {
      const delReq = indexedDB.deleteDatabase(SYNTHETIC_IDB_NAME);
      delReq.onsuccess = () => {
        const openReq = indexedDB.open(SYNTHETIC_IDB_NAME, PROD_IDB_VERSION);
        openReq.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
            db.createObjectStore(PROD_IDB_STORE, { keyPath: "lessonKey" });
          }
        };
        openReq.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction(PROD_IDB_STORE, "readwrite");
          const store = tx.objectStore(PROD_IDB_STORE);

          const pdfBytes1 = new TextEncoder().encode("%PDF-1.4\n1 0 obj << /Title (Alfiyyah Lesson 1 Matn) >> endobj\n%%EOF\n").buffer;
          const pdfBytes2 = new TextEncoder().encode("%PDF-1.4\n1 0 obj << /Title (Lubab Kitab al-Buyu Lesson 75) >> endobj\n%%EOF\n").buffer;

          store.put({
            lessonKey: "alfiyyah_L1",
            courseId: "alfiyyah",
            lessonNum: 1,
            fileName: "sharh_ibn_aqil_lesson_01.pdf",
            fileSize: pdfBytes1.byteLength,
            mimeType: "application/pdf",
            updatedAt: 1732100001000,
            data: pdfBytes1
          });
          store.put({
            lessonKey: "fiqh_L75",
            courseId: "fiqh",
            lessonNum: 75,
            fileName: "lubab_kitab_al_buyu_lesson_75.pdf",
            fileSize: pdfBytes2.byteLength,
            mimeType: "application/pdf",
            updatedAt: 1732100002000,
            data: pdfBytes2
          });

          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            reject(tx.error);
          };
        };
        openReq.onerror = () => reject(openReq.error);
      };
      delReq.onerror = () => reject(delReq.error);
    });
  }

  async function deleteSyntheticIdb() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.deleteDatabase(SYNTHETIC_IDB_NAME);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
        req.onblocked = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function runIsolatedSyntheticUserDataAudit() {
    const preLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const preProdIdbFp = await readProdIdbSummaryAndHash();

    let syntheticEval = null;
    let syntheticCounts = null;
    let tempIdbCleanedUp = false;

    try {
      // 1. Populate temporary isolated IndexedDB IlmSyntheticTestPdfDB_v1 with 2 binary PDFs
      await writeSyntheticPdfsToIsolatedIdb();
      const syntheticIdbPdfs = await window.IlmDAL.readIndexedDbPdfsMetadataReadOnly(SYNTHETIC_IDB_NAME);
      syntheticIdbPdfs.sort((a, b) => String(a.lessonKey).localeCompare(String(b.lessonKey)));

      // 2. Construct isolated synthetic legacyState in memory (never written to production localStorage)
      const baseRaw = localStorage.getItem(LEGACY_STATE_KEY);
      const baseState = baseRaw ? JSON.parse(baseRaw) : {};
      const syntheticLegacyState = JSON.parse(JSON.stringify(baseState));

      // Add a custom user course with 5 lessons (Category 3)
      syntheticLegacyState.customCourses = {
        custom_waraqat_01: {
          id: "custom_waraqat_01",
          title: "شرح الورقات في أصول الفقه لإمام الحرمين الجويني",
          category: "علم أصول الفقه",
          instructor: "دورة أصولية مضافة",
          playlistId: "PL_SYNTHETIC_WARAQAT_01",
          totalLessons: 5,
          isCustom: true,
          videos: [
            { lesson: 1, videoId: "synWaraqat01", title: "الدرس 1: تعريف أصول الفقه والأحكام التكليفية", duration: "32:10" },
            { lesson: 2, videoId: "synWaraqat02", title: "الدرس 2: أقسام الكلام والأمر والنهي", duration: "29:45" },
            { lesson: 3, videoId: "synWaraqat03", title: "الدرس 3: العام والخاص والمجمل والمبين", duration: "35:20" },
            { lesson: 4, videoId: "synWaraqat04", title: "الدرس 4: النسخ والإجماع والأخبار", duration: "31:00" },
            { lesson: 5, videoId: "synWaraqat05", title: "الدرس 5: القياس والاجتهاد والتقليد", duration: "38:15" }
          ]
        }
      };

      if (!syntheticLegacyState.courseProgress) syntheticLegacyState.courseProgress = {};

      // Populate Alfiyyah progress: 3 completed lessons, currentLesson=4, 3 videoPositions, 1 lessonNote, 2 timestampNotes
      syntheticLegacyState.courseProgress.alfiyyah = {
        ...(syntheticLegacyState.courseProgress.alfiyyah || {}),
        currentLesson: 4,
        startedAt: "2026-11-15",
        completedLessons: { 1: true, 2: true, 3: true },
        videoPositions: { 1: 1420, 2: 1850, 4: 315 },
        lessonNotes: {
          1: "ملخص الدرس الأول من شرح ابن عقيل: الكلام المصطلح عليه عند النحاة هو اللفظ المركب المفيد بالوضع."
        },
        timestampNotes: {
          1: [
            { id: "syn_ts_1", sec: 125, timeLabel: "02:05", text: "حد الكلام عند النحويين: اللفظ المركب المفيد بالوضع" },
            { id: "syn_ts_2", sec: 410, timeLabel: "06:50", text: "علامات الاسم: بالجر والتنوين والندا وأل ومسند للاسم تمييز حصل" }
          ]
        }
      };

      // Populate Fiqh (Lubab) progress: 1 completed lesson, currentLesson=75, 1 lessonNote, 1 timestampNote, manually paused ("متوقف مؤقتاً")
      syntheticLegacyState.courseProgress.fiqh = {
        ...(syntheticLegacyState.courseProgress.fiqh || {}),
        currentLesson: 75,
        startedAt: "2026-11-16",
        completedLessons: { 1: true },
        videoPositions: { 75: 640 },
        lessonNotes: {
          75: "ملخص كتاب البيوع (الدرس 75): البيع ينعقد بالإيجاب والقبول بلفظي الماضي."
        },
        timestampNotes: {
          75: [
            { id: "syn_ts_3", sec: 300, timeLabel: "05:00", text: "شروط انعقاد البيع ومحل البيع في الفقه الحنفي" }
          ]
        }
      };

      // Populate custom_waraqat_01 progress: all 5 lessons completed -> status "مكتمل" (100%)
      syntheticLegacyState.courseProgress.custom_waraqat_01 = {
        currentLesson: 5,
        startedAt: "2026-11-10",
        completedAt: "2026-11-20",
        completedLessons: { 1: true, 2: true, 3: true, 4: true, 5: true },
        videoPositions: { 5: 2295 },
        lessonNotes: {
          1: "ملخص الدرس الأول من الورقات: أصول الفقه طرقه على سبيل الإجمال وكيفية الاستدلال بها."
        },
        timestampNotes: {},
        quizScores: {
          1: { score: 3, total: 3, answers: [0, 1, 2] }
        },
        flashcards: [
          { bab: "الورقات", verse: "أصول الفقه", rule: "طرقه على سبيل الإجمال وكيفية الاستدلال بها", mastered: true }
        ]
      };

      const syntheticPausedFlags = {
        fiqh: { is_paused_manual: true, paused_at: "2026-11-21T12:00:00.000Z" }
      };

      const videoDataMap = (typeof COURSES_VIDEO_DATA !== "undefined" && COURSES_VIDEO_DATA) ? COURSES_VIDEO_DATA : {};
      const subtitlesMap = (typeof SUBTITLES_BY_VIDEO_ID !== "undefined" && SUBTITLES_BY_VIDEO_ID) ? SUBTITLES_BY_VIDEO_ID : {};
      const syntheticHifz = { "alfiyyah:1": true, "fiqh:75": true };

      // 3. Project into an isolated in-memory V1.2 database object
      const syntheticMirrorDb = window.IlmDAL.projectSnapshotToMirrorDb({
        nowIso: new Date().toISOString(),
        legacyState: syntheticLegacyState,
        hifzMastery: syntheticHifz,
        videoDataMap,
        subtitlesMap,
        idbPdfs: syntheticIdbPdfs,
        existingPausedFlags: syntheticPausedFlags,
        idbSourceName: SYNTHETIC_IDB_NAME
      });

      syntheticCounts = syntheticMirrorDb.counts;

      // 4. Run 10-category parity evaluation on the isolated synthetic database
      syntheticEval = await evaluate10CategoriesParity({
        legacyState: syntheticLegacyState,
        hifzMastery: syntheticHifz,
        videoDataMap,
        subtitlesMap,
        idbRecords: syntheticIdbPdfs,
        db: syntheticMirrorDb,
        targetDbForPauseTest: syntheticMirrorDb
      });
    } finally {
      tempIdbCleanedUp = await deleteSyntheticIdb();
    }

    const postLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const postProdIdbFp = await readProdIdbSummaryAndHash();

    const prodLocalStorageUntouched = preLegacyFp.hash === postLegacyFp.hash;
    const prodIndexedDbUntouched = preProdIdbFp.sha256 === postProdIdbFp.sha256;
    const all10CategoriesNonZero = syntheticEval
      ? syntheticEval.categories.every(c => c.legacyCount > 0 && c.mirroredCount > 0 && c.matches > 0 && c.mismatches === 0)
      : false;

    return {
      ok:
        Boolean(syntheticEval) &&
        syntheticEval.paritySummary.categoriesPassed === 10 &&
        syntheticEval.paritySummary.totalMismatches === 0 &&
        all10CategoriesNonZero &&
        prodLocalStorageUntouched &&
        prodIndexedDbUntouched &&
        tempIdbCleanedUp,
      isolatedDatabaseName: SYNTHETIC_IDB_NAME,
      tempIdbCleanedUp,
      all10CategoriesNonZero,
      prodLocalStorageUntouched,
      prodIndexedDbUntouched,
      prodLocalStorageSha256Before: preLegacyFp.hash,
      prodLocalStorageSha256After: postLegacyFp.hash,
      prodIndexedDbSha256Before: preProdIdbFp.sha256,
      prodIndexedDbSha256After: postProdIdbFp.sha256,
      syntheticMirroredCounts: syntheticCounts,
      paritySummary: syntheticEval ? syntheticEval.paritySummary : null,
      categories: syntheticEval ? syntheticEval.categories : []
    };
  }

  // ==========================================================================
  // EXTENDED VERIFICATION 4: Live Existing Application Functional Verification
  // (Runs inside a same-origin iframe with a Read-Only memory overlay on the 13
  //  legacy localStorage keys so UI interactions never alter production storage)
  // ==========================================================================
  async function runLiveApplicationFunctionalAudit() {
    const preLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const overlayMap = {};
    preLegacyFp.keys.forEach(k => {
      overlayMap[k] = localStorage.getItem(k);
    });
    window.__ILM_FUNC_TEST_OVERLAY__ = overlayMap;

    const rawIndexHtml = await (await fetch("index.html", { cache: "no-store" })).text();
    const guardScript = `<script>
      (function () {
        var protectedKeys = new Set(${JSON.stringify(preLegacyFp.keys)});
        var overlay = window.parent.__ILM_FUNC_TEST_OVERLAY__;
        var origSet = Storage.prototype.setItem;
        var origGet = Storage.prototype.getItem;
        Storage.prototype.setItem = function (k, v) {
          if (protectedKeys.has(String(k))) {
            overlay[String(k)] = String(v);
            return;
          }
          return origSet.call(this, k, v);
        };
        Storage.prototype.getItem = function (k) {
          if (protectedKeys.has(String(k)) && Object.prototype.hasOwnProperty.call(overlay, String(k))) {
            return overlay[String(k)];
          }
          return origGet.call(this, k);
        };
      })();
    <\/script>`;
    const guardedHtml = rawIndexHtml.replace("<head>", "<head>\n" + guardScript);

    return new Promise((resolve) => {
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "width:1280px;height:800px;position:fixed;left:-9999px;top:0;visibility:hidden;";

      let phase = "initial_load";
      let beforeReloadChecks = null;
      const syntheticTestNote = "فائدة اختبارية معزولة: الكلام هو اللفظ المركب المفيد بالوضع";

      iframe.addEventListener("load", async () => {
        try {
          const win = iframe.contentWindow;
          const doc = iframe.contentDocument;
          if (!doc || !doc.body || !doc.getElementById("courseSwitcherBar")) {
            return;
          }

          await new Promise(r => setTimeout(r, 150));

          if (phase === "initial_load") {
            // 1. Main page & slogan
            const sloganEl = doc.querySelector(".site-slogan");
            const sloganText = sloganEl ? sloganEl.textContent.trim() : "";
            const startedOnCatalogLayer = doc.body.classList.contains("layer-catalog");

            // 2. All 10 courses displayed
            const courseCards = Array.from(doc.querySelectorAll("#courseSwitcherBar .course-card-btn"));
            const displayedCoursesCount = courseCards.length;
            const courseTitles = courseCards.map(c => {
              const t = c.querySelector(".course-card-title");
              return t ? t.textContent.trim() : "";
            });

            // 3. Section / Faculty filter switching
            const fiqhFacultyBtn = doc.querySelector('#facultyDisciplineBar [data-faculty="fiqh"]');
            if (fiqhFacultyBtn) fiqhFacultyBtn.click();
            const fiqhFilteredCount = doc.querySelectorAll("#courseSwitcherBar .course-card-btn").length;

            const aqliyyahFacultyBtn = doc.querySelector('#facultyDisciplineBar [data-faculty="aqliyyah"]');
            if (aqliyyahFacultyBtn) aqliyyahFacultyBtn.click();
            const aqliyyahFilteredCount = doc.querySelectorAll("#courseSwitcherBar .course-card-btn").length;

            const nahwFacultyBtn = doc.querySelector('#facultyDisciplineBar [data-faculty="nahw"]');
            if (nahwFacultyBtn) nahwFacultyBtn.click();
            const nahwFilteredCount = doc.querySelectorAll("#courseSwitcherBar .course-card-btn").length;

            const allFacultyBtn = doc.querySelector('#facultyDisciplineBar [data-faculty="all"]');
            if (allFacultyBtn) allFacultyBtn.click();
            const restoredAllCount = doc.querySelectorAll("#courseSwitcherBar .course-card-btn").length;

            // 4. Open course layer (Layer 2) & Lesson layer (Layer 3)
            if (typeof win.switchCourse === "function") {
              win.switchCourse("alfiyyah", false);
            }
            if (typeof win.setAcademyLayer === "function") {
              win.setAcademyLayer("course", { scroll: false });
            }
            const courseLayerActive = doc.body.classList.contains("layer-course");
            const sidebarLessonsCount = doc.querySelectorAll("#lessonsListContainer .lesson-item").length;

            // Open lesson 2 in player
            if (typeof win.selectAndPlayLesson === "function") {
              win.selectAndPlayLesson(2, false, false);
            }
            const lessonLayerActive = doc.body.classList.contains("layer-lesson");
            const playerLessonTitle = (doc.getElementById("playerLessonTitle") || {}).textContent || "";
            const ytPlayerOrIframe = doc.getElementById("ytPlayer") || doc.querySelector("#mainVideoBox iframe, .video-aspect-box iframe");
            const ytContainerExists = Boolean(ytPlayerOrIframe);
            const activeLessonMeta = (typeof win.getLessonMetaForCourse === "function" && typeof win.getActiveCourse === "function")
              ? win.getLessonMetaForCourse(win.getActiveCourse(), 2)
              : null;

            // 5. Subtitles data & tracks verification on main app (top-level const SUBTITLES_BY_VIDEO_ID)
            const subMap = win.eval("typeof SUBTITLES_BY_VIDEO_ID !== 'undefined' ? SUBTITLES_BY_VIDEO_ID : {}") || {};
            const subTrackIds = Object.keys(subMap);
            const subSegmentsCount = subTrackIds.reduce(
              (acc, k) => acc + ((subMap[k] && Array.isArray(subMap[k].phrases)) ? subMap[k].phrases.length : 0),
              0
            );

            // 6. Unified lesson tabs & main section tabs switching
            const unifiedTabsTested = [];
            ["matn", "sharh", "hashiya", "terms", "pdf", "quiz", "notes"].forEach(tabKey => {
              if (typeof win.switchUnifiedLessonTab === "function") {
                win.switchUnifiedLessonTab(tabKey);
                unifiedTabsTested.push(tabKey);
              }
            });

            const mainSectionTabsTested = [];
            ["schedule", "dashboard", "practice", "memorize"].forEach(secTab => {
              if (typeof win.activateTab === "function") {
                win.activateTab(secTab);
                mainSectionTabsTested.push(secTab);
              }
            });

            // 7. Existing notes & progress undamaged across all courses + write a test note in isolated overlay to verify reload persistence
            const allCourseProgress = win.eval("typeof state !== 'undefined' && state.courseProgress ? state.courseProgress : {}") || {};
            let flashcardsCount = 0;
            let quizScoresCount = 0;
            Object.keys(allCourseProgress).forEach(cid => {
              const cp = allCourseProgress[cid] || {};
              if (Array.isArray(cp.flashcards)) flashcardsCount += cp.flashcards.length;
              if (cp.quizScores && typeof cp.quizScores === "object") quizScoresCount += Object.keys(cp.quizScores).length;
            });
            const notesInputEl = doc.getElementById("perLessonNotes");
            const notesUiPresent = Boolean(notesInputEl);

            if (notesInputEl) {
              notesInputEl.value = syntheticTestNote;
              notesInputEl.dispatchEvent(new win.Event("input", { bubbles: true }));
            }

            beforeReloadChecks = {
              mainPageLoaded: startedOnCatalogLayer && sloganText.includes("وَقُل رَّبِّ زِدْنِي عِلْمًا"),
              sloganText,
              all10CoursesDisplayed: displayedCoursesCount === 10,
              displayedCoursesCount,
              courseTitles,
              facultyFilteringWorks:
                fiqhFilteredCount === 4 &&
                aqliyyahFilteredCount === 4 &&
                nahwFilteredCount === 1 &&
                restoredAllCount === 10,
              facultyCounts: {
                fiqh: fiqhFilteredCount,
                aqliyyah: aqliyyahFilteredCount,
                nahw: nahwFilteredCount,
                all: restoredAllCount
              },
              courseAndLessonLayersWork:
                courseLayerActive &&
                sidebarLessonsCount === 133 &&
                lessonLayerActive &&
                ytContainerExists &&
                Boolean(activeLessonMeta && activeLessonMeta.videoId),
              sidebarLessonsCount,
              playerLessonTitleAfterSelect: playerLessonTitle.trim(),
              selectedLessonVideoId: activeLessonMeta ? activeLessonMeta.videoId : "",
              ytContainerExists,
              ytPlayerElementTag: ytPlayerOrIframe ? ytPlayerOrIframe.tagName : null,
              subtitlesDataAvailable: subTrackIds.length === 6 && subSegmentsCount === 35,
              subtitleTrackVideoIds: subTrackIds,
              subtitleSegmentsTotal: subSegmentsCount,
              unifiedTabsSwitchedCount: unifiedTabsTested.length,
              unifiedTabsTested,
              mainSectionTabsSwitchedCount: mainSectionTabsTested.length,
              mainSectionTabsTested,
              progressAndNotesIntact: flashcardsCount >= 29 && quizScoresCount === 1 && notesUiPresent,
              flashcardsCount,
              quizScoresCount,
              notesUiPresent
            };

            // Reload iframe with the same guardedHtml while keeping window.__ILM_FUNC_TEST_OVERLAY__
            phase = "after_reload";
            iframe.srcdoc = guardedHtml + "\n<!-- reload_verify -->";
            return;
          }

          if (phase === "after_reload") {
            const dalLoadedAfterReload = Boolean(win.IlmDAL && win.IlmDAL.getStorageMode() === "MIRROR_ONLY");
            const saveStateHookedAfterReload = Boolean(win.saveState && win.saveState.__ilmMirrorHooked === true);
            const mirroredDbAfterReload = win.IlmDAL ? win.IlmDAL.getMirroredDb() : null;
            const coursesAfterReload = doc.querySelectorAll("#courseSwitcherBar .course-card-btn").length;
            const activeProgAfterReload = (typeof win.getActiveProgress === "function") ? win.getActiveProgress() : {};
            const allCourseProgressAfter = win.eval("typeof state !== 'undefined' && state.courseProgress ? state.courseProgress : {}") || {};
            let flashcardsAfterReload = 0;
            Object.keys(allCourseProgressAfter).forEach(cid => {
              const cp = allCourseProgressAfter[cid] || {};
              if (Array.isArray(cp.flashcards)) flashcardsAfterReload += cp.flashcards.length;
            });
            const currentLessonPersistedAfterReload = activeProgAfterReload.currentLesson === 2;
            const notePersistedAfterReload = Boolean(
              activeProgAfterReload.lessonNotes &&
              activeProgAfterReload.lessonNotes[2] === syntheticTestNote
            );

            iframe.remove();
            delete window.__ILM_FUNC_TEST_OVERLAY__;
            await window.IlmDAL.mirrorFromLegacy();

            const postLegacyFp = await window.IlmDAL.getLegacyStorageFingerprint();
            const legacyUntouched = preLegacyFp.hash === postLegacyFp.hash;

            const reloadPersistenceWorks =
              dalLoadedAfterReload &&
              saveStateHookedAfterReload &&
              Boolean(mirroredDbAfterReload && mirroredDbAfterReload.counts.lessons === 845) &&
              coursesAfterReload === 10 &&
              flashcardsAfterReload >= 29 &&
              currentLessonPersistedAfterReload &&
              notePersistedAfterReload;

            const allChecksOk =
              beforeReloadChecks.mainPageLoaded &&
              beforeReloadChecks.all10CoursesDisplayed &&
              beforeReloadChecks.facultyFilteringWorks &&
              beforeReloadChecks.courseAndLessonLayersWork &&
              beforeReloadChecks.subtitlesDataAvailable &&
              beforeReloadChecks.unifiedTabsSwitchedCount === 7 &&
              beforeReloadChecks.mainSectionTabsSwitchedCount === 4 &&
              beforeReloadChecks.progressAndNotesIntact &&
              reloadPersistenceWorks &&
              legacyUntouched;

            resolve({
              ok: allChecksOk,
              ...beforeReloadChecks,
              reloadPersistenceWorks,
              afterReloadDetails: {
                dalLoadedAfterReload,
                saveStateHookedAfterReload,
                coursesAfterReload,
                flashcardsAfterReload,
                currentLessonPersistedAfterReload,
                notePersistedAfterReload,
                mirroredLessonsAfterReload: mirroredDbAfterReload ? mirroredDbAfterReload.counts.lessons : 0
              },
              legacyStorageUntouchedDuringFunctionalTest: legacyUntouched,
              legacySha256Before: preLegacyFp.hash,
              legacySha256After: postLegacyFp.hash
            });
          }
        } catch (err) {
          try { iframe.remove(); } catch (e) {}
          delete window.__ILM_FUNC_TEST_OVERLAY__;
          await window.IlmDAL.mirrorFromLegacy().catch(() => {});
          resolve({
            ok: false,
            error: err ? err.message : String(err)
          });
        }
      });

      iframe.srcdoc = guardedHtml;
      document.body.appendChild(iframe);
    });
  }

  // ==========================================================================
  // EXTENDED VERIFICATION 6: CP2 ACADEMIC REPOSITORY AUDIT (Tests 6.1 – 6.5)
  // ==========================================================================
  function runCp2AcademicRepositoryAudit() {
    if (typeof window === "undefined" || !window.IlmAcademicRepo) {
      return { ok: false, error: "IlmAcademicRepo not loaded" };
    }
    const suite = window.IlmAcademicRepo.runCp2AuditSuite();
    const domCheck = window.IlmAcademicRepo.validateAcademicCatalog(
      window.IlmAcademicRepo.getCatalogSnapshot(),
      { checkDomInteractiveKeys: typeof document !== "undefined" && !!document.getElementById("utab-fiqh-majlis") }
    );
    const db = window.IlmDAL ? window.IlmDAL.getMirroredDb() : null;
    const mirrorHasAcademicCatalog = Boolean(db && db.academic_catalog_v1 && db.academic_catalog_v1.tables);
    return {
      ok: suite.ok && domCheck.valid,
      mirrorHasAcademicCatalog,
      domInteractiveKeysOk: domCheck.valid,
      domErrors: domCheck.errors,
      ...suite
    };
  }

  // ==========================================================================
  // MASTER EXTENDED CP1 + CP2 AUDIT RUNNER
  // ==========================================================================
  async function runExtendedCp1Verification() {
    const preFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const preIdb = await readProdIdbSummaryAndHash();

    const scriptAudit = await runIndexHtmlAndScriptsAudit();
    const productionParityAudit = await runFullParityAudit();
    const saveStateAudit = await runSaveStateInterceptionAudit();
    const syntheticUserDataAudit = await runIsolatedSyntheticUserDataAudit();
    const liveFunctionalAudit = await runLiveApplicationFunctionalAudit();
    if (window.IlmCourseText) await window.IlmCourseText.loadAll(); // the CP2 audit measures the book texts
    const cp2Audit = (typeof window !== "undefined" && window.IlmAcademicRepo)
      ? runCp2AcademicRepositoryAudit()
      : null;

    const postFp = await window.IlmDAL.getLegacyStorageFingerprint();
    const postIdb = await readProdIdbSummaryAndHash();

    const finalLegacyUntouched = (preFp.hash === postFp.hash) && (preFp.keysCount === postFp.keysCount);
    const finalIdbUntouched = (preIdb.sha256 === postIdb.sha256) && (preIdb.count === postIdb.count);

    const overallOk =
      scriptAudit.ok &&
      productionParityAudit.ok &&
      saveStateAudit.ok &&
      syntheticUserDataAudit.ok &&
      liveFunctionalAudit.ok &&
      (!cp2Audit || cp2Audit.ok) &&
      finalLegacyUntouched &&
      finalIdbUntouched;

    return {
      ok: overallOk,
      verifiedAtUtc: new Date().toISOString(),
      section1_indexHtmlAudit: scriptAudit,
      section2_liveApplicationFunctionalAudit: liveFunctionalAudit,
      section3_saveStateInterceptionAudit: saveStateAudit,
      section4_isolatedSyntheticUserDataAudit: syntheticUserDataAudit,
      section5_productionParityAndImmutabilityAudit: productionParityAudit,
      section6_cp2AcademicRepositoryAudit: cp2Audit,
      finalImmutabilityCheck: {
        legacyLocalStorageKeysCount: postFp.keysCount,
        legacyLocalStorageSha256BeforeAllTests: preFp.hash,
        legacyLocalStorageSha256AfterAllTests: postFp.hash,
        legacyLocalStorageUntouched: finalLegacyUntouched,
        indexedDbSha256BeforeAllTests: preIdb.sha256,
        indexedDbSha256AfterAllTests: postIdb.sha256,
        indexedDbUntouched: finalIdbUntouched
      }
    };
  }

  window.IlmParityVerifier = {
    runFullParityAudit,
    runIndexHtmlAndScriptsAudit,
    runSaveStateInterceptionAudit,
    runIsolatedSyntheticUserDataAudit,
    runLiveApplicationFunctionalAudit,
    runCp2AcademicRepositoryAudit,
    runExtendedCp1Verification
  };
})();
