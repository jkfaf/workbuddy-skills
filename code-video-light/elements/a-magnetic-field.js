// 本文件由 scripts/import-films.py 生成：原片 A 的 12.0–19.5 秒，代码原样运行（见 src/films/a.html）。
EL.def("a-magnetic-field", {
  name: "磁化成场 · 化作白光", dur: 7.5, orient: "landscape",
  use: "铁屑被中心磁化，排成一圈圈磁感线，最后化作一团白光：从混乱到秩序。",
  props: {
    texts: { def: ["零散的，是事实。", "看不见的，是秩序。", "劳动法普法问答"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "a", 12.0, ["零散的，是事实。", "看不见的，是秩序。", "劳动法普法问答"]); },
});
