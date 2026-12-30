// voice-card 语音输入卡：深色输入卡 → 按下麦克风 → 点阵声波 + 一句话逐词出现 → 变成发送状态
// 精髓：①上一张卡缩成一张小的深色输入卡，再展开：上方粗体问候语，卡内灰色占位问句，左下麦克风圆钮带蓝色光晕，旁边语言胶囊，右下发送箭头；
//      ②按下麦克风：卡片边框变亮，出现一排「点阵声波」——中间的点随声音一跳一跳地变大变亮，两端是暗点；计时器 00:00 开始走；
//      ③说的话一个词一个词出现在卡片上方；④说完，声波收成一条线，点阵缩回一个小圆点，变成发送状态，然后整张卡缩小。
EL.def("voice-card", {
  name: "语音输入卡", dur: 6.8, orient: "both",
  use: "模拟当事人开口问一个问题：问候语 + 输入卡，按下麦克风后，一句话逐词出现。适合引出本条片子要回答的问题。",
  props: {
    greet: { def: "晚上好。", max: 8, note: "卡片上方的问候语" },
    placeholder: { def: "今天想先弄清楚什么？", max: 14, note: "输入框里的灰色占位句" },
    lang: { def: "普通话 ⇕", max: 6, note: "语言胶囊文字" },
    privacy: { def: "仅在本机", max: 6, note: "录音时右下角的小字" },
    words: { def: ["周一", "之前", "把", "仲裁", "材料", "交上去"], len: [2, 6], max: 5, note: "说出来的话，按词切开，2–6 段，合计不超过 16 字" },
  },
  build(S) {
    const { seg, lerp, E, hash } = EL;
    const m = Math.min(S.W, S.H) / 720, F = EL.FONT, NUM = 'Inter, "Noto Sans CJK SC", sans-serif';
    S.root.style.background = "#000";
    const cen = S.center(S.root);
    const CW = 600 * m, CH = 250 * m;
    const greet = S.mk("div", { position: "absolute", left: -CW / 2 + "px", top: -CH / 2 - 78 * m + "px", font: `700 ${46 * m}px ${F}`, color: "#fff", whiteSpace: "nowrap" }, cen, S.props.greet);
    const card = S.mk("div", { position: "absolute", left: -CW / 2 + "px", top: -CH / 2 + "px", width: CW + "px", height: CH + "px", borderRadius: 34 * m + "px", background: "linear-gradient(180deg,#141418,#0b0b0e)", overflow: "hidden" }, cen);
    const ph = S.mk("div", { position: "absolute", left: 30 * m + "px", top: 26 * m + "px", font: `400 ${28 * m}px ${F}`, color: "#8c8c94", whiteSpace: "nowrap" }, card);
    const cv = S.mk("canvas", { position: "absolute", left: "0", top: "0", width: CW + "px", height: CH + "px" }, card); cv.width = Math.round(CW); cv.height = Math.round(CH); const g = cv.getContext("2d");
    const mic = S.mk("div", { position: "absolute", left: 26 * m + "px", top: CH - 84 * m + "px", width: 62 * m + "px", height: 62 * m + "px", borderRadius: "50%", background: "#1b1b20", boxShadow: `inset 0 0 0 ${2 * m}px rgba(255,255,255,0.35)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", font: `400 ${26 * m}px ${F}` }, card, "🎙︎");
    const lang = S.mk("div", { position: "absolute", left: 104 * m + "px", top: CH - 78 * m + "px", height: 50 * m + "px", padding: `0 ${20 * m}px`, borderRadius: 30 * m + "px", background: "#16161b", boxShadow: `inset 0 0 0 ${1.5 * m}px rgba(255,255,255,0.15)`, display: "flex", alignItems: "center", font: `400 ${22 * m}px ${F}`, color: "#c8c8d0" }, card, S.props.lang);
    const timer = S.mk("div", { position: "absolute", left: 104 * m + "px", top: CH - 68 * m + "px", font: `600 ${24 * m}px ${NUM}`, color: "#fff" }, card);
    const ondev = S.mk("div", { position: "absolute", right: 30 * m + "px", top: CH - 64 * m + "px", font: `400 ${19 * m}px ${F}`, color: "#7d7d86" }, card, S.props.privacy);
    const send = S.mk("div", { position: "absolute", right: 26 * m + "px", top: CH - 80 * m + "px", width: 54 * m + "px", height: 54 * m + "px", borderRadius: "50%", background: "#1b1b20", color: "#9a9aa3", display: "flex", alignItems: "center", justifyContent: "center", font: `600 ${26 * m}px ${F}` }, card, "↑");
    const SAY = S.props.words, ST = SAY.map((_, i) => 2.15 + (i * 1.5) / Math.max(1, SAY.length - 1));
    const T_REC = 1.6, T_END = 4.4;
    return (t) => {
      const shrink = E.inC(seg(t, 6.2, 6.8));
      cen.style.transform = `scale(${lerp(lerp(0.4, 1, E.outQu(seg(t, 0, 0.6))), 0.5, shrink)})`;
      cen.style.opacity = String(seg(t, 0, 0.2) * (1 - seg(t, 6.6, 6.8)));
      const ga = seg(t, 0.5, 0.8); greet.style.opacity = String(ga); greet.style.filter = `blur(${(1 - ga) * 6 * m}px)`;
      const rec = t >= T_REC && t < T_END + 0.3;
      card.style.boxShadow = `inset 0 0 0 ${2 * m}px rgba(220,225,240,${rec ? 0.7 : 0.25}), 0 0 ${rec ? 30 * m : 0}px rgba(120,140,220,0.25)`;
      // 文字
      if (t < T_REC + 0.3) { ph.textContent = S.props.placeholder; ph.style.color = "#8c8c94"; ph.style.opacity = String(seg(t, 0.7, 1.0) * (1 - seg(t, T_REC, T_REC + 0.25))); }
      else { const n = ST.filter((x) => t >= x).length; ph.style.opacity = "1"; ph.style.color = "#f2f2f5"; ph.innerHTML = SAY.map((w, i) => (i < n ? `<span style="opacity:${seg(t, ST[i], ST[i] + 0.2)};filter:blur(${(1 - seg(t, ST[i], ST[i] + 0.2)) * 4 * m}px)">${w}</span>` : "")).join(""); if (t < ST[0]) ph.innerHTML = `<span style="color:#77777f">正在听…</span>`; }
      // 按钮状态
      const press = Math.sin(seg(t, T_REC - 0.2, T_REC + 0.05) * Math.PI);
      mic.style.transform = `scale(${1 - 0.1 * press})`;
      mic.innerHTML = rec ? `<i style="width:${16 * m}px;height:${16 * m}px;background:#fff;border-radius:${3 * m}px"></i>` : "🎙︎";
      mic.style.boxShadow = `inset 0 0 0 ${2 * m}px rgba(255,255,255,0.4), 0 0 ${(rec ? 26 : 14) * m}px rgba(80,120,255,${rec ? 0.75 : 0.45})`;
      lang.style.opacity = String(rec ? 0 : seg(t, 0.8, 1.1)); timer.style.opacity = ondev.style.opacity = String(rec ? 1 : 0);
      const sec = Math.max(0, Math.floor((t - T_REC) * 0.9)); timer.innerHTML = `<span style="color:#7c9cff;font-size:.6em;vertical-align:.25em">●</span> 00:${String(sec).padStart(2, "0")}`;
      send.style.background = t > T_END ? "#c9d4ff" : "#1b1b20"; send.style.color = t > T_END ? "#1a2050" : "#9a9aa3"; send.style.opacity = String(rec && t < T_END ? 0 : seg(t, 0.8, 1.1));
      // 点阵声波
      g.clearRect(0, 0, cv.width, cv.height);
      if (rec) {
        const N = 44, x0 = 30 * m, x1 = CW - 30 * m, y = CH * 0.52, fade = 1 - seg(t, T_END, T_END + 0.3), talk = seg(t, 2.05, 2.25) * (1 - seg(t, 3.9, 4.2));
        for (let i = 0; i < N; i++) {
          const x = lerp(x0, x1, i / (N - 1)), c = 1 - Math.abs(i / (N - 1) - 0.5) * 2;
          const amp = talk * Math.pow(c, 1.3) * (0.4 + 0.6 * Math.abs(Math.sin(t * 9 + i * 0.7) * Math.sin(t * 5.3 + i * 0.23)));
          for (let r = -2; r <= 2; r++) { const on = Math.abs(r) <= amp * 2.6; const rr = (on ? 2.4 + 1.6 * amp : 1.3) * m; g.fillStyle = `rgba(230,235,255,${(on ? 0.6 + 0.4 * amp : 0.18) * fade})`; g.beginPath(); g.arc(x, y + r * 11 * m, rr, 0, 6.3); g.fill(); }
        }
      }
    };
  },
});
