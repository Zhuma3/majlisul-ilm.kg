// ==========================================================================
// ILM ACADEMY — DATA ACCESS LAYER (IlmDAL) • CHECKPOINT 1 (B+ V1.2)
// HARD-LOCKED MODE: "MIRROR_ONLY" (One-Way Read-Only Mirror from Legacy State)
// Zero write-back to islamic_academy_state_v2 or AlfiyyahLessonPdfDB
// ==========================================================================

(function () {
  "use strict";

  const LEGACY_STATE_KEY = "islamic_academy_state_v2";
  const LEGACY_V1_KEY = "alfiyyah_planner_state_v1";
  const LEGACY_HIFZ_KEY = "islamic_academy_hifz_mastery_v1";
  const MIRROR_DB_KEY = "ilm_academy_db_v1";
  const PROD_IDB_NAME = "AlfiyyahLessonPdfDB";
  const PROD_IDB_VERSION = 1;
  const PROD_IDB_STORE = "pdfs";

  // Hard-locked configuration for Checkpoint 1
  const DAL_CONFIG = Object.freeze({
    schemaVersion: "1.2.0",
    checkpoint: "Checkpoint 1",
    storageMode: "MIRROR_ONLY",
    allowWriteBackToLegacy: false,
    allowModeSwitch: false
  });

  let mirrorEnabled = true;
  let simulateErrorForTest = false;
  let lastMirrorReport = null;

  // Diagnostics for saveState hook verification
  const hookDiagnostics = {
    isHooked: false,
    hookInvocations: 0,
    origSaveStateInvocations: 0,
    dalErrorsCaught: 0,
    lastErrorMessage: null
  };

  // Built-in course catalog metadata fallback (matches app.js BUILTIN_COURSES without mutating app.js)
  const BUILTIN_COURSE_CATALOG = [
    { id: "alfiyyah", numericId: 1, title_ar: "ألفية ابن مالك | شرح ابن عقيل", category: "علم النحو والصرف", instructor: "الأستاذ أحمد شوقي", level: "متوسط" },
    { id: "seerah", numericId: 2, title_ar: "الشمائل المحمدية ﷺ", category: "السيرة النبوية والشمائل", instructor: "Шейх Чубак ажы", level: "تأسيسي" },
    { id: "fiqh", numericId: 3, title_ar: "اللباب في شرح الكتاب (شرح مختصر القدوري)", category: "الفقه الحنفي (اللباب)", instructor: "الشيخ عبد السلام بن عبد الهادي شنار", level: "متوسط" },
    { id: "hidayah", numericId: 4, title_ar: "الهداية شرح بداية المبتدي", category: "الفقه الحنفي (الهداية)", instructor: "فضيلة الشيخ حازم الكيلاني", level: "متقدم" },
    { id: "usul", numericId: 5, title_ar: "نور الأنوار شرح المنار", category: "علم أصول الفقه", instructor: "شرح متن المنار للنسفي", level: "متقدم" },
    { id: "qafw_al_athar", numericId: 6, title_ar: "شرح قفو الأثر في أصول الفقه", category: "علم أصول الفقه", instructor: "فضيلة الشيخ حازم الكيلاني", level: "تأسيسي" },
    { id: "mantiq_beginners", numericId: 7, title_ar: "دروس المنطق للمبتدئين", category: "علم المنطق (للمبتدئين)", instructor: "الشيخ عبد الحميد التركماني", level: "تأسيسي" },
    { id: "mantiq_kyrgyz", numericId: 8, title_ar: "Мантык Илими | علم المنطق (إيساغوجي)", category: "علم المنطق (إيساغوجي — قيرغيزي)", instructor: "Устаз Кубанычбек Токтомамбетов", level: "تأسيسي" },
    { id: "mantiq", numericId: 9, title_ar: "شرح كتاب التهذيب في المنطق", category: "علم المنطق", instructor: "الشيخ عبد الحميد التركماني", level: "متوسط" },
    { id: "munazara", numericId: 10, title_ar: "فن آداب البحث والمناظرة | 10 دروس محققة", category: "علم آداب البحث والمناظرة", instructor: "كتاب: الشيخ محمد محيي الدين عبد الحميد (ت 1392 هـ)", level: "تخصصي" }
  ];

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

  // Capture all legacy localStorage keys (excluding our new mirror key MIRROR_DB_KEY)
  async function getLegacyStorageFingerprint() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k !== MIRROR_DB_KEY) keys.push(k);
    }
    keys.sort();
    const map = {};
    for (const k of keys) {
      map[k] = localStorage.getItem(k);
    }
    const serialized = JSON.stringify(map);
    const hash = await sha256Hex(serialized);
    return { keysCount: keys.length, keys, hash };
  }

  async function readIndexedDbPdfsMetadataReadOnly(targetDbName) {
    const dbName = targetDbName || PROD_IDB_NAME;
    if (typeof indexedDB === "undefined") return [];
    if (typeof indexedDB.databases === "function") {
      try {
        const dbs = await indexedDB.databases();
        if (!dbs.some(d => d && d.name === dbName)) return [];
      } catch (e) {}
    }

    return new Promise((resolve) => {
      let createdOnFly = false;
      const req = indexedDB.open(dbName, PROD_IDB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
          createdOnFly = true;
          db.createObjectStore(PROD_IDB_STORE, { keyPath: "lessonKey" });
        }
      };
      req.onsuccess = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
          db.close();
          resolve([]);
          return;
        }
        try {
          const tx = db.transaction(PROD_IDB_STORE, "readonly");
          const getAllReq = tx.objectStore(PROD_IDB_STORE).getAll();
          getAllReq.onsuccess = () => {
            const rows = Array.isArray(getAllReq.result) ? getAllReq.result : [];
            const summaries = rows.map(r => ({
              lessonKey: r.lessonKey,
              courseId: r.courseId,
              lessonNum: Number(r.lessonNum) || 1,
              fileName: r.fileName || "",
              fileSize: r.fileSize || (r.data ? r.data.byteLength : 0),
              mimeType: r.mimeType || "application/pdf",
              updatedAt: r.updatedAt || 0
            }));
            db.close();
            if (createdOnFly && summaries.length === 0) {
              try { indexedDB.deleteDatabase(dbName); } catch (err) {}
            }
            resolve(summaries);
          };
          getAllReq.onerror = () => {
            db.close();
            resolve([]);
          };
        } catch (err) {
          db.close();
          resolve([]);
        }
      };
      req.onerror = () => resolve([]);
    });
  }

  function parseDurationToSeconds(durStr) {
    if (!durStr || typeof durStr !== "string") return 0;
    const parts = durStr.trim().split(":").map(Number);
    if (parts.some(isNaN)) return 0;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parts[0] || 0;
  }

  function computeCourseStatus(completedCount, totalCount, hasAnyActivity, isPausedManual) {
    if (totalCount > 0 && completedCount >= totalCount) {
      return "مكتمل";
    }
    if (isPausedManual) {
      return "متوقف مؤقتاً";
    }
    if (completedCount > 0 || hasAnyActivity) {
      return "قيد الدراسة";
    }
    return "لم يبدأ";
  }

  // Pure projection engine used by both production mirrorFromLegacy() and isolated synthetic tests
  function projectSnapshotToMirrorDb(inputs) {
    const nowIso = inputs.nowIso || new Date().toISOString();
    const legacyState = inputs.legacyState || {};
    const hifzMastery = inputs.hifzMastery || {};
    const videoDataMap = inputs.videoDataMap || {};
    const subtitlesMap = inputs.subtitlesMap || {};
    const idbPdfs = Array.isArray(inputs.idbPdfs) ? inputs.idbPdfs : [];
    const existingPausedFlags = inputs.existingPausedFlags || {};
    const idbSourceName = inputs.idbSourceName || PROD_IDB_NAME;

    // Normalized tables
    const id_mappings = [];
    const courses = [];
    const lessons = [];
    const course_enrollments = [];
    const lesson_progress = [];
    const notes = [];
    const quiz_attempts = [];
    const flashcard_items = [];
    const lesson_transcripts = [];
    const subtitle_segments = [];
    const resources = [];
    const resource_links = [];

    let mappingSeq = 1;
    let lessonNumericSeq = 1000;
    let enrollmentSeq = 1;
    let progressSeq = 1;
    let noteSeq = 1;
    let quizSeq = 1;
    let flashcardSeq = 1;
    let transcriptSeq = 1;
    let segmentSeq = 1;
    let resourceSeq = 1;
    let resourceLinkSeq = 1;

    const lessonIdByVideoId = {};
    const lessonNumericByKey = {};

    function addMapping(entityType, legacyId, numericId) {
      id_mappings.push({
        id: mappingSeq++,
        entity_type: entityType,
        legacy_id: String(legacyId),
        numeric_id: Number(numericId),
        server_uuid: null,
        created_at: nowIso
      });
    }

    // 1. Project Built-in Courses & Lessons
    for (const bc of BUILTIN_COURSE_CATALOG) {
      const cid = bc.id;
      const vEntry = videoDataMap[cid] || {};
      const vids = Array.isArray(vEntry.videos) ? vEntry.videos : [];
      const totalLessons = vids.length;

      addMapping("course", cid, bc.numericId);

      courses.push({
        id: bc.numericId,
        legacy_id: cid,
        title: bc.title_ar,
        title_ar: bc.title_ar,
        category_label: bc.category,
        instructor_label: bc.instructor,
        playlist_id: vEntry.playlistId || "",
        course_type: "شرح متن",
        course_level: bc.level,
        total_lessons: totalLessons,
        is_custom: false,
        status: "published",
        created_at: nowIso,
        updated_at: nowIso
      });

      for (let i = 0; i < vids.length; i++) {
        const v = vids[i];
        const orderNum = Number(v.lesson) || (i + 1);
        const legLessonId = `${cid}:${orderNum}`;
        const lNumId = ++lessonNumericSeq;

        addMapping("lesson", legLessonId, lNumId);
        lessonNumericByKey[legLessonId] = lNumId;
        if (v.videoId && !lessonIdByVideoId[v.videoId]) {
          lessonIdByVideoId[v.videoId] = { numericId: lNumId, legacyId: legLessonId, courseId: bc.numericId };
        }

        lessons.push({
          id: lNumId,
          legacy_id: legLessonId,
          course_id: bc.numericId,
          legacy_course_id: cid,
          title: v.title || `الدرس ${orderNum}`,
          title_ar: v.title || `الدرس ${orderNum}`,
          order_number: orderNum,
          duration_string: v.duration || "",
          duration_seconds: parseDurationToSeconds(v.duration),
          video_id: v.videoId || "",
          video_url: v.videoId ? `https://www.youtube.com/watch?v=${v.videoId}` : "",
          is_custom: false,
          created_at: nowIso,
          updated_at: nowIso
        });
      }
    }

    // 2. Project Custom Courses & Lessons from legacyState.customCourses
    const customCoursesObj = (legacyState && legacyState.customCourses && typeof legacyState.customCourses === "object")
      ? legacyState.customCourses
      : {};
    const customCids = Object.keys(customCoursesObj).sort();
    let customCourseNumericSeq = 100;

    for (const cid of customCids) {
      const cc = customCoursesObj[cid] || {};
      const cNumId = ++customCourseNumericSeq;
      const vids = Array.isArray(cc.videos) ? cc.videos : [];
      const totalLessons = Math.max(1, Number(cc.totalLessons) || vids.length || 1);

      addMapping("course", cid, cNumId);

      courses.push({
        id: cNumId,
        legacy_id: cid,
        title: cc.title || cid,
        title_ar: cc.title || cid,
        category_label: cc.category || "مقرر مضاف",
        instructor_label: cc.instructor || "",
        playlist_id: cc.playlistId || "",
        course_type: "سلسلة مضافة",
        course_level: "عام",
        total_lessons: totalLessons,
        is_custom: true,
        reverse_index: !!cc.reverseIndex,
        playlist_auto_synced: !!cc.playlistAutoSynced,
        status: "published",
        created_at: nowIso,
        updated_at: nowIso
      });

      for (let i = 1; i <= totalLessons; i++) {
        const v = vids[i - 1] || {};
        const legLessonId = `${cid}:${i}`;
        const lNumId = ++lessonNumericSeq;

        addMapping("lesson", legLessonId, lNumId);
        lessonNumericByKey[legLessonId] = lNumId;

        lessons.push({
          id: lNumId,
          legacy_id: legLessonId,
          course_id: cNumId,
          legacy_course_id: cid,
          title: v.title || `${cc.title || cid} — الدرس ${i}`,
          title_ar: v.title || `${cc.title || cid} — الدرس ${i}`,
          order_number: i,
          duration_string: v.duration || "",
          duration_seconds: parseDurationToSeconds(v.duration),
          video_id: v.videoId || "",
          video_url: v.videoId ? `https://www.youtube.com/watch?v=${v.videoId}` : "",
          is_custom: true,
          created_at: nowIso,
          updated_at: nowIso
        });
      }
    }

    // 3. Project Enrollments, Lesson Progress, Notes, Timestamp Notes, Quizzes & Flashcards
    const progressMap = (legacyState && legacyState.courseProgress && typeof legacyState.courseProgress === "object")
      ? legacyState.courseProgress
      : {};

    for (const courseRow of courses) {
      const cid = courseRow.legacy_id;
      const cp = progressMap[cid] || {};
      const completedMap = (cp.completedLessons && typeof cp.completedLessons === "object") ? cp.completedLessons : {};
      const videoPosMap = (cp.videoPositions && typeof cp.videoPositions === "object") ? cp.videoPositions : {};
      const notesMap = (cp.lessonNotes && typeof cp.lessonNotes === "object") ? cp.lessonNotes : {};
      const tsNotesMap = (cp.timestampNotes && typeof cp.timestampNotes === "object") ? cp.timestampNotes : {};
      const quizMap = (cp.quizScores && typeof cp.quizScores === "object") ? cp.quizScores : {};
      const flashcardsArr = Array.isArray(cp.flashcards) ? cp.flashcards : [];

      const completedLessonNums = Object.keys(completedMap)
        .filter(k => !!completedMap[k])
        .map(Number)
        .filter(n => n >= 1);

      const posLessonNums = Object.keys(videoPosMap)
        .filter(k => Number(videoPosMap[k]) > 0)
        .map(Number)
        .filter(n => n >= 1);

      const completedCount = completedLessonNums.length;
      const totalCount = courseRow.total_lessons;
      const pct = totalCount > 0 ? Number(((completedCount / totalCount) * 100).toFixed(2)) : 0;

      const currentLessonNum = Math.max(1, Number(cp.currentLesson) || 1);
      const touchedLessonNums = new Set([currentLessonNum, ...completedLessonNums, ...posLessonNums]);

      for (const lNum of Array.from(touchedLessonNums).sort((a, b) => a - b)) {
        const legLessonId = `${cid}:${lNum}`;
        const lNumId = lessonNumericByKey[legLessonId] || 0;
        const isDone = !!completedMap[lNum];
        const savedPos = Number(videoPosMap[lNum]) || 0;

        lesson_progress.push({
          id: progressSeq++,
          student_id: 1,
          course_id: courseRow.id,
          legacy_course_id: cid,
          lesson_id: lNumId,
          legacy_lesson_id: legLessonId,
          order_number: lNum,
          is_completed: isDone,
          last_position_seconds: savedPos,
          watched_seconds: savedPos,
          last_viewed_at: cp.startedAt || null,
          completed_at: isDone ? (cp.completedAt || nowIso) : null
        });
      }

      // Free-text lesson notes
      for (const lKey of Object.keys(notesMap).sort((a, b) => Number(a) - Number(b))) {
        const rawText = notesMap[lKey];
        if (typeof rawText === "string" && rawText.trim().length > 0) {
          const lNum = Number(lKey) || 1;
          const legLessonId = `${cid}:${lNum}`;
          const nId = noteSeq++;
          addMapping("note", `note:${legLessonId}`, nId);
          notes.push({
            id: nId,
            user_id: 1,
            course_id: courseRow.id,
            legacy_course_id: cid,
            lesson_id: lessonNumericByKey[legLessonId] || 0,
            legacy_lesson_id: legLessonId,
            order_number: lNum,
            note_type: "lesson_summary",
            timestamp_seconds: null,
            content: rawText,
            created_at: nowIso,
            updated_at: nowIso
          });
        }
      }

      // Timestamped notes
      for (const lKey of Object.keys(tsNotesMap).sort((a, b) => Number(a) - Number(b))) {
        const arr = tsNotesMap[lKey];
        if (Array.isArray(arr)) {
          const lNum = Number(lKey) || 1;
          const legLessonId = `${cid}:${lNum}`;
          arr.forEach((item, idx) => {
            if (!item) return;
            const nId = noteSeq++;
            const legTsId = item.id || `ts:${legLessonId}:${idx}`;
            addMapping("note", legTsId, nId);
            notes.push({
              id: nId,
              legacy_id: String(legTsId),
              user_id: 1,
              course_id: courseRow.id,
              legacy_course_id: cid,
              lesson_id: lessonNumericByKey[legLessonId] || 0,
              legacy_lesson_id: legLessonId,
              order_number: lNum,
              note_type: "timecode",
              timestamp_seconds: Number(item.sec) || 0,
              content: String(item.text ?? ""),
              created_at: nowIso,
              updated_at: nowIso
            });
          });
        }
      }

      // Quiz scores
      for (const lKey of Object.keys(quizMap).sort((a, b) => Number(a) - Number(b))) {
        const qObj = quizMap[lKey];
        if (qObj && typeof qObj === "object") {
          const lNum = Number(lKey) || 1;
          const legLessonId = `${cid}:${lNum}`;
          quiz_attempts.push({
            id: quizSeq++,
            student_id: 1,
            course_id: courseRow.id,
            legacy_course_id: cid,
            lesson_id: lessonNumericByKey[legLessonId] || 0,
            legacy_lesson_id: legLessonId,
            order_number: lNum,
            score: Number(qObj.score) || 0,
            total: Number(qObj.total) || 3,
            answers: Array.isArray(qObj.answers) ? qObj.answers : []
          });
        }
      }

      // Flashcards
      flashcardsArr.forEach((fc, idx) => {
        if (!fc) return;
        flashcard_items.push({
          id: flashcardSeq++,
          course_id: courseRow.id,
          legacy_course_id: cid,
          order_index: idx,
          bab: fc.bab || "",
          verse: fc.verse || "",
          rule: fc.rule || "",
          mastered: !!fc.mastered
        });
      });

      const hasAnyActivity = completedCount > 0 ||
        Boolean(cp.startedAt) ||
        posLessonNums.length > 0 ||
        Object.keys(notesMap).some(k => notesMap[k] && String(notesMap[k]).trim()) ||
        Object.keys(tsNotesMap).some(k => Array.isArray(tsNotesMap[k]) && tsNotesMap[k].length > 0) ||
        Object.keys(quizMap).length > 0;

      const manualPauseInfo = existingPausedFlags[cid] || { is_paused_manual: false, paused_at: null };
      const computedStatus = computeCourseStatus(
        completedCount,
        totalCount,
        hasAnyActivity,
        manualPauseInfo.is_paused_manual
      );

      course_enrollments.push({
        id: enrollmentSeq++,
        student_id: 1,
        course_id: courseRow.id,
        legacy_course_id: cid,
        current_lesson_order: currentLessonNum,
        completed_lessons_count: completedCount,
        total_lessons_count: totalCount,
        remaining_lessons_count: Math.max(0, totalCount - completedCount),
        progress_percent: pct,
        is_paused_manual: manualPauseInfo.is_paused_manual,
        paused_at: manualPauseInfo.paused_at,
        computed_status: computedStatus,
        started_at: cp.startedAt || null,
        completed_at: cp.completedAt || null,
        daily_scratchpad: cp.dailyScratchpad || "",
        daily_checks: cp.dailyChecks || {},
        completed_revisions: cp.completedRevisions || {},
        teaching_readiness: cp.teachingReadiness || {}
      });
    }

    // 4. Project Subtitles (from SUBTITLES_BY_VIDEO_ID)
    for (const vid of Object.keys(subtitlesMap).sort()) {
      const subTrack = subtitlesMap[vid];
      if (!subTrack || typeof subTrack !== "object") continue;
      const linkedLesson = lessonIdByVideoId[vid] || { numericId: 0, legacyId: `video:${vid}`, courseId: 0 };
      const tId = transcriptSeq++;

      const phrases = Array.isArray(subTrack.phrases) ? subTrack.phrases : [];
      lesson_transcripts.push({
        id: tId,
        video_id: vid,
        lesson_id: linkedLesson.numericId,
        legacy_lesson_id: linkedLesson.legacyId,
        source_language: (subTrack.language && subTrack.language.source) || "ar",
        translation_language: (subTrack.language && subTrack.language.translation) || "ru",
        segments_count: phrases.length,
        transcript_source: "project_verified_subtitles",
        status: "verified"
      });

      phrases.forEach((ph, idx) => {
        subtitle_segments.push({
          id: segmentSeq++,
          transcript_id: tId,
          video_id: vid,
          order_number: idx + 1,
          start_time: Number(ph.start) || 0,
          end_time: Number(ph.end) || 0,
          original_text: ph.ar || "",
          translated_text: ph.ru || "",
          words_count: Array.isArray(ph.words) ? ph.words.length : 0
        });
      });
    }

    // 5. Project IndexedDB PDFs into resources & resource_links
    for (const pdf of idbPdfs) {
      const rId = resourceSeq++;
      const legLessonId = `${pdf.courseId}:${pdf.lessonNum}`;
      const lNumId = lessonNumericByKey[legLessonId] || 0;
      const cRow = courses.find(c => c.legacy_id === pdf.courseId);

      addMapping("resource", `pdf:${pdf.lessonKey}`, rId);
      resources.push({
        id: rId,
        legacy_key: pdf.lessonKey,
        title: pdf.fileName,
        type: "local_pdf",
        mime_type: pdf.mimeType,
        size_bytes: pdf.fileSize,
        url: null,
        file_path: `indexeddb://${idbSourceName}/${PROD_IDB_STORE}/${pdf.lessonKey}`,
        updated_at_ms: pdf.updatedAt,
        created_at: nowIso
      });

      resource_links.push({
        id: resourceLinkSeq++,
        resource_id: rId,
        book_id: null,
        course_id: cRow ? cRow.id : null,
        lesson_id: lNumId,
        legacy_lesson_id: legLessonId
      });
    }

    // 6. Project Global User Settings
    const user_settings = {
      user_id: 1,
      student_name: legacyState.studentName || "",
      active_course_id: legacyState.activeCourseId || "alfiyyah",
      dark_mode: !!legacyState.darkMode,
      zen_mode: !!legacyState.zenMode,
      theater_collapsed: !!legacyState.theaterCollapsed,
      is_miniplayer: !!legacyState.isMiniplayer,
      playback_speed: Number(legacyState.playbackSpeed) || 1,
      last_watched: legacyState.lastWatched || null,
      study_log: legacyState.studyLog || {},
      hifz_mastered_keys: Object.keys(hifzMastery).filter(k => !!hifzMastery[k])
    };

    return {
      schema_version: DAL_CONFIG.schemaVersion,
      checkpoint: DAL_CONFIG.checkpoint,
      storage_mode: DAL_CONFIG.storageMode,
      mirrored_at_utc: nowIso,
      counts: {
        id_mappings: id_mappings.length,
        courses: courses.length,
        builtin_courses: courses.filter(c => !c.is_custom).length,
        custom_courses: courses.filter(c => c.is_custom).length,
        lessons: lessons.length,
        builtin_lessons: lessons.filter(l => !l.is_custom).length,
        custom_lessons: lessons.filter(l => l.is_custom).length,
        course_enrollments: course_enrollments.length,
        lesson_progress: lesson_progress.length,
        notes: notes.length,
        lesson_notes: notes.filter(n => n.note_type === "lesson_summary").length,
        timestamp_notes: notes.filter(n => n.note_type === "timecode").length,
        quiz_attempts: quiz_attempts.length,
        flashcard_items: flashcard_items.length,
        lesson_transcripts: lesson_transcripts.length,
        subtitle_segments: subtitle_segments.length,
        resources: resources.length,
        resource_links: resource_links.length
      },
      tables: {
        id_mappings,
        courses,
        lessons,
        course_enrollments,
        lesson_progress,
        notes,
        quiz_attempts,
        flashcard_items,
        lesson_transcripts,
        subtitle_segments,
        resources,
        resource_links,
        user_settings
      },
      academic_catalog_v1: (typeof window !== "undefined" && window.IlmAcademicRepo && typeof window.IlmAcademicRepo.getCatalogSnapshot === "function")
        ? {
            schema_version: window.IlmAcademicRepo.getMeta().schemaVersion,
            tables: window.IlmAcademicRepo.getCatalogSnapshot()
          }
        : null
    };
  }

  // ====== ONE-WAY MIRROR PROJECTION (LEGACY -> ILM_ACADEMY_DB_V1) ======
  async function mirrorFromLegacy() {
    if (!mirrorEnabled) {
      return { skipped: true, reason: "Mirror disabled" };
    }
    if (simulateErrorForTest) {
      throw new Error("Simulated DAL mirroring failure for fault-isolation self-test");
    }

    const preFp = await getLegacyStorageFingerprint();
    const nowIso = new Date().toISOString();

    const existingPausedFlags = {};
    try {
      const prevRaw = localStorage.getItem(MIRROR_DB_KEY);
      if (prevRaw) {
        const prevDb = JSON.parse(prevRaw);
        const prevEnrolls = (prevDb && prevDb.tables && prevDb.tables.course_enrollments) || [];
        prevEnrolls.forEach(enr => {
          if (enr && enr.legacy_course_id && enr.is_paused_manual) {
            existingPausedFlags[enr.legacy_course_id] = {
              is_paused_manual: true,
              paused_at: enr.paused_at || nowIso
            };
          }
        });
      }
    } catch (e) {}

    let legacyState = {};
    const rawV2 = localStorage.getItem(LEGACY_STATE_KEY);
    if (rawV2) {
      try {
        legacyState = JSON.parse(rawV2) || {};
      } catch (e) {
        legacyState = {};
      }
    }

    let hifzMastery = {};
    const rawHifz = localStorage.getItem(LEGACY_HIFZ_KEY);
    if (rawHifz) {
      try {
        hifzMastery = JSON.parse(rawHifz) || {};
      } catch (e) {
        hifzMastery = {};
      }
    }

    const videoDataMap = (typeof COURSES_VIDEO_DATA !== "undefined" && COURSES_VIDEO_DATA) ? COURSES_VIDEO_DATA : {};
    const subtitlesMap = (typeof SUBTITLES_BY_VIDEO_ID !== "undefined" && SUBTITLES_BY_VIDEO_ID) ? SUBTITLES_BY_VIDEO_ID : {};
    const idbPdfs = await readIndexedDbPdfsMetadataReadOnly(PROD_IDB_NAME);

    const mirrorDb = projectSnapshotToMirrorDb({
      nowIso,
      legacyState,
      hifzMastery,
      videoDataMap,
      subtitlesMap,
      idbPdfs,
      existingPausedFlags,
      idbSourceName: PROD_IDB_NAME
    });

    const postFp = await getLegacyStorageFingerprint();
    const legacyUntouched = (preFp.hash === postFp.hash) && (preFp.keysCount === postFp.keysCount);
    mirrorDb.legacy_storage_untouched = legacyUntouched;
    mirrorDb.legacy_fingerprint_sha256 = postFp.hash;

    // Write ONLY to the isolated mirror key ilm_academy_db_v1
    localStorage.setItem(MIRROR_DB_KEY, JSON.stringify(mirrorDb));

    // Re-verify legacy fingerprint AFTER writing ilm_academy_db_v1
    const afterWriteFp = await getLegacyStorageFingerprint();
    const strictlyUntouched = (preFp.hash === afterWriteFp.hash) && (preFp.keysCount === afterWriteFp.keysCount);

    lastMirrorReport = {
      ok: strictlyUntouched,
      storageMode: DAL_CONFIG.storageMode,
      mirroredAtUtc: nowIso,
      legacyFingerprintBefore: preFp.hash,
      legacyFingerprintAfter: afterWriteFp.hash,
      legacyKeysCount: afterWriteFp.keysCount,
      legacyStorageUntouched: strictlyUntouched,
      counts: mirrorDb.counts
    };

    return lastMirrorReport;
  }

  function getMirroredDb() {
    try {
      const raw = localStorage.getItem(MIRROR_DB_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  async function setCourseManualPauseInMirror(legacyCourseId, isPaused, targetDbObj) {
    const db = targetDbObj || getMirroredDb();
    if (!db || !db.tables || !Array.isArray(db.tables.course_enrollments)) return null;
    const enr = db.tables.course_enrollments.find(e => e.legacy_course_id === legacyCourseId);
    if (!enr) return null;
    enr.is_paused_manual = !!isPaused;
    enr.paused_at = isPaused ? new Date().toISOString() : null;
    const hasAct = enr.completed_lessons_count > 0 || Boolean(enr.started_at);
    enr.computed_status = computeCourseStatus(
      enr.completed_lessons_count,
      enr.total_lessons_count,
      hasAct,
      enr.is_paused_manual
    );
    if (!targetDbObj) {
      localStorage.setItem(MIRROR_DB_KEY, JSON.stringify(db));
    }
    return enr;
  }

  function setStorageMode(requestedMode) {
    throw new Error(
      `IlmDAL: переключение в режим "${requestedMode}" запрещено в Контрольной точке 1. Разрешён только режим "MIRROR_ONLY".`
    );
  }

  function disableAndRemoveMirror() {
    mirrorEnabled = false;
    localStorage.removeItem(MIRROR_DB_KEY);
    return {
      mirrorEnabled: false,
      mirrorKeyRemoved: localStorage.getItem(MIRROR_DB_KEY) === null
    };
  }

  function enableMirror() {
    mirrorEnabled = true;
    return { mirrorEnabled: true };
  }

  // Creates a fault-isolated saveState wrapper around any target saveState function
  function createSaveStateWrapper(origSaveState, customMirrorTrigger) {
    const wrapped = function () {
      hookDiagnostics.hookInvocations++;
      const res = origSaveState.apply(this, arguments);
      hookDiagnostics.origSaveStateInvocations++;
      if (mirrorEnabled) {
        try {
          const trigger = customMirrorTrigger || mirrorFromLegacy;
          Promise.resolve()
            .then(() => trigger())
            .catch((err) => {
              hookDiagnostics.dalErrorsCaught++;
              hookDiagnostics.lastErrorMessage = err ? err.message : String(err);
            });
        } catch (syncErr) {
          hookDiagnostics.dalErrorsCaught++;
          hookDiagnostics.lastErrorMessage = syncErr ? syncErr.message : String(syncErr);
        }
      }
      return res;
    };
    wrapped.__ilmMirrorHooked = true;
    return wrapped;
  }

  // Passive non-intrusive hook onto window.saveState (isolated in try/catch)
  function installPassiveMirrorHook() {
    if (typeof window.saveState === "function" && !window.saveState.__ilmMirrorHooked) {
      const origSaveState = window.saveState;
      window.saveState = createSaveStateWrapper(origSaveState);
      hookDiagnostics.isHooked = true;
    }
  }

  window.IlmDAL = {
    getConfig: () => DAL_CONFIG,
    getStorageMode: () => DAL_CONFIG.storageMode,
     isMirrorEnabled: () => mirrorEnabled,
    setStorageMode,
    mirrorFromLegacy,
    projectSnapshotToMirrorDb,
    readIndexedDbPdfsMetadataReadOnly,
    getMirroredDb,
    getLastMirrorReport: () => lastMirrorReport,
    getLegacyStorageFingerprint,
    setCourseManualPauseInMirror,
    disableAndRemoveMirror,
    enableMirror,
    createSaveStateWrapper,
    installPassiveMirrorHook,
    getSaveStateHookDiagnostics: () => ({ ...hookDiagnostics }),
    _setSimulateErrorForTest: (flag) => { simulateErrorForTest = !!flag; }
  };

  if (!window.__ILM_MANUAL_INIT__) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        installPassiveMirrorHook();
        mirrorFromLegacy().catch(() => {});
      });
    } else {
      installPassiveMirrorHook();
      mirrorFromLegacy().catch(() => {});
    }
  }
})();
