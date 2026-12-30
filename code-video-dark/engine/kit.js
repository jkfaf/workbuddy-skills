// kit.js — 元素库公共工具（所有元素共用）。
// 约定：每个元素是 EL.def(id, {name, dur, build(S)})；build 返回 frame(t)，t 从 0 到 dur。
// S 里有：W,H,u(=W/1280 的比例单位),P(竖屏),root,mk(),measure(),font 常量，以及背景工具。
const EL = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: (k) => k,
    inQ: (k) => k * k, outQ: (k) => 1 - (1 - k) * (1 - k),
    inC: (k) => k * k * k, outC: (k) => 1 - Math.pow(1 - k, 3), ioC: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    outQu: (k) => 1 - Math.pow(1 - k, 5), inQu: (k) => k ** 5,
    outX: (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)), inX: (k) => (k <= 0 ? 0 : Math.pow(2, 10 * k - 10)),
    ioX: (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2),
    ioS: (k) => 0.5 - Math.cos(Math.PI * clamp(k)) / 2,
    // 回弹：超过一点再回来
    outBack: (k, s = 1.4) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2),
  };
  // 弹簧：t 秒后的位移比例（0→1，可略超）
  const spring = (t, f = 1.6, z = 0.55) => { if (t <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t)); };
  // 指数衰减：从 1 衰减到 0，半衰期 h 秒
  const decay = (t, h) => (t <= 0 ? 1 : Math.pow(0.5, t / h));
  const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) | 0) >>> 0) / 4294967296; };
  const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, "0")).join(""); };
  const ramp = (stops, k) => { k = clamp(k); const n = stops.length - 1, i = Math.min(n - 1, Math.floor(k * n)); return mix(stops[i], stops[i + 1], k * n - i); };
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  // 一串时间点上的“累计平滑位移”：events=[{t, d}]，每次变化用 dur 秒缓到位（确定性，不依赖上一帧）
  const glide = (t, events, dur = 0.25, ease = E.outC) => events.reduce((s, e) => s + e.d * ease(seg(t, e.t, e.t + dur)), 0);

  // 配色
  const C = {
    ink: "#141414", ink2: "#5f6368", paper: "#f2f2f2",
    pink: "#e0567f", purple: "#9a6be0", blue: "#3f7bea", teal: "#2fb3c4", amber: "#f2a93b",
    navy: "#2a55c9", deep: "#05060c",
  };
  const GRAD = ["#e0567f", "#9a6be0", "#3f7bea"];
  const FONT = '"Noto Sans CJK SC", Inter, sans-serif', LAT = 'Inter, "Noto Sans CJK SC", sans-serif', GEO = 'Poppins, "Noto Sans CJK SC", sans-serif', SERIF = '"Noto Serif CJK SC", Lora, serif', MONO = '"DejaVu Sans Mono", monospace';

  const mctx = document.createElement("canvas").getContext("2d");
  function measure(text, size, weight = 400, family = FONT, spacing = 0) {
    mctx.font = `${weight} ${size}px ${family}`; let x = 0; const out = [];
    for (const ch of [...text]) { const w = mctx.measureText(ch).width + spacing; out.push({ ch, x: x + w / 2, w }); x += w; }
    out.forEach((c) => (c.x -= x / 2)); return { chars: out, width: x };
  }

  function stage(root, W, H) {
    const u = W / 1280, P = H > W, s = P ? H / 1280 : W / 1280; // u：横屏按宽算；竖屏也给个按长边算的 s
    const mk = (tag, css = {}, parent = root, html) => { const e = document.createElement(tag); Object.assign(e.style, css); if (html != null) e.innerHTML = html; parent.appendChild(e); return e; };
    root.style.cssText += `;position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#000`;
    // 一个满屏层（绝对定位、中心原点方便）
    const layer = (parent = root, css = {}) => mk("div", { position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px", overflow: "hidden", ...css }, parent);
    // 以画面中心为原点的定位容器
    const center = (parent = root, css = {}) => mk("div", { position: "absolute", left: W / 2 + "px", top: H / 2 + "px", width: "0", height: "0", ...css }, parent);
    const canvas = (parent = root, scale = 1) => { const c = mk("canvas", { position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px" }, parent); c.width = Math.round(W * scale); c.height = Math.round(H * scale); return c; };
    return { W, H, u, s, P, CX: W / 2, CY: H / 2, root, mk, layer, center, canvas };
  }

  // ---------- 背景 ----------
  // 浅灰底 + 极淡的云斑
  function bgPaper(S, base = "#f2f2f2", seed = 3) {
    const L = S.layer(S.root, { background: base });
    const r = rng(seed); const blobs = [];
    for (let i = 0; i < 7; i++) blobs.push(S.mk("div", { position: "absolute", width: 520 * S.u + "px", height: 420 * S.u + "px", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.014), rgba(0,0,0,0))", left: r() * S.W - 260 * S.u + "px", top: r() * S.H - 210 * S.u + "px" }, L));
    return { el: L, frame(t) { blobs.forEach((b, i) => (b.style.transform = `translate(${Math.sin(t * 0.3 + i) * 20 * S.u}px,${Math.cos(t * 0.25 + i * 2) * 14 * S.u}px)`)); } };
  }
  // 浅色雾面（粉紫蓝的大色斑慢慢流动）
  function bgMist(S, cols = ["#f6dfe9", "#e6e2fa", "#dde8fb"], base = "#f7f7fb", seed = 5) {
    const L = S.layer(S.root, { background: base });
    const r = rng(seed); const blobs = cols.concat(cols).map((c, i) => ({ c, x: r(), y: r(), s: 0.6 + r() * 0.6, p: r() * 6 }));
    const els = blobs.map((b) => S.mk("div", { position: "absolute", width: S.W * b.s + "px", height: S.W * b.s * 0.75 + "px", borderRadius: "50%", background: `radial-gradient(closest-side, ${b.c}, ${b.c}00)`, filter: `blur(${30 * S.u}px)`, opacity: "0.75" }, L));
    return { el: L, frame(t) { blobs.forEach((b, i) => { const x = (b.x + 0.06 * Math.sin(t * 0.2 + b.p)) * S.W - (S.W * b.s) / 2, y = (b.y + 0.06 * Math.cos(t * 0.17 + b.p)) * S.H - (S.W * b.s * 0.375); els[i].style.transform = `translate(${x}px,${y}px)`; }); } };
  }
  // 深色：近黑 + 中央一团蓝紫光
  function bgDeep(S, glow = "#1b2a7a", base = "#03040a") {
    const L = S.layer(S.root, { background: base });
    const g = S.mk("div", { position: "absolute", left: "50%", top: "50%", width: S.W * 1.1 + "px", height: S.W * 0.8 + "px", marginLeft: -S.W * 0.55 + "px", marginTop: -S.W * 0.4 + "px", borderRadius: "50%", background: `radial-gradient(closest-side, ${glow}cc, ${glow}00)`, filter: `blur(${20 * S.u}px)` }, L);
    return { el: L, glow: g, frame(t) { g.style.opacity = String(0.85 + 0.1 * Math.sin(t * 0.8)); } };
  }

  // ---------- 文字精灵 ----------
  // 把一行字拆成逐字 span，放在 parent（中心原点）里
  function line(S, parent, text, size, css = {}, weight = 400, family = FONT, spacing = 0) {
    const m = measure(text, size, weight, family, spacing);
    const sp = m.chars.map((c) => ({ ...c, e: S.mk("span", { position: "absolute", left: "0", top: "0", whiteSpace: "pre", font: `${weight} ${size}px ${family}`, lineHeight: "1", willChange: "transform,opacity,filter", ...css }, parent, c.ch === " " ? "&nbsp;" : c.ch) }));
    return { sp, width: m.width, size };
  }
  // 放置一个字：p = {x,y,z,s,r,o,b,color}，v = 速度（像素/帧）→ 自动加运动模糊和蓝粉色散拖影
  function put(e, p, v) {
    if (p.o <= 0.003) { e.style.display = "none"; return; } e.style.display = "block";
    e.style.transform = `translate3d(${p.x || 0}px,${p.y || 0}px,${p.z || 0}px) translate(-50%,-50%) scale(${p.s ?? 1})${p.r ? ` rotate(${p.r}deg)` : ""}${p.rx ? ` rotateX(${p.rx}deg)` : ""}${p.ry ? ` rotateY(${p.ry}deg)` : ""}`;
    e.style.opacity = String(Math.min(1, p.o ?? 1)); if (p.color) e.style.color = p.color;
    const sp = v ? Math.hypot(v.x, v.y) : 0, b = (p.b || 0) + Math.min(8, sp * 0.06);
    e.style.filter = b > 0.3 ? `blur(${b.toFixed(2)}px)` : "none";
    if (v && sp > 3) { const k = Math.min(1, (sp - 3) / 16), dx = -v.x * 0.8, dy = -v.y * 0.8;
      e.style.textShadow = `${(dx * 0.5).toFixed(1)}px ${(dy * 0.5).toFixed(1)}px ${(b + 2).toFixed(1)}px rgba(80,120,255,${(0.6 * k).toFixed(2)}), ${dx.toFixed(1)}px ${dy.toFixed(1)}px ${(b + 4).toFixed(1)}px rgba(235,80,140,${(0.5 * k).toFixed(2)})`; }
    else if (!p.keepShadow) e.style.textShadow = "none";
  }
  // 用时间函数驱动一组精灵，自动求速度
  function drive(list, f, t, dt = 1 / 60) { for (const s of list) { const p = f(s, t); if (!p) { s.e.style.display = "none"; continue; } const q = f(s, t - dt) || p; put(s.e, p, { x: ((p.x || 0) - (q.x || 0)), y: ((p.y || 0) - (q.y || 0)) }); } }

  // ---------- 两种风格的共用「质感」 ----------
  // 同一个元素在两种风格里用同一套动作，只换质感：底、字色、玻璃、强调渐变、光。
  const TH = {
    light: {
      dark: 0, ink: "#16161d", sub: "#6b6f7a", faint: "#a3a7b3", line: "rgba(30,30,60,0.10)",
      bg: (S) => bgMist(S),
      grad: ["#e0567f", "#9a6be0", "#3f7bea"], accent: "#6a5be0", accent2: "#3f7bea",
      glass: (m) => ({ background: "linear-gradient(180deg, rgba(255,255,255,0.86), rgba(255,255,255,0.68))", boxShadow: `0 ${30 * m}px ${70 * m}px rgba(110,100,190,0.16), 0 ${4 * m}px ${14 * m}px rgba(110,100,190,0.08), inset 0 0 0 ${1 * m}px rgba(255,255,255,0.95)` }),
      glow: (a = 1) => `rgba(160,140,255,${0.35 * a})`, dot: "#c9c3ef",
    },
    tech: {
      dark: 1, ink: "#f3f5fc", sub: "#9097ad", faint: "#5a6075", line: "rgba(170,180,230,0.16)",
      bg: (S) => { const L = S.layer(S.root, { background: "#03040a" }); const g = S.mk("div", { position: "absolute", left: "50%", top: "46%", width: S.W * 1.0 + "px", height: S.W * 0.62 + "px", marginLeft: -S.W * 0.5 + "px", marginTop: -S.W * 0.31 + "px", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(40,60,170,0.42), rgba(40,60,170,0))", filter: `blur(${30 * S.u}px)` }, L); return { el: L, frame(t) { g.style.transform = `translate(${Math.sin(t * 0.3) * 18 * S.u}px,${Math.cos(t * 0.25) * 10 * S.u}px)`; } }; },
      grad: ["#5b8cff", "#8b7bff", "#c27bf5"], accent: "#8ea6ff", accent2: "#5b8cff",
      glass: (m) => ({ background: "linear-gradient(180deg, rgba(28,30,44,0.92), rgba(10,11,18,0.94))", boxShadow: `inset 0 0 0 ${1.5 * m}px rgba(170,180,235,0.32), inset 0 ${8 * m}px ${30 * m}px rgba(120,130,210,0.10), 0 0 ${50 * m}px rgba(60,80,200,0.20)` }),
      glow: (a = 1) => `rgba(110,140,255,${0.5 * a})`, dot: "#3a4370",
    },
  };
  const gradText = (cols, deg = 90) => ({ background: `linear-gradient(${deg}deg, ${cols.join(", ")})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" });

  // 元素注册：spec = { name, dur, desc, orient, props: { 字段: { def: 默认值, max: 最多字数, note: 说明 } }, build(S) }
  // build 里用 S.props.字段 取文字；没给的字段自动用默认值。
  const reg = {};
  const waits = []; // 需要异步准备好的镜头（比如 iframe 里的原片代码），开拍前统一等待
  const def = (id, spec) => (reg[id] = { id, orient: "both", props: {}, ...spec });
  const propsOf = (spec, given = {}) => { const o = {}; for (const [k, v] of Object.entries(spec.props || {})) o[k] = given[k] ?? v.def; return o; };
  return { waits, TH, gradText, def, reg, propsOf, clamp, seg, lerp, E, spring, decay, rng, hash, mix, ramp, rgba, glide, C, GRAD, FONT, LAT, GEO, SERIF, MONO, measure, stage, bgPaper, bgMist, bgDeep, line, put, drive };
})();
