// gem-run.js — 把一个「Gem 系列」元件放进镜头里运行（每个 gem-*.js 包装文件都调用它）。
const GemRun = (() => {
  let all = null;
  const find = (id) => { all = all || [...gemElements(), ...gemElements2()]; return all.find((e) => e.id === id); };
  return function (S, id) {
    const el = find(id);
    const K = Gem.create(S.root, S.W, S.H);
    const tx = S.props.texts || [];
    K.T = (i, d) => (tx[i] != null && tx[i] !== "" ? String(tx[i]) : d);
    const r = el.make(K);
    return (t) => {
      K.clearFx();
      let dark = el.dark === 1 ? 1 : 0, stat = 0;
      r(t, (d) => (dark = d), (s) => (stat = s));
      K.background(t, dark, { stat });
    };
  };
})();
