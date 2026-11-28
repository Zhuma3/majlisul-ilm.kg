import { esc, arDigits, toast } from "../core/dom.js";
import { getState, replaceState, readLegacy, mergeIntoSchema, KEY, LEGACY_KEY } from "../core/store.js";
import { countPdfs, eachPdf, copyLegacyPdfs, legacyPdfCount, savePdf } from "../core/pdfs.js";

const AUX_KEYS = [
  "ajurumiyah_academy_v1",
  "aalim_reader_font",
  "portal_lang",
];

function readAuxStorage() {
  const aux = {};
  for (const k of AUX_KEYS) {
    try {
      const v = localStorage.getItem(k);
      if (v != null) aux[k] = v;
    } catch { /* ignore */ }
  }
  return aux;
}

function restoreAuxStorage(aux) {
  if (!aux || typeof aux !== "object") return 0;
  let count = 0;
  for (const k of AUX_KEYS) {
    if (typeof aux[k] === "string") {
      try {
        localStorage.setItem(k, aux[k]);
        count++;
      } catch { /* ignore */ }
    }
  }
  return count;
}

function ajurumiyahCount() {
  try {
    const raw = localStorage.getItem("ajurumiyah_academy_v1");
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Object.keys((parsed && parsed.modules) || {}).length;
  } catch {
    return 0;
  }
}

function stats(s) {
  const cp = s.courseProgress || {};
  const lessons = Object.values(cp).reduce((a, p) => a + Object.values(p.completedLessons || {}).filter(Boolean).length, 0);
  const notes = Object.values(cp).reduce((a, p) => a + Object.values(p.lessonNotes || {}).filter((x) => String(x).trim()).length, 0);
  const ts = Object.values(cp).reduce((a, p) => a + Object.values(p.timestampNotes || {}).reduce((b, l) => b + l.length, 0), 0);
  return { courses: Object.keys(cp).length, lessons, notes, ts, custom: Object.keys(s.customCourses || {}).length };
}

/** Non-destructive merge: current values win; legacy fills gaps and unions completions/notes. */
function mergeLegacy(cur, legacy) {
  const out = JSON.parse(JSON.stringify(cur));
  for (const [cid, lp] of Object.entries(legacy.courseProgress || {})) {
    const p = (out.courseProgress[cid] = out.courseProgress[cid] || JSON.parse(JSON.stringify(lp)));
    for (const [k, v] of Object.entries(lp.completedLessons || {})) if (v) p.completedLessons[k] = true;
    for (const [k, v] of Object.entries(lp.lessonNotes || {})) if (!String(p.lessonNotes[k] || "").trim()) p.lessonNotes[k] = v;
    for (const [k, v] of Object.entries(lp.quizScores || {})) if (!p.quizScores[k]) p.quizScores[k] = v;
    for (const [k, list] of Object.entries(lp.timestampNotes || {})) {
      const have = new Set((p.timestampNotes[k] || []).map((x) => x.id));
      p.timestampNotes[k] = (p.timestampNotes[k] || []).concat(list.filter((x) => !have.has(x.id)));
    }
  }
  for (const [id, c] of Object.entries(legacy.customCourses || {})) if (!out.customCourses[id]) out.customCourses[id] = c;
  if (legacy.hifzMastery && typeof legacy.hifzMastery === "object") {
    out.hifzMastery = { ...legacy.hifzMastery, ...(out.hifzMastery || {}) };
  }
  out.meta = { ...(out.meta || {}), importedFromLegacyAt: new Date().toISOString() };
  return out;
}

const downloadBlob = (name, blob) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};

const b64 = (buf) => {
  const parts = [];
  const u = new Uint8Array(buf);
  for (let i = 0; i < u.length; i += 0x8000) {
    parts.push(String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)));
  }
  return btoa(parts.join(""));
};

const unb64 = (s) => {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
};

