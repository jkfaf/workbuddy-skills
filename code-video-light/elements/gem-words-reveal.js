// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 2 号）。
EL.def("gem-words-reveal", {
  name: "逐词显现", dur: 3.8, orient: "both",
  use: "一句话按词逐个浮现，越往后颜色越蓝：开场立论、一句结论。",
  props: {
    texts: { def: ["先看清", "事实，", "再讲", "道理"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 2); },
});
