// voice-capsule 输入框 → 语音胶囊（竖屏）
// 精髓：①全程同一团蓝色光晕在画面中下部；②文字永远逐词出现、每个词先虚后实；③液态胶囊里面的蓝色在晃动，像装着发光的液体。
EL.def("voice-capsule", {
  name: "输入框 → 语音胶囊", dur: 6.85, orient: "portrait", use: "竖屏专用。介绍「可以直接说」：三行标题逐词浮现，大输入框横穿画面，收成发光的语音胶囊。",
  props: {
    head1: { def: ["语音咨询", "现在就在", "对话框里"], len: [1, 3], max: 6, note: "第一组标题（每项一行）" },
    hint: { def: "问问律师普法", max: 8, note: "输入框里的字" },
    head2: { def: ["打字说不清，", "可以直接", "说出来"], len: [1, 3], max: 6, note: "第二组标题（每项一行）" },
    word: { def: "随时切换", max: 6, note: "胶囊下面的一个词" },
  },
  build(S) {
    const { seg, lerp, E, mix, hash } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT;
    S.root.style.background = "#000";
    S.layer(S.root, { background: "radial-gradient(ellipse 75% 32% at 50% 47%, rgba(30,60,200,0.85), rgba(15,25,110,0.45) 50%, rgba(0,0,0,0) 85%), #00010a" });
    // —— 标题（逐词）
    const head = S.mk("div", { position: "absolute", left: "0", width: S.W + "px", top: S.H * 0.13 + "px", textAlign: "center", font: `300 ${68 * m}px/${1.22} ${F}`, color: "#fff" }, S.root);
    const mkWords = (lines, t0, step) => { const out = []; let k = 0; lines.forEach((ln, li) => { const row = S.mk("div", {}, head); ln.forEach((w) => { const sp = S.mk("span", { display: "inline-block", whiteSpace: "pre" }, row, w); out.push({ sp, t: t0 + k++ * step }); }); }); return out; };
    const chunk = (ln) => ln.map((l) => l.match(/.{1,2}/gu) || [l]);
    const H1 = mkWords(chunk(S.props.head1), 0.1, 0.12);
    const H2 = mkWords(chunk(S.props.head2), 3.9, 0.1);
    const word = S.mk("div", { position: "absolute", left: "0", width: S.W + "px", top: S.H * 0.66 + "px", textAlign: "center", font: `300 ${66 * m}px ${F}`, color: "#fff" }, S.root, S.props.word);
    // —— 输入框（大，倾斜）
    const persp = S.mk("div", { position: "absolute", left: "0", top: "0", width: S.W + "px", height: S.H + "px", perspective: 1500 * m + "px" }, S.root);
    const BW = S.W * 1.15, BH = 190 * m;
    const bar = S.mk("div", { position: "absolute", left: "0", top: "0", width: BW + "px", height: BH + "px", borderRadius: BH + "px", background: "#262629", display: "flex", alignItems: "center", gap: 30 * m + "px", padding: `0 ${28 * m}px 0 ${56 * m}px`, boxSizing: "border-box", font: `italic 300 ${44 * m}px ${F}`, color: "#e6e6ea", whiteSpace: "nowrap" }, persp);
    bar.innerHTML = `<span style="font-style:normal;font-size:${64 * m}px;font-weight:200">+</span><span style="flex:1">${S.props.hint}</span><span style="font-style:normal;font-size:${40 * m}px;opacity:.85">🎙︎</span>`;
    const vbtn = S.mk("div", { width: 92 * m + "px", height: 92 * m + "px", borderRadius: "50%", background: "radial-gradient(circle at 50% 40%, #3d63ff, #1e36c8)", display: "flex", alignItems: "center", justifyContent: "center", font: `500 ${30 * m}px Inter`, color: "#c9d6ff", flex: "none" }, bar, "ılı");
    // —— 液态胶囊 + 四个小钮
    const cen = S.center(S.root);
    const LW = 290 * m, LH = 150 * m;
    const liq = S.mk("div", { position: "absolute", left: -LW / 2 + "px", top: -LH / 2 + "px", width: LW + "px", height: LH + "px", borderRadius: LH + "px", overflow: "hidden", background: "#0b1550" }, cen);
    const lc = S.mk("canvas", { width: LW + "px", height: LH + "px" }, liq); lc.width = Math.round(LW); lc.height = Math.round(LH); const lg = lc.getContext("2d");
    const btns = ["◉", "▣", "🎙︎", "✕"].map((s, i) => S.mk("div", { position: "absolute", left: "0", top: "0", width: 62 * m + "px", height: 62 * m + "px", marginLeft: -31 * m + "px", marginTop: -31 * m + "px", borderRadius: "50%", background: "#1d1d22", display: "flex", alignItems: "center", justifyContent: "center", font: `400 ${24 * m}px ${F}`, color: "#ddd" }, cen, s));
    const showW = (list, t, out0) => list.forEach(({ sp, t: t0 }) => { const a = seg(t, t0, t0 + 0.25), o = out0 ? 1 - seg(t, out0, out0 + 0.25) : 1; sp.style.opacity = String(a * o); sp.style.filter = `blur(${((1 - a) + (1 - o)) * 8 * m}px)`; sp.style.display = a * o > 0.01 ? "inline-block" : "none"; });
    return (t) => {
      showW(H1, t, 3.45); showW(H2, t, 0);
      // —— 输入框：3.35 前
      const barOn = t < 3.95; persp.style.display = barOn ? "block" : "none";
      if (barOn) {
        const slide = E.ioC(seg(t, 1.45, 2.1)), back = E.ioC(seg(t, 2.85, 3.35));
        const sc = lerp(1, 0.36, back), ry = lerp(-22, -10, slide) * (1 - back), rz = lerp(-3, -6, slide) * (1 - back);
        const x = lerp(lerp(S.W * 0.2, -S.W * 0.22, slide), (S.W - BW * sc) / 2, back), y = lerp(S.H * 0.47, S.H * 0.5, back);
        bar.style.transformOrigin = "0 50%";
        bar.style.transform = `translate(${x}px,${y - BH / 2}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
        const rimA = seg(t, 0.4, 0.8) * (1 - seg(t, 1.6, 2.0));
        bar.style.boxShadow = `0 ${6 * m}px ${14 * m}px ${-2 * m}px rgba(40,230,170,${0.9 * rimA}), 0 ${2 * m}px 0 rgba(90,255,200,${0.8 * rimA}), 0 0 ${40 * m}px rgba(50,90,255,0.25)`;
        bar.style.opacity = String(seg(t, 0.15, 0.4) * (1 - seg(t, 3.75, 3.95)));
        const pulse = 0.5 + 0.5 * Math.sin(t * 6);
        vbtn.style.boxShadow = `0 0 ${(18 + 16 * pulse) * m}px ${(4 + 6 * pulse) * m}px rgba(70,110,255,${0.55 + 0.3 * pulse})`;
      }
      // —— 液态胶囊
      const lOn = t >= 3.8; cen.style.display = lOn ? "block" : "none";
      if (lOn) {
        const g0 = E.outBack(seg(t, 3.8, 4.2), 1.6), wide = E.outBack(seg(t, 4.1, 4.5), 1.4);
        liq.style.transform = `scale(${lerp(0.5, 1, g0) * lerp(0.75, 1, wide)},${lerp(0.5, 1, g0)})`;
        liq.style.boxShadow = `0 0 ${30 * m}px rgba(60,100,255,0.55)`;
        lg.clearRect(0, 0, lc.width, lc.height);
        const grd = lg.createLinearGradient(0, 0, 0, LH); grd.addColorStop(0, "#0a1a6a"); grd.addColorStop(1, "#2a4cff"); lg.fillStyle = grd; lg.fillRect(0, 0, LW, LH);
        for (let L = 0; L < 3; L++) {
          lg.beginPath(); lg.moveTo(0, LH);
          for (let x = 0; x <= LW; x += 4) lg.lineTo(x, LH * (0.42 + L * 0.08) + Math.sin(x / LW * 6.28 * (1 + L * 0.4) + t * (2.2 + L) + L) * LH * (0.1 - L * 0.02));
          lg.lineTo(LW, LH); lg.closePath(); lg.fillStyle = ["rgba(70,110,255,0.75)", "rgba(110,150,255,0.7)", "rgba(160,190,255,0.55)"][L]; lg.fill();
        }
        const hl = lg.createRadialGradient(LW / 2, LH * 0.15, 0, LW / 2, LH * 0.15, LW * 0.5); hl.addColorStop(0, "rgba(255,255,255,0.25)"); hl.addColorStop(1, "rgba(255,255,255,0)"); lg.fillStyle = hl; lg.fillRect(0, 0, LW, LH);
        const xs = [-LW / 2 - 130 * m, -LW / 2 - 56 * m, LW / 2 + 56 * m, LW / 2 + 130 * m];
        btns.forEach((b, i) => { const a = E.outBack(seg(t, 4.25 + Math.abs(i - 1.5) * 0.06, 4.55 + Math.abs(i - 1.5) * 0.06), 2); b.style.transform = `translate(${lerp(0, xs[i], a)}px,0) scale(${a})`; b.style.opacity = String(Math.min(1, a)); });
      }
      const wa = seg(t, 4.85, 5.15); word.style.opacity = String(wa); word.style.filter = `blur(${(1 - wa) * 8 * m}px)`;
    };
  },
});
