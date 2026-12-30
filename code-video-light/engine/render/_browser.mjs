// shared: open a composition folder in headless Chromium and expose seek()
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import http from "node:http";

// Compositions load their own files with fetch() (SVG, subtitles, frame lists). Browsers refuse fetch() on file://,
// so the folder is served on 127.0.0.1 for the duration of the run (URL path = absolute file path; local only).
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".srt": "text/plain; charset=utf-8", ".vtt": "text/vtt", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
  ".wav": "audio/wav", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf" };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let f; try { f = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { rsp.writeHead(400).end(); return; }
      if (f.endsWith("/favicon.ico")) { rsp.writeHead(204).end(); return; }   // browsers ask for it; not the composition's error
      fs.stat(f, (err, st) => {
        if (err || !st.isFile()) { rsp.writeHead(404).end(); return; }
        rsp.writeHead(200, { "content-type": TYPES[path.extname(f).toLowerCase()] || "application/octet-stream", "content-length": st.size, "access-control-allow-origin": "*" });
        fs.createReadStream(f).pipe(rsp);
      });
    });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}

async function loadPlaywright() {
  const tries = [process.cwd(), path.dirname(fileURLToPath(import.meta.url))];
  for (const base of tries) {
    try { const req = createRequire(path.join(base, "noop.js")); return req("playwright"); } catch {}
  }
  for (const p of [process.env.PLAYWRIGHT_MODULE].filter(Boolean)) {
    try { return createRequire(import.meta.url)(p); } catch {}
  }
  console.error("Playwright not found. In your project folder run:\n  npm i -D playwright\n  npx playwright install chromium");
  process.exit(2);
}

export async function openComposition(dir, { scale = 1 } = {}) {
  const index = path.resolve(dir, "index.html");
  if (!fs.existsSync(index)) { console.error(`No index.html in ${dir}`); process.exit(2); }
  const { chromium } = await loadPlaywright();
  const launch = { args: ["--allow-file-access-from-files", "--disable-web-security", "--disable-background-networking", "--disable-component-update", "--no-first-run"] };
  if (process.env.DIRECTOR_CHROME) launch.executablePath = process.env.DIRECTOR_CHROME;
  const browser = await chromium.launch(launch);
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}` + index.split(path.sep).map(encodeURIComponent).join("/");
  const close0 = browser.close.bind(browser); browser.close = async () => { srv.close(); return close0(); };
  const page0 = await browser.newPage();
  await page0.addInitScript(() => { window.__DIRECTOR_HEADLESS__ = true; });
  const errors = [];
  page0.on("pageerror", (e) => errors.push(String(e.message || e)));
  page0.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page0.goto(url);
  await page0.waitForFunction(() => window.director && window.director.config, null, { timeout: 30000 }).catch(() => {});
  const cfg = await page0.evaluate(() => window.director && window.director.config);
  if (!cfg) { console.error("index.html never called director.mount({...}). Errors:\n" + errors.join("\n")); await browser.close(); process.exit(2); }
  await page0.close();
  const page = await browser.newPage({ viewport: { width: cfg.width, height: cfg.height }, deviceScaleFactor: scale });
  await page.addInitScript(() => { window.__DIRECTOR_HEADLESS__ = true; });
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => window.director && window.director.config);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const seek = (t) => page.evaluate(async (t) => { await window.director.seek(t); await new Promise((r) => requestAnimationFrame(() => r())); }, t);
  return { browser, page, cfg, seek, errors };
}
