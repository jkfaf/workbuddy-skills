// core.js — 旧接口 Core.draw 的兼容层：原来画「光核」的地方，现在一律画定稿标志「三面棱光」（见 mark.js）。
// Core.draw(c, x, y, r, t, s)：s.dark 深浅底，s.a 透明度，s.form 成形 0..1（三面从外合拢），s.ring/tilt 用来带一点三维转动。
const Core = {
  draw(c, x, y, r, t, s = {}) {
    const form = s.form ?? 1, a = (s.a ?? 1) * Math.min(1, form * 3);
    if (a <= 0.003) return;
    const ex = Math.max(0, 1 - form) * 1.1;                  // 没成形时三面是分开的
    const wob = (s.breath ?? 0.4) * 0.12;                     // 轻微的三维摆动，代替原来的「呼吸」
    Mark.draw(c, x, y, r * 1.15, { dark: s.dark ? 1 : 0, alpha: a, explode: ex, yaw: (1 - form) * -1.2 + Math.sin(t * 0.6) * wob, pitch: (1 - form) * 0.8 + Math.sin(t * 0.8 + 1) * wob * 1.4 });
  },
};
if (typeof window !== "undefined") window.Core = Core;
