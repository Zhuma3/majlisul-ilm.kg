// شاشة خريطة المقرر والمحذوفات الرسمية، ودليل التصويبات الستة، وإدارة النسخ الاحتياطي
import {
  ERRATA_LEDGER,
  OMISSIONS_MAP,
  SUBJECTS,
  SUBJECT_MAP,
  SYLLABUS_DATE,
} from "../data/syllabus.js";
import { exportBackupJson, importBackupJson, resetAll } from "../state/store.js";
import { escHtml } from "../utils/arabic.js";
import { ICONS } from "../utils/icons.js";

export function renderSyllabus(container, app, params = {}) {
  let tab = ["omissions", "errata", "backup"].includes(params.tab) ? params.tab : "omissions";

  function drawOmissions() {
    return `
      <div class="syllabus-grid">
        ${SUBJECTS.map((subj) => {
          const om = OMISSIONS_MAP.find((o) => o.subjectId === subj.id);
          return `
            <article class="syllabus-card">
              <div class="syllabus-card-head">
                <div>
                  <h3>${escHtml(subj.name)}</h3>
                  <p class="subject-book">${escHtml(subj.bookTitle)}</p>
                </div>
                <a href="#sheets?subject=${subj.id}" class="btn btn-sm btn-secondary">فتح ملخصات المادة</a>
              </div>
              <div class="syllabus-card-body">
                <div class="scope-col">
                  <h4>المقرر المطلوب في الامتحان</h4>
                  ${subj.professors
                    .map(
                      (p) => `
                        <div class="scope-item">
                          <strong>${escHtml(p.name)}:</strong>
                          <p style="font-size:0.9rem; color:var(--text-soft); margin-top:3px;">${escHtml(p.scope)}</p>
                        </div>
                      `
                    )
                    .join("")}
                </div>

                <div class="omitted-col">
                  <h4>المحذوف (ملغي — مرجع فقط ولا يدخل في التدريبات)</h4>
                  <ul>
                    ${(om?.items || []).map((line) => `<li>${escHtml(line)}</li>`).join("")}
                  </ul>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function drawErrata() {
    return `
      <section class="syllabus-card">
        <div class="syllabus-card-head">
          <div>
            <h3>دليل تصويبات أخطاء الملخصات (${ERRATA_LEDGER.length} تصويبات حاسمة)</h3>
            <p class="subject-book">نُبّه على هذه الأخطاء المطبوعة في ملفات الملخصات ليُعتمد الصواب في الامتحان</p>
          </div>
        </div>
        <div class="tbl-wrap" style="border:0; border-radius:0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>المادة والصفحة</th>
                <th>الخطأ المطبوع في الملخص</th>
                <th>الصواب المعتمد في الامتحان</th>
              </tr>
            </thead>
            <tbody>
              ${ERRATA_LEDGER.map((row) => {
                const subjName = SUBJECT_MAP[row.subjectId]?.name || "";
                return `
                  <tr>
                    <td>
                      <span class="tag tag-subj-${row.subjectId}" style="margin-bottom:4px;">${escHtml(subjName)}</span>
                      <div><strong>${escHtml(row.source)}</strong></div>
                    </td>
                    <td style="color:var(--danger);">${escHtml(row.wrong)}</td>
                    <td style="color:var(--text);"><strong>${escHtml(row.correct)}</strong></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function drawBackup() {
    return `
      <section class="backup-card">
        <h2>إدارة التقدم والنسخ الاحتياطي</h2>
        <p style="color:var(--text-soft); font-size:0.94rem;">
          تُحفظ جميع بياناتك محلياً في المتصفح تحت مفتاح التخزين المعتمد دون إرسالها إلى أي خادم خارجي. يمكنك تصدير نسخة احتياطية الآن واستيرادها لاحقاً عند دمج المنصة داخل موقعك.
        </p>
        <div class="backup-actions">
          <button type="button" class="btn btn-primary" id="backupExportBtn">
            ${ICONS.download}
            <span>تصدير نسخة احتياطية</span>
          </button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ${ICONS.upload}
            <span>استيراد نسخة احتياطية</span>
            <input type="file" id="backupImportInput" accept=".json,application/json" class="sr-only" />
          </label>
          <button type="button" class="btn btn-danger-outline" id="backupResetBtn">مسح جميع بيانات التقدم</button>
        </div>
      </section>
    `;
  }

  function draw() {
    let body = "";
    if (tab === "omissions") body = drawOmissions();
    else if (tab === "errata") body = drawErrata();
    else body = drawBackup();

    container.innerHTML = `
      <div class="view-stack">
        <header class="page-head">
          <div>
            <h1>خريطة المقرر والمحذوفات والتصويبات</h1>
            <p class="page-subtitle">التحديث الرسمي للترم الأول حتى تاريخ ${escHtml(SYLLABUS_DATE)}</p>
          </div>
          <div class="mode-switch" role="tablist" aria-label="أقسام المرجع">
            <button type="button" class="mode-btn ${tab === "omissions" ? "active" : ""}" data-tab="omissions">المقرر والمحذوفات</button>
            <button type="button" class="mode-btn ${tab === "errata" ? "active" : ""}" data-tab="errata">التصويبات (${ERRATA_LEDGER.length})</button>
            <button type="button" class="mode-btn ${tab === "backup" ? "active" : ""}" data-tab="backup">النسخ الاحتياطي</button>
          </div>
        </header>

        ${body}
      </div>
    `;

    container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tab = btn.dataset.tab;
        draw();
      });
    });

    container.querySelector("#backupExportBtn")?.addEventListener("click", () => {
      const content = exportBackupJson();
      const blob = new Blob([content], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `azhar-exam-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      app.showToast("تم تنزيل ملف النسخة الاحتياطية بنجاح.");
    });

    container.querySelector("#backupImportInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importBackupJson(String(reader.result || ""));
          app.showToast("تم استيراد بيانات التقدم بنجاح.");
        } catch (err) {
          app.showToast(err?.message || "تعذر قراءة ملف النسخة الاحتياطية.");
        }
      };
      reader.readAsText(file, "utf-8");
    });

    container.querySelector("#backupResetBtn")?.addEventListener("click", () => {
      app.showConfirmModal({
        title: "تأكيد مسح جميع البيانات",
        message: "سيتم حذف جميع الإجابات المحفوظة، والبطاقات المتقنة، وسجل الامتحانات، ومسودات المقالات. هل أنت متأكد؟",
        confirmLabel: "نعم، امسح الكل",
        danger: true,
        onConfirm: () => {
          resetAll();
          app.showToast("تمت إعادة تعيين جميع بيانات التقدم.");
        },
      });
    });
  }

  draw();
}
