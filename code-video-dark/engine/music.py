"""music.py — 配乐 + 音效。段落跟着分镜走（前奏 → 主段 → 过门 → 主段二 → 收）。
用法：python3 music.py sfx.json plan.json out.wav（plan 里有 bpm、mood、每小节的段落 sect、片长 DUR）"""
import sys, json, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
sfx = json.load(open(sys.argv[1])); PLAN = json.load(open(sys.argv[2])); DUR = float(PLAN['DUR']); N = int(SR * DUR)
BPM = PLAN.get('bpm', 74); BEAT = 60 / BPM; BAR = BEAT * 4; S16 = BEAT / 4
rng = np.random.default_rng(11)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
class Bus:
    def __init__(s): s.L = np.zeros(N); s.R = np.zeros(N)
    def add(s, sig, t0, g=1.0, pan=0.0):
        i = int(max(0, t0) * SR); x = sig[:max(0, N - i)] * g
        s.L[i:i + len(x)] += x * np.sqrt(0.5 * (1 - pan)) * 1.414; s.R[i:i + len(x)] += x * np.sqrt(0.5 * (1 + pan)) * 1.414
pads, arp, bass, drums, fx, lead = Bus(), Bus(), Bus(), Bus(), Bus(), Bus()
bar = lambda b, beat=0: (b * 4 + beat) * BEAT

# 和弦：Bm  G  D  A（D 大调 vi–IV–I–V），每小节一个
PROGS = {
  "calm":   [(47, [59, 62, 66, 69]), (43, [55, 59, 62, 66]), (50, [57, 62, 66, 69]), (45, [57, 61, 64, 69])],   # Bm G D A
  "bright": [(50, [62, 66, 69, 74]), (45, [57, 61, 64, 69]), (47, [59, 62, 66, 71]), (43, [55, 59, 62, 67])],   # D A Bm G
  "tense":  [(40, [52, 55, 59, 64]), (36, [52, 55, 60, 64]), (43, [55, 59, 62, 67]), (38, [54, 57, 62, 66])],   # Em C G D
}
TONIC = {"calm": (38, [50, 57, 62, 66, 69, 74]), "bright": (38, [50, 57, 62, 66, 69, 74]), "tense": (40, [52, 59, 64, 67, 71, 76])}
MOOD = PLAN.get("mood", "calm"); PROG = PROGS.get(MOOD, PROGS["calm"])
chord = lambda b: PROG[b % 4]

# ---------- 音色
def pad(notes, d, bright=1.0):
    t = tt(d); s = np.zeros_like(t)
    for m in notes:
        f = mtof(m)
        for det in (-0.12, 0.0, 0.11):
            ph = rng.uniform(0, 6.28); s += (2 * ((f * (1 + det / 100) * t + ph / 6.28) % 1) - 1) * 0.12   # 锯齿
    env = np.minimum(t / 0.9, 1) * np.minimum((d - t) / 1.2, 1).clip(0, 1)
    return lp(s, 1400 * bright + 600 * np.sin(np.pi * 0) , 2) * env
def pluck(m, d=0.5, bright=1.0):
    t = tt(d); f = mtof(m); glide = 1 + 0.012 * np.exp(-t * 30)                   # 起音一点点滑音
    s = (2 * ((f * glide * t) % 1) - 1) * 0.6 + np.sin(2 * np.pi * f * 2 * t) * 0.2
    env = np.exp(-t * 7) * np.minimum(t / 0.004, 1)
    # 包络滤波：用两段低通混合近似
    a = lp(s, 4500 * bright); b = lp(s, 900)
    k = np.exp(-t * 12); return (a * k + b * (1 - k)) * env
def subbass(m, d):
    t = tt(d); f = mtof(m); s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)   # 二、三次谐波让手机外放也听得到
    env = np.minimum(t / 0.02, 1) * np.minimum((d - t) / 0.06, 1).clip(0, 1); return np.tanh(s * 1.2) * env * 0.6
