// شاشة الاختبارات: وضع التدريب الفوري + محاكي الامتحان الحقيقي بمؤقت ولوحة أسئلة وتقدير أزهري
import { QUIZ } from "../data/quiz.js";
import { SUBJECTS, SUBJECT_MAP } from "../data/syllabus.js";
import {
  getState,
  isBookmarked,
  recordQuizAnswer,
  saveQuizResult,
  toggleBookmark,
} from "../state/store.js";
import { escHtml, formatTimer, getAzharGrade, shuffle } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

const LETTERS = ["أ", "ب", "ج", "د"];

export function renderQuiz(container, app, params = {}) {
  let mode = params.mode === "exam" ? "exam" : "practice";
  let timerHandle = null;

  // إعدادات التدريب الفوري
  let practiceSubject =
    params.subject === "mistakes" || (params.subject && SUBJECT_MAP[params.subject])
      ? params.subject
      : "all";
  let practiceSession = null;

  // إعدادات محاكي الامتحان الحقيقي
  let examScope = params.subject && SUBJECT_MAP[params.subject] ? params.subject : "all";
  let examCount = 15;
  let examMinutes = 25;
  let examSession = null;

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function startPractice(subj = practiceSubject, fixedItems = null) {
    stopTimer();
    practiceSubject = subj;
    const state = getState();
    let pool = fixedItems;
    if (!pool) {
      if (subj === "mistakes") {
        pool = QUIZ.filter((q) => state.wrongIds.includes(q.id));
      } else if (subj === "all") {
        pool = [...QUIZ];
      } else {
        pool = QUIZ.filter((q) => q.subject === subj);
      }
      pool = shuffle(pool);
    }
    if (params.id && !fixedItems) {
      const targetIdx = pool.findIndex((q) => q.id === params.id);
      if (targetIdx > 0) {
        const [target] = pool.splice(targetIdx, 1);
        pool.unshift(target);
      }
      params.id = null;
    }
    practiceSession = {
      items: pool,
      idx: 0,
      answers: {},
      correct: 0,
      finished: false,
    };
    draw();
  }

  function startExam(fixedItems = null) {
    stopTimer();
    let pool = fixedItems;
    if (!pool) {
      const raw =
        examScope === "all" ? [...QUIZ] : QUIZ.filter((q) => q.subject === examScope);
      const mixed = shuffle(raw);
      pool = examCount === 0 ? mixed : mixed.slice(0, Math.min(examCount, mixed.length));
    }
    const durationSec = examMinutes > 0 ? examMinutes * 60 : 0;
    examSession = {
      label:
        examScope === "all"
          ? `امتحان شامل (${pool.length} سؤالاً)`
          : `امتحان ${SUBJECT_MAP[examScope]?.name || examScope} (${pool.length} سؤالاً)`,
      items: pool,
      idx: 0,
      answers: {},
      flags: {},
      durationSec,
      remainingSec: durationSec,
      startedAt: Date.now(),
      finished: false,
      result: null,
    };
    if (durationSec > 0) {
      timerHandle = setInterval(() => {
        if (!examSession || examSession.finished) {
          stopTimer();
          return;
        }
        examSession.remainingSec -= 1;
        const timerEl = container.querySelector("#examTimerEl");
        if (timerEl) {
          timerEl.textContent = `الوقت المتبقي: ${formatTimer(examSession.remainingSec)}`;
          timerEl.classList.toggle("urgent", examSession.remainingSec <= 120);
        }
        if (examSession.remainingSec <= 0) {
          app.showToast("انتهى وقت الامتحان، وجرى تسليم الإجابات تلقائياً.");
          submitExam();
        }
      }, 1000);
    }
    draw();
  }

  function submitExam() {
    if (!examSession || examSession.finished) return;
    stopTimer();
    examSession.finished = true;
    const elapsedSec = Math.max(1, Math.round((Date.now() - examSession.startedAt) / 1000));
    let score = 0;
    const bySubj = {};
    const wrongItems = [];

    examSession.items.forEach((q) => {
      const picked = examSession.answers[q.id];
      const ok = picked === q.ans;
      if (ok) score += 1;
      else wrongItems.push(q);
      recordQuizAnswer(q.id, ok);
      if (!bySubj[q.subject]) bySubj[q.subject] = { correct: 0, total: 0 };
      bySubj[q.subject].total += 1;
      if (ok) bySubj[q.subject].correct += 1;
    });

    const total = examSession.items.length;
    const pct = total ? Math.round((score / total) * 100) : 0;
    examSession.result = { score, total, pct, elapsedSec, bySubj, wrongItems };

    saveQuizResult({
      label: examSession.label,
      subject: examScope,
      score,
      total,
      pct,
      elapsedSec,
    });
    draw();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function drawHeader() {
    return `
      <header class="page-head">
        <div>
          <h1>الاختبارات ومحاكي الامتحان</h1>
          <p class="page-subtitle">بنك الأسئلة يضم ${QUIZ.length} سؤال اختيار من متعدد وفق المقرر الرسمي فقط</p>
        </div>
        <div class="mode-switch" role="tablist" aria-label="اختر نمط الاختبار">
          <button type="button" class="mode-btn ${mode === "practice" ? "active" : ""}" id="modePracticeBtn">التدريب الفوري</button>
          <button type="button" class="mode-btn ${mode === "exam" ? "active" : ""}" id="modeExamBtn">محاكي الامتحان الحقيقي</button>
        </div>
      </header>
    `;
  }

  function drawPracticeSetup() {
    const state = getState();
    const mistakesCount = state.wrongIds.filter((id) => QUIZ.some((q) => q.id === id)).length;

    return `
      <section class="quiz-panel">
        <div>
          <h2>اختر نطاق التدريب الفوري</h2>
          <p class="page-subtitle">تظهر الإجابة الصحيحة مع الشرح والتعليل مباشرة بعد كل سؤال.</p>
        </div>
        <div class="subjects-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
          <button type="button" class="subject-card" style="text-align:right; cursor:pointer;" data-start-practice="all">
            <h3>جميع المواد (مختلط)</h3>
            <p class="subject-book">${QUIZ.length} سؤالاً شاملاً</p>
          </button>
          ${SUBJECTS.map((s) => {
            const cnt = QUIZ.filter((q) => q.subject === s.id).length;
            return `
              <button type="button" class="subject-card" style="text-align:right; cursor:pointer;" data-start-practice="${s.id}">
                <h3>${escHtml(s.name)}</h3>
                <p class="subject-book">${cnt} سؤالاً</p>
              </button>
            `;
          }).join("")}
          <button type="button" class="subject-card" style="text-align:right; cursor:pointer;" data-start-practice="mistakes" ${mistakesCount === 0 ? "disabled" : ""}>
            <h3>بنك أخطائي</h3>
            <p class="subject-book">${mistakesCount > 0 ? `${mistakesCount} سؤالاً للمراجعة` : "لا توجد أخطاء حالياً"}</p>
          </button>
        </div>
      </section>
    `;
  }

  function drawPracticeActive() {
    const s = practiceSession;
    if (!s.items.length) {
      return `
        <div class="empty-state">
          <h3>لا توجد أسئلة في هذا النطاق</h3>
          <p>يمكنك اختيار مادة أخرى أو بدء اختبار شامل.</p>
          <button type="button" class="btn btn-sm btn-secondary" id="practiceBackBtn">العودة للقائمة</button>
        </div>
      `;
    }
    if (s.finished) {
      const pct = Math.round((s.correct / s.items.length) * 100);
      const grade = getAzharGrade(pct);
      return `
        <section class="quiz-panel">
          <div class="grade-certificate">
            <span class="tag tag-info">نتيجة التدريب الفوري</span>
            <div class="grade-label">${escHtml(grade.label)}</div>
            <div class="grade-score">${s.correct} من ${s.items.length} (${pct}٪)</div>
            <p style="max-width:52ch; color:var(--text-soft);">${escHtml(grade.message)}</p>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">
              <button type="button" class="btn btn-primary" id="practiceRestartBtn">إعادة التدريب</button>
              <button type="button" class="btn btn-secondary" id="practiceBackBtn">اختيار مادة أخرى</button>
            </div>
          </div>
        </section>
      `;
    }

    const q = s.items[s.idx];
    const subj = SUBJECT_MAP[q.subject];
    const picked = s.answers[q.id];
    const answered = typeof picked === "number";
    const saved = isBookmarked("quiz", q.id);

    return `
      <section class="quiz-panel">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="tag">${s.idx + 1} / ${s.items.length}</span>
            <span class="tag tag-subj-${q.subject}">${escHtml(subj?.name || q.subject)}</span>
            <span class="tag tag-success">الصحيح: ${s.correct}</span>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-sm btn-ghost" id="quizSaveBtn">
              ${saved ? ICONS.bookmarkFill : ICONS.bookmark}
              <span>${saved ? "محفوظ" : "حفظ"}</span>
            </button>
            <button type="button" class="btn btn-sm btn-ghost" id="practiceBackBtn">خروج</button>
          </div>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round(((s.idx + (answered ? 1 : 0)) / s.items.length) * 100)}%;"></div>
        </div>

        <div class="quiz-question-box">
          ${q.ar ? `<span class="quiz-q-term">${escHtml(q.ar)}</span>` : ""}
          <h2 class="quiz-q-text">${escHtml(q.q)}</h2>
        </div>

        <div class="quiz-options">
          ${q.opts
            .map((opt, i) => {
              let cls = "";
              if (answered) {
                if (i === q.ans) cls = "correct";
                else if (i === picked) cls = "wrong";
              }
              return `
                <button type="button" class="quiz-option ${cls}" data-practice-opt="${i}" ${answered ? "disabled" : ""}>
                  <span class="opt-letter">${LETTERS[i]}</span>
                  <span>${escHtml(opt)}</span>
                </button>
              `;
            })
            .join("")}
        </div>

        ${
          answered
            ? `
              <div class="quiz-exp">
                <strong>${picked === q.ans ? "أحسنت — إجابة صحيحة!" : "تنبيه — راجع الصواب:"}</strong>
                <div>${escHtml(q.exp)}</div>
              </div>
              <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="btn btn-primary" id="practiceNextBtn">
                  <span>${s.idx + 1 < s.items.length ? "السؤال التالي" : "عرض النتيجة النهائية"}</span>
                  ${ICONS.arrowLeft}
                </button>
              </div>
            `
            : ""
        }
      </section>
    `;
  }

  function drawExamSetup() {
    const scopePoolSize =
      examScope === "all" ? QUIZ.length : QUIZ.filter((q) => q.subject === examScope).length;

    return `
      <section class="quiz-panel">
        <div>
          <h2>إعداد محاكي الامتحان الحقيقي</h2>
          <p class="page-subtitle">جرّب أجواء اللجنة بمؤقت زمني، ولوحة للتنقل بين الأسئلة، وتصحيح شامل بتقدير أزهري في النهاية.</p>
        </div>

        <div class="setup-grid">
          <div class="field">
            <label for="examScopeSelect">نطاق الامتحان</label>
            <select id="examScopeSelect" class="select">
              <option value="all" ${examScope === "all" ? "selected" : ""}>امتحان شامل للمواد الخمس (${QUIZ.length} سؤالاً)</option>
              ${SUBJECTS.map((s) => {
                const cnt = QUIZ.filter((q) => q.subject === s.id).length;
                return `<option value="${s.id}" ${examScope === s.id ? "selected" : ""}>${escHtml(s.name)} (${cnt} سؤالاً)</option>`;
              }).join("")}
            </select>
          </div>

          <div class="field">
            <label for="examCountSelect">عدد الأسئلة</label>
            <select id="examCountSelect" class="select">
              <option value="10" ${examCount === 10 ? "selected" : ""}>10 أسئلة (سريع)</option>
              <option value="15" ${examCount === 15 ? "selected" : ""}>15 سؤالاً (متوازن)</option>
              <option value="20" ${examCount === 20 ? "selected" : ""}>20 سؤالاً (شامل)</option>
              <option value="0" ${examCount === 0 ? "selected" : ""}>الكل (${scopePoolSize} سؤالاً)</option>
            </select>
          </div>

          <div class="field">
            <label for="examMinutesSelect">المدة الزمنية</label>
            <select id="examMinutesSelect" class="select">
              <option value="15" ${examMinutes === 15 ? "selected" : ""}>15 دقيقة</option>
              <option value="25" ${examMinutes === 25 ? "selected" : ""}>25 دقيقة</option>
              <option value="40" ${examMinutes === 40 ? "selected" : ""}>40 دقيقة</option>
              <option value="0" ${examMinutes === 0 ? "selected" : ""}>وقت مفتوح بلا مؤقت</option>
            </select>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-start;">
          <button type="button" class="btn btn-gold" id="examStartBtn">
            ${ICONS.exam}
            <span>بدء الامتحان الآن</span>
          </button>
        </div>
      </section>
    `;
  }

  function drawExamActive() {
    const es = examSession;
    const q = es.items[es.idx];
    const subj = SUBJECT_MAP[q.subject];
    const picked = es.answers[q.id];
    const flagged = Boolean(es.flags[q.id]);
    const answeredCount = Object.keys(es.answers).length;

    return `
      <div class="view-stack">
        <div class="exam-topbar">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <strong>${escHtml(es.label)}</strong>
            <span class="tag">مُجاب: ${answeredCount}/${es.items.length}</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${
              es.durationSec > 0
                ? `<span class="exam-timer ${es.remainingSec <= 120 ? "urgent" : ""}" id="examTimerEl">الوقت المتبقي: ${formatTimer(es.remainingSec)}</span>`
                : `<span class="tag tag-info">وقت مفتوح</span>`
            }
            <button type="button" class="btn btn-sm btn-primary" id="examSubmitTopBtn">تسليم الامتحان</button>
          </div>
        </div>

        <section class="quiz-panel">
          <div class="exam-palette" aria-label="لوحة أرقام الأسئلة">
            ${es.items
              .map((item, i) => {
                const classes = ["palette-dot"];
                if (item.id in es.answers) classes.push("answered");
                if (es.flags[item.id]) classes.push("flagged");
                if (i === es.idx) classes.push("current");
                return `<button type="button" class="${classes.join(" ")}" data-exam-jump="${i}" aria-label="الانتقال إلى السؤال ${i + 1}">${i + 1}</button>`;
              })
              .join("")}
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="tag">السؤال ${es.idx + 1} من ${es.items.length}</span>
              <span class="tag tag-subj-${q.subject}">${escHtml(subj?.name || q.subject)}</span>
            </div>
            <button type="button" class="btn btn-sm ${flagged ? "btn-gold" : "btn-secondary"}" id="examFlagBtn">
              ${ICONS.flag}
              <span>${flagged ? "مُعلَّم للمراجعة" : "علّم السؤال للمراجعة"}</span>
            </button>
          </div>

          <div class="quiz-question-box">
            ${q.ar ? `<span class="quiz-q-term">${escHtml(q.ar)}</span>` : ""}
            <h2 class="quiz-q-text">${escHtml(q.q)}</h2>
          </div>

          <div class="quiz-options">
            ${q.opts
              .map(
                (opt, i) => `
                  <button type="button" class="quiz-option ${picked === i ? "selected" : ""}" data-exam-opt="${i}">
                    <span class="opt-letter">${LETTERS[i]}</span>
                    <span>${escHtml(opt)}</span>
                  </button>
                `
              )
              .join("")}
          </div>

          <div class="fc-nav-row" style="padding-top:6px;">
            <button type="button" class="btn btn-secondary" id="examPrevBtn" ${es.idx === 0 ? "disabled" : ""}>
              ${ICONS.arrowRight}
              <span>السؤال السابق</span>
            </button>
            ${
              es.idx + 1 < es.items.length
                ? `<button type="button" class="btn btn-primary" id="examNextBtn"><span>السؤال التالي</span>${ICONS.arrowLeft}</button>`
                : `<button type="button" class="btn btn-gold" id="examSubmitBottomBtn">تسليم الامتحان وعرض النتيجة</button>`
            }
          </div>
        </section>
      </div>
    `;
  }

  function drawExamResults() {
    const es = examSession;
    const r = es.result;
    const grade = getAzharGrade(r.pct);

    return `
      <div class="view-stack">
        <section class="grade-certificate">
          <span class="tag tag-info">كشف نتيجة الامتحان التجريبي</span>
          <div class="grade-label">التقدير: ${escHtml(grade.label)}</div>
          <div class="grade-score">${r.score} من ${r.total} درجة (${r.pct}٪)</div>
          <p style="color:var(--muted); font-size:0.9rem;">الوقت المستغرق: ${formatTimer(r.elapsedSec)} · ${escHtml(es.label)}</p>
          <p style="max-width:56ch; color:var(--text-soft);">${escHtml(grade.message)}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
            ${
              r.wrongItems.length
                ? `<button type="button" class="btn btn-gold" id="examRetryWrongBtn">إعادة حل الأخطاء فقط (${r.wrongItems.length})</button>`
                : ""
            }
            <button type="button" class="btn btn-primary" id="examNewBtn">بدء امتحان جديد</button>
          </div>
        </section>

        <section class="quiz-panel">
          <h2>التحليل حسب المادة</h2>
          <div class="subjects-grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
            ${Object.entries(r.bySubj)
              .map(([sid, st]) => {
                const spct = Math.round((st.correct / st.total) * 100);
                return `
                  <div class="rubric-box">
                    <div class="rubric-head">
                      <span>${escHtml(SUBJECT_MAP[sid]?.name || sid)}</span>
                      <span>${spct}٪</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${spct}%;"></div>
                    </div>
                    <span class="text-xs" style="color:var(--muted);">${st.correct} من ${st.total} صحيح</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>

        <section class="quiz-panel">
          <h2>مراجعة الإجابات والتعليل</h2>
          <div class="review-list">
            ${es.items
              .map((q, i) => {
                const picked = es.answers[q.id];
                const ok = picked === q.ans;
                return `
                  <article class="review-item ${ok ? "ok" : "bad"}">
                    <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                      <strong>${i + 1}. ${escHtml(q.q)}</strong>
                      <span class="tag ${ok ? "tag-success" : "tag-errata"}">${ok ? "صحيح" : "خطأ"}</span>
                    </div>
                    <div style="font-size:0.9rem;">
                      <strong>إجابتك:</strong> ${typeof picked === "number" ? escHtml(q.opts[picked]) : "لم يُجب عن السؤال"}
                    </div>
                    ${
                      !ok
                        ? `<div style="font-size:0.9rem; color:var(--success);"><strong>الصواب:</strong> ${escHtml(q.opts[q.ans])}</div>`
                        : ""
                    }
                    <div style="font-size:0.88rem; color:var(--text-soft);"><strong>التعليل:</strong> ${escHtml(q.exp)}</div>
                  </article>
                `;
              })
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  function confirmSubmitExam() {
    if (!examSession) return;
    const unanswered = examSession.items.length - Object.keys(examSession.answers).length;
    if (unanswered > 0) {
      app.showConfirmModal({
        title: "تأكيد تسليم الامتحان",
        message: `بقي لديك ${unanswered} سؤالاً لم تُجب عنها بعد. هل تريد تسليم الامتحان الآن؟`,
        confirmLabel: "نعم، سلّم الامتحان",
        onConfirm: submitExam,
      });
    } else {
      submitExam();
    }
  }

  function draw() {
    let body = "";
    if (mode === "practice") {
      body = practiceSession ? drawPracticeActive() : drawPracticeSetup();
    } else {
      if (!examSession) body = drawExamSetup();
      else if (examSession.finished) body = drawExamResults();
      else body = drawExamActive();
    }

    container.innerHTML = `<div class="view-stack">${drawHeader()}${body}</div>`;

    container.querySelector("#modePracticeBtn")?.addEventListener("click", () => {
      if (examSession && !examSession.finished) {
        app.showConfirmModal({
          title: "مغادرة الامتحان الحالي",
          message: "هل تريد الخروج من الامتحان الجاري والانتقال إلى التدريب الفوري؟",
          confirmLabel: "نعم، انتقل",
          onConfirm: () => {
            stopTimer();
            examSession = null;
            mode = "practice";
            draw();
          },
        });
        return;
      }
      stopTimer();
      mode = "practice";
      draw();
    });

    container.querySelector("#modeExamBtn")?.addEventListener("click", () => {
      mode = "exam";
      draw();
    });

    // أحداث التدريب الفوري
    container.querySelectorAll("[data-start-practice]").forEach((btn) => {
      btn.addEventListener("click", () => startPractice(btn.dataset.startPractice));
    });

    container.querySelector("#practiceBackBtn")?.addEventListener("click", () => {
      practiceSession = null;
      draw();
    });

    container.querySelector("#practiceRestartBtn")?.addEventListener("click", () => {
      startPractice(practiceSubject);
    });

    container.querySelector("#quizSaveBtn")?.addEventListener("click", () => {
      const q = practiceSession?.items[practiceSession.idx];
      if (!q) return;
      const saved = toggleBookmark("quiz", q.id);
      app.showToast(saved ? "حُفظ السؤال للمراجعة." : "أُزيل السؤال من المحفوظات.");
      draw();
    });

    container.querySelectorAll("[data-practice-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = practiceSession;
        const q = s.items[s.idx];
        if (q.id in s.answers) return;
        const pick = Number(btn.dataset.practiceOpt);
        s.answers[q.id] = pick;
        const ok = pick === q.ans;
        if (ok) s.correct += 1;
        recordQuizAnswer(q.id, ok);
        draw();
      });
    });

    container.querySelector("#practiceNextBtn")?.addEventListener("click", () => {
      if (!practiceSession) return;
      if (practiceSession.idx + 1 < practiceSession.items.length) {
        practiceSession.idx += 1;
      } else {
        practiceSession.finished = true;
      }
      draw();
    });

    // أحداث إعداد الامتحان
    container.querySelector("#examScopeSelect")?.addEventListener("change", (e) => {
      examScope = e.target.value;
      draw();
    });
    container.querySelector("#examCountSelect")?.addEventListener("change", (e) => {
      examCount = Number(e.target.value);
    });
    container.querySelector("#examMinutesSelect")?.addEventListener("change", (e) => {
      examMinutes = Number(e.target.value);
    });
    container.querySelector("#examStartBtn")?.addEventListener("click", () => startExam());

    // أحداث الامتحان الجاري
    container.querySelectorAll("[data-exam-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        examSession.idx = Number(btn.dataset.examJump);
        draw();
      });
    });

    container.querySelectorAll("[data-exam-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = examSession.items[examSession.idx];
        examSession.answers[q.id] = Number(btn.dataset.examOpt);
        draw();
      });
    });

    container.querySelector("#examFlagBtn")?.addEventListener("click", () => {
      const q = examSession.items[examSession.idx];
      if (examSession.flags[q.id]) delete examSession.flags[q.id];
      else examSession.flags[q.id] = true;
      draw();
    });

    container.querySelector("#examPrevBtn")?.addEventListener("click", () => {
      if (examSession.idx > 0) {
        examSession.idx -= 1;
        draw();
      }
    });

    container.querySelector("#examNextBtn")?.addEventListener("click", () => {
      if (examSession.idx + 1 < examSession.items.length) {
        examSession.idx += 1;
        draw();
      }
    });

    container.querySelector("#examSubmitTopBtn")?.addEventListener("click", confirmSubmitExam);
    container.querySelector("#examSubmitBottomBtn")?.addEventListener("click", confirmSubmitExam);

    container.querySelector("#examNewBtn")?.addEventListener("click", () => {
      examSession = null;
      draw();
    });

    container.querySelector("#examRetryWrongBtn")?.addEventListener("click", () => {
      const wrong = examSession?.result?.wrongItems || [];
      if (!wrong.length) return;
      startExam(shuffle(wrong));
    });
  }

  // إذا أُرسل رابط عميق مباشرة لسؤال معين نفتح التدريب الفوري عليه
  if (params.id || (params.mode === "practice" && params.subject)) {
    startPractice(practiceSubject);
  } else {
    draw();
  }

  return {
    destroy() {
      stopTimer();
    },
  };
}
