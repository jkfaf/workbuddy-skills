/* director runtime — the whole contract is:  frame = render(t)
 *
 * A composition is one folder with index.html that loads this file and calls
 *   director.mount({ width, height, fps, duration, render(t) })
 * render(t) must draw the COMPLETE picture for time t (seconds) from scratch:
 *   no timers, no requestAnimationFrame, no Date.now(), no unseeded Math.random().
 * That makes every frame reproducible, seekable and checkable — the same idea Remotion
 * and HyperFrames are built on, reduced to one function so any engine fits inside:
 * DOM/CSS, Canvas 2D, SVG, WebGL, Three.js (call renderer.render() inside render(t)),
 * GSAP (call timeline.seek(t) inside render(t)).
 *
 * Helpers below are optional. Perception: give important DOM elements data-id / data-role;
 * for things drawn on a canvas, call director.mark(id, {x,y,w,h,text,role}) inside render(t)
 * so the checker can "see" them.
 */
(function () {
  const marks = new Map();
  const D = {
    config: null,
    mount(cfg) {
      const { width, height, fps = 30, duration, render, platform } = cfg;
      if (!width || !height || !duration || typeof render !== "function") throw new Error("director.mount needs width, height, duration, render(t)");
      D.config = { width, height, fps, duration, platform: platform || (height > width ? "phone" : "screen") };
      D._render = render;
      document.documentElement.style.background = "#000";
      const stage = document.getElementById("stage") || document.body.firstElementChild;
      if (stage) Object.assign(stage.style, { width: width + "px", height: height + "px", position: "relative", overflow: "hidden" });
      // preview mode: open index.html in a browser to watch it play in real time
      if (!window.__DIRECTOR_HEADLESS__) {
        const t0 = performance.now();
        const loop = () => { D.seek(((performance.now() - t0) / 1000) % duration); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    },
    async seek(t) {
      marks.clear();
      D.t = t;
      const r = D._render(t);
      if (r && typeof r.then === "function") await r;
    },
    mark(id, box) { marks.set(id, { id, ...box }); },
    marks() { return [...marks.values()]; },

    // ---------- time & easing ----------
    clamp: (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    /** progress of t inside [a,b] -> 0..1 (clamped) */
    prog: (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    lerp: (a, b, p) => a + (b - a) * p,
    ease: {
      linear: (p) => p,
      inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
      out: (p) => 1 - Math.pow(1 - p, 3),
      expoOut: (p) => (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)),
      in: (p) => p * p * p,
      backOut: (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
    },
    /** cubic-bezier like CSS */
    bezier(x1, y1, x2, y2) {
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u, dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
      return (x) => { let u = x; for (let i = 0; i < 8; i++) { const e = sx(u) - x, d = dx(u); if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; u -= e / d; } return sy(Math.min(1, Math.max(0, u))); };
    },
    /** critically-damped-ish spring value at time s after start (0 -> 1) */
    spring(s, { stiffness = 120, damping = 14, mass = 1 } = {}) {
      if (s <= 0) return 0; let x = 0, v = 0; const dt = 1 / 240;
      for (let i = 0; i < s / dt; i++) { const a = (-stiffness * (x - 1) - damping * v) / mass; v += a * dt; x += v * dt; }
      return x;
    },

    // ---------- deterministic randomness & noise ----------
    rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; },
    noise2(x, y, seed = 0) {
      const h = (i, j) => { let n = i * 374761393 + j * 668265263 + seed * 2147483647; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (q) => q * q * (3 - 2 * q);
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return (a + (b - a) * s(xf)) + ((c + (d - c) * s(xf)) - (a + (b - a) * s(xf))) * s(yf);
    },
    fbm(x, y, oct = 4, seed = 0) { let v = 0, amp = 0.5, f = 1; for (let o = 0; o < oct; o++) { v += amp * D.noise2(x * f, y * f, seed + o); f *= 2; amp *= 0.5; } return v; },

    /** sample points that make up a text/shape (for particles that assemble into words) */
    textPoints(text, { font = "900 360px serif", width = 1080, height = 600, step = 8, x, y } = {}) {
      const c = document.createElement("canvas"); c.width = width; c.height = height; const g = c.getContext("2d");
      g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(text, x ?? width / 2, y ?? height / 2);
      const d = g.getImageData(0, 0, width, height).data, pts = [];
      for (let j = 0; j < height; j += step) for (let i = 0; i < width; i += step) if (d[(j * width + i) * 4 + 3] > 128) pts.push([i, j]);
      return pts;
    },
  };
  window.director = D;
})();
