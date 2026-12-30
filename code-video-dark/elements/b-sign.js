// 本文件由 scripts/import-films.py 生成：原片 B 的 31.2–34.7 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-sign", {
  name: "一句话签名", dur: 3.5, orient: "landscape",
  use: "深色底上一根线描出一个框，中间一句话：「AI 写初稿，律师签字。」",
  props: {
    texts: { def: ["AI 写初稿，律师签字。"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 31.2, ["AI 写初稿，律师签字。"]); },
});
