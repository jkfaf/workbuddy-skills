// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 20 号）。
EL.def("gem-ring-title", {
  name: "光环标题", dur: 4.2, orient: "both",
  use: "光环中间一个标题：引出一条法条。",
  props: {
    texts: { def: ["第八十七条", "违法解除 · 支付赔偿金"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 20); },
});
