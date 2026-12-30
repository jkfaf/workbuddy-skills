// data-corridor 数据走廊 + 换词冲镜
// 精髓：①走廊是纯透视空间，近处的板子快速掠过、带运动模糊；②上面那半句始终不动，下面的词负责运动；
//      ③每个词的运动是「先小、慢慢长大、最后 0.15 秒猛地冲向镜头」；最后一个词停住，整组字再一起推近。
EL.def("data-corridor", {
  name: "数据走廊 + 换词冲镜", dur: 3.3, use: "列举三件事：镜头在深蓝数据走廊里飞，上半句不动，下面的词一个个冲出画面。",
  props: {
    lead: { def: "让你更快", max: 6, note: "固定不动的上半句" },
    words: { def: ["看懂合同", "整理证据", "算清补偿"], len: [3, 3], max: 5, note: "依次冲过来的三个词，最后一个停住" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#01030b";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    // 走廊上的物件：side=±1 墙；kind 0 发光板 1 线框圆组 2 点阵 3 竖线
    const OBJ = Array.from({ length: 200 }, (_, i) => ({ side: hash(i, 1) < 0.5 ? -1 : 1, z: hash(i, 2) * 14, y: (hash(i, 3) - 0.5) * 1.3, h: 0.12 + hash(i, 4) * 0.35, d: 0.2 + hash(i, 5) * 0.8, kind: hash(i, 6) < 0.18 ? 0 : 1 + Math.floor(hash(i, 8) * 3), out: hash(i, 7) * 0.25 }));
    const cen = S.center(S.root);
    const TS = 104 * m * (S.P ? 0.95 : 1);
    const top = S.mk("div", { position: "absolute", left: "0", top: "0", transform: "translate(-50%,-110%)", font: `500 ${TS}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap" }, cen, S.props.lead);
    const WORDS = S.props.words;
    const words = WORDS.map((w) => S.mk("div", { position: "absolute", left: "0", top: "0", font: `500 ${TS * 1.15}px ${EL.FONT}`, whiteSpace: "nowrap", background: "linear-gradient(90deg,#6f8cff,#9fb4ff)", WebkitBackgroundClip: "text", color: "transparent", transformOrigin: "50% 0%" }, cen, w));
    const WT = [[0, 0.9], [0.9, 1.95], [1.95, 99]];
    const f = Math.min(S.W, S.H) * 0.9;
    return (t) => {
      g.fillStyle = "#01030b"; g.fillRect(0, 0, cv.width, cv.height);
      const camZ = t * 3.2, cx = S.CX, cy = S.CY;
      // 走廊边线
      g.strokeStyle = "rgba(70,120,230,0.35)"; g.lineWidth = 1.2 * m;
      for (const sx of [-1, 1]) for (const yy of [-0.62, 0.62]) { g.beginPath(); g.moveTo(cx + sx / 0.3 * f, cy + yy / 0.3 * f); g.lineTo(cx + sx / 14 * f, cy + yy / 14 * f); g.stroke(); }
      const objs = OBJ.map((o) => ({ ...o, zz: ((o.z - camZ) % 14 + 14) % 14 + 0.25 })).sort((a, b) => b.zz - a.zz);
      for (const o of objs) {
        const z0 = o.zz, z1 = o.zz + o.d, X = o.side * (1 - o.out);
        const P = (x, y, z) => [cx + (x / z) * f, cy + (y / z) * f];
        const fog = Math.max(0, Math.min(1, 1.2 - z0 / 12));
        const a = P(X, o.y - o.h, z0), b = P(X, o.y + o.h, z0), c = P(X, o.y + o.h, z1), d = P(X, o.y - o.h, z1);
        if (o.kind === 0) { // 发光的玻璃板：朝向走廊中间
          const q = [P(X, o.y - o.h, z0), P(X, o.y + o.h, z0), P(X - o.side * 0.16, o.y + o.h, z0 + 0.05), P(X - o.side * 0.16, o.y - o.h, z0 + 0.05)];
          const gr = g.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); gr.addColorStop(0, `rgba(30,90,200,${0.7 * fog})`); gr.addColorStop(1, `rgba(110,170,255,${0.45 * fog})`);
          g.fillStyle = gr; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
        } else if (o.kind === 1) { // 线框圆
          g.strokeStyle = `rgba(90,140,240,${0.6 * fog})`; g.lineWidth = Math.max(0.8, 2.2 / z0) * m;
          for (let k = 0; k < 3; k++) { const zz = z0 + k * o.d / 3, p = P(X, o.y, zz), r = (o.h * 0.6 / zz) * f; g.save(); g.translate(p[0], p[1]); g.scale(0.35, 1); g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.restore(); g.stroke(); }
        } else if (o.kind === 2) { // 点阵
          g.fillStyle = `rgba(110,160,255,${0.55 * fog})`;
          for (let u = 0; u < 4; u++) for (let v = 0; v < 6; v++) { const p = P(X, o.y - o.h + v * o.h / 3, z0 + u * o.d / 4), r = Math.max(0.6, 5 / (z0 + u * o.d / 4)) * m; g.beginPath(); g.arc(p[0], p[1], r, 0, 6.3); g.fill(); }
        } else { g.strokeStyle = `rgba(80,130,230,${0.5 * fog})`; g.lineWidth = 1 * m; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.stroke(); }
      }
      // 中间暗一点，让字干净
      const vg = g.createRadialGradient(cx, cy, 0, cx, cy, f * 0.55); vg.addColorStop(0, "rgba(1,3,11,0.85)"); vg.addColorStop(1, "rgba(1,3,11,0)"); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
      // —— 字
      const endPush = E.inC(seg(t, 2.85, 3.3));
      top.style.transform = `translate(-50%,-110%) scale(${1 + 0.6 * endPush}) translateY(${-endPush * 30 * m}px)`;
      words.forEach((w, i) => {
        const [a0, a1] = WT[i];
        if (t < a0 || t >= a1) { w.style.display = "none"; return; }
        w.style.display = "block";
        const k = seg(t, a0, a1 === 99 ? a0 + 0.9 : a1);
        const grow = i < 2 ? lerp(0.42, 1.25, E.inQ(Math.min(1, k / 0.85))) * (1 + 3.5 * E.inQu(seg(k, 0.82, 1))) : lerp(0.42, 1.05, E.outC(k)) * (1 + 0.7 * endPush);
        const blur = i < 2 ? seg(k, 0.85, 1) * 14 * m : 0;
        w.style.transform = `translate(-50%,${10 * m + (i < 2 ? seg(k, 0.82, 1) * 40 * m : 0)}px) scale(${grow})`;
        w.style.filter = blur > 0.3 ? `blur(${blur}px)` : "none";
        w.style.opacity = String(Math.min(1, seg(k, 0, 0.12) + 0.2) * (i < 2 ? 1 - seg(k, 0.93, 1) : 1));
      });
    };
  },
});
