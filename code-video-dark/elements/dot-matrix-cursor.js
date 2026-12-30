// dot-matrix-cursor 点阵坐标卡 + 玻璃光标：光标在「重要 × 紧急」点阵里移动，标签随位置换词
// 精髓：①彗星落下变成一团发光点阵，点阵向四周展开成一张深色卡片里的整齐点阵（左右=紧急程度，上下=重要程度）；
//      ②一颗玻璃圆环光标在点阵里滑动，周围的点被它「照亮」——越近越大越亮，像磁场；③光标每停一处，上方标签就换一个词；
//      ④光标停在右上角时，周围的点会再亮一圈（脉冲）；⑤最后卡片缩小、斜着退远，接下一镜。
EL.def("dot-matrix-cursor", {
  name: "点阵坐标卡 + 玻璃光标", dur: 5.1, orient: "both",
  use: "表达「先做什么、后做什么」的优先级判断：光标在点阵卡里停四处，每处一个词。",
  props: {
    label: { def: "优先级", max: 6, note: "标签名" },
    stops: { def: ["规划", "稍后", "尽快", "立刻办"], len: [4, 4], max: 4, note: "光标依次停留四处时显示的词" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT;
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const CW = 600 * m, CH = 380 * m, CX0 = S.CX, CY0 = S.CY + 30 * m;
    const NX = 26, NY = 16, GX = CW * 0.86 / (NX - 1), GY = CH * 0.78 / (NY - 1);
    const ui = S.layer(S.root);
    const lab = S.mk("div", { position: "absolute", left: CX0 - CW / 2 + "px", top: CY0 - CH / 2 - 52 * m + "px", font: `400 ${28 * m}px ${F}`, color: "#a3a6b4", whiteSpace: "nowrap" }, ui);
    // 光标路径：中心 → 左下 → 左上 → 右上
    const KEY = [[0.0, [0.5, 0.55]], [1.0, [0.12, 0.72]], [2.15, [0.14, 0.22]], [2.65, [0.74, 0.25]]].map((k, i) => [k[0], k[1], S.props.stops[i]]);
    const pos = (t) => { let p = KEY[0][1]; for (let i = 1; i < KEY.length; i++) { const a = KEY[i - 1], b = KEY[i]; const k = E.ioC(seg(t, b[0] - 0.45, b[0])); p = [lerp(p[0], b[1][0], k), lerp(p[1], b[1][1], k)]; } return p; };
    const glow = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    return (t) => {
      g.clearRect(0, 0, S.W, S.H);
      // 彗星
      if (t < 0.5) { const k = seg(t, 0, 0.45), x = lerp(CX0 - 200 * m, CX0, k), y = lerp(CY0 - 300 * m, CY0, E.inQ(k)); for (let i = 0; i < 18; i++) glow(x - i * 3 * m * (1 - k), y - i * 9 * m * (1 - k * 0.5), (8 - i * 0.35) * m, "190,215,255", (1 - i / 18) * 0.8); }
      const open = E.outQu(seg(t, 0.55, 1.15)), out = E.inC(seg(t, 4.3, 5.0));
      const sc = lerp(1, 0.55, out), tx = lerp(0, -S.W * 0.08, out), ty = lerp(0, S.H * 0.05, out);
      g.save(); g.translate(CX0 + tx, CY0 + ty); g.scale(sc, sc); g.rotate(out * -0.06);
      // 卡片
      const cw = lerp(90 * m, CW, open), ch = lerp(90 * m, CH, open);
      if (t > 0.5) {
        g.globalAlpha = seg(t, 0.5, 0.7) * (1 - seg(t, 4.85, 5.05));
        const bg = g.createLinearGradient(0, -ch / 2, 0, ch / 2); bg.addColorStop(0, "#14151c"); bg.addColorStop(1, "#08080c");
        g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 26 * m); g.fillStyle = bg; g.fill();
        g.lineWidth = 1.6 * m; const st = g.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); st.addColorStop(0, "rgba(230,235,255,0.75)"); st.addColorStop(0.5, "rgba(120,125,150,0.3)"); st.addColorStop(1, "rgba(200,205,230,0.55)"); g.strokeStyle = st; g.stroke();
        // 点阵
        const [u, v] = pos(t), px = -cw / 2 + cw * (0.07 + u * 0.86), py = -ch / 2 + ch * (0.11 + v * 0.78);
        const pulse = seg(t, 3.05, 3.35) * (1 - seg(t, 3.6, 4.0));
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
          const x = (i - (NX - 1) / 2) * GX * open, y = (j - (NY - 1) / 2) * GY * open;
          const d = Math.hypot(x - px, y - py) / (175 * m), near = Math.max(0, 1 - d);
          const ring = pulse * Math.max(0, 1 - Math.abs(Math.hypot(x - px, y - py) / (m * lerp(60, 180, pulse)) - 1) * 3);
          const r = (1.2 + 3.6 * Math.pow(near, 1.5) + 2 * ring) * m, a = 0.22 + 0.78 * Math.pow(near, 1.2) + ring * 0.6;
          g.fillStyle = near > 0.3 ? `rgba(${200 + 40 * near | 0},${215 + 30 * near | 0},255,${Math.min(1, a)})` : `rgba(150,160,190,${a})`;
          g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
        }
        // 目标小圈
        g.strokeStyle = "rgba(220,225,240,0.8)"; g.lineWidth = 1.5 * m; g.beginPath(); g.arc(cw * 0.22, ch * 0.18, 9 * m * open, 0, 6.3); g.stroke();
        // 玻璃光标
        if (open > 0.5) {
          glow(px, py, 70 * m, "120,150,255", 0.35 + 0.3 * pulse);
          g.beginPath(); g.arc(px, py, 30 * m, 0, 6.3); g.fillStyle = "rgba(20,25,45,0.55)"; g.fill();
          g.lineWidth = 4 * m; const rg = g.createLinearGradient(px - 30 * m, py - 30 * m, px + 30 * m, py + 30 * m); rg.addColorStop(0, "rgba(255,255,255,0.95)"); rg.addColorStop(0.5, "rgba(150,170,220,0.5)"); rg.addColorStop(1, "rgba(220,230,255,0.9)"); g.strokeStyle = rg; g.stroke();
          for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(px + dx * 9 * m, py + dy * 9 * m, 5.5 * m, 0, 6.3); g.fillStyle = "#fff"; g.fill(); }
        }
      } else if (t > 0.42) glow(0, 0, 40 * m, "200,220,255", 1);
      g.restore(); g.globalAlpha = 1;
      // 标签
      let w = KEY[0][2], wa = 1; for (const [tt, , s] of KEY) if (t >= tt) { w = s; wa = seg(t, tt, tt + 0.2); }
      const la = seg(t, 0.6, 0.9) * (1 - seg(t, 4.3, 4.6));
      lab.innerHTML = `${S.props.label}&nbsp;&nbsp;<b style="color:#fff;font-weight:600;opacity:${wa};filter:blur(${(1 - wa) * 5 * m}px)">${w}</b>`;
      lab.style.opacity = String(la);
    };
  },
});
