// page-curl-glow 翻页进黑场 + 辉光词
// 精髓：①翻页：右边先翘起、整张纸绕左下角微转，右缘上快下慢（斜的），越翻越快，最后剩一条卷边从左边溜走；
//      ②黑底上的词带很强的同色辉光，颜色从粉→紫→蓝→白，辉光同时退掉；③突然缩小成正文字号，后半句逐词出现；
//      ④关键词碎成细小的紫色粒子，往左上方飘散。
EL.def("page-curl-glow", {
  name: "翻页进黑场 + 辉光词", dur: 2.4, use: "从浅色画面翻页进入深色，一个词发光登场，再接半句话，关键词碎成粒子。适合「转折」。",
  props: {
    page: { def: "下一步", max: 8, note: "翻走的那页纸上的字" },
    glow: { def: "此刻", max: 4, note: "黑底上发光的词" },
    key: { def: "你", max: 3, note: "随后出现、最后碎成粒子的关键词" },
    tail: { def: "需要知道", max: 6, note: "关键词后面的半句" },
  },
  build(S) {
    const { seg, lerp, E, mix, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#0b0b0e";
    const dark = S.layer(S.root, { background: "radial-gradient(ellipse at 50% 55%, #15141c, #08080b 70%)" });
    // 黑底内容
    const cen = S.center(S.root);
    const BIG = 120 * m * (S.P ? 0.9 : 1), SM = 40 * m * (S.P ? 1.15 : 1);
    const word = S.mk("div", { position: "absolute", left: "0", top: "0", whiteSpace: "nowrap", font: `400 ${BIG}px ${EL.FONT}` }, cen, S.props.glow);
    const ww = EL.measure(S.props.glow, BIG).width;
    const TL = [...S.props.tail], hT = Math.ceil(TL.length / 2);
    const tail = [{ s: S.props.glow + "，", t: 0.0 }, { s: S.props.key, t: 0.22, key: 1 }, { s: TL.slice(0, hT).join(""), t: 0.4 }, { s: TL.slice(hT).join(""), t: 0.58 }].filter((x) => x.s);
    const full = tail.map((x) => x.s).join("");
    const L = EL.line(S, cen, full, SM, { color: "#f2f2f4" }, 400);
    let i = 0, acc = 0; tail.forEach((k) => { for (const _ of [...k.s]) { L.sp[i].tk = k; L.sp[i].left = acc; acc += L.sp[i].w; i++; } });
    // 粒子（关键词碎掉）
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    let parts = null;
    const keyIdx = L.sp.findIndex((s) => s.tk.key);
    // —— 白纸（带内容），用 clip-path 做卷起
    const page = S.layer(S.root, { background: "#f4f3f9", transformOrigin: `0px ${S.H}px` });
    const pbg = EL.bgMist({ ...S, root: page, layer: (p, css) => S.layer(page, css) });
    const pt = S.mk("div", { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", font: `400 ${34 * m}px ${EL.FONT}`, color: C.ink, whiteSpace: "nowrap" }, page, S.props.page);
    const curl = S.layer(S.root, { transformOrigin: `0px ${S.H}px`, background: "linear-gradient(90deg, #a9a8b2 0%, #e9e8ee 18%, #ffffff 30%, #f2f2f5 55%, #b4b3bc 100%)", filter: `drop-shadow(${8 * m}px 0 ${12 * m}px rgba(0,0,0,0.6))` });
    const T_END = 0.57;
    return (t) => {
      pbg.frame(t);
      // ---------- 翻页
      const p = E.inQu(seg(t, 0.08, 0.57));
      if (t < T_END) {
        page.style.display = "block";
        const xt = S.W * (1 - 1.25 * p) + 6 * m, xb = S.W * (1 - 1.02 * p) + 2 * m * (1 - p);
        const bow = 26 * m * p; // 下边缘被带起的弧
        page.style.clipPath = `polygon(0 0, ${xt}px 0, ${xb}px ${S.H - bow}px, ${xb * 0.5}px ${S.H - bow * 0.35}px, 0 ${S.H}px)`;
        page.style.transform = `rotate(${-5 * p}deg)`;
        // 卷边：贴着翻起的边缘，一条带明暗的窄带（后半段才明显）
        const cw = S.W * 0.075 * E.ioS(seg(p, 0.4, 0.85)) * (1 - E.inQ(seg(p, 0.9, 1)));
        if (cw > 1) Object.assign(curl.style, { display: "block", clipPath: `polygon(${xt}px 0, ${xt + cw}px 0, ${xb + cw * 0.8}px ${S.H - bow}px, ${xb}px ${S.H - bow}px)`, transform: `rotate(${-5 * p}deg)` });
        else curl.style.display = "none";
      } else { page.style.display = "none"; curl.style.display = "none"; }
      // ---------- 辉光词
      const tw = t - 0.45; // 黑底开始
      if (tw > 0 && t < 1.2) {
        word.style.display = "block";
        const k = seg(tw, 0, 0.62);
        const col = EL.ramp(["#e2508a", "#c057c9", "#8b6ef0", "#7f8ff5", "#f4f4f6"], k);
        const glow = 1 - E.inQ(seg(tw, 0.2, 0.62));
        const shrink = E.ioC(seg(t, 1.12, 1.2)), sc = lerp(1, SM / BIG, shrink);
        Object.assign(word.style, { color: col, textShadow: `0 0 ${18 * m}px ${EL.rgba(col.length === 7 ? col : "#e2508a", 0.95 * glow)}, 0 0 ${42 * m}px ${EL.rgba(col, 0.6 * glow)}`,
          transform: `translate(${-ww / 2}px,${-BIG * 0.62}px) scale(${sc})`, transformOrigin: `${ww / 2}px ${BIG * 0.6}px`, opacity: String(seg(tw, 0, 0.06)) });
      } else word.style.display = "none";
      // ---------- 后半句
      const t2 = t - 1.2;
      const nVis = L.sp.filter((s) => t2 >= s.tk.t).length;
      const wNow = L.sp.slice(0, nVis).reduce((a, s) => a + s.w, 0);
      // 新词出现时整行立刻重新居中
      const x0 = -wNow / 2;
      L.sp.forEach((s, j) => {
        if (t2 < s.tk.t) { s.e.style.display = "none"; return; }
        let color = "#f2f2f4", o = 1 - 0.6 * seg(t2, 0.95, 1.2);
        if (s.tk.key) { color = mix("#e2508a", "#7d8ff5", seg(t2, s.tk.t, s.tk.t + 0.5)); o = 1 - seg(t2, 0.8, 0.95); }
        EL.put(s.e, { x: x0 + s.left + s.w / 2, y: 0, o, color });
      });
      // ---------- 粒子
      g.clearRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = "lighter";
      if (t2 > 0.8 && keyIdx >= 0) {
        if (!parts) { // 用关键词的字形采样出粒子（只做一次）
          const sp = L.sp[keyIdx], oc = document.createElement("canvas"); oc.width = Math.ceil(sp.w) + 4; oc.height = Math.ceil(SM * 1.4); const og = oc.getContext("2d");
          og.font = `400 ${SM}px ${EL.FONT}`; og.fillStyle = "#fff"; og.textBaseline = "middle"; og.fillText(sp.ch, 2, oc.height / 2);
          const d = og.getImageData(0, 0, oc.width, oc.height).data; parts = [];
          for (let y = 0; y < oc.height; y += 1) for (let x = 0; x < oc.width; x += 1) if (d[(y * oc.width + x) * 4 + 3] > 120) parts.push({ x: x - oc.width / 2, y: y - oc.height / 2, r: hash(parts.length, 1), q: hash(parts.length, 2) });
          parts.cx = sp.left + sp.w / 2;
        }
        const k = t2 - 0.8, wNowAll = L.sp.reduce((a, s) => a + s.w, 0);
        const bx = S.CX - wNowAll / 2 + parts.cx, by = S.CY;
        if (!parts.dot) { const dc = document.createElement("canvas"); dc.width = dc.height = 64; const dg = dc.getContext("2d"); const gr = dg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(200,150,255,1)"); gr.addColorStop(0.4, "rgba(160,110,240,0.5)"); gr.addColorStop(1, "rgba(120,80,220,0)"); dg.fillStyle = gr; dg.fillRect(0, 0, 64, 64); parts.dot = dc; }
        parts.forEach((p, n) => {
          const d = Math.max(0, k - p.r * 0.18);
          // 粒子往左上方飘，同时朝镜头飞来（越来越大、越来越虚）
          const zf = 1 + d * (4 + 10 * p.q) + d * d * 30 * p.q;
          const dx = (-d * (500 + 900 * p.r) - d * d * (1500 + 2500 * p.q)) * m, dy = (-d * (200 + 500 * p.q) - d * d * (900 + 1500 * p.r)) * m + Math.sin(d * 7 + n) * 10 * m * d;
          const a = Math.max(0, 1 - d * 1.6) * (0.35 + 0.65 * p.q);
          const sz = (2 + 3 * p.q) * m * zf;
          g.globalAlpha = a; g.drawImage(parts.dot, bx + p.x * zf * 0.6 + dx - sz / 2, by + p.y * zf * 0.6 + dy - sz / 2, sz, sz);
        });
        g.globalAlpha = 1;
      }
    };
  },
});
