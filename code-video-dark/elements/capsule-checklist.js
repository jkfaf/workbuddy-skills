// capsule-checklist 发光胶囊 → 待办清单
// 精髓：①胶囊是深色填充+霓虹描边+外发光，描边颜色在走；②整个镜头一直在缓慢后拉；
//      ③清单出现时是「镜头从很近处拉远」：一开始很大很虚，0.5 秒内拉到位；每行文字的末尾带一段虚影，像正在被写出来。
EL.def("capsule-checklist", {
  name: "发光胶囊 → 待办清单", dur: 3.2, use: "「接下来要做的三件事」：霓虹胶囊显示正在整理，随后拉出三行清单。",
  props: {
    status: { def: "正在整理待办", max: 8, note: "胶囊里的字" },
    items: { def: ["整理证据", "核对工资条", "写好仲裁申请"], len: [3, 3], max: 8, note: "三行清单" },
  },
  build(S) {
    const { seg, lerp, E, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#000";
    const amb = S.layer(S.root, { background: `radial-gradient(ellipse 60% 70% at 8% 30%, rgba(120,30,140,0.10), transparent), radial-gradient(ellipse 60% 60% at 95% 85%, rgba(150,30,90,0.12), transparent), radial-gradient(ellipse 50% 50% at 60% 10%, rgba(40,40,140,0.06), transparent)` });
    const cen = S.center(S.root);
    // 胶囊
    const FS = 64 * m * (S.P ? 0.75 : 1);
    const txt = S.props.status;
    const tw = EL.measure(txt, FS, 400).width, cw = tw + FS * 3.2, ch = FS * 2.1;
    const cap = S.mk("div", { position: "absolute", left: -cw / 2 + "px", top: -ch / 2 + "px", width: cw + "px", height: ch + "px", borderRadius: ch + "px", background: "rgba(10,10,22,0.92)", display: "flex", alignItems: "center", justifyContent: "center", font: `400 ${FS}px ${EL.FONT}`, color: "#fff", boxSizing: "border-box" }, cen, txt);
    // 清单
    const items = S.props.items;
    const IS = 64 * m * (S.P ? 0.75 : 1), gap = IS * 1.6;
    const rows = items.map((s, i) => {
      const row = S.mk("div", { position: "absolute", left: "0", top: "0", whiteSpace: "nowrap" }, cen);
      const circ = S.mk("div", { position: "absolute", left: "0", top: -IS * 0.48 + "px", width: IS * 0.9 + "px", height: IS * 0.9 + "px", borderRadius: "50%", border: `${1.6 * m}px solid rgba(255,255,255,0.85)`, boxSizing: "border-box" }, row);
      const L = EL.line(S, row, s, IS, { color: "#fff" }, 400);
      return { row, circ, L, y: (i - 1) * gap, w: L.width };
    });
    const maxW = Math.max(...rows.map((r) => r.w)) + IS * 1.6;
    return (t) => {
      // ---- 胶囊
      if (t < 1.08) {
        cap.style.display = "flex";
        const k = seg(t, 0, 0.95), col = EL.ramp(["#2f47ff", "#4a3cf5", "#8a3ce0", "#c23cc8"], k);
        const z = lerp(1.0, 0.72, E.outQ(k)) * (1 - 0.06 * seg(t, 0.9, 1.05));
        const fade = seg(t, 0.92, 1.06);
        Object.assign(cap.style, { border: `${2.2 * m}px solid ${col}`, boxShadow: `0 0 ${14 * m}px ${3 * m}px ${EL.rgba(col, 0.7)}, inset 0 0 ${8 * m}px ${EL.rgba(col, 0.5)}, 0 0 ${60 * m}px ${10 * m}px ${EL.rgba(col, 0.25)}`,
          transform: `translateY(${fade * 10 * m}px) scale(${z})`, opacity: String(1 - fade), filter: fade > 0 ? `blur(${fade * 4 * m}px)` : "none" });
      } else cap.style.display = "none";
      // ---- 清单：从近处拉远
      const t2 = t - 1.08;
      const pull = lerp(2.3, 1.0, E.outQu(seg(t2, 0, 0.6))) * lerp(1, 0.9, seg(t2, 0.6, 2.1));
      cen.style.transform = t2 > 0 ? `scale(${pull})` : "none";
      rows.forEach((r, i) => {
        if (t2 < 0) { r.row.style.display = "none"; return; }
        r.row.style.display = "block";
        const a = seg(t2, i * 0.05, 0.25 + i * 0.05), b = (1 - E.outC(seg(t2, 0, 0.55))) * 10 * m;
        r.row.style.transform = `translate(${-maxW / 2}px,${r.y}px)`;
        r.circ.style.opacity = String(a); r.circ.style.filter = b > 0.3 ? `blur(${b}px)` : "none";
        // 文字从左往右显影：每个字有自己的出现时刻，末尾几个字是虚的
        r.L.sp.forEach((s, j) => {
          const tj = 0.12 + i * 0.06 + j * 0.07;
          const k = seg(t2, tj, tj + 0.28);
          EL.put(s.e, { x: IS * 1.5 + s.x + r.w / 2, y: 0, o: k, b: (1 - k) * 7 * m + b * 0.6 });
        });
      });
    };
  },
});
