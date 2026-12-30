// big-number-launch 巨型数字发布页：黑底渐变巨数字 → 白闪 → 两行标题 → 五组滚动数据 → 三行短句 → 字标收尾
// 精髓：①黑底开场：右边一个巨大的数字，渐变填充（蓝紫→品红），表面有竖向细光带在滑；左边字标+一句副标，左下一行等宽小字；
//      ②白色模糊闪光转场 → 深蓝渐变底，巨数字变成实心白，左边两行大标题（第一行常规、第二行加粗）；
//      ③标题和巨数字一起虚化，巨数字留作背景水印；数据页：小字编号「01 — 标签」+ 特大数字快速滚到位 + 一行粗细混排的说明 + 底部分段进度条；
//      每组数据之间用「虚化 → 清楚」切换；④几行短句逐行叠出，旧行变暗；⑤白闪 → 居中字标 + 副标收尾。
EL.def("big-number-launch", {
  name: "巨型数字发布页", dur: 14.4, orient: "both",
  use: "一条片子的开场或总结：一个核心数字（如 2N）+ 五组关键数据 + 三句要点 + 署名收尾。适合讲「算账」类话题。",
  props: {
    brand: { def: "律师普法", max: 8, note: "字标（开场、角标、结尾都用它）" },
    topic: { def: "劳动法", max: 8, note: "开场字标后面的栏目名" },
    title: { def: "被违法辞退，你该拿多少", max: 16, note: "开场副标" },
    law: { def: "劳动合同法 · 第 87 条 — 赔偿金（示例，未核对）", max: 30, note: "开场左下等宽小字，建议写出处并标明核对状态" },
    big: { def: "2N", max: 4, note: "巨型数字/字母，2–3 个字符最好看" },
    head: { def: ["违法解除，", "赔偿要翻倍。"], len: [2, 2], max: 8, note: "两行大标题，第二行加粗" },
    stats: { def: [
      { tag: "01 — 举例月薪", value: 12000, unit: "元", bold: "月工资", rest: "，按离职前 12 个月平均" },
      { tag: "02 — 工作年限", value: 6, unit: "年", bold: "每满一年", rest: "，算一个月工资" },
      { tag: "03 — 经济补偿 N", value: 72000, unit: "元", bold: "合法解除", rest: "，公司应付" },
      { tag: "04 — 赔偿金 2N", value: 144000, unit: "元", bold: "违法解除", rest: "，翻倍" },
      { tag: "05 — 仲裁时效", value: 1, unit: "年", bold: "从知道权利受侵害起", rest: "算" },
    ], len: [5, 5], note: "五组数据，每组 {tag 编号标签, value 数字, unit 单位, bold 粗体说明, rest 后半句}" },
    note: { def: "举例 · 以实际为准", max: 16, note: "数据页底部小字" },
    lines: { def: ["看清理由。", "算清金额。", "守住时效。"], len: [3, 3], max: 7, note: "三行短句，逐行叠出" },
    endSub: { def: "被辞退，先分清三种解除", max: 16, note: "结尾副标" },
    endNote: { def: "仅供普法参考 · 法条以原文为准", max: 24, note: "结尾小字" },
  },
  build(S) {
    const { seg, lerp, E, mix, C } = EL;
    const m = Math.min(S.W, S.H) / 720, P = S.P;
    const NUMF = 'Poppins, Inter, sans-serif';
    S.root.style.background = "#000";
    // —— 背景：深蓝渐变（带上方一团亮蓝、右侧点阵）
    const blue = S.layer(S.root, { background: `radial-gradient(ellipse 75% 85% at 58% 15%, rgba(2,6,30,0) 45%, rgba(2,6,30,0.55) 100%), radial-gradient(ellipse 45% 40% at 58% 0%, rgba(110,175,255,0.95) 0%, rgba(60,130,240,0.6) 40%, rgba(30,90,220,0) 100%), radial-gradient(ellipse 40% 35% at 12% 40%, rgba(70,130,235,0.55), rgba(30,80,200,0) 100%), linear-gradient(180deg, #1f5ad8 0%, #1748bb 32%, #0e2f8c 55%, #061650 75%, #030a26 88%, #020510 100%)` });
    const dots = S.mk("div", { position: "absolute", left: "55%", top: "10%", width: "45%", height: "60%", backgroundImage: `radial-gradient(rgba(255,255,255,0.18) ${0.9 * m}px, transparent ${1.2 * m}px)`, backgroundSize: `${7 * m}px ${7 * m}px`, WebkitMaskImage: "radial-gradient(ellipse at 60% 40%, #000 0%, transparent 70%)" }, blue);
    // —— 巨数字（canvas 画渐变+光带；白色版本用 DOM）
    const BIGTXT = S.props.big;
    const BF = (P ? 440 : 470) * m;
    const bigX = P ? S.W * 0.5 : S.W * 0.71, bigY = P ? S.H * 0.66 : S.H * 0.5;
    const cv = S.canvas(S.root), g = cv.getContext("2d");
    const big = S.mk("div", { position: "absolute", left: "0", top: "0", font: `600 ${BF}px ${NUMF}`, color: "#f3f6ff", whiteSpace: "nowrap", lineHeight: "1", letterSpacing: `${-0.04 * BF}px` }, S.root, BIGTXT);
    const bw = EL.measure(BIGTXT, BF, 600, NUMF, -0.04 * BF).width;
    // —— 左侧文字
    const LX = P ? S.W * 0.08 : S.W * 0.065;
    const brand = S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.17 : S.H * 0.38) + "px", display: "flex", alignItems: "center", gap: 14 * m + "px", font: `400 ${(P ? 60 : 68) * m}px ${EL.GEO}`, color: "#fff", whiteSpace: "nowrap" }, S.root);
    const logoC = S.mk("canvas", { width: 66 * m + "px", height: 66 * m + "px" }, brand); logoC.width = logoC.height = Math.round(112 * m);
    S.mk("span", {}, brand, S.props.brand + (S.props.topic ? " · " + S.props.topic : ""));
    const sub = S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.17 + 80 * m : S.H * 0.38 + 96 * m) + "px", font: `700 ${30 * m}px ${EL.FONT}`, color: "#fff", letterSpacing: `${1 * m}px` }, S.root, S.props.title);
    const mono = S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.5 : S.H * 0.86) + "px", font: `400 ${14 * m}px ${EL.MONO}`, color: "rgba(255,255,255,0.55)", letterSpacing: `${1.5 * m}px` }, S.root, S.props.law);
    const small = S.mk("div", { position: "absolute", left: LX + "px", top: 36 * m + "px", display: "flex", alignItems: "center", gap: 8 * m + "px", font: `400 ${20 * m}px ${EL.GEO}`, color: "rgba(255,255,255,0.92)" }, S.root);
    const logoS = S.mk("canvas", { width: 22 * m + "px", height: 22 * m + "px" }, small); logoS.width = logoS.height = Math.round(44 * m);
    S.mk("span", {}, small, S.props.brand);
    const HS = (P ? 84 : 86) * m;
    const head = [S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.2 : S.H * 0.36) + "px", font: `400 ${HS}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap" }, S.root, S.props.head[0]),
      S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.2 : S.H * 0.36) + HS * 1.3 + "px", font: `700 ${HS}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap" }, S.root, S.props.head[1])];
    // —— 数据页
    const fmtN = (x, v) => (Math.abs(v) >= 1000 ? Math.round(x).toLocaleString("en-US") : String(Math.round(x)));
    const stats = S.props.stats.map((d) => ({ tag: d.tag, v: +d.value || 0, fmt: (x) => fmtN(x, +d.value || 0), unit: d.unit ? " " + d.unit : "", cap: [d.bold || "", d.rest || ""] }));
    const ST0 = 3.95, SD = 1.05;
    const SY = P ? S.H * 0.42 : S.H * 0.42, NF = (P ? 150 : 128) * m;
    const sTag = S.mk("div", { position: "absolute", left: LX + "px", top: SY - NF * 0.55 + "px", font: `400 ${15 * m}px ${EL.MONO}`, color: "rgba(255,255,255,0.7)", letterSpacing: `${1 * m}px` }, S.root);
    const sNum = S.mk("div", { position: "absolute", left: LX - NF * 0.04 + "px", top: SY - NF * 0.12 + "px", font: `600 ${NF}px ${NUMF}`, color: "#fff", whiteSpace: "nowrap", lineHeight: "1", letterSpacing: `${-0.03 * NF}px` }, S.root);
    const sCap = S.mk("div", { position: "absolute", left: LX + "px", top: SY + NF * 1.0 + "px", font: `400 ${26 * m}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap" }, S.root);
    const sNote = S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.6 : S.H * 0.86) + "px", font: `400 ${14 * m}px ${EL.FONT}`, color: "rgba(255,255,255,0.6)" }, S.root, S.props.note);
    const bars = S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.6 + 32 * m : S.H * 0.86 + 32 * m) + "px", display: "flex", gap: 8 * m + "px" }, S.root);
    const barEls = stats.map(() => { const b = S.mk("div", { width: 66 * m + "px", height: 2 * m + "px", background: "rgba(255,255,255,0.25)", position: "relative" }, bars); const f = S.mk("div", { position: "absolute", left: "0", top: "0", height: "100%", background: "#fff", width: "0" }, b); return f; });
    // —— 逐行短句
    const LS = (P ? 76 : 80) * m;
    const lines = S.props.lines.map((s, i) => S.mk("div", { position: "absolute", left: LX + "px", top: (P ? S.H * 0.3 : S.H * 0.33) + i * LS * 1.3 + "px", font: `700 ${LS}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap" }, S.root, s));
    const LT = [9.35, 9.8, 10.3];
    // —— 结尾字标
    const endWrap = S.center(S.root);
    const endBrand = S.mk("div", { position: "absolute", left: "0", top: "0", display: "flex", alignItems: "center", gap: 16 * m + "px", font: `400 ${(P ? 84 : 84) * m}px ${EL.GEO}`, color: "#fff", whiteSpace: "nowrap", transform: "translate(-50%,-80%)" }, endWrap);
    const logoE = S.mk("canvas", { width: 80 * m + "px", height: 80 * m + "px" }, endBrand); logoE.width = logoE.height = Math.round(120 * m);
    S.mk("span", {}, endBrand, S.props.brand);
    const endSub = S.mk("div", { position: "absolute", left: "0", top: 40 * m + "px", transform: "translateX(-50%)", font: `700 ${30 * m}px ${EL.FONT}`, color: "#fff", whiteSpace: "nowrap", letterSpacing: `${2 * m}px` }, endWrap, S.props.endSub);
    const endSm = S.mk("div", { position: "absolute", left: "0", top: 90 * m + "px", transform: "translateX(-50%)", font: `400 ${13 * m}px ${EL.FONT}`, color: "rgba(255,255,255,0.6)", whiteSpace: "nowrap" }, endWrap, S.props.endNote);
    // —— 白闪层
    const flash = S.layer(S.root, { background: "radial-gradient(ellipse at 50% 45%, #f4f8ff, #b9d4f6 55%, #6f9ce6)" });
    const drawLogo = (c, t, dark = 1) => { const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); Core.draw(x, c.width / 2, c.height / 2, c.width * 0.3, t, { dark, a: 1, form: 1, ring: 1, tilt: -18, breath: 0.4 }); };
    const show = (e, o, b = 0, extra = "") => { if (e.dataset.d == null) e.dataset.d = e.style.display || "block"; e.style.display = o > 0.003 ? e.dataset.d : "none"; e.style.opacity = String(o); e.style.filter = b > 0.3 ? `blur(${b}px)` : "none"; if (extra !== null) e.style.transform = extra; };

    return (t) => {
      // ===== 1. 黑底 + 渐变巨数字（0–1.62）
      const black = t < 1.62;
      blue.style.display = black ? "none" : "block";
      g.clearRect(0, 0, cv.width, cv.height);
      if (black) {
        const k = seg(t, 0, 1.6);
        g.save(); g.font = `600 ${BF}px ${NUMF}`; g.textBaseline = "middle"; g.textAlign = "center"; g.letterSpacing = `${-0.04 * BF}px`;
        // 文字形状作为遮罩
        g.fillStyle = "#fff"; g.fillText(BIGTXT, bigX, bigY + BF * 0.04);
        g.globalCompositeOperation = "source-in";
        const gr = g.createLinearGradient(bigX - bw / 2, 0, bigX + bw / 2, 0);
        gr.addColorStop(0, mix("#2a2a8a", "#6a4ff0", k)); gr.addColorStop(0.5, mix("#30307a", "#4a3cc0", k)); gr.addColorStop(0.75, mix("#3a2a7a", "#a43a9a", k)); gr.addColorStop(1, mix("#3a2a6a", "#e2405a", k));
        g.fillStyle = gr; g.fillRect(0, 0, S.W, S.H);
        // 上方暗、下方亮的竖向渐变叠加
        const vg = g.createLinearGradient(0, bigY - BF / 2, 0, bigY + BF / 2); vg.addColorStop(0, "rgba(0,0,0,0.25)"); vg.addColorStop(1, "rgba(0,0,0,0)");
        g.globalCompositeOperation = "source-atop"; g.fillStyle = vg; g.fillRect(0, 0, S.W, S.H);
        // 竖向细光带：从右往左滑
        g.globalCompositeOperation = "source-atop";
        for (let i = 0; i < 7; i++) {
          const x = bigX + bw * (0.6 - ((t * (0.25 + i * 0.04) + i * 0.17) % 1.2)), w = (1.2 + (i % 3) * 1.5) * m;
          const lg = g.createLinearGradient(x - 14 * m, 0, x + 14 * m, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, `rgba(255,240,255,${0.35 + 0.4 * k})`); lg.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = lg; g.fillRect(x - 14 * m, 0, 28 * m, S.H); g.fillStyle = `rgba(255,255,255,${0.6 + 0.3 * k})`; g.fillRect(x - w / 2, 0, w, S.H);
        }
        g.restore();
      }
      // ===== 白闪（1.6–2.0），结尾白闪（10.5–11.0）
      const f1 = seg(t, 1.55, 1.68) * (1 - seg(t, 1.68, 2.0)), f2 = seg(t, 10.45, 10.68) * (1 - seg(t, 10.7, 11.0));
      const fo = Math.max(f1, f2); flash.style.display = fo > 0.01 ? "block" : "none"; flash.style.opacity = String(fo * 0.92);
      // ===== 白色巨数字（1.62–3.9 清楚，之后虚化作水印）
      const bOn = t >= 1.62 && t < 10.6;
      if (bOn) {
        const sharp = E.outC(seg(t, 1.65, 2.0)), soft = E.ioC(seg(t, 3.75, 4.05));
        const blur = (1 - sharp) * 40 * m + soft * 26 * m, o = lerp(1, 0.32, soft) * (1 - seg(t, 10.3, 10.6));
        big.style.display = "block"; big.style.opacity = String(o); big.style.filter = blur > 0.3 ? `blur(${blur}px)` : "none";
        const sc = lerp(1.06, 1, sharp) * lerp(1, 1.04, seg(t, 4, 10.5));
        big.style.transform = `translate(${bigX - bw / 2}px,${bigY - BF * 0.55}px) scale(${sc})`;
      } else big.style.display = "none";
      // ===== 黑底左侧文字
      const lo = black ? seg(t, 0, 0.15) * (1 - seg(t, 1.5, 1.6)) : 0;
      show(brand, lo); show(sub, lo); show(mono, lo);
      if (lo > 0) drawLogo(logoC, t);
      // 小字标：蓝底期间一直在
      const so = t >= 1.95 && t < 10.5 ? 1 : 0; show(small, so, 0, null); if (so) drawLogo(logoS, t);
      // ===== 标题（2.0–3.9）
      head.forEach((h, i) => { const a = seg(t, 1.98 + i * 0.12, 2.25 + i * 0.12), out = seg(t, 3.75, 3.98); show(h, a * (1 - out), (1 - a) * 8 * m + out * 10 * m, `translateY(${(1 - E.outC(a)) * 10 * m}px)`); });
      // ===== 数据页
      const si = Math.floor((t - ST0) / SD), st = stats[si];
      const sOn = t >= ST0 && si < stats.length;
      if (sOn) {
        const lt = t - ST0 - si * SD;
        const inK = seg(lt, 0, 0.18), outK = si === stats.length - 1 ? seg(t, 9.05, 9.25) : seg(lt, SD - 0.12, SD);
        const val = st.v * (1 - Math.pow(1 - seg(lt, 0, 0.75), 4));
        sNum.innerHTML = st.fmt(val) + `<span style="font-size:0.42em;letter-spacing:0;font-family:${EL.FONT};font-weight:500">${st.unit}</span>`;
        show(sNum, inK * (1 - outK), (1 - inK) * 14 * m + outK * 14 * m, null);
        sTag.textContent = st.tag; show(sTag, inK * (1 - outK), 0, null);
        sCap.innerHTML = `<b style="font-weight:700">${st.cap[0]}</b>${st.cap[1]}`; show(sCap, seg(lt, 0.15, 0.35) * (1 - outK), 0, null);
        show(sNote, 1 - seg(t, 9.05, 9.25), 0, null); show(bars, 1 - seg(t, 9.05, 9.25), 0, null);
        barEls.forEach((b, i) => (b.style.width = (i < si ? 100 : i === si ? 100 * seg(lt, 0, SD) : 0) + "%"));
      } else { [sNum, sTag, sCap, sNote, bars].forEach((e) => (e.style.display = "none")); }
      // ===== 逐行短句（9.35–10.6）
      lines.forEach((l, i) => { const a = seg(t, LT[i], LT[i] + 0.2), dim = i < 2 ? seg(t, LT[i + 1], LT[i + 1] + 0.2) : 0, out = seg(t, 10.45, 10.65);
        l.style.color = mix("#ffffff", "#9fb4e6", dim); show(l, a * (1 - out), (1 - a) * 8 * m + out * 12 * m, null); });
      // ===== 结尾字标（10.9–）
      const e1 = seg(t, 10.85, 11.25), e2 = seg(t, 11.35, 11.65), e3 = seg(t, 11.7, 12.0);
      show(endBrand, e1, (1 - e1) * 10 * m, `translate(-50%,-80%) translateX(${(1 - E.outC(e1)) * 30 * m}px)`); if (e1 > 0) drawLogo(logoE, t);
      show(endSub, e2, (1 - e2) * 6 * m, "translateX(-50%)"); show(endSm, e3, 0, "translateX(-50%)");
    };
  },
});
