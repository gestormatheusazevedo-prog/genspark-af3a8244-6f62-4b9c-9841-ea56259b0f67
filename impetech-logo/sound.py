# Synthesised sound design for the Impetech logo sting (5.5 s, 48 kHz stereo) -> out/sound.wav
import numpy as np, wave, os
SR, DUR = 48000, 5.5
N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def lp(x, a):  # one-pole low-pass, a in (0,1)
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def env(t0, att, dec, n=None):
    k = t - t0; e = np.where(k < 0, 0, np.where(k < att, k / att, np.exp(-(k - att) / dec)))
    return e
def add(sig, g=1.0, pan=0.0):
    global L, R
    L += sig * g * np.sqrt((1 - pan) / 2) * 1.41; R += sig * g * np.sqrt((1 + pan) / 2) * 1.41

noise = rng.standard_normal(N)
# 1. falling whoosh 0.0-0.62: noise with rising brightness
k = np.clip(t / 0.62, 0, 1)
wh = lp(noise, 0.02) * 0 + noise
bright = lp(noise, 0.08) - lp(noise, 0.01)
fall = bright * (k ** 2.2) * (t < 0.64) * np.where(t < 0.62, 1, np.clip(1 - (t - 0.62) / 0.02, 0, 1))
add(fall, 0.55)
# 2. water drop at 0.62: pitched 'bloop' (sine sweep up) + splash noise
k = t - 0.62
f = 520 + 900 * np.clip(k / 0.09, 0, 1) ** .6
ph = 2 * np.pi * np.cumsum(f) / SR
add(np.sin(ph) * env(0.62, 0.003, 0.05) * (k > 0), 0.35)
splash = (noise - lp(noise, 0.25)) * env(0.62, 0.002, 0.09)
add(splash, 0.35, -0.1); add(np.roll(splash, 240), 0.25, 0.15)
# low thump of the impact
add(np.sin(2 * np.pi * 70 * t) * env(0.62, 0.004, 0.12), 0.45)
# 3. underwater swoosh 0.66-1.25: muffled noise swell panning left
k = np.clip((t - 0.66) / 0.56, 0, 1)
uw = lp(noise, 0.015) * np.sin(np.pi * k) ** 1.5 * (t > 0.66) * (t < 1.22)
add(uw, 2.2, -0.35)
# bubbles
for i in range(9):
    t0 = 0.7 + i * 0.055 + rng.uniform(0, .03); fr = rng.uniform(700, 1500)
    kk = t - t0; b = np.sin(2 * np.pi * (fr * kk + 2500 * kk * kk)) * env(t0, 0.002, 0.018) * (kk > 0)
    add(b, 0.06, rng.uniform(-.6, .2))
# 4. rise from the water 1.05-1.9: reverse swell + surfacing splash at ~1.32
k = np.clip((t - 1.0) / 0.4, 0, 1)
rs = (lp(noise, 0.06) - lp(noise, 0.008)) * k ** 3 * (t < 1.42) * (t > 1.0)
add(rs, 1.1)
add((noise - lp(noise, 0.2)) * env(1.33, 0.01, 0.14), 0.22, 0.1)
add(np.sin(2 * np.pi * 55 * t) * env(1.36, 0.01, 0.35), 0.5)
# blade 'clack' at 1.5
add((np.sin(2 * np.pi * 1850 * t) + .6 * np.sin(2 * np.pi * 2770 * t)) * env(1.5, 0.001, 0.03), 0.12, -0.3)
# 5. water drains away 1.7-2.2: falling filtered noise
k = np.clip((t - 1.7) / 0.5, 0, 1)
dr = lp(noise, 0.05) * np.sin(np.pi * k) * (t > 1.7) * (t < 2.2)
add(dr, 0.9)
# 6. slide to lockup 2.3-2.95: short whoosh
k = np.clip((t - 2.3) / 0.65, 0, 1)
sl = (lp(noise, 0.12) - lp(noise, 0.02)) * np.sin(np.pi * k) ** 2 * (t > 2.3) * (t < 2.95)
add(sl, 0.5, -0.3)
# 7. lockup hit at 2.95 + warm chord (E major-ish, metallic) and shimmer on the sheen
hit = np.sin(2 * np.pi * 48 * t) * env(2.95, 0.005, 0.5)
add(hit, 0.7)
for fr, g in [(164.8, .16), (246.9, .12), (329.6, .1), (415.3, .07), (493.9, .06), (659.3, .04)]:
    add(np.sin(2 * np.pi * fr * t + .3) * env(2.95, 0.02, 1.4) * (t > 2.95), g, (fr % 3 - 1) * .3)
for i, fr in enumerate([1975.5, 2637, 3322.4, 3951]):
    t0 = 3.75 + i * 0.12
    add(np.sin(2 * np.pi * fr * t) * env(t0, 0.005, 0.35) * (t > t0), 0.035, -0.5 + i * 0.33)

x = np.stack([L, R], 1)
fade = np.clip((DUR - t) / 0.3, 0, 1)[:, None]; x *= fade
x /= np.abs(x).max() / 0.85
os.makedirs('out', exist_ok=True)
with wave.open('out/sound.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype('<i2').tobytes())
print('ok')
