// gem-elements.js — 「Gem 系列」元件本体（由 scripts/import-gem.py 生成）。
// 每个元件：def(id, 名称, "", 时长, 深浅(0 浅 / 1 深 / "L2D" 浅变深), make(K) → render(τ, setDark, setStat))。
// 画面上的文字都写成 K.T(序号, "原文")：剧本里的 texts 数组按序号替换，没给的保持原文。
// — 25 个元件，每个都
// 每个元件：{ id, name, src, dur, dark, make(K) → render(τ) }。τ 是元件内的时间（秒）。dark：0 浅 / 1 深 / "L2D" 浅变深。
function gemElements() {
  const { C, E, seg, lerp, clamp, spring, rng, mix, ramp, rgba, FONT, NUM, MONO } = Gem; const SOFTF = (x) => x * x * (3 - 2 * x);
  const px = (v) => v + "px";
  const L = [];
  const def = (id, name, src, dur, dark, make) => L.push({ id, name, src, dur, dark, make });

  // ============ 浅色 ============
  def(1, "开场光标", "", 4.2, 0, (K) => {
    const { mk, u, CX, CY, P } = K, box = mk("div", { position: "absolute", display: "flex", alignItems: "center", whiteSpace: "nowrap" }, K.stage);
    const txt = K.T(0, "这是一份合同"), fs = (P ? 104 : 120) * u, sp = [...txt].map((c, i) => mk("span", { fontSize: px(fs), fontWeight: 500, color: C.ink, letterSpacing: px(2 * u), display: "none" }, box, c));
    const caret = mk("div", { width: px(14 * u), height: px(fs * 1.05), borderRadius: px(8 * u), marginLeft: px(10 * u) }, box);
    return (t) => {
      const n = Math.floor(clamp((t - 1.9) / 0.16, 0, txt.length));
      sp.forEach((s, i) => { s.style.display = i < n ? "inline" : "none"; s.style.color = i >= 4 ? ramp(C.blue, (i - 4) / 2 * 0.6) : C.ink; });
      const ci = Math.floor(t / 0.42) % 4, col = t < 1.9 ? C.goo[ci] : C.blue[0], pulse = t < 1.9 ? 1 + 0.12 * Math.sin(t * 15) : 1;
      caret.style.background = col; caret.style.boxShadow = `0 0 ${36 * u}px ${12 * u}px ${rgba(col.startsWith("#") ? col : "#4796e3", 0.35)}`;
      caret.style.opacity = t > 1.9 && n >= txt.length ? String(Math.floor(t * 2.2) % 2) : "1"; caret.style.transform = `scaleY(${pulse})`;
      const z = lerp(1.35, 1, E.out(seg(t, 1.9, 3.2)));
      box.style.left = px(CX); box.style.top = px(CY); box.style.transform = `translate(-50%,-50%) scale(${z})`;
    };
  });

  def(2, "逐词显现", "", 3.8, 0, (K) => {
    const { mk, u, CX, CY, P } = K, list = [K.T(0, "先看清"), K.T(1, "事实，"), K.T(2, "再讲"), K.T(3, "道理")], fs = (P ? 104 : 112) * u;
    const w = K.words(K.stage, list, { fontSize: px(fs), fontWeight: 300, letterSpacing: px(3 * u) });
    w.sp.forEach((s, i) => (s.style.color = ramp(C.blue, i / (list.length - 1) * 0.75)));
    return (t) => {
      K.center(w.box);
      w.sp.forEach((s, i) => { const k = E.out(seg(t, 0.3 + i * 0.32, 0.9 + i * 0.32)), out = seg(t, 3.0 + i * 0.06, 3.6); s.style.opacity = String(k * (1 - out)); s.style.filter = `blur(${(1 - k) * 14 * u + out * 10 * u}px)`; s.style.transform = `translateX(${(1 - k) * -16 * u}px)`; });
    };
  });

  def(3, "字母波浪入场", "", 3.6, 0, (K) => {
    const { u, P } = K, str = K.T(0, "你以为签字只是走个流程"), fs = (P ? 84 : 96) * u, c = K.chars(K.stage, str, { fontSize: px(fs), fontWeight: 400, color: C.ink });
    return (t) => {
      K.center(c.box);
      c.sp.forEach((s, i) => { const p = E.out(seg(t, 0.2 + i * 0.07, 0.95 + i * 0.07)), y = -Math.sin(Math.PI * p) * 46 * u + (1 - p) * 30 * u, out = seg(t, 3.0, 3.5);
        s.style.opacity = String(Math.min(1, p * 1.6) * (1 - out)); s.style.transform = `translateY(${y}px) rotate(${(1 - p) * -10}deg)`; s.style.color = mix(C.gem[1], C.ink, clamp(p * 1.3)); s.style.filter = `blur(${out * 8 * u}px)`; });
    };
  });

  def(4, "选中高亮", "", 3.6, 0, (K) => {
    const { mk, u, P } = K, fs = (P ? 100 : 112) * u, box = mk("div", { position: "absolute", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontSize: px(fs), fontWeight: 400 }, K.stage);
    mk("span", { color: C.ink, marginRight: px(18 * u) }, box, K.T(0, "关键在"));
    const kw = mk("span", { position: "relative", padding: `0 ${10 * u}px` }, box); const hl = mk("span", { position: "absolute", left: "0", top: "8%", bottom: "4%", right: "0", transformOrigin: "0 50%", borderRadius: px(6 * u) }, kw); const kt = mk("span", { position: "relative" }, kw, K.T(1, "违约金"));
    const caret = mk("div", { width: px(6 * u), height: px(fs), background: C.blue[0], marginLeft: px(6 * u) }, box);
    return (t) => {
      K.center(box); const s = E.inOut(seg(t, 0.5, 1.1)), off = seg(t, 2.0, 2.4), hue = seg(t, 0.5, 2.0);
      hl.style.transform = `scaleX(${s})`; hl.style.background = `linear-gradient(90deg, ${mix(C.gem[2], C.gem[0], hue)}, ${mix(C.gem[1], C.gem[0], hue)})`; hl.style.opacity = String(1 - off);
      kt.style.color = s > 0.6 && off < 0.5 ? "#fff" : off >= 0.5 ? C.blue[0] : C.ink;
      caret.style.opacity = t > 2.2 ? String(Math.floor(t * 2.4) % 2) : "0"; box.style.opacity = String(1 - seg(t, 3.2, 3.6));
    };
  });

  def(5, "字散开 · 重组", "", 4.4, 0, (K) => {
    const { u, P } = K, fs = (P ? 112 : 124) * u, A = K.chars(K.stage, K.T(0, "写借条"), { fontSize: px(fs), fontWeight: 400, color: C.ink }), B = K.chars(K.stage, K.T(1, "写清还款日期"), { fontSize: px(fs), fontWeight: 400 });
    const R = rng(5), ra = A.sp.map(() => [(R() - 0.5) * 1400, (R() - 0.5) * 900, -200 + R() * 900, (R() - 0.5) * 120]), rb = B.sp.map(() => [(R() - 0.5) * 1400, (R() - 0.5) * 900, -300 + R() * 1000, (R() - 0.5) * 120]);
    A.box.style.transformStyle = B.box.style.transformStyle = "preserve-3d";
    return (t) => {
      K.center(A.box); K.center(B.box);
      A.sp.forEach((s, i) => { const k = E.in(seg(t, 1.0 + i * 0.05, 1.8 + i * 0.05)), r = ra[i]; s.style.transform = `translate3d(${r[0] * k * u}px,${r[1] * k * u}px,${r[2] * k * u}px) rotate(${r[3] * k}deg)`; s.style.opacity = String(1 - seg(k, 0.5, 1)); s.style.filter = `blur(${k * 10 * u}px)`; s.style.color = mix(C.ink, C.gem[i % 3], k); });
      B.sp.forEach((s, i) => { const k = 1 - E.out(seg(t, 1.6 + i * 0.07, 2.7 + i * 0.07)), r = rb[i]; s.style.transform = `translate3d(${r[0] * k * u}px,${r[1] * k * u}px,${r[2] * k * u}px) rotate(${r[3] * k}deg)`; s.style.opacity = String(seg(1 - k, 0, 0.5) * (1 - seg(t, 4.0, 4.4))); s.style.filter = `blur(${k * 12 * u}px)`; s.style.color = i >= 2 && i <= 3 ? ramp(C.blue, 0.1) : mix(C.gem[i % 3], C.ink, 1 - k); });
    };
  });

  def(6, "词云聚焦", "", 4.4, 0, (K) => {
    const { mk, u, P, W, H } = K, R = rng(9), list = [K.T(0, "合同"), K.T(1, "时效"), K.T(2, "管辖"), K.T(3, "违约"), K.T(4, "证据"), K.T(5, "调解"), K.T(6, "仲裁"), K.T(7, "赔偿"), K.T(8, "解除"), K.T(9, "工资"), K.T(10, "加班"), K.T(11, "录音"), K.T(12, "转账"), K.T(13, "聊天记录"), K.T(14, "公证"), K.T(15, "上诉")];
    const items = list.map((w) => ({ w, x: (R() - 0.5) * W * 0.95, y: (R() - 0.5) * H * 0.8, z: -1800 + R() * 1700, c: [C.gem[0], C.gem[1], C.gem[2], C.blue[1]][Math.floor(R() * 4)] }));
    items.push({ w: K.T(16, "举证责任"), x: 0, y: 0, z: -2600, c: C.ink, key: true });
    const els = items.map((it) => mk("div", { position: "absolute", left: "50%", top: "50%", whiteSpace: "nowrap", fontSize: px((it.key ? 124 : 84) * u), fontWeight: it.key ? 500 : 400, color: it.c }, K.stage, it.w));
    return (t) => {
      const dolly = E.inOut(seg(t, 0, 3.4)) * 2550;                    // 相机往前推，焦点落在“举证责任”上
      items.forEach((it, i) => { const z = it.z + dolly, blur = Math.abs(z - (-50)) * 0.012 * u, a = clamp((z + 2600) / 500) * (it.key ? 1 : 1 - seg(t, 3.0, 3.8) * 0.8);
        els[i].style.transform = `translate(-50%,-50%) translate3d(${it.x * u}px,${it.y * u}px,${z * u}px)`; els[i].style.filter = `blur(${Math.min(blur, 22 * u)}px)`; els[i].style.opacity = String(a * (1 - seg(t, 4.0, 4.4))); });
    };
  });

  def(7, "文字墙", "", 3.8, 0, (K) => {
    const { mk, u, P, W } = K, rows = 9, per = 5, fs = (P ? 64 : 66) * u, wall = mk("div", { position: "absolute", left: "50%", top: "50%", transformStyle: "preserve-3d" }, K.stage), cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < per; c++) cells.push({ r, c, e: mk("div", { position: "absolute", whiteSpace: "nowrap", fontSize: px(fs), fontWeight: 400 }, wall, K.T(0, "每一个条款都有后果")) });
    return (t) => {
      wall.style.transform = `translate(-50%,-50%) rotateX(${12 - 6 * seg(t, 0, 3.8)}deg) scale(${1.06 - 0.06 * E.out(seg(t, 0, 3.8))})`;
      const cw = fs * 10.4, rh = fs * 1.55;
      cells.forEach(({ r, c, e }) => { const dr = r - (rows - 1) / 2, sh = (r % 2 ? 0.5 : 0) * cw + t * (r % 2 ? 26 : -26) * u, x = (c - (per - 1) / 2) * cw + sh, y = dr * rh, d = Math.hypot(x / (cw * 1.1), dr / 1.2), key = r === 4 && c === 2;
        e.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; e.style.color = key ? C.ink : ramp(C.blue, clamp(0.25 + d * 0.3)); e.style.fontWeight = key ? 500 : 300;
        e.style.opacity = String((key ? 1 : clamp(1 - d * 0.32)) * seg(t, 0, 0.5) * (1 - seg(t, 3.4, 3.8))); e.style.filter = `blur(${key ? 0 : Math.min(d * 2.6, 7) * u}px)`; });
    };
  });

  def(8, "槽位换词", "", 3.8, 0, (K) => {
    const { mk, u, P } = K, fs = (P ? 96 : 112) * u, box = mk("div", { position: "absolute", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontSize: px(fs), fontWeight: 400 }, K.stage);
    mk("span", { color: C.ink, marginRight: px(22 * u) }, box, K.T(0, "法律保护"));
    const slot = mk("span", { position: "relative", display: "inline-block", width: px(fs * 4.1), height: px(fs * 1.3), overflow: "visible" }, box);
    const ws = [K.T(1, "劳动者"), K.T(2, "消费者"), K.T(3, "租客"), K.T(4, "每一个人")].map((w, i) => mk("span", { position: "absolute", left: "0", top: "50%", whiteSpace: "nowrap", color: i === 3 ? C.blue[0] : C.ink, fontWeight: i === 3 ? 500 : 400 }, slot, w));
    return (t) => {
      K.center(box, K.CX - fs * 0.2);
      ws.forEach((e, i) => { const a = 0.3 + i * 0.62, k_in = E.out(seg(t, a, a + 0.32)), k_out = i < 3 ? E.in(seg(t, a + 0.62, a + 0.86)) : 0;
        const y = (1 - k_in) * 70 * u - k_out * 70 * u, v = (1 - k_in) + k_out;
        e.style.transform = `translateY(-50%) translateY(${y}px) scaleY(${1 + v * 0.6})`; e.style.opacity = String(k_in * (1 - k_out)); e.style.filter = `blur(${v * 9 * u}px)`; });
      box.style.opacity = String(seg(t, 0, 0.3) * (1 - seg(t, 3.4, 3.8)));
    };
  });

  def(9, "输入框 · 彩色光晕", "", 4.8, 0, (K) => {
    const { mk, u, P, W } = K, pw = (P ? 900 : 1000) * u, ph = 150 * u, wrap = mk("div", { position: "absolute", width: px(pw), height: px(ph) }, K.stage);
    const glow = mk("div", { position: "absolute", inset: px(-10 * u), borderRadius: px(ph), filter: `blur(${22 * u}px)` }, wrap);
    const ring = mk("div", { position: "absolute", inset: px(-3 * u), borderRadius: px(ph) }, wrap);
    const pill = mk("div", { position: "absolute", inset: "0", borderRadius: px(ph), background: "#fff", boxShadow: `0 ${10 * u}px ${40 * u}px rgba(40,50,90,.12)`, display: "flex", alignItems: "center", padding: `0 ${50 * u}px`, fontSize: px(52 * u), color: C.ink, whiteSpace: "nowrap" }, wrap);
    const q = K.T(0, "被公司辞退了，能拿多少补偿？"), tx = mk("span", {}, pill), car = mk("span", { display: "inline-block", width: px(4 * u), height: px(52 * u), background: C.blue[0], marginLeft: px(4 * u) }, pill);
    const btn = mk("div", { position: "absolute", right: px(28 * u), top: "50%", width: px(96 * u), height: px(96 * u), borderRadius: "50%", background: C.blue[0], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: px(48 * u) }, pill, "↑");
    const rip = mk("div", { position: "absolute", right: px(28 * u), top: "50%", width: px(96 * u), height: px(96 * u), borderRadius: "50%", border: `${3 * u}px solid ${C.blue[1]}` }, wrap);
    if (P) pill.style.fontSize = px(44 * u);
    return (t) => {
      const n = Math.floor(clamp((t - 0.5) / 0.11, 0, q.length)); tx.textContent = q.slice(0, n); car.style.opacity = String(Math.floor(t * 2.4) % 2 || n < q.length ? 1 : 0);
      const a = t * 90, cg = `conic-gradient(from ${a}deg, ${C.goo[0]}, ${C.goo[1]}, ${C.goo[2]}, ${C.goo[3]}, ${C.goo[0]})`;
      glow.style.background = cg; ring.style.background = cg; glow.style.opacity = String(0.55 * seg(t, 0.2, 0.8)); ring.style.opacity = String(0.9 * seg(t, 0.2, 0.8));
      const z = lerp(1.25, 1, E.inOut(seg(t, 0.4, 3.4))), press = t > 3.7 ? 1 - 0.12 * Math.exp(-(t - 3.7) * 10) * Math.sin(Math.min(Math.PI, (t - 3.7) * 18)) : 1;
      K.center(wrap); wrap.style.transform = `translate(-50%,-50%) scale(${z}) rotateX(${(1 - z) * -40}deg)`;
      btn.style.transform = `translateY(-50%) scale(${press})`; const rp = seg(t, 3.7, 4.4); rip.style.transform = `translateY(-50%) scale(${1 + rp * 1.8})`; rip.style.opacity = String(rp > 0 && rp < 1 ? 1 - rp : 0);
      wrap.style.opacity = String(1 - seg(t, 4.4, 4.8));
    };
  });

  def(10, "倾斜界面 · 景深", "", 4.6, 0, (K) => {
    const { mk, u, P } = K, w = 1300 * u, h = 860 * u, plane = mk("div", { position: "absolute", left: "50%", top: "50%", width: px(w), height: px(h), background: "#fff", borderRadius: px(26 * u), boxShadow: `0 ${40 * u}px ${120 * u}px rgba(60,70,130,.18)`, padding: px(60 * u), boxSizing: "border-box", color: C.ink }, K.stage);
    plane.innerHTML = `<div style="font-size:${46 * u}px;font-weight:500;margin-bottom:${30 * u}px">${K.T(0, K.T(3, "劳动合同解除协议"))}</div>` + [1, 0.9, 0.95, 0.7].map((k) => `<div style="height:${16 * u}px;width:${k * 100}%;background:#e8eaf0;border-radius:${8 * u}px;margin:${22 * u}px 0"></div>`).join("") +
      `<div id="hl" style="position:relative;margin:${34 * u}px 0;padding:${20 * u}px ${26 * u}px;border-radius:${14 * u}px;font-size:${40 * u}px;display:flex;justify-content:space-between"><span>${K.T(1, K.T(4, "经济补偿"))}</span><span style="font-family:${NUM};font-weight:500">${K.T(2, K.T(5, "N 个月工资"))}</span></div>` +
      [0.85, 1, 0.6].map((k) => `<div style="height:${16 * u}px;width:${k * 100}%;background:#e8eaf0;border-radius:${8 * u}px;margin:${22 * u}px 0"></div>`).join("");
    const hl = plane.querySelector("#hl"), fog = mk("div", { position: "absolute", inset: "0", background: `linear-gradient(${P ? 180 : 120}deg, ${C.paper} 0%, rgba(251,251,253,0) 30%, rgba(251,251,253,0) 70%, ${C.paper} 100%)` }, K.stage);
    const cur = mk("div", { position: "absolute", left: "0", top: "0", width: "0", height: "0", borderLeft: `${16 * u}px solid transparent`, borderRight: `${16 * u}px solid transparent`, borderBottom: `${34 * u}px solid ${C.ink}` }, plane);
    return (t) => {
      const k = E.inOut(seg(t, 0, 4.6)), rz = lerp(-34, -26, k), rx = lerp(52, 44, k), sc = (P ? 0.95 : 1.05) * lerp(1, 1.12, k);
      plane.style.transform = `translate(-50%,-50%) translate(${lerp(120, -60, k) * u}px,${lerp(80, -30, k) * u}px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${sc})`;
      const hk = E.out(seg(t, 1.6, 2.3)); hl.style.background = `linear-gradient(90deg, ${rgba(C.gem[0], 0.16 * hk)}, ${rgba(C.gem[1], 0.12 * hk)})`; hl.style.boxShadow = `inset 0 0 0 ${2 * u}px ${rgba(C.blue[1], 0.6 * hk)}`;
      const cx = lerp(900, 640, E.inOut(seg(t, 0.6, 1.6))) * u, cy = lerp(700, 520, E.inOut(seg(t, 0.6, 1.6))) * u; cur.style.transform = `translate(${cx}px,${cy}px) rotate(-25deg)`;
      plane.style.opacity = fog.style.opacity = String(seg(t, 0, 0.4) * (1 - seg(t, 4.2, 4.6)));
    };
  });

  def(11, "数据点成环", "", 4.8, 0, (K) => {
    const { u, W, H, CX, CY, fxx } = K, R = rng(11), N = 260, pts = Array.from({ length: N }, (_, i) => ({ a: R() * Math.PI * 2, r: 0.82 + R() * 0.5 * (R() < 0.6 ? 0.08 : 1), x: (R() - 0.5) * W * 1.2, y: (R() - 0.5) * H * 1.2, z: R(), d: R() * 0.6 }));
    const big = Array.from({ length: 14 }, () => ({ x: (R() - 0.5) * W, y: (R() - 0.5) * H * 0.8, s: 10 + R() * 30, z: R() }));
    return (t) => {
      const Rr = Math.min(W, H) * 0.3, gather = E.inOut(seg(t, 1.0, 2.6)), out = seg(t, 4.3, 4.8);
      big.forEach((b, i) => { const k = 1 - seg(t, 0.9, 1.6), col = ramp([C.gem[0], C.gem[1], "#c0164a"], i / 13); fxx.globalAlpha = k * (1 - out); fxx.filter = `blur(${(b.z * 14) * u}px)`; fxx.fillStyle = col; fxx.beginPath(); fxx.arc(CX + b.x + Math.sin(t + i) * 30 * u, CY + b.y - t * 40 * u * (1 + b.z), b.s * u * (1 + b.z), 0, 7); fxx.fill(); });
      fxx.filter = "none";
      pts.forEach((p, i) => { const g = clamp((gather - p.d * 0.4) / 0.6), inner = p.r < 0.92, rr = Rr * (inner ? 1 + (p.r - 0.86) * 0.9 : p.r);
        const tx = CX + Math.cos(p.a + t * (inner ? 0.25 : 0.08)) * rr, ty = CY + Math.sin(p.a + t * (inner ? 0.25 : 0.08)) * rr, x = lerp(CX + p.x, tx, E.out(g)), y = lerp(CY + p.y, ty, E.out(g));
        fxx.globalAlpha = seg(t, 0.8, 1.4) * (1 - out) * (inner ? 1 : 0.7); fxx.fillStyle = inner ? "#c4102e" : ramp([C.gem[0], C.gem[1], "#c4102e"], p.z); fxx.beginPath(); fxx.arc(x, y, (inner ? 6 : 4.5) * u * (1 + (1 - g) * p.z * 2), 0, 7); fxx.fill(); });
      fxx.globalAlpha = seg(t, 2.2, 2.8) * (1 - out); fxx.strokeStyle = rgba(C.gem[1], 0.7); fxx.lineWidth = 2.5 * u; fxx.beginPath(); fxx.arc(CX, CY, Rr * 1.42, 0, 7); fxx.stroke();
      const na = t * 1.1; fxx.strokeStyle = C.ink; fxx.lineWidth = 4 * u; fxx.beginPath(); fxx.moveTo(CX, CY); fxx.lineTo(CX + Math.cos(na) * Rr * 0.8 * seg(t, 2.4, 2.9), CY + Math.sin(na) * Rr * 0.8 * seg(t, 2.4, 2.9)); fxx.stroke(); fxx.globalAlpha = 1;
    };
  });

  def(12, "方案对比卡", "", 4.6, 0, (K) => {
    const { mk, u, P } = K, cw = (P ? 490 : 620) * u, gap = 40 * u, box = mk("div", { position: "absolute", display: "flex", gap: px(gap) }, K.stage);
    const card = (tag, name, rows) => { const c = mk("div", { width: px(cw), background: "#fff", border: `${2 * u}px solid #e3e6ef`, borderRadius: px(26 * u), padding: px(34 * u), boxSizing: "border-box", boxShadow: `0 ${16 * u}px ${50 * u}px rgba(60,70,130,.10)` }, box);
      mk("div", { display: "flex", alignItems: "center", gap: px(14 * u), fontSize: px(42 * u), color: C.blue[0], fontWeight: 500, marginBottom: px(26 * u) }, c, `<span style="background:${C.blue[0]};color:#fff;border-radius:${8 * u}px;padding:${2 * u}px ${12 * u}px;font-family:${NUM}">${tag}</span>${name}`);
      const vals = rows.map(([k, v, unit]) => { const r = mk("div", { display: "flex", justifyContent: "space-between", fontSize: px(38 * u), color: C.sub, padding: `${16 * u}px 0`, borderBottom: `${1.5 * u}px solid #eef0f5` }, c); mk("span", {}, r, k); const s = mk("span", { fontFamily: NUM, color: C.ink, fontWeight: 500 }, r); return { s, v, unit }; });
      return { c, vals }; };
    const A = card("A", K.T(0, "协商解除"), [[K.T(1, "月工资"), 8000, K.T(2, " 元")], [K.T(3, "工作年限"), 3, K.T(4, " 年")], [K.T(5, "经济补偿"), 24000, K.T(6, " 元")]]), B = card("B", K.T(7, "违法解除"), [[K.T(8, "月工资"), 8000, K.T(9, " 元")], [K.T(10, "工作年限"), 3, K.T(11, " 年")], [K.T(12, "赔偿金"), 48000, K.T(13, " 元")]]);
    return (t) => {
      K.center(box);
      [A, B].forEach((X, j) => { const k = E.outBack(seg(t, 0.2 + j * 0.18, 0.9 + j * 0.18)); X.c.style.transform = `translateY(${(1 - k) * 80 * u}px)`; X.c.style.opacity = String(seg(t, 0.2 + j * 0.18, 0.6 + j * 0.18) * (1 - seg(t, 4.2, 4.6)));
        X.vals.forEach((r, i) => { const k2 = E.outExpo(seg(t, 1.0 + i * 0.35 + j * 0.15, 2.0 + i * 0.35 + j * 0.15)); r.s.textContent = Math.round(r.v * k2).toLocaleString("en-US") + r.unit; if (i === 2) r.s.style.color = j ? C.gem[2] : C.blue[0]; }); });
    };
  });

  // ============ 浅 → 深 ============
  def(13, "变暗 · 网格 · 词语重组", "", 5.6, "L2D", (K) => {
    const { mk, u, P, W, H, CX, CY, fx2x } = K, pw = (P ? 880 : 980) * u, ph = 140 * u, pill = mk("div", { position: "absolute", width: px(pw), height: px(ph), borderRadius: px(30 * u), display: "flex", alignItems: "center", padding: `0 ${46 * u}px`, boxSizing: "border-box", fontSize: px((P ? 48 : 52) * u), whiteSpace: "nowrap" }, K.stage);
    const qw = [K.T(0, "举证"), K.T(1, "责任"), K.T(2, "到底"), K.T(3, "在谁？")], qs = qw.map((w) => mk("span", { display: "inline-block", marginRight: px(10 * u) }, pill, w));
    const R = rng(13), fly = qw.map(() => [(R() - 0.5) * 900, (R() - 0.5) * 600, R() * 400]);
    const hw = [K.T(4, "谁主张，"), K.T(5, "谁举证")], fs = (P ? 110 : 124) * u, hd = K.words(K.stage, hw, { fontSize: px(fs), fontWeight: 300, letterSpacing: px(4 * u) }), hfly = hw.map(() => [(R() - 0.5) * 1000, (R() - 0.5) * 700, -600 + R() * 400]);
    hd.sp.forEach((s, i) => (s.style.color = ramp(C.blueD, i * 0.5)));
    return (t, setDark) => {
      const d = E.inOut(seg(t, 0.6, 1.5)); setDark(d);
      K.center(pill); pill.style.background = mix("#ffffff", "#1d1e24", d); pill.style.color = mix(C.ink, C.inkD, d); pill.style.boxShadow = `0 0 0 ${2 * u}px ${rgba(C.blue[1], d * 0.8)}, 0 ${14 * u}px ${50 * u}px rgba(0,0,0,${0.12 + d * 0.3})`;
      pill.style.opacity = String(seg(t, 0, 0.3) * (1 - seg(t, 2.1, 2.5)));
      qs.forEach((s, i) => { const k = E.in(seg(t, 2.0 + i * 0.06, 2.8 + i * 0.06)), f = fly[i]; s.style.transform = `translate3d(${f[0] * k * u}px,${f[1] * k * u}px,${f[2] * k * u}px)`; s.style.filter = `blur(${k * 8 * u}px)`; s.style.color = i < 2 && d > 0.5 ? C.blueD[0] : ""; });
      // 散开的词作为独立的字飘在空中（pill 淡出后由 fx 层继续）
      const sc = E.out(seg(t, 2.0, 2.9)), fade = 1 - seg(t, 3.0, 3.6);
      fx2x.font = `300 ${(P ? 48 : 52) * u}px ${FONT}`; fx2x.textAlign = "center"; fx2x.textBaseline = "middle";
      qw.forEach((w, i) => { const f = fly[i]; fx2x.globalAlpha = sc * fade * 0.8; fx2x.fillStyle = i < 2 ? C.blueD[0] : C.subD; fx2x.fillText(w, CX + (i - 1.5) * 150 * u + f[0] * sc * u * 0.9, CY + f[1] * sc * u * 0.9); });
      fx2x.globalAlpha = 1;
      // 细网格线扫进来
      const gk = seg(t, 1.3, 2.4), go = 1 - seg(t, 4.6, 5.6);
      for (let i = 0; i < 9; i++) { const x = W * (0.08 + i * 0.105) + Math.sin(i * 7) * 30 * u, p = E.out(seg(gk, i * 0.05, 0.5 + i * 0.05)); fx2x.globalAlpha = 0.5 * p * go; fx2x.strokeStyle = i % 3 ? C.hairD : rgba(C.blue[1], 0.55); fx2x.lineWidth = (i % 3 ? 1 : 1.6) * u; fx2x.beginPath(); fx2x.moveTo(x, 0); fx2x.lineTo(x, H * p); fx2x.stroke(); }
      for (let j = 0; j < 4; j++) { const y = H * (0.22 + j * 0.19), p = E.out(seg(gk, 0.2 + j * 0.08, 0.8 + j * 0.08)); fx2x.globalAlpha = 0.45 * p * go; fx2x.strokeStyle = C.hairD; fx2x.lineWidth = 1 * u; fx2x.beginPath(); fx2x.moveTo(W * (1 - p), y); fx2x.lineTo(W, y); fx2x.stroke(); }
      fx2x.globalAlpha = 1;
      K.center(hd.box);
      hd.sp.forEach((s, i) => { const k = 1 - E.out(seg(t, 2.6 + i * 0.25, 3.8 + i * 0.25)), f = hfly[i]; s.style.transform = `translate3d(${f[0] * k * u}px,${f[1] * k * u}px,${f[2] * k * u}px)`; s.style.opacity = String((1 - seg(k, 0.6, 1)) * (1 - seg(t, 5.1, 5.6))); s.style.filter = `blur(${k * 14 * u}px)`; });
      // 标题下面一条亮线
      const lk = E.inOut(seg(t, 3.8, 4.6)); fx2x.globalAlpha = lk * (1 - seg(t, 5.1, 5.6)); const lg = fx2x.createLinearGradient(CX - W * 0.4, 0, CX + W * 0.4, 0); lg.addColorStop(0, "rgba(138,180,248,0)"); lg.addColorStop(0.5, C.blueD[0]); lg.addColorStop(1, "rgba(138,180,248,0)");
      fx2x.strokeStyle = lg; fx2x.lineWidth = 2 * u; fx2x.beginPath(); fx2x.moveTo(CX - W * 0.4 * lk, CY + fs * 0.8); fx2x.lineTo(CX + W * 0.4 * lk, CY + fs * 0.8); fx2x.stroke(); fx2x.globalAlpha = 1;
    };
  });

  // ============ 深色 ============
  def(14, "卡片叠片展开", "", 4.6, 1, (K) => {
    const { mk, u, P } = K, cw = (P ? 440 : 500) * u, ch = cw * 0.66, deck = mk("div", { position: "absolute", left: "50%", top: "50%", transformStyle: "preserve-3d" }, K.stage);
    const labels = [K.T(0, "第 1 天"), K.T(1, "第 7 天"), K.T(2, "第 15 天"), K.T(3, "第 30 天"), K.T(4, "满 1 年")], cards = labels.map((l, i) => mk("div", { position: "absolute", width: px(cw), height: px(ch), left: px(-cw / 2), top: px(-ch / 2), borderRadius: px(22 * u), padding: px(28 * u), boxSizing: "border-box", color: "#fff", fontSize: px(42 * u), textAlign: "right", boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,.5)` }, deck,
      `${l}<div style="margin-top:${30 * u}px">${[0.9, 0.7, 0.8, 0.5].map((k) => `<div style="height:${10 * u}px;width:${k * 100}%;background:rgba(255,255,255,.35);border-radius:${5 * u}px;margin:${14 * u}px 0"></div>`).join("")}</div>`));
    return (t) => {
      deck.style.transform = `translate(-50%,-50%) rotateX(${lerp(8, 14, seg(t, 0, 4.6))}deg) rotateY(${lerp(-10, -28, E.inOut(seg(t, 0.8, 2.4)))}deg)`;
      const stack = E.out(seg(t, 0.6, 1.4)), fan = E.inOut(seg(t, 1.5, 2.7)), col = seg(t, 0.3, 0.9);
      cards.forEach((c, i) => { const j = labels.length - 1 - i, z = -j * lerp(14, 130, fan) * u * stack, x = j * lerp(0, (P ? 120 : 170), fan) * u, y = -j * lerp(0, (P ? 70 : 55), fan) * u;
        c.style.transform = `translate3d(${x}px,${y}px,${z}px)`; c.style.zIndex = String(10 - j);
        c.style.background = j === 0 ? `linear-gradient(135deg, ${mix("#2b2c31", C.gem[0], col)}, ${mix("#2b2c31", C.gem[1], col)})` : `linear-gradient(135deg, ${mix("#1d1e22", C.gem[0], fan * 0.9)}, ${mix("#1d1e22", C.gem[1], fan * 0.9)})`;
        c.style.opacity = String((j === 0 ? 1 : stack) * seg(t, 0, 0.3) * (1 - seg(t, 4.2, 4.6))); });
    };
  });

  def(15, "竖向焦点列表", "", 4.6, 1, (K) => {
    const { mk, u, P } = K, list = mk("div", { position: "absolute", left: "50%", top: "50%", width: px((P ? 1000 : 1200) * u) }, K.stage);
    const qs = [K.T(0, "问题 1：解除通知是书面的吗？"), K.T(1, "问题 2：有没有提前三十日通知？"), K.T(2, "问题 3：是否支付了经济补偿？"), K.T(3, "问题 4：有没有工会意见？")].map((q) => mk("div", { padding: `${30 * u}px ${36 * u}px`, borderRadius: px(26 * u), fontSize: px((P ? 50 : 54) * u), margin: `${18 * u}px 0`, whiteSpace: "nowrap" }, list, q.replace(/^(问题 \d：)/, "<b style='font-weight:500'>$1</b>")));
    return (t) => {
      const f = clamp((t - 0.6) / 1.0, 0, 3), idx = Math.round(f), step = 140 * u;
      list.style.transform = `translate(-50%,-50%) translateY(${(1.5 - f) * step * 0.9}px)`;
      qs.forEach((q, i) => { const d = Math.abs(i - f), on = clamp(1 - d); q.style.background = `rgba(43,44,50,${0.9 * on})`; q.style.color = mix(C.subD, C.inkD, on); q.style.opacity = String((0.3 + 0.7 * on) * seg(t, 0, 0.4) * (1 - seg(t, 4.2, 4.6))); q.style.filter = `blur(${clamp(d - 0.4) * 3.5 * u}px)`; q.style.transform = `scale(${0.94 + 0.06 * on})`; });
    };
  });

  def(16, "声波", "", 4.2, 1, (K) => {
    const { mk, u, W, H, CX, CY, fx2x, P } = K, pw = (P ? 420 : 460) * u, ph = 104 * u, pill = mk("div", { position: "absolute", width: px(pw), height: px(ph), borderRadius: px(ph), background: "linear-gradient(180deg,#ffffff,#dfe3ee)", boxShadow: `0 0 ${50 * u}px rgba(160,180,255,.45)`, display: "flex", alignItems: "center", gap: px(20 * u), padding: `0 ${34 * u}px`, boxSizing: "border-box", fontFamily: NUM, fontSize: px(28 * u), color: "#333" }, K.stage, `<b style="font-size:${34 * u}px">❚❚</b><span id="tc">0:00 / 8:34</span><span style="flex:1;height:${4 * u}px;background:#c9cdd8;border-radius:2px"></span>`);
    const tc = pill.querySelector("#tc");
    return (t) => {
      const slide = E.inOut(seg(t, 2.4, 3.6)), x0 = lerp(CX - (P ? 200 : 380) * u, -pw, slide); pill.style.left = px(x0 - pw / 2); pill.style.top = px(CY - ph / 2); pill.style.opacity = String(seg(t, 0, 0.3));
      tc.textContent = `0:0${Math.floor(t * 0.7)} / 8:34`;
      const sx = x0 + pw / 2 - 10 * u, grow = E.out(seg(t, 0.4, 2.6)), amp = lerp(10, (P ? 220 : 170), grow) * u, out = 1 - seg(t, 3.8, 4.2);
      for (const [lw, a, bl] of [[16, 0.35, 14], [5, 1, 0]]) {
        fx2x.globalAlpha = a * out; fx2x.filter = bl ? `blur(${bl * u}px)` : "none"; const g = fx2x.createLinearGradient(sx, 0, W, 0); g.addColorStop(0, "#c58af9"); g.addColorStop(0.5, "#8ab4f8"); g.addColorStop(1, "#4796e3");
        fx2x.strokeStyle = g; fx2x.lineWidth = lw * u; fx2x.lineCap = "round"; fx2x.beginPath();
        const len = (W - sx + 40 * u) * clamp(grow * 1.4);
        for (let x = 0; x <= len; x += 4 * u) { const e = clamp(x / (300 * u)), y = CY + Math.sin(x / (110 * u) - t * 6) * amp * e * (0.6 + 0.4 * Math.sin(x / (400 * u) + t)); x ? fx2x.lineTo(sx + x, y) : fx2x.moveTo(sx, y); }
        fx2x.stroke();
      }
      fx2x.filter = "none"; fx2x.globalAlpha = 1;
    };
  });

  def(17, "浮动玻璃按钮", "", 4.8, 1, (K) => {
    const { mk, u, P } = K, scene = mk("div", { position: "absolute", left: "50%", top: "50%", transformStyle: "preserve-3d" }, K.stage);
    const pw = 560 * u, ph = 760 * u, panel = mk("div", { position: "absolute", left: px(-pw / 2), top: px(-ph / 2), width: px(pw), height: px(ph), borderRadius: px(48 * u), background: "#17181c", boxShadow: `0 0 0 ${1.5 * u}px rgba(255,255,255,.08), 0 ${40 * u}px ${90 * u}px rgba(0,0,0,.6)` }, scene);
    const items = [[K.T(0, "证据"), "▣"], [K.T(1, "录音"), "◉"], [K.T(2, "聊天"), "✉"], [K.T(3, "合同"), "▤"]];
    const chips = items.map(([l, ic], i) => { const c = mk("div", { position: "absolute", width: px(200 * u), height: px(200 * u), left: px(-100 * u), top: px(-100 * u), borderRadius: px(64 * u), background: "linear-gradient(160deg,#2c2d33,#16171b)", boxShadow: `inset 0 0 0 ${1.5 * u}px rgba(255,255,255,.14), 0 ${30 * u}px ${60 * u}px rgba(0,0,0,.55)`, color: "#e9ecf3", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: px(10 * u), fontSize: px(38 * u) }, scene, `<span style="font-size:${48 * u}px;opacity:.9">${ic}</span>${l}`); return c; });
    const cap = mk("div", { position: "absolute", left: "50%", bottom: px((P ? 360 : 110) * u), transform: "translateX(-50%)", fontSize: px(52 * u), fontWeight: 300, color: C.inkD, whiteSpace: "nowrap" }, K.stage, K.T(4, "每一样，都能证明"));
    return (t) => {
      const tilt = E.inOut(seg(t, 0, 1.4)), lift = E.inOut(seg(t, 1.0, 2.2)), dive = E.inOut(seg(t, 2.2, 3.4));
      scene.style.transform = `translate(-50%,-50%) scale(${lerp(1, 1.9, dive)}) rotateX(${lerp(0, 50, tilt) * (1 - dive)}deg) rotateZ(${lerp(0, -30, tilt) * (1 - dive)}deg)`;
      panel.style.opacity = String(seg(t, 0, 0.3) * (1 - dive));
      chips.forEach((c, i) => { const gx = (i % 2 ? 1 : -1) * 130 * u, gy = (i < 2 ? -1 : 1) * 120 * u - 120 * u, fx = (i % 2 ? 1 : -1) * (P ? 150 : 190) * u, fy = (i < 2 ? -1 : 1) * (P ? 150 : 120) * u, z = lift * 160 * u * (1 - dive) + Math.sin(t * 1.3 + i) * 10 * u;
        const x = lerp(gx * 0.6, fx * 1.25, dive), y = lerp(gy * 0.6, fy * 1.2, dive), sc = lerp(0.55, 0.85, dive) * (1 + Math.sin(t * 1.1 + i * 2) * 0.02 * dive);
        c.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateZ(${(i % 2 ? 1 : -1) * 8 * dive + Math.sin(t + i) * 3 * dive}deg) rotateX(${-lerp(0, 50, tilt) * dive * 0}deg) scale(${sc})`;
        c.style.opacity = String(seg(t, 0.2, 0.5) * (1 - seg(t, 4.4, 4.8))); });
      cap.style.opacity = String(E.out(seg(t, 3.0, 3.6)) * (1 - seg(t, 4.4, 4.8))); cap.style.filter = `blur(${(1 - seg(t, 3.0, 3.6)) * 10 * u}px)`;
    };
  });

  def(18, "液态胶囊", "", 4.4, 1, (K) => {
    const { mk, u, CX, CY, fx2x, P } = K, cap = mk("div", { position: "absolute", left: "50%", top: px(CY - (P ? 330 : 250) * u), transform: "translateX(-50%)", textAlign: "center", fontSize: px((P ? 80 : 84) * u), fontWeight: 300, color: C.inkD, whiteSpace: "nowrap", lineHeight: 1.3 }, K.stage, K.T(0, "从打字，<br>到<span style='color:#8ab4f8'>说话</span>"));
    const btns = [-2, -1, 1, 2].map((k) => mk("div", { position: "absolute", width: px(78 * u), height: px(78 * u), borderRadius: "50%", background: "#25262b", color: "#ccd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: px(30 * u) }, K.stage, ["▢", "◫", "🎙", "✕"][k + 2 - (k > 0 ? 1 : 0)]));
    return (t) => {
      cap.style.opacity = String(seg(t, 0, 0.5) * (1 - seg(t, 4.0, 4.4)));
      const m = E.inOut(seg(t, 0.6, 1.6)), w = lerp(820, 300, m) * u, h = lerp(110, 140, m) * u, x = CX - w / 2, y = CY - h / 2 + 40 * u, r = h / 2;
      const c = fx2x; c.save(); c.globalAlpha = 1 - seg(t, 4.0, 4.4);
      c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = mix("#26272c", "#0b1030", m); c.fill(); c.clip();
      if (m > 0) for (let i = 0; i < 6; i++) { const bx = CX + Math.sin(t * (1.2 + i * 0.3) + i * 2) * w * 0.35, by = y + h * (0.55 + 0.25 * Math.sin(t * (1.7 + i * 0.2) + i)), br = (60 + 30 * Math.sin(t * 2 + i)) * u, g = c.createRadialGradient(bx, by, 0, bx, by, br); g.addColorStop(0, rgba(i % 2 ? "#4796e3" : "#2f6bff", 0.95 * m)); g.addColorStop(1, rgba("#2f6bff", 0)); c.fillStyle = g; c.fillRect(x, y, w, h); }
      const top = c.createLinearGradient(0, y, 0, y + h); top.addColorStop(0, "rgba(0,0,0,.55)"); top.addColorStop(0.45, "rgba(0,0,0,0)"); c.fillStyle = top; c.fillRect(x, y, w, h);
      if (m < 1) { c.globalAlpha *= 1 - m; c.fillStyle = "#9aa0ae"; c.font = `${36 * u}px ${FONT}`; c.textBaseline = "middle"; c.fillText(K.T(1, "＋　说给我听…"), x + 40 * u, y + h / 2); }
      c.restore(); c.save(); c.globalAlpha = 0.7 * m * (1 - seg(t, 4.0, 4.4)); c.strokeStyle = rgba("#7fd0ff", 0.5); c.lineWidth = 2 * u; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); c.restore();
      btns.forEach((b, i) => { const k = [-2, -1, 1, 2][i], s = E.outBack(seg(t, 1.3 + Math.abs(k) * 0.1, 1.9 + Math.abs(k) * 0.1)), bx = CX + Math.sign(k) * (w / 2 + (Math.abs(k) - 0.5) * 100 * u + 10 * u);
        b.style.left = px(bx - 39 * u); b.style.top = px(CY + 40 * u - 39 * u); b.style.transform = `scale(${s})`; b.style.opacity = String(seg(t, 1.3, 1.6) * (1 - seg(t, 4.0, 4.4))); });
    };
  });

  def(19, "霓虹描边卡", "", 4.6, 1, (K) => {
    const { mk, u, P } = K, wrap = mk("div", { position: "absolute", left: "50%", top: "50%", transformStyle: "preserve-3d" }, K.stage), cw = (P ? 600 : 460) * u, ch = (P ? 260 : 380) * u;
    const data = [[K.T(0, "第一步"), K.T(1, "固定证据")], [K.T(2, "第二步"), K.T(3, "申请仲裁")], [K.T(4, "第三步"), K.T(5, "提起诉讼")]];
    const cards = data.map(([a, b], i) => mk("div", { position: "absolute", width: px(cw), height: px(ch), left: px(-cw / 2), top: px(-ch / 2), borderRadius: px(30 * u), background: "linear-gradient(180deg,#1c1d22,#121317)", padding: px(40 * u), boxSizing: "border-box" }, wrap,
      `<div style="font-size:${30 * u}px;color:${C.subD};letter-spacing:${4 * u}px">${a}</div><div style="font-size:${(P ? 60 : 56) * u}px;color:${C.inkD};font-weight:400;margin-top:${18 * u}px">${b}</div>`));
    return (t) => {
      wrap.style.transform = `translate(-50%,-50%) rotateX(${P ? 18 : 22}deg) rotateY(${P ? 0 : -18}deg) rotateZ(${P ? -6 : -4}deg)`;
      cards.forEach((c, i) => { const k = E.out(seg(t, 0.2 + i * 0.35, 1.1 + i * 0.35)), pos = P ? [0, (i - 1) * (ch + 40 * u)] : [(i - 1) * (cw + 40 * u), 0];
        c.style.transform = `translate3d(${pos[0]}px,${pos[1] + (1 - k) * 120 * u}px,${(1 - k) * -200 * u}px)`; c.style.opacity = String(k * (1 - seg(t, 4.2, 4.6)));
        const glow = 0.5 + 0.5 * Math.sin(t * 2 + i); c.style.boxShadow = `inset 0 ${-3 * u}px 0 ${rgba(C.gem[2], 0.6 + 0.3 * glow)}, inset 0 0 0 ${1.5 * u}px rgba(255,255,255,.08), 0 ${20 * u}px ${40 * u}px ${-10 * u}px ${rgba(C.gem[2], 0.35 * glow)}, 0 ${30 * u}px ${70 * u}px ${-20 * u}px ${rgba(C.gem[0], 0.45)}`; });
    };
  });

  def(20, "光环标题", "", 4.2, 1, (K) => {
    const { mk, u, CX, CY, fx2x, P } = K, fs = (P ? 120 : 140) * u, t1 = mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 500, whiteSpace: "nowrap", backgroundImage: `linear-gradient(180deg,#ffffff,#b9c4e0)`, WebkitBackgroundClip: "text", color: "transparent" }, K.stage, K.T(0, "第八十七条"));
    const sub = mk("div", { position: "absolute", fontSize: px(38 * u), color: C.subD, whiteSpace: "nowrap", letterSpacing: px(6 * u) }, K.stage, K.T(1, "违法解除 · 支付赔偿金"));
    return (t) => {
      K.center(t1); K.center(sub, CX, CY + fs * 0.95); const k = E.out(seg(t, 0.2, 1.0)); t1.style.opacity = String(k * (1 - seg(t, 3.8, 4.2))); t1.style.filter = `blur(${(1 - k) * 16 * u}px)`; t1.style.transform = `translate(-50%,-50%) scale(${lerp(1.12, 1, k)})`;
      sub.style.opacity = String(seg(t, 1.2, 1.8) * (1 - seg(t, 3.8, 4.2)));
      const R = (P ? 470 : 420) * u, draw = E.inOut(seg(t, 0.3, 1.6)), rot = t * 0.9, a0 = -Math.PI / 2 + rot;
      for (const [lw, al, bl] of [[22, 0.4, 18], [5, 1, 0]]) { fx2x.save(); fx2x.globalAlpha = al * (1 - seg(t, 3.8, 4.2)); fx2x.filter = bl ? `blur(${bl * u}px)` : "none"; const g = fx2x.createConicGradient(a0, CX, CY); g.addColorStop(0, "rgba(71,150,227,0)"); g.addColorStop(0.25, C.gem[0]); g.addColorStop(0.55, C.gem[1]); g.addColorStop(0.8, C.gem[2]); g.addColorStop(1, "rgba(202,102,115,0)");
        fx2x.strokeStyle = g; fx2x.lineWidth = lw * u; fx2x.lineCap = "round"; fx2x.beginPath(); fx2x.arc(CX, CY, R, a0, a0 + Math.PI * 2 * 0.86 * draw); fx2x.stroke(); fx2x.restore(); }
    };
  });

  def(21, "大数字页", "", 5.2, 1, (K) => {
    const { mk, u, P, W, H } = K, root = mk("div", { position: "absolute", inset: "0" }, K.stage);
    const big = mk("div", { position: "absolute", right: px((P ? -60 : 80) * u), bottom: px((P ? 120 : -40) * u), fontFamily: NUM, fontWeight: 800, fontSize: px((P ? 900 : 1000) * u), color: "rgba(255,255,255,.16)", lineHeight: 1, filter: `blur(${10 * u}px)` }, root, "2N");
    const x0 = (P ? 80 : 150) * u, pages = [[K.T(0, "02 — 违法解除"), "2N", K.T(1, "赔偿金是经济补偿的两倍"), K.T(2, "劳动合同法 第八十七条")], [K.T(3, "03 — 时效"), K.T(4, "1 年"), K.T(5, "劳动仲裁的申请时效"), K.T(6, "劳动争议调解仲裁法 第二十七条")]];
    const blocks = pages.map(([lab, num, cap, src]) => { const b = mk("div", { position: "absolute", left: px(x0), top: px((P ? 640 : 300) * u), color: "#fff" }, root);
      mk("div", { fontFamily: MONO, fontSize: px(24 * u), opacity: 0.75, letterSpacing: px(2 * u) }, b, lab); mk("div", { fontFamily: NUM, fontWeight: 800, fontSize: px((P ? 230 : 210) * u), lineHeight: 1.05, margin: `${10 * u}px 0`, fontStyle: "italic" }, b, num);
      mk("div", { fontSize: px(44 * u), fontWeight: 500 }, b, cap); mk("div", { fontSize: px(26 * u), opacity: 0.6, marginTop: px(16 * u) }, b, src); return b; });
    const dots = mk("div", { position: "absolute", left: px(x0), bottom: px((P ? 260 : 90) * u), display: "flex", gap: px(10 * u) }, root), ds = [0, 1, 2, 3].map(() => mk("div", { height: px(4 * u), width: px(54 * u), background: "rgba(255,255,255,.3)", borderRadius: px(2 * u) }, dots));
    mk("div", { position: "absolute", left: px(x0), top: px((P ? 150 : 60) * u), fontSize: px(26 * u), color: "rgba(255,255,255,.8)" }, root, K.T(7, "▴ 劳动争议 · 要点"));
    return (t, setDark, setStat) => {
      setStat(E.inOut(seg(t, 0, 0.5)) * (1 - E.inOut(seg(t, 4.7, 5.2))));
      root.style.opacity = String(seg(t, 0.2, 0.6) * (1 - seg(t, 4.7, 5.2)));
      big.style.transform = `translateX(${lerp(60, -20, E.out(seg(t, 0, 5)) ) * u}px)`;
      blocks.forEach((b, i) => { const a = i === 0 ? 0.3 : 2.6, k = E.out(seg(t, a, a + 0.6)), o = i === 0 ? seg(t, 2.3, 2.6) : 0; b.style.opacity = String(k * (1 - o)); b.style.transform = `translateY(${(1 - k) * 40 * u - o * 30 * u}px)`; b.style.filter = `blur(${(1 - k) * 8 * u + o * 8 * u}px)`; });
      ds.forEach((d, i) => (d.style.background = i === (t < 2.5 ? 1 : 2) ? "#fff" : "rgba(255,255,255,.3)"));
    };
  });

  def(22, "超空间", "", 3.8, 1, (K) => {
    const { mk, u, W, H, CX, CY, fxx } = K, R = rng(22), lines = Array.from({ length: 220 }, () => ({ a: R() * Math.PI * 2, s: R(), c: [C.gem[0], C.gem[1], "#ffffff", "#c58af9"][Math.floor(R() * 4)] }));
    const pill = mk("div", { position: "absolute", padding: `${26 * u}px ${56 * u}px`, borderRadius: px(80 * u), background: "#fff", color: C.blue[0], fontSize: px(64 * u), display: "flex", alignItems: "center", gap: px(18 * u), boxShadow: `0 0 ${80 * u}px rgba(160,140,255,.6)`, whiteSpace: "nowrap" }, K.stage, `<span style="color:${C.gem[0]}">▴</span>${K.T(0, K.T(1, "依法维权"))}`);
    return (t) => {
      const sp = E.inOut(seg(t, 0, 0.8)), out = 1 - seg(t, 3.4, 3.8), Rm = Math.hypot(W, H) * 0.6;
      lines.forEach((l) => { const ph = (l.s + t * (0.5 + l.s)) % 1, r0 = Rm * ph ** 2, r1 = r0 + Rm * 0.18 * ph * sp; fxx.globalAlpha = ph * 0.9 * out; fxx.strokeStyle = l.c; fxx.lineWidth = (1 + ph * 3) * u; fxx.beginPath(); fxx.moveTo(CX + Math.cos(l.a) * r0, CY + Math.sin(l.a) * r0); fxx.lineTo(CX + Math.cos(l.a) * r1, CY + Math.sin(l.a) * r1); fxx.stroke(); });
      fxx.globalAlpha = 1; K.center(pill); const k = E.outBack(seg(t, 0.4, 1.0)); pill.style.transform = `translate(-50%,-50%) scale(${k})`; pill.style.opacity = String(seg(t, 0.4, 0.6) * out);
    };
  });

  def(23, "星座胶囊 · 穿过光核", "", 5.0, 1, (K) => {
    const { mk, u, W, H, CX, CY, fx2x, P } = K, R = rng(23), qs = [K.T(0, "被辞退怎么办？"), K.T(1, "试用期能随便解除吗？"), K.T(2, "加班费怎么算？"), K.T(3, "押金不退怎么办？"), K.T(4, "借条怎么写？"), K.T(5, "离婚财产怎么分？"), K.T(6, "房东不退押金？"), K.T(7, "工伤怎么认定？"), K.T(8, "网购退货被拒？"), K.T(9, "欠钱不还怎么办？"), K.T(10, "录音能当证据吗？"), K.T(11, "合同没签怎么办？")];
    const cols = P ? 3 : 4, rowsN = Math.ceil(qs.length / cols), pills = qs.map((q, i) => ({ q, x: ((i % cols) + 0.5 - cols / 2) * (W / cols) * 1.05 + (R() - 0.5) * W * 0.12 + ((i % cols) + 0.5 - cols / 2 === 0 ? 0 : 0), y: (Math.floor(i / cols) + 0.5 - rowsN / 2) * (H * 0.8 / rowsN) + (R() - 0.5) * 60, z: R(), e: mk("div", { position: "absolute", left: "50%", top: "50%", padding: `${14 * u}px ${26 * u}px`, borderRadius: px(40 * u), background: "#1b1c21", color: "#dfe3ee", fontSize: px(34 * u), whiteSpace: "nowrap", boxShadow: `0 0 0 ${1.5 * u}px rgba(120,150,255,.35), 0 0 ${24 * u}px rgba(80,110,255,.25)` }, K.stage, q + "　➤") }));
    return (t, setDark) => {
      const zoom = E.in(seg(t, 3.2, 4.6)), out = 1 - seg(t, 4.6, 5.0);
      pills.forEach((p, i) => { const s = lerp(0.75, 1.3, p.z), drift = (t - 2.5) * lerp(14, 48, p.z) * u, x = (p.x + drift) * (1 + zoom * 2) + Math.sin(t * 0.5 + i) * 14 * u, y = (p.y + Math.cos(t * 0.4 + i) * 10 * u) * (1 + zoom * 2);
        p.e.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s})`; p.e.style.opacity = String(seg(t, 0.1 + p.z * 0.6, 0.6 + p.z * 0.6) * (1 - zoom) * out); p.e.style.filter = `blur(${(1 - p.z) * 3 * u}px)`; });
      const r = lerp(46, Math.hypot(W, H) * 1.4, zoom) * u / u, rot = zoom * 0.6;
      fx2x.save(); const bl = zoom * zoom * 60 * u; if (bl > 0.5) fx2x.filter = `blur(${bl.toFixed(1)}px)`; Core.draw(fx2x, CX, CY, r * 0.8, t, { dark: 1, form: SOFTF(seg(t, 0, 0.9)), ring: E.out(seg(t, 0.5, 1.8)), a: seg(t, 0, 0.4) * out * (1 - seg(zoom, 0.55, 0.95)), u: u * Math.min(4, r / (46 * u)), ringK: 1 + zoom * 0.6 }); fx2x.restore();
      if (zoom > 0.6) { fx2x.save(); fx2x.globalAlpha = seg(zoom, 0.6, 1) * out; const g = fx2x.createRadialGradient(CX, CY, 0, CX, CY, Math.hypot(W, H) * 0.6); g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#c9d6ff"); g.addColorStop(1, rgba(C.gem[1], 0)); fx2x.fillStyle = g; fx2x.fillRect(0, 0, W, H); fx2x.restore(); }
    };
  });

  def(24, "清单打勾", "", 4.4, 1, (K) => {
    const { mk, u, P } = K, pill = mk("div", { position: "absolute", padding: `${18 * u}px ${40 * u}px`, borderRadius: px(50 * u), background: "#121218", color: "#e6e8f0", fontSize: px(34 * u), whiteSpace: "nowrap" }, K.stage, K.T(0, "正在整理要点…"));
    const list = mk("div", { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" }, K.stage);
    const rows = [K.T(1, "保留劳动合同"), K.T(2, "截图工资流水"), K.T(3, "保存解除通知")].map((s) => { const r = mk("div", { display: "flex", alignItems: "center", gap: px(26 * u), fontSize: px((P ? 66 : 68) * u), color: C.inkD, margin: `${30 * u}px 0`, whiteSpace: "nowrap" }, list); const b = mk("div", { width: px(58 * u), height: px(58 * u), borderRadius: "50%", border: `${3 * u}px solid #9aa0ae`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: px(28 * u), boxSizing: "border-box" }, r); mk("span", {}, r, s); return { r, b }; });
    return (t) => {
      K.center(pill); const pk = seg(t, 0, 0.3) * (1 - seg(t, 1.0, 1.3)); pill.style.opacity = String(pk); const a = t * 3; pill.style.boxShadow = `0 0 0 ${2 * u}px ${C.gem[1]}, 0 0 ${30 * u}px ${rgba(C.gem[1], 0.6)}, inset 0 0 ${20 * u}px ${rgba(C.gem[0], 0.3 + 0.2 * Math.sin(a))}`;
      rows.forEach(({ r, b }, i) => { const k = E.out(seg(t, 1.2 + i * 0.2, 1.8 + i * 0.2)), c = E.outBack(seg(t, 2.3 + i * 0.35, 2.6 + i * 0.35)); r.style.opacity = String(k * (1 - seg(t, 4.0, 4.4))); r.style.filter = `blur(${(1 - k) * 10 * u}px)`; r.style.transform = `translateX(${(1 - k) * -30 * u}px)`;
        b.style.background = c > 0.05 ? C.gem[0] : "transparent"; b.style.borderColor = c > 0.05 ? C.gem[0] : "#9aa0ae"; b.textContent = c > 0.3 ? "✓" : ""; b.style.transform = `scale(${0.8 + 0.2 * c})`; });
    };
  });

  def(25, "片尾标识", "", 4.0, 1, (K) => {
    const { mk, u, CX, CY, fx2x, P } = K, fs = (P ? 124 : 136) * u, word = mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 400, color: "#fff", whiteSpace: "nowrap", top: px(CY), transform: "translateY(-50%)" }, K.stage, K.T(0, "律师普法"));
    const sub = mk("div", { position: "absolute", fontSize: px(40 * u), color: C.subD, whiteSpace: "nowrap", letterSpacing: px(8 * u) }, K.stage, K.T(1, "仅供普法参考，不构成法律意见"));
    return (t) => {
      const k = E.inOut(seg(t, 0.6, 1.5)), ww = fs * 3.1, sx = lerp(CX, CX - ww / 2 - fs * 0.45, k);
      const r = fs * 0.36; Core.draw(fx2x, sx, CY, r, t, { dark: 1, form: SOFTF(seg(t, 0, 0.6)), ring: E.out(seg(t, 0.4, 1.4)), a: seg(t, 0, 0.3) * (1 - seg(t, 3.6, 4.0)), u });
      word.style.left = px(sx + fs * 0.85); const wk = seg(t, 0.9, 1.7); word.style.clipPath = `inset(0 ${(1 - wk) * 100}% 0 0)`; word.style.filter = `blur(${(1 - wk) * 10 * u}px)`; word.style.opacity = String(1 - seg(t, 3.6, 4.0));
      K.center(sub, CX, CY + fs * 1.1); sub.style.opacity = String(seg(t, 1.8, 2.4) * (1 - seg(t, 3.6, 4.0)));
    };
  });
  return L;
}

