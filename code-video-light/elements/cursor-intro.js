// cursor-intro 光标节拍开场
// 精髓：①一根很粗的竖光标踩着鼓点换色，每次换色先「爆一下光」（亮芯+大光晕+变高），0.1 秒内收回；
//      ②第一个词出现时「砸」进来（放大 1.77 倍，0.3 秒内落回）；③关键词用蓝色并带一点辉光，随后沉成深蓝；
//      ④后面的字一个一个打出来，整行平滑地保持居中；⑤结尾整行快速缩小消失，接下一镜。
EL.def("cursor-intro", {
  name: "光标节拍开场", dur: 4.0, orient: "landscape", use: "全片开头：一句抓人的话。",
  props: {
    lead: { def: "被辞退，", max: 6, note: "第一个词，砸进画面" },
    mid: { def: "先", max: 3, note: "紧跟的小词，可空" },
    key: { def: "分清", max: 4, note: "关键词，蓝色" },
    tail: { def: "是哪一种", max: 7, note: "逐字打出的后半句" },
  },
  build(S) {
    const { clamp, seg, lerp, E, mix, decay, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgPaper(S);
    const cam = S.center(S.root);
    // —— 1. 光标
    const hits = [
      { t: 0.20, c: C.blue }, { t: 0.67, c: C.pink }, { t: 0.90, c: C.amber }, { t: 1.03, c: C.teal },
      { t: 1.27, c: C.blue }, { t: 1.40, c: C.pink }, { t: 1.63, c: C.amber, fat: 1 }, { t: 1.83, c: C.teal }, { t: 1.95, c: C.pink, small: 1 },
    ];
    const cw = 28 * m, ch0 = 335 * m;
    const halo = S.mk("div", { position: "absolute", left: "0", top: "0", borderRadius: "50%" }, cam);
    const caret = S.mk("div", { position: "absolute", left: "0", top: "0", borderRadius: cw + "px" }, cam);
    // —— 2. 文字
    const FS = (S.P ? Math.min(112 * m, S.W * 0.08) : 112 * m);
    const P = S.props;
    const toks = [{ s: P.lead, t: 2.03, punch: 1 }, ...(P.mid ? [{ s: P.mid, t: 2.50 }] : []), { s: P.key, t: 2.63, key: 1 },
      ...[...P.tail].map((c, i) => ({ s: c, t: 3.0 + i * 0.08, type: 1 }))];
    const full = toks.map((k) => k.s).join("");
    const L = EL.line(S, cam, full, FS, { color: C.ink }, 400);
    // 每个字属于哪个 token、何时出现
    let i = 0; toks.forEach((k) => { for (const _ of [...k.s]) { L.sp[i].tok = k; L.sp[i].t0 = k.t; i++; } });
    // 每个字的左端位置（相对行首）
    let acc = 0; L.sp.forEach((s) => { s.left = acc; acc += s.w; });
    const widthAt = (n) => L.sp.slice(0, n).reduce((a, s) => a + s.w, 0);
    // 行首位置：词出现时立刻重新居中，逐字打的时候平滑居中
    const startX = (t) => {
      let x = 0, n = 0, prevW = 0;
      for (const k of toks) { if (t < k.t) break; n += [...k.s].length; const w = widthAt(n), d = -(w - prevW) / 2; x += k.type ? d * E.outC(seg(t, k.t, k.t + 0.32)) : d; prevW = w; }
      return x;
    };
    const caretTyping = S.mk("div", { position: "absolute", left: "0", top: "0", width: 5 * m + "px", height: FS * 1.45 + "px", background: C.navy, borderRadius: 3 * m + "px", display: "none" }, cam);

    return (t) => {
      t += 0.03; // 和原片对齐：节拍落在帧上
      bg.frame(t);
      // ---------- 光标阶段
      if (t < 2.03) {
        let h = null, prev = null; for (const x of hits) { if (t >= x.t) { prev = h; h = x; } }
        if (!h) { caret.style.display = halo.style.display = "none"; }
        else {
          caret.style.display = halo.style.display = "block";
          const d = t - h.t, k = decay(d, 0.035), kk = decay(d, 0.06);
          // 换色前 0.05 秒先往下一个颜色滑一点（带一点竖向模糊）
          const nx = hits.find((x) => x.t > t); const pre = nx ? seg(t, nx.t - 0.06, nx.t) : 0;
          const col = mix(mix(h.c, "#ffffff", 0.3 * k), nx ? nx.c : h.c, pre * 0.35);
          const grow = 1 + 0.14 * seg(t, 0.2, 1.7);                       // 越来越高一点
          const shrink = h.small ? lerp(1, 0.42, E.ioC(seg(t, 1.95, 2.03))) : 1; // 收成字的高度
          const sy = (1 + 0.48 * kk) * grow * shrink, sx = 1 + (h.fat ? 2.2 : 0.7) * kk;
          const w = cw * sx, hh = ch0 * sy;
          Object.assign(caret.style, { width: w + "px", height: hh + "px", background: col, transform: `translate(${-w / 2}px,${-hh / 2}px)`, filter: "none",
            boxShadow: `0 0 ${(6 + 30 * k) * m}px ${(2 + 10 * k) * m}px ${EL.rgba(h.c, 0.35 + 0.5 * k)}` });
          const hw = (90 + 170 * kk) * m * (h.fat ? 1.4 : 1), hh2 = hh * (1.05 + 0.5 * kk);
          Object.assign(halo.style, { width: hw + "px", height: hh2 + "px", transform: `translate(${-hw / 2}px,${-hh2 / 2}px)`, background: `radial-gradient(closest-side, ${EL.rgba(h.c, 0.9)}, ${EL.rgba(h.c, 0)})`, opacity: String(0.12 + 0.88 * kk), filter: `blur(${12 * m}px)` });
        }
      } else { caret.style.display = halo.style.display = "none"; }

      // ---------- 文字阶段
      const sx0 = startX(t);
      // 第一个词「砸」进来
      const dp = t - 2.03, punch = dp < 0 ? 1 : 1 + 0.77 * (0.6 * Math.exp(-dp / 0.06) + 0.4 * Math.exp(-dp / 0.15));
      // 结尾整行缩小
      const out = E.inC(seg(t, 3.66, 3.9)), sc = punch * lerp(1, 0.22, out);
      const blurOut = out * 6 * m;
      let lastRight = null;
      L.sp.forEach((s) => {
        if (t < s.t0 || t > 3.9) { s.e.style.display = "none"; return; }
        const x = (sx0 + s.left + s.w / 2) * sc;
        let color = C.ink, shadow = "none";
        if (s.tok.key) { const a = seg(t, s.t0, s.t0 + 0.38); color = mix("#78a6fa", C.navy, E.outQ(a)); shadow = `0 0 ${(14 * (1 - a)) * m}px ${EL.rgba("#5b8cff", 0.7 * (1 - a))}`; }
        EL.put(s.e, { x, y: 0, s: sc, o: 1 - seg(t, 3.84, 3.9), color, b: blurOut, keepShadow: 1 });
        s.e.style.textShadow = shadow;
        lastRight = (sx0 + s.left + s.w) * sc;
      });
      // 打字光标（关键词出现后）
      if (t >= 2.63 && t < 3.86 && lastRight != null) {
        caretTyping.style.display = "block";
        const blink = t > 3.3 ? (Math.floor((t - 3.3) / 0.27) % 2 ? 0.0 : 1) : 1;
        caretTyping.style.opacity = String(blink * (1 - out));
        caretTyping.style.transform = `translate(${lastRight + 6 * m * sc}px,${-FS * 0.72 * sc}px) scale(${sc})`;
        caretTyping.style.transformOrigin = "0 0";
      } else caretTyping.style.display = "none";
    };
  },
});
