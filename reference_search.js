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
    if (tabName === "hadeethenc") {
      loadHadeethEncCategories();
    }
  }

  document.querySelectorAll(".ilm-reference-tab").forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.referenceTab));
  });

  document.getElementById("closeIlmReferenceBtn")?.addEventListener("click", () => {
    section.classList.add("hidden");
  });

  // The iPhone app has no server of its own, so it asks the published site.
  const API_BASE = window.Capacitor?.isNativePlatform?.() ? "https://majlisul-ilm.pages.dev" : "";

  async function quranFetch(path) {
    let response;
    try {
      response = await fetch(API_BASE + path);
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
      const response = await fetch(`${API_BASE}/api/sunnah/collection?collection=${encodeURIComponent(collection)}&number=${encodeURIComponent(number)}`);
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
      const response = await fetch(`${API_BASE}/api/dorar?q=${encodeURIComponent(query)}&limit=10`);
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

  const hadeethEncStatus = document.getElementById("hadeethEncStatus");
  const hadeethEncCategory = document.getElementById("hadeethEncCategory");
  const hadeethEncList = document.getElementById("hadeethEncList");
  const hadeethEncMoreBtn = document.getElementById("hadeethEncMoreBtn");
  const hadeethEncDetail = document.getElementById("hadeethEncDetail");
  let hadeethEncPage = 1;
  let hadeethEncLastPage = 1;
  let hadeethEncCategoryId = "";
  let hadeethEncCategoriesLoaded = false;

  function appendTextElement(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text ?? "";
    parent.appendChild(element);
    return element;
  }

  async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (response.status === 404) {
      throw new Error("404");
    }
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    return response.json();
  }

  async function loadHadeethEncCategories() {
    if (hadeethEncCategoriesLoaded) return;
    setLoading(hadeethEncStatus, "جارٍ تحميل تصنيفات HadeethEnc...");
    try {
      const categories = await fetchJson("https://hadeethenc.com/api/v1/categories/roots/?language=ru");
      hadeethEncCategory.replaceChildren();
      if (!Array.isArray(categories) || !categories.length) {
        hadeethEncCategory.append(new Option("لا توجد تصنيفات", ""));
        setStatus(hadeethEncStatus, "empty", "لا توجد تصنيفات متاحة.");
        return;
      }
      categories.forEach((category) => {
        hadeethEncCategory.add(new Option(String(category.title || ""), String(category.id || "")));
      });
      hadeethEncCategoriesLoaded = true;
      setStatus(hadeethEncStatus, "success", "اختر تصنيفاً لعرض الأحاديث.");
      hadeethEncCategoryId = String(categories[0].id || "");
      hadeethEncCategory.value = hadeethEncCategoryId;
      await loadHadeethEncList(true);
    } catch (error) {
      setStatus(hadeethEncStatus, "error", error.message === "404"
        ? "لم يتم العثور على تصنيفات HadeethEnc."
        : "تعذر الاتصال بـ HadeethEnc.");
    }
  }

  function renderHadeethEncDetail(data) {
    hadeethEncDetail.replaceChildren();
    hadeethEncDetail.classList.remove("hidden");

    const head = appendTextElement(hadeethEncDetail, "div", "ilm-reference-card-head", "");
    appendTextElement(head, "span", "ilm-reference-kicker", `HadeethEnc — رقم ${data.id || ""}`);
    const sourceLink = document.createElement("a");
    sourceLink.className = "ilm-reference-source-link";
    sourceLink.href = `https://hadeethenc.com/en/hadeeth/${encodeURIComponent(data.id || "")}`;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "فتح السجل الأصلي ↗";
    head.appendChild(sourceLink);

    if (data.title) appendTextElement(hadeethEncDetail, "h3", "ilm-hadeethenc-title", data.title);
    if (data.hadeeth) appendTextElement(hadeethEncDetail, "blockquote", "ilm-hadith-text", data.hadeeth);
    if (data.hadeeth_ar) appendTextElement(hadeethEncDetail, "blockquote", "ilm-hadith-text ilm-hadeethenc-arabic", data.hadeeth_ar);

    const meta = document.createElement("dl");
    meta.className = "ilm-reference-meta";
    [
      ["درجة الحديث", data.grade],
      ["المصدر", data.attribution],
      ["الشرح", data.explanation]
    ].forEach(([label, value]) => {
      if (!value) return;
      const row = document.createElement("div");
      appendTextElement(row, "dt", "", label);
      appendTextElement(row, "dd", "", value);
      meta.appendChild(row);
    });
    hadeethEncDetail.appendChild(meta);

    const source = document.createElement("div");
    source.className = "ilm-reference-source";
    source.textContent = "المصدر: ";
    const apiLink = document.createElement("a");
    apiLink.href = "https://hadeethenc.com/en/api-docs";
    apiLink.target = "_blank";
    apiLink.rel = "noopener noreferrer";
    apiLink.textContent = "HadeethEnc API";
    source.appendChild(apiLink);
    hadeethEncDetail.appendChild(source);
  }

  async function loadHadeethEncDetail(id) {
    setLoading(hadeethEncStatus, "جارٍ تحميل نص الحديث والعربي والتفاصيل...");
    hadeethEncDetail.classList.add("hidden");
    try {
      const [ru, ar] = await Promise.all([
        fetchJson(`https://hadeethenc.com/api/v1/hadeeths/one/?id=${encodeURIComponent(id)}&language=ru`),
        fetchJson(`https://hadeethenc.com/api/v1/hadeeths/one/?id=${encodeURIComponent(id)}&language=ar`)
      ]);
      const detail = { ...ru, hadeeth_ar: ar.hadeeth || ar.hadeeth_ar || ar.text || "" };
      if (ru.hadeeth) detail.hadeeth = ru.hadeeth;
      if (!ru.hadeeth && ru.hadeeth_ar) detail.hadeeth = ru.hadeeth_ar;
      renderHadeethEncDetail(detail);
      setStatus(hadeethEncStatus, "success", "تم تحميل بيانات HadeethEnc.");
    } catch (error) {
      hadeethEncDetail.replaceChildren();
      hadeethEncDetail.classList.add("hidden");
      setStatus(hadeethEncStatus, "error", error.message === "404"
        ? "لم يُوجد هذا الحديث (404)."
        : "تعذر تحميل تفاصيل الحديث.");
    }
  }

  async function loadHadeethEncList(reset) {
    if (reset) {
      hadeethEncPage = 1;
      hadeethEncList.replaceChildren();
    }
    setLoading(hadeethEncStatus, "جارٍ تحميل أحاديث التصنيف...");
    hadeethEncMoreBtn.classList.add("hidden");
    try {
      const payload = await fetchJson(`https://hadeethenc.com/api/v1/hadeeths/list/?language=ru&category_id=${encodeURIComponent(hadeethEncCategoryId)}&page=${hadeethEncPage}&per_page=20`);
      const items = Array.isArray(payload.data) ? payload.data : [];
      if (reset && !items.length) {
        setStatus(hadeethEncStatus, "empty", "لا توجد أحاديث في هذا التصنيف.");
        return;
      }
      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ilm-reference-result ilm-hadeethenc-item";
        appendTextElement(button, "span", "ilm-reference-kicker", `حديث ${item.id || ""}`);
        appendTextElement(button, "strong", "", item.title || "حديث");
        appendTextElement(button, "span", "ilm-reference-open", "عرض النص والتفاصيل ←");
        button.addEventListener("click", () => loadHadeethEncDetail(item.id));
        hadeethEncList.appendChild(button);
      });

      if (payload.meta) {
        hadeethEncPage = Number(payload.meta.current_page || hadeethEncPage);
        hadeethEncLastPage = Number(payload.meta.last_page || hadeethEncPage);
      }
      if (hadeethEncPage < hadeethEncLastPage) {
        hadeethEncMoreBtn.classList.remove("hidden");
      }
      setStatus(hadeethEncStatus, "success", `عرضت ${hadeethEncList.children.length} حديثًا.`);
    } catch (error) {
      setStatus(hadeethEncStatus, "error", error.message === "404"
        ? "لم يوجد التصنيف المطلوب (404)."
        : "تعذر تحميل قائمة أحاديث HadeethEnc.");
    }
  }

  hadeethEncCategory?.addEventListener("change", () => {
    hadeethEncCategoryId = hadeethEncCategory.value;
    hadeethEncDetail.classList.add("hidden");
    loadHadeethEncList(true);
  });

  hadeethEncMoreBtn?.addEventListener("click", () => {
    if (hadeethEncPage < hadeethEncLastPage) {
      hadeethEncPage += 1;
      loadHadeethEncList(false);
    }
  });

  const hadithApiStatus = document.getElementById("hadithApiStatus");
  const hadithApiResult = document.getElementById("hadithApiResult");

  function renderHadithApiResult(data) {
    hadithApiResult.replaceChildren();
    hadithApiResult.classList.remove("hidden");

    const head = appendTextElement(hadithApiResult, "div", "ilm-reference-card-head", "");
    appendTextElement(head, "span", "ilm-reference-kicker", `${data.collectionName} — حديث ${data.number}`);
    const sourceLink = document.createElement("a");
    sourceLink.className = "ilm-reference-source-link";
    sourceLink.href = `https://sunnah.com/${data.sunnahSlug}:${encodeURIComponent(data.number)}`;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "السجل في Sunnah.com ↗";
    head.appendChild(sourceLink);

    const bilingual = document.createElement("div");
    bilingual.className = "ilm-hadith-bilingual";

    const arabicBlock = document.createElement("div");
    arabicBlock.className = "ilm-hadith-language-block";
    appendTextElement(arabicBlock, "strong", "ilm-hadith-language-label", "النص العربي");
    appendTextElement(arabicBlock, "blockquote", "ilm-hadith-text", data.arabicText || "لا يتوفر نص عربي.");
    bilingual.appendChild(arabicBlock);

    const russianBlock = document.createElement("div");
    russianBlock.className = "ilm-hadith-language-block";
    appendTextElement(russianBlock, "strong", "ilm-hadith-language-label", "Русский текст");
    appendTextElement(russianBlock, "blockquote", "ilm-hadith-text", data.russianText || "Русский перевод отсутствует.");
    bilingual.appendChild(russianBlock);

    hadithApiResult.appendChild(bilingual);

    const grades = [...(data.arabicHadith?.grades || []), ...(data.russianHadith?.grades || [])]
      .filter((grade, index, list) => grade && list.findIndex((item) => item.name === grade.name && item.grade === grade.grade) === index);
    if (grades.length) {
      const gradeBlock = document.createElement("div");
      gradeBlock.className = "ilm-dorar-grade";
      appendTextElement(gradeBlock, "strong", "", "درجة الحديث");
      const gradeText = document.createElement("span");
      grades.forEach((grade, index) => {
        appendTextElement(gradeText, "span", "ilm-hadith-grade-item", `${grade.grade || ""}${grade.name ? ` — ${grade.name}` : ""}${index < grades.length - 1 ? " • " : ""}`);
      });
      gradeBlock.appendChild(gradeText);
      hadithApiResult.appendChild(gradeBlock);
    }

    const source = document.createElement("div");
    source.className = "ilm-reference-source";
    source.textContent = "المصدر: ";
    const sourceLinkApi = document.createElement("a");
    sourceLinkApi.href = "https://github.com/fawazahmed0/hadith-api";
    sourceLinkApi.target = "_blank";
    sourceLinkApi.rel = "noopener noreferrer";
    sourceLinkApi.textContent = "hadith-api by fawazahmed0";
    source.appendChild(sourceLinkApi);
    appendTextElement(source, "span", "", " • jsDelivr CDN");
    hadithApiResult.appendChild(source);
  }

  document.getElementById("hadithApiForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const edition = document.getElementById("hadithApiEdition").value;
    const numberInput = document.getElementById("hadithApiNumber");
    const number = numberInput.value.trim();
    if (!number || Number(number) < 1) {
      setStatus(hadithApiStatus, "error", "أدخل رقم حديث صحيحاً.");
      return;
    }

    setLoading(hadithApiStatus, "جارٍ تحميل النص العربي والروسكي...");
    hadithApiResult.classList.add("hidden");
    hadithApiResult.replaceChildren();

    try {
      const arabicUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${edition}/${encodeURIComponent(number)}.json`;
      const russianUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/rus-${edition}/${encodeURIComponent(number)}.json`;
      const [arabicResponse, russianResponse] = await Promise.all([
        fetch(arabicUrl),
        fetch(russianUrl)
      ]);
      if (arabicResponse.status === 404 || russianResponse.status === 404) {
        setStatus(hadithApiStatus, "error", "لا يوجد حديث بهذا الرقم في أحد النسختين (404).");
        return;
      }
      if (!arabicResponse.ok && !russianResponse.ok) {
        throw new Error("network");
      }

      const arabicData = arabicResponse.ok ? await arabicResponse.json() : null;
      const russianData = russianResponse.ok ? await russianResponse.json() : null;
      const arabicHadith = arabicData?.hadiths?.[0] || null;
      const russianHadith = russianData?.hadiths?.[0] || null;
      if (!arabicHadith && !russianHadith) {
        setStatus(hadithApiStatus, "empty", "لم يُرجع المصدر نصاً لهذا الرقم.");
        return;
      }

      renderHadithApiResult({
        collectionName: edition === "bukhari" ? "صحيح البخاري" : "سنن أبي داود",
        sunnahSlug: edition === "bukhari" ? "bukhari" : "abudawud",
        number,
        arabicText: arabicHadith?.text || "",
        russianText: russianHadith?.text || "",
        arabicHadith,
        russianHadith
      });
      setStatus(hadithApiStatus, "success", arabicHadith && russianHadith
        ? "تم تحميل النصين العربي والروسكي."
        : "تم تحميل المتوفر فقط؛ ترجمة أخرى غير متاحة.");
    } catch (error) {
      setStatus(hadithApiStatus, "error", "تعذر الاتصال بـ hadith-api.");
    }
  });

  window.openIlmReference = function (tabName) {
    section.classList.remove("hidden");
    activateTab(tabName || "quran");
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };
})();
