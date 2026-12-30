// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 49 号）。
EL.def("gem-code-statute", {
  name: "代码式条文打字", dur: 5.0, orient: "both",
  use: "像写代码一样把法条打出来：把法条讲成规则。",
  props: {
    texts: { def: ["# --- 劳动合同法 · 第八十七条 ---", "@适用(\"违法解除或者终止劳动合同\")", "def 赔偿金(月工资, 年限):", "    \"\"\" 按第四十七条经济补偿标准的二倍支付 \"\"\"", "    return 2 * 经济补偿(月工资, 年限)"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 49); },
});
