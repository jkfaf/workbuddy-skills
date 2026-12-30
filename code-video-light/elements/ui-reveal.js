// ui-reveal 光流聚成字标 → 倾斜界面放平
// 精髓：①字标和界面标题是同一个东西，转场靠「位置不动、周围长出界面」完成，不靠淡入淡出；
//      ②界面全程在一个倾斜的 3D 平面上，越拉越远、越来越正；③卡片出现时有厚度和投影，像从纸面上抬起来。
EL.def("ui-reveal", {
  name: "光流聚成字标 → 倾斜界面放平", dur: 5.4, orient: "landscape", use: "品牌亮相：彩色光流聚成名字，名字变成产品界面的标题，界面放平。",
  props: {
    brand: { def: "律师普法", max: 4, note: "光流聚成的名字（也是界面标题）" },
    greet: { def: "你好。", max: 10, note: "界面里的渐变问候语" },
    sub: { def: "今天想弄清楚什么？", max: 12, note: "问候语下面的灰色问句" },
    cards: { def: ["公司突然让我明天别来，合法吗？", "帮我算算能拿多少经济补偿", "仲裁前要准备哪些证据？", "帮我写一份解除通知回复"], len: [4, 4], max: 16, note: "四张建议卡上的问题" },
  },
  build(S) {
    const { seg, lerp, E, mix, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    const W0 = S.P ? S.W * 0.92 : S.W * 0.75, H0 = W0 * 0.625;
    // 景深：两层同样的 3D 界面，下层整屏模糊，上层用屏幕空间的遮罩只露出焦点附近
    const mkP = () => { const P = S.mk("div", { position: "absolute", left: "0", top: "0", width: S.W + "px", height: S.H + "px", perspective: 950 * m + "px" }, S.root);
      const L = S.mk("div", { position: "absolute", left: (S.W - W0) / 2 + "px", top: (S.H - H0) / 2 + "px", width: W0 + "px", height: H0 + "px", transformStyle: "preserve-3d" }, P); return [P, L]; };
    const [perspB, planeB] = mkP(), [persp, plane] = mkP();
    perspB.style.filter = `blur(${4 * m}px)`;
    // 景深：一份模糊的界面在下，一份清楚的界面在上（用渐变遮罩只露出焦点附近）
    const ICO = ["doc", "calc", "bulb", "pen"], UO = { w: W0, h: H0, app: S.props.brand, greet: S.props.greet, sub: S.props.sub, cards: S.props.cards.map((c, i) => [c, ICO[i]]) };
    const appB = UI.appWindow(S, planeB, UO), app = UI.appWindow(S, plane, UO);
    [appB, app].forEach((a) => { a.el.style.overflow = "visible"; a.el.style.position = "absolute"; a.cards.forEach((c) => (c.style.background = "#f9f9fc")); });
    const k = app.k;
    // 界面标题的位置（相对窗口）：字标最后要落在这里
    const TX = 62 * k, TY = 11 * k + 10 * k;
    const titleEl = app.el.children[1]; // 顶栏标题
    // 字标（大）
    const WM = 120 * m * (S.P ? 0.8 : 1);
    const wm = EL.line(S, S.root, S.props.brand, WM, {}, 500, EL.GEO);
    const wmW = wm.width;
    // 光流
    const cv = S.canvas(S.root); let g = cv.getContext("2d");
    const pc = document.createElement("canvas"); pc.width = cv.width; pc.height = cv.height; const pg = pc.getContext("2d");
    // 采样字形上的点，作为光流粒子的终点
    const oc = document.createElement("canvas"); oc.width = Math.ceil(wmW + 20); oc.height = Math.ceil(WM * 1.4); const og = oc.getContext("2d");
    og.font = `500 ${WM}px ${EL.GEO}`; og.textAlign = "center"; og.textBaseline = "middle"; og.fillStyle = "#fff"; og.fillText(S.props.brand, oc.width / 2, oc.height / 2);
    const dat = og.getImageData(0, 0, oc.width, oc.height).data, P = [];
    const step = Math.max(3, Math.round(4 * m));
    for (let y = 0; y < oc.height; y += step) for (let x = 0; x < oc.width; x += step) if (dat[(y * oc.width + x) * 4 + 3] > 128) {
      const i = P.length, tx = S.CX + x - oc.width / 2, ty = S.CY + y - oc.height / 2, xi = x / oc.width;
      P.push({ tx, ty, xi, arr: 0.2 + xi * 0.45 + hash(i, 1) * 0.15, dx: S.W * (hash(i, 2) - 0.45) * 1.7, dy: (hash(i, 3) - 0.5) * S.H * 1.3, ph: hash(i, 4) * 6, c: hash(i, 5), sz: (3 + hash(i, 6) * 8) * m });
    }
    const cardsY = app.cards.map((c) => c);
    return (t) => {
      bg.frame(t);
      // ===== 1. 光流（0–0.75）
      g.clearRect(0, 0, cv.width, cv.height);
      if (t < 1.0) {
        const G0 = g; g = pg; g.clearRect(0, 0, S.W, S.H);
        for (const p of P) {
          const T0 = p.arr - 1.1, kk = seg(t, T0, p.arr); if (kk <= 0 || t > p.arr + 0.12) continue;
          const e = 1 - Math.pow(1 - kk, 3), wv = Math.sin(kk * 4 + p.ph) * (1 - e) * 60 * m;
          const x = p.tx + p.dx * (1 - e), y = p.ty + p.dy * (1 - e) + wv;
          const e2 = 1 - Math.pow(1 - seg(t - 1 / 60, T0, p.arr), 3), vx = (p.dx * (e2 - e)) * 3;
          const a = 0.75 * Math.min(1, kk * 3) * (1 - seg(t, p.arr, p.arr + 0.12));
          g.fillStyle = p.c < 0.45 ? `rgba(226,84,140,${a})` : p.c < 0.8 ? `rgba(150,105,230,${a})` : `rgba(80,125,240,${a})`;
          const len = Math.max(p.sz, Math.abs(vx) * 0.6);
          g.beginPath(); g.ellipse(x + len / 2, y, len, p.sz * 0.6, 0, 0, 6.3); g.fill();
        }
        g = G0; g.filter = `blur(${1.6 * m}px)`; g.drawImage(pc, 0, 0); g.filter = "none";
      }
      // ===== 2. 字标（0.3–2.35）：从左到右显出，颜色流动
      const wmOn = t < 2.36;
      const flow = (t * 0.35) % 1;
      wm.sp.forEach((s, i) => {
        if (!wmOn) { s.e.style.display = "none"; return; }
        const xi = (s.x + wmW / 2) / wmW, a = seg(t, 0.32 + xi * 0.45, 0.62 + xi * 0.45);
        const col = EL.ramp(["#d9467f", "#b05ac8", "#7f6ee8", "#4f7fe6", "#d9467f"], (xi * 0.45 + 0.15 + t * 0.12) % 1);
        const gray = seg(t, 2.1, 2.3);
        EL.put(s.e, { x: S.CX + s.x, y: S.CY, s: lerp(1, 1.04, seg(t, 0.6, 2.3)), o: a, b: (1 - a) * 8 * m, color: mix(col, "#3c4043", gray) });
      });
      // ===== 3. 界面（2.3–5.4）
      const uiOn = t >= 2.3; persp.style.display = perspB.style.display = uiOn ? "block" : "none";
      if (uiOn) {
        const u = seg(t, 2.3, 5.3);
        const zz = Math.pow(u, 2.3), pull = E.ioS(Math.pow(u, 1.6));
        const sc = lerp(2.7, 1, zz);
        const rx = lerp(26, 0, pull), ry = lerp(-34, 0, pull), rz = lerp(-12, 0, pull);
        const ox = lerp(W0 / 2 - TX - 40 * k, 0, zz), oy = lerp(H0 / 2 - TY - 20 * k, 0, zz);
        planeB.style.transformOrigin = plane.style.transformOrigin = `${W0 / 2 - ox}px ${H0 / 2 - oy}px`;
        planeB.style.transform = plane.style.transform = `translate(${ox + (1 - zz) * -S.W * 0.1}px,${oy + (1 - zz) * -S.H * 0.16}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
        // 焦点：先在标题，随问候语和第一张卡向右下移动；放平后全部清楚
        const fx = lerp(10, 45, seg(t, 2.7, 4.2)), sharpW = lerp(28, 120, Math.pow(u, 2));
        const msk = `radial-gradient(ellipse ${sharpW}% ${sharpW * 1.4}% at ${fx}% ${lerp(8, 45, seg(t, 2.7, 4.2))}%, #000 45%, transparent 100%)`;
        persp.style.webkitMaskImage = persp.style.maskImage = `radial-gradient(ellipse ${sharpW * 1.1}% ${sharpW * 1.3}% at ${lerp(30, 40, seg(t, 2.7, 4.2))}% ${lerp(30, 55, seg(t, 2.7, 4.2))}%, #000 45%, transparent 100%)`;
        const g1 = seg(t, 2.75, 3.1), g2 = seg(t, 3.05, 3.45);
        [app, appB].forEach((A) => {
          A.greet.style.opacity = String(g1); A.sub.style.opacity = String(g2);
          A.cards.forEach((c, i) => {
            const a = seg(t, 3.1 + i * 0.16, 3.45 + i * 0.16), lift = Math.sin(Math.min(1, seg(t, 3.1 + i * 0.16, 4.5 + i * 0.12)) * Math.PI * 0.5) * (1 - seg(t, 4.7, 5.3));
            c.style.opacity = String(a);
            c.style.transform = `translateZ(${lift * 34 * k}px) translateY(${(1 - E.outC(a)) * 30 * k}px)`;
            c.style.boxShadow = `${-6 * lift * k}px ${(4 + 16 * lift) * k}px ${(10 + 26 * lift) * k}px rgba(130,110,230,${0.18 + 0.3 * lift}), 0 0 0 ${k}px rgba(255,255,255,0.9) inset`;
          });
          A.input.style.opacity = String(seg(t, 4.1, 4.5));
        });
        // 背景雾在界面拉远时露出来
      }
    };
  },
});
