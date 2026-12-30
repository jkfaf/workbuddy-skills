// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 37 号）。
EL.def("gem-generating-card", {
  name: "生成中卡片", dur: 4.6, orient: "both",
  use: "一张文书卡片从「正在生成」到「生成完成」：讲文书起草。",
  props: {
    texts: { def: ["借　条", "借　条", "正在生成", "生成完成"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 37); },
});
