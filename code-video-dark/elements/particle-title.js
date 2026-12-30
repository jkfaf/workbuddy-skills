// particle-title 粒子流 → 粒子标题 → 坍缩
// 精髓：①上万颗暖白色细粒子：先聚成一团雾，再被拉成两股像彗星一样的 S 形粒子流在画面里扫过；
//      ②两股流汇到中间，粒子落位拼出标题（字本身就是粒子，边缘有毛边），外圈一道倾斜的粒子光环在转；
//      ③标题下面两行等宽小字，字距很宽；④最后所有粒子向中心坍缩成一个白热光点，再向外炸开成满屏粒子。
EL.def("particle-title", {
  name: "粒子流 → 粒子标题 → 坍缩", dur: 7.8, use: "电影感片头：上万颗暖色粒子流汇成标题，外圈粒子光环，最后坍缩成光点再炸开。",
  props: {
    title: { def: "律师普法", max: 4, note: "粒子拼出的标题（2–4 字最好看）" },
    line1: { def: "劳动法·普法短片", max: 10, note: "标题下第一行小字（字距很宽）" },
    line2: { def: "被辞退时，你该知道的事", max: 14, note: "标题下第二行" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#050403";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const glowC = document.createElement("canvas"); glowC.width = Math.round(S.W / 3); glowC.height = Math.round(S.H / 3); const gg = glowC.getContext("2d");
    // 采样标题字形
    const TF = 185 * m * (S.P ? 0.8 : 1);
    const oc = document.createElement("canvas"); oc.width = Math.ceil(TF * 4); oc.height = Math.ceil(TF * 1.3); const og = oc.getContext("2d");
    og.font = `600 ${TF}px ${EL.SERIF}`; og.textAlign = "center"; og.textBaseline = "middle"; og.fillStyle = "#fff"; og.fillText(S.props.title, oc.width / 2, oc.height / 2);
    const dat = og.getImageData(0, 0, oc.width, oc.height).data, tgt = [];
    for (let y = 0; y < oc.height; y += 2) for (let x = 0; x < oc.width; x += 2) if (dat[(y * oc.width + x) * 4 + 3] > 140) tgt.push([S.CX + x - oc.width / 2, S.CY - TF * 0.25 + y - oc.height / 2]);
    const N = Math.max(15000, tgt.length + 6000);
    const P = Array.from({ length: N }, (_, i) => {
      const onText = i < tgt.length;
      const ga = hash(i, 1) * 6.283, gr = Math.sqrt(-2 * Math.log(1 - hash(i, 2) * 0.999)) * 0.12;
      return { onText, tx: onText ? tgt[i][0] : 0, ty: onText ? tgt[i][1] : 0, ra: hash(i, 3) * 6.283, rr: 0.9 + hash(i, 4) * 0.25,
        cx: Math.cos(ga) * gr, cy: Math.sin(ga) * gr * 0.8, s: i % 2, q: hash(i, 5), w: Math.sqrt(-2 * Math.log(1 - hash(i, 6) * 0.999)) * Math.cos(6.283 * hash(i, 11)) * 0.32, d: hash(i, 7), b: 0.4 + hash(i, 8) * 0.6, ba: hash(i, 9) * 6.283, bs: Math.pow(hash(i, 10), 2) * 1.3 + 0.02 };
    });
    const sub = S.center(S.root);
    const l1 = S.mk("div", { position: "absolute", left: "0", top: TF * 0.75 + "px", transform: "translateX(-50%)", font: `400 ${17 * m}px "DejaVu Sans Mono", monospace`, letterSpacing: `${14 * m}px`, color: "#e8e2da", whiteSpace: "nowrap" }, sub, S.props.line1);
    const l2 = S.mk("div", { position: "absolute", left: "0", top: TF * 0.75 + 44 * m + "px", transform: "translateX(-50%)", font: `400 ${20 * m}px "DejaVu Sans Mono", monospace`, letterSpacing: `${6 * m}px`, color: "#e8e2da", whiteSpace: "nowrap" }, sub, S.props.line2);
    const RX = S.W * 0.55, RY = S.H * 0.085, RCY = S.CY - TF * 0.15;
    return (t) => {
      g.globalCompositeOperation = "source-over"; g.fillStyle = "#050403"; g.fillRect(0, 0, S.W, S.H);
      gg.clearRect(0, 0, glowC.width, glowC.height);
      g.globalCompositeOperation = "lighter";
      const cloud = E.outC(seg(t, 0, 0.6)) * (1 - seg(t, 0.7, 1.2));
      const collapse = E.inC(seg(t, 6.85, 7.25)), burst = seg(t, 7.3, 7.8);
      for (let i = 0; i < N; i++) {
        const p = P[i];
        // A：雾团
        const ax = S.CX + p.cx * S.W * lerp(0.4, 1.3, seg(t, 0, 0.9)), ay = S.CY + p.cy * S.H * lerp(0.4, 1.3, seg(t, 0, 0.9));
        // B：两股 S 形粒子流
        // 每股流是一条弯曲的彗星：头部密、尾部散；整体沿曲线前进
        const head = -0.15 + t * 0.42 + p.s * 0.18, lag = Math.pow(p.q, 1.8) * 0.55, q = head - lag;
        const sg = p.s ? 1 : -1, spread = (0.08 + lag * 0.55) * S.H;
        const bx = S.W * (0.5 + sg * 0.48 * Math.cos(q * 3.0 + (p.s ? 0 : 0.6))) + p.w * spread * 1.3, by = S.H * (0.5 + sg * 0.22 * Math.sin(q * 3.0 + 0.4)) + p.w * spread;
        // C：落位（文字或光环）
        let cx, cy;
        if (p.onText) { cx = p.tx + Math.sin(t * 3 + p.d * 30) * 0.8 * m; cy = p.ty; }
        else { const a = p.ra + t * 0.35; cx = S.CX + Math.cos(a) * RX * p.rr; cy = RCY + Math.sin(a) * RY * p.rr + p.w * 10 * m; }
        const k1 = E.ioC(seg(t, 0.6 + p.d * 0.3, 1.3 + p.d * 0.4)), k2 = E.ioC(seg(t, 2.9 + p.d * 0.6, 3.9 + p.d * 0.4));
        let x = lerp(lerp(ax, bx, k1), cx, k2), y = lerp(lerp(ay, by, k1), cy, k2);
        // D：坍缩到中心 → 爆开
        x = lerp(x, S.CX, collapse); y = lerp(y, S.CY, collapse);
        if (burst > 0) { const r = Math.pow(burst, 0.6) * p.bs * Math.max(S.W, S.H) * 0.55; x = S.CX + Math.cos(p.ba) * r; y = S.CY + Math.sin(p.ba) * r * 0.6; }
        const a = Math.min(1, p.b * (t < 0.2 ? t / 0.2 : 1) * (p.onText && k2 > 0.9 ? 1.6 : 1) * (burst > 0 ? 1 - burst * 0.6 : 1));
        const sz = (p.onText && k2 > 0.9 ? 1.9 : 1.3) * m;
        g.fillStyle = `rgba(255,${222 + 20 * p.d | 0},${190 + 40 * p.d | 0},${a})`; g.fillRect(x, y, sz, sz);
        if ((i & 3) === 0 || (p.onText && k2 > 0.9)) { gg.fillStyle = `rgba(255,205,150,${a * 0.6})`; gg.fillRect(x / 3, y / 3, 1.3, 1.3); }
      }
      // 辉光：低分辨率画布放大 + 模糊叠加
      g.filter = `blur(${5 * m}px)`; g.drawImage(glowC, 0, 0, S.W, S.H); g.filter = `blur(${16 * m}px)`; g.drawImage(glowC, 0, 0, S.W, S.H); g.filter = "none";
      // 中心光点
      const core = Math.max(collapse, burst > 0 ? 1 - burst * 0.4 : 0);
      if (core > 0) { const gr = g.createRadialGradient(S.CX, S.CY, 0, S.CX, S.CY, 260 * m); gr.addColorStop(0, `rgba(255,255,250,${core})`); gr.addColorStop(0.04, `rgba(255,245,225,${core})`); gr.addColorStop(0.12, `rgba(255,210,160,${0.45 * core})`); gr.addColorStop(0.4, `rgba(200,140,90,${0.15 * core})`); gr.addColorStop(1, "rgba(160,110,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, S.W, S.H); }
      // 文字发光（落位后）
      const tk = seg(t, 3.4, 4.0) * (1 - collapse);
      cv.style.filter = "none";
      const a1 = seg(t, 4.3, 4.7) * (1 - seg(t, 6.6, 6.9)), a2 = seg(t, 4.5, 4.9) * (1 - seg(t, 6.6, 6.9));
      l1.style.opacity = String(a1); l2.style.opacity = String(a2);
    };
  },
});
