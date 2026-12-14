# Sound design + score for the Impetech brand film (10 s), synthesised. -> out/sound.wav
import numpy as np, wave
SR, DUR = 48000, 10.0
N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(21)
L = np.zeros(N); R = np.zeros(N)

def lp(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def env(t0, att, dec):
    k = t - t0; return np.where(k < 0, 0, np.where(k < att, k / att, np.exp(-(k - att) / dec)))
def win(a, b, fi=.15, fo=.15):
    return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
def add(x, g=1.0, pan=0.0):
    global L, R
    L += x * g * np.sqrt((1 - pan) / 2) * 1.414; R += x * g * np.sqrt((1 + pan) / 2) * 1.414

nz = rng.standard_normal(N); nz2 = rng.standard_normal(N)
WATER = 3.05                                    # moment the camera goes under

# --- above water: wind + sea, platform hum, rope, welding ---
above = win(0, WATER + .1, .3, .12)
add(lp(nz, 700) * (0.7 + 0.3 * np.sin(2 * np.pi * .4 * t)) * above, 0.35, -0.3)
add(lp(nz2, 450) * (0.7 + 0.3 * np.sin(2 * np.pi * .3 * t + 1)) * above, 0.35, 0.3)
add(np.sin(2 * np.pi * 60 * t) * .5 * above * win(0, 2.6), 0.05)                       # platform hum
add(hp(lp(nz, 3000), 900) * env(.72, .02, .18), 0.25, 0.4)                              # rope zip
# welding: crackling arc 1.25-2.15 + sparks sizzle
arc = win(1.25, 2.15, .04, .1)
crack = (rng.random(N) < 0.004).astype(float); crack = lp(crack * rng.standard_normal(N) * 9, 5000)
add((hp(nz, 2500) * (0.5 + 0.5 * (rng.random(N) > .5)) * .35 + crack) * arc, 0.45, 0.35)
add(hp(nz2, 4000) * win(1.85, 2.7, .1, .2) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t))), 0.12, 0.2)
# --- plunge ---
add(lp(hp(nz, 150), 2500) * env(WATER, .01, .18), 0.9)
add(np.sin(2 * np.pi * (70 * (t - WATER) - 40 * (t - WATER) ** 2)) * env(WATER, .005, .35) * (t > WATER), 0.6)
k = np.clip((t - (WATER - .45)) / .45, 0, 1)
add((lp(nz2, 3000) - lp(nz2, 300)) * k ** 3 * (t < WATER + .02), 0.7)                   # downward whoosh
# --- under water ---
under = win(WATER, 8.2, .2, .4)
add(lp(nz, 160) * under, 2.2, -0.2); add(lp(nz2, 160) * under, 2.2, 0.2)
for tb in (3.85, 4.75):                                                                 # diver exhale bubbles
    for j in range(16):
        t0 = tb + j * .035 + rng.uniform(0, .02); f = rng.uniform(500, 1300)
        kk = t - t0; add(np.sin(2 * np.pi * (f * kk + 3000 * kk * kk)) * env(t0, .002, .02) * (kk > 0), 0.05, rng.uniform(-.5, .2))
add(lp(hp(nz, 1500), 6000) * env(4.3, .001, .02) + np.sin(2 * np.pi * 1700 * t) * env(4.3, .001, .015), 0.15, -.3)   # torch click
# metallic shimmer as the curve appears 4.9-7.4
for i, f in enumerate([1318.5, 1975.5, 2637.0, 2959.9, 3951.1]):
    t0 = 4.95 + i * .45
    add(np.sin(2 * np.pi * f * t) * np.sin(2 * np.pi * f * 1.003 * t) * env(t0, .25, .9) * (t > t0), 0.05, -.4 + i * .2)
add(hp(nz, 5000) * win(4.9, 7.4, .6, .6) * .5, 0.06)
# gear ticks 6.9-7.4, green lock at 7.55
for i, tt in enumerate(6.92 + np.arange(8) * .062):
    add(hp(nz2, 2500) * env(tt, .0005, .006) + np.sin(2 * np.pi * 2100 * t) * env(tt, .0005, .01), 0.1, .25)
lock = sum(np.sin(2 * np.pi * f * t) * env(7.55, .001, d) * g for f, d, g in [(880, .08, .5), (1480, .05, .4), (2350, .03, .3)])
add(lock + lp(nz, 900) * env(7.55, .002, .05), 0.4)
# --- score: pulse (100 BPM) and rising pad, E minor -> E major at the logo ---
beat = 0.6
for i in range(13):
    tb = .3 + i * beat
    if tb > 7.9: break
    add(np.sin(2 * np.pi * 42 * t + 6 * np.exp(-np.maximum(t - tb, 0) * 30)) * env(tb, .004, .22) * (t > tb), 0.32 * (0.6 + 0.4 * i / 12))
def pad(freqs, a, b, g, fi=.8, fo=.5):
    w = win(a, b, fi, fo)
    for j, f in enumerate(freqs):
        v = sum(np.sin(2 * np.pi * f * (1 + d) * t + j) for d in (-.003, 0, .003)) / 3
        add(v * w, g / len(freqs) ** .5, (j % 3 - 1) * .35)
pad([82.41, 123.47, 164.81, 196.0], 0.0, 3.2, .10)          # Em above
pad([65.41, 98.0, 130.81, 164.81], 3.0, 5.6, .11)           # C under water
pad([73.42, 110.0, 146.83, 185.0], 5.4, 8.1, .12, .5, .3)   # D rising
# riser into the logo
k = np.clip((t - 7.0) / 1.25, 0, 1)
add((lp(nz, 6000) - lp(nz, 600)) * k ** 2.5 * (t < 8.25), 0.35)
# logo hit 8.25 + E major chord
add(np.sin(2 * np.pi * 41 * t) * env(8.25, .005, .6), 0.8)
add(lp(nz2, 400) * env(8.25, .003, .25), 0.5)
for f, g, p in [(82.41, .16, 0), (164.81, .13, -.2), (207.65, .09, .25), (246.94, .09, -.3), (329.63, .07, .3), (415.3, .05, 0), (493.88, .04, -.1)]:
    tone = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t + .5)
    add(tone * env(8.25, .04, 1.1) * (t > 8.25), g, p)
x = np.stack([L, R], 1)
x *= np.clip((DUR - t) / .5, 0, 1)[:, None] * np.clip(t / .15, 0, 1)[:, None]
x /= np.abs(x).max() / 0.89
with wave.open('out/sound.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype('<i2').tobytes())
print('ok')
