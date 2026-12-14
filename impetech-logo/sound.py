# Sound signature for the Impetech logo (brief section 6), synthesised.
# python3 sound.py <dur> <out.wav>   (3 s standard, 4 s institutional)
import numpy as np, wave, sys
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 3.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out/sound.wav'
SR = 48000; N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)

def lp(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def env(t0, att, dec):
    k = t - t0
    return np.where(k < 0, 0, np.where(k < att, k / att, np.exp(-(k - att) / dec)))
def win(a, b, p=1.0):
    k = np.clip((t - a) / (b - a), 0, 1); return np.sin(np.pi * k) ** p
def add(x, g=1.0, pan=0.0):
    global L, R
    L += x * g * np.sqrt((1 - pan) / 2) * 1.414; R += x * g * np.sqrt((1 + pan) / 2) * 1.414

nz = rng.standard_normal(N); nz2 = rng.standard_normal(N)
# 0.00 discreet ocean ambience (slow swell), fades as the water dissolves (1.6-2.0)
amb = lp(nz, 380) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * np.clip(t / 0.25, 0, 1) * np.clip((2.05 - t) / 0.45, 0, 1)
add(amb, 0.55, -0.2); add(lp(nz2, 380) * np.clip(t / 0.25, 0, 1) * np.clip((2.05 - t) / 0.45, 0, 1), 0.45, 0.2)
# 0.30 soft air displacement following the descent (accelerating)
k = np.clip((t - 0.30) / 0.35, 0, 1)
air = (lp(nz, 2400) - lp(nz, 500)) * k ** 2.5 * (t < 0.66)
add(air, 0.9)
# 0.65 short immersion: muffled plunge, no big splash
add(lp(hp(nz2, 200), 1600) * env(0.65, 0.004, 0.07), 0.9)
add(np.sin(2 * np.pi * (95 * (t - .65) - 120 * (t - .65) ** 2)) * env(0.65, 0.003, 0.09) * (t > .65), 0.5)
# underwater movement 0.66-1.15: dark swoosh
add(lp(nz, 260) * win(0.66, 1.15, 1.5), 1.6, -0.3)
# 1.10 low underwater frequency
add(np.sin(2 * np.pi * 46 * t + 2 * np.sin(2 * np.pi * 3 * t)) * win(1.10, 1.95, 1.2), 0.55)
add(np.sin(2 * np.pi * 92 * t) * win(1.10, 1.95, 2), 0.12)
# 1.40 subtle mechanical movement: fine ratchet ticks following the gear reveal
for i, tt in enumerate(np.cumsum([1.36] + [0.042 + 0.006 * j for j in range(9)])):
    tick = hp(nz2, 3000) * env(tt, 0.0005, 0.006) + np.sin(2 * np.pi * 2300 * t) * env(tt, 0.0005, 0.01)
    add(tick, 0.10 * (1 - i / 14), 0.25)
# 1.90 precise metallic lock
lock = sum(np.sin(2 * np.pi * f * t) * env(1.90, 0.0008, d) * g for f, d, g in [(1480, .05, .5), (2350, .035, .35), (3720, .02, .25)])
add(lock + hp(nz, 2500) * env(1.90, 0.0005, 0.008) * .8, 0.35)
add(np.sin(2 * np.pi * 120 * t) * env(1.90, 0.002, 0.05), 0.35)
# 2.20 short institutional chord (E major add9, soft bell-pad), dissipates by the end
for f, g, p in [(82.4, .16, 0), (164.8, .14, -.2), (246.9, .10, .2), (311.1, .07, -.3), (369.9, .05, .3), (493.9, .04, 0)]:
    tone = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 2 * f * t + .4)
    add(tone * env(2.20, 0.03, 0.55 * (DUR - 2.2)) * (t > 2.2), g, p)
x = np.stack([L, R], 1)
x *= np.clip((DUR - t) / (0.35 if DUR <= 3 else 0.6), 0, 1)[:, None]      # 3.00: dissipation
x /= np.abs(x).max() / 0.89
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype('<i2').tobytes())
print('ok', OUT)
