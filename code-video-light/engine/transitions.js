// transitions.js — 镜头之间的转场。全部取自两支宣传片源码里的做法：
//   白场开花 / 黑场开花：B 片的「强光分幕」（一圈带蓝青光边的光从一点炸开，铺满画面后换场）；
//   甩镜：A 片镜头之间的横向甩动（带运动模糊）；对焦拉入：A 片新镜头从虚到实。
// 每个转场在「切点」之后的 dur 秒内进行：上一镜停在最后一帧，下一镜正常开始播放。
// apply(p, A, B, L, P)：p 0→1；A 上一镜外层，B 下一镜外层，L 叠加层（全屏 div）；P 画面信息 {W, H, m}。
(function () {
  const cl = (x) => Math.max(0, Math.min(1, x));
  const seg = (x, a, b) => cl((x - a) / (b - a));
  const eIn = (x) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)), eOut = (x) => 1 - Math.pow(1 - x, 3);
  const set = (el, o) => { el.style.opacity = String(o.o ?? 1); el.style.transform = o.tf || "none"; el.style.filter = o.b > 0.25 ? `blur(${o.b.toFixed(2)}px)` : "none";
    // 甩动时画面边缘羽化，不露出硬边
    el.style.webkitMaskImage = el.style.maskImage = o.feather ? `linear-gradient(${o.feather}, transparent 0%, #000 12%, #000 88%, transparent 100%)` : "none"; };
  // 开花：圆心 (cx, cy)（占画面比例），内部是目标底色，边缘一圈蓝青光
  const bloom = (L, P, p, cx, cy, inner, rim) => {
    const R = (0.04 + 1.6 * (eIn(p) * 0.55 + eOut(p) * 0.45)) * Math.hypot(P.W, P.H);
    L.style.opacity = "1";
    L.style.background = `radial-gradient(circle ${R.toFixed(0)}px at ${cx * 100}% ${cy * 100}%, ${inner} 0%, ${inner} 72%, ${rim[0]} 82%, ${rim[1]} 90%, rgba(255,255,255,0) 100%)`;
  };
  const TR = {
    cut: { name: "硬切", dur: 0, use: "节奏紧凑处；同一段内容里的连续镜头。", apply() {} },
    fade: { name: "叠化", dur: 0.4, use: "最稳妥的过渡，任何两个镜头都能接。", apply(p, A, B) { set(A, {}); set(B, { o: p }); } },
    "white-bloom": { name: "白场开花", dur: 0.75, use: "从深色段落进入浅色段落：一团白光从中心炸开铺满画面，再露出下一镜（取自 B 片开场）。",
      apply(p, A, B, L, P) { const k = seg(p, 0, 0.45); set(A, { o: k < 1 ? 1 : 0 }); set(B, { o: p >= 0.45 ? 1 : 0 });
        if (p < 0.45) bloom(L, P, k, 0.5, 0.5, "#ffffff", ["rgba(0,230,255,0.95)", "rgba(31,59,255,0.85)"]); else { L.style.opacity = String(1 - seg(p, 0.45, 1)); L.style.background = "#ffffff"; } } },
    "dark-bloom": { name: "黑场开花", dur: 0.75, use: "从浅色段落进入深色段落：一团黑从画面右侧炸开，边缘带蓝青光（取自 B 片中段分幕）。",
      apply(p, A, B, L, P) { const k = seg(p, 0, 0.55); set(A, { o: p < 0.55 ? 1 : 0 }); set(B, { o: p >= 0.55 ? 1 : 0 });
        if (p < 0.55) bloom(L, P, k, 0.77, 0.5, "#000000", ["rgba(42,18,255,0.95)", "rgba(0,230,255,0.85)"]); else { L.style.opacity = String(1 - seg(p, 0.55, 1)); L.style.background = "#000000"; } } },
    "bloom-side": { name: "侧向白场开花", dur: 0.75, use: "同「白场开花」，从画面左侧炸开，带出方向感。",
      apply(p, A, B, L, P) { const k = seg(p, 0, 0.45); set(A, { o: p < 0.45 ? 1 : 0 }); set(B, { o: p >= 0.45 ? 1 : 0 });
        if (p < 0.45) bloom(L, P, k, 0.2, 0.5, "#ffffff", ["rgba(0,230,255,0.95)", "rgba(226,60,255,0.8)"]); else { L.style.opacity = String(1 - seg(p, 0.45, 1)); L.style.background = "#ffffff"; } } },
    whip: { name: "甩镜", dur: 0.44, use: "同一主题的上下两镜：画面带着运动模糊向左甩走，下一镜从右边甩进来（取自 A 片）。",
      apply(p, A, B, L, P) { const t = p * 0.44; let dx = 0, b = 0, show = A;
        if (t < 0.2) { const u = t / 0.2; dx = -u * u * 1100 * P.m; b = u * 26 * P.m; } else { const u = 1 - (t - 0.2) / 0.24; dx = u * u * 1100 * P.m; b = u * 26 * P.m; show = B; }
        set(A, { o: show === A ? 1 : 0, tf: show === A ? `translateX(${dx}px)` : "none", b: show === A ? b : 0, feather: "90deg" }); set(B, { o: show === B ? 1 : 0, tf: show === B ? `translateX(${dx}px)` : "none", b: show === B ? b : 0, feather: "90deg" }); } },
    "whip-up": { name: "上甩", dur: 0.44, use: "同「甩镜」，改成向上甩：适合「往下讲一层」。",
      apply(p, A, B, L, P) { const t = p * 0.44; let dy = 0, b = 0, show = A;
        if (t < 0.2) { const u = t / 0.2; dy = -u * u * 800 * P.m; b = u * 26 * P.m; } else { const u = 1 - (t - 0.2) / 0.24; dy = u * u * 800 * P.m; b = u * 26 * P.m; show = B; }
        set(A, { o: show === A ? 1 : 0, tf: show === A ? `translateY(${dy}px)` : "none", b: show === A ? b : 0, feather: "180deg" }); set(B, { o: show === B ? 1 : 0, tf: show === B ? `translateY(${dy}px)` : "none", b: show === B ? b : 0, feather: "180deg" }); } },
    "focus-pull": { name: "对焦拉入", dur: 0.45, use: "硬切到下一镜，下一镜从虚到实、略微放大到位：比硬切柔和，比叠化利落（取自 A 片）。",
      apply(p, A, B, L, P) { const k = eOut(p); set(A, { o: 0 }); set(B, { o: 1, b: (1 - k) * 18 * P.m, tf: `scale(${1.04 - 0.04 * k})` }); } },
  };
  window.TR = TR;
})();
