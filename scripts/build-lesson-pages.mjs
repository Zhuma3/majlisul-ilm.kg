// Собирает страницы уроков для поиска и превью ссылок: lesson/**/*.html и sitemap.xml.
// Запускать после правки lessons_data.js, списка курсов в app.js, уроков «Любаба», мунāзары или «Альфии»:
// npm run build:lessons
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://majlisul-ilm.pages.dev";
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

function slice(file, start, end) {
  const src = read(file);
  const from = start ? src.indexOf(start) : 0;
  const to = src.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`${file}: не найдено «${start}» … «${end}»`);
  return src.slice(from, to);
}

// Данные лежат в браузерных скриптах; берём из них только объявления данных, без кода страницы.
const ctx = vm.createContext({ window: {} });
vm.runInContext(read("lessons_data.js"), ctx);
vm.runInContext(read("alfiyyah_index_data.js"), ctx);
const appSrc = read("app.js");
const coursesEnd = appSrc.indexOf("\n};", appSrc.indexOf("const BUILTIN_COURSES = {")) + 3;
vm.runInContext(appSrc.slice(0, coursesEnd), ctx);
vm.runInContext(slice("lubab_academic_core.js", "const LUBAB_30_LESSONS = {", "let currentLubabPage"), ctx);
vm.runInContext(slice("munazara_academic_core.js", "const MUNAZARA_10_LESSONS = {", "const MUNAZARA_SOURCES_REGISTRY"), ctx);
const { courses, lubab, munazara, alfiyyah } = vm.runInContext(
  "({ courses: Object.values(BUILTIN_COURSES), lubab: LUBAB_30_LESSONS, munazara: MUNAZARA_10_LESSONS, alfiyyah: window.ALFIYYAH_INDEX.lessons })",
  ctx
);

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cyr = s => /[Ѐ-ӿ]/.test(s);
// Арабские названия — ar; кириллица в курсах киргизских преподавателей — ky.
const langAttr = s => (cyr(s) ? ' lang="ky" dir="auto"' : "");

// Тема урока; "" — темы нет, отдельная страница не создаётся.
function lessonInfo(course, video) {
  const n = video.lesson;
  const seg = video.title.split("|").map(s => s.trim());
  switch (course.id) {
    case "alfiyyah": {
      const l = alfiyyah[n - 1];
      return { topic: l.topic, source: l.sourceCitation, verses: l.verses };
    }
    case "fiqh": {
      const l = lubab[n];
      if (l) return { topic: l.titleAr, topicRu: l.titleRu, section: l.moduleTitleAr, source: l.pagesDisplay, objectives: l.objectives };
      return { topic: (video.title.match(/\/\s*\d+\s*\/\s*(\S.+)$/) || [])[1] || "" };
    }
    case "munazara": {
      const l = munazara[n];
      return { topic: l.titleAr, topicRu: l.titleRu, section: l.moduleTitleAr, objectives: l.objectives };
    }
    case "mantiq":
      return { topic: seg[2] };
    case "mantiq_beginners":
      return { topic: seg[2] };
    case "qafw_al_athar":
      return { topic: (video.title.match(/\((?!\s*الدرس)([^()]+)\)/) || [])[1]?.trim() || "" };
    default:
      return { topic: "" };
  }
}

// Длительность "1:00:23" или "49:13" в ISO 8601: PT1H0M23S.
const isoDuration = d => {
  const [s, m, h = 0] = d.split(":").map(Number).reverse();
  return `PT${h ? `${h}H` : ""}${m}M${s}S`;
};
// Организация, которая ведёт сайт; та же запись стоит у курсов как provider.
const PROVIDER = { "@type": "EducationalOrganization", name: "أكاديمية العلوم الشرعية والعقلية", url: `${SITE}/` };
const breadcrumbs = items => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([url, name], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url }))
});

