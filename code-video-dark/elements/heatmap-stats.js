// heatmap-stats 彗星 → 热力格子 + 统计数字：一块从中心长出来的热力格，配四个统计数字
// 精髓：①上一张卡缩成一道横光再变成彗星飞走，彗星绕一圈落下；②落点处方格从中心向外一格格「长」出来（先虚再实），颜色深浅不一的蓝紫；
//      ③表头小字、月份、图例、四个统计数字依次出现，数字逐个从模糊中浮出；④整块缓慢左移并略微转动；⑤最后格子向中心卷起、收成一颗光点。
EL.def("heatmap-stats", {
  name: "彗星 → 热力格子 + 统计", dur: 4.4, orient: "both",
  use: "展示「积累」：一段时间里做了多少事（如办案量、咨询量），四个统计数字逐个浮现。数字请用真实数据或注明为示例。",
  props: {
    title: { def: "已办事项 ▾", max: 8, note: "左上标题" },
    meta: { def: "今年 129 件 · 连续 13 天（示例）", max: 20, note: "右上小字" },
    months: { def: ["7月", "8月", "9月", "10月"], len: [4, 4], max: 4, note: "格子上方四个月份" },
    stats: { def: [{ value: "10", label: "本周" }, { value: "32", label: "本月" }, { value: "7", label: "单日最多" }, { value: "1.4", label: "日均" }], len: [4, 4], note: "四个统计 {value, label}" },
  },
  build(S) {
    const { seg, lerp, E, hash, mix } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT, FQ = EL.FONT.replace(/"/g, "'"), NUM = 'Inter, "Noto Sans CJK SC", sans-serif';
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const COLS = 14, ROWS = 7, CS = 30 * m, GP = 6 * m;
    const GW = COLS * (CS + GP) - GP, GH = ROWS * (CS + GP) - GP;
    const LV = Array.from({ length: COLS * ROWS }, (_, i) => { const h = hash(i, 3); return h < 0.18 ? 0 : h < 0.4 ? 1 : h < 0.65 ? 2 : h < 0.88 ? 3 : 4; });
    const COL = ["#11131f", "#28305c", "#3d4a8f", "#5a6fc4", "#8aa2f0"];
    const cen = S.center(S.root);
    const HOFF = 34 * m + 22 * m, OY = -40 * m;
    const box = S.mk("div", { position: "absolute", left: -GW / 2 + "px", top: OY - GH / 2 - HOFF + "px", width: GW + "px", transformOrigin: `50% ${HOFF + GH / 2}px` }, cen);
    const head = S.mk("div", { display: "flex", justifyContent: "space-between", alignItems: "baseline", height: 24 * m + "px", lineHeight: 24 * m + "px", font: `600 ${20 * m}px ${F}`, color: "#f2f3f8", marginBottom: 10 * m + "px" }, box, `<span>${S.props.title}</span><span style="font:400 ${14 * m}px ${FQ};color:#a8adc4">${S.props.meta}</span>`);
    const months = S.mk("div", { display: "flex", justifyContent: "space-around", height: 16 * m + "px", lineHeight: 16 * m + "px", font: `400 ${13 * m}px ${F}`, color: "#9aa0b8", marginBottom: 6 * m + "px" }, box, S.props.months.map((x) => `<span>${x}</span>`).join(""));
    const spacer = S.mk("div", { height: GH + "px" }, box);
    const legend = S.mk("div", { display: "flex", justifyContent: "space-between", font: `400 ${13 * m}px ${F}`, color: "#9aa0b8", margin: `${12 * m}px 0` }, box, `<span>少 ${COL.map((c) => `<i style="display:inline-block;width:${12 * m}px;height:${12 * m}px;background:${c};border-radius:${2 * m}px;margin:0 ${2 * m}px;vertical-align:-${2 * m}px"></i>`).join("")} 多</span><span style="color:#7d98ff">明细 ›</span>`);
    const stats = S.mk("div", { display: "flex", gap: 46 * m + "px", borderTop: `${1 * m}px solid rgba(255,255,255,0.12)`, paddingTop: 12 * m + "px" }, box);
    const ST = S.props.stats.map(({ value: v, label: l }) => S.mk("div", { font: `600 ${34 * m}px ${NUM}`, color: "#fff", lineHeight: "1.1" }, stats, `${v}<div style="font:400 ${12 * m}px ${FQ};color:#9aa0b8">${l}</div>`));
    const glow = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(225,235,255,${a})`); gr.addColorStop(0.3, `rgba(140,170,255,${a * 0.5})`); gr.addColorStop(1, "rgba(120,150,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    return (t) => {
      g.clearRect(0, 0, S.W, S.H);
      const drift = seg(t, 1.0, 3.6), tilt = Math.sin(seg(t, 1.0, 3.6) * Math.PI) * 1.5;
      const ox = S.CX + lerp(0, -S.W * 0.06, drift), oy = S.CY + OY;
      // 横光收缩 → 彗星绕圈落下
      if (t < 0.25) { const k = seg(t, 0, 0.2); g.fillStyle = `rgba(150,170,255,${0.6 * (1 - k)})`; g.fillRect(S.CX - lerp(260, 10, k) * m, S.CY - 3 * m, lerp(520, 20, k) * m, 6 * m); glow(S.CX, S.CY, 30 * m, 1 - k); }
      if (t >= 0.2 && t < 0.75) { const k = seg(t, 0.2, 0.75), a = lerp(-0.6, 3.6, E.ioS(k)), R = lerp(260, 0, E.inQ(k)) * m;
        for (let i = 0; i < 20; i++) { const kk = Math.max(0, k - i * 0.012), aa = lerp(-0.6, 3.6, E.ioS(kk)), RR = lerp(260, 0, E.inQ(kk)) * m; glow(ox + Math.cos(aa) * RR * 1.3, oy + Math.sin(aa) * RR * 0.6, (9 - i * 0.35) * m, (1 - i / 20) * 0.7); } }
      // 收尾：卷成光点
      const coll = E.inC(seg(t, 3.55, 3.95));
      // 格子
      g.save(); g.translate(ox, oy); g.rotate(tilt * Math.PI / 180);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c, x = -GW / 2 + c * (CS + GP), y = -GH / 2 + r * (CS + GP);
        const d = Math.hypot(c - COLS / 2, (r - ROWS / 2) * 1.6) / COLS, a = seg(t, 0.7 + d * 0.9, 0.95 + d * 0.9);
        if (a <= 0) continue;
        const px = lerp(x, -CS / 2, coll), py = lerp(y, -CS / 2, coll), sc = lerp(1, 0.2, coll);
        g.globalAlpha = a * (1 - seg(t, 3.85, 3.95)); g.fillStyle = COL[LV[i]];
        g.filter = a < 1 ? `blur(${(1 - a) * 5 * m}px)` : "none";
        g.beginPath(); g.roundRect(px, py, CS * sc * lerp(0.6, 1, a), CS * sc * lerp(0.6, 1, a), 4 * m); g.fill();
      }
      g.restore(); g.globalAlpha = 1; g.filter = "none";
      if (t > 3.8) { const k = seg(t, 3.8, 4.4); glow(lerp(ox, ox + S.W * 0.35, E.inQ(k)), lerp(oy, oy - S.H * 0.1, k), 22 * m, 1 - k * 0.4); }
      // DOM 文字
      box.style.transform = `translate(${lerp(0, -S.W * 0.06, drift)}px,0) rotate(${tilt}deg)`;
      const fo = 1 - seg(t, 3.5, 3.75);
      [[head, 1.25], [months, 1.3], [legend, 1.4]].forEach(([e, tt]) => { const a = seg(t, tt, tt + 0.25) * fo; e.style.opacity = String(a); e.style.filter = `blur(${(1 - a) * 5 * m}px)`; });
      stats.style.borderTopColor = `rgba(255,255,255,${0.12 * seg(t, 1.5, 1.7) * fo})`;
      ST.forEach((e, i) => { const a = seg(t, 1.6 + i * 0.12, 1.85 + i * 0.12) * fo; e.style.opacity = String(a); e.style.filter = `blur(${(1 - a) * 6 * m}px)`; });
    };
  },
});
