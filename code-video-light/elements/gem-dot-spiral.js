// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 29 号）。
EL.def("gem-dot-spiral", {
  name: "彩点螺旋", dur: 4.2, orient: "both",
  use: "彩色小点螺旋聚拢，引出一句话：把抽象道理落到实处。",
  props: {
    texts: { def: ["把道理<br>变成<span style='color:", "'>证据</span>"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 29); },
});
