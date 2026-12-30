// comet-slider 彗星 → 玻璃旋钮 → 点阵滑轨：用一根滑轨表达「低 / 中 / 高」这类程度
// 精髓：①纯黑底，一颗蓝白彗星划出弧线落下，变成一颗带强烈蓝色光晕的「玻璃旋钮」：圆角方块、磨砂玻璃高光、里面是 3×3 发光小方点；
//      ②旋钮向右滑，身后留下一条 4 行的点阵轨道，越靠近旋钮越亮（蓝→青），远端是暗紫；轨道中间一根白色小刻度；
//      ③标题「标签 + 值」，值随滑动换词（先虚后实）；轨道下方灰色小字「建议」；④结束时点阵收回旋钮，旋钮缩成光点、化作彗星飞走。
EL.def("comet-slider", {
  name: "彗星 → 玻璃旋钮 → 点阵滑轨", dur: 4.0, orient: "both",
  use: "表达一个程度判断（风险高低、紧急程度等）：滑块从左滑到右，标签值随之变化，下方一句建议。",
  props: {
    label: { def: "风险等级", max: 6, note: "标签名" },
    values: { def: ["低", "中", "高"], len: [3, 3], max: 4, note: "滑动过程中依次出现的三个值" },
    hint: { def: "建议先协商", max: 12, note: "滑轨下方的灰色小字" },
  },
  build(S) {
    const { seg, lerp, E, hash, mix } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const BX0 = S.W * 0.22, BX1 = S.W * 0.78, BY = S.H * 0.5, ROWS = 4, DOT = 17 * m, GAP = 21 * m, COLS = Math.floor((BX1 - BX0) / GAP);
    const KW = 100 * m, KH = 116 * m;
    const ui = S.layer(S.root);
    const label = S.mk("div", { position: "absolute", left: BX0 + "px", top: BY - 120 * m + "px", font: `500 ${44 * m}px ${EL.FONT}`, color: "#b9b9c2", whiteSpace: "nowrap" }, ui);
    const VAL = S.props.values.map((v, i) => [v, [1.35, 2.15, 2.6][i]]);
    const sug = S.mk("div", { position: "absolute", left: "0", top: BY + 52 * m + "px", font: `400 ${24 * m}px ${EL.FONT}`, color: "#8d8d96", whiteSpace: "nowrap" }, ui, S.props.hint);
    const glow = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const comet = (x, y, ang, len, a) => { for (let i = 0; i < 24; i++) { const k = i / 24, px = x - Math.cos(ang) * len * k, py = y - Math.sin(ang) * len * k; glow(px, py, (9 - 7 * k) * m, "170,200,255", a * (1 - k) * 0.6); } glow(x, y, 16 * m, "235,245,255", a); };
    return (t) => {
      g.clearRect(0, 0, S.W, S.H);
      const kx0 = BX0 + KW / 2;
      // 滑动：1.9 → 2.6
      const slide = E.ioC(seg(t, 1.85, 2.6)), back = E.inC(seg(t, 3.15, 3.45));
      const kx = lerp(kx0, BX1 - KW / 2, slide * (1 - back)) , ky = BY;
      // ---- 彗星落下（0.25–1.25）
      if (t < 1.3) {
        const k = seg(t, 0.25, 1.25), e = E.inQ(k);
        const sx = lerp(S.W * 0.95, kx, e), sy = lerp(-S.H * 0.05, ky, Math.pow(e, 0.6));
        const ang = Math.atan2(ky - (-S.H * 0.05), kx - S.W * 0.95) * (1 - e * 0.3);
        if (k > 0 && k < 1) comet(sx, sy, ang + 0.4 * (1 - e), (60 + 120 * e) * m, 1);
      }
      // ---- 旋钮与轨道（1.25–3.5）
      const kOn = seg(t, 1.2, 1.35) * (1 - seg(t, 3.4, 3.5));
      if (kOn > 0) {
        // 轨道点阵
        const trail = kx - BX0 - KW * 0.3;
        for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
          const x = BX0 + c * GAP, y = BY - (ROWS / 2) * GAP + r * GAP + (GAP - DOT) / 2;
          const d = kx - KW / 2 - x; if (d < -2 || x > kx - KW * 0.2) continue;
          const near = Math.max(0, 1 - d / (S.W * 0.42)), flick = 0.55 + 0.45 * hash(c * 7 + r, Math.floor(t * 8));
          const col = mix("#4a2fa8", "#3fa0ff", Math.pow(near, 1.5)), a = (0.35 + 0.65 * near) * flick * kOn;
          g.fillStyle = col; g.globalAlpha = a; rr(x, y, DOT, DOT, 3 * m); g.fill(); g.globalAlpha = 1;
        }
        if (slide > 0.2) { g.fillStyle = `rgba(255,255,255,${0.8 * kOn})`; rr(BX0 + (kx - BX0) * 0.38, BY - 18 * m, 4 * m, 36 * m, 2 * m); g.fill(); }
        // 旋钮：光晕 + 玻璃体 + 内部点阵
        glow(kx, ky, 220 * m, "50,90,255", 0.6 * kOn); glow(kx, ky, 95 * m, "110,160,255", 0.65 * kOn);
        const sq = 1 + 0.08 * Math.sin(seg(t, 1.25, 1.55) * Math.PI);
        g.save(); g.translate(kx, ky); g.scale(sq, 1 / sq); g.globalAlpha = kOn;
        const body = g.createLinearGradient(-KW / 2, -KH / 2, KW / 2, KH / 2); body.addColorStop(0, "rgba(120,150,255,0.55)"); body.addColorStop(0.5, "rgba(40,60,170,0.35)"); body.addColorStop(1, "rgba(90,130,255,0.5)");
        rr(-KW / 2, -KH / 2, KW, KH, 26 * m); g.fillStyle = body; g.fill();
        g.lineWidth = 2.5 * m; g.strokeStyle = "rgba(220,230,255,0.85)"; g.stroke();
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const lit = slide > 0.05 ? 1 : 0.6; g.fillStyle = mix("#3a6cff", "#56d0ff", slide); g.globalAlpha = kOn * lit; rr(-KW * 0.32 + c * KW * 0.22, -KH * 0.3 + r * KH * 0.22, KW * 0.18, KH * 0.18, 3 * m); g.fill(); }
        g.globalAlpha = kOn * 0.55; const hl = g.createLinearGradient(0, -KH / 2, 0, 0); hl.addColorStop(0, "rgba(255,255,255,0.9)"); hl.addColorStop(1, "rgba(255,255,255,0)"); rr(-KW * 0.38, -KH * 0.44, KW * 0.3, KH * 0.5, 14 * m); g.fillStyle = hl; g.fill();
        g.restore(); g.globalAlpha = 1;
      }
      // ---- 收成光点 → 彗星飞走
      if (t >= 3.45) {
        const k = seg(t, 3.55, 4.0), e = E.inQ(k);
        if (t < 3.55) glow(kx, ky, 30 * m, "220,235,255", 1);
        else comet(lerp(kx, kx + S.W * 0.25, e), lerp(ky, ky - S.H * 0.7, e), -1.2, (30 + 140 * e) * m, 1 - k * 0.3);
      }
      // ---- 文字
      const la = seg(t, 1.25, 1.5) * (1 - seg(t, 3.2, 3.45));
      let cur = VAL[0][0], ca = 1; for (const [v, tt] of VAL) if (t >= tt) { cur = v; ca = seg(t, tt, tt + 0.2); }
      label.innerHTML = `${S.props.label}&nbsp;&nbsp;<span style="color:#c6b8ff;font-weight:700;opacity:${ca};filter:blur(${(1 - ca) * 6 * m}px)">${cur}</span>`;
      label.style.opacity = String(la); label.style.filter = `blur(${(1 - la) * 6 * m}px)`;
      const sa = seg(t, 2.0, 2.3) * (1 - seg(t, 3.0, 3.25)); sug.style.opacity = String(sa); sug.style.transform = `translateX(${(BX0 + BX1) / 2 - 60 * m}px)`;
    };
  },
});
