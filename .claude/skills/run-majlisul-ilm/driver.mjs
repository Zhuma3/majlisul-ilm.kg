#!/usr/bin/env node
// Запуск и проверка сайта в headless Chromium. Описание команд: SKILL.md рядом.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const SHOTS = process.env.SHOTS_DIR || "/tmp/majlisul-shots";
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".pdf": "application/pdf",
};
const PAGES = ["/", "/nahw-academy/", "/nahw-academy/subjects.html", "/azhar-exam-prep/",
  "/mantiq/", "/mantiq/deck.html", "/syllogism/"];

process.removeAllListeners("warning"); // functions/ это ESM без "type" в package.json

const [cmd = "help", ...rest] = process.argv.slice(2);
const opts = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith("--")) args.push(rest[i]);
  else if (["--mobile", "--dark", "--full"].includes(rest[i])) opts[rest[i].slice(2)] = true;
  else opts[rest[i].slice(2)] = rest[++i];
}

let failed = 0;
const ok = (m) => console.log(`ok    ${m}`);
const bad = (m) => { failed++; console.log(`FAIL  ${m}`); };

// ---------- сервер: статика + functions/api, как на Cloudflare Pages ----------
async function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const rel = decodeURIComponent(url.pathname);
      if (rel.startsWith("/api/")) {
        const file = path.join(ROOT, "functions", `${path.normalize(rel)}.js`);
        if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
        const mod = await import(`${pathToFileURL(file)}?t=${fs.statSync(file).mtimeMs}`);
        const r = await mod.onRequest({ request: new Request(url, { method: req.method }), env: process.env });
        res.writeHead(r.status, Object.fromEntries(r.headers));
        res.end(Buffer.from(await r.arrayBuffer()));
        return;
      }
      let file = path.join(ROOT, path.normalize(rel));
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        if (!rel.endsWith("/")) { res.writeHead(308, { location: `${rel}/` }).end(); return; }
        file = path.join(file, "index.html");
      }
      if (!fs.existsSync(file)) { res.writeHead(404).end("not found"); return; }
      res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      fs.createReadStream(file).pipe(res);
    } catch (e) {
      if (!res.headersSent) res.writeHead(500);
      res.end(String(e));
    }
  });
  await new Promise((r, j) => server.on("error", j).listen(port, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}

// ---------- браузер ----------
function loadPlaywright() {
  const bases = [path.join(ROOT, "package.json")];
  try { bases.push(path.join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "x.js")); } catch { /* npm нет */ }
  for (const b of bases) {
    try { return createRequire(b)("playwright"); } catch { /* пробуем дальше */ }
  }
  throw new Error("Playwright не найден: npm i -g playwright && npx playwright install --with-deps chromium");
}

async function openPage(browser, base, { mobile, dark } = {}) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    isMobile: !!mobile, hasTouch: !!mobile, locale: "ru-RU", serviceWorkers: "block",
  });
  // YouTube и прочие чужие сайты не нужны для проверки и часто закрыты сетью; шрифты оставляем.
  await ctx.route((u) => u.origin !== base && !/^(data|blob):/.test(u.href) && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname),
    (r) => r.abort());
  ctx.setDefaultTimeout(15000);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`JS: ${e.message.split("\n")[0]}`));
  page.on("response", (r) => { if (r.url().startsWith(base) && r.status() >= 400 && !r.url().includes("/api/")) errors.push(`${r.status()} ${r.url().slice(base.length)}`); });
  page.on("dialog", (d) => { errors.push(`диалог: ${d.message().slice(0, 80)}`); d.dismiss(); });
  page.errors = errors;
  if (dark) page.wantDark = true;
  return page;
}

async function go(page, url) {
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]));
  if (page.wantDark && await page.locator("#themeToggle").count()) await page.click("#themeToggle");
}

const COURSES = () => Object.values(getAllCoursesMap()).map((c) => ({ id: c.id, title: c.title, total: c.totalLessons }));

async function openCourse(page, id) {
  await page.click('.faculty-pill[data-faculty="all"]');
  await page.click(`.course-card-btn[data-course-id="${id}"]`);
  await page.waitForSelector("body.layer-course");
}

async function openLesson(page, id, lesson = 1, tab) {
  await openCourse(page, id);
  await page.click(`#lesson-item-${lesson}`);
  await page.waitForSelector("body.layer-lesson");
  if (tab) await page.click(`#utabBtn${tab[0].toUpperCase()}${tab.slice(1)}`);
}

async function shot(page, name, full) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const file = path.join(SHOTS, `${name}.png`);
  await page.screenshot({ path: file, fullPage: !!full });
  return file;
}

const overflow = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;

