// المنسّق الرئيسي للتطبيق: التوجيه عبر الهاش، المظهر، حجم الخط، وضع التركيز، النوافذ المنبثقة
import { SHEETS } from "./data/sheets.js";
import { TF_ITEMS } from "./data/tf.js";
import { FLASHCARDS } from "./data/flashcards.js";
import { QUIZ } from "./data/quiz.js";
import { ESSAYS } from "./data/essays.js";
import { exportBackupJson, getState, update } from "./state/store.js";
import { escHtml } from "./utils/arabic.js";
import { ICONS } from "./utils/icons.js";
import { renderHome } from "./views/home.js";
import { renderSheets } from "./views/sheets.js";
import { renderTf } from "./views/tf.js";
import { renderCards } from "./views/cards.js";
import { renderQuiz } from "./views/quiz.js";
import { renderEssays } from "./views/essays.js";
import { renderSyllabus } from "./views/syllabus.js";
import { createSearchModal } from "./views/search.js";

const ROUTES = {
  home: { label: "الرئيسية", render: renderHome },
  sheets: { label: "الدروس", render: renderSheets, count: SHEETS.length },
  tf: { label: "صواب وخطأ", render: renderTf, count: TF_ITEMS.length },
  cards: { label: "البطاقات", render: renderCards, count: FLASHCARDS.length },
  quiz: { label: "الاختبارات", render: renderQuiz, count: QUIZ.length },
  essays: { label: "المقالي", render: renderEssays, count: ESSAYS.length },
  syllabus: { label: "خريطة المقرر", render: renderSyllabus },
};

let activeController = null;
let searchModal = null;
let confirmCallback = null;
let currentRoute = { route: "home", params: {} };

function parseHashString(hashValue) {
  const raw = String(hashValue || "").replace(/^#/, "");
  if (!raw) return { route: "home", params: {} };
  const [routePart, queryPart] = raw.split("?");
  const route = ROUTES[routePart] ? routePart : "home";
  const params = {};
  if (queryPart) {
    const usp = new URLSearchParams(queryPart);
    for (const [k, v] of usp.entries()) params[k] = v;
  }
  return { route, params };
}

function parseHash() {
  try {
    if (window.location.hash) {
      return parseHashString(window.location.hash);
    }
  } catch {
    // الرجوع إلى المسار المحفوظ في الذاكرة داخل البيئات المعزولة
  }
  return currentRoute;
}

function buildHash(route, params = {}) {
  const safeRoute = ROUTES[route] ? route : "home";
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (!entries.length) return `#${safeRoute}`;
  const usp = new URLSearchParams(entries);
  return `#${safeRoute}?${usp.toString()}`;
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  document.body.classList.toggle("dark", isDark);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) {
    btn.innerHTML = `${isDark ? ICONS.sun : ICONS.moon}<span class="zen-label">${isDark ? "نهاري" : "ليلي"}</span>`;
    btn.setAttribute("aria-label", isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي");
  }
}

function applyFontScale(scale) {
  const safe = ["sm", "md", "lg"].includes(scale) ? scale : "md";
  document.documentElement.setAttribute("data-font", safe);
}

function setZenMode(enabled) {
  document.body.classList.toggle("zen-mode", Boolean(enabled));
}

function showToast(message) {
  const region = document.getElementById("toastRegion");
  if (!region) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.2s";
    setTimeout(() => el.remove(), 220);
  }, 2800);
}

function showConfirmModal({ title, message, confirmLabel = "تأكيد", danger = false, onConfirm }) {
  const backdrop = document.getElementById("confirmModal");
  if (!backdrop) return;
  document.getElementById("confirmModalTitle").textContent = title || "تأكيد الإجراء";
  document.getElementById("confirmModalMsg").textContent = message || "";
  const okBtn = document.getElementById("confirmModalOkBtn");
  okBtn.textContent = confirmLabel;
  okBtn.className = danger ? "btn btn-danger" : "btn btn-primary";
  confirmCallback = onConfirm;
  backdrop.classList.add("open");
  setTimeout(() => okBtn.focus(), 20);
}

function closeConfirmModal() {
  const backdrop = document.getElementById("confirmModal");
  if (backdrop) backdrop.classList.remove("open");
  confirmCallback = null;
}

