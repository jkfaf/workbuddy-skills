// 本文件由 scripts/import-films.py 生成：原片 A 的 54.0–61.0 秒，代码原样运行（见 src/films/a.html）。
EL.def("a-finale", {
  name: "片尾", dur: 7.0, orient: "landscape",
  use: "片尾：标题乱码锁定成「律师普法」，标志合拢，免责说明浮出。",
  props: {
    texts: { def: ["律师普法", "仅供普法参考 · 不构成法律意见"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "a", 54.0, ["律师普法", "仅供普法参考 · 不构成法律意见"]); },
});
