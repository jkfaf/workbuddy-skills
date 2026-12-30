#!/usr/bin/env node
// render.mjs — render a composition (folder with index.html using runtime.js) to MP4 or stills.
//   node render.mjs <dir> --out out/video.mp4            full video (audio.wav / audio.mp3 in <dir> is muxed if present)
//   node render.mjs <dir> --stills 1.5,6,12.2 --outdir out/stills   key frames as PNG (cheap preview: do this first)
//   node render.mjs <dir> --sheet out/sheet.jpg [--count 12] [--from 6 --to 12] [--tile 360]   contact sheet (of the whole film or one stretch; --tile = width of each frame)
//   options: --audio file (sound track; default audio.wav in <dir>)  --scale 0.5 (draft quality)  --from 3 --to 8 (render a range)  --crf 21 (x264 quality; higher = smaller file)
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { openComposition } from "./_browser.mjs";

const a = process.argv.slice(2);
const dir = a[0];
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
if (!dir) { console.log("usage: node render.mjs <composition-dir> --out out/video.mp4 | --stills t1,t2 | --sheet file.jpg"); process.exit(1); }
const scale = Number(opt("--scale", "1"));
const { browser, page, cfg, seek, errors } = await openComposition(dir, { scale });
const shot = (o = {}) => page.screenshot({ type: "jpeg", quality: 92, ...o });

if (opt("--stills")) {
  const outdir = opt("--outdir", path.join(dir, "out", "stills"));
  fs.mkdirSync(outdir, { recursive: true });
  for (const t of opt("--stills").split(",").map(Number)) {
    await seek(t);
    await page.screenshot({ path: path.join(outdir, `t${t.toFixed(2)}.png`) });
  }
  console.log(`stills -> ${outdir}`);
} else if (opt("--sheet")) {
  const n = Number(opt("--count", "12")), f0 = Number(opt("--from", "0")), f1 = Number(opt("--to", String(cfg.duration)));
  const outdir = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "sheet-"));
  const files = [];
  for (let i = 0; i < n; i++) {
    const t = f0 + ((f1 - f0) * (i + 0.5)) / n;
    await seek(t);
    // stamp the time on the frame (for reviewers: "frame 7" means nothing, "14.5 s" does); removed right after
    await page.evaluate((label) => { const d = document.createElement("div"); d.id = "__sheet_t"; d.textContent = label;
      Object.assign(d.style, { position: "fixed", left: "0", top: "0", zIndex: 2147483647, font: `600 ${Math.round(Math.min(innerWidth, innerHeight) * 0.06)}px monospace`, padding: "0.2em 0.5em", background: "rgba(0,0,0,.72)", color: "#fff" }); document.body.appendChild(d); }, t.toFixed(1) + "s");
    const f = path.join(outdir, `s${String(i).padStart(2, "0")}.jpg`);
    await page.screenshot({ path: f, type: "jpeg", quality: 85 });
    await page.evaluate(() => document.getElementById("__sheet_t")?.remove());
    files.push(f);
  }
  fs.mkdirSync(path.dirname(path.resolve(opt("--sheet"))), { recursive: true });
  const cols = cfg.height > cfg.width ? 6 : 4;
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(outdir, "s%02d.jpg"), "-vf", `scale=${opt("--tile", cfg.height > cfg.width ? "270" : "480")}:-1,tile=${cols}x${Math.ceil(n / cols)}:padding=6:color=white`, "-frames:v", "1", opt("--sheet")]);
  if (r.status !== 0) console.error(String(r.stderr));
  console.log(`sheet -> ${opt("--sheet")}  (${n} frames from ${f0}s to ${f1}s)`);
} else {
  const out = opt("--out", path.join(dir, "out", "video.mp4"));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const from = Number(opt("--from", "0")), to = Number(opt("--to", String(cfg.duration)));
  const audio = opt("--audio") || ["audio.wav", "audio.mp3", "audio.m4a"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  const args = ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(cfg.fps), "-c:v", "mjpeg", "-i", "-"];
  if (audio) args.push("-ss", String(from), "-i", audio, "-c:a", "aac", "-b:a", "192k", "-shortest");
  args.push("-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", opt("--crf", "21"), "-preset", "medium", "-movflags", "+faststart", out);
  const ff = spawn("ffmpeg", args, { stdio: ["pipe", "inherit", "inherit"] });
  const total = Math.round((to - from) * cfg.fps);
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await seek(from + i / cfg.fps);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % (cfg.fps * 5) === 0) process.stdout.write(`\r${i}/${total} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s `);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log(`\nvideo -> ${out}  (${total} frames${audio ? ", with " + path.basename(audio) : ""})`);
}
if (errors.length) console.log(`\nPAGE ERRORS (${errors.length}):\n` + [...new Set(errors)].slice(0, 10).join("\n"));
await browser.close();
