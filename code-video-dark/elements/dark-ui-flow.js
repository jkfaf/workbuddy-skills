// dark-ui-flow 深色界面：选模式 → 计划 → 开始 → 查资料 → 出报告
// 精髓：①全部是深灰界面的局部大特写，每 1 秒左右换一个局部，镜头一直在慢慢上移或推近；
//      ②被选中的东西用「灰底 + 粉红色外发光描边」标出来；按钮按下时先缩小再弹回；
//      ③状态文字的数字在跳（查阅 6 → 62 份），下面的骨架文档一层层叠起来，然后被粉紫色块「填满」，颜色在换。
EL.def("dark-ui-flow", {
  name: "深色界面：选模式 → 出报告", dur: 8.0, use: "展示「一步步处理」的过程：选模式、看计划、点开始、查材料、生成报告。",
  props: {
    app: { def: "律师普法", max: 5, note: "左上角名字" },
    tier: { def: "专业版", max: 4, note: "名字后面的渐变小字" },
    mode: { def: "深度梳理 · 逐条核对", max: 12, note: "下拉菜单里被选中的模式" },
    modeSub: { def: "把证据和法条一一对上", max: 14, note: "模式下面的灰字" },
    plan: { def: ["（例如：考勤记录、加班审批）", "5. 核对工资条和银行流水", "6. 查找同类仲裁结果"], len: [3, 3], max: 16, note: "计划特写里的三行" },
    steps: { def: ["分析结果", "生成完整报告", "几分钟就好"], len: [3, 3], max: 8, note: "计划下面的三个步骤" },
    edit: { def: "修改计划", max: 5, note: "左边按钮" },
    go: { def: "开始梳理", max: 5, note: "右边（被按下的）按钮" },
    status: { def: ["正在查阅 {n} 份材料…", "正在分析证据…", "正在生成报告…"], len: [3, 3], max: 14, note: "三段状态文字；{n} 会从 6 滚到 62" },
  },
  build(S) {
    const { seg, lerp, E, mix } = EL;
    const m = Math.min(S.W, S.H) / 720 * 1.45, F = EL.FONT;
    S.root.style.background = "#000";
    const bar = (w, h = 8, c = "#47474c") => `<div style="width:${w * m}px;height:${h * m}px;border-radius:${h * m}px;background:${c}"></div>`;
    // ===== 1. 下拉菜单
    const s1 = S.layer(S.root, { background: "#131316" });
    const rail = S.mk("div", { position: "absolute", left: S.W * 0.055 + "px", top: S.H * 0.03 + "px", width: 110 * m + "px", height: S.H + "px", background: "#1b1b1f" }, s1);
    rail.innerHTML = `<div style="position:absolute;left:${38 * m}px;top:${40 * m}px;color:#ccc;font-size:${28 * m}px">≡</div><div style="position:absolute;left:${28 * m}px;top:${110 * m}px;width:${52 * m}px;height:${52 * m}px;border-radius:50%;background:#2c2c31;color:#ccc;display:flex;align-items:center;justify-content:center;font-size:${30 * m}px">+</div>`;
    const panel = S.mk("div", { position: "absolute", left: S.W * 0.13 + "px", top: S.H * 0.05 + "px", width: S.W * 0.9 + "px", height: S.H * 1.2 + "px", background: "#18181b" }, s1);
    S.mk("div", { position: "absolute", left: 40 * m + "px", top: 40 * m + "px", font: `400 ${30 * m}px ${F}`, color: "#e8e8ec", whiteSpace: "nowrap" }, panel, `${S.props.app} <span style="background:linear-gradient(90deg,#7c8cff,#d06aa8);-webkit-background-clip:text;color:transparent">${S.props.tier}</span> <span style="font-size:${16 * m}px">▼</span>`);
    const dd = S.mk("div", { position: "absolute", left: 40 * m + "px", top: 96 * m + "px", width: 520 * m + "px", height: 620 * m + "px", borderRadius: 18 * m + "px", background: "#232327", padding: 34 * m + "px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 30 * m + "px" }, panel);
    dd.innerHTML = `<div style="display:flex;align-items:center;gap:${18 * m}px;font:500 ${28 * m}px ${F};color:#eee"><span style="color:#e2507e;font-size:${30 * m}px">●</span>${S.props.app} ${S.props.tier}<span style="margin-left:auto;font-size:${26 * m}px">◎</span></div>
      <div style="display:flex;flex-direction:column;gap:${12 * m}px;margin-left:${50 * m}px">${bar(90)}${bar(170)}</div>
      <div style="display:flex;flex-direction:column;gap:${12 * m}px;margin-left:${50 * m}px">${bar(90)}${bar(170)}</div>`;
    const pick = S.mk("div", { position: "relative", margin: `0 ${-34 * m}px`, padding: `${16 * m}px ${84 * m}px`, font: `400 ${22 * m}px/${1.45} ${F}`, color: "#e8e8ec", borderRadius: 10 * m + "px" }, dd, `${S.props.mode}<br><span style="color:#aaa">${S.props.modeSub}</span>`);
    dd.insertAdjacentHTML("beforeend", `<div style="display:flex;flex-direction:column;gap:${12 * m}px;margin-left:${50 * m}px">${bar(90)}${bar(170)}</div>`);
    // ===== 2. 计划列表（大特写）
    const s2 = S.layer(S.root, { background: "#000" });
    const plan = S.mk("div", { position: "absolute", left: S.W * 0.09 + "px", top: "0", width: S.W * 0.95 + "px", height: S.H * 1.6 + "px", background: "#1f1f22", padding: `${30 * m}px ${70 * m}px`, boxSizing: "border-box", font: `400 ${52 * m}px/${1.55} ${F}`, color: "#e4e4e8" }, s2);
    plan.innerHTML = `<div style="border-left:${3 * m}px solid #555;padding-left:${60 * m}px;margin-left:${10 * m}px">${S.props.plan.join("<br>")}</div>
      <div style="margin-top:${18 * m}px">☰&nbsp;&nbsp;${S.props.steps[0]}</div><div>▤&nbsp;&nbsp;${S.props.steps[1]}</div><div>◷&nbsp;&nbsp;${S.props.steps[2]}</div>`;
    // ===== 3. 按钮
    const s3 = S.layer(S.root, { background: "#000" });
    const btnBox = S.mk("div", { position: "absolute", left: "-10%", top: S.H * 0.3 + "px", width: "100%", height: S.H * 0.45 + "px", background: "#1e1e21", borderRadius: 26 * m + "px" }, s3);
    const b1 = S.mk("div", { position: "absolute", right: S.W * 0.5 + "px", top: S.H * 0.13 + "px", padding: `${22 * m}px ${46 * m}px`, borderRadius: 60 * m + "px", border: `${2.5 * m}px solid #8b95c9`, font: `400 ${42 * m}px ${F}`, color: "#c4d0ff" }, btnBox, S.props.edit);
    const b2 = S.mk("div", { position: "absolute", right: S.W * 0.07 + "px", top: S.H * 0.13 + "px", padding: `${22 * m}px ${52 * m}px`, borderRadius: 60 * m + "px", background: "#b7cdff", font: `500 ${42 * m}px ${F}`, color: "#1d2c66" }, btnBox, S.props.go);
    // ===== 4–6. 查资料 / 分析 / 报告
    const s4 = S.layer(S.root, { background: "#000", perspective: 1400 * m + "px" });
    const status = S.mk("div", { position: "absolute", left: "50%", top: S.H * 0.17 + "px", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 16 * m + "px", font: `400 ${30 * m}px ${F}`, color: "#f2f2f4", whiteSpace: "nowrap" }, s4);
    const spin = S.mk("div", { width: 30 * m + "px", height: 30 * m + "px", borderRadius: "50%", border: `${3 * m}px solid #555` }, status);
    const stTx = S.mk("span", {}, status);
    const mkDoc = (w, h) => { const d = S.mk("div", { position: "absolute", left: "50%", top: "0", width: w + "px", height: h + "px", marginLeft: -w / 2 + "px", borderRadius: 26 * m + "px", background: "#2a2a2e", boxShadow: `0 ${-2 * m}px 0 rgba(255,255,255,0.08) inset`, transformOrigin: "50% 100%" }, s4);
      d.innerHTML = `<div class="hd" style="position:absolute;left:6%;right:6%;top:9%;height:${12 * m}px;border-radius:${10 * m}px;background:#46464b"></div>
        <div class="b1" style="position:absolute;left:6%;width:25%;top:20%;height:58%;border-radius:${16 * m}px;background:#3c3c41"></div>
        <div class="b2" style="position:absolute;right:6%;width:25%;top:20%;height:24%;border-radius:${16 * m}px;background:#3c3c41"></div>
        ${[0, 1, 2, 3, 4, 5].map((k) => `<div class="ln" style="position:absolute;left:36%;width:${[26, 26, 26, 26, 26, 16][k]}%;top:${21 + k * 8}%;height:${8 * m}px;border-radius:${8 * m}px;background:#4a4a50"></div>`).join("")}
        ${[0, 1, 2].map((k) => `<div class="ln" style="position:absolute;right:6%;width:25%;top:${50 + k * 8}%;height:${8 * m}px;border-radius:${8 * m}px;background:#4a4a50"></div>`).join("")}`;
      return d; };
    const docs = [mkDoc(S.W * 0.5, S.H * 0.75), mkDoc(S.W * 0.54, S.H * 0.75), mkDoc(S.W * 0.6, S.H * 0.75)];
    const rep = S.mk("div", { position: "absolute", left: "50%", top: S.H * 0.38 + "px", width: S.W * 0.3 + "px", height: S.H * 0.8 + "px", marginLeft: -S.W * 0.15 + "px", borderRadius: 24 * m + "px", background: "#2a2a2e" }, s4);
    rep.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<div class="rl" style="position:absolute;left:12%;width:${[76, 60, 76, 50, 76, 70, 76, 40][k]}%;top:${8 + k * 7.5}%;height:${10 * m}px;border-radius:${8 * m}px"></div>`).join("");
    const show = (L, on) => (L.style.display = on ? "block" : "none");
    return (t) => {
      show(s1, t < 2.2); show(s2, t >= 2.2 && t < 3.25); show(s3, t >= 3.25 && t < 4.5); show(s4, t >= 4.5);
      if (t < 2.2) {
        s1.style.transform = `translateY(${-seg(t, 0, 2.2) * 40 * m}px) scale(${lerp(1, 1.05, seg(t, 0, 2.2))})`;
        const k = seg(t, 1.0, 1.25);
        pick.style.background = `rgba(70,70,76,${k})`;
        pick.style.boxShadow = k > 0 ? `0 0 0 ${2 * m}px rgba(230,70,110,${0.8 * k}), 0 0 ${18 * m}px rgba(230,60,100,${0.6 * k})` : "none";
      } else if (t < 3.25) {
        plan.style.transform = `translateY(${-seg(t, 2.2, 3.25) * 90 * m - 60 * m}px)`;
      } else if (t < 4.5) {
        const tt = t - 3.25, glow = seg(tt, 0.1, 0.4), press = Math.sin(seg(tt, 0.55, 0.8) * Math.PI);
        b2.style.boxShadow = `0 0 0 ${2 * m}px rgba(230,80,120,${0.85 * glow}), 0 0 ${24 * m}px rgba(220,70,140,${0.7 * glow})`;
        b2.style.transform = `scale(${1 - 0.08 * press})`; b2.style.background = mix("#b7cdff", "#a3baf5", press);
        btnBox.style.transform = `translateY(${-tt * 12 * m}px)`;
      } else {
        const tt = t - 4.5;
        // 状态文字
        let txt = "", col = "#555";
        if (tt < 1.5) { const n = Math.round(lerp(6, 62, E.outC(seg(tt, 0.1, 1.3)))); txt = S.props.status[0].replace("{n}", n); }
        else if (tt < 2.5) txt = S.props.status[1]; else txt = S.props.status[2];
        stTx.textContent = txt;
        spin.style.borderColor = `#e2507e #9a6be0 #555 #555`; spin.style.transform = `rotate(${tt * 300}deg)`;
        status.style.opacity = String(tt < 1.5 ? seg(tt, 0, 0.2) : 1);
        // 骨架文档：一层层叠起
        const docsOn = tt < 2.5;
        docs.forEach((d, i) => {
          d.style.display = docsOn ? "block" : "none"; if (!docsOn) return;
          const k = E.outC(seg(tt, 0.05 + i * 0.25, 0.5 + i * 0.25));
          const y = S.H * (0.43 + (2 - i) * -0.05) + (1 - k) * S.H * 0.5 + (i === 2 ? 0 : 0);
          const front = i === 2 ? E.ioC(seg(tt, 1.0, 1.4)) : 0;
          d.style.top = y + "px";
          d.style.transform = `rotateX(${i === 2 ? lerp(-22, 0, front) : -6}deg) scale(${i === 2 ? lerp(1.1, 0.95, front) : 1})`;
          d.style.opacity = String(k * (i < 2 && tt > 1.5 ? 0.6 : 1));
          // 分析阶段：被色块填满
          const fill = seg(tt, 1.5, 1.7), cyc = (tt - 1.5) * 1.2;
          const c1 = EL.ramp(["#d9467f", "#a86ae8", "#c25ad0", "#e2507e"], (cyc) % 1), c2 = EL.ramp(["#a86ae8", "#d9467f", "#a86ae8"], (cyc + 0.4) % 1);
          d.querySelectorAll(".b1").forEach((e) => (e.style.background = fill > 0 ? `linear-gradient(160deg, ${c1}, ${c2})` : "#3c3c41"));
          d.querySelectorAll(".b2").forEach((e) => (e.style.background = fill > 0 ? c2 : "#3c3c41"));
          d.querySelectorAll(".hd").forEach((e) => (e.style.background = fill > 0 ? c2 : "#46464b"));
          d.querySelectorAll(".ln").forEach((e) => (e.style.background = fill > 0 ? mix("#4a4a50", c1, 0.85) : "#4a4a50"));
        });
        // 报告卡
        const rOn = tt >= 2.5; rep.style.display = rOn ? "block" : "none";
        if (rOn) {
          const k = E.outBack(seg(tt, 2.5, 2.8), 1.2), cyc = (tt - 2.5) * 1.6;
          rep.style.transform = `translateY(${(1 - k) * 60 * m}px) scale(${lerp(0.9, 1, k)})`;
          const c = EL.ramp(["#e2507e", "#a86ae8", "#e04a5a", "#e2507e"], cyc % 1);
          rep.querySelectorAll(".rl").forEach((e) => (e.style.background = c));
        }
      }
    };
  },
});
