// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 38 号）。
EL.def("gem-glow-text", {
  name: "发光字", dur: 3.8, orient: "both",
  use: "一句发光的字：「今天，你可以这样维权」。",
  props: {
    texts: { def: ["今天", "，你可以这样维权"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 38); },
});
