// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 43 号）。
EL.def("gem-skeleton-to-real", {
  name: "骨架变实", dur: 4.4, orient: "both",
  use: "骨架占位变成真实内容：讲「分析材料，生成报告」。",
  props: {
    texts: { def: ["正在分析 42 份材料…", "　报告已生成", "正在分析 42 份材料…", "　报告已生成"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 43); },
});
