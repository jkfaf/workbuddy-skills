// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 32 号）。
EL.def("gem-three-step-cards", {
  name: "三步递进卡", dur: 4.6, orient: "both",
  use: "三张卡片「草稿 → 修改 → 定稿」依次推进：讲一份文书的过程。",
  props: {
    texts: { def: ["已签", "草稿", "修改", "定稿", "已签"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 32); },
});