async function layout(page, name) {
  await page.waitForTimeout(600); // анимации переходов
  const problems = page.errors.splice(0);
  const px = await page.evaluate(overflow);
  if (px > 1) problems.unshift(`страница шире экрана на ${px}px`);
  for (const e of problems) bad(`${name}: ${e}`);
  return problems.length === 0;
}

async function pool(jobs, size = 4) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => {
    while (queue.length) {
      const [name, job] = queue.shift();
      try { if (await job() !== false) ok(name); } catch (e) { bad(`${name}: ${e.message.split("\n")[0]}`); }
    }
  }));
}

const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

// Проход по всему сайту: команда smoke
async function smoke() {
  const s = await serve();
  const browser = await loadPlaywright().chromium.launch();
  const first = await openPage(browser, s.base);
  await go(first, `${s.base}/`);
  const courses = (await first.evaluate(COURSES)).filter((c) => !opts.course || c.id === opts.course);
  await first.context().close();
  expect(courses.length, `нет курса ${opts.course}`);

  const withPage = (o, fn) => async () => {
    const page = await openPage(browser, s.base, o);
    try { return await fn(page); } finally { await page.context().close(); }
  };
  const jobs = [];

  for (const c of courses) {
    for (const mobile of [false, true]) {
      const name = `курс ${c.id} (${mobile ? "телефон" : "компьютер"})`;
      jobs.push([name, withPage({ mobile }, async (page) => {
        await go(page, `${s.base}/`);
        await openCourse(page, c.id);
        const items = await page.locator(".lesson-item").count();
        expect(items === c.total, `уроков в списке ${items}, в курсе ${c.total}`);
        const listOk = await layout(page, `${name}, список`);
        await page.click("#lesson-item-1");
        await page.waitForSelector("body.layer-lesson");
        const lessonOk = await layout(page, `${name}, урок`);
        await shot(page, `course-${c.id}-${mobile ? "mobile" : "desktop"}`);
        return listOk && lessonOk;
      })]);
    }
  }

  // Прогресс: отметить урок, написать заметку, сдать тест, перезагрузить, проверить, что всё сохранилось.
  // У этих курсов свой тест без кнопки submitLessonQuizBtn, у остальных общий.
  const ownQuiz = ["alfiyyah", "fiqh", "mantiq", "munazara"];
  const id = opts.course || "seerah";
  jobs.unshift([`отметка, заметка и тест переживают перезагрузку (${id})`, withPage({}, async (page) => {
    await go(page, `${s.base}/`);
    await openLesson(page, id, 2, "notes");
    await page.fill("#perLessonNotes", "проверка");
    if (!ownQuiz.includes(id)) {
      await page.click("#utabBtnQuiz");
      await page.click("#submitLessonQuizBtn");
    }
    await page.click("#markCurrentDoneBtn");
    await page.reload({ waitUntil: "load" });
    const r = await page.evaluate((c) => {
      const p = state.courseProgress[c];
      return { done: !!p.completedLessons[2], note: p.lessonNotes[2], quiz: !!(p.quizScores && p.quizScores[2]) };
    }, id);
    expect(r.done, "отметка «урок пройден» пропала после перезагрузки");
    expect(r.note === "проверка", "заметка пропала после перезагрузки");
    expect(ownQuiz.includes(id) || r.quiz, "результат теста пропал после перезагрузки");
    expect(!page.errors.length, page.errors.join("; "));
  })]);

  if (!opts.course) {
    for (const p of PAGES) {
      for (const mobile of [false, true]) {
        const name = `${p} (${mobile ? "телефон" : "компьютер"})`;
        jobs.push([name, withPage({ mobile }, async (page) => {
          await go(page, s.base + p);
          const good = await layout(page, name);
          await shot(page, `page${p.replace(/\W+/g, "-")}${mobile ? "mobile" : "desktop"}`);
          return good;
        })]);
      }
    }
    // Без ключей функции должны отвечать понятным JSON, а не падать.
    for (const [u, status] of [["/api/dorar?q=abc", 503], ["/api/sunnah/collection", 503], ["/api/quran/ayah?key=x", 422]]) {
      jobs.push([`${u} без ключей: ${status}`, async () => {
        const r = await fetch(s.base + u);
        expect(r.status === status, `ответ ${r.status}`);
        expect((await r.json()).error, "нет поля error");
      }]);
    }
  }
  await pool(jobs);
  await browser.close();
  s.close();
  console.log(`\nСнимки: ${SHOTS}`);
}

const git = (...a) => spawnSync("git", ["-C", ROOT, ...a], { encoding: "utf8", maxBuffer: 1 << 28 });

