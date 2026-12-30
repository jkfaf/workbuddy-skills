// 本文件由 scripts/import-films.py 生成：原片 B 的 24.6–27.2 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-zero-score", {
  name: "0 错误 · 自检得分", dur: 2.6, orient: "landscape",
  use: "两个大数字并排：左边「0 错误」，右边分数滚动到位。",
  props: {
    texts: { def: ["错误", "自检得分"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 24.6, ["错误", "自检得分"]); },
});
