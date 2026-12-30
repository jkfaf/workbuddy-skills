// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 15 号）。
EL.def("gem-focus-list", {
  name: "竖向焦点列表", dur: 4.6, orient: "both",
  use: "竖向问题清单，焦点逐条下移：一连串要核对的问题。",
  props: {
    texts: { def: ["问题 1：解除通知是书面的吗？", "问题 2：有没有提前三十日通知？", "问题 3：是否支付了经济补偿？", "问题 4：有没有工会意见？"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 15); },
});
