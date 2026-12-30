// word-cloud-dive 词云纵深
// 精髓：①同样两个词重复很多次，放在不同深度，近的大而虚、远的小而虚，只有焦平面上的清楚；
//      ②相机一直在横移、慢推；中途硬切换一次构图；③一个巨大的近景词从画面一角掠过；
//      ④中心出现很小的黑色主句，周围的词退成淡淡几个；⑤镜头急推穿过主句，切到下一句（逐字模糊浮现）。
EL.def("word-cloud-dive", {
  name: "词云纵深", dur: 2.7, orient: "landscape", use: "两个关键词铺满纵深空间，镜头穿过一句主句，引出下一句。",
  props: {
    words: { def: ["证据", "固定"], len: [2, 2], max: 4, note: "在空间里重复漂浮的两个词" },
    focus: { def: "先把证据固定下来", max: 12, note: "中间出现、镜头冲进去的主句" },
    next: { def: "接下来，", max: 8, note: "冲过去之后浮现的下一句开头" },
  },
  build(S) {
    const { seg, lerp, E, hash, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    const cam = S.center(S.root);
    const P = S.props, WORDS = [P.words[0], P.words[1], P.words[0], P.words[1]];
    const COLS = ["#5b7fe8", "#8a6ae0", "#b45fb8", "#d9608e"];
    const F = S.P ? S.H * 0.9 : S.W * 0.62; // 焦距（像素）
    const mkCloud = (seed, n) => Array.from({ length: n }, (_, i) => {
      const z = 0.55 + hash(i, seed) * 2.6;
      return { text: WORDS[i % 4], x: (hash(i, seed + 1) - 0.5) * 2.6 * z, y: (hash(i, seed + 2) - 0.5) * 1.5 * z * (S.P ? 1.6 : 1), z, col: COLS[Math.floor(hash(i, seed + 3) * 4)], fs: 46 * m };
    });
    const A = mkCloud(10, 11), B = mkCloud(40, 10);
    A.push({ text: P.words[1], x: -0.42, y: 0.2, z: 0.45, col: "#5b7fe8", fs: 46 * m, big: 1 });
    B.push({ text: P.words[0], x: 0.55, y: -0.32, z: 0.42, col: "#d9608e", fs: 46 * m, big: 1 });
    const mkEl = (w) => (w.e = S.mk("div", { position: "absolute", left: "0", top: "0", whiteSpace: "nowrap", font: `500 ${w.fs}px ${EL.FONT}`, color: w.col, willChange: "transform,filter,opacity" }, cam, w.text));
    A.forEach(mkEl); B.forEach(mkEl);
    const focus = EL.line(S, cam, P.focus, 34 * m * (S.P ? 1.2 : 1), { color: C.ink }, 500);
    const next = EL.line(S, cam, P.next, 34 * m * (S.P ? 1.2 : 1), { color: C.ink }, 500);
    const T_B = 0.37, T_F = 0.87, T_Z = 1.6, T_N = 1.78;
    const proj = (w, c) => { const dz = w.z - c.z; if (dz < 0.05) return null; const k = 1 / dz; return { x: (w.x - c.x) * k * F / 2.4, y: (w.y - c.y) * k * F / 2.4, s: k * (w.big ? 2.2 : 1), dz }; };
    return (t) => {
      bg.frame(t);
      // 相机：横移 + 慢推；中途切构图
      const c = { x: lerp(0.35, -0.35, t / 1.6), y: 0, z: lerp(0, 0.25, t / 1.6) };
      const set = (w, on, extraFade = 1) => {
        if (!on) { w.e.style.display = "none"; return; }
        const p = proj(w, c); if (!p) { w.e.style.display = "none"; return; }
        const blur = Math.abs(p.dz - 1) * 5.5 * m + (w.big ? 7 * m : 0);
        const o = Math.min(0.85, 1.45 - p.dz * 0.4) * extraFade;
        Object.assign(w.e.style, { display: "block", transform: `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${p.s})`, filter: `blur(${blur.toFixed(1)}px)`, opacity: String(Math.max(0, o)) });
      };
      A.forEach((w) => set(w, t < T_B));
      // B：主句出现后，大多数词迅速淡去，只留几个
      const thin = seg(t, T_F - 0.02, T_F + 0.1);
      B.forEach((w, i) => { const keep = i % 6 === 0; let f = 1 - thin * (keep ? 0.55 : 1); if (w.big) { const k = seg(t, T_F - 0.12, T_F + 0.12); w.x = lerp(0.62, 0.95, k); f = t < T_F + 0.12 ? 1 : 0; } set(w, t >= T_B && t < T_Z + 0.05, f); });
      // 主句：急推穿过
      const zk = E.inQu(seg(t, T_Z - 0.16, T_Z + 0.08)), zs = (1 + 0.25 * E.ioS(seg(t, 1.2, 1.5))) * (1 + zk * 14);
      focus.sp.forEach((s) => {
        if (t < T_F || t > T_Z + 0.12) { s.e.style.display = "none"; return; }
        EL.put(s.e, { x: s.x * zs, y: 0, s: zs, o: 1 - seg(t, T_Z + 0.04, T_Z + 0.12), b: zk * 6 * m });
      });
      // 下一句：逐字模糊浮现
      next.sp.forEach((s, i) => {
        const a = seg(t, T_N + i * 0.08, T_N + i * 0.08 + 0.25);
        EL.put(s.e, { x: s.x, y: 0, s: 1, o: a, b: (1 - a) * 6 * m });
      });
    };
  },
});
