// 本文件由 scripts/import-films.py 生成：原片 A 的 42.0–48.0 秒，代码原样运行（见 src/films/a.html）。
EL.def("a-ch5-carousel", {
  name: "第五章 · 分寸", dur: 6.0, orient: "landscape",
  use: "几张卡片像旋转木马一样在空间里转过：讲几种不同情形的分寸。",
  props: {
    texts: { def: ["专业，", "也有分寸。", "不承诺结果", "不报律师费", "工伤，只给方向"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "a", 42.0, ["专业，", "也有分寸。", "不承诺结果", "不报律师费", "工伤，只给方向"]); },
});
