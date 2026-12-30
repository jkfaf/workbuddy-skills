// laser-timeline 激光时间线
// 精髓：①黑色星空里星点被拉成横向短线（速度感）；②一束红色激光沿着一条灰色细线向前推进，激光头是白热的光点，镜头一直跟着光点；
//      ③顶部一个等宽字体的年份计数器，末位像里程表一样滚动；④到了里程碑：激光停下，两圈白色光环从光点炸开、一条竖线闪过，
//      上方出现「年份 + 名称 + 一行小字」，光点周围用发光的点、线或像素拼出一个造型；⑤造型消散，激光继续前进，经过的里程碑留下小标签。
EL.def("laser-timeline", {
  name: "激光时间线", dur: 16.0, orient: "landscape", use: "讲法律的来历或事情的先后：红色激光沿时间线推进，三个里程碑各有一个立体粒子造型。",
  props: {
    start: { def: 1990, note: "年份计数器的起点（数字）" },
    end: { def: 2016, note: "年份计数器的终点（数字）" },
    milestones: { def: [
      { year: 1995, name: "《劳动法》施行", sub: "劳动者权利有了基本法" },
      { year: 2008, name: "《劳动合同法》施行", sub: "书面合同、经济补偿、二倍赔偿" },
      { year: 2013, name: "《劳动合同法》修正施行", sub: "规范劳务派遣" }], len: [3, 3], note: "三个里程碑：{year 年份, name 名称≤12字, sub 说明≤16字}。造型依次是：节点网络、卷宗墙、发光的字" },
    glyph: { def: "法", max: 1, note: "第三个里程碑用发光粒子拼出的字" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720, MONO = '"DejaVu Sans Mono", monospace';
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const MS = [
      { t: 4.2, y: S.props.milestones[0].year, name: S.props.milestones[0].name, sub: S.props.milestones[0].sub, fig: "net" },
      { t: 8.4, y: S.props.milestones[1].year, name: S.props.milestones[1].name, sub: S.props.milestones[1].sub, fig: "grid" },
      { t: 12.4, y: S.props.milestones[2].year, name: S.props.milestones[2].name, sub: S.props.milestones[2].sub, fig: "scale" },
    ];
    const HOLD = 3.0, SPEED = 260 * m; // 像素/秒
    // 激光头在世界坐标里的位置（停顿处不动）
    const headX = (t) => { let x = 0, last = 0.8; for (const M of MS) { if (t <= M.t) return x + Math.max(0, t - last) * SPEED; x += (M.t - last) * SPEED; if (t <= M.t + HOLD) return x; last = M.t + HOLD; } return x + Math.max(0, t - last) * SPEED; };
    const msX = MS.map((M) => headX(M.t));
    const stars = Array.from({ length: 220 }, (_, i) => ({ x: hash(i, 1), y: hash(i, 2), z: 0.3 + hash(i, 3) * 1.2, b: hash(i, 4) }));
    // 造型的点
    // —— 三个里程碑造型：都是 3D 粒子体，绕竖轴慢转，近大远小
    const R3 = (i, k) => hash(i, k);
    // ① 神经网络：5 层节点分布在一个扁球体里，每个节点连向下一层的近邻
    const NN = []; for (let L = 0; L < 5; L++) { const cnt = [6, 9, 10, 9, 6][L]; for (let j = 0; j < cnt; j++) { const a = (j / cnt) * 6.283 + L * 0.4; NN.push({ L, x: (L - 2) * 0.42, y: Math.cos(a) * (0.95 - Math.abs(L - 2) * 0.18) + (R3(L * 20 + j, 1) - 0.5) * 0.1, z: Math.sin(a) * 0.55 }); } }
    const NE = []; NN.forEach((a, i) => NN.forEach((b, j) => { if (b.L === a.L + 1 && Math.hypot(a.y - b.y, a.z - b.z) < 0.9) NE.push([i, j]); }));
    // ② 卷宗墙：弯曲的幕布，每一小格是一份「文件」，由 4×4 个冷蓝灰微点组成（顶行略亮，像页眉）
    const IM = []; for (let r = 0; r < 26; r++) for (let q = 0; q < 44; q++) { const hue = 212 + 26 * R3(r * 50 + q, 1), sat = 14 + 22 * R3(r * 50 + q, 2), lit = 22 + 34 * R3(r * 50 + q, 4); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const u = (q * 5 + a) / 219 - 0.5, v = (r * 5 + b) / 129 - 0.5; IM.push({ x: Math.sin(u * 1.6) * 1.15, z: Math.cos(u * 1.6) * 1.15 - 1.15, y: v * 1.25, c: `hsl(${hue + (b < 1 ? 0 : 4)},${sat}%,${lit + (b < 1 ? 14 : 0) + 8 * R3(r * 99 + q * 7 + a * 3 + b, 3)}%)` }); } }
    // ③ 法字：用字形采样，每个像素格是一颗发光的金色小粒子
    const FA = []; { const oc = document.createElement("canvas"); oc.width = oc.height = 64; const o = oc.getContext("2d"); o.font = `900 58px ${EL.FONT}`; o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff"; o.fillText(S.props.glyph, 32, 34); const d = o.getImageData(0, 0, 64, 64).data;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (d[(y * 64 + x) * 4 + 3] > 110) for (let k2 = 0; k2 < 2; k2++) FA.push({ x: (x - 32) / 30 + (R3(y * 64 + x, k2 + 1) - 0.5) * 0.02, y: (y - 32) / 30, z: (R3(y * 64 + x, k2 + 5) - 0.5) * 0.12 }); }
    const sprite = (rgb, r = 32) => { const c = document.createElement("canvas"); c.width = c.height = r * 2; const x = c.getContext("2d"); const gr = x.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, `rgba(${rgb},0.9)`); gr.addColorStop(0.4, `rgba(${rgb},0.25)`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(0, 0, r * 2, r * 2); return c; };
    const SPW = sprite("200,215,255"), SPY = sprite("255,205,80");
    const ui = S.layer(S.root);
    const year = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.05 + "px", textAlign: "center", font: `500 ${30 * m}px ${MONO}`, color: "#f2f2f2" }, ui);
    const title = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.095 + "px", textAlign: "center", font: `700 ${26 * m}px ${EL.FONT}`, color: "#fff" }, ui);
    const subT = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.095 + 38 * m + "px", textAlign: "center", font: `400 ${15 * m}px ${EL.FONT}`, color: "rgba(255,255,255,0.65)" }, ui);
    const cnt = S.mk("div", { position: "absolute", right: S.W * 0.03 + "px", top: S.H * 0.05 + "px", font: `400 ${13 * m}px ${MONO}`, color: "rgba(255,255,255,0.6)" }, ui);
    const tags = MS.map((M) => S.mk("div", { position: "absolute", left: "0", top: "0", font: `500 ${13 * m}px ${EL.FONT}`, color: "#ddd", whiteSpace: "nowrap", display: "none" }, ui, `<span style="display:inline-block;width:${7 * m}px;height:${7 * m}px;border-radius:50%;background:#e2503a;margin-right:${6 * m}px"></span>${M.y} ${M.name.replace(/《|》/g, "")}`));
    return (t) => {
      const hx = headX(t), HX = S.W * 0.55, HY = S.H * 0.5, slope = -0.06;
      const sx = (wx) => HX + (wx - hx), sy = (wx) => HY + (wx - hx) * slope;
      const moving = !MS.some((M) => t > M.t && t < M.t + HOLD);
      g.fillStyle = "#000"; g.fillRect(0, 0, S.W, S.H);
      // 星点拉丝
      const v = moving && t > 0.8 ? 1 : 0.15;
      for (const s of stars) { const x = ((s.x * S.W * 3 - hx * s.z * 0.6) % (S.W * 1.2) + S.W * 1.2) % (S.W * 1.2) - S.W * 0.1, y = s.y * S.H; g.fillStyle = `rgba(200,210,230,${0.15 + 0.35 * s.b})`; g.fillRect(x, y, (2 + 22 * v * s.z) * m, 1.3 * m); }
      // 前方的灰线
      g.strokeStyle = "rgba(200,200,205,0.55)"; g.lineWidth = 1.2 * m; g.beginPath(); g.moveTo(HX, HY); g.lineTo(S.W * 1.1, sy(hx + S.W)); g.stroke();
      // 激光：开头是点 → 几段亮起 → 连成一束
      const ign = seg(t, 0.2, 0.9);
      if (t > 0.1) {
        const x0 = t < 0.9 ? HX - S.W * 0.4 * ign : -10;
        const lg = g.createLinearGradient(x0, 0, HX, 0); lg.addColorStop(0, "rgba(255,70,70,0.0)"); lg.addColorStop(0.3, "rgba(255,80,80,0.55)"); lg.addColorStop(1, "rgba(255,190,170,1)");
        for (const [w, b, a] of [[16, 10, 0.35], [6, 3, 0.7], [2, 0, 1]]) {
          g.strokeStyle = lg; g.globalAlpha = a; g.lineWidth = w * m; g.filter = b ? `blur(${b * m}px)` : "none";
          if (t < 0.9) { g.setLineDash([60 * m * (0.3 + ign), 50 * m * (1 - ign)]); }
          g.beginPath(); g.moveTo(x0, HY - (HX - x0) * slope); g.lineTo(HX, HY); g.stroke(); g.setLineDash([]);
        }
        g.globalAlpha = 1; g.filter = "none";
      }
      // 激光头
      const hg = g.createRadialGradient(HX, HY, 0, HX, HY, 40 * m); hg.addColorStop(0, "rgba(255,255,255,1)"); hg.addColorStop(0.12, "rgba(255,220,210,0.95)"); hg.addColorStop(0.4, "rgba(255,90,80,0.35)"); hg.addColorStop(1, "rgba(255,60,60,0)"); g.fillStyle = hg; g.fillRect(HX - 40 * m, HY - 40 * m, 80 * m, 80 * m);
      // 里程碑
      let yr = 1990 + (2015 - 1990) * 0;
      let curTitle = "", curSub = "", ta = 0;
      MS.forEach((M, i) => {
        const k = t - M.t;
        if (k > -0.01 && k < HOLD + 0.5) {
          // 光环
          const r1 = E.outC(seg(k, 0, 0.6)), ra = 1 - seg(k, 0.3, 1.2);
          if (ra > 0) for (const rr of [1, 0.82]) { g.strokeStyle = `rgba(255,255,255,${0.75 * ra})`; g.lineWidth = 2 * m; g.beginPath(); g.arc(HX, HY, rr * r1 * 150 * m, 0, 6.3); g.stroke(); }
          if (k < 0.5) { g.fillStyle = `rgba(255,255,255,${0.8 * (1 - k / 0.5)})`; g.fillRect(HX - 1 * m, 0, 2 * m, S.H); }
          // 造型
          const fa = seg(k, 0.15, 0.6) * (1 - seg(k, HOLD - 0.3, HOLD + 0.3)), dis = seg(k, HOLD - 0.3, HOLD + 0.5);
          if (fa > 0 || dis > 0) {
            g.save(); g.globalCompositeOperation = "lighter";
            const ry = (t - M.t) * 0.35 - 0.5, cR = Math.cos(ry), sR = Math.sin(ry), SC = 200 * m, Fd = 3.2;
            const P3 = (p, ip, sp = 1) => { const ex = dis * (hash(ip, 3) - 0.5) * 2.4 * sp, ey = dis * (hash(ip, 4) - 0.5) * 1.6 * sp, ez = dis * (hash(ip, 8) - 0.5) * 2 * sp;
              const x = (p.x + ex) * cR - (p.z + ez) * sR, z = (p.x + ex) * sR + (p.z + ez) * cR, k3 = Fd / (Fd + z); return [HX + x * SC * k3, HY + (p.y + ey) * SC * k3, k3]; };
            const al = fa * (1 - dis);
            if (M.fig === "net") {
              const pp = NN.map((p, i) => P3(p, i));
              g.lineWidth = 0.7 * m;
              NE.forEach(([i, j]) => { g.strokeStyle = `rgba(210,220,255,${0.32 * al})`; g.beginPath(); g.moveTo(pp[i][0], pp[i][1]); g.lineTo(pp[j][0], pp[j][1]); g.stroke(); });
              pp.forEach((q, i) => { const r = 26 * m * q[2] * (0.85 + 0.15 * Math.sin(t * 4 + i)); g.globalAlpha = Math.min(1, al * 1.2); g.drawImage(SPW, q[0] - r, q[1] - r, r * 2, r * 2); });
              g.globalAlpha = 1;
            } else if (M.fig === "grid") {
              const vis = Math.min(1, fa * 1.4);
              for (let i = 0; i < IM.length; i++) { const p = IM[i]; if (hash(i, 9) > vis) continue; const q = P3(p, i, 0.6); g.fillStyle = p.c; g.globalAlpha = 0.75 * (1 - dis); const z = 1.6 * m * q[2]; g.fillRect(q[0], q[1], z, z); }
              g.globalAlpha = 1;
            } else {
              const pulse = 0.85 + 0.15 * Math.sin(k * 6);
              const gr = g.createRadialGradient(HX, HY, 0, HX, HY, 260 * m); gr.addColorStop(0, `rgba(255,225,110,${0.55 * al})`); gr.addColorStop(0.5, `rgba(255,200,70,${0.2 * al})`); gr.addColorStop(1, "rgba(255,190,60,0)"); g.fillStyle = gr; g.fillRect(HX - 260 * m, HY - 260 * m, 520 * m, 520 * m);
              FA.forEach((p, i) => { if (hash(i, 9) > fa * 1.3) return; const q = P3(p, i), r = 4.2 * m * q[2]; g.globalAlpha = (1 - dis) * pulse; g.drawImage(SPY, q[0] - r, q[1] - r, r * 2, r * 2); });
              g.globalAlpha = 1;
            }
            g.restore();
          }
          if (k < HOLD) { curTitle = M.name; curSub = M.sub; ta = seg(k, 0.15, 0.45) * (1 - seg(k, HOLD - 0.25, HOLD)); }
        }
        // 小标签
        const tx = sx(msX[i]); const on = t > M.t + HOLD - 0.2 && tx > -200 * m;
        tags[i].style.display = on ? "block" : "none";
        if (on) tags[i].style.transform = `translate(${tx - 4 * m}px,${sy(msX[i]) - 28 * m}px)`;
      });
      // 年份滚动
      const pts = [[0, S.props.start], ...MS.map((M) => [M.t, M.y]), [16, S.props.end]];
      let yv = S.props.start; for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][0]) yv = lerp(pts[i][1], pts[i + 1][1], Math.min(1, seg(t, pts[i][0] + (i ? HOLD : 0.8), pts[i + 1][0])));
      const base = Math.floor(yv), frac = yv - base;
      year.innerHTML = `${String(base).slice(0, 3)}<span style="display:inline-block;height:1.1em;overflow:hidden;vertical-align:top"><span style="display:block;transform:translateY(${-frac * 1.1}em)">${base % 10}<br>${(base + 1) % 10}</span></span>`;
      title.textContent = curTitle; subT.textContent = curSub; title.style.opacity = subT.style.opacity = String(ta);
      title.style.filter = subT.style.filter = `blur(${(1 - ta) * 4 * m}px)`;
      cnt.textContent = String(MS.filter((M) => t > M.t).length);
    };
  },
});