// Проверка файлов без браузера: команда check
function check() {
  const files = git("ls-files", "-co", "--exclude-standard").stdout.split("\n").filter((f) => f && !/^(ios|\.claude)\//.test(f));
  const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

  let before = failed;
  for (const f of files.filter((x) => /\.(js|mjs)$/.test(x))) {
    const src = read(f);
    const type = /^\s*(import|export)\s/m.test(src) ? "module" : "commonjs";
    const r = spawnSync(process.execPath, [`--input-type=${type}`, "--check", "-"], { input: src, encoding: "utf8" });
    if (r.status) bad(`${f}: ${r.stderr.split("\n").find((l) => /Error/.test(l)) || "ошибка синтаксиса"}`);
  }
  if (failed === before) ok("синтаксис JS");

  before = failed;
  for (const f of files.filter((x) => x.endsWith(".html"))) {
    const html = read(f).replace(/<script(?![^>]*\ssrc=)[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    for (const [, ref] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      if (/^([a-z][a-z0-9+.-]*:|\/\/|#|\$)/i.test(ref) || ref.includes("${")) continue;
      const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
      if (!clean) continue;
      const target = clean.startsWith("/") ? path.join(ROOT, clean) : path.join(ROOT, path.dirname(f), clean);
      if (!fs.existsSync(target)) bad(`${f}: нет файла ${ref}`);
    }
  }
  if (failed === before) ok("ссылки на файлы в HTML");

  // Правило CLAUDE.md: файл изменён, значит и ?v=N в index.html должен вырасти.
  before = failed;
  const base = opts.base || "origin/main";
  if (git("rev-parse", "--verify", "-q", base).status) console.log(`skip  ?v=N: нет ветки ${base}, выполните git fetch origin main`);
  else {
    const fork = git("merge-base", base, "HEAD").stdout.trim() || base;
    const changed = new Set(git("diff", "--name-only", fork).stdout.split("\n"));
    const versions = (html) => new Map([...html.matchAll(/(?:src|href)="([^"?:]+\.(?:js|css))\?v=(\d+)"/g)].map((m) => [m[1], Number(m[2])]));
    const old = versions(git("show", `${fork}:index.html`).stdout);
    for (const [f, v] of versions(read("index.html"))) {
      if (changed.has(f) && old.has(f) && v <= old.get(f)) bad(`${f} изменён, а в index.html осталось ?v=${v}`);
    }
    if (failed === before) ok(`?v=N относительно ${base}`);
  }

  // Собранный azhar-exam-prep/index.html должен совпадать с исходниками.
  const tmp = fs.mkdtempSync("/tmp/azhar-");
  fs.cpSync(path.join(ROOT, "azhar-exam-prep"), tmp, { recursive: true });
  const b = spawnSync(process.execPath, [path.join(ROOT, "scripts/build-azhar.mjs")], { env: { ...process.env, AZHAR_APP_DIR: tmp }, encoding: "utf8" });
  if (b.status) bad(`build:azhar: ${b.stderr.split("\n").find((l) => /Error/.test(l))}`);
  else if (fs.readFileSync(path.join(tmp, "index.html"), "utf8") !== read("azhar-exam-prep/index.html")) bad("azhar-exam-prep/index.html устарел: npm run build:azhar");
  else ok("azhar-exam-prep собран");
  fs.rmSync(tmp, { recursive: true, force: true });
}

async function shotCommand() {
  const s = await serve();
  const browser = await loadPlaywright().chromium.launch();
  try {
    const page = await openPage(browser, s.base, opts);
    await go(page, s.base + (args[0] || "/"));
    if (opts.course) {
      if (opts.lesson) await openLesson(page, opts.course, Number(opts.lesson), opts.tab);
      else await openCourse(page, opts.course);
    }
    if (opts.click) await page.click(opts.click);
    if (opts.eval) console.log(JSON.stringify(await page.evaluate(opts.eval)));
    await layout(page, "страница");
    console.log(await shot(page, opts.name || "shot", opts.full));
  } finally { await browser.close(); s.close(); }
}

const commands = {
  smoke, check, shot: shotCommand,
  async serve() { console.log(`${(await serve(Number(opts.port || 8788))).base}  (Ctrl-C останавливает)`); },
  help() { console.log("driver.mjs smoke [--course id] | check [--base ref] | shot [/путь] [--course id --lesson N --tab имя] [--mobile] [--dark] [--full] [--click css] [--eval js] [--name имя] | serve [--port N]"); },
};
await (commands[cmd] || commands.help)();
if (cmd !== "serve") {
  if (failed) console.log(`\nОшибок: ${failed}`);
  process.exit(failed ? 1 : 0);
}