def kick():
    t = tt(0.45); f = 48 + 90 * np.exp(-t * 28); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    click = bp(rng.standard_normal(len(t)), 1500, 5000) * np.exp(-t * 300) * 0.15; return s + click
def snap():
    t = tt(0.25); n = bp(rng.standard_normal(len(t)), 1200, 7000) * np.exp(-t * 26); b = np.sin(2 * np.pi * 220 * t) * np.exp(-t * 40) * 0.3; return (n + b) * 0.7
def hat(open_=False):
    t = tt(0.18 if open_ else 0.06); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (18 if open_ else 70)) * 0.5
def bell(m, d=2.5):
    t = tt(d); f = mtof(m); s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.5 + r)) for r, a in [(1, 1), (2.76, 0.4), (5.4, 0.15), (2, 0.3)])
    return s * np.minimum(t / 0.003, 1)
def noise_sweep(d, f0, f1, peak=0.6):
    t = tt(d); x = rng.standard_normal(len(t)); out = np.zeros_like(x); n = 8
    for k in range(n):
        a, b = int(k * len(t) / n), int((k + 1) * len(t) / n); fc = f0 * (f1 / f0) ** ((k + 0.5) / n)
        seg_ = bp(x, max(60, fc * 0.6), min(SR / 2 - 200, fc * 1.6)); out[a:b] = seg_[a:b]
    env = np.where(t / d < peak, (t / d / peak) ** 2, ((1 - t / d) / (1 - peak)) ** 1.5); return out * env
def riser(d):
    t = tt(d); s = noise_sweep(d, 400, 9000, 0.98) * 0.7; tone = np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2 * 0.15; return s + tone
def impact():
    t = tt(3.0); boom = np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 8)) / SR) * np.exp(-t * 1.6)
    crack = bp(rng.standard_normal(len(t)), 800, 9000) * np.exp(-t * 10) * 0.5; return np.tanh((boom * 1.4 + crack))
def reverse_swell(d):
    t = tt(d); x = hp(rng.standard_normal(len(t)), 3000) * (t / d) ** 3; return x * 0.5

# ---------- 编曲：段落来自剧本（每小节一个：intro / drop / pre / drop2 / thin / end）
SECTS = PLAN["sect"]; NB = len(SECTS); SECT = {b: SECTS[b] for b in range(NB)}
END0 = next((b for b in range(NB) if SECTS[b] == "end"), NB)
d2count = 0
for b in range(END0):
    root, notes = chord(b); s = SECT[b]
    pads.add(pad(notes + [notes[1] + 12], BAR + 0.6, 0.6 if s == "intro" else 1.0), bar(b), 0.32 if s == "intro" else 0.4)
    if s in ("drop", "pre", "drop2", "thin"):
        half = s == "pre"
        for beat in range(4):
            if half and beat >= 2: continue
            bass.add(subbass(root - 12, BEAT * 0.95), bar(b, beat), 0.55)
        if s != "thin":
            for beat in (0, 2):
                if half and beat == 2: continue
                drums.add(kick(), bar(b, beat), 0.8)
            drums.add(snap(), bar(b, 2), 0.35 if not half else 0)
            for k in range(16):
                if half and k >= 8: continue
                drums.add(hat(k % 4 == 2), bar(b) + k * S16, (0.14 if k % 2 else 0.22) * (0.8 + 0.2 * rng.random()), 0.3 if k % 2 else -0.2)
        pat = [0, 1, 2, 3, 2, 1, 3, 2] if s != "drop2" else [0, 2, 3, 4, 3, 2, 4, 3]
        tones = notes + [notes[0] + 12, notes[1] + 12]
        for k in range(8):
            if half and k >= 4: continue
            m = tones[pat[k] % len(tones)] + 12; arp.add(pluck(m, 0.55, 1.2 if s == "drop2" else 0.9), bar(b) + k * BEAT / 2, 0.22, (-0.4 if k % 2 else 0.4))
        if s == "drop2":
            d2count += 1
            if d2count >= 3 and d2count % 2 == 1:        # 副旋律（铃），隔一小节出现一次
                for k, m in enumerate([notes[3] + 12, notes[2] + 12, notes[1] + 12]): lead.add(bell(m, 2.0), bar(b, k * 1.33), 0.08, 0.2)
    if s == "intro":
        for k in range(8): drums.add(bell(93 if k % 2 else 88, 0.4) * 0.3, bar(b) + k * BEAT / 2, 0.05 * (1 + min(b, 3)), 0.5 if k % 2 else -0.5)   # 滴答
