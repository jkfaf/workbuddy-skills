// gemkit.js — 舞台、色板、背景、工具（「Gem 系列」元素共用）。
// 颜色克制：大面积白 / 黑，强调色只占画面很小一块；主强调是柔和的蓝渐变，紫粉作第二色；
// 浅色和深色用同一套强调色。
const Gem = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    out: (t) => 1 - (1 - t) ** 3, out5: (t) => 1 - (1 - t) ** 5, in: (t) => t * t * t, inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    outExpo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)), inOutExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
    outBack: (t) => { const c = 1.6; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  };
  const spring = (t, f = 1.6, z = 0.5) => { if (t <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t)); };
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0) >>> 0) / 4294967296; };
  const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => { const A = hexRgb(a), B = hexRgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
  const ramp = (stops, k) => { k = clamp(k); const n = stops.length - 1, i = Math.min(n - 1, Math.floor(k * n)); return mix(stops[i], stops[i + 1], k * n - i); };
  const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };

  // ---------------- 色板（从参考片取色）
  const C = {
    // 浅色
    paper: "#fbfbfd", mistB: "#dfe7fb", mistP: "#f3e2ee", mistL: "#e7e3f7", ink: "#1f1f24", sub: "#5f6368", hair: "rgba(31,31,36,0.10)",
    blue: ["#3569bc", "#5f94d8", "#9dcaf8"],               // 浅底上的标题蓝：深 → 浅
    // 深色
    night: "#000005", navy: "#1b2766", navy2: "#344088", inkD: "#f1f3f8", subD: "#9aa0ae", hairD: "rgba(120,150,230,0.22)",
    blueD: ["#8ab4f8", "#a8c7fa", "#d3e3fd"],              // 深底上的标题蓝
    // 共用强调：蓝 → 紫 → 粉（只用在小面积：渐变字、描边、光晕）
    gem: ["#4796e3", "#9177c7", "#ca6673"],
    goo: ["#4796e3", "#9177c7", "#ca6673", "#7f8cf0"],     // 自有四色（蓝、紫、玫瑰、天青）：只用于光晕边框、光标
    statBg: ["#0b2f8a", "#1450c8", "#5a9cf0"],             // 数据页的深蓝底
  };
  const FONT = '"Noto Sans CJK SC", Inter, sans-serif', NUM = 'Inter, "Noto Sans CJK SC", sans-serif', MONO = '"DejaVu Sans Mono", monospace';

  function create(root, W, H) {
    const u = Math.min(W, H) / 1080, P = H > W, CX = W / 2, CY = H / 2;
    root.innerHTML = "";
    Object.assign(root.style, { position: "relative", width: W + "px", height: H + "px", overflow: "hidden", background: C.paper, fontFamily: FONT });
    const mk = (tag, css = {}, parent = root, html = "") => { const e = document.createElement(tag); Object.assign(e.style, css); if (html) e.innerHTML = html; parent.appendChild(e); return e; };
    const can = (z) => { const c = mk("canvas", { position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px", zIndex: z }); c.width = W; c.height = H; return c; };
    const bg = can(0), bgx = bg.getContext("2d");
    const fx = can(5), fxx = fx.getContext("2d");
    const stage = mk("div", { position: "absolute", inset: "0", zIndex: 10, perspective: 1500 * u + "px", perspectiveOrigin: "50% 50%", overflow: "hidden" });
    const top = mk("div", { position: "absolute", inset: "0", zIndex: 20, pointerEvents: "none" });
    const fx2 = can(15), fx2x = fx2.getContext("2d");   // 文字上面的特效层（光晕、流星线）

    // ---------------- 背景：浅色是淡雾（没有颗粒），深色是黑底 + 底部藏青光 + 顶部一点品红；dark 0..1 之间过渡
    function background(t, dark = 0, o = {}) {
      bgx.setTransform(1, 0, 0, 1, 0, 0); bgx.globalAlpha = 1; bgx.filter = "none";
      bgx.fillStyle = mix(C.paper, C.night, dark); bgx.fillRect(0, 0, W, H);
      const blob = (x, y, r, col, a) => { const g = bgx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); bgx.fillStyle = g; bgx.fillRect(0, 0, W, H); };
      if (dark < 1 && !o.plain) {
        const k = (1 - dark) * (o.mist ?? 1), s = Math.max(W, H);
        blob(W * (0.18 + 0.05 * Math.sin(t * 0.11)), H * (0.3 + 0.04 * Math.cos(t * 0.13)), s * 0.55, C.mistB, 0.85 * k);
        blob(W * (0.85 + 0.04 * Math.cos(t * 0.09)), H * (0.2 + 0.05 * Math.sin(t * 0.1)), s * 0.45, C.mistP, 0.75 * k);
        blob(W * (0.7 + 0.05 * Math.sin(t * 0.07)), H * (0.85 + 0.03 * Math.cos(t * 0.12)), s * 0.5, C.mistL, 0.7 * k);
        blob(W * (0.1 + 0.03 * Math.cos(t * 0.08)), H * (0.92), s * 0.4, C.mistP, 0.45 * k);
      }
      if (dark > 0) {
        const s = Math.max(W, H), r1 = P ? W * 1.05 : s * 0.62, r2 = P ? W * 0.6 : s * 0.34;
        blob(W * 0.5 + Math.sin(t * 0.2) * W * 0.05, H * (P ? 1.02 : 1.05), r1, C.navy2, (P ? 0.7 : 0.62) * dark * (o.glow ?? 1));
        blob(W * 0.5, H * (P ? 0.86 : 0.8), r2, C.navy, 0.45 * dark * (o.glow ?? 1));
        blob(W * 0.3 + Math.cos(t * 0.15) * W * 0.05, -H * 0.05, s * 0.45, "#5a1a4a", 0.35 * dark * (o.glow ?? 1));
      }
      if (o.stat) {                                      // 数据页：整屏深蓝渐变（学 g8）
        const g = bgx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, C.statBg[2]); g.addColorStop(0.45, C.statBg[1]); g.addColorStop(1, C.statBg[0]);
        bgx.globalAlpha = o.stat; bgx.fillStyle = g; bgx.fillRect(0, 0, W, H); bgx.globalAlpha = 1;
        blob(W * 0.15, -H * 0.1, Math.max(W, H) * 0.6, "#9dcaf8", 0.45 * o.stat);
      }
    }
    // 标志（三面棱光）：旧接口名保留，内部画定稿标志
    function starPath(c, x, y, r) { c.beginPath(); c.arc(x, y, r * 0.8, 0, Math.PI * 2); }
    function starFill(c, x, y, r) { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, C.gem[0]); g.addColorStop(0.55, C.gem[1]); g.addColorStop(1, C.gem[2]); return g; }
    // 一行字拆成单字 span（做逐字动效）
    function chars(parent, str, css = {}) { const box = mk("div", { position: "absolute", whiteSpace: "nowrap", display: "flex", alignItems: "baseline", ...css }, parent); const sp = [...str].map((ch) => mk("span", { display: "inline-block", whiteSpace: "pre", willChange: "transform" }, box, ch === " " ? "&nbsp;" : ch)); return { box, sp }; }
    function words(parent, list, css = {}) { const box = mk("div", { position: "absolute", whiteSpace: "nowrap", display: "flex", alignItems: "baseline", gap: "0", ...css }, parent); const sp = list.map((w) => mk("span", { display: "inline-block", whiteSpace: "pre" }, box, w)); return { box, sp }; }
    const center = (e, x = CX, y = CY) => { e.style.left = x + "px"; e.style.top = y + "px"; e.style.transform = "translate(-50%,-50%)"; };
    const clearFx = () => { for (const c of [fxx, fx2x]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H); } };
    return { W, H, u, P, CX, CY, root, stage, top, fx, fxx, fx2, fx2x, bg, bgx, mk, background, starPath, starFill, chars, words, center, clearFx };
  }
  return { create, C, E, seg, lerp, clamp, spring, rng, mix, ramp, rgba, FONT, NUM, MONO };
})();