// — 第二批 24 个元件（26–49），补上第一轮没学到的做法。同一套色板、同一套工具（gemkit.js）。
function gemElements2() {
  const { C, E, seg, lerp, clamp, spring, rng, mix, ramp, rgba, FONT, NUM, MONO } = Gem;
  const px = (v) => v + "px";
  const L = [];
  const def = (id, name, src, dur, dark, make) => L.push({ id, name, src, dur, dark, make });
  const fade = (t, D, a = 0.35, b = 0.4) => seg(t, 0, a) * (1 - seg(t, D - b, D));
  // 把一句话采样成点（粒子成字用）
  function textPoints(str, fs, step, W, H) { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.font = `500 ${fs}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#000"; x.fillText(str, W / 2, H / 2);
    const d = x.getImageData(0, 0, W, H).data, pts = []; for (let j = 0; j < H; j += step) for (let i = 0; i < W; i += step) if (d[(j * W + i) * 4 + 3] > 128) pts.push([i, j]); return pts; }

  // ============ 浅色 ============
  def(26, "大字 + 拼贴", "", 4.2, 0, (K) => {
    const { mk, u, P, W, H } = K, R = rng(26), word = mk("div", { position: "absolute", fontSize: px((P ? 150 : 170) * u), fontWeight: 400, color: C.ink, whiteSpace: "nowrap" }, K.stage, K.T(0, "取证"));
    const tiles = Array.from({ length: P ? 10 : 12 }, (_, i) => { const ang = (i / (P ? 10 : 12)) * Math.PI * 2 + R() * 0.3, rr = (P ? 380 : 520) * u * (0.9 + R() * 0.35); return { x: Math.cos(ang) * rr * (P ? 0.8 : 1.15), y: Math.sin(ang) * rr * (P ? 1.4 : 0.75), w: (150 + R() * 110) * u, h: (100 + R() * 90) * u, c: [C.mistB, C.mistP, C.mistL, "#ffffff"][i % 4], e: null, d: R() * 0.6 }; });
    tiles.forEach((t, i) => (t.e = mk("div", { position: "absolute", left: "50%", top: "50%", width: px(t.w), height: px(t.h), borderRadius: px(18 * u), background: `linear-gradient(135deg, ${t.c}, #ffffff)`, boxShadow: `0 ${10 * u}px ${30 * u}px rgba(60,70,130,.12), inset 0 0 0 ${1.5 * u}px rgba(255,255,255,.9)` }, K.stage,
      `<div style="margin:${16 * u}px;height:${10 * u}px;width:60%;background:${rgba(C.gem[i % 3], 0.5)};border-radius:${5 * u}px"></div><div style="margin:${8 * u}px ${16 * u}px;height:${8 * u}px;width:40%;background:#dfe3ee;border-radius:${4 * u}px"></div>`)));
    return (t) => {
      K.center(word); const wk = E.out(seg(t, 0.1, 0.6)); word.style.opacity = String(wk * (1 - seg(t, 3.8, 4.2))); word.style.filter = `blur(${(1 - wk) * 12 * u}px)`;
      tiles.forEach((tl) => { const k = E.outBack(seg(t, 0.5 + tl.d, 1.2 + tl.d)), drift = t * 8 * u; tl.e.style.transform = `translate(-50%,-50%) translate(${tl.x * (0.6 + 0.4 * k) + drift * Math.sign(tl.x)}px,${tl.y * (0.6 + 0.4 * k)}px) scale(${0.6 + 0.4 * k})`; tl.e.style.opacity = String(seg(t, 0.5 + tl.d, 0.9 + tl.d) * (1 - seg(t, 3.8, 4.2))); });
    };
  });

  def(27, "台阶排字", "", 4.0, 0, (K) => {
    const { mk, u, P, CX, CY } = K, ws = [K.T(0, "一步"), K.T(1, "一步"), K.T(2, "往前"), K.T(3, "走")], fs = (P ? 104 : 116) * u, els = ws.map((w) => mk("div", { position: "absolute", left: "0", top: "0", fontSize: px(fs), fontWeight: 400, color: C.ink, whiteSpace: "nowrap" }, K.stage, w));
    els[3].style.color = C.blue[0];
    return (t) => {
      const col = E.inOut(seg(t, 2.4, 3.2));
      els.forEach((e, i) => { const k = E.out(seg(t, 0.2 + i * 0.4, 0.7 + i * 0.4)), sx = CX + (i - 1.5) * fs * 1.15, sy = CY + (i - 1.5) * fs * 0.95, lx = CX + (i - 1.5) * fs * 1.05 - (i === 3 ? fs * 0.5 : 0), ly = CY;
        const ws_ = els.map((q) => q.offsetWidth), tot = ws_.reduce((m, v) => m + v, 0), lx2 = CX - tot / 2 + ws_.slice(0, i).reduce((m, v) => m + v, 0) + ws_[i] / 2;   // 收成一行时按真实字宽排
        const x = lerp(sx, lx2, col), y = lerp(sy, ly, col); e.style.transform = `translate(-50%,-50%) translate(${x}px,${y + (1 - k) * 40 * u}px)`; e.style.opacity = String(k * (1 - seg(t, 3.6, 4.0))); e.style.filter = `blur(${(1 - k) * 10 * u}px)`; });
    };
  });

  def(28, "大字缩回句子", "", 3.8, 0, (K) => {
    const { mk, u, P, CX, CY, W } = K, fs = (P ? 96 : 104) * u, rest = mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 400, color: C.ink, whiteSpace: "nowrap" }, K.stage, K.T(0, "<span id='h' style='display:inline-block'>签</span>之前，先读三遍"));
    const big = mk("div", { position: "absolute", left: "0", top: "0", fontSize: px(fs), fontWeight: 500, color: C.blue[0], whiteSpace: "nowrap", transformOrigin: "50% 55%" }, K.stage, K.T(1, "签")), h = rest.querySelector("#h");
    return (t) => {
      K.center(rest); const k = E.inOutExpo(seg(t, 0.6, 1.6)), hx = h.offsetLeft + rest.offsetLeft - rest.offsetWidth / 2 + h.offsetWidth / 2, sc = lerp((P ? 9 : 8), 1, k);
      big.style.transform = `translate(-50%,-50%) translate(${lerp(CX, hx, k)}px,${CY}px) scale(${sc})`; big.style.opacity = String(seg(t, 0, 0.3) * (1 - seg(t, 3.4, 3.8))); big.style.color = mix(C.blue[0], C.ink, seg(t, 1.6, 2.0));
      h.style.visibility = "hidden"; [...rest.childNodes].forEach(() => 0); rest.style.opacity = String(seg(t, 1.3, 1.8) * (1 - seg(t, 3.4, 3.8))); rest.style.filter = `blur(${(1 - seg(t, 1.3, 1.8)) * 10 * u}px)`;
    };
  });

  def(29, "彩点螺旋", "", 4.2, 0, (K) => {
    const { mk, u, P, CX, CY, fxx } = K, txt = mk("div", { position: "absolute", fontSize: px((P ? 84 : 96) * u), fontWeight: 400, color: C.ink, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.25 }, K.stage, K.T(0, "把道理<br>变成<span style='color:") + C.blue[0] + K.T(1, "'>证据</span>"));
    const N = 140, cols = [C.goo[0], C.goo[1], C.goo[2], C.goo[3], C.gem[1]];
    return (t) => {
      K.center(txt); const k = E.out(seg(t, 0.8, 1.6)); txt.style.opacity = String(k * (1 - seg(t, 3.8, 4.2))); txt.style.filter = `blur(${(1 - k) * 10 * u}px)`;
      for (let i = 0; i < N; i++) { const p = i / N, a = p * Math.PI * 9 + t * 1.4, r = lerp(40, (P ? 470 : 560), p) * u * lerp(0.2, 1, E.out(seg(t, 0, 1.4))), x = CX + Math.cos(a) * r * (P ? 0.85 : 1.25), y = CY + Math.sin(a) * r * (P ? 1.25 : 0.62);
        fxx.globalAlpha = seg(t, p * 0.8, p * 0.8 + 0.3) * (1 - seg(t, 3.8, 4.2)) * (0.4 + 0.6 * p); fxx.fillStyle = cols[i % 5]; fxx.beginPath(); fxx.arc(x, y, (2 + p * 6) * u, 0, 7); fxx.fill(); }
      fxx.globalAlpha = 1;
    };
  });

  def(30, "状态清单", "", 4.4, 0, (K) => {
    const { mk, u, P } = K, card = mk("div", { position: "absolute", width: px((P ? 900 : 980) * u), background: "#fff", borderRadius: px(30 * u), boxShadow: `0 ${20 * u}px ${70 * u}px rgba(60,70,130,.14)`, padding: `${30 * u}px ${46 * u}px`, boxSizing: "border-box" }, K.stage);
    const rows = [K.T(0, "固定劳动合同原件"), K.T(1, "调取银行工资流水"), K.T(2, "提交仲裁申请书")].map((s) => { const r = mk("div", { display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${30 * u}px 0`, borderBottom: `${1.5 * u}px solid #eef0f5`, fontSize: px(46 * u), color: C.ink }, card); mk("span", {}, r, s); const chip = mk("span", { fontSize: px(32 * u), padding: `${8 * u}px ${24 * u}px`, borderRadius: px(30 * u) }, r); return { r, chip }; });
    const btns = mk("div", { display: "flex", justifyContent: "center", gap: px(30 * u), marginTop: px(34 * u) }, card); const b1 = mk("div", { padding: `${16 * u}px ${46 * u}px`, borderRadius: px(40 * u), background: "#fde8ea", color: "#c5221f", fontSize: px(36 * u) }, btns, K.T(3, "撤回")); const b2 = mk("div", { padding: `${16 * u}px ${46 * u}px`, borderRadius: px(40 * u), background: "#e6f4ea", color: "#137333", fontSize: px(36 * u) }, btns, K.T(4, "全部确认"));
    return (t) => {
      K.center(card); card.style.opacity = String(fade(t, 4.4)); card.style.transform = `translate(-50%,-50%) translateY(${(1 - E.out(seg(t, 0, 0.5))) * 40 * u}px)`;
      rows.forEach(({ chip }, i) => { const done = t > 0.9 + i * 0.6; chip.textContent = done ? K.T(5, "✓ 已完成") : K.T(6, "进行中"); chip.style.background = done ? "#e6f4ea" : "#eef1f8"; chip.style.color = done ? "#137333" : C.sub; chip.style.transform = `scale(${done ? 1 + 0.15 * Math.exp(-(t - 0.9 - i * 0.6) * 8) : 1})`; });
      const press = t > 3.0 ? 1 - 0.08 * Math.exp(-(t - 3.0) * 9) : 1; b2.style.transform = `scale(${press})`; b2.style.boxShadow = t > 3.0 ? `0 0 0 ${3 * u}px rgba(19,115,51,${0.4 * Math.exp(-(t - 3) * 3)})` : "none";
    };
  });

  def(31, "弧形色带", "", 4.4, 0, (K) => {
    const { mk, u, P, W, H, CX, CY, fxx } = K, txt = mk("div", { position: "absolute", fontSize: px((P ? 72 : 80) * u), fontWeight: 400, color: C.ink, whiteSpace: "nowrap" }, K.stage, `${K.T(0, K.T(2, "让道理 "))}<span style="background:linear-gradient(90deg,${C.gem[0]},${C.gem[2]});-webkit-background-clip:text;color:transparent;font-weight:500">${K.T(1, K.T(3, "看得见"))}</span>`);
    const ribbon = (k, x0, y0, x1, y1, cx, cy, w, c0, c1) => { if (k <= 0) return; fxx.save(); fxx.lineCap = "round"; const g = fxx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); fxx.strokeStyle = g; fxx.lineWidth = w; fxx.beginPath(); fxx.moveTo(x0, y0); const N = 40; for (let i = 1; i <= N * k; i++) { const s = i / N, a = (1 - s) ** 2, b = 2 * (1 - s) * s, c = s * s; fxx.lineTo(a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1); } fxx.stroke(); fxx.restore(); };
    return (t) => {
      const o = 1 - seg(t, 4.0, 4.4); fxx.globalAlpha = o;
      ribbon(E.out(seg(t, 0.1, 1.0)), -W * 0.1, H * 0.15, W * 0.25, H * 1.1, W * 0.12, H * 0.75, (P ? 170 : 200) * u, "#4796e3", "#7f8cf0");
      ribbon(E.out(seg(t, 0.3, 1.2)), W * 1.1, H * 0.05, W * 0.62, H * 1.1, W * 0.98, H * 0.9, (P ? 190 : 230) * u, "#ca6673", "#7a4fe0");
      fxx.save(); const bk = E.outBack(seg(t, 0.6, 1.3)); fxx.fillStyle = "#9177c7"; fxx.beginPath(); fxx.ellipse(CX + (P ? 60 : 160) * u, -20 * u + bk * (P ? 360 : 230) * u, 110 * u, 160 * u * bk, 0.25, 0, 7); fxx.fill(); fxx.restore(); fxx.globalAlpha = 1;
      K.center(txt, CX, CY + 20 * u); const k = E.out(seg(t, 0.9, 1.6)); txt.style.opacity = String(k * o); txt.style.filter = `blur(${(1 - k) * 10 * u}px)`;
    };
  });

  def(32, "三步递进卡", "", 4.6, 0, (K) => {
    const { mk, u, P } = K, cw = (P ? 300 : 380) * u, box = mk("div", { position: "absolute", display: "flex", gap: px(36 * u), alignItems: "flex-end" }, K.stage);
    const steps = [[K.T(1, "草稿"), 0.3], [K.T(2, "修改"), 0.65], [K.T(3, "定稿"), 1]];
    const cards = steps.map(([lab, d], i) => { const col = mk("div", { display: "flex", flexDirection: "column", alignItems: "center", gap: px(20 * u) }, box);
      const c = mk("div", { width: px(cw), height: px(cw * 1.25), background: "#fff", borderRadius: px(22 * u), boxShadow: `0 ${16 * u}px ${44 * u}px rgba(60,70,130,.14)`, padding: px(28 * u), boxSizing: "border-box" }, col,
        `<div style="height:${14 * u}px;width:55%;background:${i === 2 ? C.blue[0] : "#c9cdd8"};border-radius:${7 * u}px;margin-bottom:${22 * u}px"></div>` + Array.from({ length: 7 }, (_, j) => `<div style="height:${9 * u}px;width:${(j * 37) % 40 + 55}%;background:${j < 7 * d ? "#d6dae5" : "#f1f2f6"};border-radius:${5 * u}px;margin:${13 * u}px 0;${i === 0 && j % 2 ? "transform:rotate(-1.5deg)" : ""}"></div>`).join("") + (i === 2 ? `<div style="margin-top:${16 * u}px;width:${70 * u}px;height:${70 * u}px;border-radius:50%;border:${4 * u}px solid #c5221f;color:#c5221f;font-size:${22 * u}px;display:flex;align-items:center;justify-content:center;margin-left:auto">${K.T(0, K.T(4, "已签"))}</div>` : ""));
      const l = mk("div", { fontSize: px(40 * u), color: i === 2 ? C.blue[0] : C.sub, fontWeight: i === 2 ? 500 : 400 }, col, lab); return { col, c }; });
    return (t) => {
      K.center(box); cards.forEach(({ col, c }, i) => { const k = E.out(seg(t, 0.2 + i * 0.6, 0.9 + i * 0.6)); col.style.opacity = String(k * (1 - seg(t, 4.2, 4.6))); col.style.transform = `translateX(${(1 - k) * 80 * u}px) scale(${i === 2 ? 1 + 0.04 * E.out(seg(t, 1.8, 2.4)) : 0.96})`; c.style.filter = i < 2 ? `saturate(.6)` : "none"; });
    };
  });

  def(33, "立体挤出字", "", 4.4, 0, (K) => {
    const { mk, u, P, CX, CY } = K, fs = (P ? 170 : 190) * u, txt = mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 800, fontFamily: FONT, color: "#4a7fe0", whiteSpace: "nowrap" }, K.stage, K.T(0, "看得见"));
    const bar = mk("div", { position: "absolute", width: px(560 * u), height: px(10 * u), borderRadius: px(5 * u), background: "#dfe3ee" }, K.stage), fill = mk("div", { height: "100%", borderRadius: px(5 * u), background: `linear-gradient(90deg,${C.blue[1]},${C.blue[0]})` }, bar), knob = mk("div", { position: "absolute", top: "50%", width: px(34 * u), height: px(34 * u), borderRadius: "50%", background: "#fff", boxShadow: `0 ${3 * u}px ${10 * u}px rgba(0,0,0,.25)` }, bar);
    return (t) => {
      const v = E.inOut(seg(t, 0.8, 2.6)), depth = Math.round(lerp(1, 26, v)), sh = []; for (let i = 1; i <= depth; i++) sh.push(`${i * 0.9 * u}px ${i * 1.1 * u}px 0 ${mix("#2a55b8", "#16306e", i / 26)}`);
      txt.style.textShadow = sh.join(",") + `, ${depth * u}px ${depth * 1.6 * u}px ${30 * u}px rgba(20,40,110,.35)`; K.center(txt, CX - depth * 0.45 * u, CY - 60 * u); txt.style.transform = `translate(-50%,-50%) rotate(${-4 * v}deg) skewX(${-6 * v}deg)`;
      txt.style.opacity = bar.style.opacity = String(fade(t, 4.4));
      K.center(bar, CX, CY + fs * 0.75); fill.style.width = `${v * 100}%`; knob.style.left = `calc(${v * 100}% - ${17 * u}px)`; knob.style.transform = "translateY(-50%)";
    };
  });

  def(34, "翻页揭底（浅 → 深）", "", 4.4, "L2D", (K) => {
    const { mk, u, P, W, H } = K, page = mk("div", { position: "absolute", left: "0", top: "0", width: px(W), height: px(H), background: C.paper, transformOrigin: "0% 50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: px((P ? 72 : 80) * u), color: C.ink, fontWeight: 300, backfaceVisibility: "hidden" }, K.stage, K.T(0, "这只是第一步"));
    const shade = mk("div", { position: "absolute", inset: "0", pointerEvents: "none" }, page);
    const glow = mk("div", { position: "absolute", fontSize: px((P ? 150 : 170) * u), fontWeight: 500, whiteSpace: "nowrap", backgroundImage: `linear-gradient(90deg,${C.gem[1]},${C.gem[2]})`, WebkitBackgroundClip: "text", color: "transparent" }, K.stage, K.T(1, "接下来"));
    const halo = mk("div", { position: "absolute", fontSize: px((P ? 150 : 170) * u), fontWeight: 500, whiteSpace: "nowrap", color: C.gem[2], filter: `blur(${30 * u}px)`, opacity: 0.6 }, K.stage, K.T(2, "接下来"));
    glow.style.zIndex = halo.style.zIndex = "0"; page.style.zIndex = "2";
    return (t, setDark) => {
      setDark(1);                                            // 白纸盖满整屏，底下一直是深色
      const k = E.inOut(seg(t, 0.7, 1.8)); page.style.transform = `perspective(${2000 * u}px) rotateY(${-k * 100}deg)`; page.style.display = k >= 0.999 ? "none" : "flex";
      shade.style.background = `linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,${0.35 * Math.sin(Math.PI * k)}))`;
      for (const e of [glow, halo]) { K.center(e); const g = E.out(seg(t, 1.2, 2.2)); e.style.opacity = String((e === halo ? 0.55 + 0.15 * Math.sin(t * 3) : 1) * g * (1 - seg(t, 4.0, 4.4))); }
    };
  });

  def(35, "粒子成字", "", 4.6, 0, (K) => {
    const { mk, u, P, W, H, CX, CY, fxx } = K, fs = (P ? 200 : 240) * u, pts = textPoints(K.T(0, "律师普法"), fs, Math.round(6 * u), W, H), R = rng(35);
    const ps = pts.map((p) => ({ tx: p[0], ty: p[1], a: R() * Math.PI * 2, r: (0.3 + R() * 0.8) * Math.max(W, H) * 0.6, d: R(), c: R() }));
    const txt = mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 500, whiteSpace: "nowrap", backgroundImage: `linear-gradient(90deg,${C.gem[0]},${C.gem[1]},${C.gem[2]})`, WebkitBackgroundClip: "text", color: "transparent" }, K.stage, K.T(1, "律师普法"));
    return (t) => {
      const out = 1 - seg(t, 4.2, 4.6);
      ps.forEach((p) => { const k = E.inOut(clamp((t - 0.3 - p.d * 1.2) / 1.4)), sw = (1 - k) * 2.2, a = p.a + sw + t * 0.6 * (1 - k), sx = CX + Math.cos(a) * p.r * (1 - k * 0), sy = CY + Math.sin(a) * p.r * 0.55;
        const x = lerp(sx, p.tx, k), y = lerp(sy, p.ty, k); fxx.globalAlpha = seg(t, 0, 0.5) * out * (1 - seg(t, 2.6, 3.2)); fxx.fillStyle = ramp(C.gem, (p.tx - CX + fs * 1.5) / (fs * 3)); fxx.fillRect(x, y, 3.2 * u * (1 + (1 - k) * p.c), 3.2 * u * (1 + (1 - k) * p.c)); });
      fxx.globalAlpha = 1; K.center(txt); txt.style.opacity = String(seg(t, 2.5, 3.1) * out);
    };
  });

  def(36, "图标环绕", "", 4.4, 0, (K) => {
    const { mk, u, P } = K, txt = mk("div", { position: "absolute", fontSize: px((P ? 64 : 70) * u), fontWeight: 300, color: C.ink, whiteSpace: "nowrap" }, K.stage, K.T(0, "你手里的每一样"));
    const ic = [[K.T(1, "合"), "#4796e3"], [K.T(2, "证"), "#ca6673"], [K.T(3, "录"), "#5fb8ff"], [K.T(4, "聊"), "#7f86d6"], [K.T(5, "转"), "#9177c7"], [K.T(6, "据"), "#ca6673"], [K.T(7, "约"), "#4796e3"]];
    const icons = ic.map(([c, col]) => mk("div", { position: "absolute", left: "50%", top: "50%", width: px(132 * u), height: px(132 * u), borderRadius: px(36 * u), background: "#fff", boxShadow: `0 ${8 * u}px ${24 * u}px rgba(60,70,130,.16)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: px(64 * u), fontWeight: 500, color: col }, K.stage, c));
    return (t) => {
      K.center(txt); const o = 1 - seg(t, 4.0, 4.4); txt.style.opacity = String(seg(t, 0.3, 0.8) * o);
      icons.forEach((e, i) => { const a = (i / icons.length) * Math.PI * 2 + t * 0.7, rx = (P ? 380 : 560) * u * lerp(1.6, 1, E.out(seg(t, 0, 1.2))), ry = (P ? 520 : 300) * u * lerp(1.6, 1, E.out(seg(t, 0, 1.2))), z = Math.sin(a), s = 0.75 + 0.35 * (z + 1) / 2;
        e.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * rx}px,${Math.sin(a) * ry * 0.9}px) scale(${s})`; e.style.zIndex = String(Math.round(z * 10) + 10); e.style.filter = `blur(${(1 - (z + 1) / 2) * 3 * u}px)`; e.style.opacity = String(seg(t, 0.1 + i * 0.06, 0.6 + i * 0.06) * o); });
    };
  });

  def(37, "生成中卡片", "", 4.6, 1, (K) => {
    const { mk, u, P } = K, s = (P ? 620 : 560) * u, wrap = mk("div", { position: "absolute", width: px(s), height: px(s) }, K.stage);
    const glow = mk("div", { position: "absolute", inset: px(-14 * u), borderRadius: px(46 * u), filter: `blur(${26 * u}px)` }, wrap), ring = mk("div", { position: "absolute", inset: px(-4 * u), borderRadius: px(40 * u) }, wrap);
    const card = mk("div", { position: "absolute", inset: "0", borderRadius: px(36 * u), background: "#17181c", overflow: "hidden" }, wrap), shimmer = mk("div", { position: "absolute", inset: "0" }, card);
    const doc = mk("div", { position: "absolute", inset: px(60 * u), background: "#fff", borderRadius: px(16 * u), padding: px(34 * u), boxSizing: "border-box" }, card, `<div style="text-align:center;font-size:${40 * u}px;font-weight:500;color:#222;margin-bottom:${24 * u}px">${K.T(0, K.T(1, "借　条"))}</div>` + Array.from({ length: 6 }, (_, j) => `<div style="height:${10 * u}px;width:${[90, 100, 70, 95, 60, 40][j]}%;background:#d8dbe4;border-radius:${5 * u}px;margin:${18 * u}px 0"></div>`).join(""));
    const cap = mk("div", { position: "absolute", left: "50%", bottom: px(-90 * u), transform: "translateX(-50%)", fontSize: px(36 * u), color: C.subD, whiteSpace: "nowrap" }, wrap);
    return (t) => {
      K.center(wrap); wrap.style.opacity = String(fade(t, 4.6)); const a = t * 120, cg = `conic-gradient(from ${a}deg, ${C.goo[0]}, ${C.goo[3]}, ${C.goo[2]}, ${C.goo[1]}, ${C.goo[0]})`, gen = 1 - seg(t, 2.4, 2.8);
      glow.style.background = ring.style.background = cg; glow.style.opacity = String(0.7 * gen + 0.15); ring.style.opacity = String(0.9 * gen + 0.1);
      shimmer.style.background = `linear-gradient(${110}deg, rgba(255,255,255,0) ${(t * 60) % 160 - 40}%, rgba(255,255,255,.12) ${(t * 60) % 160 - 20}%, rgba(255,255,255,0) ${(t * 60) % 160}%)`; shimmer.style.opacity = String(gen);
      const k = E.out(seg(t, 2.3, 3.0)); doc.style.opacity = String(k); doc.style.filter = `blur(${(1 - k) * 18 * u}px)`; doc.style.transform = `scale(${lerp(0.94, 1, k)})`;
      cap.textContent = t < 2.4 ? K.T(2, "正在生成") + ".".repeat(1 + Math.floor(t * 3) % 3) : K.T(3, "生成完成"); cap.style.color = t < 2.4 ? C.subD : C.blueD[0];
    };
  });

  def(38, "发光字", "", 3.8, 1, (K) => {
    const { mk, u, P } = K, fs = (P ? 170 : 190) * u, mkT = (blur, op) => mk("div", { position: "absolute", fontSize: px(fs), fontWeight: 500, whiteSpace: "nowrap", backgroundImage: `linear-gradient(90deg,${C.gem[1]},${C.gem[2]})`, WebkitBackgroundClip: "text", color: "transparent", filter: blur ? `blur(${blur * u}px)` : "none", opacity: op }, K.stage, K.T(0, "今天"));
    const h2 = mkT(40, 0.8), h1 = mkT(12, 0.9), t0 = mkT(0, 1), sub = mk("div", { position: "absolute", fontSize: px((P ? 60 : 64) * u), color: C.inkD, fontWeight: 300, whiteSpace: "nowrap" }, K.stage);
    return (t) => {
      const k = E.out(seg(t, 0.2, 1.0)), pulse = 0.85 + 0.15 * Math.sin(t * 3), o = 1 - seg(t, 3.4, 3.8), up = E.inOut(seg(t, 1.6, 2.2));
      [h2, h1, t0].forEach((e, i) => { K.center(e, K.CX, K.CY - up * 110 * u); e.style.opacity = String(k * o * (i < 2 ? pulse * (i ? 0.9 : 0.8) : 1)); e.style.transform = `translate(-50%,-50%) scale(${lerp(1.08, 1, k) * lerp(1, 0.7, up)})`; });
      const n = Math.floor(clamp((t - 2.1) / 0.1, 0, 9)); sub.textContent = K.T(1, "，你可以这样维权").slice(0, n); K.center(sub, K.CX, K.CY + 90 * u); sub.style.opacity = String(o);
    };
  });

  def(39, "霓虹环", "", 4.0, 1, (K) => {
    const { mk, u, P, W, H, CX, CY, fxx } = K, txt = mk("div", { position: "absolute", fontSize: px((P ? 78 : 88) * u), fontWeight: 500, color: "#fff", whiteSpace: "nowrap", textShadow: `0 0 ${30 * u}px rgba(255,255,255,.35)` }, K.stage, K.T(0, "连起每一条证据"));
    return (t) => {
      K.center(txt); const o = 1 - seg(t, 3.6, 4.0), k = E.out(seg(t, 0, 1.0)); txt.style.opacity = String(seg(t, 0.5, 1.0) * o);
      for (let j = 0; j < 4; j++) { fxx.save(); fxx.globalAlpha = 0.65 * k * o; fxx.filter = `blur(${(10 + j * 6) * u}px)`; fxx.lineWidth = (18 - j * 3) * u; fxx.strokeStyle = [C.gem[2], "#d02f8f", C.gem[0], "#7a3cff"][j];
        fxx.beginPath(); const R0 = Math.min(W, H) * (0.34 + j * 0.05) * lerp(0.6, 1, k); for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, w = 1 + 0.18 * Math.sin(a * (2 + j) + t * (0.8 + j * 0.3)) + 0.08 * Math.sin(a * 5 - t * 1.7); const x = CX + Math.cos(a + t * (0.2 + j * 0.05)) * R0 * w * (P ? 0.9 : 1.3), y = CY + Math.sin(a + t * (0.2 + j * 0.05)) * R0 * w * (P ? 1.2 : 0.85); i ? fxx.lineTo(x, y) : fxx.moveTo(x, y); } fxx.closePath(); fxx.stroke(); fxx.restore(); }
    };
  });

  def(40, "英雄数字 · 亮成蓝", "", 4.8, 1, (K) => {
    const { mk, u, P, W, H } = K, num = mk("div", { position: "absolute", right: px((P ? 60 : 160) * u), top: P ? "36%" : "50%", fontFamily: NUM, fontWeight: 800, fontSize: px((P ? 640 : 700) * u), lineHeight: 1, whiteSpace: "nowrap" }, K.stage, "87");
    const stripes = mk("div", { position: "absolute", inset: "0", mixBlendMode: "screen" }, num);
    const lab = mk("div", { position: "absolute", left: px((P ? 80 : 150) * u), top: px((P ? 380 : 330) * u), color: "#fff", whiteSpace: "nowrap" }, K.stage, `<div style="font-size:${46 * u}px">${K.T(0, K.T(2, "▴ 劳动合同法"))}</div><div style="font-size:${28 * u}px;opacity:.7;margin-top:${12 * u}px">${K.T(1, K.T(3, "违法解除的赔偿"))}</div>`);
    const big = mk("div", { position: "absolute", left: px((P ? 80 : 150) * u), top: px((P ? 1200 : 560) * u), color: "#fff", fontSize: px((P ? 76 : 70) * u), fontWeight: 700, lineHeight: 1.35, whiteSpace: "nowrap" }, K.stage, K.T(4, "第八十七条，<br>赔偿金翻倍。"));
    return (t, setDark, setStat) => {
      const lit = E.inOut(seg(t, 1.8, 2.6)); setStat(lit * (1 - seg(t, 4.4, 4.8)));
      num.style.transform = `translateY(-50%) translateX(${lerp(40, 0, E.out(seg(t, 0, 1.2))) * u}px)`; num.style.opacity = String(seg(t, 0, 0.4) * (1 - seg(t, 4.4, 4.8)));
      num.style.backgroundImage = lit < 1 ? `linear-gradient(90deg, ${mix("#5b3fd0", "#ffffff", lit)}, ${mix("#c2185b", "#ffffff", lit)})` : "none"; num.style.webkitBackgroundClip = "text"; num.style.color = lit >= 1 ? "#fff" : "transparent";
      const sp = (t * 0.9) % 1; stripes.style.background = lit < 0.5 ? `linear-gradient(90deg, transparent ${sp * 100 - 8}%, rgba(255,255,255,.7) ${sp * 100 - 6}%, transparent ${sp * 100 - 4}%, transparent ${sp * 100 + 10}%, rgba(255,255,255,.5) ${sp * 100 + 11}%, transparent ${sp * 100 + 12}%)` : "none";
      stripes.style.webkitMaskImage = "none";
      lab.style.opacity = String(seg(t, 0.4, 0.9) * (1 - seg(t, 1.8, 2.2)) + seg(t, 2.6, 3.0) * (1 - seg(t, 4.4, 4.8)));
      big.style.opacity = String(seg(t, 2.6, 3.2) * (1 - seg(t, 4.4, 4.8))); big.style.filter = `blur(${(1 - seg(t, 2.6, 3.2)) * 10 * u}px)`;
    };
  });

  def(41, "逐句叠加", "", 4.4, 1, (K) => {
    const { mk, u, P } = K, box = mk("div", { position: "absolute", left: px((P ? 90 : 220) * u), top: "50%", transform: "translateY(-50%)", fontSize: px((P ? 104 : 110) * u), fontWeight: 700, lineHeight: 1.3, whiteSpace: "nowrap" }, K.stage);
    const ls = [K.T(0, "签合同。"), K.T(1, "留证据。"), K.T(2, "守时效。")].map((s) => mk("div", {}, box, s));
    return (t, setDark, setStat) => {
      setStat(E.inOut(seg(t, 0, 0.4)) * (1 - E.inOut(seg(t, 4.0, 4.4))));
      ls.forEach((l, i) => { const a = 0.4 + i * 0.9, k = E.out(seg(t, a, a + 0.4)), dim = i < 2 ? seg(t, a + 0.9, a + 1.2) : 0; l.style.opacity = String(k * (1 - dim * 0.6) * (1 - seg(t, 4.0, 4.4))); l.style.color = mix("#ffffff", "#9dc0f5", dim); l.style.transform = `translateY(${(1 - k) * 30 * u}px)`; l.style.filter = `blur(${(1 - k) * 8 * u}px)`; });
    };
  });

  def(42, "走廊 · 轮换词", "", 4.6, 1, (K) => {
    const { mk, u, P, W, H, CX, CY, fxx } = K, R = rng(42), tiles = Array.from({ length: 60 }, (_, i) => ({ side: i % 4, z: R(), o: R(), w: 0.5 + R() * 0.8 }));
    const head = mk("div", { position: "absolute", fontSize: px((P ? 80 : 88) * u), fontWeight: 500, color: "#fff", whiteSpace: "nowrap" }, K.stage, K.T(0, "为了更好地"));
    const ws = [K.T(1, "取证"), K.T(2, "调解"), K.T(3, "维权")].map((w) => mk("div", { position: "absolute", fontWeight: 500, whiteSpace: "nowrap", backgroundImage: `linear-gradient(180deg,${C.blueD[0]},${C.gem[1]})`, WebkitBackgroundClip: "text", color: "transparent" }, K.stage, w));
    return (t) => {
      const o = 1 - seg(t, 4.2, 4.6), sp = t * 0.35;
      tiles.forEach((tl) => { const z = (tl.z + sp) % 1, persp = 0.08 / (1.05 - z), s = persp * Math.min(W, H) * 2.2, a = fxx; if (persp > 3) return;
        const off = (tl.o - 0.5) * 0.8, x = tl.side < 2 ? CX + (tl.side ? 1 : -1) * s : CX + off * s * 2, y = tl.side >= 2 ? CY + (tl.side === 2 ? 1 : -1) * s * 0.7 : CY + off * s * 1.4;
        a.globalAlpha = clamp(z * 2) * 0.55 * o; a.fillStyle = mix("#0c1a44", "#2f5fd0", z); const tw = s * 0.35 * tl.w, th = s * 0.22; a.fillRect(x - tw / 2, y - th / 2, tw, th); a.strokeStyle = rgba("#7fa8ff", 0.5 * z); a.lineWidth = 1.5 * u; a.strokeRect(x - tw / 2, y - th / 2, tw, th); });
      fxx.globalAlpha = 1; K.center(head, CX, CY - 80 * u); head.style.opacity = String(seg(t, 0.2, 0.6) * o);
      ws.forEach((e, i) => { const a = 0.5 + i * 1.25, k = E.out(seg(t, a, a + 0.5)), g = E.inOut(seg(t, a + 0.3, a + 0.9)), out = i < 2 ? seg(t, a + 1.0, a + 1.25) : 0;
        e.style.fontSize = px(lerp(40, (P ? 170 : 190), g) * u); K.center(e, CX, CY + lerp(30, 90, g) * u); e.style.opacity = String(k * (1 - out) * o); e.style.filter = `blur(${out * 10 * u}px)`; });
    };
  });

  def(43, "骨架变实", "", 4.4, 1, (K) => {
    const { mk, u, P } = K, card = mk("div", { position: "absolute", width: px((P ? 760 : 820) * u), height: px((P ? 520 : 480) * u), borderRadius: px(30 * u), background: "#202127", padding: px(40 * u), boxSizing: "border-box", boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,.6)` }, K.stage);
    const st = mk("div", { position: "absolute", left: "50%", top: px(-80 * u), transform: "translateX(-50%)", fontSize: px(38 * u), color: C.inkD, whiteSpace: "nowrap" }, card);
    const bars = Array.from({ length: 6 }, (_, i) => mk("div", { height: px(30 * u), width: `${[100, 80, 92, 60, 86, 45][i]}%`, borderRadius: px(15 * u), margin: `${28 * u}px 0`, background: "#34353c" }, card));
    return (t) => {
      K.center(card); card.style.opacity = st.style.opacity = String(fade(t, 4.4));
      st.innerHTML = t < 2.0 ? `<span style="display:inline-block;width:${26 * u}px;height:${26 * u}px;border-radius:50%;border:${3 * u}px solid ${C.blueD[0]};border-top-color:transparent;transform:rotate(${t * 360}deg);vertical-align:middle;margin-right:${14 * u}px"></span>${K.T(0, K.T(2, "正在分析 42 份材料…"))}` : `<span style="color:${C.blueD[0]}">✓</span>${K.T(1, K.T(3, "　报告已生成"))}`;
      bars.forEach((b, i) => { const k = E.inOut(seg(t, 1.0 + i * 0.18, 1.6 + i * 0.18)); b.style.background = k > 0 ? `linear-gradient(90deg, ${C.gem[i % 2 ? 1 : 0]} ${k * 100}%, #34353c ${k * 100}%)` : "#34353c"; });
    };
  });

  def(44, "段落浮出", "", 4.4, 1, (K) => {
    const { mk, u, P } = K, doc = mk("div", { position: "absolute", width: px((P ? 860 : 900) * u), borderRadius: px(26 * u), background: "#18191d", padding: px(44 * u), boxSizing: "border-box", color: "#c9ccd6", fontSize: px(32 * u), lineHeight: 1.6 }, K.stage);
    mk("div", { fontSize: px(44 * u), color: "#fff", marginBottom: px(20 * u) }, doc, K.T(0, "仲裁申请书"));
    const ps = [K.T(1, "申请人与被申请人于 2023 年建立劳动关系，签订书面劳动合同。"), K.T(2, "2025 年 6 月，被申请人以“业务调整”为由口头通知解除，未说明法定理由，也未支付经济补偿。"), K.T(3, "申请人请求：裁决被申请人支付违法解除劳动合同赔偿金。")].map((s) => mk("div", { margin: `${18 * u}px 0`, padding: `${18 * u}px ${22 * u}px`, borderRadius: px(18 * u), position: "relative" }, doc, s));
    return (t) => {
      K.center(doc); doc.style.opacity = String(fade(t, 4.4)); const k = E.inOut(seg(t, 1.0, 1.7));
      ps.forEach((p, i) => { const on = i === 1; p.style.transform = on ? `scale(${1 + 0.07 * k}) translateZ(0)` : "none"; p.style.filter = on ? "none" : `blur(${k * 4 * u}px)`; p.style.opacity = on ? "1" : String(1 - 0.55 * k); p.style.color = on ? mix("#c9ccd6", "#ffffff", k) : "";
        p.style.background = on ? `rgba(30,31,37,${k})` : "transparent"; p.style.boxShadow = on ? `0 0 0 ${2 * u}px ${rgba(C.gem[1], 0.8 * k)}, 0 0 ${40 * u}px ${rgba(C.gem[2], 0.35 * k)}, 0 ${20 * u}px ${50 * u}px rgba(0,0,0,${0.6 * k})` : "none"; p.style.zIndex = on ? "2" : "1"; });
    };
  });

  def(45, "玻璃气泡", "", 4.2, 1, (K) => {
    const { mk, u, P, W, H, CX, CY, fxx } = K, R = rng(45), bs = Array.from({ length: 18 }, () => ({ x: (R() - 0.5) * W, y: (R() - 0.5) * H, r: (30 + R() * 70) * u, z: R(), ic: [K.T(0, "证"), K.T(1, "约"), K.T(2, "录"), K.T(3, "聊"), K.T(4, "转"), K.T(5, "据")][Math.floor(R() * 6)] }));
    return (t) => {
      const o = fade(t, 4.2, 0.5, 0.4), core = fxx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.5); core.addColorStop(0, rgba("#ffffff", 0.9 * o)); core.addColorStop(0.08, rgba("#8ab4f8", 0.7 * o)); core.addColorStop(0.4, rgba("#3a2fa8", 0.45 * o)); core.addColorStop(1, rgba("#000005", 0)); fxx.fillStyle = core; fxx.fillRect(0, 0, W, H);
      bs.forEach((b, i) => { const y = b.y - t * (20 + b.z * 50) * u, x = b.x + Math.sin(t * 0.8 + i) * 20 * u, r = b.r * (0.6 + b.z * 0.8), X = CX + x, Y = CY + y; fxx.save(); fxx.globalAlpha = o * (0.5 + b.z * 0.5); fxx.filter = `blur(${(1 - b.z) * 6 * u}px)`;
        const g = fxx.createRadialGradient(X - r * 0.3, Y - r * 0.3, r * 0.1, X, Y, r); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.6, "rgba(140,160,255,.25)"); g.addColorStop(1, "rgba(200,140,255,.5)"); fxx.fillStyle = g; fxx.beginPath(); fxx.arc(X, Y, r, 0, 7); fxx.fill();
        fxx.fillStyle = "rgba(255,255,255,.85)"; fxx.font = `500 ${r * 0.7}px ${FONT}`; fxx.textAlign = "center"; fxx.textBaseline = "middle"; fxx.fillText(b.ic, X, Y + r * 0.04); fxx.restore(); });
    };
  });

  def(46, "图片标注", "", 4.6, 1, (K) => {
    const { mk, u, P } = K, s = (P ? 760 : 640) * u, img = mk("div", { position: "absolute", width: px(s), height: px(s * 1.2), borderRadius: px(28 * u), background: "#f4f1ea", overflow: "hidden", boxShadow: `0 0 0 ${2 * u}px rgba(120,150,255,.35), 0 ${30 * u}px ${80 * u}px rgba(0,0,0,.6)`, padding: px(50 * u), boxSizing: "border-box", color: "#222" }, K.stage,
      `<div style="text-align:center;font-size:${44 * u}px;font-weight:600;margin-bottom:${30 * u}px">${K.T(0, K.T(8, "借 条"))}</div><div style="font-size:${30 * u}px;line-height:2">${K.T(1, K.T(9, "今借到张某人民币"))}<span id="a1" style="border-bottom:${2 * u}px solid transparent">${K.T(2, K.T(10, "壹拾万元整"))}</span>${K.T(3, K.T(11, "，于 "))}<span id="a2">${K.T(4, K.T(12, "2025 年 12 月 31 日"))}</span>${K.T(5, K.T(13, "前归还。"))}</div><div style="text-align:right;font-size:${30 * u}px;margin-top:${50 * u}px">${K.T(6, K.T(14, "借款人："))}<span id="a3">${K.T(7, K.T(15, "李某"))}</span></div>`);
    const tags = [[K.T(16, "金额要大写"), "a1"], [K.T(17, "写明还款日"), "a2"], [K.T(18, "本人签名"), "a3"]].map(([l, id]) => ({ id, e: mk("div", { position: "absolute", padding: `${10 * u}px ${22 * u}px`, borderRadius: px(30 * u), background: "rgba(240,244,255,.95)", color: "#1b2766", fontSize: px(30 * u), whiteSpace: "nowrap", boxShadow: `0 ${6 * u}px ${18 * u}px rgba(0,0,0,.3)` }, K.stage, l), ln: mk("div", { position: "absolute", height: px(2 * u), background: "rgba(240,244,255,.9)", transformOrigin: "0 50%" }, K.stage) }));
    return (t) => {
      const zk = E.inOut(seg(t, 0.2, 1.4)); K.center(img); img.style.transform = `translate(-50%,-50%) scale(${lerp(0.8, 1.05, zk)})`; img.style.opacity = String(fade(t, 4.6));
      const ir = img.getBoundingClientRect(), rr = K.root.getBoundingClientRect();
      tags.forEach(({ id, e, ln }, i) => { const a = img.querySelector("#" + id).getBoundingClientRect(), ax = a.left - rr.left + a.width / 2, ay = a.top - rr.top + a.height / 2, k = E.outBack(seg(t, 1.4 + i * 0.45, 1.9 + i * 0.45));
        const tx = i === 1 ? ax - (P ? 120 : 160) * u : ax + (P ? 60 : 200) * u, ty = ay + (i === 1 ? 110 : -90) * u; e.style.left = px(tx); e.style.top = px(ty); e.style.transform = `translate(-50%,-50%) scale(${k})`; e.style.opacity = String(seg(t, 1.4 + i * 0.45, 1.6 + i * 0.45) * (1 - seg(t, 4.2, 4.6)));
        const dx = tx - ax, dy = ty - ay; ln.style.left = px(ax); ln.style.top = px(ay); ln.style.width = px(Math.hypot(dx, dy) * clamp(k)); ln.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; ln.style.opacity = e.style.opacity;
        const dot = img.querySelector("#" + id); dot.style.background = `rgba(71,150,227,${0.18 * clamp(k)})`; });
    };
  });

  def(47, "光线成核", "", 4.2, 1, (K) => {
    const { mk, u, P, CX, CY, fx2x } = K, txt = mk("div", { position: "absolute", fontSize: px((P ? 84 : 96) * u), fontWeight: 500, whiteSpace: "nowrap", color: "#fff" }, K.stage, `${K.T(0, K.T(2, "遇见 "))}<span style="background:linear-gradient(90deg,${C.blueD[0]},${C.gem[1]});-webkit-background-clip:text;color:transparent">${K.T(1, K.T(3, "律师普法"))}</span>`);
    return (t) => {
      const o = 1 - seg(t, 3.8, 4.2), k = E.inOut(seg(t, 0.3, 1.5)), c = fx2x, R = 70 * u, x0 = CX - 140 * u, y0 = CY;
      c.save(); c.globalAlpha = o * (1 - seg(t, 1.4, 1.6)); c.lineWidth = 16 * u; c.lineCap = "round"; const g = c.createLinearGradient(x0 - R, 0, x0 + R * 4, 0); g.addColorStop(0, C.gem[0]); g.addColorStop(1, C.gem[1]); c.strokeStyle = g;
      c.beginPath(); const a1 = -Math.PI / 2 + k * Math.PI * 1.6; c.arc(x0, y0, R, a1, a1 + Math.PI * 1.3 * (1 - k * 0.9)); c.stroke(); // 圆弧甩出去
      c.beginPath(); c.moveTo(x0 + Math.cos(a1 + Math.PI * 1.3 * (1 - k * 0.9)) * R, y0 + Math.sin(a1 + Math.PI * 1.3 * (1 - k * 0.9)) * R); c.quadraticCurveTo(x0 + R * 2.5 * k, y0 + R * 1.4 * k, x0 + R * 4 * k, y0); c.stroke(); c.restore();
      const sk = E.outBack(seg(t, 1.35, 1.9)); if (sk > 0) { c.save(); c.globalAlpha = o; const sx = lerp(x0 + R * 4, CX - (P ? 330 : 380) * u, E.inOut(seg(t, 2.0, 2.6))); c.restore(); Core.draw(c, sx, CY, 44 * u * Math.min(sk, 1.08), t, { dark: 1, form: 1, ring: E.out(seg(t, 1.6, 2.6)), a: o, u }); }
      K.center(txt, CX + 50 * u, CY); const tk = seg(t, 2.2, 2.9); txt.style.clipPath = `inset(0 ${(1 - tk) * 100}% 0 0)`; txt.style.opacity = String(o); txt.style.filter = `blur(${(1 - tk) * 8 * u}px)`;
    };
  });

  def(48, "拉长强调", "", 3.8, 1, (K) => {
    const { mk, u, P } = K, fs = (P ? 110 : 130) * u, box = mk("div", { position: "absolute", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontSize: px(fs), fontWeight: 500 }, K.stage);
    mk("span", { color: "#fff" }, box, K.T(0, "一定")); const slot = mk("span", { position: "relative", display: "inline-block", margin: `0 ${6 * u}px` }, box);
    const echoes = [0, 1, 2, 3, 4, 5].map((i) => mk("span", { position: i ? "absolute" : "relative", left: "0", top: "0", backgroundImage: `linear-gradient(90deg,${C.gem[2]},${C.gem[1]},${C.gem[0]})`, WebkitBackgroundClip: "text", color: "transparent" }, slot, K.T(1, "要")));
    mk("span", { color: "#fff" }, box, K.T(2, "留证据"));
    return (t) => {
      K.center(box); box.style.opacity = String(fade(t, 3.8));
      const out = E.out(seg(t, 0.5, 1.1)), back = spring(t - 1.5, 1.4, 0.45), ext = out * (1 - clamp(back, 0, 1.2));   // 先拉开成一串回声，再弹回一个字
      slot.style.marginRight = px(6 * u + ext * fs * 3.2);
      echoes.forEach((e, i) => { if (!i) return; e.style.transform = `translateX(${ext * fs * 0.62 * i}px)`; e.style.opacity = String(ext * (1 - i / 7)); e.style.filter = `blur(${i * 0.6 * u}px)`; });
      echoes[0].style.transform = `scale(${1 + 0.18 * Math.exp(-Math.max(t - 1.9, 0) * 6) * (t > 1.9 ? 1 : 0)})`;
    };
  });

  def(49, "代码式条文打字", "", 5.0, 1, (K) => {
    const { mk, u, P } = K, box = mk("div", { position: "absolute", width: px((P ? 940 : 1300) * u), fontFamily: MONO, fontSize: px((P ? 34 : 42) * u), lineHeight: 1.75, color: "#c9d1e6", whiteSpace: "pre-wrap" }, K.stage);
    const lines = [[K.T(0, "# --- 劳动合同法 · 第八十七条 ---"), "#6a7aa8"], [K.T(1, "@适用(\"违法解除或者终止劳动合同\")"), "#c58af9"], [K.T(2, "def 赔偿金(月工资, 年限):"), "#8ab4f8"], [K.T(3, "    \"\"\" 按第四十七条经济补偿标准的二倍支付 \"\"\""), "#81c995"], [K.T(4, "    return 2 * 经济补偿(月工资, 年限)"), "#fdd663"]];
    const els = lines.map(([s, c]) => mk("div", { color: c }, box)); const cur = mk("span", { display: "inline-block", width: px(16 * u), height: px(34 * u), background: C.blueD[0], verticalAlign: "middle" });
    const grid = mk("div", { position: "absolute", inset: "0", backgroundImage: `linear-gradient(${C.hairD} 1px, transparent 1px), linear-gradient(90deg, ${C.hairD} 1px, transparent 1px)`, backgroundSize: `${120 * u}px ${120 * u}px`, opacity: 0.25, zIndex: -1 }, K.stage);
    return (t) => {
      K.center(box); const n = (t - 0.3) * 34; let left = n; box.style.opacity = grid.style.opacity = String(fade(t, 5.0)); grid.style.opacity = String(0.25 * fade(t, 5.0));
      els.forEach((e, i) => { const s = lines[i][0], c = Math.max(0, Math.min(s.length, Math.floor(left))); e.textContent = s.slice(0, c); left -= s.length + 4; if (c > 0 && c < s.length) e.appendChild(cur); });
      cur.style.opacity = String(Math.floor(t * 2.5) % 2);
    };
  });
  return L;
}
