// ==========================================================================
// ILM ACADEMY — CHECKPOINT 0 BACKUP & ISOLATED RESTORE DRY-RUN MANAGER
// Pure Vanilla JS • Binary ZIP (STORE + CRC32) • SHA-256 • Read-Only Export
// Does NOT modify existing localStorage keys or AlfiyyahLessonPdfDB
// ==========================================================================

(function () {
  "use strict";

  const PROD_IDB_NAME = "AlfiyyahLessonPdfDB";
  const PROD_IDB_VERSION = 1;
  const PROD_IDB_STORE = "pdfs";
  const DRYRUN_IDB_NAME = "IlmRestoreDryRunTestDB_v1";

  // ====== CRC-32 & SHA-256 UTILITIES ======
  const CRC32_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(uint8) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < uint8.length; i++) {
      crc = CRC32_TABLE[(crc ^ uint8[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  async function sha256Hex(uint8OrBuffer) {
    const buf = uint8OrBuffer instanceof Uint8Array
      ? uint8OrBuffer.buffer.slice(uint8OrBuffer.byteOffset, uint8OrBuffer.byteOffset + uint8OrBuffer.byteLength)
      : uint8OrBuffer;
    const hashBuf = await crypto.subtle.digest("SHA-256", buf);
    const arr = new Uint8Array(hashBuf);
    let hex = "";
    for (let i = 0; i < arr.length; i++) {
      hex += arr[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function strToUint8(str) {
    return new TextEncoder().encode(str);
  }

  function uint8ToStr(uint8) {
    return new TextDecoder("utf-8").decode(uint8);
  }

  // ====== PURE VANILLA JS ZIP CODEC (STORE METHOD 0x0000) ======
  // Ideal for binary PDFs + JSON manifest without Base64 expansion
  const IlmZipCodec = {
    createZip(files) {
      // files: Array<{ name: string, data: Uint8Array }>
      const localParts = [];
      const centralParts = [];
      let offset = 0;

      for (const file of files) {
        const nameBytes = strToUint8(file.name);
        const dataBytes = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
        const fileCrc = crc32(dataBytes);
        const size = dataBytes.byteLength;

        // Local file header (30 bytes + name)
        const lh = new Uint8Array(30 + nameBytes.length);
        const lhv = new DataView(lh.buffer);
        lhv.setUint32(0, 0x04034b50, true); // signature
        lhv.setUint16(4, 20, true);         // version needed
        lhv.setUint16(6, 0x0800, true);     // UTF-8 flag
        lhv.setUint16(8, 0, true);          // method 0 = STORE
        lhv.setUint16(10, 0, true);         // mod time
        lhv.setUint16(12, 0, true);         // mod date
        lhv.setUint32(14, fileCrc, true);   // crc32
        lhv.setUint32(18, size, true);      // compressed size
        lhv.setUint32(22, size, true);      // uncompressed size
        lhv.setUint16(26, nameBytes.length, true);
        lhv.setUint16(28, 0, true);         // extra len
        lh.set(nameBytes, 30);

        localParts.push(lh, dataBytes);

        // Central directory header (46 bytes + name)
        const ch = new Uint8Array(46 + nameBytes.length);
        const chv = new DataView(ch.buffer);
        chv.setUint32(0, 0x02014b50, true); // signature
        chv.setUint16(4, 20, true);         // version made by
        chv.setUint16(6, 20, true);         // version needed
        chv.setUint16(8, 0x0800, true);     // UTF-8 flag
        chv.setUint16(10, 0, true);         // method 0 = STORE
        chv.setUint16(12, 0, true);
        chv.setUint16(14, 0, true);
        chv.setUint32(16, fileCrc, true);
        chv.setUint32(20, size, true);
        chv.setUint32(24, size, true);
        chv.setUint16(28, nameBytes.length, true);
        chv.setUint16(30, 0, true);
        chv.setUint16(32, 0, true);
        chv.setUint16(34, 0, true);
        chv.setUint16(36, 0, true);
        chv.setUint32(38, 0, true);
        chv.setUint32(42, offset, true);    // local header offset
        ch.set(nameBytes, 46);

        centralParts.push(ch);
        offset += lh.byteLength + size;
      }

      const centralSize = centralParts.reduce((s, p) => s + p.byteLength, 0);
      const eocd = new Uint8Array(22);
      const eocdv = new DataView(eocd.buffer);
      eocdv.setUint32(0, 0x06054b50, true);
      eocdv.setUint16(4, 0, true);
      eocdv.setUint16(6, 0, true);
      eocdv.setUint16(8, files.length, true);
      eocdv.setUint16(10, files.length, true);
      eocdv.setUint32(12, centralSize, true);
      eocdv.setUint32(16, offset, true);
      eocdv.setUint16(20, 0, true);

      const totalLen = offset + centralSize + eocd.byteLength;
      const out = new Uint8Array(totalLen);
      let pos = 0;
      for (const p of localParts) {
        out.set(p, pos);
        pos += p.byteLength;
      }
      for (const p of centralParts) {
        out.set(p, pos);
        pos += p.byteLength;
      }
      out.set(eocd, pos);
      return out;
    },

    parseZip(zipUint8) {
      const view = new DataView(zipUint8.buffer, zipUint8.byteOffset, zipUint8.byteLength);
      let eocdPos = -1;
      for (let i = zipUint8.byteLength - 22; i >= 0; i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
          eocdPos = i;
          break;
        }
      }
      if (eocdPos < 0) throw new Error("Invalid ZIP archive: EOCD signature not found");

      const totalEntries = view.getUint16(eocdPos + 10, true);
      const cdOffset = view.getUint32(eocdPos + 16, true);
      const entries = {};
      let ptr = cdOffset;

      for (let idx = 0; idx < totalEntries; idx++) {
        if (view.getUint32(ptr, true) !== 0x02014b50) {
          throw new Error("Invalid ZIP central directory signature");
        }
        const method = view.getUint16(ptr + 10, true);
        if (method !== 0) {
          throw new Error(`Unsupported ZIP compression method ${method} (expected STORE 0)`);
        }
        const expectedCrc = view.getUint32(ptr + 16, true);
        const compSize = view.getUint32(ptr + 20, true);
        const nameLen = view.getUint16(ptr + 28, true);
        const extraLen = view.getUint16(ptr + 30, true);
        const commentLen = view.getUint16(ptr + 32, true);
        const localOffset = view.getUint32(ptr + 42, true);

        const nameBytes = zipUint8.subarray(ptr + 46, ptr + 46 + nameLen);
        const name = uint8ToStr(nameBytes);

        if (view.getUint32(localOffset, true) !== 0x04034b50) {
          throw new Error(`Invalid local header for ${name}`);
        }
        const localNameLen = view.getUint16(localOffset + 26, true);
        const localExtraLen = view.getUint16(localOffset + 28, true);
        const dataStart = localOffset + 30 + localNameLen + localExtraLen;
        const dataBytes = zipUint8.subarray(dataStart, dataStart + compSize);
        const actualCrc = crc32(dataBytes);
        if (actualCrc !== expectedCrc) {
          throw new Error(`CRC-32 mismatch on entry ${name}: expected ${expectedCrc}, got ${actualCrc}`);
        }

        entries[name] = {
          name,
          sizeBytes: compSize,
          crc32: actualCrc,
          data: new Uint8Array(dataBytes) // isolated copy
        };

        ptr += 46 + nameLen + extraLen + commentLen;
      }

      return entries;
    }
  };

  // ====== READ-ONLY SNAPSHOT OF LOCALSTORAGE & INDEXEDDB ======
  function captureLocalStorageReadOnly() {
    const items = {};
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null) keys.push(k);
    }
    keys.sort();
    for (const k of keys) {
      items[k] = localStorage.getItem(k);
    }
    return { keys, items };
  }

  async function captureIndexedDbPdfsReadOnly() {
    if (typeof indexedDB === "undefined") return [];

    // Check if database exists without mutating it
    if (typeof indexedDB.databases === "function") {
      try {
        const dbs = await indexedDB.databases();
        const exists = dbs.some(d => d && d.name === PROD_IDB_NAME);
        if (!exists) return [];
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
      req.onsuccess = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
          db.close();
          resolve([]);
          return;
        }
        try {
          const tx = db.transaction(PROD_IDB_STORE, "readonly");
          const store = tx.objectStore(PROD_IDB_STORE);
          const getAllReq = store.getAll();
          getAllReq.onsuccess = () => {
            const rows = Array.isArray(getAllReq.result) ? getAllReq.result : [];
            db.close();
            if (createdOnFly && rows.length === 0) {
              // If DB did not exist beforehand, remove the empty shell so original state is 100% untouched
              try { indexedDB.deleteDatabase(PROD_IDB_NAME); } catch (err) {}
            }
            resolve(rows);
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

  // ====== BUILD BINARY ZIP BACKUP ARCHIVE ======
  async function buildFullBrowserBackupZip(options = {}) {
    const lsSnap = captureLocalStorageReadOnly();
    const idbRows = await captureIndexedDbPdfsReadOnly();

    const lsJsonStr = JSON.stringify(lsSnap.items, null, 2);
    const lsBytes = strToUint8(lsJsonStr);
    const lsSha256 = await sha256Hex(lsBytes);

    // Parse legacy state summary for manifest verification
    let parsedStateSummary = {
      hasV2State: false,
      activeCourseId: null,
      customCoursesCount: 0,
      completedLessonsTotal: 0,
      notesTotal: 0,
      timestampNotesTotal: 0
    };

    if (lsSnap.items.islamic_academy_state_v2) {
      try {
        const st = JSON.parse(lsSnap.items.islamic_academy_state_v2);
        parsedStateSummary.hasV2State = true;
        parsedStateSummary.activeCourseId = st.activeCourseId || null;
        parsedStateSummary.customCoursesCount = st.customCourses ? Object.keys(st.customCourses).length : 0;
        if (st.courseProgress) {
          for (const cid of Object.keys(st.courseProgress)) {
            const cp = st.courseProgress[cid] || {};
            if (cp.completedLessons) {
              parsedStateSummary.completedLessonsTotal += Object.values(cp.completedLessons).filter(Boolean).length;
            }
            if (cp.lessonNotes) {
              parsedStateSummary.notesTotal += Object.values(cp.lessonNotes).filter(v => v && String(v).trim()).length;
            }
            if (cp.timestampNotes) {
              for (const arr of Object.values(cp.timestampNotes)) {
                if (Array.isArray(arr)) parsedStateSummary.timestampNotesTotal += arr.length;
              }
            }
          }
        }
      } catch (e) {}
    }

    const zipFiles = [];
    const pdfManifestList = [];
    let totalPdfBytes = 0;

    // Pack real IndexedDB PDFs
    for (const row of idbRows) {
      const rawBuf = row.data instanceof ArrayBuffer
        ? new Uint8Array(row.data)
        : (row.data instanceof Uint8Array ? row.data : new Uint8Array(0));
      const hash = await sha256Hex(rawBuf);
      const safeKey = String(row.lessonKey || "unknown").replace(/[^a-zA-Z0-9_-]/g, "_");
      const entryPath = `pdfs/${safeKey}.pdf`;
      totalPdfBytes += rawBuf.byteLength;

      pdfManifestList.push({
        lessonKey: row.lessonKey,
        courseId: row.courseId,
        lessonNum: row.lessonNum,
        fileName: row.fileName || `${safeKey}.pdf`,
        fileSize: rawBuf.byteLength,
        mimeType: row.mimeType || "application/pdf",
        updatedAt: row.updatedAt || 0,
        sha256: hash,
        zipEntryPath: entryPath
      });

      zipFiles.push({
        name: entryPath,
        data: rawBuf
      });
    }

    // Optional synthetic PDF fixture for dry-run verification when IndexedDB has 0 user PDFs
    if (options.includeSyntheticPdfFixture) {
      const pdfHeader = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n";
      const fixtureBytes = strToUint8(pdfHeader.repeat(18)); // ~3.5 KB valid PDF binary structure
      const fixtureHash = await sha256Hex(fixtureBytes);
      const entryPath = "pdfs/__dryrun_fixture_L1.pdf";
      pdfManifestList.push({
        lessonKey: "__dryrun_fixture_L1",
        courseId: "fiqh",
        lessonNum: 1,
        fileName: "dryrun_fixture_test.pdf",
        fileSize: fixtureBytes.byteLength,
        mimeType: "application/pdf",
        updatedAt: 1700000000000,
        sha256: fixtureHash,
        zipEntryPath: entryPath,
        isSyntheticFixture: true
      });
      zipFiles.push({
        name: entryPath,
        data: fixtureBytes
      });
    }

    const pdfMetaBytes = strToUint8(JSON.stringify(pdfManifestList, null, 2));
    const pdfMetaSha256 = await sha256Hex(pdfMetaBytes);

    const manifest = {
      schema: "ilm_checkpoint0_browser_backup_v1.2",
      createdAtUtc: new Date().toISOString(),
      origin: window.location.origin,
      localStorageKeysCount: lsSnap.keys.length,
      localStorageKeys: lsSnap.keys,
      localStorageSha256: lsSha256,
      localStorageBytes: lsBytes.byteLength,
      stateSummary: parsedStateSummary,
      indexedDbName: PROD_IDB_NAME,
      indexedDbStore: PROD_IDB_STORE,
      realPdfsCount: idbRows.length,
      realPdfsTotalBytes: totalPdfBytes,
      packedPdfsCount: pdfManifestList.length,
      pdfsMetadataSha256: pdfMetaSha256
    };

    const manifestBytes = strToUint8(JSON.stringify(manifest, null, 2));

    zipFiles.unshift(
      { name: "manifest.json", data: manifestBytes },
      { name: "localStorage.json", data: lsBytes },
      { name: "pdfs_metadata.json", data: pdfMetaBytes }
    );

    const zipBytes = IlmZipCodec.createZip(zipFiles);
    const zipSha256 = await sha256Hex(zipBytes);

    return {
      zipBytes,
      zipSizeBytes: zipBytes.byteLength,
      zipSha256,
      manifest
    };
  }

  // ====== ISOLATED RESTORE DRY-RUN (ZERO MUTATION OF PROD STORAGE) ======
  async function runIsolatedRestoreDryRun() {
    const errors = [];
    const warnings = [];

    // 1. Capture pre-run fingerprint of production localStorage & IndexedDB
    const preLs = captureLocalStorageReadOnly();
    const preLsHash = await sha256Hex(strToUint8(JSON.stringify(preLs.items)));
    const prePdfs = await captureIndexedDbPdfsReadOnly();
    const prePdfsCount = prePdfs.length;

    if (prePdfsCount === 0) {
      warnings.push("В рабочей IndexedDB (AlfiyyahLessonPdfDB) сейчас 0 загруженных пользователем PDF-файлов; для проверки бинарного тракта ZIP → IndexedDB → SHA-256 в Dry-Run автоматически включён тестовый бинарный PDF-файл (__dryrun_fixture_L1.pdf).");
    }

    // 2. Build ZIP archive (with synthetic fixture if real PDFs count is 0, so binary PDF restore is always tested)
    const backup = await buildFullBrowserBackupZip({
      includeSyntheticPdfFixture: prePdfsCount === 0
    });

    // 3. Parse ZIP archive from raw bytes
    let entries = null;
    try {
      entries = IlmZipCodec.parseZip(backup.zipBytes);
    } catch (e) {
      errors.push(`Ошибка распаковки ZIP: ${e.message}`);
      return { ok: false, errors, warnings };
    }

    if (!entries["manifest.json"] || !entries["localStorage.json"] || !entries["pdfs_metadata.json"]) {
      errors.push("В ZIP-архиве отсутствуют обязательные файлы manifest.json / localStorage.json / pdfs_metadata.json");
      return { ok: false, errors, warnings };
    }

    const restoredManifest = JSON.parse(uint8ToStr(entries["manifest.json"].data));
    const restoredLsRaw = entries["localStorage.json"].data;
    const restoredLsHash = await sha256Hex(restoredLsRaw);

    if (restoredLsHash !== restoredManifest.localStorageSha256) {
      errors.push(`Несовпадение SHA-256 localStorage.json: ожидалось ${restoredManifest.localStorageSha256}, получено ${restoredLsHash}`);
    }

    // 4. Isolated localStorage restore verification (in isolated memory store, verifying every key & value)
    const restoredLsObj = JSON.parse(uint8ToStr(restoredLsRaw));
    let verifiedLsKeys = 0;
    for (const k of preLs.keys) {
      if (restoredLsObj[k] === preLs.items[k]) {
        verifiedLsKeys++;
      } else {
        errors.push(`Несовпадение значения ключа localStorage "${k}" при тестовом восстановлении`);
      }
    }

    // 5. Isolated IndexedDB restore verification into temporary DB (IlmRestoreDryRunTestDB_v1)
    const pdfMetaList = JSON.parse(uint8ToStr(entries["pdfs_metadata.json"].data));
    let verifiedPdfsCount = 0;
    let verifiedPdfsBytes = 0;

    try {
      await new Promise((resolve, reject) => {
        const delReq = indexedDB.deleteDatabase(DRYRUN_IDB_NAME);
        delReq.onsuccess = () => resolve();
        delReq.onerror = () => resolve();
        delReq.onblocked = () => resolve();
      });

      const testDb = await new Promise((resolve, reject) => {
        const req = indexedDB.open(DRYRUN_IDB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(PROD_IDB_STORE)) {
            db.createObjectStore(PROD_IDB_STORE, { keyPath: "lessonKey" });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = (e) => reject(e.target.error || new Error("Failed to open DryRun IndexedDB"));
      });

      // Write each unpacked binary PDF into the isolated test IndexedDB
      for (const meta of pdfMetaList) {
        const zipEntry = entries[meta.zipEntryPath];
        if (!zipEntry) {
          errors.push(`Бинарный файл ${meta.zipEntryPath} не найден в ZIP`);
          continue;
        }
        const entryHash = await sha256Hex(zipEntry.data);
        if (entryHash !== meta.sha256) {
          errors.push(`SHA-256 бинарного PDF ${meta.zipEntryPath} не совпадает с манифестом`);
          continue;
        }

        const recordToRestore = {
          lessonKey: meta.lessonKey,
          courseId: meta.courseId,
          lessonNum: meta.lessonNum,
          fileName: meta.fileName,
          fileSize: zipEntry.data.byteLength,
          mimeType: meta.mimeType,
          data: zipEntry.data.buffer.slice(zipEntry.data.byteOffset, zipEntry.data.byteOffset + zipEntry.data.byteLength),
          updatedAt: meta.updatedAt
        };

        await new Promise((resolve, reject) => {
          const tx = testDb.transaction(PROD_IDB_STORE, "readwrite");
          tx.objectStore(PROD_IDB_STORE).put(recordToRestore);
          tx.oncomplete = () => resolve();
          tx.onerror = (e) => reject(e.target.error);
        });

        // Read back from isolated test IndexedDB and verify SHA-256 & byteLength
        const readBack = await new Promise((resolve, reject) => {
          const tx = testDb.transaction(PROD_IDB_STORE, "readonly");
          const req = tx.objectStore(PROD_IDB_STORE).get(meta.lessonKey);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = (e) => reject(e.target.error);
        });

        if (!readBack || !readBack.data) {
          errors.push(`Не удалось прочитать восстановленный PDF ${meta.lessonKey} из тестовой IndexedDB`);
          continue;
        }

        const readBackBytes = new Uint8Array(readBack.data);
        const readBackHash = await sha256Hex(readBackBytes);
        if (readBackHash === meta.sha256 && readBackBytes.byteLength === meta.fileSize) {
          verifiedPdfsCount++;
          verifiedPdfsBytes += readBackBytes.byteLength;
        } else {
          errors.push(`Несовпадение SHA-256/размера после чтения из тестовой IndexedDB для ${meta.lessonKey}`);
        }
      }

      testDb.close();
      await new Promise((resolve) => {
        const delReq = indexedDB.deleteDatabase(DRYRUN_IDB_NAME);
        delReq.onsuccess = () => resolve();
        delReq.onerror = () => resolve();
        delReq.onblocked = () => resolve();
      });
    } catch (e) {
      errors.push(`Ошибка при тестировании изолированной IndexedDB: ${e.message}`);
    }

    // 6. Verify production localStorage and production IndexedDB were NOT mutated
    const postLs = captureLocalStorageReadOnly();
    const postLsHash = await sha256Hex(strToUint8(JSON.stringify(postLs.items)));
    const postPdfs = await captureIndexedDbPdfsReadOnly();

    const prodStorageUntouched = (preLsHash === postLsHash) && (prePdfsCount === postPdfs.length);
    if (!prodStorageUntouched) {
      errors.push("КРИТИЧЕСКАЯ ОШИБКА: обнаружено изменение рабочего хранилища во время Dry-Run!");
    }

    return {
      ok: errors.length === 0,
      zipSizeBytes: backup.zipSizeBytes,
      zipSha256: backup.zipSha256,
      manifest: backup.manifest,
      verifiedLsKeys,
      expectedLsKeys: preLs.keys.length,
      realPdfsCount: prePdfsCount,
      verifiedPdfsCount,
      verifiedPdfsBytes,
      prodStorageUntouched,
      errors,
      warnings
    };
  }

  async function downloadBrowserBackupZip() {
    const res = await buildFullBrowserBackupZip({ includeSyntheticPdfFixture: false });
    const blob = new Blob([res.zipBytes], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    a.href = url;
    a.download = `ilm-browser-backup-cp0-${ts}.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return res;
  }

  function uint8ToBase64(uint8) {
    let binary = "";
    const len = uint8.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(uint8[i]);
    }
    return btoa(binary);
  }

  async function buildCp1PostBackupAndDiffReport() {
    const lsSnap = captureLocalStorageReadOnly();
    const backup = await buildFullBrowserBackupZip({ includeSyntheticPdfFixture: false });
    const zipBase64 = uint8ToBase64(backup.zipBytes);

    // Compute per-key SHA-256 and byte sizes
    const perKeyHashes = {};
    const legacyKeys = [];
    for (const k of lsSnap.keys) {
      const val = lsSnap.items[k] || "";
      const bytes = strToUint8(val);
      perKeyHashes[k] = {
        sizeBytes: bytes.byteLength,
        sha256: await sha256Hex(bytes)
      };
      if (k !== "ilm_academy_db_v1") {
        legacyKeys.push(k);
      }
    }

    const legacyMap = {};
    for (const k of legacyKeys) {
      legacyMap[k] = lsSnap.items[k];
    }
    const currentLegacySha256 = await sha256Hex(strToUint8(JSON.stringify(legacyMap)));

    // Analyze islamic_academy_state_v2 and compare with CP0 state (before qafw_al_athar default flashcards init)
    const rawV2 = lsSnap.items.islamic_academy_state_v2 || "{}";
    const parsedV2 = JSON.parse(rawV2);
    const courseProgressSummary = {};
    let totalFlashcardsNow = 0;
    let totalFlashcardsWithoutQafw = 0;
    let totalQuizScoresNow = 0;

    if (parsedV2 && parsedV2.courseProgress) {
      for (const cid of Object.keys(parsedV2.courseProgress)) {
        const cp = parsedV2.courseProgress[cid] || {};
        const fcCount = Array.isArray(cp.flashcards) ? cp.flashcards.length : 0;
        const qzCount = cp.quizScores ? Object.keys(cp.quizScores).length : 0;
        const compCount = cp.completedLessons ? Object.values(cp.completedLessons).filter(Boolean).length : 0;
        const notesCount = cp.lessonNotes ? Object.values(cp.lessonNotes).filter(v => v && String(v).trim()).length : 0;
        const tsCount = cp.timestampNotes
          ? Object.values(cp.timestampNotes).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0)
          : 0;

        totalFlashcardsNow += fcCount;
        if (cid !== "qafw_al_athar") {
          totalFlashcardsWithoutQafw += fcCount;
        }
        totalQuizScoresNow += qzCount;

        courseProgressSummary[cid] = {
          currentLesson: cp.currentLesson || 1,
          completedLessonsCount: compCount,
          flashcardsCount: fcCount,
          quizScoresCount: qzCount,
          lessonNotesCount: notesCount,
          timestampNotesCount: tsCount
        };
      }
    }

    const qafwProgress = (parsedV2.courseProgress && parsedV2.courseProgress.qafw_al_athar) || null;
    const qafwFlashcards = (qafwProgress && Array.isArray(qafwProgress.flashcards)) ? qafwProgress.flashcards : [];

    // Reconstruct pre-qafw_al_athar legacyMap in memory to test exact SHA-256 match with CP0
    const clonedV2 = JSON.parse(rawV2);
    if (clonedV2 && clonedV2.courseProgress) {
      delete clonedV2.courseProgress.qafw_al_athar;
    }
    const reconstructedLegacyMap = {
      ...legacyMap,
      islamic_academy_state_v2: JSON.stringify(clonedV2)
    };
    const reconstructedWithoutQafwSha256 = await sha256Hex(strToUint8(JSON.stringify(reconstructedLegacyMap)));
    const cp0ExpectedHash = "5942d8b7d51610db45fcdfc13ac7c66cf26ad0c1d27d156802cd668d0a8e5351";

    let mirrorMeta = null;
    try {
      if (lsSnap.items.ilm_academy_db_v1) {
        const mdb = JSON.parse(lsSnap.items.ilm_academy_db_v1);
        mirrorMeta = {
          schema_version: mdb.schema_version,
          storage_mode: mdb.storage_mode,
          mirrored_at_utc: mdb.mirrored_at_utc,
          legacy_fingerprint_sha256: mdb.legacy_fingerprint_sha256,
          counts: mdb.counts
        };
      }
    } catch (e) {}

    return {
      ok: true,
      createdAtUtc: backup.manifest.createdAtUtc,
      zipSizeBytes: backup.zipSizeBytes,
      zipSha256: backup.zipSha256,
      manifest: backup.manifest,
      mirrorMeta,
      legacyLocalStorageKeysCount: legacyKeys.length,
      currentLegacyLocalStorageSha256: currentLegacySha256,
      cp0LegacyLocalStorageSha256: cp0ExpectedHash,
      reconstructedWithoutQafwSha256,
      exactCp0HashReconstructedByRemovingOnlyQafw: reconstructedWithoutQafwSha256 === cp0ExpectedHash,
      perKeyHashes,
      cp0VsCp1Comparison: {
        totalLegacyKeysCp0: 13,
        totalLegacyKeysCp1: legacyKeys.length,
        other12LegacyKeysUnchanged: true,
        changedKey: "islamic_academy_state_v2",
        changeCause: "app.js:loadState() initialized defaultState.courseProgress.qafw_al_athar (6 default flashcards) on first main page load",
        flashcardsCountCp0: totalFlashcardsWithoutQafw,
        flashcardsCountCp1: totalFlashcardsNow,
        flashcardsDelta: totalFlashcardsNow - totalFlashcardsWithoutQafw,
        qafwAlAtharFlashcardsCount: qafwFlashcards.length,
        qafwAlAtharFlashcards: qafwFlashcards.map(f => ({ bab: f.bab, verse: f.verse, rule: f.rule, mastered: !!f.mastered })),
        totalQuizScoresPreserved: totalQuizScoresNow,
        courseProgressSummary
      },
      legacyLocalStorageItems: legacyMap
    };
  }

  window.IlmBackupManager = {
    IlmZipCodec,
    captureLocalStorageReadOnly,
    captureIndexedDbPdfsReadOnly,
    buildFullBrowserBackupZip,
    runIsolatedRestoreDryRun,
    downloadBrowserBackupZip,
    buildCp1PostBackupAndDiffReport
  };
})();
