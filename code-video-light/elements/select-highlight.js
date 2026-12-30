// select-highlight 选中高亮
// 精髓：字很小（字号约画面宽 4%），选区是直角色块、斜向渐变（粉→紫→蓝）且颜色在流动；
//      选区里的字是白色；取消选中是从左往右一个字一个字退；最后整行突然放大一下进入下一镜。
EL.def("select-highlight", {
  name: "选中高亮", dur: 2.2, use: "删掉一个旧说法，打出新说法，并把关键部分选中强调。",
  props: {
    old: { def: "你可以", max: 6, note: "先出现、随后被删掉的字" },
    lead: { def: "看清", max: 4, note: "新句前半，打出时是紫色" },
    key: { def: "辞退理由", max: 6, note: "在渐变选区里打出的关键词" },
  },
  build(S) {
    const { seg, lerp, E, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    const cam = S.center(S.root);
    const FS = 50 * m * (S.P ? 1.15 : 1);
    // 文本：前缀「你可以」先删掉；然后打「看清」（渐变色），再在选区里打「辞退理由」
    const P = S.props, A = P.lead, B = P.key, nA0 = [...A].length, nB0 = [...B].length, n00 = [...P.old].length;
    const full = A + B;
    const L = EL.line(S, cam, full, FS, { color: C.ink }, 500);
    const P0 = EL.line(S, cam, P.old, FS, { color: C.ink }, 500);
    const tA = [...A].map((_, i) => 0.67 + i * (0.4 / Math.max(1, nA0))), tB = [...B].map((_, i) => 1.27 + i * 0.04);
    let acc = 0; L.sp.forEach((s, i) => { s.left = acc; acc += s.w; s.t0 = i < nA0 ? tA[i] : tB[i - nA0]; s.inB = i >= nA0; s.bi = i - nA0; });
    let acc0 = 0; P0.sp.forEach((s, i) => { s.left = acc0; acc0 += s.w; s.t1 = 0.30 + (n00 - 1 - i) * (0.17 / Math.max(1, n00 - 1)); });
    const gap = FS * 0.18;
    // 选区色块（直角，斜向渐变，渐变位置在流动）
    const sel = S.mk("div", { position: "absolute", left: "0", top: "0", height: FS * 1.22 + "px" }, cam);
    cam.insertBefore(sel, cam.firstChild);
    const caret = S.mk("div", { position: "absolute", left: "0", top: "0", width: 2.2 * m + "px", height: FS * 1.15 + "px", background: C.ink }, cam);
    const widthOf = (list, n) => list.slice(0, n).reduce((a, s) => a + s.w, 0);
    return (t) => {
      bg.frame(t);
      // 当前可见的字
      const nA = L.sp.filter((s) => t >= s.t0).length;
      const n0 = t < 0.3 ? n00 : P0.sp.filter((s) => t < s.t1).length;
      // 行宽 & 居中（每次变化 0.12 秒缓到位）
      const wNow = (t < 0.6 ? widthOf(P0.sp, n0) : widthOf(L.sp, nA)) + (t >= 1.27 && t < 2.01 ? gap : 0);
      const ev = []; let prev = widthOf(P0.sp, n00);
      const stamps = [...P0.sp.map((x) => x.t1).sort((a, b) => a - b), ...tA, ...tB, 2.01];
      // 用离散时间点算一个平滑的行宽
      let w = prev; for (const st of stamps) { const tt = st + 0.001; const nA2 = L.sp.filter((s) => tt >= s.t0).length, n02 = tt < 0.3 ? n00 : P0.sp.filter((s) => tt < s.t1).length;
        const w2 = (tt < 0.6 ? widthOf(P0.sp, n02) : widthOf(L.sp, nA2)) + (tt >= 1.27 && tt < 2.01 ? gap : 0); w += (w2 - prev) * E.outC(seg(t, st, st + 0.12)); prev = w2; }
      const x0 = -w / 2;
      // 结尾推镜
      const punch = 1 + 0.38 * E.outX(seg(t, 1.97, 2.08));
      const sc = punch;
      // 前缀
      P0.sp.forEach((s, i) => { const vis = t < s.t1 && t < 0.6; EL.put(s.e, { x: (x0 + s.left + s.w / 2) * sc, y: 0, s: sc, o: vis ? 1 : 0 }); });
      // 正文
      const desel = (i) => 1.85 + i * 0.04; // 第 i 个选中字取消选中的时刻
      const flow = seg(t, 1.27, 1.95);
      L.sp.forEach((s, i) => {
        if (t < s.t0) { s.e.style.display = "none"; return; }
        let color = C.ink;
        if (!s.inB) { // 「看清」打出来时是紫色渐变，选区出现时变黑
          const k = seg(t, 1.2, 1.3); color = mix(EL.ramp(["#8a63d2", "#b05a9a"], (i + t * 0.6) % 1), C.ink, k);
        } else color = t < desel(s.bi) ? "#ffffff" : C.ink;
        const x = (x0 + s.left + s.w / 2 + (s.inB && t < 2.01 ? gap : 0)) * sc;
        EL.put(s.e, { x, y: 0, s: sc, o: 1, color });
      });
      // 选区
      if (t >= 1.27 && t < 2.01) {
        const nB = L.sp.filter((s) => s.inB && t >= s.t0).length;
        const outN = L.sp.filter((s) => s.inB && t >= desel(s.bi)).length;
        const bx0 = x0 + widthOf(L.sp, nA0) + gap + widthOf(L.sp.slice(nA0), outN);
        const bw = widthOf(L.sp.slice(nA0), nB) - widthOf(L.sp.slice(nA0), outN);
        const f2 = E.ioS(flow), p1 = mix("#d8436b", "#5470e6", f2), p2 = mix("#c84b7c", "#6a6ee4", f2), p3 = mix("#9a58c8", "#8a64d8", f2);
        Object.assign(sel.style, { display: bw > 1 ? "block" : "none", width: bw * sc + FS * 0.08 + "px", height: FS * 1.22 * sc + "px", transform: `translate(${bx0 * sc - FS * 0.04}px,${-FS * 0.6 * sc}px)`,
          background: `linear-gradient(${110 + 40 * flow}deg, ${p1} ${-20 + 30 * flow}%, ${p2} ${45 + 10 * flow}%, ${p3} 120%)` });
      } else sel.style.display = "none";
      // 光标：删字和打字时显示，选区里隐藏，结束时出现在末尾；空闲时闪烁
      let cx = null; const idleBlink = (a) => (Math.floor((t - a) / 0.26) % 2 ? 0 : 1);
      if (t >= 0.27 && t < 1.27) cx = t < 0.6 ? x0 + widthOf(P0.sp, n0) : x0 + widthOf(L.sp, nA);
      if (t >= 2.0) cx = x0 + widthOf(L.sp, nA);
      if (cx != null) { const o = t < 0.3 ? 1 : t > 0.47 && t < 0.67 ? idleBlink(0.47) : 1;
        Object.assign(caret.style, { display: "block", opacity: String(o), transform: `translate(${(cx + 3 * m) * sc}px,${-FS * 0.58 * sc}px) scale(${sc})`, transformOrigin: "0 0" }); }
      else caret.style.display = "none";
    };
  },
});
