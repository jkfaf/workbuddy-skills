// film-run.js — 把宣传片源码的一段时间窗当作一个镜头运行（原片代码一字不改地跑在一个 iframe 里）。
// FilmRun(S, 片名, 起点秒数, 原文列表)：剧本里的 texts 按顺序替换原文。
const FilmRun = (S, key, t0, orig) => {
  let src = window.FILMSRC[key];
  const tx = (S.props && S.props.texts) || [];
  const pairs = orig.map((o, i) => [o, tx[i]]).filter(([o, n]) => n != null && n !== "" && n !== o).sort((a, b) => b[0].length - a[0].length);
  for (const [o, n] of pairs) src = src.split(o).join(String(n).replace(/'/g, "’").replace(/"/g, "”").replace(/`/g, "’"));
  const i = src.indexOf("<script>");
  src = src.slice(0, i) + "<script>" + window.MARKSRC + "</script>" + src.slice(i);
  const f = document.createElement("iframe");
  Object.assign(f.style, { position: "absolute", left: "0", top: "0", width: "1920px", height: "1080px", border: "0", transformOrigin: "0 0", transform: `scale(${S.W / 1920})` });
  f.srcdoc = src; S.root.appendChild(f);
  EL.waits.push(new Promise((res) => { f.onload = async () => { const w = f.contentWindow; try { if (w.ready && w.ready.then) await w.ready; } catch (e) {} res(); }; }));
  // B 片原本每帧做多次子帧采样（运动模糊）。正式出片（60fps）时照原片做 4 次；预览（30fps）只做 1 次，省时间。
  const N = (window.FILM && window.FILM.size && window.FILM.size.fps >= 60) ? 4 : 1;
  return (t) => { const w = f.contentWindow; if (w.renderFrame) w.renderFrame(t0 + t, 60, N, 0.9); else if (w.render) w.render(t0 + t); };
};
