// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 26 号）。
EL.def("gem-big-word-collage", {
  name: "大字 + 拼贴", dur: 4.2, orient: "both",
  use: "一个大字配一组拼贴：强调一个关键词，比如「取证」。",
  props: {
    texts: { def: ["取证"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 26); },
});
