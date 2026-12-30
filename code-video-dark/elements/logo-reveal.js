// logo-reveal 标志 + 字标展开：标志先静静停 1.3 秒，再向左让位，字标从它身后逐字长出来
// 精髓：①开头停足 1.3 秒，只有标志，非常克制；②标志左移和字标展开是同一个动作，用同一条缓动；
//      ③字标不是整体淡入，而是从左到右逐字清晰：最右边的字最虚、最淡。
EL.def("logo-reveal", {
  name: "标志 + 字标展开", dur: 2.45, orient: "both",
  use: "片头或片尾的署名：一个光核标志 + 你的栏目名/署名。很克制，适合放在最前或最后。",
  props: {
    brand: { def: "律师普法", max: 10, note: "字标文字（栏目名或署名）" },
  },
  build(S) {
    const { seg, lerp, E } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const cen = S.center(S.root);
    const FS = 82 * m * (S.P ? 1.2 : 1);
    const L = EL.line(S, cen, S.props.brand, FS, { color: "#fff" }, 500, EL.FONT);
    const R = FS * 0.5, gap = FS * 0.35;
    const total = R * 2 + gap + L.width;
    return (t) => {
      const k = E.ioC(seg(t, 1.28, 1.75));
      const lx = lerp(0, -total / 2 + R, k);
      g.clearRect(0, 0, cv.width, cv.height);
      Core.draw(g, S.CX + lx, S.CY, R, t, { dark: 1, a: 1, form: 1, ring: 1, tilt: -18 + 70 * k, breath: 0.5 });
      const x0 = -total / 2 + R * 2 + gap;
      L.sp.forEach((s, i) => {
        const xi = (s.x + L.width / 2) / L.width;
        const a = seg(t, 1.3 + xi * 0.25, 1.55 + xi * 0.3);
        EL.put(s.e, { x: x0 + s.x + L.width / 2 - (1 - E.outC(a)) * FS * 0.6, y: 0, o: a, b: (1 - a) * 9 * m });
      });
    };
  },
});
