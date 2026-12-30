#!/usr/bin/env node
// make.mjs — 剧本 JSON → 检查 → 预览图 / 成片（画面 + 配乐 + 音效 + 封面）
//   node make.mjs 剧本.json --check              只检查剧本（给写剧本的模型改稿用）
//   node make.mjs 剧本.json --out 目录 --preview  每个镜头抽一帧拼成预览图（先看这个）
//   node make.mjs 剧本.json --out 目录            正式出片：MP4 + 封面 PNG（中断后重跑会接着做）
//   可选：--elements 元素目录（默认：本文件上一级的 elements/）  --size 16:9 | 9:16（默认读剧本的 size）
import fs from "fs"; import path from "path"; import { spawn, spawnSync } from "child_process"; import { fileURLToPath } from "url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; }, has = (k) => argv.includes(k);
const file = argv[0];
if (!file || file.startsWith("--")) { console.log("用法：node make.mjs 剧本.json --out 输出目录 [--preview] [--check]"); process.exit(1); }
let script; try { script = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { console.log("❌ 剧本不是合法的 JSON：" + e.message); process.exit(1); }
const ELDIR = path.resolve(opt("--elements", path.join(HERE, "..", "elements")));

// 风格：剧本里写了 style 就用它；否则读元素目录旁边的 style.json（打包好的技能里有）
if (!script.style) { try { script.style = JSON.parse(fs.readFileSync(path.join(ELDIR, "..", "style.json"), "utf8")).style; } catch { script.style = "tech"; } }

// ---------- 读元素清单（在 Node 里执行元素文件，只收集 EL.def 的说明）
const REG = {}, FILES = {};
for (const f of fs.readdirSync(ELDIR).filter((f) => f.endsWith(".js")).sort()) {
  const EL = { def: (id, spec) => { REG[id] = { id, orient: "both", props: {}, ...spec }; FILES[id] = f; } };
  new Function("EL", fs.readFileSync(path.join(ELDIR, f), "utf8"))(EL);
}

// ---------- 读转场清单
const TRS = (() => { const w = {}; new Function("window", fs.readFileSync(path.join(HERE, "transitions.js"), "utf8"))(w); return w.TR; })();

// ---------- 检查
const SIZES = { "16:9": { W: 1920, H: 1080 }, "9:16": { W: 1080, H: 1920 } };
const sizeKey = opt("--size", script.size || "16:9");
const errors = [], warns = [];
if (!SIZES[sizeKey]) errors.push(`size 只能是 "16:9" 或 "9:16"，现在是 ${JSON.stringify(sizeKey)}`);
if (!Array.isArray(script.shots) || !script.shots.length) errors.push("shots 必须是非空数组");
const orientOK = (o) => o === "both" || (o === "landscape" && sizeKey === "16:9") || (o === "portrait" && sizeKey === "9:16");
let total = 0;
(script.shots || []).forEach((sh, i) => {
  const n = `第 ${i + 1} 个镜头`;
  const spec = REG[sh.el];
  if (!spec) { errors.push(`${n}：没有叫 "${sh.el}" 的元素。可用：${Object.keys(REG).join("、")}`); return; }
  if (!orientOK(spec.orient)) errors.push(`${n}（${sh.el}）只适合${spec.orient === "portrait" ? "竖屏 9:16" : "横屏 16:9"}`);
  for (const k of Object.keys(sh.props || {})) if (!spec.props[k]) errors.push(`${n}（${sh.el}）没有字段 "${k}"。可用：${Object.keys(spec.props).join("、") || "（无）"}`);
  for (const [k, p] of Object.entries(spec.props)) {
    const v = (sh.props || {})[k]; if (v == null) continue;
    if (typeof p.def === "string" && typeof v !== "string") errors.push(`${n}（${sh.el}）字段 ${k} 应该是文字`);
    if (Array.isArray(p.def) && !Array.isArray(v)) errors.push(`${n}（${sh.el}）字段 ${k} 应该是数组`);
    if (Array.isArray(p.def) && Array.isArray(v) && p.len && (v.length < p.len[0] || v.length > p.len[1])) errors.push(`${n}（${sh.el}）字段 ${k} 需要 ${p.len[0]}–${p.len[1]} 项，现在 ${v.length} 项`);
    if (typeof v === "string" && p.max && [...v].length > p.max) errors.push(`${n}（${sh.el}）字段 ${k} 最多 ${p.max} 个字，现在 ${[...v].length} 个：「${v}」`);
    if (Array.isArray(v) && p.max) v.forEach((x, j) => { const s = typeof x === "string" ? x : JSON.stringify(x); if (typeof x === "string" && [...s].length > p.max) errors.push(`${n}（${sh.el}）字段 ${k} 第 ${j + 1} 项最多 ${p.max} 个字：「${s}」`); });
  }
  if (sh.transition && !TRS[sh.transition]) errors.push(`${n}：没有叫 "${sh.transition}" 的转场。可用：${Object.keys(TRS).join("、")}`);
  if (sh.tdur != null && (typeof sh.tdur !== "number" || sh.tdur < 0 || sh.tdur > 1.5)) errors.push(`${n}：tdur 是转场秒数，0–1.5`);
  total += sh.dur || spec.dur || 0;
});
if (total > 120) warns.push(`总长 ${total.toFixed(1)} 秒，超过 2 分钟，建议拆成两条`);
warns.forEach((w) => console.log("⚠️  " + w));
if (errors.length) { errors.forEach((e) => console.log("❌ " + e)); console.log(`\n剧本检查没通过（${errors.length} 处），请按上面逐条改。`); process.exit(2); }
console.log(`✅ 剧本检查通过：${script.shots.length} 个镜头，总长 ${total.toFixed(1)} 秒，画幅 ${sizeKey}`);
if (has("--check")) process.exit(0);

// ---------- 准备工作目录（引擎文件 + 元素 + 剧本）
const out = path.resolve(opt("--out", "out")), work = path.join(out, "_work"); fs.mkdirSync(work, { recursive: true });
const { W, H } = SIZES[sizeKey], preview = has("--preview");
const link = (src, dst) => { try { fs.rmSync(dst, { recursive: true, force: true }); } catch {} fs.symlinkSync(src, dst); };
link(path.join(HERE, "film.html"), path.join(work, "index.html"));
for (const f of ["runtime.js", "kit.js", "core.js", "ui.js", "mark.js", "gemkit.js", "gem-elements.js", "gem-run.js", "films.js", "film-run.js", "transitions.js"]) link(path.join(HERE, f), path.join(work, f));
link(ELDIR, path.join(work, "elements"));
const used = [...new Set(script.shots.map((s) => FILES[s.el]))];
fs.writeFileSync(path.join(work, "script.js"), `window.SCRIPT=${JSON.stringify(script)};window.FILM=${JSON.stringify({ size: { W, H, fps: preview ? 30 : 60 }, files: used })};`);
const RENDER = path.join(HERE, "render", "render.mjs");
const run = (args, log) => new Promise((res, rej) => { const p = spawn("node", [RENDER, ...args], { stdio: ["ignore", "pipe", "pipe"] }); let s = ""; p.stdout.on("data", (x) => (s += x)); p.stderr.on("data", (x) => (s += x)); p.on("close", (c) => { if (log) fs.writeFileSync(log, s); c ? rej(new Error(s.slice(-800))) : res(s); }); });

// 每个镜头的起点
let acc = 0; const starts = script.shots.map((s) => { const a = acc; acc += s.dur || REG[s.el].dur; return a; }); const DUR = acc;
const title = (script.title || "成片").replace(/[\\/:*?"<>|？]/g, "");

if (preview) {
  const ts = script.shots.map((s, i) => +(starts[i] + (s.dur || REG[s.el].dur) * 0.62).toFixed(2));
  await run([work, "--stills", ts.join(","), "--outdir", path.join(out, "stills")]);
  const fsx = ts.map((t) => path.join(out, "stills", `t${t.toFixed(2)}.png`));
  const cols = W > H ? 4 : 6, tile = W > H ? 480 : 270, seq = path.join(out, "stills", "seq"); fs.rmSync(seq, { recursive: true, force: true }); fs.mkdirSync(seq, { recursive: true });
  fsx.forEach((f, i) => fs.copyFileSync(f, path.join(seq, `s${String(i).padStart(3, "0")}.png`)));
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(seq, "s%03d.png"), "-vf", `scale=${tile}:-2,tile=${cols}x${Math.ceil(fsx.length / cols)}:padding=4:color=gray`, "-frames:v", "1", path.join(out, `${title}-预览.jpg`)], { stdio: "inherit" });
  console.log(`预览图 → ${path.join(out, title + "-预览.jpg")}`); process.exit(0);
}

const t00 = Date.now();
// 1) 配乐：每小节一个段落；每个切点一个嗖声
const plan = (() => {
  const bpm = script.bpm || (script.style === "light" ? 96 : 84), BAR = 240 / bpm, NB = Math.max(4, Math.ceil(DUR / BAR));
  const sect = Array.from({ length: NB }, (_, b) => (b === 0 ? "intro" : b >= NB - 1 ? "end" : b === Math.floor(NB / 2) ? "pre" : b < NB / 2 ? "drop" : "drop2"));
  return { bpm, mood: script.mood || (script.style === "light" ? "bright" : "tense"), sect, DUR };
})();
const sfx = starts.slice(1).map((t) => [Math.max(0, t - 0.35), "whoosh", 0.7]);
fs.writeFileSync(path.join(work, "plan.json"), JSON.stringify(plan)); fs.writeFileSync(path.join(work, "sfx.json"), JSON.stringify(sfx));
const audio = path.join(work, "audio.wav");
const snd = fs.existsSync(audio) ? null : spawn("sh", ["-c", `python3 "${path.join(HERE, "music.py")}" "${work}/sfx.json" "${work}/plan.json" "${work}/raw.wav" && ffmpeg -y -loglevel error -i "${work}/raw.wav" -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar 48000 "${audio}"`], { stdio: "inherit" });
// 2) 画面：每 10 秒一段，60fps
const parts = path.join(work, "parts"); fs.mkdirSync(parts, { recursive: true });
for (let a = 0; a < DUR - 1e-6; a += 10) {
  const b = Math.min(DUR, a + 10), f = path.join(parts, `p${String(a).padStart(4, "0")}.mp4`);
  if (fs.existsSync(f + ".done")) continue;
  await run([work, "--from", String(a), "--to", String(+b.toFixed(3)), "--out", f, "--crf", "14"], f + ".log");
  fs.writeFileSync(f + ".done", ""); console.log(`   画面 ${a.toFixed(0)}–${b.toFixed(1)} 秒 ✓`);
}
if (snd) await new Promise((res) => (snd.exitCode !== null ? res() : snd.on("close", res)));
// 3) 合成：两帧合一做运动模糊 → 30fps，配上声音
const list = path.join(work, "list.txt");
fs.writeFileSync(list, fs.readdirSync(parts).filter((f) => /^p\d+\.mp4$/.test(f)).sort().map((f) => `file '${path.join(parts, f)}'`).join("\n"));
const name = path.join(out, `${title}.mp4`);
spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, ...(fs.existsSync(audio) ? ["-i", audio] : []), "-vf", "tmix=frames=2:weights='1 1',fps=30", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", ...(fs.existsSync(audio) ? ["-c:a", "aac", "-b:a", "256k", "-shortest"] : []), "-movflags", "+faststart", name], { stdio: "inherit" });
// 4) 封面：取第一个镜头 62% 处
await run([work, "--stills", String(+((script.shots[0].dur || REG[script.shots[0].el].dur) * 0.62).toFixed(2)), "--outdir", path.join(work, "cover")]);
const cv = fs.readdirSync(path.join(work, "cover")).find((f) => f.endsWith(".png")); if (cv) fs.copyFileSync(path.join(work, "cover", cv), path.join(out, `${title}-封面.png`));
console.log(`🎬 ${name}\n用时 ${((Date.now() - t00) / 60000).toFixed(1)} 分钟`);
