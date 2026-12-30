// 本文件由 scripts/import-films.py 生成：原片 B 的 0.0–2.1 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-dot-drop", {
  name: "光点落下 · 软绳 · 白场开花", dur: 2.1, orient: "landscape",
  use: "全片开场：黑场里一个光点挂着软绳落下，拉出一根线，然后白光炸开换到白场。",
  props: {
    texts: { def: ["一个案件"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 0.0, ["一个案件"]); },
});
