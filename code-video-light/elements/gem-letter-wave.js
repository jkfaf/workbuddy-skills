// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 3 号）。
EL.def("gem-letter-wave", {
  name: "字母波浪入场", dur: 3.6, orient: "both",
  use: "一句话逐字像波浪一样跳进来：抛出一个常见的想法或误区。",
  props: {
    texts: { def: ["你以为签字只是走个流程"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 3); },
});