function syncNavActive(route) {
  document.querySelectorAll("[data-nav-route]").forEach((el) => {
    const active = el.dataset.navRoute === route;
    el.classList.toggle("active", active);
    if (active) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
}

function renderNavCounts() {
  document.querySelectorAll("[data-nav-count]").forEach((el) => {
    const route = el.dataset.navCount;
    const count = ROUTES[route]?.count;
    if (typeof count === "number") el.textContent = String(count);
  });
}

let skipNextHashChange = false;

const app = {
  version: "2.0.0",
  navigate(route, params = {}) {
    const safeRoute = ROUTES[route] ? route : "home";
    const targetHash = buildHash(safeRoute, params);
    currentRoute = { route: safeRoute, params: { ...params } };
    try {
      if (window.location.hash !== targetHash) {
        skipNextHashChange = true;
        window.location.hash = targetHash;
        setTimeout(() => {
          skipNextHashChange = false;
        }, 50);
      }
    } catch {
      skipNextHashChange = false;
    }
    renderCurrentRoute(safeRoute, currentRoute.params);
  },
  openSearch() {
    searchModal?.open();
  },
  showToast,
  showConfirmModal,
  exportBackup: exportBackupJson,
};

function renderCurrentRoute(forcedRoute, forcedParams) {
  const main = document.getElementById("appMain");
  if (!main) return;
  const parsed = forcedRoute
    ? { route: ROUTES[forcedRoute] ? forcedRoute : "home", params: forcedParams || {} }
    : parseHash();
  const { route, params } = parsed;
  currentRoute = { route, params: { ...params } };

  if (activeController && typeof activeController.destroy === "function") {
    activeController.destroy();
  }
  activeController = null;

  syncNavActive(route);
  const res = ROUTES[route].render(main, app, params);
  if (res && typeof res === "object") activeController = res;

  update((st) => {
    st.lastVisited = {
      view: route,
      subject: params.subject || "all",
      itemId: params.id || null,
    };
  });

  if (!params.id) {
    try {
      window.scrollTo(0, 0);
    } catch {
      // تجاهل قيود التمرير في البيئات المعزولة
    }
  }
}

function initHeaderIcons() {
  const searchBtn = document.getElementById("openSearchBtn");
  if (searchBtn) {
    searchBtn.innerHTML = `${ICONS.search}<span class="search-trigger-label">ابحث في المقرر...</span>`;
  }
  const zenBtn = document.getElementById("zenModeBtn");
  if (zenBtn) {
    zenBtn.innerHTML = `${ICONS.focus}<span class="zen-label">تركيز</span>`;
  }

  const iconSlots = {
    "icon-home": ICONS.home,
    "icon-sheets": ICONS.book,
    "icon-tf": ICONS.checkSquare,
    "icon-cards": ICONS.cards,
    "icon-quiz": ICONS.exam,
    "icon-essays": ICONS.pen,
    "icon-syllabus": ICONS.map,
  };
  Object.entries(iconSlots).forEach(([cls, svg]) => {
    document.querySelectorAll(`.${cls}`).forEach((el) => {
      el.innerHTML = svg;
    });
  });
}

function bindGlobalEvents() {
  document.getElementById("openSearchBtn")?.addEventListener("click", () => searchModal?.open());
  document.getElementById("footerSearchBtn")?.addEventListener("click", () => searchModal?.open());

  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    const next = getState().theme === "dark" ? "light" : "dark";
    update((st) => {
      st.theme = next;
    });
    applyTheme(next);
  });

  document.getElementById("fontDecBtn")?.addEventListener("click", () => {
    const order = ["sm", "md", "lg"];
    const cur = order.indexOf(getState().fontScale);
    const next = order[Math.max(0, cur - 1)];
    update((st) => {
      st.fontScale = next;
    });
    applyFontScale(next);
    showToast("تم ضبط حجم الخط.");
  });

  document.getElementById("fontIncBtn")?.addEventListener("click", () => {
    const order = ["sm", "md", "lg"];
    const cur = order.indexOf(getState().fontScale);
    const next = order[Math.min(order.length - 1, cur + 1)];
    update((st) => {
      st.fontScale = next;
    });
    applyFontScale(next);
    showToast("تم ضبط حجم الخط.");
  });

  document.getElementById("zenModeBtn")?.addEventListener("click", () => setZenMode(true));
  document.getElementById("exitZenBtn")?.addEventListener("click", () => setZenMode(false));

  document.getElementById("confirmModalCancelBtn")?.addEventListener("click", closeConfirmModal);
  document.getElementById("confirmModalCloseBtn")?.addEventListener("click", closeConfirmModal);
  document.getElementById("confirmModalOkBtn")?.addEventListener("click", () => {
    const cb = confirmCallback;
    closeConfirmModal();
    if (typeof cb === "function") cb();
  });
  document.getElementById("confirmModal")?.addEventListener("click", (e) => {
    if (e.target.id === "confirmModal") closeConfirmModal();
  });

  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    const parsed = parseHashString(href);
    app.navigate(parsed.route, parsed.params);
  });

  window.addEventListener("hashchange", () => {
    if (skipNextHashChange) {
      skipNextHashChange = false;
      return;
    }
    renderCurrentRoute();
  });

  window.addEventListener("keydown", (e) => {
    // اختصار البحث العام
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchModal?.open();
      return;
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      searchModal?.open();
      return;
    }
    if (e.key === "Escape") {
      if (searchModal?.isOpen()) {
        searchModal.close();
        return;
      }
      if (document.getElementById("confirmModal")?.classList.contains("open")) {
        closeConfirmModal();
        return;
      }
      if (document.body.classList.contains("zen-mode")) {
        setZenMode(false);
        return;
      }
    }
    if (activeController && typeof activeController.onKeyDown === "function") {
      if (!searchModal?.isOpen() && !document.getElementById("confirmModal")?.classList.contains("open")) {
        activeController.onKeyDown(e);
      }
    }
  });

  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "ILM_SYNC_THEME") {
      const next = e.data.dark ? "dark" : "light";
      update((st) => {
        st.theme = next;
      });
      applyTheme(next);
    }
  });
}

function bootstrap() {
  try {
    if (window.self !== window.top) {
      document.documentElement.classList.add("is-embedded");
    }
  } catch {
    document.documentElement.classList.add("is-embedded");
  }
  initHeaderIcons();
  renderNavCounts();
  searchModal = createSearchModal(app);
  const st = getState();
  applyTheme(st.theme);
  applyFontScale(st.fontScale);
  bindGlobalEvents();
  try {
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#home");
    }
  } catch {
    // تجاهل قيود سجل المتصفح في البيئات المعزولة
  }
  renderCurrentRoute();
  window.AzharExamApp = app;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}

// تصدير مساعد التهريب للاستخدام الآمن إن لزم
export { escHtml };