export async function mountBackup({ view }) {
  const isLocalDev = location.hostname === "127.0.0.1" || location.hostname === "localhost";
  async function paint() {
    const cur = stats(getState());
    const ajCount = ajurumiyahCount();
    const legacy = readLegacy();
    const ls = legacy ? stats(legacy) : null;
    let pdfTotal = 0;
    let lpdf = null;
    try { pdfTotal = await countPdfs(); lpdf = await legacyPdfCount(); } catch (e) { console.error(e); }
    view.innerHTML = `
      <h1>النسخ الاحتياطي والبيانات</h1>
      <p class="muted">بياناتك محفوظة محلياً في متصفحك (مفتاح <code>${KEY}</code>، شاملةً تقدّم «أكاديمية الآجرومية»).${isLocalDev ? ` النسخة القديمة (<code>${LEGACY_KEY}</code>) تُقرأ فقط ولا يُكتب عليها أبداً.` : ""}</p>
      <section class="card"><h2>الحالة الحالية</h2>
        <ul class="list">
          <li>مساقات بتقدّم: <b>${arDigits(cur.courses)}</b></li>
          <li>دروس مكتملة: <b>${arDigits(cur.lessons)}</b></li>
          <li>ملاحظات الدروس: <b>${arDigits(cur.notes)}</b> · ملاحظات زمنية: <b>${arDigits(cur.ts)}</b></li>
          <li>مساقات مخصصة: <b>${arDigits(cur.custom)}</b> · وحدات الآجرومية المحفوظة: <b>${arDigits(ajCount)}</b></li>
          <li>ملفات PDF محفوظة: <b>${arDigits(pdfTotal)}</b></li>
        </ul></section>
      ${ls || isLocalDev ? `<section class="card"><h2>استيراد من النسخة القديمة</h2>
        ${ls ? `<ul class="list"><li>تقدّم قديم: ${arDigits(ls.courses)} مساقاً · ${arDigits(ls.lessons)} درساً مكتملاً · ${arDigits(ls.notes)} ملاحظة</li><li>ملفات PDF في القاعدة القديمة: <b>${lpdf == null ? "غير معروف" : arDigits(lpdf)}</b></li></ul>
        <div class="row"><button id="mergeLegacy" class="btn" type="button">دمج التقدّم القديم (لا يحذف شيئاً)</button><button id="copyPdf" class="btn btn-outline" type="button">نسخ ملفات PDF القديمة</button></div>` : `<p class="muted">لا توجد بيانات قديمة في هذا المتصفح/العنوان. (ملاحظة: التخزين مرتبط بالعنوان؛ افتح التطبيق من نفس العنوان الذي استخدمته سابقاً.)</p>`}
      </section>` : ""}
      <section class="card"><h2>تصدير / استيراد</h2>
        <div class="row"><button id="exp" class="btn" type="button">تصدير التقدّم كاملاً (JSON)</button><button id="expPdf" class="btn btn-outline" type="button">تصدير ملفات PDF (متدفّق NDJSON)</button></div>
        <div class="row"><label class="btn btn-outline">استيراد تقدّم <input id="impFile" type="file" accept="application/json,.json" hidden></label><label class="btn btn-outline">استيراد PDF <input id="impPdf" type="file" accept="application/json,application/x-ndjson,.json,.ndjson" hidden></label></div>
      </section>
      ${isLocalDev ? `<section class="card"><h2>أدوات المطوّر (محلياً فقط)</h2><p><a class="btn btn-outline" href="tools/parity.html">فحص تطابق البيانات مع النسخة الأصلية</a> <a class="btn btn-outline" href="../ilm_backup_tool.html">أداة النسخ القديمة (Checkpoints)</a></p></section>` : ""}
      <section class="card"><h2>منطقة الخطر</h2><button id="reset" class="btn btn-danger" type="button">مسح تقدّم التطبيق الجديد</button><p class="muted">يمسح التقدّم المحفوظ في هذا المتصفح فقط.</p></section>`;

    view.querySelector("#mergeLegacy")?.addEventListener("click", () => {
      replaceState(mergeLegacy(getState(), readLegacy()));
      toast("تم دمج التقدّم القديم");
      paint();
    });
    view.querySelector("#copyPdf")?.addEventListener("click", async () => {
      const r = await copyLegacyPdfs();
      toast(`نُسخ ${r.copied} ملف، وتُرك ${r.skipped}`);
      paint();
    });
    view.querySelector("#exp").addEventListener("click", () => {
      const payload = { ...getState(), _auxStorage: readAuxStorage() };
      downloadBlob(
        `aalim-progress-${new Date().toISOString().slice(0, 10)}.json`,
        new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" })
      );
    });
    view.querySelector("#expPdf").addEventListener("click", async () => {
      const chunks = [];
      let count = 0;
      await eachPdf((r) => {
        const line = JSON.stringify({
          lessonKey: r.lessonKey,
          courseId: r.courseId,
          lessonNum: r.lessonNum,
          fileName: r.fileName,
          fileSize: r.fileSize,
          mimeType: r.mimeType,
          updatedAt: r.updatedAt,
          data: b64(r.data),
        }) + "\n";
        chunks.push(line);
        count++;
      });
      downloadBlob(
        `aalim-pdfs-${new Date().toISOString().slice(0, 10)}.ndjson`,
        new Blob(chunks, { type: "application/x-ndjson" })
      );
      toast(`صُدّرت ${arDigits(count)} ملفات PDF`);
    });
    view.querySelector("#impFile").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        const core = d && d.state && typeof d.state === "object" ? d.state : d;
        if (!core || typeof core !== "object" || !core.courseProgress) throw new Error("ملف غير صالح");
        if (!confirm("سيُستبدل تقدّم التطبيق الجديد بمحتوى الملف. متابعة؟")) return;
        const clean = { ...core };
        delete clean._auxStorage;
        replaceState(mergeIntoSchema(clean));
        if (d._auxStorage) restoreAuxStorage(d._auxStorage);
        toast("تم الاستيراد بنجاح");
        paint();
      } catch (err) {
        toast("تعذّر الاستيراد: " + err.message);
      }
    });
    view.querySelector("#impPdf").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const text = (await f.text()).trim();
        if (!text) return;
        let imported = 0;
        if (text.startsWith("[")) {
          const rows = JSON.parse(text);
          for (const r of rows) {
            await savePdf(r.courseId, r.lessonNum, new File([unb64(r.data)], r.fileName, { type: r.mimeType }));
            imported++;
          }
        } else {
          for (const line of text.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            const r = JSON.parse(trimmed);
            await savePdf(r.courseId, r.lessonNum, new File([unb64(r.data)], r.fileName, { type: r.mimeType }));
            imported++;
          }
        }
        toast(`استُوردت ${arDigits(imported)} ملفات`);
        paint();
      } catch (err) {
        toast("تعذّر الاستيراد: " + err.message);
      }
    });
    view.querySelector("#reset").addEventListener("click", () => {
      if (!confirm("مسح كل تقدّم التطبيق الجديد؟ (النسخة القديمة لا تتأثر)")) return;
      replaceState({ customCourses: {}, courseProgress: {} });
      toast("تم المسح");
      paint();
    });
  }
  await paint();
}