# 结尾：完整的主和弦
troot, tnotes = TONIC.get(MOOD, TONIC["calm"])
endlen = max(BAR * 1.2, DUR - bar(END0))
pads.add(pad(tnotes, endlen + 0.5, 1.2), bar(END0), 0.45)
bass.add(subbass(troot, min(BAR * 1.6, endlen)), bar(END0), 0.5)
for k, m in enumerate([tnotes[-3] + 12, tnotes[-2] + 12, tnotes[-1], tnotes[-1] + 12]): lead.add(bell(m, 3.5), bar(END0) + 0.1 + k * 0.09, 0.1, -0.3 + 0.2 * k)
# 上扬与反向：第一次 drop 前、drop2 前、结尾前
first_drop = next((b for b in range(NB) if SECTS[b] in ("drop", "drop2")), None)
d2 = next((b for b in range(NB) if SECTS[b] == "drop2"), None)
if first_drop: fx.add(riser(BEAT * 2), bar(first_drop) - BEAT * 2, 0.35)
if d2 is not None:
    pre = d2 - 1
    if pre >= 0 and SECTS[pre] == "pre": fx.add(riser(BAR * 0.5), bar(pre, 2) - 0.05, 0.5)
    fx.add(reverse_swell(BAR * 0.5), bar(d2) - BAR * 0.5, 0.5); fx.add(impact(), bar(d2), 0.8)
fx.add(reverse_swell(BEAT * 2), bar(END0) - BEAT * 2, 0.45)

# ---------- 音效（画面事件）
def bloom(d=2.2):
    t_ = tt(d); x = np.sin(2 * np.pi * 55 * t_) + 0.3 * np.sin(2 * np.pi * 110 * t_) + 0.1 * np.sin(2 * np.pi * 165 * t_)
    return np.tanh(x * 1.3) * np.minimum(t_ / 0.05, 1) * np.exp(-t_ * 1.6) * 0.7
