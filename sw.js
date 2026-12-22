const CACHE = "aalim-shell-v6";
const SHELL = [
  "./index.html",
  "./css/app.css",
  "./manifest.webmanifest",
  "./public/media/icon.svg",
  "./public/media/icon-192.png",
  "./src/main.js",
  "./src/core/dom.js",
  "./src/core/router.js",
  "./src/core/data.js",
  "./src/core/store.js",
  "./src/core/pdfs.js",
  "./src/core/catalog.js",
  "./src/core/youtube.js",
  "./src/components/book-reader.js",
  "./src/components/quiz.js",
  "./src/features/home.js",
  "./src/features/course.js",
  "./src/features/lesson.js",
  "./src/features/lesson-content.js",
  "./src/features/library.js",
  "./src/features/majallah.js",
  "./src/features/glossary.js",
  "./src/features/labs.js",
  "./src/features/umrah.js",
  "./src/features/backup.js",
  "./public/modules/nahw-academy/index.html",
  "./public/modules/nahw-academy/app.js",
  "./public/modules/nahw-academy/subjects.html",
  "./public/modules/nahw-academy/subjects.js",
  "./public/modules/nahw-academy/data/modules/manifest.json",
  "./public/modules/nahw-academy/data/modules/m01.json",
  "./public/modules/nahw-academy/data/modules/m02.json",
  "./public/modules/nahw-academy/data/modules/m03.json",
  "./public/modules/nahw-academy/data/modules/m04.json",
  "./public/modules/nahw-academy/data/modules/m05.json",
  "./public/modules/nahw-academy/data/modules/m06.json",
  "./public/modules/nahw-academy/data/modules/m07.json",
  "./public/modules/nahw-academy/data/modules/m08.json",
  "./public/modules/nahw-academy/data/modules/m09.json",
  "./public/modules/nahw-academy/data/modules/m10.json",
  "./public/modules/nahw-academy/data/modules/m11.json",
  "./public/modules/nahw-academy/data/modules/m12.json",
];

const REVALIDATE_RE = /\.(?:js|css|html|webmanifest)$|\/manifest\.json$/;
const SKIP_CACHE_RE = /\/tools\/|\.(?:pdf|pptx)$/i;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  if (!u.href.startsWith(self.registration.scope)) return;
  if (SKIP_CACHE_RE.test(u.pathname)) return;

  const netReq = REVALIDATE_RE.test(u.pathname) ? new Request(e.request, { cache: "no-cache" }) : e.request;

  e.respondWith(
    fetch(netReq)
      .then((res) => {
        if (res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});
