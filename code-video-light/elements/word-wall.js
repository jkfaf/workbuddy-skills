// word-wall 文字墙（前半段：一块产品界面往后退）
// 精髓：①中间一行是黑色、清楚、最大；上下各行是蓝→紫→粉的横向渐变色，略虚、略淡；
//      ②相邻两行反方向滑动，速度不快但一直在动；③最后整面墙一边缩小一边微微旋转，像镜头后拉。
EL.def("word-wall", {
  name: "文字墙", dur: 1.7, use: "强调一句话：满屏重复滚动，像在耳边反复回响。",
  props: {
    phrase: { def: "这都是你的权利", max: 10, note: "铺满屏幕的那句话" },
    app: { def: "律师普法", max: 6, note: "前面那块界面左上角的名字" },
    greet: { def: "你好。", max: 10, note: "界面里的问候语" },
  },
  build(S) {
    const { seg, lerp, E, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    // —— 前段：一块白色界面往右后方退
    const W0 = S.P ? S.W * 0.92 : S.W * 0.75;
    const app = UI.appWindow(S, S.root, { w: W0, h: W0 * 0.625, app: S.props.app, greet: S.props.greet });
    const win = app.el; win.style.transformOrigin = "50% 50%";
    const winX = (S.W - W0) / 2, winY = (S.H - W0 * 0.625) / 2;
    const note = S.mk("div", { position: "absolute", left: S.W * 0.025 + "px", top: S.H * 0.905 + "px", font: `400 ${15 * m}px ${EL.FONT}`, color: "#3c4043" }, S.root, "画面为示意");
    // —— 文字墙
    const wall = S.center(S.root);
    const PH = S.props.phrase, FS = (S.P ? 80 : 112) * m, ROWH = S.P ? FS * 2.2 : S.H * 0.34;
    // 用实际排版宽度做一格（避免测量误差导致相邻两句叠在一起）
    const probe = S.mk("span", { position: "absolute", visibility: "hidden", whiteSpace: "nowrap", font: `400 ${FS}px ${EL.FONT}` }, S.root, PH);
    const pw = Math.max(probe.getBoundingClientRect().width, EL.measure(PH, FS, 400).width) + FS * 1.2; probe.remove();
    const rows = [];
    for (let r = -4; r <= 4; r++) {
      const row = S.mk("div", { position: "absolute", left: "0", top: "0", whiteSpace: "nowrap", font: `400 ${FS}px ${EL.FONT}` }, wall);
      const n = Math.ceil((S.W * 2.2) / pw) + 2;
      for (let i = 0; i < n; i++) S.mk("span", { display: "inline-block", width: pw + "px", whiteSpace: "nowrap", overflow: "visible" }, row, PH);
      if (r !== 0) Object.assign(row.style, { background: `linear-gradient(90deg, #5b7fe8, #9a6be0 45%, #d9608e 90%)`, WebkitBackgroundClip: "text", color: "transparent" });
      else row.style.color = C.ink;
      rows.push({ r, row, n });
    }
    const T_CUT = 0.83;
    return (t) => {
      bg.frame(t);
      // 界面后退
      const k = E.inC(seg(t, 0, 0.8));
      win.style.display = t < T_CUT ? "block" : "none";
      win.style.transform = `translate(${winX}px,${winY}px) perspective(${1400 * m}px) translate(${-k * S.W * 0.2}px,${k * S.H * 0.06}px) rotateY(${k * 26}deg) rotateZ(${k * 3}deg) scale(${lerp(1, 0.55, k)})`;
      win.style.opacity = String(1 - seg(t, 0.72, 0.82)); note.style.display = win.style.display;
      // 文字墙
      wall.style.display = t >= T_CUT ? "block" : "none";
      if (t < T_CUT) return;
      const tt = t - T_CUT, out = E.ioC(seg(t, 1.33, 1.62));
      const sc = lerp(1.05, 0.62, out), rot = -4 * out;
      wall.style.transform = `rotate(${rot}deg) scale(${sc})`;
      rows.forEach(({ r, row, n }) => {
        const dir = r === 0 ? -1 : (r % 2 === 0 ? 1 : -1), speed = r === 0 ? 0.13 * S.W : (0.34 + 0.05 * Math.abs(r)) * S.W;
        const x = -(n * pw) / 2 - pw + ((((dir * speed * tt + r * pw * 0.37) % pw) + pw) % pw);
        row.style.transform = `translate(${x}px,${r * ROWH - FS * 0.6}px)`;
        const d = Math.abs(r);
        row.style.opacity = String(r === 0 ? 1 : Math.max(0, 0.85 - d * 0.12));
        row.style.filter = r === 0 ? "none" : `blur(${(1.2 + d * 0.6) * m}px)`;
      });
    };
  },
});
