// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 48 号）。
EL.def("gem-stretch-emphasis", {
  name: "拉长强调", dur: 3.8, orient: "both",
  use: "一个词被拉长强调：「一定要留证据」。",
  props: {
    texts: { def: ["一定", "要", "留证据"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 48); },
});
