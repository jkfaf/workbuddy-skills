// mark.js — 标志「三面棱光」的唯一实现。
// 它其实是一座从正上方看下去的三棱锥：三个侧面 + 一个圆角三角形底边。
// 正上方看（pitch=0, yaw=0）就是平面标志；转动、倾斜时，三个面按光照明暗变化，产生真实的三维感。
// Mark.draw(ctx, x, y, r, o)
//   o.dark   0/1   浅底 / 深底配色
//   o.yaw    绕竖轴转（弧度，标志在画面里转动）
//   o.pitch  前后倾（弧度，>0 顶部向后倒，露出立体）
//   o.roll   左右倾（弧度）
//   o.h      锥高（相对 r，默认 0.42；0 = 完全平面）
//   o.explode 三个面沿各自方向分开（0..1）
//   o.alpha  透明度
//   o.gap    缝宽（相对 r，默认 0.03）
const Mark = (() => {
  const COL = { 0: ["#3b6cf0", "#7b5cf2", "#e2609e"], 1: ["#5a8bff", "#8f7bff", "#e47ad2"] };
  const LIGHT = (() => { const v = [-0.55, -0.62, 0.56]; const l = Math.hypot(...v); return v.map((x) => x / l); })();
  const N = 10; // 每个圆角的采样点数
  // 底边轮廓（z=0），按三条边分段：side[i] 是第 i 个侧面下沿上的点（从角 i 的后半个圆角，到角 i+1 的前半个圆角）
  function outline(r, rad) {
    const P = [0, 1, 2].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const d = rad / Math.tan(Math.PI / 6); // 圆角切点到角顶的距离
    const corner = P.map((p, i) => {
      const a = P[(i + 2) % 3], b = P[(i + 1) % 3];
      const u1 = [(a[0] - p[0]) / Math.hypot(a[0] - p[0], a[1] - p[1]), (a[1] - p[1]) / Math.hypot(a[0] - p[0], a[1] - p[1])];
      const u2 = [(b[0] - p[0]) / Math.hypot(b[0] - p[0], b[1] - p[1]), (b[1] - p[1]) / Math.hypot(b[0] - p[0], b[1] - p[1])];
      const t1 = [p[0] + u1[0] * d, p[1] + u1[1] * d], t2 = [p[0] + u2[0] * d, p[1] + u2[1] * d];
      const bis = [u1[0] + u2[0], u1[1] + u2[1]], bl = Math.hypot(...bis), cd = rad / Math.sin(Math.PI / 6);
      const c = [p[0] + (bis[0] / bl) * cd, p[1] + (bis[1] / bl) * cd];
      const a1 = Math.atan2(t1[1] - c[1], t1[0] - c[0]); let a2 = Math.atan2(t2[1] - c[1], t2[0] - c[0]);
      while (a2 < a1) a2 += Math.PI * 2; if (a2 - a1 > Math.PI) a2 -= Math.PI * 2;
      const pts = []; for (let k = 0; k <= N; k++) { const t = a1 + ((a2 - a1) * k) / N; pts.push([c[0] + Math.cos(t) * rad, c[1] + Math.sin(t) * rad]); }
      return pts; // 从靠近前一条边的切点 → 靠近后一条边的切点
    });
    const side = [0, 1, 2].map((i) => { const j = (i + 1) % 3; return [...corner[i].slice(N / 2), ...corner[j].slice(0, N / 2 + 1)]; });
    return { P, side };
  }
  const rot = (p, yaw, pitch, roll) => {
    let [x, y, z] = p;
    let c = Math.cos(yaw), s = Math.sin(yaw); [x, y] = [x * c - y * s, x * s + y * c];
    c = Math.cos(pitch); s = Math.sin(pitch); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(roll); s = Math.sin(roll); [x, z] = [x * c + z * s, -x * s + z * c];
    return [x, y, z];
  };
  // 正面（不转不倒）时三个面的受光值：右面 r、底面 b、左面 l，用来把明暗校准到平面版
  const refC = {};
  function ref(h) {
    const k = h.toFixed(3); if (refC[k]) return refC[k];
    const { side } = outline(1, 0.2), apex = [0, 0, h];
    const lit = side.map((pts) => { const A = apex, B = [pts[0][0], pts[0][1], 0], C = [pts[pts.length - 1][0], pts[pts.length - 1][1], 0];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n); n = n.map((q) => q / nl); if (n[2] < 0) n = n.map((q) => -q);
      return n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; });
    return (refC[k] = { r: lit[0], b: lit[1], l: lit[2] });
  }
  function draw(ctx, x, y, r, o = {}) {
    const { dark = 0, yaw = 0, pitch = 0, roll = 0, h = 0.42, explode = 0, alpha = 1, gap = 0.03 } = o;
    if (alpha <= 0.003 || r <= 0.5) return;
    const { side } = outline(r, r * 0.2);
    const apex = [0, 0, h * r], F = r * 9; // 透视距离
    const proj = (p) => { const k = F / (F - p[2]); return [x + p[0] * k, y + r * 0.12 + p[1] * k, p[2]]; };
    const cols = COL[dark ? 1 : 0];
    const g = ctx.createLinearGradient(x - r * 0.85, y + r * 0.72, x + r * 0.85, y - r * 0.58);
    g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]);
    const faces = side.map((pts, i) => {
      // 面的外推方向（沿这条边的中点方向）
      const mid = pts[Math.floor(pts.length / 2)], ml = Math.hypot(mid[0], mid[1]);
      const ex = (mid[0] / ml) * explode * r * 0.9, ey = (mid[1] / ml) * explode * r * 0.9, ez = explode * r * 0.25;
      const P3 = [apex, ...pts.map((p) => [p[0], p[1], 0])].map((p) => rot([p[0] + ex, p[1] + ey, p[2] + ez], yaw, pitch, roll));
      // 法线（apex、两端点），用于光照与背面剔除
      const A = P3[0], B = P3[1], C = P3[P3.length - 1];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map((q) => q / nl);
      if (n[2] < 0) n = n.map((q) => -q);
      const lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
      const zc = P3.reduce((s, p) => s + p[2], 0) / P3.length;
      return { pts: P3.map(proj), lit, zc, i };
    });
    faces.sort((a, b) => a.zc - b.zc);
    ctx.save(); ctx.globalAlpha *= alpha;
    // 先在离屏画，再挖缝，避免缝把背景也挖掉
    const W = Math.ceil(r * 5.2), cv = draw.cv || (draw.cv = document.createElement("canvas"));
    if (cv.width < W) { cv.width = cv.height = W; }
    const o2 = cv.getContext("2d"); o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, cv.width, cv.height);
    const ox = W / 2 - x, oy = W / 2 - y; o2.translate(ox, oy);
    const g2 = o2.createLinearGradient(x - r * 0.85, y + r * 0.72, x + r * 0.85, y - r * 0.58);
    g2.addColorStop(0, cols[0]); g2.addColorStop(0.55, cols[1]); g2.addColorStop(1, cols[2]);
    for (const f of faces) {
      o2.beginPath(); f.pts.forEach((p, k) => (k ? o2.lineTo(p[0], p[1]) : o2.moveTo(p[0], p[1]))); o2.closePath();
      o2.fillStyle = g2; o2.fill();
      // 明暗：和平面版一致（左面亮、右面中、底面暗），随转动连续变化
      const R = ref(h), TL = dark ? 0.16 : 0.18, TB = dark ? 0.22 : 0.14; // 和平面版标志的明暗一致
      const t = f.lit >= R.r ? ((f.lit - R.r) / (R.l - R.r)) * TL : -((R.r - f.lit) / (R.r - R.b)) * TB;
      if (Math.abs(t) > 0.004) { o2.fillStyle = t > 0 ? `rgba(255,255,255,${Math.min(0.4, t)})` : `rgba(0,0,30,${Math.min(0.4, -t)})`; o2.fill(); }
    }
    // 缝：沿三条棱（锥顶 → 三个角）挖掉，平头
    o2.globalCompositeOperation = "destination-out"; o2.lineCap = "butt"; o2.lineWidth = Math.max(1, r * gap);
    for (const f of faces) { const a = f.pts[0], b = f.pts[1], c = f.pts[f.pts.length - 1];
      for (const q of [b, c]) { const dx = q[0] - a[0], dy = q[1] - a[1]; o2.beginPath(); o2.moveTo(a[0], a[1]); o2.lineTo(a[0] + dx * 1.15, a[1] + dy * 1.15); o2.stroke(); } }
    o2.globalCompositeOperation = "source-over";
    ctx.drawImage(cv, 0, 0, W, W, x - W / 2, y - W / 2, W, W);
    ctx.restore();
  }
  // 横排组合（定稿 B）：标志 + 署名，署名用标志同一条渐变；标志上下沿与文字墨迹上下沿严格对齐
  // Mark.lockup(ctx, x, y, R, { text, dark, alpha, weight, track, mark: {…传给 draw 的三维参数} })，(x, y) 是标志中心
  function lockup(ctx, x, y, R, o = {}) {
    const { text = "律师普法", dark = 0, alpha = 1, weight = 600, track = 0.1, mark = {}, textAlpha = 1, textDx = 0 } = o;
    const top = y - R + R * 0.12, bot = y + R * 0.5 * 0.98 + R * 0.12 + R * 0.04, mid = (top + bot) / 2, H = bot - top;
    draw(ctx, x, y, R, { dark, alpha, ...mark });
    if (!text || textAlpha <= 0.003) return { top, bot, width: R * 1.86 };
    const fs = H * 0.78, FONT = `${weight} ${fs}px "Noto Sans CJK SC", sans-serif`;
    ctx.save(); ctx.font = FONT; ctx.textBaseline = "alphabetic"; ctx.globalAlpha *= alpha * textAlpha;
    const chars = [...text], m = ctx.measureText(text), by = mid + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    const ws = chars.map((ch) => ctx.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0) + fs * track * (chars.length - 1);
    let tx = x + R * 0.93 + R * 0.42 + textDx;
    const cols = COL[dark ? 1 : 0], gr = ctx.createLinearGradient(tx, 0, tx + tw, 0);
    gr.addColorStop(0, cols[0]); gr.addColorStop(0.55, cols[1]); gr.addColorStop(1, cols[2]); ctx.fillStyle = gr;
    chars.forEach((ch, i) => { ctx.fillText(ch, tx, by); tx += ws[i] + fs * track; });
    ctx.restore();
    return { top, bot, width: R * 1.35 + tw + R * 0.93 };
  }
  return { draw, lockup, COL };
})();
if (typeof window !== "undefined") window.Mark = Mark;
