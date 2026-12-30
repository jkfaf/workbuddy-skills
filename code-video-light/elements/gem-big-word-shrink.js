// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 28 号）。
EL.def("gem-big-word-shrink", {
  name: "大字缩回句子", dur: 3.8, orient: "both",
  use: "一个大字先占满画面，再缩回句子里：「签之前，先读三遍」。",
  props: {
    texts: { def: ["<span id='h' style='display:inline-block'>签</span>之前，先读三遍", "签"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 28); },
});
