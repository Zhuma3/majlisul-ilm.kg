// Hash router: works from file://, any sub-path, Tauri and Capacitor.

const table = [];
let cleanup = null;
let navSeq = 0;

export function route(pattern, handler) {
  const keys = [];
  const escaped = pattern.replace(/[.+*?^${}()|[\]\\]/g, "\\$&");
  const rx = new RegExp(
    "^" + escaped.replace(/:([a-zA-Z]+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "/?$"
  );
  table.push({ rx, keys, handler });
}

export function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const qIdx = raw.indexOf("?");
  const rawPath = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
  const qs = qIdx >= 0 ? raw.slice(qIdx + 1) : "";
  const path = rawPath.startsWith("/") ? rawPath : "/" + rawPath;
  return { path: path || "/", query: Object.fromEntries(new URLSearchParams(qs)) };
}

export function href(path, query) {
  const qs = query ? new URLSearchParams(query).toString() : "";
  return "#" + path + (qs ? "?" + qs : "");
}

export function go(path, query) {
  location.hash = href(path, query);
}

/** Update the query string without re-rendering the view. */
export function replaceQuery(query) {
  const { path } = parseHash();
  history.replaceState(null, "", href(path, query));
}

export async function start(view, renderNotFound) {
  async function render() {
    const seq = ++navSeq;
    if (cleanup) {
      try { cleanup(); } catch (e) { console.error(e); }
      cleanup = null;
    }
    const { path, query } = parseHash();
    document.dispatchEvent(new CustomEvent("route", { detail: { path } }));
    for (const r of table) {
      const m = r.rx.exec(path);
      if (!m) continue;
      const params = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      const host = document.createElement("div");
      host.className = "route-root";
      view.replaceChildren(host);
      try {
        const nextCleanup = (await r.handler({ params, query, view: host })) || null;
        if (seq !== navSeq) {
          if (typeof nextCleanup === "function") {
            try { nextCleanup(); } catch (e) { console.error(e); }
          }
          return;
        }
        cleanup = nextCleanup;
      } catch (e) {
        if (seq !== navSeq) return;
        console.error(e);
        host.innerHTML = `<section class="card"><h2>تعذّر عرض الصفحة</h2><p>${String(e.message || e)}</p></section>`;
      }
      window.scrollTo(0, 0);
      return;
    }
    if (seq !== navSeq) return;
    view.innerHTML = "";
    renderNotFound(view, path);
  }
  window.addEventListener("hashchange", render);
  await render();
}
