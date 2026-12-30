// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 11 号）。
EL.def("gem-dots-ring", {
  name: "数据点成环", dur: 4.8, orient: "both",
  use: "散落的数据点聚成一个环：表达「汇总、整体」。",
  props: {
    texts: { def: [], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 11); },
});
