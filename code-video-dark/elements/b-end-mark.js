// 本文件由 scripts/import-films.py 生成：原片 B 的 53.0–59.9 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-end-mark", {
  name: "标志收束 · 署名", dur: 6.9, orient: "landscape",
  use: "片尾：标志三面合拢、转正、上移，下面浮出「律师普法」和免责说明。",
  props: {
    texts: { def: ["律师普法", "仅供普法参考 · 不构成法律意见"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 53.0, ["律师普法", "仅供普法参考 · 不构成法律意见"]); },
});
