// 本文件由 scripts/import-films.py 生成：原片 B 的 2.1–5.8 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-ring-anchors", {
  name: "光环 + 锚点手柄 → 圆", dur: 3.7, orient: "landscape",
  use: "一个问题放在光环里：圆环带着锚点和手柄变形，最后缩成一个圆点。",
  props: {
    texts: { def: ["单一事实源"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 2.1, ["单一事实源"]); },
});
