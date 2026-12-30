// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 17 号）。
EL.def("gem-glass-buttons", {
  name: "浮动玻璃按钮", dur: 4.8, orient: "both",
  use: "几个玻璃按钮浮动，最后一句总结：列举证据种类。",
  props: {
    texts: { def: ["证据", "录音", "聊天", "合同", "每一样，都能证明"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 17); },
});
