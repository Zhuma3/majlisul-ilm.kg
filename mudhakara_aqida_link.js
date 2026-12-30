// ==========================================================================
// ILM ACADEMY — EXTERNAL LINK TO «مُذَاكَرَة — مقرر الأمور العامة وعلم المقولات»
// URL: https://zhuma3.github.io/aqida/
// ==========================================================================
(function () {
  "use strict";

  const AQIDA_URL = "https://zhuma3.github.io/aqida/";

  function upgradeMaqulatPill() {
    const pill = document.querySelector('button.faculty-pill[data-faculty="maqulat"]');
    if (!pill || pill.dataset.aqidaBound === "1") return;
    pill.dataset.aqidaBound = "1";
    pill.disabled = false;
    pill.removeAttribute("aria-disabled");
    pill.classList.remove("ilm-pill-soon");
    pill.innerHTML = 'العقيدة وعلم المقولات <span class="ilm-soon-tag" style="background:rgba(201,165,90,.24);color:inherit;">1</span>';
    pill.title = "الانتقال إلى قسم العقيدة وعلم الكلام والمقولات (أكاديمية مُذَاكَرَة)";
    pill.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      const sec = document.getElementById("ilmMudhakaraAqidaSection");
      if (sec) {
        sec.style.display = "block";
        sec.classList.remove("hidden", "ilm-filter-hidden");
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.open(AQIDA_URL, "_blank", "noopener,noreferrer");
      }
    });
  }

  function injectAqidaSection() {
    const usulSec = document.querySelector('section.ilm-dept-section[data-dept="usul"]');
    if (!usulSec) return;
    let sec = document.getElementById("ilmMudhakaraAqidaSection");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "ilmMudhakaraAqidaSection";
      sec.className = "ilm-dept-section";
      sec.setAttribute("data-dept", "mudhakara_aqida");
      sec.style.display = "block";
      sec.innerHTML =
        '<div class="ilm-dept-header">' +
          '<div class="ilm-dept-title-wrap">' +
            '<span class="ilm-dept-icon" aria-hidden="true">🕌</span>' +
            "<div>" +
              '<h2 class="ilm-dept-title">قسم العقيدة وعلم الكلام والمقولات</h2>' +
              '<p class="ilm-dept-sub">بوابة متخصصة لمقرر الأمور العامة في علم الكلام المحقَّق وعلم المقولات العشر</p>' +
            "</div>" +
          "</div>" +
          '<span class="ilm-dept-count">1 مادة</span>' +
        "</div>" +
        '<div class="ilm-dept-grid">' +
          '<a id="ilmMudhakaraAqidaCard" class="course-card-btn ilm-module-card-btn ilm-showcase-card" href="' + AQIDA_URL + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit;text-align:right;display:flex;flex-direction:column;">' +
            '<div class="ilm-course-cover ilm-cover-mantiq">' +
              '<span class="ilm-cover-level-pill ilm-level-advanced">متقدم</span>' +
              '<div class="ilm-cover-calligraphy">' +
                '<div class="ilm-cover-title">الأمور العامة</div>' +
                '<div class="ilm-cover-sub">أكاديمية مُذَاكَرَة • علم الكلام والمقولات</div>' +
              "</div>" +
            "</div>" +
            '<div class="course-card-top" style="margin-top:6px;">' +
              '<span class="course-cat-badge">العقيدة وعلم الكلام</span>' +
              '<span class="course-pct-badge ilm-badge-start">١٤ مسألة • ٥ وحدات</span>' +
            "</div>" +
            '<div class="course-card-title">مُذَاكَرَة — مقرر «الأمور العامة» وعلم المقولات العشر</div>' +
            '<div class="course-instructor-line">متن مصباح الأرواح للبيضاوي • شرح الأصفهاني والعبري</div>' +
            '<div class="course-card-meta">خريطة المقولات العشر • ١٠٠ مصطلح • ١٠ مراجع • ٦ تبويبات تفاعلية لكل مسألة</div>' +
            '<div class="ilm-card-cta-footer"><span class="ilm-module-open-link">↗ فتح منصة مُذَاكَرَة (موقع مستقل)</span></div>' +
          "</a>" +
        "</div>";
      usulSec.parentNode.insertBefore(sec, usulSec.nextSibling);
    }
    // Keep visible whenever the Usul section or "all" filter is visible
    const activePill = document.querySelector("button.faculty-pill.active");
    const activeFac = activePill ? activePill.getAttribute("data-faculty") : "all";
    const show = (!activeFac || activeFac === "all" || activeFac === "maqulat" || activeFac === "aqeedah");
    sec.classList.toggle("ilm-filter-hidden", !show);
    sec.classList.toggle("hidden", !show);
    sec.style.display = show ? "block" : "none";
  }

  function sync() {
    upgradeMaqulatPill();
    injectAqidaSection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sync);
  } else {
    sync();
  }

  let pending = false;
  const mo = new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      sync();
    });
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
