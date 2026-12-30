// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 18 号）。
EL.def("gem-liquid-capsule", {
  name: "液态胶囊", dur: 4.4, orient: "both",
  use: "液态胶囊输入框：从打字到说话，引出语音咨询。",
  props: {
    texts: { def: ["从打字，<br>到<span style='color:#8ab4f8'>说话</span>", "＋　说给我听…"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 18); },
});
