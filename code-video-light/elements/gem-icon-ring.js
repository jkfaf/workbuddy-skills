// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 36 号）。
EL.def("gem-icon-ring", {
  name: "图标环绕", dur: 4.4, orient: "both",
  use: "几个小图标环绕一句话：你手里的各种证据。",
  props: {
    texts: { def: ["你手里的每一样", "合", "证", "录", "聊", "转", "据", "约"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 36); },
});
