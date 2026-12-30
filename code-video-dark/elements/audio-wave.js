// audio-wave 播放条 → 发光声波
// 精髓：①胶囊是纯白、带外发光，里面元素很小很精致（暂停键、时间、进度条、音量、更多）；②声波是一根细亮芯 + 宽柔光，振幅先大后小；
//      ③镜头横移是主运动，播放条只是起点，最后观众的视线被波带走。
EL.def("audio-wave", {
  name: "播放条 → 发光声波", dur: 2.75, orient: "landscape", use: "提到录音、通话、口头约定时用：白色播放条拉出一条发光声波。",
  props: {
    time: { def: "8:34", max: 6, note: "播放条上的总时长" },
  },
  build(S) {
    const { seg, lerp, E, mix } = EL;
    const m = Math.min(S.W, S.H) / 720;
    S.root.style.background = "#05050a";
    S.layer(S.root, { background: "radial-gradient(ellipse 60% 80% at 15% 30%, rgba(60,60,110,0.35), rgba(0,0,0,0) 70%), radial-gradient(ellipse 50% 70% at 95% 10%, rgba(40,50,110,0.35), rgba(0,0,0,0) 70%)" });
    const world = S.mk("div", { position: "absolute", left: "0", top: "0", width: "0", height: "0", perspective: 1200 * m + "px" }, S.root);
    const PW = 512 * m, PH = 100 * m;
    const pill = S.mk("div", { position: "absolute", left: "0", top: "0", width: PW + "px", height: PH + "px", borderRadius: PH + "px", background: "#fbfbfd", display: "flex", alignItems: "center", gap: 18 * m + "px", padding: `0 ${30 * m}px`, boxSizing: "border-box", font: `400 ${22 * m}px Inter`, color: "#222", whiteSpace: "nowrap" }, world);
    pill.innerHTML = `<b style="font-size:${24 * m}px;letter-spacing:-${3 * m}px">❚❚</b><span class="tm">0:00 / ${S.props.time}</span><span style="position:relative;flex:1;height:${4 * m}px;background:#9a9ca3;border-radius:${3 * m}px"><i class="kn" style="position:absolute;left:0;top:50%;width:${18 * m}px;height:${18 * m}px;margin:-${9 * m}px 0 0 -${9 * m}px;border-radius:50%;background:#444"></i></span><span style="font-size:${22 * m}px">🔊︎</span><b style="font-size:${22 * m}px">⋮</b>`;
    const tm = pill.querySelector(".tm"), kn = pill.querySelector(".kn");
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    return (t) => {
      // 镜头：0.45 秒后开始往右移
      const cam = E.inQ(seg(t, 0.35, 1.2)) * 0.6 + seg(t, 0.75, 2.75) * 1.0;
      const camX = cam * S.W * 0.2;
      const px = S.W * 0.5 - PW / 2 - camX, py = S.H * 0.5 - PH / 2 - lerp(0, 0, 0);
      const pop = E.outBack(seg(t, 0, 0.25), 1.2), turn = E.ioC(seg(t, 0.5, 1.3));
      pill.style.transform = `translate(${px}px,${py}px) rotateY(${-22 * turn}deg) rotateZ(${-2 * turn}deg) scale(${lerp(0.7, 1, pop) * lerp(1, 0.85, turn)})`;
      pill.style.opacity = String(Math.min(1, pop * 1.5));
      pill.style.boxShadow = `0 0 ${18 * m}px ${4 * m}px rgba(90,120,255,0.55), 0 0 ${50 * m}px rgba(140,110,255,0.35)`;
      pill.style.filter = t < 0.12 ? `blur(${(1 - t / 0.12) * 6 * m}px)` : "none";
      tm.textContent = `0:0${t > 1.0 ? 1 : 0} / ${S.props.time}`; kn.style.left = seg(t, 0.4, 2.7) * 18 + "%";
      // 声波：从播放条右端出发，长度随时间增长
      g.clearRect(0, 0, cv.width, cv.height);
      const x0 = px + PW * lerp(1, 0.86, turn), y0 = S.H * 0.5;
      const L = Math.max(0, Math.min(S.W * 1.4, (t - 0.42) * S.W * 1.6));
      if (L > 0) {
        const pts = [];
        for (let d = 0; d <= L; d += 3) {
          const k = d / (S.W * 2.2), amp = (d < 60 * m ? d / (60 * m) : 1) * lerp(25, 150, Math.min(1, d / (S.W * 0.45))) * m * (1 - seg(d, L - 120 * m, L) * 0.6);
          pts.push([x0 + d, y0 + Math.sin(d / (36 * m) - t * 7) * amp, d / L]);
        }
        const grd = g.createLinearGradient(x0, 0, x0 + S.W * 2.0, 0);
        const sh = seg(t, 2.2, 2.7) * 0.3;
        ["#d6c8ff", "#b48cf0", "#8c8af0", "#3aa0e8", "#2a86d6"].forEach((c, i) => grd.addColorStop(Math.max(0, Math.min(1, i / 4 - sh)), c));
        const draw = (w, blur, alpha) => {
          g.lineWidth = w; g.filter = blur ? `blur(${blur}px)` : "none"; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = alpha; g.strokeStyle = grd;
          g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.globalAlpha = 1;
        };
        draw(22 * m, 14 * m, 0.5); draw(6 * m, 2.5 * m, 0.9); draw(1.6 * m, 0, 1);
        g.filter = "none";
      }
    };
  },
});
