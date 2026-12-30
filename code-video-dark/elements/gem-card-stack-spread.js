// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 14 号）。
EL.def("gem-card-stack-spread", {
  name: "卡片叠片展开", dur: 4.6, orient: "both",
  use: "一叠卡片展开成时间轴：讲天数、期限节点。",
  props: {
    texts: { def: ["第 1 天", "第 7 天", "第 15 天", "第 30 天", "满 1 年"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 14); },
});