def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
for t0, kind, g in sfx:
    if kind == "key": fx.add(mixs(hp(rng.standard_normal(int(0.03 * SR)), 3000)[:len(tt(0.03))] * np.exp(-tt(0.03) * 120) * 0.5, bell(100, 0.08) * 0.1), t0, 0.35 * g, 0.1)
    elif kind in ("swish", "card"): fx.add(noise_sweep(0.45, 800, 6000, 0.5) * 0.6, t0, 0.35 * g, 0.2)
    elif kind == "whoosh": fx.add(noise_sweep(1.1, 300, 5000, 0.75), t0, 0.32 * g, -0.2)
    elif kind == "scatter":
        for k in range(10): fx.add(bell(96 + int(rng.integers(0, 8)), 0.5) * 0.4, t0 + k * 0.035, 0.08 * g, rng.uniform(-0.8, 0.8))
    elif kind == "pop": fx.add(np.sin(2 * np.pi * np.cumsum(400 + 500 * np.exp(-tt(0.15) * 30)) / SR) * np.exp(-tt(0.15) * 25), t0, 0.25 * g)
    elif kind == "chip": fx.add(mixs(bell(91, 0.6) * 0.6, hp(rng.standard_normal(int(0.012 * SR)), 4000) * 0.15), t0, 0.22 * g, 0.3)
    elif kind == "tick": fx.add(bell(88, 0.3) * 0.5, t0, 0.2 * g)
    elif kind == "count":
        for k in range(16): fx.add(hp(rng.standard_normal(int(0.012 * SR)), 5000) * 0.5, t0 + k * 0.065 * (1 + k * 0.03), 0.18 * g)
    elif kind == "ding": fx.add(bell(86, 2.5), t0, 0.22 * g)
    elif kind == "gather": fx.add(noise_sweep(0.8, 5000, 600, 0.3), t0, 0.25 * g)
    elif kind == "check": fx.add(mixs(pluck(83, 0.4, 1.4), bell(95, 0.4) * 0.3), t0, 0.3 * g, 0.2)
    elif kind == "word": fx.add(lp(rng.standard_normal(int(0.2 * SR)), 900) * np.exp(-tt(0.2) * 18) * 0.6, t0, 0.3 * g)
    elif kind == "converge":
        for k in range(14): fx.add(bell(98 - k, 0.6) * 0.3, t0 + k * 0.05, 0.07 * g, rng.uniform(-0.7, 0.7))
    elif kind == "star": fx.add(mixs(bell(86, 3.0), bell(93, 3.0) * 0.5), t0, 0.18 * g)
    # ---- 开场光核
    elif kind == "o_gather":
        for k in range(16): fx.add(bell(86 + [0, 2, 4, 7, 9][k % 5] + 12 * (k // 10), 0.9) * 0.3, t0 + k * 0.07 * (1 - k * 0.02), 0.1 * g, rng.uniform(-0.8, 0.8))
        fx.add(hp(rng.standard_normal(int(1.3 * SR)), 4000) * (tt(1.3) / 1.3) ** 3 * 0.4, t0, 0.4 * g)
    elif kind == "o_form":
        fx.add(bloom(), t0, 0.8 * g)
        for k, m in enumerate([74, 78, 81, 86]): lead.add(bell(m, 3.5), t0 + k * 0.04, 0.12 * g, -0.3 + 0.2 * k)
    elif kind == "o_ring":
        d = 1.25; t_ = tt(d); tone = np.sin(2 * np.pi * np.cumsum(1800 + 900 * t_ / d) / SR) * np.sin(np.pi * t_ / d) ** 2 * 0.12
        fx.add(noise_sweep(d, 2500, 9000, 0.8) * 0.5 + tone, t0, 0.35 * g, 0.3)
    elif kind == "o_through":
        d = 1.1; t_ = tt(d); fx.add(hp(rng.standard_normal(len(t_)), 2500) * (t_ / d) ** 3 * 0.5 + noise_sweep(d, 500, 6000, 0.92) * 0.5, t0, 0.5 * g)
        fx.add(bloom(1.8) * 0.8, t0 + 0.85, 0.7 * g)
        for k, m in enumerate([86, 90, 93, 98]): lead.add(bell(m, 2.0) * 0.5, t0 + 0.9 + k * 0.05, 0.1 * g, -0.4 + 0.27 * k)
        fx.add(noise_sweep(1.6, 6000, 900, 0.15) * 0.5, t0 + 0.9, 0.3 * g)
    elif kind == "o_reveal":
        for k, m in enumerate([62, 66, 69, 74]): t_ = tt(1.6); arp.add((2 * ((mtof(m) * t_) % 1) - 1) * np.exp(-t_ * 4) * 0.2, t0 + k * 0.03, 0.5 * g, -0.2 + 0.13 * k)
    # ---- 新镜头
    elif kind == "typing":
        for k in range(5): fx.add(hp(rng.standard_normal(int(0.02 * SR)), 3500) * np.exp(-tt(0.02) * 160), t0 + k * 0.09, 0.12 * g, 0.2)
    elif kind == "bubble": fx.add(np.sin(2 * np.pi * np.cumsum(500 + 700 * (1 - np.exp(-tt(0.12) * 25))) / SR) * np.exp(-tt(0.12) * 22), t0, 0.28 * g, 0.1)
    elif kind == "mark": fx.add(bp(rng.standard_normal(int(0.5 * SR)), 1500, 6000) * np.sin(np.pi * tt(0.5) / 0.5) ** 2 * 0.5, t0, 0.22 * g, 0.2)
    elif kind == "node": fx.add(mixs(pluck(76 + int(rng.integers(0, 3)) * 2, 0.5, 1.2), bell(88, 0.6) * 0.25), t0, 0.3 * g)
    elif kind == "stamp":
        fx.add(np.tanh(np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-tt(0.5) * 20)) / SR) * np.exp(-tt(0.5) * 9) * 2) * 0.8, t0, 0.5 * g)
        fx.add(bp(rng.standard_normal(int(0.15 * SR)), 1000, 6000) * np.exp(-tt(0.15) * 30), t0, 0.3 * g)
    elif kind in ("riser", "impact"): pass   # 已由编曲给出

