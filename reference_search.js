(() => {
  "use strict";

  const section = document.getElementById("ilmReferenceSection");
  if (!section) return;

  const quranStatus = document.getElementById("quranReferenceStatus");
  const quranResults = document.getElementById("quranReferenceResults");
  const sunnahStatus = document.getElementById("sunnahReferenceStatus");
  const sunnahResults = document.getElementById("sunnahReferenceResults");
  const dorarStatus = document.getElementById("dorarReferenceStatus");
  const dorarResults = document.getElementById("dorarReferenceResults");

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function setStatus(element, kind, message) {
    element.className = `ilm-reference-status ${kind}`;
    element.textContent = message;
  }

  function setLoading(element, message) {
    setStatus(element, "loading", message);
  }

  function stripHtml(value) {
    const template = document.createElement("template");
    template.innerHTML = String(value || "");
    return template.content.textContent || "";
  }

  function activateTab(tabName) {
    document.querySelectorAll(".ilm-reference-tab").forEach((tab) => {
      const active = tab.dataset.referenceTab === tabName;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".ilm-reference-pane").forEach((pane) => {
      const active = pane.dataset.referencePane === tabName;
      pane.classList.toggle("active", active);
      pane.hidden = !active;
    });
  }

  document.querySelectorAll(".ilm-reference-tab").forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.referenceTab));
  });

  document.getElementById("closeIlmReferenceBtn")?.addEventListener("click", () => {
    section.classList.add("hidden");
  });

  async function quranFetch(path) {
    let response;
    try {
      response = await fetch(path);
    } catch (error) {
      response = null;
    }
    if (!response || (response.status === 404 && path.startsWith("/api/quran/"))) {
      const fallbackUrl = new URL(path, window.location.origin);
      if (fallbackUrl.pathname === "/api/quran/search") {
        const upstream = new URL("https://api.quran.com/api/v4/search");
        upstream.searchParams.set("q", fallbackUrl.searchParams.get("q") || "");
        upstream.searchParams.set("size", fallbackUrl.searchParams.get("size") || "10");
        upstream.searchParams.set("page", fallbackUrl.searchParams.get("page") || "1");
        response = await fetch(upstream);
      } else if (fallbackUrl.pathname === "/api/quran/ayah") {
        const key = fallbackUrl.searchParams.get("key");
        const translation = fallbackUrl.searchParams.get("translation") || "78";
        const tafsir = fallbackUrl.searchParams.get("tafsir") || "16";
        const reciter = fallbackUrl.searchParams.get("reciter") || "1";
        const verseUrl = new URL(`https://api.quran.com/api/v4/verses/by_key/${encodeURIComponent(key)}`);
        verseUrl.searchParams.set("language", "ar");
        verseUrl.searchParams.set("words", "false");
        verseUrl.searchParams.set("translations", translation);
        const [verseResponse, tafsirResponse, audioResponse] = await Promise.all([
          fetch(verseUrl),
          fetch(`https://api.quran.com/api/v4/tafsirs/${tafsir}/by_ayah/${encodeURIComponent(key)}`),
          fetch(`https://api.quran.com/api/v4/recitations/${reciter}/by_ayah/${encodeURIComponent(key)}`)
        ]);
        if (!verseResponse.ok) throw new Error("تعذر تحميل الآية.");
        const versePayload = await verseResponse.json();
        const tafsirPayload = tafsirResponse.ok ? await tafsirResponse.json() : null;
        const audioPayload = audioResponse.ok ? await audioResponse.json() : null;
        const relativeAudio = audioPayload?.audio_files?.[0]?.url;
        return {
          verse: versePayload.verse,
          tafsir: tafsirPayload?.tafsir || null,
          audioUrl: relativeAudio ? `https://audio.qurancdn.com/${relativeAudio}` : null
        };
      }
    }
    if (!response) {
      throw new Error("تعذر الاتصال بخدمة القرآن.");
    }
    if (!response.ok) {
      throw new Error(response.status === 404 ? "لم يتم العثور على المرجع." : "تعذر تحميل بيانات القرآن.");
    }
    return response.json();
  }

  async function loadAyah(verseKey) {
    const normalized = String(verseKey).trim();
    if (!/^[1-9]\d*:[1-9]\d*$/.test(normalized)) {
      setStatus(quranStatus, "error", "أدخل المرجع بصيغة 2:255.");
      return;
    }

    setLoading(quranStatus, "جارٍ تحميل الآية والترجمة والتفسير...");
    quranResults.innerHTML = "";

    try {
      const data = await quranFetch(`/api/quran/ayah?key=${encodeURIComponent(normalized)}&translation=78&tafsir=16&reciter=1`);
      const verse = data.verse;
      const tafsir = stripHtml(data.tafsir?.text || "");
      const translation = verse?.translations?.[0]?.text || "";
      const audioUrl = data.audioUrl;
      const ayahParts = normalized.split(":");
      const quranPageUrl = `https://quran.com/${encodeURIComponent(ayahParts[0])}/${encodeURIComponent(ayahParts[1])}`;

      quranResults.innerHTML = `
        <article class="ilm-reference-card">
          <div class="ilm-reference-card-head">
            <span class="ilm-reference-kicker">آية ${escapeHtml(normalized)}</span>
            <a class="ilm-reference-source-link" href="${quranPageUrl}" target="_blank" rel="noopener noreferrer">فتح على القرآن الكريم ↗</a>
          </div>
          <blockquote class="ilm-ayah-text" lang="ar" dir="rtl">${escapeHtml(verse?.text_uthmani || "")}</blockquote>
          ${translation ? `<div class="ilm-reference-block"><strong>الترجمة الروسية</strong><p dir="ltr" lang="ru">${escapeHtml(translation)}</p></div>` : ""}
          ${tafsir ? `<div class="ilm-reference-block"><strong>التفسير الميسر</strong><p>${escapeHtml(tafsir).replace(/\n/g, "<br>")}</p></div>` : ""}
          ${audioUrl ? `<div class="ilm-reference-block"><strong>تلاوة متاحة</strong><audio controls preload="none" src="${escapeHtml(audioUrl)}"></audio></div>` : ""}
          <div class="ilm-reference-source">المصدر: <a href="https://api.quran.com/" target="_blank" rel="noopener noreferrer">Quran Foundation API</a> • السورة والآية والقراءة والتفسير من حقل المصدر</div>
        </article>
      `;
      setStatus(quranStatus, "success", "تم تحميل المرجع من Quran Foundation.");
    } catch (error) {
      setStatus(quranStatus, "error", error.message);
      const ayahParts = normalized.split(":");
      const quranPageUrl = `https://quran.com/${encodeURIComponent(ayahParts[0])}/${encodeURIComponent(ayahParts[1])}`;
      quranResults.innerHTML = `<div class="ilm-reference-empty">يمكنك فتح المرجع مباشرةً على <a href="${quranPageUrl}" target="_blank" rel="noopener noreferrer">quran.com/${escapeHtml(ayahParts[0])}/${escapeHtml(ayahParts[1])}</a>.</div>`;
    }
  }

  document.getElementById("quranReferenceForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = document.getElementById("quranReferenceQuery").value.trim();
    if (!query) {
      setStatus(quranStatus, "error", "اكتب كلمة للبحث أو مرجع آية.");
      return;
    }

    const ayahMatch = query.match(/^(\d{1,3}):(\d{1,3})$/);
    if (ayahMatch) {
      await loadAyah(`${ayahMatch[1]}:${ayahMatch[2]}`);
      return;
    }

    setLoading(quranStatus, "جارٍ البحث في آيات القرآن...");
    quranResults.innerHTML = "";

    try {
      const data = await quranFetch(`/api/quran/search?q=${encodeURIComponent(query)}&size=10&page=1`);
      const results = data?.search?.results || [];
      if (!results.length) {
        setStatus(quranStatus, "empty", "لا توجد نتائج مطابقة.");
        quranResults.innerHTML = `<div class="ilm-reference-empty">جرّب كلمة أقصر أو صيغة عربية أخرى.</div>`;
        return;
      }

      quranResults.innerHTML = results.map((item) => `
        <button type="button" class="ilm-reference-result" data-verse-key="${escapeHtml(item.verse_key)}">
          <span class="ilm-reference-kicker">${escapeHtml(item.verse_key)}</span>
          <strong lang="ar" dir="rtl">${escapeHtml(item.text)}</strong>
          <span class="ilm-reference-open">عرض الآية والترجمة والتفسير ←</span>
        </button>
      `).join("");

      quranResults.querySelectorAll("[data-verse-key]").forEach((button) => {
        button.addEventListener("click", () => loadAyah(button.dataset.verseKey));
      });
      setStatus(quranStatus, "success", `عثرنا على ${results.length} نتيجة.`);
    } catch (error) {
      setStatus(quranStatus, "error", error.message);
    }
  });

  document.getElementById("sunnahTextSearchForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = document.getElementById("sunnahTextQuery").value.trim();
    if (!query) {
      setStatus(sunnahStatus, "error", "اكتب عبارة للبحث في Sunnah.com.");
      return;
    }
    const url = `https://sunnah.com/search?q=${encodeURIComponent(query)}`;
    sunnahResults.innerHTML = `
      <article class="ilm-reference-card">
        <div class="ilm-reference-card-head">
          <span class="ilm-reference-kicker">البحث الأصلي</span>
          <a class="ilm-reference-source-link" href="${url}" target="_blank" rel="noopener noreferrer">فتح نتائج Sunnah.com ↗</a>
        </div>
        <p>سيتم تنفيذ البحث على محرك Sunnah.com، لأن واجهة نصوصه لا توفر نقاط بحث عامة قابلة للاستخدام دون ترخيص منفصل.</p>
        <div class="ilm-reference-source">المصدر: <a href="https://sunnah.com/" target="_blank" rel="noopener noreferrer">Sunnah.com</a></div>
      </article>
    `;
    setStatus(sunnahStatus, "success", "تم إعداد رابط البحث الأصلي.");
  });

  document.getElementById("sunnahNumberForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const collection = document.getElementById("sunnahCollection").value;
    const number = document.getElementById("sunnahNumber").value.trim();
    if (!number) {
      setStatus(sunnahStatus, "error", "أدخل رقم الحديث.");
      return;
    }
    setLoading(sunnahStatus, "جارٍ طلب تسجيل الحديث...");
    sunnahResults.innerHTML = "";

    try {
      const response = await fetch(`/api/sunnah/collection?collection=${encodeURIComponent(collection)}&number=${encodeURIComponent(number)}`);
      if (response.status === 503 || response.status === 404) {
        const url = `https://sunnah.com/${collection}:${number}`;
        sunnahResults.innerHTML = `<div class="ilm-reference-empty">المفتاح السري غير مُعدّ للـ API. افتح السجل الأصلية مباشرةً من <a href="${url}" target="_blank" rel="noopener noreferrer">Sunnah.com (${escapeHtml(number)})</a>.</div>`;
        setStatus(sunnahStatus, "error", "تحتاج Sunnah.com إلى مفتاح API للنتائج المدمجة.");
        return;
      }
      if (!response.ok) throw new Error("تعذر تحميل حديث Sunnah.com.");
      const data = await response.json();
      const hadith = Array.isArray(data?.hadith) ? data.hadith.find((item) => item.lang === "ar") || data.hadith[0] : null;
      if (!hadith) throw new Error("لم يُرجع المصدر نتيجة.");
      const grade = hadith?.grades?.[0];
      const url = `https://sunnah.com/${collection}:${number}`;
      sunnahResults.innerHTML = `
        <article class="ilm-reference-card">
          <div class="ilm-reference-card-head">
            <span class="ilm-reference-kicker">${escapeHtml(data.collection || collection)} — حديث ${escapeHtml(number)}</span>
            <a class="ilm-reference-source-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">فتح السجل الأصلي ↗</a>
          </div>
          ${hadith.body ? `<blockquote class="ilm-hadith-text" lang="ar" dir="rtl">${escapeHtml(hadith.body)}</blockquote>` : ""}
          ${grade ? `<div class="ilm-dorar-grade"><strong>الدرجة في Sunnah.com</strong><span>${escapeHtml(grade.grade || "")}${grade.graded_by ? ` — ${escapeHtml(grade.graded_by)}` : ""}</span></div>` : ""}
          <div class="ilm-reference-source">المصدر: <a href="https://sunnah.com/" target="_blank" rel="noopener noreferrer">Sunnah.com API</a> • الرقم: ${escapeHtml(number)}</div>
        </article>
      `;
      setStatus(sunnahStatus, "success", "تم تحميل السجل من Sunnah.com.");
    } catch (error) {
      setStatus(sunnahStatus, "error", error.message);
    }
  });

  document.getElementById("dorarReferenceForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = document.getElementById("dorarReferenceQuery").value.trim();
    if (!query) {
      setStatus(dorarStatus, "error", "اكتب نص الحديث للتحقق.");
      return;
    }
    setLoading(dorarStatus, "جارٍ التحقق في الموسوعة الحديثية...");
    dorarResults.innerHTML = "";

    try {
      const response = await fetch(`/api/dorar?q=${encodeURIComponent(query)}&limit=10`);
      const payload = await response.json().catch(() => ({}));
      if (response.status === 404 || (response.status === 503 && payload.error === "token_missing")) {
        dorarResults.innerHTML = `<div class="ilm-reference-empty">خدمة الدرر السنية تحتاج توكنًا خاصًا لمؤسسة موسوعة الدرر السنية. <a href="https://dorar.net/api-services/request" target="_blank" rel="noopener noreferrer">طلب الوصول الرسمي</a>.</div>`;
        setStatus(dorarStatus, "error", "لم يُعدّ توكن الدرر السنية بعد.");
        return;
      }
      if (!response.ok) throw new Error(payload.message || "تعذر الاتصال بخدمة الدرر السنية.");
      const results = payload.data || [];
      if (!results.length) {
        setStatus(dorarStatus, "empty", "لا توجد نتائج في الموسوعة الحديثية.");
        dorarResults.innerHTML = `<div class="ilm-reference-empty">جرّب عبارة أقصر أو اكتب كلمات متصلة بالنص المعروف.</div>`;
        return;
      }

      dorarResults.innerHTML = results.map((item) => `
        <article class="ilm-reference-card ilm-dorar-card">
          ${item.text ? `<blockquote class="ilm-hadith-text" lang="ar" dir="rtl">${escapeHtml(item.text)}</blockquote>` : ""}
          <div class="ilm-dorar-grade"><strong>حكم المحدث</strong><span>${escapeHtml(item.grade || "غير متوفر")}</span></div>
          <dl class="ilm-reference-meta">
            ${item.narrator ? `<div><dt>الراوي</dt><dd>${escapeHtml(item.narrator)}</dd></div>` : ""}
            ${item.muhaddith ? `<div><dt>المحدث</dt><dd>${escapeHtml(item.muhaddith)}</dd></div>` : ""}
            ${item.source ? `<div><dt>المصدر</dt><dd>${escapeHtml(item.source)}${item.page_or_number ? ` — ${escapeHtml(item.page_or_number)}` : ""}</dd></div>` : ""}
          </dl>
          ${item.url ? `<a class="ilm-reference-source-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">فتح بطاقة الحديث في الدرر السنية ↗</a>` : ""}
          <div class="ilm-reference-source">المصدر: <a href="https://dorar.net/" target="_blank" rel="noopener noreferrer">الدرر السنية</a> • الحكم والراوي والمصدر كما وردت في استجابة API</div>
        </article>
      `).join("");
      setStatus(dorarStatus, "success", `عُرضت ${results.length} نتيجة من الدرر السنية.`);
    } catch (error) {
      setStatus(dorarStatus, "error", error.message);
    }
  });

  window.openIlmReference = function (tabName) {
    section.classList.remove("hidden");
    activateTab(tabName || "quran");
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };
})();
