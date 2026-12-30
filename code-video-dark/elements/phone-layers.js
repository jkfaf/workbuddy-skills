// phone-layers 手机界面立体拆层 → 浮动图块（竖屏）
// 精髓：①全程深蓝夜色背景，只有一团蓝光在手机后面；②「拆层」是同一个界面在 3D 里分层抬高，不是换画面；
//      ③图块是半透明深灰、带细亮边和柔和投影的圆角方块，图标+文字一起歪着，缓慢漂移。
EL.def("phone-layers", {
  name: "手机界面立体拆层 → 浮动图块", dur: 8.5, orient: "portrait", use: "竖屏专用。展示「要准备的四样东西」：手机界面拆成立体层，四个图块浮出，最后一句结论。",
  props: {
    app: { def: "律师普法", max: 6, note: "手机顶栏的名字" },
    hello: { def: "你好，<br>想先弄清楚什么？", max: 24, note: "手机屏幕中间的问候（可用 <br> 换行）" },
    hint: { def: "问问律师普法", max: 8, note: "输入框提示字" },
    tiles: { def: ["合同", "工资条", "聊天记录", "录音"], len: [4, 4], max: 4, note: "四个图块的名字（图标固定：文件、单据、对话、麦克风）" },
    rows: { def: [["上传合同", "自动标出关键条款"], ["工资条", "识别月工资金额"], ["聊天截图", "整理成证据目录"], ["录音", "转成文字稿"]], len: [4, 4], note: "面板里的四行：[标题, 说明]" },
    caption: { def: "证据，<br>一次备齐", max: 14, note: "最后图块下面的结论（可用 <br> 换行）" },
  },
  build(S) {
    const { seg, lerp, E, mix, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT;
    S.root.style.background = "#000";
    const bgl = S.layer(S.root, { background: "radial-gradient(ellipse 70% 45% at 50% 55%, rgba(30,50,170,0.75), rgba(10,18,80,0.35) 55%, rgba(0,0,0,0) 80%), #010208" });
    const persp = S.mk("div", { position: "absolute", left: "0", top: "0", width: S.W + "px", height: S.H + "px", perspective: 2200 * m + "px" }, S.root);
    const PW = S.W * 0.52, PH = PW * 2.17, u = PW / 360;
    const phone = S.mk("div", { position: "absolute", left: (S.W - PW) / 2 + "px", top: (S.H - PH) / 2 + "px", width: PW + "px", height: PH + "px", transformStyle: "preserve-3d" }, persp);
    const scr = S.mk("div", { position: "absolute", inset: "0", borderRadius: 40 * u + "px", background: "#000", overflow: "hidden" }, phone);
    const glow = S.mk("div", { position: "absolute", left: "-20%", width: "140%", bottom: "-10%", height: "45%", filter: `blur(${30 * u}px)` }, scr);
    const rim = S.mk("div", { position: "absolute", inset: "0", borderRadius: 40 * u + "px", pointerEvents: "none" }, phone);
    // 状态栏、顶栏
    S.mk("div", { position: "absolute", left: 26 * u + "px", top: 16 * u + "px", font: `500 ${12 * u}px Inter`, color: "#fff" }, scr, "9:30");
    S.mk("div", { position: "absolute", right: 24 * u + "px", top: 17 * u + "px", width: 40 * u + "px", height: 10 * u + "px", background: "linear-gradient(90deg,#fff 0 30%,transparent 30% 40%,#fff 40% 65%,transparent 65% 72%,#fff 72%)", borderRadius: 2 * u + "px" }, scr);
    S.mk("div", { position: "absolute", left: 22 * u + "px", top: 52 * u + "px", font: `400 ${13 * u}px ${F}`, color: "#e8e8ea" }, scr, `☰&nbsp;&nbsp;${S.props.app} <span style="font-size:${8 * u}px">▼</span>`);
    const hi = S.mk("div", { position: "absolute", left: "0", width: "100%", top: 290 * u + "px", textAlign: "center", font: `400 ${23 * u}px/${1.35} ${F}`, color: "#d0d2d8" }, scr, S.props.hello);
    const coreC = S.mk("canvas", { position: "absolute", left: PW / 2 - 14 * u + "px", top: 250 * u + "px", width: 28 * u + "px", height: 28 * u + "px" }, scr); coreC.width = coreC.height = Math.round(56 * u);
    // 输入框（独立一层，拆层时抬起）
    const inp = S.mk("div", { position: "absolute", left: 14 * u + "px", width: PW - 28 * u + "px", top: PH - 92 * u + "px", height: 46 * u + "px", borderRadius: 30 * u + "px", background: "#1f1f23", display: "flex", alignItems: "center", gap: 10 * u + "px", padding: `0 ${8 * u}px 0 ${16 * u}px`, boxSizing: "border-box", font: `400 ${12.5 * u}px ${F}`, color: "#cfd0d5", transformStyle: "preserve-3d" }, phone);
    inp.innerHTML = `<span style="font-size:${18 * u}px;color:#ddd">+</span><span style="flex:1">${S.props.hint}</span><span style="font-size:${13 * u}px;color:#ccc">🎙︎</span><span style="width:${30 * u}px;height:${30 * u}px;border-radius:50%;background:#3048c8;display:inline-flex;align-items:center;justify-content:center;color:#cfe;font-size:${12 * u}px">ılı</span>`;
    // 面板
    const sheet = S.mk("div", { position: "absolute", left: 8 * u + "px", width: PW - 16 * u + "px", top: PH * 0.42 + "px", height: PH * 0.47 + "px", borderRadius: 30 * u + "px", background: "#29292d", boxShadow: `0 ${-6 * u}px ${30 * u}px rgba(0,0,0,0.5)`, transformStyle: "preserve-3d" }, phone);
    const TILES = [[S.props.tiles[0], "M7 4h7l4 4v12H7z"], [S.props.tiles[1], "M5 7h14v10H5zM8 11h8M8 14h5"], [S.props.tiles[2], "M5 6h14v9H10l-4 3v-3H5z"], [S.props.tiles[3], "M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM7 11a5 5 0 0 0 10 0M12 16v4"]];
    const ico = (d, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${d}" fill="none" stroke="#e8e8ec" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    const tiles = TILES.map(([t, d], i) => { const e = S.mk("div", { position: "absolute", left: 14 * u + i * 80 * u + "px", top: 14 * u + "px", width: 72 * u + "px", height: 72 * u + "px", borderRadius: 22 * u + "px", background: "#1c1c20", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 * u + "px", font: `400 ${10.5 * u}px ${F}`, color: "#ececf0", boxShadow: `0 0 0 ${u}px rgba(255,255,255,0.06) inset` }, sheet, ico(d, 20 * u) + `<span>${t}</span>`);
      const line = S.mk("div", { position: "absolute", left: 50 + "%", top: "100%", width: Math.max(1, u) + "px", height: "0", background: "rgba(255,255,255,0.5)", transformOrigin: "0 0", transform: "rotateX(-90deg)" }, e); return { e, line }; });
    const ROWS = S.props.rows;
    ROWS.forEach(([a, b], i) => S.mk("div", { position: "absolute", left: 26 * u + "px", top: 112 * u + i * 52 * u + "px", font: `400 ${12 * u}px/${1.45} ${F}`, color: "#ececf0" }, sheet, `<span style="display:inline-block;width:${22 * u}px;color:#aaa">▢</span>${a}<br><span style="margin-left:${22 * u}px;color:#b8b8be;font-size:${10.5 * u}px">${b}</span>`));
    // —— 特写图块
    const big = S.center(S.root, { perspective: 1400 * m + "px" });
    const BT = [[-0.26, -0.33, 1.0, S.props.tiles[0], 0], [0.33, -0.27, 0.62, S.props.tiles[1], 1], [-0.28, -0.03, 0.72, S.props.tiles[2], 2], [0.22, 0.0, 0.92, S.props.tiles[3], 3]];
    const bigs = BT.map(([x, y, s, t, i]) => { const sz = 330 * m * s; const e = S.mk("div", { position: "absolute", left: "0", top: "0", width: sz + "px", height: sz + "px", borderRadius: sz * 0.3 + "px",
      background: "linear-gradient(145deg, rgba(48,48,56,0.92), rgba(18,18,24,0.94))", boxShadow: `0 0 0 ${1.5 * m}px rgba(255,255,255,0.18) inset, 0 ${20 * m}px ${50 * m}px rgba(0,0,10,0.6)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 * m * s + "px", font: `400 ${56 * m * s}px ${F}`, color: "#fff" }, big, ico(TILES[i][1], 80 * m * s) + `<span>${t}</span>`); return { e, x, y, sz, i }; });
    const cap = S.mk("div", { position: "absolute", left: "0", top: S.H * 0.2 + "px", transform: "translateX(-50%)", textAlign: "center", font: `400 ${64 * m}px/${1.2} ${F}`, color: "#fff", whiteSpace: "nowrap" }, big, S.props.caption);
    const T_CUT = 5.6;
    return (t) => {
      const ph = t < T_CUT; persp.style.display = ph ? "block" : "none"; big.style.display = ph ? "none" : "block";
      if (ph) {
        // 缩小成整机
        const shrink = E.outQu(seg(t, 0.0, 0.7));
        const sc0 = lerp(1.95, 1.0, shrink);
        // 底部光：品红 → 蓝紫
        const gk = seg(t, 0.3, 1.6);
        glow.style.background = `radial-gradient(ellipse at 50% 70%, ${mix("#d43aa8", "#5a4ae0", gk)}, ${mix("#6a1a7a", "#1a2490", gk)} 45%, rgba(0,0,0,0) 75%)`;
        rim.style.boxShadow = `0 0 ${18 * u}px ${4 * u}px rgba(60,220,120,${0.85 * (1 - seg(t, 0.3, 1.4))}) , inset 0 0 0 ${2 * u}px rgba(80,240,140,${0.9 * (1 - seg(t, 0.3, 1.4))})`;
        const cg = coreC.getContext("2d"); cg.clearRect(0, 0, coreC.width, coreC.height); Core.draw(cg, coreC.width / 2, coreC.height / 2, coreC.width * 0.28, t, { dark: 1, a: seg(t, 0.5, 0.9), form: 1, ring: 1, tilt: -18 });
        hi.style.opacity = String(seg(t, 0.55, 0.95));
        // 面板弹出
        const up = E.outBack(seg(t, 1.75, 2.1), 1.1);
        sheet.style.display = t > 1.75 ? "block" : "none";
        // 倾斜与拆层
        const t1 = E.ioC(seg(t, 1.85, 2.6)), t2 = E.ioC(seg(t, 2.95, 3.9));
        const rx = lerp(0, 12, t1) + 38 * t2, ry = lerp(0, -16, t1) * (1 - t2), rz = lerp(0, -6, t1) + 38 * t2;
        const sc = sc0 * lerp(1, 1.55, t1) * lerp(1, 0.8, t2);
        const ty = lerp(0, -PH * 0.12, t1) * (1 - t2) + t2 * PH * 0.1, tx = lerp(0, PW * 0.08, t1) * (1 - t2) - t2 * PW * 0.12;
        phone.style.transform = `translate(${tx}px,${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
        const lift = E.outC(seg(t, 3.3, 4.2));
        sheet.style.transform = `translateY(${(1 - up) * PH * 0.5}px) translateZ(${lift * 60 * u}px)`;
        inp.style.transform = `translateZ(${lift * 90 * u}px)`;
        tiles.forEach((tl, i) => { const l2 = E.outC(seg(t, 3.5 + i * 0.08, 4.3 + i * 0.08)); tl.e.style.transform = `translateZ(${l2 * 110 * u}px) translateY(${-l2 * 0 * u}px)`; tl.line.style.height = l2 * 110 * u + "px"; tl.line.style.opacity = String(l2 * (1 - seg(t, 5.2, 5.5))); });
        bgl.style.opacity = String(lerp(0.6, 1, seg(t, 0.3, 1.5)));
      } else {
        const tt = t - T_CUT;
        bigs.forEach((b) => {
          const out = E.inC(seg(t, 8.05 + b.i * 0.04, 8.45));
          const dr = tt * 18 * m;
          const x = b.x * S.W - b.sz / 2 - dr - out * S.W * 0.9, y = b.y * S.H - b.sz / 2 - dr * 0.3;
          b.e.style.transform = `translate(${x}px,${y}px) rotateZ(${-14 + tt * 1.5}deg) rotateX(${8}deg) scale(${lerp(1.08, 1, E.outC(seg(tt, 0, 0.5)))})`;
        });
        const ca = seg(tt, 0.3, 0.75); cap.style.opacity = String(ca); cap.style.filter = `blur(${(1 - ca) * 6 * m}px)`;
      }
    };
  },
});
