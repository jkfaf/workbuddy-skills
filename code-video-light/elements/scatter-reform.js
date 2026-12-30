// scatter-reform 字母炸散重组
// 精髓：①旧句子不是一下炸开，而是几个字先「松动」——各自往上/下/左/右挪一点，其余的字还停着；
//      ②一个硬切：新句子的字已经散在画面各处，个头大小不一，带运动模糊和蓝粉拖影；
//      ③它们减速飞回原位，先到的多、最后几个字慢慢一个个落定；④拼好后整行缓慢下移一点。
EL.def("scatter-reform", {
  name: "字母炸散重组", dur: 2.1, use: "从上一句过渡到下一句：旧句松动散开，新句从四处飞回来拼好。",
  props: {
    from: { def: "看清辞退理由", max: 12, note: "旧句" },
    to: { def: "再算清，该赔多少钱", max: 12, note: "新句" },
  },
  build(S) {
    const { seg, lerp, E, hash, C } = EL;
    const m = Math.min(S.W, S.H) / 720;
    const bg = EL.bgMist(S);
    const cam = S.center(S.root);
    const FS = 50 * m * (S.P ? 1.15 : 1);
    const OLD = EL.line(S, cam, S.props.from, FS, { color: C.ink }, 500);
    const NEW = EL.line(S, cam, S.props.to, FS, { color: C.ink }, 500);
    const T_CUT = 0.73;
    const sx = S.P ? S.W * 0.42 : S.W * 0.36, sy = S.P ? S.H * 0.3 : S.H * 0.34;
    OLD.sp.forEach((s, i) => { s.t0 = 0.25 + hash(i, 1) * 0.42; const a = Math.floor(hash(i, 2) * 4); s.dx = [0.3, -0.2, -1, 1][a] * FS * (1.4 + 1.6 * hash(i, 3)); s.dy = [-1, 1, -0.3, 0.2][a] * FS * (1.0 + hash(i, 4) * 1.4); });
    NEW.sp.forEach((s, i) => {
      const ang = hash(i, 5) * Math.PI * 2, r = 0.35 + 0.65 * hash(i, 6);
      s.ox = Math.cos(ang) * sx * r; s.oy = Math.sin(ang) * sy * r; s.sc = 1 + hash(i, 7) * 1.2;
      s.del = hash(i, 8) < 0.6 ? hash(i, 9) * 0.15 : 0.2 + hash(i, 9) * 0.45; s.dur = 0.35 + hash(i, 10) * 0.45;
      const ra = hash(i, 13) * Math.PI * 2; s.has = hash(i, 14) < 0.8; s.rx = Math.cos(ra) * FS * (1.2 + hash(i, 15) * 2.2); s.ry = Math.sin(ra) * FS * (1.0 + hash(i, 16) * 1.6); s.snap = 0.85 + hash(i, 17) * 0.65;
      s.tint = hash(i, 11) < 0.35 ? (hash(i, 12) < 0.5 ? "#e0567f" : "#5a74e8") : null;
    });
    return (t) => {
      bg.frame(t);
      const drift = 6 * m * E.ioS(seg(t, 1.6, 2.1));
      EL.drive(OLD.sp, (s, tt) => {
        if (tt >= T_CUT) return null;
        const k = E.outC(seg(tt, s.t0, s.t0 + 0.3)) * 0.7 + 0.3 * seg(tt, s.t0, T_CUT + 0.2);
        return { x: s.x + s.dx * k, y: s.dy * k, o: 1 };
      }, t);
      EL.drive(NEW.sp, (s, tt) => {
        if (tt < T_CUT) return null;
        const d = tt - T_CUT, near = Math.exp(-d / 0.06);
        const res = s.has ? 1 - E.outC(seg(tt, s.snap, s.snap + 0.14)) : 0;
        return { x: s.x + s.ox * near + s.rx * res * (1 - near), y: s.oy * near + s.ry * res * (1 - near) + drift, s: lerp(1, s.sc, near), o: 1, color: s.tint && near > 0.05 ? EL.mix(C.ink, s.tint, Math.min(1, near * 1.6)) : C.ink };
      }, t);
    };
  },
});
