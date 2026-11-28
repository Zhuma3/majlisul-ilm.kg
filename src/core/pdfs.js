// PDF attachments per lesson, stored in IndexedDB.
// New DB: AalimPdfDB. Legacy DB (AlfiyyahLessonPdfDB) is only READ and copied over.

const DB = "AalimPdfDB";
const STORE = "pdfs";
const LEGACY_DB = "AlfiyyahLessonPdfDB";
let dbp = null;

function open(name, version, upgrade) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    if (upgrade) req.onupgradeneeded = (e) => upgrade(e.target.result);
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error || new Error("IndexedDB error"));
  });
}

function db() {
  if (!dbp) {
    dbp = open(DB, 1, (d) => {
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "lessonKey" });
    });
    dbp.catch(() => { dbp = null; });
  }
  return dbp;
}

const wrap = (req) =>
  new Promise((res, rej) => {
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });

export const pdfKey = (courseId, n) => `${courseId}_L${n}`;

export async function savePdf(courseId, n, file) {
  const d = await db();
  const rec = {
    lessonKey: pdfKey(courseId, n),
    courseId,
    lessonNum: Number(n),
    fileName: file.name || `lesson_${n}.pdf`,
    fileSize: file.size,
    mimeType: file.type || "application/pdf",
    data: await file.arrayBuffer(),
    updatedAt: Date.now(),
  };
  await wrap(d.transaction(STORE, "readwrite").objectStore(STORE).put(rec));
  return rec;
}

export async function getPdf(courseId, n) {
  const d = await db();
  return wrap(d.transaction(STORE).objectStore(STORE).get(pdfKey(courseId, n)));
}

export async function deletePdf(courseId, n) {
  const d = await db();
  await wrap(d.transaction(STORE, "readwrite").objectStore(STORE).delete(pdfKey(courseId, n)));
}

export async function countPdfs() {
  const d = await db();
  return wrap(d.transaction(STORE).objectStore(STORE).count());
}

export async function listPdfs() {
  const d = await db();
  return wrap(d.transaction(STORE).objectStore(STORE).getAll());
}

/** Stream PDFs one record at a time via cursor so large libraries never blow up memory. */
export async function eachPdf(onRecord) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).openCursor();
    req.onsuccess = async (e) => {
      const cursor = e.target.result;
      if (!cursor) { resolve(); return; }
      try {
        await onRecord(cursor.value);
        cursor.continue();
      } catch (err) {
        reject(err);
      }
    };
    req.onerror = () => reject(req.error);
  });
}

export async function legacyPdfCount() {
  if (!indexedDB.databases) return null;
  const list = await indexedDB.databases();
  if (!list.some((x) => x.name === LEGACY_DB)) return 0;
  const ld = await open(LEGACY_DB);
  try {
    if (!ld.objectStoreNames.contains(STORE)) return 0;
    return await wrap(ld.transaction(STORE).objectStore(STORE).count());
  } finally {
    ld.close();
  }
}

/** Copy (never move) legacy PDFs into the new DB one record at a time. Existing newer records are kept. */
export async function copyLegacyPdfs() {
  if (!indexedDB.databases) return { copied: 0, skipped: 0, unsupported: true };
  const list = await indexedDB.databases();
  if (!list.some((x) => x.name === LEGACY_DB)) return { copied: 0, skipped: 0 };
  const ld = await open(LEGACY_DB);
  let keys = [];
  try {
    if (ld.objectStoreNames.contains(STORE)) {
      keys = await wrap(ld.transaction(STORE).objectStore(STORE).getAllKeys());
    }
  } finally {
    ld.close();
  }
  if (!keys.length) return { copied: 0, skipped: 0 };
  const d = await db();
  const ld2 = await open(LEGACY_DB);
  let copied = 0;
  let skipped = 0;
  try {
    for (const k of keys) {
      const r = await wrap(ld2.transaction(STORE).objectStore(STORE).get(k));
      if (!r) continue;
      const existing = await wrap(d.transaction(STORE).objectStore(STORE).get(r.lessonKey));
      if (existing && (existing.updatedAt || 0) >= (r.updatedAt || 0)) {
        skipped++;
        continue;
      }
      await wrap(d.transaction(STORE, "readwrite").objectStore(STORE).put(r));
      copied++;
    }
  } finally {
    ld2.close();
  }
  return { copied, skipped };
}
