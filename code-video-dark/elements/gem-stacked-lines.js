// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 41 号）。
EL.def("gem-stacked-lines", {
  name: "逐句叠加", dur: 4.4, orient: "both",
  use: "几句短句逐句叠上去：口号式总结。",
  props: {
    texts: { def: ["签合同。", "留证据。", "守时效。"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 41); },
});