function layout({ url, title, description, body, graph }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${SITE}${url}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="عِلْم" />
  <meta property="og:locale" content="ar" />
  <meta property="og:url" content="${SITE}${url}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${SITE}/assets/og-preview.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#1f4d3a" />
  <link rel="icon" type="image/svg+xml" href="/assets/icons/icon.svg" />
  <link rel="stylesheet" href="/lesson/lesson.css?v=1" />
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>
</head>
<body>
${body}
</body>
</html>
`;
}

const crumbs = items =>
  `<nav aria-label="مسار الصفحة">${items.map(([href, t]) => `<a href="${href}"${langAttr(t)}>${esc(t)}</a>`).join(" › ")}</nav>`;

const files = new Map();
const urls = ["/", "/azhar-exam-prep/", "/mantiq/", "/nahw-academy/", "/lesson/"];
const HOME = ["/", "الرئيسية"];
const INDEX = ["/lesson/", "فهرس الدروس"];
const counts = {};

for (const course of courses) {
  const base = `/lesson/${course.id}/`;
  const lessons = course.videos.map(video => ({ video, n: video.lesson, ...lessonInfo(course, video) }));
  const withPage = lessons.filter(l => l.topic);
  counts[course.id] = withPage.length;
  const shared = id => course.videos.filter(v => v.videoId === id).length > 1;

  const inLanguage = cyr(course.instructor) ? "ky" : "ar";
  const courseRef = { "@type": "Course", "@id": `${SITE}${base}#course`, name: course.title, url: SITE + base };
  const courseDescription = `فهرس دروس «${course.title}» (${course.instructor}): عدد الدروس المرئية ${lessons.length}.`;

  urls.push(base);
  files.set(`${course.id}/index.html`, layout({
    url: base,
    title: `${course.title} — فهرس الدروس | عِلْم`,
    description: courseDescription,
    graph: [
      { ...courseRef, description: courseDescription, inLanguage, provider: PROVIDER },
      breadcrumbs([HOME, INDEX, [base, course.title]])
    ],
    body: `<main>
${crumbs([HOME, INDEX])}
<h1${langAttr(course.title)}>${esc(course.title)}</h1>
<p class="meta"${langAttr(course.instructor)}>${esc(course.instructor)}</p>
<a class="open" href="/#/course/${course.id}">▶ افتح المقرر</a>
<ol>
${lessons.map(l => {
  const t = l.topic || l.video.title;
  return `<li value="${l.n}"><a href="${l.topic ? `${base}${l.n}` : `/#/lesson/${course.id}/${l.n}`}"${langAttr(t)}>${esc(t)}</a></li>`;
}).join("\n")}
</ol>
</main>`
  }));

  withPage.forEach((l, i) => {
    const url = `${base}${l.n}`;
    urls.push(url);
    const step = (to, label, rel) => (to ? `<a rel="${rel}" href="${base}${to.n}">${label}: ${esc(to.topic)}</a>` : "");
    files.set(`${course.id}/${l.n}.html`, layout({
      url,
      title: `${l.topic} — ${course.title}، الدرس ${l.n} | عِلْم`,
      description: `الدرس ${l.n} من «${course.title}»: ${l.topic}. ${course.instructor}.`,
      graph: [
        {
          "@type": "LearningResource",
          name: l.topic,
          url: SITE + url,
          inLanguage,
          position: l.n,
          ...(l.video.duration && !shared(l.video.videoId) ? { timeRequired: isoDuration(l.video.duration) } : {}),
          isPartOf: courseRef
        },
        breadcrumbs([HOME, INDEX, [base, course.title], [url, l.topic]])
      ],
      body: `<main>
${crumbs([HOME, INDEX, [base, course.title]])}
<h1>${esc(l.topic)}</h1>
${l.topicRu ? `<p class="ru" lang="ru" dir="ltr">${esc(l.topicRu)}</p>\n` : ""}<p class="meta">الدرس ${l.n} من ${lessons.length}${l.section ? ` • ${esc(l.section)}` : ""}${l.video.duration && !shared(l.video.videoId) ? ` • المدة <span dir="ltr">${esc(l.video.duration)}</span>` : ""}</p>
<p class="meta">${esc(course.instructor)}</p>
<a class="open" href="/#/lesson/${course.id}/${l.n}">▶ افتح الدرس</a>
${l.verses?.length ? `<h2>أبيات الدرس</h2>
<div class="verses">
${l.verses.map(v => `<p><b>${esc(v.num)}</b> ${esc(v.sadr)} ۞ ${esc(v.ajuz)}</p>`).join("\n")}
</div>
<p class="meta">ألفية ابن مالك، من «شرح ابن عقيل»: ${esc(l.source)}</p>
` : ""}${l.objectives?.length ? `<h2>أهداف الدرس</h2>
<ul>
${l.objectives.map(o => `<li>${esc(o.ar)}${o.ru ? `<span class="ru" lang="ru" dir="ltr">${esc(o.ru)}</span>` : ""}</li>`).join("\n")}
</ul>
` : ""}${l.source && !l.verses ? `<p class="meta">المصدر: اللباب في شرح الكتاب، ${esc(l.source)}</p>\n` : ""}${shared(l.video.videoId) ? "" : `<p class="meta">عنوان التسجيل: <a href="https://www.youtube.com/watch?v=${encodeURIComponent(l.video.videoId)}">${esc(l.video.title)}</a></p>\n`}<nav class="steps" aria-label="دروس مجاورة">${step(withPage[i - 1], "السابق", "prev")}${step(withPage[i + 1], "التالي", "next")}</nav>
</main>`
    }));
  });
}

files.set("index.html", layout({
  url: "/lesson/",
  title: "فهرس الدروس | أكاديمية العلوم الشرعية والعقلية",
  graph: [
    {
      "@type": "ItemList",
      itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.title, url: `${SITE}/lesson/${c.id}/` }))
    },
    breadcrumbs([HOME, INDEX])
  ],
  description: `فهرس المقررات المرئية: ${courses.map(c => c.title.split("|")[0].trim()).join("، ")}.`,
  body: `<main>
${crumbs([HOME])}
<h1>فهرس الدروس</h1>
<ul>
${courses.map(c => `<li><a href="/lesson/${c.id}/"${langAttr(c.title)}>${esc(c.title)}</a> <span class="meta">عدد الدروس: ${c.videos.length}</span></li>`).join("\n")}
</ul>
</main>`
}));

// Удаляем только прошлую сборку: lesson.css в этой папке пишется руками.
const OUT = path.join(ROOT, "lesson");
for (const f of fs.readdirSync(OUT, { recursive: true })) {
  if (f.endsWith(".html")) fs.rmSync(path.join(OUT, f));
}
for (const [f, html] of files) {
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.writeFileSync(path.join(OUT, f), html);
}
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`
);
console.log(files.size, "pages;", counts);
