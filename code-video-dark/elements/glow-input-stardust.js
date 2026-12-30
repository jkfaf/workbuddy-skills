// glow-input-stardust 发光输入框 → 星尘漩涡
// 精髓：①输入框是很深的灰（不是纯黑），只有边框和外缘一圈柔光，左蓝右紫；②后拉很长、很顺（指数减速），打字和后拉同时进行；
//      ③飞走时先倾斜再加速；④漩涡第一帧是旋转拖影（速度感），0.3 秒内减速成清晰的星点云，星点有大有小、偶尔有大光斑；
//      ⑤玻璃球是半透明的淡紫色，边缘发亮，能隐约看到后面的星点。
EL.def("glow-input-stardust", {
  name: "发光输入框 → 星尘漩涡", dur: 4.05, use: "「把问题交给它」：深色输入框里打字，飞走，切到星尘漩涡和发送球。",
  props: {
    hint: { def: "问问律师普法", max: 8, note: "输入框里的灰色提示" },
    text: { def: "总结一下我和公司的聊天记录", max: 16, note: "打进去的问题" },
  },
  build(S) {
    const { seg, lerp, E, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#000";
    // —— 输入框
    const PW = 1800 * m, PH = 320 * m;
    const pill = S.mk("div", { position: "absolute", left: "0", top: "0", width: PW + "px", height: PH + "px", borderRadius: PH + "px", padding: 1.6 * m + "px", boxSizing: "border-box", background: "linear-gradient(100deg,rgba(80,120,255,0.75),rgba(110,100,230,0.45) 45%,rgba(170,90,200,0.55) 80%,rgba(200,100,190,0.7))", transformOrigin: "0 50%" }, S.root);
    const inner = S.mk("div", { width: "100%", height: "100%", borderRadius: PH + "px", background: "#1f1f23", display: "flex", alignItems: "center", paddingLeft: PH * 0.42 + "px", boxSizing: "border-box", font: `300 ${PH * 0.27}px ${EL.FONT}`, color: "#bdbdc4", whiteSpace: "nowrap", overflow: "hidden" }, pill);
    const send = S.mk("div", { position: "absolute", right: PH * 0.3 + "px", top: "50%", width: PH * 0.22 + "px", height: PH * 0.22 + "px", marginTop: -PH * 0.11 + "px", opacity: "0" }, pill);
    Object.assign(send.style, { width: PH * 0.36 + "px", height: PH * 0.36 + "px", marginTop: -PH * 0.18 + "px", right: PH * 0.16 + "px", borderRadius: "50%", background: "#34343a" });
    send.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M7 7l11 5-11 5 2-5z" fill="none" stroke="#f2f2f4" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    const TXT = S.props.text;
    // —— 星尘
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const N = 7000, P = [];
    for (let i = 0; i < N; i++) {
      const arm = i % 3, r = Math.pow(hash(i, 1), 0.6) * 1.0, a = arm * 2.1 + r * 3.2 + (hash(i, 2) - 0.5) * 1.3;
      P.push({ r, a, z: (hash(i, 3) - 0.5) * 0.5, s: hash(i, 4) < 0.02 ? 3.2 : 0.8 + hash(i, 5) * 2.2, c: hash(i, 6) < 0.15 ? 1 : hash(i, 7) < 0.4 ? 2 : 0 });
    }
    const orb = S.mk("div", { position: "absolute", left: "50%", top: "50%", width: 380 * m + "px", height: 380 * m + "px", marginLeft: -190 * m + "px", marginTop: -190 * m + "px", borderRadius: "50%",
      background: "radial-gradient(circle at 45% 40%, rgba(190,198,240,0.78), rgba(140,150,215,0.72) 60%, rgba(175,182,238,0.85) 100%)", overflow: "hidden", boxShadow: `0 0 ${30 * m}px rgba(140,160,255,0.5), inset 0 0 ${18 * m}px rgba(255,255,255,0.6)` }, S.root);
    orb.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M37 38 L66 50 L37 62 L42 50 Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path id="sp" d="M0 -7 L1.6 -1.6 L7 0 L1.6 1.6 L0 7 L-1.6 1.6 L-7 0 L-1.6 -1.6Z" fill="#fff"/></svg>`;
    const sparks = [0, 1, 2].map(() => S.mk("div", { position: "absolute", left: "0", top: "0", width: 18 * m + "px", height: 18 * m + "px", marginLeft: -9 * m + "px", marginTop: -9 * m + "px", background: "#fff", clipPath: "polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)" }, orb));
    const T_CUT = 2.88;
    return (t) => {
      // ===== 输入框
      const on = t < T_CUT; pill.style.display = on ? "block" : "none";
      if (on) {
        const sc = lerp(1.0, 0.27, E.ioC(seg(t, 0.8, 1.5))) * lerp(1, 0.8, seg(t, 1.5, 2.4)); // 后拉
        const fly = E.inC(seg(t, 2.4, 2.88));
        const x = lerp(S.W * 0.03, S.W * 0.5 - PW * sc / 2, E.ioC(seg(t, 0.8, 1.5))) + fly * S.W * 0.15, y = S.H * 0.5 - PH / 2 - fly * S.H * 0.12;
        pill.style.transform = `translate(${x}px,${y}px) scale(${sc * (1 - 0.15 * fly)}) rotate(${fly * 22 + seg(t, 2.25, 2.45) * 3}deg)`;
        const gw = PH * 0.065 / Math.max(0.35, sc);
        pill.style.boxShadow = `${-gw * 0.5}px ${gw * 0.35}px ${gw * 1.6}px ${-gw * 0.1}px rgba(50,100,255,0.75), ${gw * 0.6}px ${-gw * 0.2}px ${gw * 1.6}px ${-gw * 0.1}px rgba(190,80,210,0.6), 0 ${gw * 0.5}px ${gw * 2.2}px rgba(120,90,240,0.35)`;
        pill.style.filter = fly > 0.05 ? `blur(${fly * 2 * m}px)` : "none";
        const n = Math.max(0, Math.floor((t - 0.5) / 0.075));
        if (t < 0.5) { inner.textContent = S.props.hint; inner.style.color = "#9a9aa3"; }
        else { inner.innerHTML = TXT.slice(0, n) + `<span style="display:inline-block;width:${PH * 0.012}px;height:${PH * 0.32}px;background:#fff;margin-left:${PH * 0.02}px;vertical-align:middle;opacity:${n >= TXT.length && Math.floor(t / 0.3) % 2 ? 0 : 1}"></span>`; inner.style.color = "#f0f0f3"; }
        send.style.opacity = String(seg(t, 1.2, 1.4));
      }
      // ===== 星尘漩涡
      g.clearRect(0, 0, cv.width, cv.height);
      orb.style.display = t >= T_CUT ? "block" : "none";
      if (t >= T_CUT) {
        const tt = t - T_CUT, spin = 0.25 + 3.2 * Math.exp(-tt / 0.12), ang = tt * 0.25 + 1.1 * (1 - Math.exp(-tt / 0.12));
        g.fillStyle = "#01030c"; g.fillRect(0, 0, cv.width, cv.height);
        g.globalCompositeOperation = "lighter";
        const R = Math.max(S.W, S.H) * 0.62, cx = S.CX, cy = S.CY, tilt = 0.55;
        const streak = Math.exp(-tt / 0.09);
        for (const p of P) {
          const a = p.a + ang, x = Math.cos(a) * p.r * R, yy = Math.sin(a) * p.r * R;
          const y = yy * tilt + p.z * R * 0.6 - p.r * R * 0.12;
          const px = cx + x, py = cy + y;
          if (px < -20 || px > S.W + 20 || py < -20 || py > S.H + 20) continue;
          const col = p.c === 1 ? "235,240,255" : p.c === 2 ? "120,170,255" : "60,110,240";
          const sz = p.s * m * (1.2 + 0.4 * Math.sin(t * 3 + p.a * 9));
          if (streak > 0.04) { // 旋转拖影：沿切线方向画短线
            const len = streak * p.r * R * 0.25;
            g.strokeStyle = `rgba(${col},${0.55})`; g.lineWidth = sz; g.beginPath(); g.moveTo(px, py);
            g.lineTo(px + Math.sin(a) * len, py - Math.cos(a) * len * tilt); g.stroke();
          } else { g.fillStyle = `rgba(${col},${0.55 + 0.45 * (1 - p.r)})`; g.beginPath(); g.arc(px, py, sz * 0.7, 0, 6.3); g.fill(); }
          if (p.s > 3) { const gr = g.createRadialGradient(px, py, 0, px, py, 14 * m); gr.addColorStop(0, `rgba(${col},0.7)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(px - 14 * m, py - 14 * m, 28 * m, 28 * m); }
        }
        g.globalCompositeOperation = "source-over";
        // 中心光晕
        const hg = g.createRadialGradient(S.CX, S.CY, 0, S.CX, S.CY, 260 * m); hg.addColorStop(0, "rgba(90,120,255,0.45)"); hg.addColorStop(1, "rgba(90,120,255,0)"); g.fillStyle = hg; g.fillRect(0, 0, S.W, S.H);
        const pz = 1 + 0.04 * Math.sin(tt * 5) + 0.12 * Math.exp(-tt / 0.15);
        orb.style.transform = `scale(${pz})`;
        sparks.forEach((sp, i) => { const a = tt * (1.2 + i * 0.4) + i * 2.1, r = 100 * m + i * 12 * m; sp.style.transform = `translate(${190 * m + Math.cos(a) * r}px,${190 * m + Math.sin(a) * r * 0.8}px) scale(${0.5 + 0.5 * Math.abs(Math.sin(tt * 4 + i))})`; });
      }
    };
  },
});
