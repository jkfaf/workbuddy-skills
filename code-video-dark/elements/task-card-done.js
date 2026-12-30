// task-card-done 任务卡：倒计时 → 完成。彗星长成卡片，数字滚动定住，按下对勾，标题划掉，换成三句反馈
// 精髓：①彗星落下，横向拉开一道光，长成一张深色玻璃卡片（圆角很大、细亮边、内部暗渐变）；②右上角数字像老虎机一样乱滚再定住；
//      ③镜头推近；对勾按钮被按下：左上角图标被点亮，标题出现删除线后淡出，倒计时换成「完成」，进度条被一股流光填满；
//      ④中间那行文字依次换成三句反馈（每次先虚后实）；⑤结束时内容淡出，只剩空卡。
EL.def("task-card-done", {
  name: "任务卡：倒计时 → 完成", dur: 5.3, orient: "both",
  use: "表达「在期限内把事办了」：卡片显示还剩几天，按下完成后给出三句反馈。适合讲时效、期限类提醒。",
  props: {
    days: { def: "128", max: 4, note: "右上角滚动定住的数字（纯数字）" },
    daysLabel: { def: "天后到期", max: 6, note: "数字下方小字" },
    task: { def: "提交仲裁申请", max: 10, note: "任务标题（会被划掉）" },
    sub: { def: "仲裁时效 1 年 · 提醒 2 / 4", max: 18, note: "任务副标题" },
    done: { def: "完成", max: 4, note: "按下后数字处显示的字" },
    after: { def: ["已提交仲裁申请", "比期限早 128 天", "做得好。"], len: [3, 3], max: 10, note: "完成后依次出现的三句" },
  },
  build(S) {
    const { seg, lerp, E, hash, mix } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT, NUM = 'Inter, "Noto Sans CJK SC", sans-serif';
    S.root.style.background = "#000";
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const cen = S.center(S.root);
    const CW = 520 * m, CH = 250 * m;
    const card = S.mk("div", { position: "absolute", left: -CW / 2 + "px", top: -CH / 2 + "px", width: CW + "px", height: CH + "px", borderRadius: 70 * m + "px", background: "linear-gradient(180deg,#0c0d14,#05060b)", boxShadow: `inset 0 0 0 ${2 * m}px rgba(170,180,230,0.55), inset 0 ${8 * m}px ${30 * m}px rgba(120,130,200,0.12), 0 0 ${40 * m}px rgba(70,90,200,0.18)`, overflow: "hidden" }, cen);
    const inner = S.mk("div", { position: "absolute", inset: "0" }, card);
    const ico = S.mk("div", { position: "absolute", left: 34 * m + "px", top: 30 * m + "px", width: 52 * m + "px", height: 52 * m + "px", borderRadius: "50%", border: `${2.5 * m}px solid #7a8fe0`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", font: `700 ${24 * m}px ${F}`, color: "#cfd9ff" }, inner, "✓");
    const timer = S.mk("div", { position: "absolute", right: 40 * m + "px", top: 34 * m + "px", font: `700 ${44 * m}px ${NUM}`, color: "#dfe6ff", letterSpacing: `${-1 * m}px`, textAlign: "right" }, inner);
    const left = S.mk("div", { position: "absolute", right: 40 * m + "px", top: 84 * m + "px", font: `400 ${15 * m}px ${F}`, color: "#9aa0b8" }, inner, S.props.daysLabel);
    const ttl = S.mk("div", { position: "absolute", left: 40 * m + "px", top: 112 * m + "px", font: `500 ${30 * m}px ${F}`, color: "#f2f3f8", whiteSpace: "nowrap" }, inner);
    const sub = S.mk("div", { position: "absolute", left: 40 * m + "px", top: 152 * m + "px", font: `400 ${17 * m}px ${F}`, color: "#a6abc2", whiteSpace: "nowrap" }, inner, S.props.sub);
    const track = S.mk("div", { position: "absolute", left: 40 * m + "px", top: 190 * m + "px", width: 320 * m + "px", height: 30 * m + "px", borderRadius: 20 * m + "px", background: "#16182a", overflow: "hidden" }, inner);
    const fill = S.mk("div", { position: "absolute", left: "0", top: "0", height: "100%", borderRadius: 20 * m + "px" }, track);
    const knob = S.mk("div", { position: "absolute", top: 187 * m + "px", width: 36 * m + "px", height: 36 * m + "px", borderRadius: "50%", background: "#fff", boxShadow: `0 0 ${10 * m}px rgba(255,255,255,0.6)` }, inner);
    const xBtn = S.mk("div", { position: "absolute", right: 104 * m + "px", top: 184 * m + "px", width: 42 * m + "px", height: 42 * m + "px", borderRadius: "50%", background: "#1c1e2a", color: "#ddd", display: "flex", alignItems: "center", justifyContent: "center", font: `400 ${20 * m}px ${F}` }, inner, "✕");
    const ok = S.mk("div", { position: "absolute", right: 40 * m + "px", top: 180 * m + "px", width: 50 * m + "px", height: 50 * m + "px", borderRadius: "50%", background: "#3a3f58", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: `700 ${22 * m}px ${F}` }, inner, "✓");
    const MSG = S.props.after.map((s, i) => [[3.3, 3.95, 4.55][i], s]);
    return (t) => {
      g.clearRect(0, 0, S.W, S.H);
      // 彗星 + 横向光
      if (t < 0.35) { const k = seg(t, 0, 0.25), x = S.CX - 20 * m + k * 20 * m, y = S.CY - (1 - k) * 120 * m; for (let i = 0; i < 16; i++) { const q = i / 16, gr = g.createRadialGradient(x - 10 * m * q, y - 70 * m * q * (1 - k), 0, x - 10 * m * q, y - 70 * m * q * (1 - k), (8 - 6 * q) * m); gr.addColorStop(0, `rgba(200,220,255,${0.8 * (1 - q)})`); gr.addColorStop(1, "rgba(200,220,255,0)"); g.fillStyle = gr; g.fillRect(x - 40 * m, y - 100 * m, 80 * m, 200 * m); } }
      // 卡片生长
      const grow = E.outQu(seg(t, 0.15, 0.75)), push = lerp(1, 1.35, E.ioC(seg(t, 2.15, 2.6))) * lerp(1, 0.96, seg(t, 4.9, 5.3));
      card.style.width = lerp(60 * m, CW, grow) + "px"; card.style.height = lerp(14 * m, CH, E.outQu(seg(t, 0.25, 0.8))) + "px";
      card.style.left = -parseFloat(card.style.width) / 2 + "px"; card.style.top = -parseFloat(card.style.height) / 2 + "px";
      card.style.opacity = String(seg(t, 0.1, 0.25)); cen.style.transform = `scale(${push})`;
      const glowIn = Math.exp(-Math.max(0, t - 0.3) / 0.25); card.style.background = `radial-gradient(ellipse at 50% 50%, rgba(140,160,255,${0.45 * glowIn}), transparent 60%), linear-gradient(180deg,#0c0d14,#05060b)`;
      // 内容
      const ca = seg(t, 0.75, 1.1) * (1 - seg(t, 4.9, 5.2)); inner.style.opacity = String(ca);
      // 数字滚动定住
      const target = String(S.props.days), settled = seg(t, 0.75, 1.55);
      timer.textContent = [...target].map((c, i) => (settled >= (i + 1) / target.length - 1e-6 ? c : String(Math.floor(hash(i, Math.floor(t * 30)) * 10)))).join("") + " ";
      const done = t >= 2.95;
      if (done) { const k = seg(t, 2.95, 3.25); timer.textContent = S.props.done; timer.style.font = `500 ${32 * m}px ${F}`; timer.style.opacity = String(k); left.style.opacity = "0"; }
      else { timer.style.font = `700 ${44 * m}px ${NUM}`; timer.style.opacity = "1"; left.style.opacity = "1"; }
      // 标题：删除线 → 换句
      const strike = seg(t, 2.85, 3.05);
      let msg = S.props.task, ma = 1;
      for (const [tt, s] of MSG) if (t >= tt) { msg = s; ma = seg(t, tt, tt + 0.25); }
      if (t < 3.3) { ttl.innerHTML = `<span style="background:linear-gradient(#e8eaf6,#e8eaf6) no-repeat 0 55%/${strike * 100}% ${2 * m}px">${msg}</span>`; ttl.style.opacity = String(1 - seg(t, 3.05, 3.3)); ttl.style.filter = "none"; }
      else { ttl.textContent = msg; ttl.style.opacity = String(ma); ttl.style.filter = `blur(${(1 - ma) * 6 * m}px)`; }
      ttl.style.top = (done ? 96 : 112) * m + "px";
      sub.style.opacity = String(1 - seg(t, 2.95, 3.2));
      // 图标被点亮
      const lit = seg(t, 2.85, 3.0); ico.style.background = `rgba(140,165,255,${lit})`; ico.style.color = lit > 0.5 ? "#0b0d18" : "#cfd9ff";
      // 进度条与按钮
      const p0 = 0.6, pv = done ? lerp(p0, 1, E.ioC(seg(t, 2.95, 3.5))) : p0 * seg(t, 0.9, 1.4);
      fill.style.width = pv * 100 + "%";
      fill.style.background = done ? `linear-gradient(90deg,#2a3a8a,#6f8cff ${60 + 20 * Math.sin(t * 6)}%,#b8c6ff)` : `repeating-linear-gradient(90deg, rgba(110,140,255,0.9) 0 ${3 * m}px, transparent ${3 * m}px ${6 * m}px)`;
      knob.style.left = 40 * m + pv * 320 * m - 18 * m + "px"; knob.style.transform = `scale(${done ? lerp(1, 0.55, seg(t, 3.3, 3.6)) : 1})`;
      xBtn.style.opacity = String(1 - seg(t, 2.95, 3.15));
      const press = Math.sin(seg(t, 2.6, 2.9) * Math.PI);
      ok.style.transform = `scale(${1 - 0.15 * press})`; ok.style.background = t > 2.75 ? "#b8c8ff" : "#3a3f58"; ok.style.color = t > 2.75 ? "#1a2050" : "#fff";
      ok.style.boxShadow = t > 2.75 ? `0 0 ${18 * m}px rgba(150,175,255,0.6)` : "none";
    };
  },
});
