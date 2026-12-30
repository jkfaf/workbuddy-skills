// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 8 号）。
EL.def("gem-slot-swap", {
  name: "槽位换词", dur: 3.8, orient: "both",
  use: "前半句不动，后半句的词一个个换：「法律保护 劳动者 / 消费者 / 每一个人」。",
  props: {
    texts: { def: ["法律保护", "劳动者", "消费者", "租客", "每一个人"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 8); },
});
