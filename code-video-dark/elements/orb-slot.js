// orb-slot 光球 + 词槽替换
// 精髓：①光球是几圈很虚的品红、紫、蓝光带在转，像一个发光的环面；②字标逐字模糊浮现，后半句很小；
//      ③推近后，前半句半截出画（字标只剩一半），制造「镜头离得很近」的感觉；
//      ④换词：旧词向上快速离开（竖向拉伸+模糊），新词从下方带模糊升上来、略过头再落定；每个词停 0.25 秒左右。
EL.def("orb-slot", {
  name: "光球 + 词槽替换", dur: 3.75, orient: "landscape", use: "开场：黑底彩色光球里出现名字，再接「帮你理清 ___」，空位里的词一个个往上翻。",
  props: {
    brand: { def: "律师普法", max: 4, note: "光球中间的名字" },
    phrase: { def: "帮你理清", max: 5, note: "名字后面的半句" },
    slots: { def: ["一切", "合同", "工资", "加班", "社保", "赔偿"], len: [3, 6], max: 4, note: "依次翻上来的词，第一个停得最久" },
  },
  build(S) {
    const { seg, lerp, E, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#000";
    // —— 光球（画在离屏画布上再整体模糊叠加）
    const cv = S.canvas(S.root, 0.5), g = cv.getContext("2d");
    const R = 250 * m;
    const drawOrb = (t, cx, cy, sc) => {
      g.save(); g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.clearRect(0, 0, S.W, S.H);
      g.globalCompositeOperation = "lighter";
      const bands = [
        { c: [235, 40, 150], w: 70, a: 0.95, rx: 1, ry: 0.98, rot: 0.3, sp: 0.5, arc: [Math.PI * 0.55, Math.PI * 1.75] },
        { c: [120, 60, 245], w: 60, a: 0.85, rx: 0.95, ry: 1, rot: 1.6, sp: -0.35, arc: [Math.PI * 1.2, Math.PI * 2.4] },
        { c: [40, 90, 245], w: 55, a: 0.8, rx: 1.02, ry: 0.95, rot: 2.6, sp: 0.42, arc: [Math.PI * -0.3, Math.PI * 0.6] },
        { c: [255, 80, 200], w: 26, a: 0.9, rx: 0.55, ry: 0.85, rot: 0.9, sp: 0.8, arc: [Math.PI * 0.1, Math.PI * 1.1] },
        { c: [90, 120, 255], w: 30, a: 0.6, rx: 0.7, ry: 0.4, rot: 2.1, sp: -0.6, arc: [0, Math.PI * 1.4] },
      ];
      for (const b of bands) {
        g.save(); g.translate(cx, cy); g.rotate(b.rot + t * b.sp); g.scale(b.rx * R * sc, b.ry * R * sc);
        g.beginPath(); g.arc(0, 0, 1, b.arc[0], b.arc[1]); g.restore();
        g.lineCap = "round";
        g.lineWidth = b.w * 2.2 * m * sc; g.strokeStyle = `rgba(${b.c.join(",")},${b.a * 0.6})`; g.filter = `blur(${30 * m * sc}px)`; g.stroke();
        g.lineWidth = b.w * 0.35 * m * sc; g.strokeStyle = `rgba(${b.c.map((v) => Math.min(255, v + 50)).join(",")},${b.a})`; g.filter = `blur(${6 * m * sc}px)`; g.stroke();
      }
      // 内部交叉的细光带
      for (let k = 0; k < 3; k++) {
        const a0 = t * (0.4 + k * 0.17) + k * 2.1;
        g.beginPath(); g.moveTo(cx + Math.cos(a0) * R * sc, cy + Math.sin(a0) * R * sc);
        g.bezierCurveTo(cx + Math.cos(a0 + 1.4) * R * 0.2 * sc, cy + Math.sin(a0 + 2) * R * 0.5 * sc, cx + Math.cos(a0 + 2.6) * R * 0.5 * sc, cy + Math.sin(a0 + 2.2) * R * 0.1 * sc, cx + Math.cos(a0 + 3.4) * R * sc, cy + Math.sin(a0 + 3.4) * R * sc);
        const col = k === 1 ? "90,110,255" : "230,60,170";
        g.lineWidth = 16 * m * sc; g.strokeStyle = `rgba(${col},0.35)`; g.filter = `blur(${12 * m * sc}px)`; g.stroke();
        g.lineWidth = 3 * m * sc; g.strokeStyle = `rgba(${col},0.7)`; g.filter = `blur(${2 * m * sc}px)`; g.stroke();
      }
      // 体积感：左下一团品红、右侧一团蓝绿的雾
      g.filter = `blur(${60 * m * sc}px)`;
      g.fillStyle = "rgba(200,30,140,0.45)"; g.beginPath(); g.arc(cx - R * 0.45 * sc, cy + R * 0.25 * sc, R * 0.55 * sc, 0, 7); g.fill();
      g.fillStyle = "rgba(40,110,160,0.4)"; g.beginPath(); g.arc(cx + R * 0.25 * sc, cy + R * 0.15 * sc, R * 0.5 * sc, 0, 7); g.fill();
      g.restore();
    };
    // —— 文字
    const cen = S.center(S.root);
    const BR = 46 * m, PH = 22 * m;
    const brand = EL.line(S, cen, S.props.brand, BR, { color: "#fff" }, 500);
    const phr = EL.line(S, cen, S.props.phrase, PH, { color: "#fff" }, 400);
    const slots = S.props.slots.map((w) => ({ w, L: EL.line(S, cen, w, PH * 1.18, { color: "#fff", textShadow: `0 0 ${10 * m}px rgba(255,255,255,0.45)` }, 500) }));
    const swaps = [1.78, 2.15, 2.5, 2.85, 3.2, 3.5].slice(0, S.props.slots.length - 1); // slot i 在 swaps[i-1] 时进场
    const bw = brand.sp.reduce((a, s) => a + s.w, 0), pw = phr.sp.reduce((a, s) => a + s.w, 0);
    const SW = Math.max(...S.props.slots.map((w) => EL.measure(w, PH * 1.18, 500).width));
    const TOT = bw + PH * 0.35 + pw + PH * 0.3 + SW, ZN = Math.min(3.1, (S.W * 0.84) / TOT / 1.06);
    const x0n = -(bw + PH * 0.35 + pw + PH * 0.3 + EL.measure(S.props.slots[0], PH * 1.18, 500).width) / 2, FX = x0n + TOT / 2;
    return (t) => {
      // 推近：1.38 硬切到近景，之后慢慢继续推
      const near = t >= 1.38;
      // 推近，但整句（字标 + 半句 + 最长的词）始终完整留在画面里，不切字
      const zoom = near ? ZN * lerp(1, 1.06, seg(t, 1.38, 3.75)) : lerp(1, 1.06, t / 1.38);
      const focusX = near ? FX : 0;
      drawOrb(t, S.CX - (near ? 260 * m : 0), S.CY + (near ? 60 * m : 0), near ? 2.2 : 1);
      cv.style.opacity = near ? "0.42" : "1";
      cen.style.transform = `scale(${zoom}) translate(${-focusX}px,0)`;
      // 字标：逐字模糊浮现；后半句出现时字标左移让位
      const phraseOn = seg(t, 0.72, 0.95);
      const total = bw + PH * 0.35 + pw + PH * 0.3 + EL.measure(S.props.slots[0], PH * 1.18, 500).width;
      const x0 = lerp(-bw / 2, -total / 2, E.ioC(phraseOn));
      brand.sp.forEach((s, i) => { const a = seg(t, 0.08 + i * 0.1, 0.38 + i * 0.1); EL.put(s.e, { x: x0 + s.x + bw / 2, y: 0, o: a, b: (1 - a) * 8 * m }); });
      const px = x0 + bw + PH * 0.35;
      phr.sp.forEach((s, i) => { const a = seg(t, 0.78 + i * 0.07, 1.0 + i * 0.07); EL.put(s.e, { x: px + s.x + pw / 2, y: BR * 0.06, o: a, b: (1 - a) * 4 * m }); });
      // 词槽
      const sx = px + pw + PH * 0.3;
      slots.forEach((sl, i) => {
        const tin = i === 0 ? 1.05 : swaps[i - 1], tout = swaps[i] ?? 99;
        const wW = sl.L.sp.reduce((a, s) => a + s.w, 0);
        // 进场：从下方升起（略过头再落定）；出场：向上快速离开
        const kin = seg(t, tin, tin + 0.16), kout = seg(t, tout - 0.04, tout + 0.1);
        let y = 0, o = 1, b = 0, sy = 1;
        if (t < tin) { o = 0; }
        else if (i === 0) { const a = seg(t, 1.05, 1.3); o = a; b = (1 - a) * 4 * m; }
        else { const e = E.outBack(kin, 2.2); y = (1 - e) * PH * 1.6; o = Math.min(1, kin * 2.5); b = (1 - kin) * 4 * m; sy = 1 + (1 - kin) * 0.5; }
        if (t > tout - 0.04) { y -= E.inQ(kout) * PH * 1.5; o *= 1 - kout; b += kout * 5 * m; sy += kout * 0.6; }
        sl.L.sp.forEach((s) => {
          if (o <= 0.01) { s.e.style.display = "none"; return; }
          EL.put(s.e, { x: sx + s.x + wW / 2, y: BR * 0.04 + y, o, b });
          s.e.style.transform += ` scaleY(${sy})`;
        });
      });
    };
  },
});
