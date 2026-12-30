// rainbow-input 渐变光边输入框
// 精髓：①特写时输入框是白色胶囊、透视倾斜（右远左近），只露出一部分，彩色光晕贴着下边和左边，颜色沿边缘流动；
//      ②光晕是很虚的、带一点溢色，不是硬描边；③每个镜头都在缓慢推近；④打字的新词带蓝色渐变和模糊浮现。
EL.def("rainbow-input", {
  name: "渐变光边输入框", dur: 4.1, orient: "landscape", use: "介绍「问一问就知道」：搜索框放大，渐变光边，打出一句话，再打出一个问题。",
  props: {
    brand: { def: "律师普法", max: 5, note: "搜索框上方的名字" },
    hint: { def: "搜一搜", max: 6, note: "小搜索框里的灰字" },
    ask: { def: "问问律师普法", max: 6, note: "特写输入框里的字" },
    pre: { def: "被辞退", max: 5, note: "第三镜大字的前半（黑色）" },
    key: { def: "，先别慌", max: 6, note: "第三镜逐字打出的后半（蓝色）" },
    query: { def: "帮我算算赔偿多少", max: 10, note: "最后输入框里打出的问题" },
  },
  build(S) {
    const { seg, lerp, E, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bgW = S.layer(S.root, { background: "#ffffff" });
    const bgG = EL.bgPaper(S);
    const RAIN = "conic-gradient(from VAR, #e0567f, #f0a3c4, #b05ac8, #7f6ee8, #3f7bea, #7fa8f5, #9a6be0, #e0567f)";
    // —— 镜头 1：小搜索框
    const c1 = S.center(S.root);
    const logo = S.mk("div", { position: "absolute", left: "0", top: -62 * m + "px", transform: "translateX(-50%)", font: `500 ${46 * m}px ${EL.GEO}`, whiteSpace: "nowrap", background: "linear-gradient(90deg,#3f7bea,#9a6be0,#e0567f)", WebkitBackgroundClip: "text", color: "transparent" }, c1, S.props.brand);
    const sb = S.mk("div", { position: "absolute", left: -200 * m + "px", top: -10 * m + "px", width: 400 * m + "px", height: 56 * m + "px", borderRadius: 40 * m + "px", background: "#f1f2f4", boxShadow: `0 ${2 * m}px ${6 * m}px rgba(0,0,0,0.08)`, font: `400 ${17 * m}px ${EL.FONT}`, color: "#70757a", display: "flex", alignItems: "center", paddingLeft: 24 * m + "px", boxSizing: "border-box" }, c1, S.props.hint);
    // —— 镜头 2 / 4：倾斜的大输入框
    const mkPill = (w, h, fs, txt) => {
      const wrap = S.mk("div", { position: "absolute", left: "0", top: "0", width: w + "px", height: h + "px", transformStyle: "preserve-3d" }, S.root);
      const glow = S.mk("div", { position: "absolute", left: -h * 0.12 + "px", top: h * 0.08 + "px", width: w + h * 0.1 + "px", height: h * 1.02 + "px", borderRadius: h + "px", filter: `blur(${h * 0.12}px)` }, wrap);
      const rim = S.mk("div", { position: "absolute", left: -h * 0.03 + "px", top: h * 0.02 + "px", width: w + h * 0.04 + "px", height: h * 1.0 + "px", borderRadius: h + "px", filter: `blur(${h * 0.025}px)` }, wrap);
      const body = S.mk("div", { position: "absolute", left: "0", top: "0", width: w + "px", height: h + "px", borderRadius: h + "px", background: "linear-gradient(180deg,#ffffff,#f7f7f9)", display: "flex", alignItems: "center", gap: h * 0.36 + "px", paddingLeft: h * 0.46 + "px", boxSizing: "border-box", font: `400 ${fs}px ${EL.FONT}`, color: "#3c4043", whiteSpace: "nowrap" }, wrap);
      const plus = S.mk("div", { position: "relative", width: h * 0.42 + "px", height: h * 0.42 + "px", flex: "none" }, body);
      const bar1 = S.mk("div", { position: "absolute", left: "44%", top: "0", width: "12%", height: "100%", borderRadius: "4px" }, plus);
      const bar2 = S.mk("div", { position: "absolute", top: "44%", left: "0", height: "12%", width: "100%", borderRadius: "4px" }, plus);
      const tx = S.mk("span", {}, body, txt);
      return { wrap, glow, rim, plus, bar1, bar2, tx, w, h };
    };
    const big = mkPill(2100 * m, 430 * m, 150 * m, S.props.ask);
    const p4 = mkPill(1500 * m, 250 * m, 92 * m, "");
    // —— 镜头 3：打字
    const c3 = S.center(S.root);
    const FS3 = 100 * m;
    const pre = S.props.pre, key = S.props.key;
    const L3 = EL.line(S, c3, pre + key, FS3, { color: C.ink }, 400);
    const caret = S.mk("div", { position: "absolute", left: "0", top: "0", width: 4 * m + "px", height: FS3 * 1.2 + "px", background: C.navy }, c3);
    const T2 = 0.82, T3 = 1.85, T4 = 3.5;
    const setGlow = (p, t, a = 1) => {
      const ang = (t * 140) % 360;
      p.glow.style.background = RAIN.replace("VAR", ang + "deg"); p.rim.style.background = RAIN.replace("VAR", ang + 30 + "deg");
      p.glow.style.opacity = String(0.85 * a); p.rim.style.opacity = String(a);
    };
    const plusCol = (t) => EL.ramp(["#e0567f", "#b05ac8", "#9a6be0", "#7f6ee8", "#3f7bea", "#3f7bea"], seg(t, T2, T3 - 0.2));
    return (t) => {
      bgG.frame(t);
      const s1 = t < T2, s2 = t >= T2 && t < T3, s3 = t >= T3 && t < T4, s4 = t >= T4;
      bgW.style.display = s1 || s2 ? "block" : "none"; bgG.el.style.display = s3 || s4 ? "block" : "none";
      // 镜头 1
      c1.style.display = s1 ? "block" : "none";
      if (s1) { const k = E.outQu(seg(t, 0, 0.35)); c1.style.transform = `scale(${1.5 * lerp(0.22, 1, k) * lerp(1, 1.12, seg(t, 0.35, 0.82))})`; sb.style.boxShadow = `0 ${2 * m}px ${6 * m}px rgba(0,0,0,0.08), 0 ${8 * m}px ${20 * m}px ${EL.rgba("#9a6be0", 0.35 * seg(t, 0.55, 0.8))}`; }
      // 镜头 2：特写
      big.wrap.style.display = s2 ? "block" : "none";
      if (s2) {
        const k = seg(t, T2, T3), z = lerp(1, 1.12, k);
        big.wrap.style.transform = `translate(${-S.W * 0.22}px,${S.H * 0.02}px) perspective(${1100 * m}px) rotateY(-26deg) rotateX(12deg) rotateZ(-10deg) scale(${z * 1.05}) translateX(${-k * 60 * m}px)`;
        setGlow(big, t);
        const col = plusCol(t), rot = 45 * E.ioC(seg(t, 1.5, 1.62)) * (1 - E.ioC(seg(t, 1.68, 1.8)));
        big.bar1.style.background = big.bar2.style.background = rot > 1 ? "#3f7bea" : col;
        big.plus.style.transform = `rotate(${rot}deg) scale(${1 + 0.15 * Math.sin(t * 9)})`;
        big.plus.style.filter = `drop-shadow(0 0 ${6 * m}px ${EL.rgba(col.length === 7 ? col : "#7f6ee8", 0.6)})`;
      }
      // 镜头 3：打字
      c3.style.display = s3 ? "block" : "none";
      if (s3) {
        const tt = t - T3, z = lerp(1.0, 1.05, seg(t, T3, T4));
        c3.style.transform = `scale(${z})`;
        const n0 = [...pre].length, times = L3.sp.map((s, i) => (i < n0 ? 0 : 0.3 + (i - n0) * 0.12));
        const nv = times.filter((x) => tt >= x).length;
        const w = L3.sp.slice(0, nv).reduce((a, s) => a + s.w, 0);
        const wPrev = L3.sp.slice(0, Math.max(n0, nv - 1)).reduce((a, s) => a + s.w, 0);
        const lastT = times[nv - 1] || 0, wl = lerp(wPrev, w, E.outC(seg(tt, lastT, lastT + 0.12)));
        const x0 = -wl / 2;
        let acc = 0;
        L3.sp.forEach((s, i) => { const vis = tt >= times[i]; const a = i < n0 ? 1 : seg(tt, times[i], times[i] + 0.18);
          const col = i < n0 ? C.ink : mix("#7aa7ff", C.navy, seg(tt, times[i] + 0.1, times[i] + 0.5));
          EL.put(s.e, { x: x0 + acc + s.w / 2, y: 0, o: vis ? a : 0, b: (1 - a) * 5 * m, color: col }); acc += s.w; });
        caret.style.transform = `translate(${x0 + wl + 6 * m}px,${-FS3 * 0.6}px)`;
        caret.style.opacity = tt > 1.4 ? String(Math.floor(tt / 0.3) % 2 ? 0 : 1) : "1";
      }
      // 镜头 4：输入框斜着滑进来
      p4.wrap.style.display = s4 ? "block" : "none";
      if (s4) {
        const k = E.outC(seg(t, T4, T4 + 0.35)), tt = t - T4;
        p4.wrap.style.transform = `translate(${lerp(-S.W * 0.25, -S.W * 0.02, k)}px,${S.H * 0.3}px) perspective(${1000 * m}px) rotateY(${lerp(-10, -16, k)}deg) rotateX(10deg) rotateZ(${lerp(-12, -5, k)}deg) scale(${lerp(0.8, 1, k) * lerp(1, 1.1, seg(tt, 0.35, 0.5))})`;
        setGlow(p4, t, seg(tt, 0.15, 0.4));
        p4.bar1.style.background = p4.bar2.style.background = "#202124";
        const s = S.props.query, n = Math.min(s.length, 2 + Math.floor(tt / 0.08));
        p4.tx.innerHTML = `${s.slice(0, Math.max(0, n - 2))}<span style="background:linear-gradient(90deg,#7aa7ff,#3f7bea);-webkit-background-clip:text;color:transparent;filter:blur(${0.6 * m}px)">${s.slice(Math.max(0, n - 2), n)}</span><span style="display:inline-block;width:${3 * m}px;height:${p4.h * 0.38}px;background:${C.navy};vertical-align:middle;margin-left:${3 * m}px"></span>`;
      }
    };
  },
});
