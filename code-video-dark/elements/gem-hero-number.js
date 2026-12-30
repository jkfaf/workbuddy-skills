// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 40 号）。
EL.def("gem-hero-number", {
  name: "英雄数字 · 亮成蓝", dur: 4.8, orient: "both",
  use: "一个巨大的数字亮成蓝色，配法条名：讲倍数、金额。",
  props: {
    texts: { def: ["▴ 劳动合同法", "违法解除的赔偿", "▴ 劳动合同法", "违法解除的赔偿", "第八十七条，<br>赔偿金翻倍。"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 40); },
});
