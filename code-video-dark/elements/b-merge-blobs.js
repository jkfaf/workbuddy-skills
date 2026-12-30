// 本文件由 scripts/import-films.py 生成：原片 B 的 38.5–45.3 秒，代码原样运行（见 src/films/b.html）。
EL.def("b-merge-blobs", {
  name: "两团光融合", dur: 6.8, orient: "landscape",
  use: "左右两团光靠拢、融合成一团：讲「两样东西合在一起」。",
  props: {
    texts: { def: ["案件材料", "案件数据库", "接入案件数据库", "一键生成文书"], note: "画面上的文字，按顺序一一替换（个数和长度尽量与原文相近）" },
  },
  build(S) { return FilmRun(S, "b", 38.5, ["案件材料", "案件数据库", "接入案件数据库", "一键生成文书"]); },
});
