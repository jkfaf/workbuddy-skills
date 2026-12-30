// word-arcs 字块 + 关联弧线
// 精髓：①一句话被切成一块块发光边框的字块，排成一条微弯、向远处退去的弧线，下方是能反光的暗金色地面；
//      ②先是相邻字块之间冒出小拱（像扇贝边），再长出跨越很多字的大拱，越叠越多，形成一张由细光线织成的穹顶；
//      ③然后穹顶退去，只剩一根橙红色的炽热弧线把两个关键字块连起来，两个字块被点亮成橙色；④镜头最后压低、贴近，弧线从画面上方划过。
let word_rc = null;
EL.def("word-arcs", {
  name: "字块 + 关联弧线", dur: 12.0, orient: "landscape", use: "拆解一句法条：每个词是一块发光字块，词与词之间长出弧线，最后一根炽热弧线把两个关键词连起来。",
  props: {
    words: { def: ["用人单位", "违法", "解除", "劳动合同", "，", "应当", "按", "经济补偿", "标准", "的", "二倍", "支付", "赔偿金", "。"], len: [6, 16], max: 5, note: "把一句话切成词（标点单独一项）" },
    from: { def: "赔偿金", max: 5, note: "发出炽热弧线的词（必须在 words 里）" },
    to: { def: "二倍", max: 5, note: "被连上的词（必须在 words 里）" },
    chapter: { def: "IV —— 关 联", max: 12, note: "左上角章节小字" },
    cap1: { def: "每一个词，都在【看着】其他的词。", max: 24, note: "第一句字幕，【】里的字变橙色" },
    cap2: { def: "“赔偿金”是多少？——它看向了“【二倍】”。", max: 24, note: "第二句字幕" },
  },
  build(S) {
    const { seg, lerp, E, hash, mix } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#0c0705";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const WORDS = S.props.words; const HL = (x) => x.replace(/【(.*?)】/g, '<span style="color:#ff8f5a">$1</span>');
    const KA = Math.max(0, WORDS.indexOf(S.props.from)), KB = Math.max(0, WORDS.indexOf(S.props.to)); // 高亮：赔偿金 → 二倍
    const TS = 30; // 字号（世界单位，像素 @ 深度 1）
    const mc = document.createElement("canvas").getContext("2d"); mc.font = `500 ${TS}px ${EL.SERIF}`;
    let x = 0; const T = WORDS.map((w, i) => { const tw = w === "，" || w === "。" ? 14 : mc.measureText(w).width + 26; const o = { w, x: x + tw / 2, tw, i }; x += tw + 10; return o; });
    const total = x; T.forEach((o) => (o.x -= total * 0.5));
    // 弧线：相邻的小拱 + 跨越的大拱
    const ARCS = [];
    for (let i = 0; i < T.length - 1; i++) ARCS.push({ a: i, b: i + 1, t: 0.6 + i * 0.08, big: 0 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const u = i * 97 + j * 13 + r * 1000; if (j === i + 1 && r === 0) continue; ARCS.push({ a: hash(u, 2) < 0.5 ? i : j, b: hash(u, 2) < 0.5 ? j : i, t: 1.8 + hash(u, 3) * 3.8, big: 1, hk: 0.3 + hash(u, 5) * 0.5, hot: hash(u, 4) < 0.03 }); }
    const sub = S.mk("div", { position: "absolute", left: "0", width: "100%", top: S.H * 0.84 + "px", textAlign: "center", font: `400 ${30 * m}px ${EL.SERIF}`, color: "#f3ece4", letterSpacing: `${2 * m}px` }, S.root);
    const head = S.mk("div", { position: "absolute", left: S.W * 0.04 + "px", top: S.H * 0.06 + "px", font: `400 ${13 * m}px "DejaVu Sans Mono", monospace`, color: "rgba(230,200,170,0.7)", letterSpacing: `${3 * m}px` }, S.root, S.props.chapter);
    const zOf = (xx) => 0.00022 * (xx + total * 0.1) * (xx + total * 0.1) + xx * 0.05;
    return (t) => {
      // 相机：前段缓推；后段压低、贴近左侧
      const late = E.ioC(seg(t, 8.2, 10.5));
      const cam = { x: lerp(lerp(-10, 30, seg(t, 0, 8)), (T[KA].x + T[KB].x) / 2 - 160, late), y: lerp(-80, -40, late), z: lerp(lerp(-760, -680, seg(t, 0, 8)), zOf(T[KB].x) - 330, late), yaw: lerp(0.0, -0.3, late), pitch: lerp(0.0, -0.1, late) };
      const F = S.W * 0.62;
      const proj = (X, Y, Z) => { // 世界：x 向右，y 向下，z 向里；字块所在的弧：z 随 x 增大
        let dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z;
        const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw); [dx, dz] = [dx * cy - dz * sy, dx * sy + dz * cy];
        const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch); [dy, dz] = [dy * cp - dz * sp, dy * sp + dz * cp];
        if (dz < 20) return null; return [S.CX + (dx / dz) * F, S.CY * 1.05 + (dy / dz) * F, F / dz];
      };
      g.globalCompositeOperation = "source-over";
      const bg = g.createLinearGradient(0, 0, 0, S.H); bg.addColorStop(0, "#120a07"); bg.addColorStop(0.55, "#1b0f0a"); bg.addColorStop(0.7, "#2a1a10"); bg.addColorStop(1, "#090504"); g.fillStyle = bg; g.fillRect(0, 0, S.W, S.H);
      // 地面上的暖色光带
      const fl = proj(0, 30, zOf(0)); if (fl) { const gr = g.createRadialGradient(fl[0], fl[1] + 20 * m, 0, fl[0], fl[1] + 20 * m, S.W * 0.6); gr.addColorStop(0, "rgba(190,120,60,0.35)"); gr.addColorStop(1, "rgba(190,120,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, S.W, S.H); }
      // ---- 弧线（先画，字块盖在上面）
      g.globalCompositeOperation = "lighter";
      const fadeAll = 1 - seg(t, 6.0, 7.0) * 0.85;
      for (const A of ARCS) {
        const p = E.outC(seg(t, A.t, A.t + (A.big ? 1.1 : 0.5))); if (p <= 0) continue;
        const ta = T[A.a], tb = T[A.b], xa = ta.x, xb = tb.x, h = Math.abs(xb - xa) * (A.big ? A.hk : 0.55) + 10;
        const life = A.big ? 1 - seg(t, A.t + 1.6, A.t + 3.2) * 0.6 : 1;
        const alpha = (A.big ? 0.22 : 0.8) * life * fadeAll * (A.hot ? 1.6 : 1);
        g.strokeStyle = A.hot ? `rgba(255,120,70,${alpha})` : `rgba(255,${215 + (A.a * 7) % 30},${180 - (A.b * 5) % 40},${alpha})`;
        g.lineWidth = (A.big ? 0.8 : 2.2) * m;
        g.beginPath(); let started = false;
        for (let s = 0; s <= 1.0001; s += 0.04) {
          if (s > p) break;
          const xx = lerp(xa, xb, s), yy = -32 - Math.sin(s * Math.PI) * h, zz = zOf(xx) + Math.sin(s * Math.PI) * h * 0.25;
          const q = proj(xx, yy, zz); if (!q) continue; started ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); started = true;
        }
        g.stroke();
      }
      // ---- 炽热弧线：赔偿金 → 二倍
      const hp = E.ioC(seg(t, 7.0, 8.3));
      if (hp > 0) {
        const xa = T[KA].x, xb = T[KB].x, h = Math.abs(xb - xa) * 0.9 + 40;
        const pts = []; for (let s = 0; s <= hp + 1e-4; s += 0.02) { const xx = lerp(xa, xb, s), q = proj(xx, -32 - Math.sin(s * Math.PI) * h, zOf(xx) + Math.sin(s * Math.PI) * h * 0.2); if (q) pts.push(q); }
        [[18, 0.25], [7, 0.55], [2.5, 1]].forEach(([w, a]) => { g.strokeStyle = `rgba(255,${w > 10 ? 110 : 170},${w > 10 ? 50 : 110},${a})`; g.lineWidth = w * m; g.filter = w > 3 ? `blur(${w * 0.5 * m}px)` : "none"; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); });
        g.filter = "none";
        const hd = pts[pts.length - 1]; if (hd && hp < 1) { const gr = g.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], 30 * m); gr.addColorStop(0, "rgba(255,240,220,1)"); gr.addColorStop(1, "rgba(255,150,80,0)"); g.fillStyle = gr; g.fillRect(hd[0] - 30 * m, hd[1] - 30 * m, 60 * m, 60 * m); }
      }
      // ---- 字块（从远到近画）+ 倒影
      g.globalCompositeOperation = "source-over";
      const order = [...T].sort((a, b) => zOf(b.x) - zOf(a.x));
      // 倒影先画到一张离屏画布上，最后整体模糊一次（逐个加模糊太慢）
      const RC = word_rc || (word_rc = Object.assign(document.createElement("canvas"), { width: g.canvas.width, height: g.canvas.height })), rg = RC.getContext("2d");
      rg.setTransform(g.getTransform()); rg.save(); rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, RC.width, RC.height); rg.restore();
      for (const PASS of [1, 0]) {
      for (const o of order) {
        const appear = E.outC(seg(t, 0.05 + o.i * 0.035, 0.45 + o.i * 0.035));
        const q = proj(o.x, -14, zOf(o.x)); if (!q || appear <= 0) continue;
        const sc = q[2], w = o.tw * sc * 1.0, h = 46 * sc, x0 = q[0] - w / 2, y0 = q[1] - h / 2;
        const hot = (o.i === KA || o.i === KB) ? seg(t, o.i === KB ? 8.2 : 7.0, (o.i === KB ? 8.2 : 7.0) + 0.3) : 0;
        const punct = o.w === "，" || o.w === "。";
        for (const refl of [PASS]) {
          const g0 = g; { const g = refl ? rg : g0;
          g.save(); g.globalAlpha = appear * (refl ? 0.18 : 1);
          if (refl) { g.translate(0, (q[1] + h * 0.55) * 2); g.scale(1, -1); g.shadowBlur = 0; }
          if (!punct) {
            g.fillStyle = mix("#24160f", "#c4531f", hot); g.strokeStyle = mix("#d9a86e", "#ffcc99", hot); g.lineWidth = 1.4 * m * Math.max(0.6, sc);
            g.shadowColor = hot ? "rgba(255,120,50,0.8)" : "rgba(230,160,90,0.35)"; g.shadowBlur = (hot ? 24 : 8) * m * sc;
            g.beginPath(); g.roundRect(x0, y0, w, h, 8 * sc); g.fill(); g.shadowBlur = 0; g.stroke();
          }
          g.fillStyle = "#fbf1e4"; g.font = `500 ${TS * sc}px ${EL.SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o.w, q[0], q[1] + 1 * sc);
          g.restore(); }
        }
      }
      if (PASS === 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${2 * m}px)`; g.drawImage(RC, 0, 0); g.restore(); }
      }
      // ---- 字幕
      const s1 = t < 6.6, sa = s1 ? seg(t, 1.0, 1.4) * (1 - seg(t, 6.2, 6.6)) : seg(t, 7.4, 7.8);
      sub.innerHTML = HL(s1 ? S.props.cap1 : S.props.cap2);
      sub.style.opacity = String(sa * (1 - seg(t, 11.4, 12)));
      head.style.opacity = String(seg(t, 0.3, 0.8));
    };
  },
});
