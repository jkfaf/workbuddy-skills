// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 19 号）。
EL.def("gem-neon-cards", {
  name: "霓虹描边卡", dur: 4.6, orient: "both",
  use: "三张霓虹描边卡依次点亮：讲三个步骤。",
  props: {
    texts: { def: ["第一步", "固定证据", "第二步", "申请仲裁", "第三步", "提起诉讼"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 19); },
});
