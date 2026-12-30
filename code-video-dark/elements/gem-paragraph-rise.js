// 本文件由 scripts/gen-gem-wrappers.py 生成。元件本体在 core/gem-elements.js（第 44 号）。
EL.def("gem-paragraph-rise", {
  name: "段落浮出", dur: 4.4, orient: "both",
  use: "一段文书逐段浮出：展示仲裁申请书、起诉状的写法。",
  props: {
    texts: { def: ["仲裁申请书", "申请人与被申请人于 2023 年建立劳动关系，签订书面劳动合同。", "2025 年 6 月，被申请人以“业务调整”为由口头通知解除，未说明法定理由，也未支付经济补偿。", "申请人请求：裁决被申请人支付违法解除劳动合同赔偿金。"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近；带尖括号的是排版，原样保留）" },
  },
  build(S) { return GemRun(S, 44); },
});
