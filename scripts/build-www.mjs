import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const WWW_DIR = path.join(ROOT_DIR, "www");

const EXCLUDED_TOP_LEVEL = new Set([
  ".git",
  ".github",
  ".gitignore",
  ".DS_Store",
  "node_modules",
  "www",
  "ios",
  "android",
  "scripts",
  "package.json",
  "package-lock.json",
  "capacitor.config.json",
  "IOS_APP_GUIDE.md",
  "README.md",
  "CLAUDE.md",
  ".claude",
  "_headers",
  "_redirects",
  "yt_embed.html",
  "functions",
  "404.html",
  "lesson",
  "robots.txt",
  "sitemap.xml",
]);

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === ".DS_Store") continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else if (stat.isFile()) {
    fs.copyFileSync(src, dest);
  }
}

console.log("Building Capacitor web bundle in www/ ...");
fs.rmSync(WWW_DIR, { recursive: true, force: true });
fs.mkdirSync(WWW_DIR, { recursive: true });

let copiedCount = 0;
for (const entry of fs.readdirSync(ROOT_DIR)) {
  if (EXCLUDED_TOP_LEVEL.has(entry)) continue;
  const srcPath = path.join(ROOT_DIR, entry);
  const destPath = path.join(WWW_DIR, entry);
  copyRecursive(srcPath, destPath);
  copiedCount += 1;
}

console.log(`Copied ${copiedCount} top-level site entries into www/.`);
