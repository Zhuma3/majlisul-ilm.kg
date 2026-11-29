(function () {
      const STORAGE_KEY = "ajurumiyah_academy_v1";

      const DEFAULT_STATE = {
        theme: "dark",
        showServerNote: true,
        showLegend: true,
        activeView: "dashboard",
        activeModuleId: "m01",
        activeTab: "rule",
        modules: {}
      };

      let appState = loadState();
      let manifest = null;
      const loadedModules = new Map();
      let loadError = null;
      let selectedModelWord = {};
      let irabSelection = {};
      let timerState = { running: false, secondsLeft: 45 * 60, intervalId: null, sessionLabel: "" };
      let notesDrawerOpen = false;
      let spacedReviewDismissed = {};

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return structuredClone(DEFAULT_STATE);
          const parsed = JSON.parse(raw);
          return {
            ...structuredClone(DEFAULT_STATE),
            ...parsed,
            modules: parsed && typeof parsed.modules === "object" ? parsed.modules : {}
          };
        } catch {
          return structuredClone(DEFAULT_STATE);
        }
      }

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        } catch (err) {
          console.error("Failed to save localStorage:", err);
        }
      }

      function getModState(modId) {
        if (!appState.modules[modId]) {
          appState.modules[modId] = {
            sessions: {},
            drills: {},
            recall: {},
            reviewAck: {},
            notes: ""
          };
        }
        const m = appState.modules[modId];
        m.sessions = m.sessions || {};
        m.drills = m.drills || {};
        m.recall = m.recall || {};
        m.reviewAck = m.reviewAck || {};
        m.notes = typeof m.notes === "string" ? m.notes : "";
        return m;
      }

      function esc(val) {
        return String(val ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function applyTheme() {
        const theme = appState.theme === "light" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", theme);
        const btn = document.getElementById("themeToggleBtn");
        if (btn) {
          btn.textContent = theme === "dark" ? "☀ فاتح" : "🌙 داكن";
        }
      }

      const AR_LABELS = {
        "ism": "اِسْم",
        "fi'l": "فِعْل",
        "harf": "حَرْف",
        "raf'": "الرَّفْعُ",
        "nasb": "النَّصْبُ",
        "khafd": "الْخَفْضُ",
        "jazm": "الْجَزْمُ",
        "damma": "الضَّمَّةُ",
        "fatha": "الْفَتْحَةُ",
        "kasra": "الْكَسْرَةُ",
        "sukun": "السُّكُونُ",
        "waw": "الْوَاوُ",
        "alif": "الْأَلِفُ",
        "ya'": "الْيَاءُ",
        "nun": "النُّونُ",
        "hadhf": "الْحَذْفُ"
      };

      const LEGACY_ROLE_AR = {
        "fa'il": "فَاعِلٌ",
        "na'ib al-fa'il": "نَائِبُ الْفَاعِلِ",
        "maf'ul bihi": "مَفْعُولٌ بِهِ",
        "maf'ul mutlaq": "مَفْعُولٌ مُطْلَقٌ",
        "maf'ul min ajlihi": "مَفْعُولٌ مِنْ أَجْلِهِ",
        "maf'ul ma'ahu": "مَفْعُولٌ مَعَهُ",
        "zarf zaman": "ظَرْفُ زَمَانٍ",
        "zarf makan": "ظَرْفُ مَكَانٍ",
        "mubtada'": "مُبْتَدَأٌ",
        "khabar": "خَبَرٌ",
        "ism kana": "اسْمُ كَانَ",
        "khabar kana": "خَبَرُ كَانَ",
        "ism inna": "اسْمُ إِنَّ",
        "khabar inna": "خَبَرُ إِنَّ",
        "hal": "حَالٌ",
        "tamyiz": "تَمْيِيزٌ",
        "mustathna": "مُسْتَثْنًى",
        "ism la": "اسْمُ لَا",
        "munada": "مُنَادًى",
        "majrur": "مَجْرُورٌ",
        "mudaf ilayhi": "مُضَافٌ إِلَيْهِ",
        "na't": "نَعْتٌ",
        "ma'tuf": "مَعْطُوفٌ",
        "tawkid": "تَوْكِيدٌ",
        "badal": "بَدَلٌ",
        "fi'l mudari'": "فِعْلٌ مُضَارِعٌ",
        "verb": "فِعْلٌ"
      };

      function arLabel(val) {
        if (!val) return "—";
        return AR_LABELS[val] || LEGACY_ROLE_AR[val] || val;
      }

      function formatReviewRange(pullFrom) {
        if (!Array.isArray(pullFrom) || !pullFrom.length) return "";
        const nums = pullFrom
          .map((id) => {
            const m = loadedModules.get(id);
            if (m && typeof m.number === "number") return m.number;
            const match = String(id).match(/\d+/);
            return match ? parseInt(match[0], 10) : null;
          })
          .filter((n) => n !== null)
          .sort((a, b) => a - b);
        if (!nums.length) return pullFrom.join("، ");
        if (nums.length === 1) return `الوحدة ${nums[0]}`;
        const isContiguous = nums.every((n, i) => i === 0 || n === nums[i - 1] + 1);
        if (isContiguous) return `الوحدات ${nums[0]}–${nums[nums.length - 1]}`;
        return `الوحدات ${nums.join("، ")}`;
      }

      function isArText(str) {
        return /[\u0600-\u06FF]/.test(String(str || ""));
      }

      function textDirClass(str) {
        return isArText(str) ? "ar" : "en";
      }

      function getCaseClass(caseVal) {
        if (!caseVal) return "";
        const c = caseVal.toLowerCase();
        if (c.includes("raf")) return "c-raf";
        if (c.includes("nasb")) return "c-nasb";
        if (c.includes("khafd") || c.includes("jarr")) return "c-khafd";
        if (c.includes("jazm")) return "c-jazm";
        return "";
      }

      function getTypeClass(typeVal) {
        if (!typeVal) return "";
        const t = typeVal.toLowerCase();
        if (t === "ism") return "c-ism";
        if (t.startsWith("fi")) return "c-fil";
        if (t === "harf") return "c-harf";
        return "";
      }

      function calcModuleProgress(modData) {
        if (!modData) return { done: 0, total: 0, pct: 0, sessionsDone: 0, drillsDone: 0, recallDone: 0 };
        const ms = getModState(modData.id);
        const sessions = modData.sessions || [];
        const drills = (modData.tabs && modData.tabs.drills) || [];
        const recall = modData.recall || [];

        const sessionsDone = sessions.filter((s) => !!ms.sessions[s.id]).length;
        const drillsDone = drills.filter((d) => !!(ms.drills[d.id] && ms.drills[d.id].completed)).length;
        const recallDone = recall.filter((_, idx) => !!ms.recall[String(idx)]).length;

        const done = sessionsDone + drillsDone + recallDone;
        const total = sessions.length + drills.length + recall.length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        return { done, total, pct, sessionsDone, drillsDone, recallDone };
      }

      function calcOverallProgress() {
        const totalSlots = manifest ? manifest.modules.length : 12;
        let sumPct = 0;
        let totalSessionsDone = 0;
        let totalDrillsDone = 0;
        let totalRecallDone = 0;

        if (manifest) {
          for (const meta of manifest.modules) {
            const mod = loadedModules.get(meta.id);
            if (mod) {
              const p = calcModuleProgress(mod);
              sumPct += p.pct;
              totalSessionsDone += p.sessionsDone;
              totalDrillsDone += p.drillsDone;
              totalRecallDone += p.recallDone;
            }
          }
        }
        const loadedCount = loadedModules.size;
        const curriculumPct = Math.round(sumPct / totalSlots);
        const activePct = loadedCount > 0 ? Math.round(sumPct / loadedCount) : 0;
        return { curriculumPct, activePct, loadedCount, totalSlots, totalSessionsDone, totalDrillsDone, totalRecallDone };
      }

      function renderRing(pct, size = 58, stroke = 5.5) {
        const r = (size - stroke) / 2;
        const circ = 2 * Math.PI * r;
        const offset = circ - (Math.min(100, Math.max(0, pct)) / 100) * circ;
        return `
          <div class="ring-wrap" style="width:${size}px;height:${size}px">
            <svg class="ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
              <circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"></circle>
              <circle
                class="ring-fill"
                cx="${size / 2}"
                cy="${size / 2}"
                r="${r}"
                stroke-width="${stroke}"
                stroke-dasharray="${circ.toFixed(2)}"
                stroke-dashoffset="${offset.toFixed(2)}"
              ></circle>
            </svg>
            <span class="ring-label">${pct}%</span>
          </div>
        `;
      }

      function renderLegend() {
        const open = appState.showLegend !== false;
        return `
          <section class="legend-card">
            <div class="legend-header" id="toggleLegendBtn">
              <div>
                <span class="ar" style="font-weight:700;font-size:1rem;">دليل ألوان الإعراب والأقسام</span>
              </div>
              <span class="btn btn-sm">${open ? "إخفاء" : "إظهار"}</span>
            </div>
            ${open ? `
              <div class="legend-grid">
                <span class="legend-item c-raf"><span class="dot" style="background:var(--raf)"></span><span><strong>الرَّفْعُ</strong> · فاعل / مبتدأ / خبر</span></span>
                <span class="legend-item c-nasb"><span class="dot" style="background:var(--nasb)"></span><span><strong>النَّصْبُ</strong> · مفعول به / منصوب</span></span>
                <span class="legend-item c-khafd"><span class="dot" style="background:var(--khafd)"></span><span><strong>الْخَفْضُ</strong> · مجرور / مضاف إليه</span></span>
                <span class="legend-item c-jazm"><span class="dot" style="background:var(--jazm)"></span><span><strong>الْجَزْمُ</strong> · مضارع مجزوم</span></span>
                <span class="legend-item c-ism"><span class="dot" style="background:var(--ism)"></span><span><strong>اِسْم</strong></span></span>
                <span class="legend-item c-fil"><span class="dot" style="background:var(--fil)"></span><span><strong>فِعْل</strong></span></span>
                <span class="legend-item c-harf"><span class="dot" style="background:var(--harf)"></span><span><strong>حَرْف</strong></span></span>
              </div>
            ` : ""}
          </section>
        `;
      }

      function renderServerBanner() {
        const isFileProto = window.location.protocol === "file:";
        if (!loadError && !appState.showServerNote && !isFileProto) return "";
        const isAlert = Boolean(loadError || isFileProto);
        return `
          <div class="server-banner ${isAlert ? "alert" : ""}">
            <div class="ar" style="flex:1;min-width:240px;">
              ${isAlert
                ? `<strong>مطلوب خادم محلي لـ <code class="en-inline">fetch()</code>:</strong> فتح الملف عبر <code class="en-inline">file://</code> يمنع تحميل الوحدات. شغّل:`
                : `<strong>ملاحظة الخادم المحلي:</strong> تُحمَّل الوحدات عبر <code class="en-inline">fetch()</code> من <code class="en-inline">data/modules/*.json</code>:`}
              <span class="code-chip" style="margin-inline-start:6px;">python3 -m http.server 8000</span>
            </div>
            ${!isAlert ? `<button class="btn btn-sm" id="dismissServerNoteBtn" type="button">إخفاء</button>` : ""}
          </div>
        `;
      }

      function renderDashboard() {
        const overall = calcOverallProgress();
        const activeMeta = manifest.modules.find((m) => m.id === appState.activeModuleId && loadedModules.has(m.id))
          || manifest.modules.find((m) => loadedModules.has(m.id));

        const phasesHtml = manifest.phases.map((phase) => {
          const cards = manifest.modules
            .filter((m) => m.phase === phase.phase)
            .map((meta) => {
              const mod = loadedModules.get(meta.id);
              const isAvailable = meta.available && Boolean(mod);
              if (!isAvailable) {
                return `
                  <article class="module-card locked" aria-disabled="true">
                    <div class="module-card-top">
                      <div>
                        <span class="badge">الوحدة ${meta.number} · 🔒 مقفلة</span>
                        <h3 class="ar" style="margin:8px 0 2px;font-size:1.18rem;">${esc(meta.title.ar)}</h3>
                        <p class="en muted" style="margin:0;font-size:0.78rem;">${esc(meta.title.en)}</p>
                      </div>
                      ${renderRing(0, 52, 5)}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;" class="muted">
                      <span class="ar">غير متاحة بعد</span>
                      <span class="ar">٣ × ٤٥ د</span>
                    </div>
                  </article>
                `;
              }

              const prog = calcModuleProgress(mod);
              const ms = getModState(mod.id);
              const dots = (mod.sessions || []).map((s) =>
                `<span class="session-dot ${ms.sessions[s.id] ? "done" : ""}" title="${esc(s.label)}"></span>`
              ).join("");
              const pullFrom = (mod.review && mod.review.pullFrom) || [];

              return `
                <article class="module-card active" data-open-module="${esc(mod.id)}" tabindex="0" role="button">
                  <div class="module-card-top">
                    <div>
                      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                        <span class="badge c-ism">الوحدة ${mod.number}</span>
                        ${pullFrom.length ? `<span class="badge">↻ مراجعة: ${esc(formatReviewRange(pullFrom))}</span>` : ""}
                      </div>
                      <h3 class="ar" style="margin:8px 0 2px;font-size:1.25rem;">${esc(mod.title.ar)}</h3>
                      <p class="en muted" style="margin:0;font-size:0.78rem;">${esc(mod.title.en)}</p>
                    </div>
                    ${renderRing(prog.pct, 56, 5)}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div class="session-dots" title="الجلسات المكتملة">
                      ${dots}
                      <span class="muted ar" style="font-size:0.78rem;margin-inline-start:4px;">${prog.sessionsDone}/${(mod.sessions || []).length} جلسات</span>
                    </div>
                    <span class="muted ar" style="font-size:0.78rem;">${prog.drillsDone}/${(mod.tabs.drills || []).length} تدريبات · ${prog.recallDone}/${(mod.recall || []).length} استذكار</span>
                  </div>
                </article>
              `;
            })
            .join("");

          return `
            <section class="phase-block">
              <div class="phase-header">
                <h2 class="ar" style="margin:0;font-size:1.28rem;">المرحلة ${phase.phase}: ${esc(phase.title.ar)}</h2>
                <span class="en muted" style="font-size:0.8rem;">Phase ${phase.phase} · ${esc(phase.title.en)}</span>
              </div>
              <div class="phase-grid">${cards}</div>
            </section>
          `;
        }).join("");

        return `
          ${renderServerBanner()}
          <section class="card hero">
            ${renderRing(overall.curriculumPct, 86, 7)}
            <div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                <h1 class="ar" style="margin:0;font-size:1.65rem;">مَتْنُ الْآجُرُّومِيَّةِ — لَوْحَةُ التَّقَدُّمِ</h1>
                <span class="badge">${overall.loadedCount} / ${overall.totalSlots} وحدة جاهزة</span>
              </div>
              <p class="ar muted" style="margin:4px 0 0;font-size:0.9rem;">
                منهج منظم في ٤ مراحل · متوسط الوحدات المتاحة: <strong>${overall.activePct}%</strong> · الإجمالي للمنهج: <strong>${overall.curriculumPct}%</strong>
              </p>
              <div class="hero-stats">
                <span class="stat-pill">📚 الجلسات: <strong>${overall.totalSessionsDone}</strong></span>
                <span class="stat-pill">✍️ التدريبات المتقنة: <strong>${overall.totalDrillsDone}</strong></span>
                <span class="stat-pill">🗣 الاستذكار المتقن: <strong>${overall.totalRecallDone}</strong></span>
              </div>
            </div>
            ${activeMeta ? `
              <button class="btn btn-primary" data-open-module="${esc(activeMeta.id)}" type="button">
                فتح الوحدة ${activeMeta.number} ←
              </button>
            ` : ""}
          </section>
          ${renderLegend()}
          ${phasesHtml}
        `;
      }

      function getPulledReviewItems(mod) {
        const pullIds = (mod.review && mod.review.pullFrom) || [];
        const items = [];
        for (const srcId of pullIds) {
          const srcMod = loadedModules.get(srcId);
          if (srcMod && Array.isArray(srcMod.recall)) {
            srcMod.recall.forEach((qa, idx) => {
              items.push({
                key: `${srcId}:${idx}`,
                srcId,
                srcNumber: srcMod.number,
                srcTitleAr: srcMod.title.ar,
                q: qa.q,
                a: qa.a
              });
            });
          }
        }
        return items;
      }

      function renderSpacedReview(mod) {
        const items = getPulledReviewItems(mod);
        if (!items.length || spacedReviewDismissed[mod.id]) return "";
        const ms = getModState(mod.id);
        const doneCount = items.filter((it) => !!ms.reviewAck[it.key]).length;

        return `
          <section class="card spaced-review-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <span class="badge">↻ مراجعة تراكمية · من: ${esc(formatReviewRange(mod.review.pullFrom))}</span>
                <h2 class="ar" style="margin:6px 0 2px;font-size:1.3rem;">مُرَاجَعَةٌ تَرَاكُمِيَّةٌ قَبْلَ الْبَدْءِ</h2>
                <p class="ar muted" style="margin:0;font-size:0.84rem;">استذكار من الوحدات السابقة (تمت مراجعة ${doneCount} من ${items.length}).</p>
              </div>
              <button class="btn btn-sm" id="dismissReviewBtn" type="button">إخفاء المراجعة</button>
            </div>
            <div class="stack" style="margin-top:12px;gap:10px;">
              ${items.map((it) => {
                const checked = !!ms.reviewAck[it.key];
                return `
                  <div class="recall-item">
                    <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
                      <span class="badge">من الوحدة ${it.srcNumber} · <span class="ar">${esc(it.srcTitleAr)}</span></span>
                      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:0.82rem;">
                        <input type="checkbox" data-review-ack="${esc(it.key)}" ${checked ? "checked" : ""} />
                        <span>تمت المراجعة</span>
                      </label>
                    </div>
                    <div class="${textDirClass(it.q)}" style="font-weight:600;">${esc(it.q)}</div>
                    <details>
                      <summary style="cursor:pointer;color:var(--accent);font-size:0.84rem;font-weight:600;">إظهار الإجابة</summary>
                      <div class="${textDirClass(it.a)}" style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border);">${esc(it.a)}</div>
                    </details>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }

      function renderRuleTab(mod) {
        const rule = mod.tabs.rule;
        const ms = getModState(mod.id);
        const recall = mod.recall || [];

        return `
          <div class="stack">
            <section class="card stack">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <h3 class="ar" style="margin:0;font-size:1.25rem;">نَصُّ الْمَتْنِ</h3>
                <span class="badge">المتن مشكولًا بالكامل</span>
              </div>
              <div class="matn-box">
                ${(rule.matn || []).map((line, i) => `
                  <div class="matn-line ar-matn">
                    <span class="matn-num">${i + 1}.</span>
                    <span>${esc(line)}</span>
                  </div>
                `).join("")}
              </div>

              <div class="restatement-box">
                <div class="ar" style="font-size:0.82rem;font-weight:700;color:var(--accent);">خُلَاصَةُ الْقَاعِدَةِ</div>
                <div class="${textDirClass(rule.restatement)}" style="margin-top:4px;font-size:0.98rem;">${esc(rule.restatement)}</div>
              </div>
            </section>

            <section class="card stack">
              <h3 class="ar" style="margin:0;font-size:1.2rem;">الشُّرُوطُ وَالضَّوَابِطُ</h3>
              <div class="conditions-grid">
                ${(rule.conditions || []).map((c) => `
                  <div class="condition-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <span class="ar" style="font-size:1.22rem;font-weight:700;color:var(--accent-gold);">${esc(c.name)}</span>
                    </div>
                    <p class="${textDirClass(c.note)}" style="margin:6px 0 0;font-size:0.9rem;color:var(--text-soft);">${esc(c.note)}</p>
                  </div>
                `).join("")}
              </div>
            </section>

            <section class="card stack">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <h3 class="ar" style="margin:0;font-size:1.2rem;">الْعَامِلُ</h3>
                <span class="badge">${rule.governor ? "عامل ظاهر أو معنوي" : "لا عامل (تقسيم الكلمة)"}</span>
              </div>
              <div class="${rule.governor ? textDirClass(rule.governor) : "ar"}" style="font-size:0.94rem;padding:12px 14px;border-radius:var(--radius-md);background:var(--bg-subtle);border:1px solid var(--border);">
                ${rule.governor
                  ? esc(rule.governor)
                  : "لا يوجد عامل هنا — هذه الوحدة تأسس لتقسيم الكلام والكلمة قبل دراسة العوامل."}
              </div>
            </section>

            ${rule.contrast ? `
              <section class="card stack">
                <div>
                  <h3 class="${textDirClass(rule.contrast.title)}" style="margin:0;font-size:1.1rem;">${esc(rule.contrast.title)}</h3>
                </div>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        ${(rule.contrast.columns || []).map((col) => `<th class="${textDirClass(col)}">${esc(col)}</th>`).join("")}
                      </tr>
                    </thead>
                    <tbody>
                      ${(rule.contrast.rows || []).map((row) => `
                        <tr>
                          ${row.map((cell) => {
                            const hasArabic = isArText(cell);
                            return `<td class="${hasArabic ? "ar" : "en"}" style="${hasArabic ? "font-size:1.06rem;font-weight:600;" : ""}">${esc(cell)}</td>`;
                          }).join("")}
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              </section>
            ` : ""}

            <section class="card stack">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <h3 class="ar" style="margin:0;font-size:1.2rem;">الِاسْتِذْكَارُ الشَّفَوِيُّ</h3>
                <span class="badge">تم إتقان ${recall.filter((_, idx) => !!ms.recall[String(idx)]).length} من ${recall.length}</span>
              </div>
              ${recall.map((qa, idx) => {
                const mastered = !!ms.recall[String(idx)];
                return `
                  <div class="recall-item">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                      <span class="${textDirClass(qa.q)}" style="font-weight:600;">س${idx + 1}: ${esc(qa.q)}</span>
                      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:0.82rem;">
                        <input type="checkbox" data-recall-idx="${idx}" ${mastered ? "checked" : ""} />
                        <span>مُتْقَن</span>
                      </label>
                    </div>
                    <details>
                      <summary style="cursor:pointer;color:var(--accent);font-size:0.84rem;font-weight:600;">إظهار الإجابة</summary>
                      <div class="${textDirClass(qa.a)}" style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border);">${esc(qa.a)}</div>
                    </details>
                  </div>
                `;
              }).join("")}
            </section>
          </div>
        `;
      }

      function renderModelsTab(mod) {
        const models = mod.tabs.models || [];
        return `
          <div class="stack">
            ${models.map((model, mIdx) => {
              const selIdx = selectedModelWord[model.id];
              const words = model.words || [];
              const wordsToShow = typeof selIdx === "number" && words[selIdx]
                ? [{ word: words[selIdx], idx: selIdx }]
                : words.map((w, idx) => ({ word: w, idx }));

              return `
                <section class="card stack">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <span class="badge">النموذج ${mIdx + 1} · اضغط على الكلمة لعرض إعرابها</span>
                    ${typeof selIdx === "number"
                      ? `<button class="btn btn-sm" data-model-show-all="${esc(model.id)}" type="button">عرض جميع الكلمات</button>`
                      : `<span class="muted ar" style="font-size:0.8rem;">عرض جميع الكلمات (${words.length})</span>`}
                  </div>

                  <div class="sentence-strip">
                    ${words.map((w, idx) => {
                      const caseCls = getCaseClass(w.case);
                      const typeCls = getTypeClass(w.type);
                      const chipCls = caseCls || typeCls;
                      const isSel = selIdx === idx;
                      return `
                        <button
                          type="button"
                          class="word-chip ${chipCls} ${isSel ? "selected" : ""}"
                          data-model-id="${esc(model.id)}"
                          data-word-idx="${idx}"
                        >${esc(w.text)}</button>
                      `;
                    }).join("")}
                  </div>

                  <div class="words-detail-grid">
                    ${wordsToShow.map(({ word: w, idx }) => {
                      const caseCls = getCaseClass(w.case);
                      const typeCls = getTypeClass(w.type);
                      const isSel = selIdx === idx;
                      return `
                        <div class="word-card ${isSel ? "highlight" : ""}">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                            <span class="ar-matn" style="font-size:1.45rem;font-weight:700;">${esc(w.text)}</span>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;">
                              <span class="badge ${typeCls}">${esc(arLabel(w.type))}</span>
                              ${w.case ? `<span class="badge ${caseCls}">${esc(arLabel(w.case))}</span>` : `<span class="badge">مَبْنِيّ / غَيْرُ مُعْرَبٍ</span>`}
                            </div>
                          </div>
                          ${w.case ? `
                            <div class="irab-formula">
                              ${w.role ? `<strong>${esc(w.role)}</strong><span class="sep">+</span>` : ""}
                              <span class="badge ${caseCls}">${esc(arLabel(w.case))}</span>
                              <span class="sep">+</span>
                              <span>${esc(arLabel(w.sign))}</span>
                              ${w.reason ? `<span class="sep">←</span><span class="muted">${esc(w.reason)}</span>` : ""}
                            </div>
                          ` : ""}
                          <div class="kv-grid ar">
                            <span class="kv-label">الدليل:</span><span class="${textDirClass(w.proof)}">${esc(w.proof)}</span>
                            <span class="kv-label">الموقع:</span><span class="${textDirClass(w.role)}">${esc(w.role || "—")}</span>
                            <span class="kv-label">الحالة:</span><span>${esc(arLabel(w.case))}</span>
                            <span class="kv-label">العلامة:</span><span>${esc(arLabel(w.sign))}</span>
                            <span class="kv-label">السبب:</span><span class="${textDirClass(w.reason)}">${esc(w.reason || "—")}</span>
                          </div>
                        </div>
                      `;
                    }).join("")}
                  </div>

                  ${(model.notes && model.notes.length) ? `
                    <div class="restatement-box">
                      <div class="ar" style="font-size:0.82rem;font-weight:700;color:var(--accent);margin-bottom:4px;">فوائد وتنبيهات</div>
                      <ul class="ar" style="margin:0;padding-inline-start:18px;font-size:0.9rem;">
                        ${model.notes.map((n) => `<li class="${textDirClass(n)}">${esc(n)}</li>`).join("")}
                      </ul>
                    </div>
                  ` : ""}
                </section>
              `;
            }).join("")}
          </div>
        `;
      }

      function renderClassifyDrill(mod, drill, dState) {
        const selections = dState.selections || {};
        const proofs = dState.proofs || {};
        const hasProofOptions = Array.isArray(drill.proofOptions) && drill.proofOptions.length > 0;
        const checked = Boolean(dState.checked);

        return `
          <div class="card drill-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="badge c-ism">تدريب التصنيف</span>
              ${dState.completed ? `<span class="badge c-raf">✓ مكتمل</span>` : `<span class="badge">قيد الحل</span>`}
            </div>
            <div class="${textDirClass(drill.prompt)}" style="font-weight:600;">${esc(drill.prompt)}</div>
            <div class="sentence-strip">
              <span class="ar-matn" style="font-size:1.5rem;">${esc(drill.sentence)}</span>
            </div>

            <div class="stack" style="gap:10px;">
              ${(drill.items || []).map((item, idx) => {
                const chosen = selections[idx] || "";
                const chosenProof = proofs[idx] || "";
                const isLegacyProof = hasProofOptions && chosenProof && !drill.proofOptions.includes(chosenProof);
                const isTypeRight = chosen === item.answer;
                const isProofRight = chosenProof === item.proof;
                return `
                  <div class="classify-row">
                    <div class="ar-matn" style="font-size:1.4rem;font-weight:700;">${esc(item.word)}</div>
                    <div class="pill-group">
                      ${(drill.options || []).map((opt) => `
                        <button
                          type="button"
                          class="choice-pill ${chosen === opt ? "active" : ""}"
                          data-classify-pick="${esc(drill.id)}"
                          data-item-idx="${idx}"
                          data-opt="${esc(opt)}"
                        >${esc(arLabel(opt))}</button>
                      `).join("")}
                    </div>
                    <div>
                      ${hasProofOptions ? `
                        <select class="field-select" data-classify-proof="${esc(drill.id)}" data-item-idx="${idx}">
                          <option value="">اختر الدليل…</option>
                          ${isLegacyProof ? `<option value="${esc(chosenProof)}" selected disabled>إجابة محفوظة سابقة: ${esc(chosenProof)}</option>` : ""}
                          ${drill.proofOptions.map((p) => `<option value="${esc(p)}" ${chosenProof === p ? "selected" : ""}>${esc(p)}</option>`).join("")}
                        </select>
                        ${isLegacyProof ? `<div class="legacy-notice ar">هذه الإجابة محفوظة من نسخة سابقة؛ اختر الدليل العربي أعلاه أو اضغط «إعادة ضبط».</div>` : ""}
                        ${checked ? `
                          <div class="ar" style="margin-top:5px;font-size:0.86rem;line-height:1.8;color:${isTypeRight && isProofRight ? "var(--raf)" : "var(--jazm)"};">
                            النوع: ${isTypeRight ? "✓" : `✗ (${esc(arLabel(item.answer))})`} · الدليل: ${isProofRight ? "✓" : "✗"} <strong>${esc(item.proof)}</strong>
                          </div>
                        ` : ""}
                      ` : `
                        ${checked ? `
                          <div class="ar" style="font-size:0.85rem;color:${isTypeRight ? "var(--raf)" : "var(--jazm)"};">
                            ${isTypeRight ? "✓ صحيح" : `✗ الصواب: ${esc(arLabel(item.answer))}`} · الدليل: <strong>${esc(item.proof)}</strong>
                          </div>
                        ` : `<div class="ar muted" style="font-size:0.82rem;">يظهر الدليل النموذجي بعد التحقق</div>`}
                      `}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <button class="btn btn-primary" data-check-classify="${esc(drill.id)}" type="button">تحقق من الإجابات</button>
              <button class="btn btn-sm" data-reset-drill="${esc(drill.id)}" type="button">إعادة ضبط</button>
            </div>
          </div>
        `;
      }

      function renderIrabDrill(mod, drill, dState) {
        const tokens = (drill.sentence || "").trim().split(/\s+/).filter(Boolean);
        const targetToken = drill.target;
        const sel = irabSelection[drill.id] || { pickedIdx: null, wrongMsg: false };
        const targetSelected = sel.pickedIdx !== null && tokens[sel.pickedIdx] === targetToken;
        const savedCase = dState.case || "";
        const savedSign = dState.sign || "";
        const savedRole = dState.role || "";
        const savedReason = dState.reason || "";
        const checked = Boolean(dState.checked);
        const roleOpts = drill.options && Array.isArray(drill.options.role) ? drill.options.role : null;
        const reasonOpts = drill.options && Array.isArray(drill.options.reason) ? drill.options.reason : null;
        const isLegacyRole = Boolean(roleOpts && savedRole && !roleOpts.includes(savedRole));
        const isLegacyReason = Boolean(reasonOpts && savedReason && !reasonOpts.includes(savedReason));
        const isCaseOk = savedCase === drill.answer.case;
        const isSignOk = savedSign === drill.answer.sign;
        const isRoleOk = !roleOpts || savedRole === drill.answer.role;
        const isReasonOk = !reasonOpts || savedReason === drill.answer.reason;
        const allOk = isCaseOk && isSignOk && isRoleOk && isReasonOk;
        const ansCaseCls = getCaseClass(drill.answer.case);

        return `
          <div class="card drill-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="badge c-nasb">تدريب الإعراب</span>
              ${dState.completed
                ? `<span class="badge c-raf">✓ مكتمل</span>`
                : targetSelected
                  ? `<span class="badge c-nasb">الخطوة ٢: اختر الإعراب</span>`
                  : `<span class="badge">الخطوة ١: اضغط الكلمة المسطَّرة</span>`}
            </div>
            <div class="${textDirClass(drill.prompt)}" style="font-weight:600;">${esc(drill.prompt)}</div>

            <div class="sentence-strip">
              ${tokens.map((tok, idx) => {
                const isTarget = tok === targetToken;
                const isPicked = sel.pickedIdx === idx;
                return `
                  <button
                    type="button"
                    class="word-chip ${isTarget ? "target-underline" : ""} ${isPicked ? "selected c-nasb" : ""}"
                    data-irab-word="${esc(drill.id)}"
                    data-tok-idx="${idx}"
                  >${esc(tok)}</button>
                `;
              }).join("")}
            </div>

            ${sel.wrongMsg ? `
              <div class="feedback-box feedback-err ar">
                اختر الكلمة التي تحتها خط (<span class="ar" style="font-size:1.1rem;font-weight:700;">${esc(targetToken)}</span>) للبدء في الإعراب.
              </div>
            ` : ""}

            ${targetSelected || dState.completed || checked ? `
              <div class="irab-form">
                <div>
                  <label class="ar" style="display:block;font-size:0.84rem;font-weight:600;margin-bottom:4px;">الحالة الإعرابية *</label>
                  <select class="field-select" data-irab-field="case" data-drill-id="${esc(drill.id)}">
                    <option value="">اختر الحالة…</option>
                    ${((drill.options && drill.options.case) || []).map((c) => `
                      <option value="${esc(c)}" ${savedCase === c ? "selected" : ""}>${esc(arLabel(c))}</option>
                    `).join("")}
                  </select>
                </div>
                <div>
                  <label class="ar" style="display:block;font-size:0.84rem;font-weight:600;margin-bottom:4px;">العلامة *</label>
                  <select class="field-select" data-irab-field="sign" data-drill-id="${esc(drill.id)}">
                    <option value="">اختر العلامة…</option>
                    ${((drill.options && drill.options.sign) || []).map((s) => `
                      <option value="${esc(s)}" ${savedSign === s ? "selected" : ""}>${esc(arLabel(s))}</option>
                    `).join("")}
                  </select>
                </div>
                <div>
                  <label class="ar" style="display:block;font-size:0.84rem;font-weight:600;margin-bottom:4px;">الموقع الإعرابي${roleOpts ? " *" : ""}</label>
                  ${roleOpts ? `
                    <select class="field-select" data-irab-field="role" data-drill-id="${esc(drill.id)}">
                      <option value="">اختر الموقع الإعرابي…</option>
                      ${isLegacyRole ? `<option value="${esc(savedRole)}" selected disabled>إجابة محفوظة سابقة: ${esc(arLabel(savedRole))}</option>` : ""}
                      ${roleOpts.map((r) => `<option value="${esc(r)}" ${savedRole === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
                    </select>
                  ` : `
                    <input
                      type="text"
                      class="field-input ar"
                      placeholder="مثال: فاعل، مفعول به، فعل مضارع"
                      value="${esc(savedRole)}"
                      data-irab-field="role"
                      data-drill-id="${esc(drill.id)}"
                    />
                  `}
                </div>
                <div>
                  <label class="ar" style="display:block;font-size:0.84rem;font-weight:600;margin-bottom:4px;">السبب${reasonOpts ? " *" : ""}</label>
                  ${reasonOpts ? `
                    <select class="field-select" data-irab-field="reason" data-drill-id="${esc(drill.id)}">
                      <option value="">اختر السبب…</option>
                      ${isLegacyReason ? `<option value="${esc(savedReason)}" selected disabled>إجابة محفوظة سابقة: ${esc(savedReason)}</option>` : ""}
                      ${reasonOpts.map((rsn) => `<option value="${esc(rsn)}" ${savedReason === rsn ? "selected" : ""}>${esc(rsn)}</option>`).join("")}
                    </select>
                  ` : `
                    <input
                      type="text"
                      class="field-input ar"
                      placeholder="مثال: اسم مفرد، جمع مذكر سالم"
                      value="${esc(savedReason)}"
                      data-irab-field="reason"
                      data-drill-id="${esc(drill.id)}"
                    />
                  `}
                </div>
              </div>

              ${isLegacyRole || isLegacyReason ? `
                <div class="legacy-notice ar">
                  توجد إجابة محفوظة من نسخة سابقة؛ يمكنك اختيار الإجابة العربية الجديدة أعلاه أو الضغط على «إعادة ضبط».
                </div>
              ` : ""}

              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <button class="btn btn-primary" data-check-irab="${esc(drill.id)}" type="button">تحقق من الإعراب</button>
                <button class="btn btn-sm" data-reset-drill="${esc(drill.id)}" type="button">إعادة ضبط</button>
              </div>
            ` : `
              <div class="muted ar" style="font-size:0.85rem;">اضغط على الكلمة المسطَّرة أعلاه لفتح حقول الإعراب.</div>
            `}

            ${checked ? `
              <div class="feedback-box ${allOk ? "feedback-ok" : "feedback-err"} ar">
                <div style="font-weight:700;margin-bottom:8px;">
                  ${allOk
                    ? (roleOpts || reasonOpts ? "✓ جميع حقول الإعراب صحيحة!" : "✓ الحالة والعلامة صحيحتان!")
                    : "✗ راجع الحقول المحددة وفق المفتاح النموذجي أدناه."}
                </div>
                <div class="irab-formula" style="margin-bottom:10px;">
                  <strong class="ar-matn" style="font-size:1.15rem;">${esc(targetToken)}</strong>
                  <span class="sep">←</span>
                  <strong>${esc(drill.answer.role)}</strong>
                  <span class="sep">+</span>
                  <span class="badge ${ansCaseCls}">${esc(arLabel(drill.answer.case))}</span>
                  <span class="sep">+</span>
                  <span>${esc(arLabel(drill.answer.sign))}</span>
                  <span class="sep">←</span>
                  <span class="muted">${esc(drill.answer.reason)}</span>
                </div>
                <div class="kv-grid">
                  <span class="kv-label">الموقع:</span><span>${esc(drill.answer.role)} ${roleOpts ? (isRoleOk ? "✓" : `(اختيارك: ${esc(arLabel(savedRole))})`) : ""}</span>
                  <span class="kv-label">الحالة:</span><span>${esc(arLabel(drill.answer.case))} ${isCaseOk ? "✓" : `(اختيارك: ${esc(arLabel(savedCase))})`}</span>
                  <span class="kv-label">العلامة:</span><span>${esc(arLabel(drill.answer.sign))} ${isSignOk ? "✓" : `(اختيارك: ${esc(arLabel(savedSign))})`}</span>
                  <span class="kv-label">السبب:</span><span>${esc(drill.answer.reason)} ${reasonOpts ? (isReasonOk ? "✓" : `(اختيارك: ${esc(savedReason || "—")})`) : ""}</span>
                </div>
              </div>
            ` : ""}
          </div>
        `;
      }

      function renderExplainDrill(mod, drill, dState) {
        const response = dState.response || "";
        const revealed = Boolean(dState.revealed);

        return `
          <div class="card drill-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="badge c-harf">تدريب التعليل والشرح</span>
              ${dState.completed ? `<span class="badge c-raf">✓ مُتْقَن</span>` : `<span class="badge">تقييم ذاتي</span>`}
            </div>
            <div class="${textDirClass(drill.prompt)}" style="font-weight:600;">${esc(drill.prompt)}</div>
            <textarea
              class="field-textarea ar"
              placeholder="اكتب إجابتك هنا قبل إظهار الإجابة النموذجية…"
              data-explain-input="${esc(drill.id)}"
            >${esc(response)}</textarea>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn btn-accent" data-reveal-explain="${esc(drill.id)}" type="button">
                ${revealed ? "الإجابة النموذجية ظاهرة" : "إظهار الإجابة النموذجية"}
              </button>
            </div>
            ${revealed ? `
              <div class="feedback-box feedback-ok ar">
                <div style="font-weight:700;margin-bottom:4px;">الإجابة النموذجية</div>
                <div class="${textDirClass(drill.answer)}">${esc(drill.answer)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
                  <button class="btn btn-primary btn-sm" data-grade-explain="${esc(drill.id)}" data-grade="pass" type="button">أَتْقَنْتُهُ ✓</button>
                  <button class="btn btn-sm" data-grade-explain="${esc(drill.id)}" data-grade="retry" type="button">مراجعة مجدداً ↺</button>
                </div>
              </div>
            ` : ""}
          </div>
        `;
      }

      function renderDrillsTab(mod) {
        const ms = getModState(mod.id);
        const drills = mod.tabs.drills || [];
        return `
          <div class="stack">
            ${drills.map((d) => {
              const dState = ms.drills[d.id] || {};
              if (d.type === "classify") return renderClassifyDrill(mod, d, dState);
              if (d.type === "irab") return renderIrabDrill(mod, d, dState);
              if (d.type === "explain") return renderExplainDrill(mod, d, dState);
              return `<div class="card ar">نوع تدريب غير مدعوم: ${esc(d.type)}</div>`;
            }).join("")}
          </div>
        `;
      }

      function formatClock(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }

      function renderModuleView(mod) {
        const ms = getModState(mod.id);
        const prog = calcModuleProgress(mod);
        const availableMods = manifest.modules.filter((m) => m.available && loadedModules.has(m.id));
        const pulledCount = getPulledReviewItems(mod).length;

        let tabContent = "";
        if (appState.activeTab === "models") tabContent = renderModelsTab(mod);
        else if (appState.activeTab === "drills") tabContent = renderDrillsTab(mod);
        else tabContent = renderRuleTab(mod);

        return `
          <section class="card module-head">
            <div class="module-nav-row">
              <button class="btn btn-sm" id="backDashboardBtn" type="button">→ لوحة التقدم</button>
              <select class="field-select" id="moduleSwitcher" style="width:auto;min-width:210px;padding:6px 10px;">
                ${availableMods.map((m) => `
                  <option value="${esc(m.id)}" ${m.id === mod.id ? "selected" : ""}>الوحدة ${m.number}: ${esc(m.title.ar)}</option>
                `).join("")}
              </select>
              ${pulledCount > 0 ? `
                <button class="btn btn-sm btn-accent" id="openReviewBtn" type="button">↻ مراجعة تراكمية (${pulledCount})</button>
              ` : ""}
              <button class="btn btn-sm" id="toggleNotesBtn" type="button">📝 ملاحظات الدرس</button>
            </div>
            <div style="display:flex;align-items:center;gap:14px;">
              <div>
                <h1 class="ar" style="margin:0;font-size:1.55rem;">${esc(mod.title.ar)}</h1>
                <div class="ar muted" style="font-size:0.86rem;">المرحلة ${mod.phase} · الوحدة ${mod.number} · <span class="en-inline">${esc(mod.title.en)}</span></div>
              </div>
              ${renderRing(prog.pct, 60, 5.5)}
            </div>
          </section>

          ${notesDrawerOpen ? `
            <section class="card notes-panel">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <span class="ar" style="font-weight:700;font-size:1.1rem;">مُلَاحَظَاتُ الدَّرْسِ (الوحدة ${mod.number})</span>
                <span class="muted ar" style="font-size:0.78rem;">تُحفظ تلقائيًا في المتصفح</span>
              </div>
              <textarea
                class="field-textarea ar"
                id="moduleNotesInput"
                placeholder="اكتب ملاحظاتك أو أسئلتك أو فوائد الشيخ لهذه الوحدة…"
              >${esc(ms.notes)}</textarea>
            </section>
          ` : ""}

          ${renderSpacedReview(mod)}

          <section class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <h2 class="ar" style="margin:0;font-size:1.18rem;">خُطَّةُ الْجَلَسَاتِ (٣ × ٤٥ دقيقة)</h2>
              <span class="badge">${prog.sessionsDone} / ${(mod.sessions || []).length} جلسات مكتملة</span>
            </div>
            <div class="sessions-grid">
              ${(mod.sessions || []).map((s, idx) => {
                const done = !!ms.sessions[s.id];
                return `
                  <label class="session-item ${done ? "done" : ""}">
                    <input type="checkbox" data-session-id="${esc(s.id)}" ${done ? "checked" : ""} />
                    <div class="ar" style="flex:1;">
                      <div style="font-weight:700;font-size:0.88rem;">الجلسة ${idx + 1} · ${s.minutes} دقيقة</div>
                      <div class="muted ${textDirClass(s.label)}" style="font-size:0.84rem;margin-top:2px;">${esc(s.label)}</div>
                    </div>
                  </label>
                `;
              }).join("")}
            </div>
            <div class="timer-bar">
              <span class="ar muted">مؤقت التركيز (٤٥ دقيقة): <span class="timer-readout" id="timerDisplay">${formatClock(timerState.secondsLeft)}</span></span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm" id="timerToggleBtn" type="button">${timerState.running ? "⏸ إيقاف مؤقت" : "▶ ابدأ ٤٥ دقيقة"}</button>
                <button class="btn btn-sm" id="timerResetBtn" type="button">↺ إعادة ضبط</button>
              </div>
            </div>
          </section>

          ${renderLegend()}

          <nav class="tabs-bar" aria-label="أقسام الوحدة">
            <button type="button" class="tab-btn ${appState.activeTab === "rule" ? "active" : ""}" data-tab="rule">القاعدة</button>
            <button type="button" class="tab-btn ${appState.activeTab === "models" ? "active" : ""}" data-tab="models">النموذج الإعرابي</button>
            <button type="button" class="tab-btn ${appState.activeTab === "drills" ? "active" : ""}" data-tab="drills">التدريبات</button>
          </nav>

          ${tabContent}
        `;
      }

      function render() {
        applyTheme();
        const root = document.getElementById("appRoot");
        if (!root) return;

        if (loadError) {
          root.innerHTML = `
            ${renderServerBanner()}
            <div class="card ar">
              <h2 style="margin-top:0;">تعذّر تحميل ملفات الوحدات (JSON)</h2>
              <p class="en">${esc(loadError)}</p>
            </div>
          `;
          bindEvents();
          return;
        }

        if (!manifest) {
          root.innerHTML = `<div class="card ar">جارٍ تحميل فهرس المنهج…</div>`;
          return;
        }

        if (appState.activeView === "module") {
          const mod = loadedModules.get(appState.activeModuleId);
          if (mod) {
            root.innerHTML = renderModuleView(mod);
            bindEvents();
            return;
          }
          appState.activeView = "dashboard";
        }

        root.innerHTML = renderDashboard();
        bindEvents();
      }

      function bindEvents() {
        const toggleLegend = document.getElementById("toggleLegendBtn");
        if (toggleLegend) {
          toggleLegend.onclick = () => {
            appState.showLegend = appState.showLegend === false;
            saveState();
            render();
          };
        }

        const dismissServer = document.getElementById("dismissServerNoteBtn");
        if (dismissServer) {
          dismissServer.onclick = () => {
            appState.showServerNote = false;
            saveState();
            render();
          };
        }

        document.querySelectorAll("[data-open-module]").forEach((el) => {
          const openMod = () => {
            const id = el.getAttribute("data-open-module");
            if (!loadedModules.has(id)) return;
            appState.activeView = "module";
            appState.activeModuleId = id;
            appState.activeTab = "rule";
            saveState();
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
          };
          el.onclick = openMod;
          el.onkeydown = (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openMod();
            }
          };
        });

        const backBtn = document.getElementById("backDashboardBtn");
        if (backBtn) {
          backBtn.onclick = () => {
            appState.activeView = "dashboard";
            saveState();
            render();
          };
        }

        const switcher = document.getElementById("moduleSwitcher");
        if (switcher) {
          switcher.onchange = (e) => {
            const id = e.target.value;
            if (loadedModules.has(id)) {
              appState.activeModuleId = id;
              appState.activeTab = "rule";
              saveState();
              render();
            }
          };
        }

        const openRev = document.getElementById("openReviewBtn");
        if (openRev) {
          openRev.onclick = () => {
            spacedReviewDismissed[appState.activeModuleId] = false;
            render();
          };
        }

        const dismissRev = document.getElementById("dismissReviewBtn");
        if (dismissRev) {
          dismissRev.onclick = () => {
            spacedReviewDismissed[appState.activeModuleId] = true;
            render();
          };
        }

        const toggleNotes = document.getElementById("toggleNotesBtn");
        if (toggleNotes) {
          toggleNotes.onclick = () => {
            notesDrawerOpen = !notesDrawerOpen;
            render();
          };
        }

        const notesInput = document.getElementById("moduleNotesInput");
        if (notesInput) {
          notesInput.oninput = (e) => {
            const ms = getModState(appState.activeModuleId);
            ms.notes = e.target.value;
            saveState();
          };
        }

        document.querySelectorAll("[data-session-id]").forEach((cb) => {
          cb.onchange = (e) => {
            const sid = cb.getAttribute("data-session-id");
            const ms = getModState(appState.activeModuleId);
            ms.sessions[sid] = e.target.checked;
            saveState();
            render();
          };
        });

        const timerToggle = document.getElementById("timerToggleBtn");
        if (timerToggle) {
          timerToggle.onclick = () => {
            if (timerState.running) {
              clearInterval(timerState.intervalId);
              timerState.running = false;
              timerState.intervalId = null;
              render();
            } else {
              timerState.running = true;
              timerState.intervalId = setInterval(() => {
                if (timerState.secondsLeft > 0) {
                  timerState.secondsLeft -= 1;
                  const disp = document.getElementById("timerDisplay");
                  if (disp) disp.textContent = formatClock(timerState.secondsLeft);
                } else {
                  clearInterval(timerState.intervalId);
                  timerState.running = false;
                  timerState.intervalId = null;
                  render();
                }
              }, 1000);
              render();
            }
          };
        }

        const timerReset = document.getElementById("timerResetBtn");
        if (timerReset) {
          timerReset.onclick = () => {
            clearInterval(timerState.intervalId);
            timerState.running = false;
            timerState.intervalId = null;
            timerState.secondsLeft = 45 * 60;
            render();
          };
        }

        document.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.onclick = () => {
            appState.activeTab = btn.getAttribute("data-tab");
            saveState();
            render();
          };
        });

        document.querySelectorAll("[data-recall-idx]").forEach((cb) => {
          cb.onchange = (e) => {
            const idx = cb.getAttribute("data-recall-idx");
            const ms = getModState(appState.activeModuleId);
            ms.recall[idx] = e.target.checked;
            saveState();
            render();
          };
        });

        document.querySelectorAll("[data-review-ack]").forEach((cb) => {
          cb.onchange = (e) => {
            const key = cb.getAttribute("data-review-ack");
            const ms = getModState(appState.activeModuleId);
            ms.reviewAck[key] = e.target.checked;
            saveState();
            render();
          };
        });

        document.querySelectorAll("[data-model-id]").forEach((btn) => {
          btn.onclick = () => {
            const mid = btn.getAttribute("data-model-id");
            const widx = Number(btn.getAttribute("data-word-idx"));
            selectedModelWord[mid] = selectedModelWord[mid] === widx ? null : widx;
            render();
          };
        });

        document.querySelectorAll("[data-model-show-all]").forEach((btn) => {
          btn.onclick = () => {
            const mid = btn.getAttribute("data-model-show-all");
            selectedModelWord[mid] = null;
            render();
          };
        });

        const mod = loadedModules.get(appState.activeModuleId);
        if (mod) {
          const ms = getModState(mod.id);
          const findDrill = (id) => (mod.tabs.drills || []).find((d) => d.id === id);

          document.querySelectorAll("[data-classify-pick]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-classify-pick");
              const iidx = btn.getAttribute("data-item-idx");
              const opt = btn.getAttribute("data-opt");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did].selections = ms.drills[did].selections || {};
              ms.drills[did].selections[iidx] = opt;
              saveState();
              render();
            };
          });

          document.querySelectorAll("[data-classify-proof]").forEach((sel) => {
            sel.onchange = (e) => {
              const did = sel.getAttribute("data-classify-proof");
              const iidx = sel.getAttribute("data-item-idx");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did].proofs = ms.drills[did].proofs || {};
              ms.drills[did].proofs[iidx] = e.target.value;
              saveState();
            };
          });

          document.querySelectorAll("[data-check-classify]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-check-classify");
              const drill = findDrill(did);
              if (!drill) return;
              ms.drills[did] = ms.drills[did] || {};
              const selections = ms.drills[did].selections || {};
              const proofs = ms.drills[did].proofs || {};
              const hasProofOptions = Array.isArray(drill.proofOptions) && drill.proofOptions.length > 0;
              const allOk = (drill.items || []).every((it, idx) =>
                selections[idx] === it.answer && (!hasProofOptions || proofs[idx] === it.proof)
              );
              ms.drills[did].checked = true;
              ms.drills[did].completed = allOk;
              saveState();
              render();
            };
          });

          document.querySelectorAll("[data-irab-word]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-irab-word");
              const tidx = Number(btn.getAttribute("data-tok-idx"));
              const drill = findDrill(did);
              if (!drill) return;
              const tokens = (drill.sentence || "").trim().split(/\s+/).filter(Boolean);
              const isTarget = tokens[tidx] === drill.target;
              irabSelection[did] = {
                pickedIdx: isTarget ? tidx : null,
                wrongMsg: !isTarget
              };
              render();
            };
          });

          document.querySelectorAll("[data-irab-field]").forEach((el) => {
            const handler = (e) => {
              const did = el.getAttribute("data-drill-id");
              const field = el.getAttribute("data-irab-field");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did][field] = e.target.value;
              saveState();
            };
            el.onchange = handler;
            el.oninput = handler;
          });

          document.querySelectorAll("[data-check-irab]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-check-irab");
              const drill = findDrill(did);
              if (!drill) return;
              ms.drills[did] = ms.drills[did] || {};
              const ds = ms.drills[did];
              const roleOpts = drill.options && Array.isArray(drill.options.role) ? drill.options.role : null;
              const reasonOpts = drill.options && Array.isArray(drill.options.reason) ? drill.options.reason : null;
              const roleOk = !roleOpts || ds.role === drill.answer.role;
              const reasonOk = !reasonOpts || ds.reason === drill.answer.reason;
              ds.checked = true;
              ds.completed = ds.case === drill.answer.case && ds.sign === drill.answer.sign && roleOk && reasonOk;
              saveState();
              render();
            };
          });

          document.querySelectorAll("[data-explain-input]").forEach((el) => {
            el.oninput = (e) => {
              const did = el.getAttribute("data-explain-input");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did].response = e.target.value;
              saveState();
            };
          });

          document.querySelectorAll("[data-reveal-explain]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-reveal-explain");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did].revealed = true;
              saveState();
              render();
            };
          });

          document.querySelectorAll("[data-grade-explain]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-grade-explain");
              const grade = btn.getAttribute("data-grade");
              ms.drills[did] = ms.drills[did] || {};
              ms.drills[did].completed = grade === "pass";
              saveState();
              render();
            };
          });

          document.querySelectorAll("[data-reset-drill]").forEach((btn) => {
            btn.onclick = () => {
              const did = btn.getAttribute("data-reset-drill");
              delete ms.drills[did];
              delete irabSelection[did];
              saveState();
              render();
            };
          });
        }
      }

      function setupGlobalControls() {
        document.getElementById("goHomeBtn").onclick = () => {
          appState.activeView = "dashboard";
          saveState();
          render();
        };

        document.getElementById("themeToggleBtn").onclick = () => {
          appState.theme = appState.theme === "dark" ? "light" : "dark";
          saveState();
          applyTheme();
        };

        document.getElementById("exportBtn").onclick = () => {
          const payload = {
            exportedAt: new Date().toISOString(),
            schemaVersion: 1,
            state: appState
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "ajurumiyah-progress.json";
          a.click();
          URL.revokeObjectURL(url);
        };

        const importInput = document.getElementById("importFileInput");
        document.getElementById("importBtn").onclick = () => importInput.click();
        importInput.onchange = async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            const parsed = JSON.parse(await file.text());
            const importedState = parsed && parsed.state ? parsed.state : parsed;
            if (!importedState || typeof importedState !== "object" || typeof importedState.modules !== "object") {
              alert("بنية ملف JSON غير صالحة.");
              return;
            }
            appState = {
              ...structuredClone(DEFAULT_STATE),
              ...importedState,
              modules: importedState.modules
            };
            saveState();
            render();
          } catch (err) {
            alert("فشل استيراد ملف JSON: " + err.message);
          } finally {
            importInput.value = "";
          }
        };

        const resetAllBtn = document.getElementById("resetAllBtn");
        if (resetAllBtn) {
          resetAllBtn.onclick = () => {
            const ok = window.confirm(
              "هل تريد تصفير جميع بيانات التقدم والإجابات المحفوظة والملاحظات من المتصفح؟\nلا يمكن التراجع عن هذه الخطوة (يمكنك تصدير نسخة JSON أولًا)."
            );
            if (!ok) return;
            const currentTheme = appState.theme;
            try {
              localStorage.removeItem(STORAGE_KEY);
            } catch (err) {
              console.error("Failed to clear localStorage:", err);
            }
            if (timerState.intervalId) {
              clearInterval(timerState.intervalId);
            }
            timerState = { running: false, secondsLeft: 45 * 60, intervalId: null, sessionLabel: "" };
            selectedModelWord = {};
            irabSelection = {};
            spacedReviewDismissed = {};
            notesDrawerOpen = false;
            appState = {
              ...structuredClone(DEFAULT_STATE),
              theme: currentTheme
            };
            saveState();
            render();
          };
        }
      }

      async function init() {
        setupGlobalControls();
        applyTheme();
        try {
          const mRes = await fetch("data/modules/manifest.json", { cache: "no-store" });
          if (!mRes.ok) throw new Error(`HTTP ${mRes.status} loading data/modules/manifest.json`);
          manifest = await mRes.json();

          const avail = (manifest.modules || []).filter((m) => m.available);
          await Promise.all(
            avail.map(async (meta) => {
              const res = await fetch(meta.path, { cache: "no-store" });
              if (!res.ok) throw new Error(`HTTP ${res.status} loading ${meta.path}`);
              const modJson = await res.json();
              loadedModules.set(modJson.id, modJson);
            })
          );
        } catch (err) {
          loadError = err && err.message ? err.message : String(err);
        }
        render();
      }

      init();
    })();
