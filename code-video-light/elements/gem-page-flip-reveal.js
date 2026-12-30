// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 34 号）。
EL.def("gem-page-flip-reveal", {
  name: "翻页揭底（浅 → 深）", dur: 4.4, orient: "both",
  use: "浅色页面翻起，露出下面的深色：从一段转入下一段（浅→深）。",
  props: {
    texts: { def: ["这只是第一步", "接下来", "接下来"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 34); },
});
