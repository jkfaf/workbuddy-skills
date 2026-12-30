// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 13 号）。
EL.def("gem-dim-grid-regroup", {
  name: "变暗 · 网格 · 词语重组", dur: 5.6, orient: "both",
  use: "浅色画面变暗，出现网格，词语重新组合成答案：从问题转入解答（浅→深）。",
  props: {
    texts: { def: ["举证", "责任", "到底", "在谁？", "谁主张，", "谁举证"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 13); },
});