# ---------- 混音：pad 跟着 kick 侧链；各轨高通；总线混响 + 压缩
kick_env = np.zeros(N)
for b in range(NB):
    if SECT[b] in ("drop", "pre", "drop2"):
        for beat in (0, 2):
            if SECT[b] == "pre" and beat == 2: continue
            i = int(bar(b, beat) * SR); n = min(N - i, int(0.35 * SR)); kick_env[i:i + n] = np.maximum(kick_env[i:i + n], np.exp(-np.arange(n) / SR * 9))
duck = 1 - 0.55 * kick_env
# break 段（第 5 小节后半）pad 渐渐高通
ir_n = int(SR * 2.8); ti = np.arange(ir_n) / SR; ir = lp(rng.standard_normal(ir_n) * np.exp(-ti / 0.9), 6000) / np.sqrt(ir_n) * 3.2
def proc(bus, hpf, rev, gain):
    L, R = hp(bus.L, hpf), hp(bus.R, hpf)
    if bus is bass: L = L + 0.3 * bp(np.tanh(L * 4), 160, 900); R = R + 0.3 * bp(np.tanh(R * 4), 160, 900)   # 手机外放能听到的低音泛音
    if rev: L = L + fftconvolve(L, ir)[:N] * rev; R = R + fftconvolve(R, ir)[:N] * rev
    return L * gain, R * gain
mix = [proc(pads, 140, 0.35, 1.0), proc(arp, 200, 0.45, 1.25), proc(bass, 28, 0, 0.82), proc(drums, 30, 0.08, 1.0), proc(fx, 60, 0.3, 1.0), proc(lead, 300, 0.6, 1.2)]
L = mix[0][0] * duck + mix[1][0] * (0.6 + 0.4 * duck) + sum(m[0] for m in mix[2:]); R = mix[0][1] * duck + mix[1][1] * (0.6 + 0.4 * duck) + sum(m[1] for m in mix[2:])
fade = np.interp(np.arange(N) / SR, [0, 0.05, DUR - 1.2, DUR], [0, 1, 1, 0]); L *= fade; R *= fade
# 简单总线压缩（软膝 RMS）
env = np.sqrt(lp((L ** 2 + R ** 2) / 2, 8) .clip(1e-9)); gr = np.minimum(1, (0.25 / env) ** 0.35); L *= gr; R *= gr
pk = max(np.abs(L).max(), np.abs(R).max()); L *= 0.95 / pk; R *= 0.95 / pk
with wave.open(sys.argv[3], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes())
from scipy.signal import welch
f, p = welch(L + R, SR, nperseg=8192); print("低频(<200Hz)占比 %.0f%%" % (100 * p[f < 200].sum() / p.sum()))
