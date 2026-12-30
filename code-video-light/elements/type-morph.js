// type-morph 打字 + 波浪变句
// 精髓：①打字时新出现的字很虚、略大，最新的两三个字是青色，0.2 秒后沉成黑色；②变句不是整体淡化，
//      而是一道从左到右的波：经过哪里，哪里的旧字往上抬起变虚消失，新字从上方落下变清楚；③最后整行快速缩小。
EL.def("type-morph", {
  name: "打字 + 波浪变句", dur: 2.0, use: "柔光底上打出一个问题，一道波扫过，把它换成另一句。",
  props: {
    from: { def: "你想问点什么", max: 8, note: "先打出来的句子" },
    to: { def: "今天先办哪件事", max: 8, note: "波扫过后换成的句子" },
  },
  build(S) {
    const { seg, lerp, E, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    const cen = S.center(S.root);
    const FS = 72 * m * (S.P ? 0.9 : 1);
    const A = EL.line(S, cen, S.props.from, FS, { color: C.ink }, 400);
    const B = EL.line(S, cen, S.props.to, FS, { color: C.ink }, 400);
    const TEAL = "#22aee0";
    const wA = A.width, wB = B.width;
    A.sp.forEach((s, i) => (s.t0 = -0.02 + i * 0.05 + (i > 2 ? 0.04 : 0)));
    const W0 = 0.87, W1 = 1.55; // 波从左到右扫过的时间
    return (t) => {
      bg.frame(t);
      // 整行：打字阶段略微缩小；结尾快速缩小
      const z = lerp(1.12, 1, E.outC(seg(t, 0.25, 0.6))) * lerp(1, 0.48, E.inC(seg(t, 1.72, 1.94)));
      const wave = seg(t, W0, W1) * 1.35 - 0.15; // 波前位置（0..1 是行宽）
      const xc = lerp(-wA / 2, -wB / 2, E.ioS(seg(t, W0 + 0.1, W1 + 0.1)));
      cen.style.transform = `scale(${z})`;
      cen.style.display = t > 1.97 ? "none" : "block";
      A.sp.forEach((s, i) => {
        if (t < s.t0) { s.e.style.display = "none"; return; }
        const a = seg(t, s.t0, s.t0 + 0.12), age = t - s.t0;
        const col = mix(TEAL, C.ink, seg(age, 0.12, 0.32));
        const xi = (s.x + wA / 2) / wA, k = Math.max(0, Math.min(1, (wave - xi) * 3.2));
        const lift = -Math.sin(Math.min(1, k) * Math.PI * 0.5) * FS * 0.55;
        EL.put(s.e, { x: xc + s.x + wA / 2, y: lift, s: lerp(1.25, 1, a), o: a * (1 - E.inQ(k)), b: (1 - a) * 7 * m + k * 5 * m, color: col });
      });
      B.sp.forEach((s, i) => {
        const xi = (s.x + wB / 2) / wB, k = Math.max(0, Math.min(1, (wave - xi) * 3.2 - 0.35));
        if (k <= 0) { s.e.style.display = "none"; return; }
        const e = E.outC(k);
        EL.put(s.e, { x: xc + s.x + wB / 2, y: -(1 - e) * FS * 0.5, o: e, b: (1 - e) * 6 * m, color: mix("#7c8aa6", C.ink, e) });
      });
    };
  },
});
