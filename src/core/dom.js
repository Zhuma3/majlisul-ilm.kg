// Small DOM & text helpers shared by every feature module.

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Event delegation: on(root, "click", "[data-act]", (event, element) => ...) */
export function on(root, type, selector, handler) {
  root.addEventListener(type, (e) => {
    const t = e.target instanceof Element ? e.target.closest(selector) : null;
    if (t && root.contains(t)) handler(e, t);
  });
}

export const arDigits = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

const HARAKAT_OR_TATWEEL = /[\u064B-\u065F\u0670\u0640]/;
const COMBINING_HARAKAT = /[\u064B-\u065F\u0670]/;

function normChar(ch) {
  if (HARAKAT_OR_TATWEEL.test(ch)) return "";
  if (ch === "أ" || ch === "إ" || ch === "آ" || ch === "ٱ") return "ا";
  if (ch === "ى") return "ي";
  if (ch === "ة") return "ه";
  const lc = ch.toLowerCase();
  return lc.length === 1 ? lc : ch;
}

/** Orthography-tolerant normalization for Arabic/Cyrillic/Latin search queries. */
export function normAr(s) {
  let out = "";
  const str = String(s ?? "");
  for (let i = 0; i < str.length; i++) out += normChar(str[i]);
  return out;
}

/**
 * Find `normQuery` (already passed through `normAr`) inside `raw` while mapping
 * normalized indices back to exact positions in `raw` and never slicing mid-haraka.
 */
export function findNormalizedSpan(raw, normQuery, before = 30, after = 80) {
  const str = String(raw ?? "");
  if (!normQuery) return null;
  let normStr = "";
  const map = [];
  for (let i = 0; i < str.length; i++) {
    const nc = normChar(str[i]);
    if (nc) {
      normStr += nc;
      map.push(i);
    }
  }
  const idx = normStr.indexOf(normQuery);
  if (idx < 0) return null;
  const rawStart = map[idx];
  const rawEnd = map[Math.min(map.length - 1, idx + normQuery.length - 1)] + 1;
  let s = Math.max(0, rawStart - before);
  let e = Math.min(str.length, rawEnd + after);
  while (s > 0 && COMBINING_HARAKAT.test(str[s])) s--;
  while (e < str.length && COMBINING_HARAKAT.test(str[e])) e++;
  return { rawStart, rawEnd, snip: str.slice(s, e).replace(/\s+/g, " ") };
}

export function debounce(fn, ms = 250) {
  let t;
  let pending = false;
  let lastArgs = [];
  const wrapped = (...a) => {
    lastArgs = a;
    pending = true;
    clearTimeout(t);
    t = setTimeout(() => {
      pending = false;
      fn(...lastArgs);
    }, ms);
  };
  wrapped.flush = (...a) => {
    if (!pending) return;
    pending = false;
    clearTimeout(t);
    fn(...(a.length ? a : lastArgs));
  };
  wrapped.cancel = () => {
    pending = false;
    clearTimeout(t);
  };
  return wrapped;
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

let toastTimer;
export function toast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

/** Lossless generic renderer for structured JSON content (strings, arrays, objects). */
export function renderValue(v, depth = 0) {
  if (v == null || v === "") return "";
  if (typeof v === "string") return `<p class="txt">${esc(v)}</p>`;
  if (typeof v === "number" || typeof v === "boolean") return `<span>${esc(v)}</span>`;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x === "string")) return `<ul class="list">${v.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return `<div class="stack">${v.map((x) => `<div class="mini-card">${renderValue(x, depth + 1)}</div>`).join("")}</div>`;
  }
  return `<dl class="kv">${Object.entries(v)
    .filter(([, x]) => x != null && x !== "")
    .map(([k, x]) => `<dt>${esc(k)}</dt><dd>${renderValue(x, depth + 1)}</dd>`)
    .join("")}</dl>`;
}
