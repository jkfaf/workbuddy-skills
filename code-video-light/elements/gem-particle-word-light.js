// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 35 号）。
EL.def("gem-particle-word-light", {
  name: "粒子成字", dur: 4.6, orient: "both",
  use: "彩色粒子聚成一个词：主题词登场。",
  props: {
    texts: { def: ["律师普法", "律师普法"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 35); },
});
