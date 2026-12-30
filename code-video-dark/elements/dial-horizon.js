// dial-horizon 地平线 + 金色表盘 + 大数字（竖屏）：表盘页讲一个期限，再接两页数据
// 精髓：①背景是太空里的地球边缘：一道发亮的蓝白大气弧线，下面散着暖黄色的城市灯光，画面上方是星空；
//      ②顶部一个小计时器一直在走（红点 + 等宽数字），提醒「时间在流逝」；
//      ③金色细圆环表盘 + 刻度 + 指针扫一圈，中间是巨大的白色数字和小号单位；④数据页：小圆圈图标 + 一句引导、超大数字滚动、
//      一行单位说明、一排金色圆点逐个点亮、底部一枚半透明来源标签；⑤页与页之间用「整体虚化淡出 → 新页从虚到实」衔接。
EL.def("dial-horizon", {
  name: "地平线 + 金色表盘 + 大数字", dur: 9.5, orient: "portrait",
  use: "竖屏讲「期限、时长」：先用金色表盘强调一个期限（如 1 年），再接两页大数字数据，每页可带出处标签。",
  props: {
    head: { def: "仲裁时效，只有", max: 10, note: "表盘页标题" },
    value: { def: "1", max: 3, note: "表盘中央大数字" },
    unit: { def: "年", max: 3, note: "大数字后的小号单位" },
    sub: { def: "从你知道权利受侵害那天算起", max: 14, note: "表盘下方一句说明" },
    pages: { def: [
      { title: "试用期，最长", value: 6, unit: "个月", dots: 6, source: "依据：《劳动合同法》第十九条（示例，未核对）" },
      { title: "每满 1 年，经济补偿", value: 1, unit: "个月工资", dots: 0, source: "依据：《劳动合同法》第四十七条（示例，未核对）" },
    ], len: [2, 2], note: "两页数据 {title 引导句, value 数字, unit 单位, dots 金色圆点数 0–6, source 出处标签}" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT, NUM = 'Inter, "Noto Sans CJK SC", sans-serif';
    const GOLD = "#e8b968";
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const stars = Array.from({ length: 160 }, (_, i) => [hash(i, 1) * S.W, hash(i, 2) * S.H * 0.7, hash(i, 3)]);
    const lights = Array.from({ length: 1600 }, (_, i) => { const cl = Math.floor(hash(i, 4) * 40); return { a: (hash(cl, 5) - 0.5) * 1.3 + (hash(i, 6) - 0.5) * 0.12, r: hash(cl, 7) * 0.45 + hash(i, 8) * 0.06, s: hash(i, 9), b: hash(i, 10) }; });
    const drawEarth = (t, mode) => {
      // mode 0：地平线（球很大，只露顶部）；mode 1：整个地球（小一些，居中偏下）
      const R = lerp(S.W * 1.15, S.W * 0.56, mode), cx = S.W / 2, cy = lerp(S.H * 0.64 + S.W * 1.15, S.H * 0.79, mode);
      g.fillStyle = "#000"; g.fillRect(0, 0, S.W, S.H);
      for (const [x, y, b] of stars) { g.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * b})`; g.fillRect(x, y, 1.2 * m, 1.2 * m); }
      // 地球本体
      const body = g.createRadialGradient(cx, cy - R * 0.3, R * 0.2, cx, cy, R);
      body.addColorStop(0, "#0d1626"); body.addColorStop(0.85, "#0a1424"); body.addColorStop(1, "#1d3352");
      g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, 6.3); g.fill();
      // 城市灯光
      g.save(); g.beginPath(); g.arc(cx, cy, R * 0.995, 0, 6.3); g.clip(); g.globalCompositeOperation = "lighter";
      for (const p of lights) {
        const ang = -Math.PI / 2 + p.a * lerp(0.5, 1.6, mode), rr = R * (1 - p.r * lerp(0.6, 1.5, mode));
        const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr * lerp(1, 0.9, mode);
        const tw = 0.6 + 0.4 * Math.sin(t * 2 + p.s * 30);
        const sz = (0.8 + p.b * 2.2) * m;
        g.fillStyle = `rgba(255,${200 + 40 * p.s | 0},${130 + 60 * p.s | 0},${0.35 + 0.5 * tw * p.b})`; g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
        if (p.b > 0.93) { const gr = g.createRadialGradient(x, y, 0, x, y, 18 * m); gr.addColorStop(0, "rgba(255,220,150,0.5)"); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(x - 18 * m, y - 18 * m, 36 * m, 36 * m); }
      }
      g.restore();
      // 大气层：多层模糊的蓝白弧
      g.save(); g.globalCompositeOperation = "lighter";
      [[110, 0.22, "90,140,255"], [50, 0.35, "130,180,255"], [16, 0.7, "200,230,255"], [5, 0.95, "255,255,255"]].forEach(([w, a, c]) => {
        g.filter = `blur(${w * 0.6 * m}px)`; g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w * m; g.beginPath(); g.arc(cx, cy, R, mode > 0.5 ? 0 : Math.PI * 1.05, mode > 0.5 ? 6.3 : Math.PI * 1.95); g.stroke(); });
      g.restore(); g.filter = "none";
      const hz = g.createRadialGradient(cx, cy - R, 0, cx, cy - R, R * 0.9); hz.addColorStop(0, `rgba(150,190,255,${0.28 * (1 - mode)})`); hz.addColorStop(1, "rgba(120,160,255,0)"); g.fillStyle = hz; g.fillRect(0, 0, S.W, S.H);
    };
    // —— DOM 文字层
    const ui = S.layer(S.root);
    const timer = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.06 + "px", textAlign: "center", font: `400 ${20 * m}px "DejaVu Sans Mono", monospace`, color: "rgba(255,255,255,0.75)" }, ui);
    // 表盘页
    const p1 = S.layer(ui);
    S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.135 + "px", textAlign: "center", font: `700 ${40 * m}px ${F}`, color: "#fff" }, p1, S.props.head);
    const dial = S.mk("canvas", { position: "absolute", left: S.W / 2 - 190 * m + "px", top: S.H * 0.335 - 190 * m + "px", width: 380 * m + "px", height: 380 * m + "px" }, p1); dial.width = dial.height = Math.round(380 * m); const dg = dial.getContext("2d");
    S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.335 - 80 * m + "px", textAlign: "center", font: `800 ${150 * m}px ${NUM}`, color: "#fff", textShadow: `0 0 ${30 * m}px rgba(255,220,160,0.35)` }, p1, `${S.props.value}<span style="font:700 ${46 * m}px ${F};margin-left:${8 * m}px">${S.props.unit}</span>`);
    const sub1 = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.555 + "px", textAlign: "center", font: `700 ${36 * m}px ${F}`, color: "#fff" }, p1, S.props.sub);
    // 数据页
    const p2 = S.layer(ui);
    const ttl = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.135 + "px", textAlign: "center", font: `700 ${34 * m}px ${F}`, color: "#fff" }, p2);
    const big = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.17 + "px", textAlign: "center", font: `800 ${210 * m}px ${NUM}`, color: "#fff", textShadow: `0 0 ${40 * m}px rgba(255,230,180,0.35)`, letterSpacing: `${-4 * m}px` }, p2);
    const unit = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.335 + "px", textAlign: "center", font: `700 ${40 * m}px ${F}`, color: "#fff" }, p2);
    const dots = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.385 + "px", display: "flex", justifyContent: "center", gap: 14 * m + "px" }, p2);
    const src = S.mk("div", { position: "absolute", left: "50%", top: S.H * 0.72 + "px", transform: "translateX(-50%)", padding: `${8 * m}px ${20 * m}px`, borderRadius: 30 * m + "px", background: "rgba(40,40,50,0.55)", font: `400 ${17 * m}px ${F}`, color: "rgba(255,255,255,0.8)", whiteSpace: "nowrap" }, p2);
    const STATS = S.props.pages.map((d, i) => ({ t0: i ? 7.55 : 4.0, t1: i ? 99 : 7.55, ttl: d.title, v: +d.value || 0, dec: 0, unit: d.unit || "", n: Math.max(0, Math.min(6, d.dots | 0)), src: d.source || "" }));
    const dotEls = Array.from({ length: 6 }, () => S.mk("div", { width: 34 * m + "px", height: 34 * m + "px", borderRadius: "50%", boxSizing: "border-box" }, dots));
    return (t) => {
      const globe = E.ioC(seg(t, 7.4, 7.9));
      drawEarth(t, globe);
      timer.innerHTML = `<span style="color:#e04040">●</span> 00:${String(Math.floor(t)).padStart(2, "0")}.${String(Math.floor((t % 1) * 100)).padStart(2, "0")}`;
      // 表盘页（0–3.75）
      const o1 = 1 - seg(t, 3.55, 3.85); p1.style.opacity = String(o1); p1.style.filter = o1 < 1 ? `blur(${(1 - o1) * 14 * m}px)` : "none"; p1.style.display = o1 > 0.01 ? "block" : "none";
      if (o1 > 0.01) {
        const W = dial.width, c = W / 2, r = W * 0.46;
        dg.clearRect(0, 0, W, W);
        const glow = dg.createRadialGradient(c, c, 0, c, c, r); glow.addColorStop(0, "rgba(255,220,160,0.18)"); glow.addColorStop(1, "rgba(255,220,160,0)"); dg.fillStyle = glow; dg.fillRect(0, 0, W, W);
        const ring = seg(t, 0, 1.0);
        dg.strokeStyle = GOLD; dg.lineWidth = 3 * m; dg.shadowColor = "rgba(255,200,120,0.8)"; dg.shadowBlur = 12 * m;
        dg.beginPath(); dg.arc(c, c, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * E.outC(ring)); dg.stroke();
        dg.shadowBlur = 0; dg.lineWidth = 2 * m;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = i % 3 ? 10 : 18; dg.globalAlpha = seg(t, 0.2 + i * 0.04, 0.5 + i * 0.04); dg.beginPath(); dg.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); dg.lineTo(c + Math.cos(a) * (r - l * m), c + Math.sin(a) * (r - l * m)); dg.stroke(); }
        dg.globalAlpha = 1;
        const ha = -Math.PI / 2 + Math.PI * 2 * E.ioC(seg(t, 0, 1.6));
        dg.strokeStyle = "#f3d9a6"; dg.lineWidth = 2.5 * m; dg.beginPath(); dg.moveTo(c, c); dg.lineTo(c + Math.cos(ha) * r * 0.95, c + Math.sin(ha) * r * 0.95); dg.stroke();
        dg.fillStyle = GOLD; dg.beginPath(); dg.arc(c, c, 6 * m, 0, 6.3); dg.fill();
        const sa = seg(t, 1.7, 2.1); sub1.style.opacity = String(sa); sub1.style.filter = `blur(${(1 - sa) * 8 * m}px)`;
      }
      // 数据页
      const st = STATS.find((s) => t >= s.t0 && t < s.t1);
      p2.style.display = st ? "block" : "none";
      if (st) {
        const k = t - st.t0, inA = seg(k, 0, 0.3), outA = st.t1 < 99 ? seg(t, st.t1 - 0.3, st.t1) : 0, o = inA * (1 - outA);
        p2.style.opacity = String(o); p2.style.filter = o < 1 ? `blur(${(1 - o) * 14 * m}px)` : "none";
        ttl.innerHTML = `<span style="display:inline-block;width:${24 * m}px;height:${24 * m}px;border-radius:50%;border:${2.5 * m}px solid ${GOLD};vertical-align:-${3 * m}px;margin-right:${12 * m}px"></span>${st.ttl}`;
        const val = st.v * E.outC(seg(k, 0.1, 1.4));
        const fin = seg(k, 0.1, 1.4) >= 1;
        big.textContent = fin ? String(st.v) : Number.isInteger(st.v) && st.v >= 2 ? String(Math.floor(val)) : val.toFixed(1);
        unit.textContent = st.unit;
        dots.style.display = st.n ? "flex" : "none";
        dotEls.forEach((d, i) => { const on = seg(k, 0.25 + i * 0.22, 0.4 + i * 0.22); d.style.border = `${2.5 * m}px solid ${GOLD}`; d.style.background = `radial-gradient(circle at 40% 35%, rgba(255,230,170,${on}), rgba(232,170,80,${on}) 70%)`; d.style.boxShadow = on > 0.5 ? `0 0 ${12 * m}px rgba(255,200,110,0.7)` : "none"; });
        src.textContent = st.src; src.style.opacity = String(seg(k, 0.8, 1.1));
      }
    };
  },
});
