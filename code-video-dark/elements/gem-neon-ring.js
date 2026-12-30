// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 39 号）。
EL.def("gem-neon-ring", {
  name: "霓虹环", dur: 4.0, orient: "both",
  use: "一圈霓虹环把东西连起来：把证据连成链。",
  props: {
    texts: { def: ["连起每一条证据"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 39); },
});
