// ui.js — 精细的产品界面（左侧细栏、顶栏、渐变问候、灰色副问句、四张建议卡、底部输入框、免责小字）
// UI.appWindow(S, parent, {w, h}) → { el, greet, sub, cards, input, ... }   尺寸都按窗口宽度 w 等比算
const UI = (() => {
  const ic = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="#5f6368" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    plus: '<path d="M12 6v12M6 12h12" stroke="#5f6368" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    help: '<circle cx="12" cy="12" r="8" stroke="#5f6368" stroke-width="1.6" fill="none"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.5" stroke="#5f6368" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.3" r="1" fill="#5f6368"/>',
    hist: '<path d="M5 12a7 7 0 1 0 2-5" stroke="#5f6368" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M5 5v3h3M12 8.5V12l2.5 1.6" stroke="#5f6368" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    gear: '<circle cx="12" cy="12" r="2.8" stroke="#5f6368" stroke-width="1.6" fill="none"/><path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20M6.3 6.3l1.6 1.6M16.1 16.1l1.6 1.6M6.3 17.7l1.6-1.6M16.1 7.9l1.6-1.6" stroke="#5f6368" stroke-width="1.6" stroke-linecap="round"/>',
    img: '<rect x="4.5" y="5.5" width="15" height="13" rx="2" stroke="#444" stroke-width="1.6" fill="none"/><circle cx="9" cy="10" r="1.5" fill="#444"/><path d="M5 17l4.5-4 3 2.5 2.5-2 4 3.5" stroke="#444" stroke-width="1.6" fill="none"/>',
    mic: '<rect x="9.5" y="4" width="5" height="10" rx="2.5" fill="#444"/><path d="M7 11.5a5 5 0 0 0 10 0M12 16.5V20" stroke="#444" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    doc: '<path d="M7 4h7l4 4v12H7z" stroke="#c0392b" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M14 4v4h4M9.5 12h6M9.5 15h6" stroke="#c0392b" stroke-width="1.5"/>',
    calc: '<rect x="6" y="4" width="12" height="16" rx="2" stroke="#202124" stroke-width="1.6" fill="none"/><path d="M8.8 7.5h6.4M9 11h1M12 11h1M15 11h0M9 14h1M12 14h1M9 17h1M12 17h1" stroke="#202124" stroke-width="1.8" stroke-linecap="round"/><path d="M15 13.5v3.5" stroke="#202124" stroke-width="1.8" stroke-linecap="round"/>',
    bulb: '<path d="M9 16.5h6M10 19.5h4M12 4a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5h5c0-.6.2-1.1.7-1.5A5.5 5.5 0 0 0 12 4z" stroke="#202124" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
    pen: '<path d="M5 19l1-4 9.5-9.5 3 3L9 18z" stroke="#202124" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M13.5 7.5l3 3M5 19h14" stroke="#202124" stroke-width="1.6"/>',
  };
  const svg = (k, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="display:block">${ic[k]}</svg>`;
  function appWindow(S, parent, o = {}) {
    const w = o.w || S.W * 0.75, h = o.h || w * 0.625, k = w / 960; // 以 960 宽为基准
    const F = '"Noto Sans CJK SC", Inter, sans-serif';
    const el = S.mk("div", { position: "absolute", left: "0", top: "0", width: w + "px", height: h + "px", background: "#ffffff", borderRadius: 7 * k + "px", overflow: "hidden",
      boxShadow: `0 0 0 ${1.2 * k}px rgba(214,160,210,0.55), 0 ${2 * k}px ${10 * k}px rgba(130,110,200,0.12), 0 ${30 * k}px ${80 * k}px rgba(120,100,200,0.16)` }, parent);
    // 左侧细栏
    const rail = S.mk("div", { position: "absolute", left: "0", top: "0", width: 44 * k + "px", height: "100%", background: "#f4f6f9" }, el);
    S.mk("div", { position: "absolute", left: 13 * k + "px", top: 12 * k + "px" }, rail, svg("menu", 18 * k));
    S.mk("div", { position: "absolute", left: 9 * k + "px", top: 70 * k + "px", width: 26 * k + "px", height: 26 * k + "px", borderRadius: "50%", background: "#e6e9ee", display: "flex", alignItems: "center", justifyContent: "center" }, rail, svg("plus", 15 * k));
    ["help", "hist", "gear"].forEach((n, i) => S.mk("div", { position: "absolute", left: 15 * k + "px", top: h - (80 - i * 24) * k + "px" }, rail, svg(n, 14 * k)));
    // 顶栏
    S.mk("div", { position: "absolute", left: 62 * k + "px", top: 11 * k + "px", font: `400 ${14 * k}px ${F}`, color: "#3c4043", whiteSpace: "nowrap" }, el, `${o.app || "律师普法"} <span style="font-size:${9 * k}px;vertical-align:${1.5 * k}px">▼</span>`);
    S.mk("div", { position: "absolute", right: 14 * k + "px", top: 10 * k + "px", width: 26 * k + "px", height: 26 * k + "px", borderRadius: "50%", background: "linear-gradient(135deg,#b6c3d6,#8a9bb5)", boxShadow: `0 0 0 ${2 * k}px #fff, 0 0 0 ${3 * k}px #e3e6ea`, font: `500 ${12 * k}px ${F}`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }, el, o.avatar || "缪");
    // 问候
    const gx = 226 * k;
    const greet = S.mk("div", { position: "absolute", left: gx + "px", top: 70 * k + "px", font: `500 ${34 * k}px ${F}`, whiteSpace: "nowrap", background: "linear-gradient(90deg,#b5508f 0%,#8d63cf 45%,#4f7fe6 75%)", WebkitBackgroundClip: "text", color: "transparent", letterSpacing: `${-0.3 * k}px` }, el, o.greet || "你好。");
    const sub = S.mk("div", { position: "absolute", left: gx + "px", top: 114 * k + "px", font: `400 ${34 * k}px ${F}`, whiteSpace: "nowrap", color: "#c4c7c5", letterSpacing: `${-0.3 * k}px` }, el, o.sub || "今天想弄清楚什么？");
    // 四张建议卡
    const items = o.cards || [["公司突然让我明天别来，合法吗？", "doc"], ["帮我算算能拿多少经济补偿", "calc"], ["仲裁前要准备哪些证据？", "bulb"], ["帮我写一份解除通知回复", "pen"]];
    const cards = items.map(([t, icn], i) => {
      const c = S.mk("div", { position: "absolute", left: gx + i * 139 * k + "px", top: 196 * k + "px", width: 131 * k + "px", height: 131 * k + "px", borderRadius: 10 * k + "px", background: "#f0f3f7", boxSizing: "border-box", padding: `${12 * k}px ${12 * k}px`, font: `400 ${11.5 * k}px/${1.5} ${F}`, color: "#1f1f1f" }, el, t);
      S.mk("div", { position: "absolute", right: 10 * k + "px", bottom: 10 * k + "px", width: 24 * k + "px", height: 24 * k + "px", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }, c, svg(icn, 14 * k));
      return c;
    });
    // 输入框
    const input = S.mk("div", { position: "absolute", left: gx + "px", top: h - 72 * k + "px", width: 548 * k + "px", height: 38 * k + "px", borderRadius: 24 * k + "px", background: "#f0f3f7", display: "flex", alignItems: "center", paddingLeft: 16 * k + "px", boxSizing: "border-box", font: `400 ${11.5 * k}px ${F}`, color: "#80868b" }, el);
    const inputTx = S.mk("span", { flex: "1", whiteSpace: "nowrap", overflow: "hidden" }, input, o.placeholder || "在这里输入问题");
    S.mk("div", { marginRight: 18 * k + "px" }, input, svg("img", 14 * k)); S.mk("div", { marginRight: 14 * k + "px" }, input, svg("mic", 14 * k));
    S.mk("div", { position: "absolute", left: gx + 274 * k + "px", top: h - 26 * k + "px", transform: "translateX(-50%)", font: `400 ${8 * k}px ${F}`, color: "#5f6368", whiteSpace: "nowrap" }, el, `内容仅供普法参考，具体以法律原文和律师意见为准。<span style="text-decoration:underline">隐私说明</span>`);
    return { el, greet, sub, cards, input, inputTx, w, h, k };
  }
  return { appWindow, svg };
})();
