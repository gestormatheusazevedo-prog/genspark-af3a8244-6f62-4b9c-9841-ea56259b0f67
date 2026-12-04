"""Pixel Zone · Histórias — "Mãe, joga comigo": calm piano that grows at the Pixel Zone and drops before the moral,
sounds of the situation (controller, door, clock, TV, notifications, pencil), voices in front → out/mix.wav.
Run: LIB=<lemo-opuscar> "$LIB/.venv/bin/python" mix.py"""
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or sys.exit('set LIB to the library folder')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add, lp, hp, bp, noise, t_, env_exp, compress, limit

S.seed(11)
EV = json.load(open(os.path.join(HERE, 'events.json'))); DUR = EV['dur']; E = EV['ev']
N = int(DUR * SR) + SR
rng = np.random.default_rng(3)
def mk(): return np.zeros((N, 2), np.float32)
music, fx, amb, vox = mk(), mk(), mk(), mk()
def hzm(m): return 440 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(n): return 12 * (int(n[-1]) + 1) + NM[n[0]] + (1 if '#' in n else 0)
def adsr(d, a=.01, dc=.1, s=.7, r=.2):
    n = len(t_(d)); e = np.ones(n) * s; na, nd, nr = min(int(a * SR), n), int(dc * SR), min(int(r * SR), n // 2)
    if na: e[:na] = np.linspace(0, 1, na)
    if nd: e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd]))
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def pad(mm, d, v=.05):
    tt = t_(d); x = sum(np.sin(2 * np.pi * hzm(mm) * (1 + dt) * tt) for dt in (-.003, 0, .004)) / 3 + .3 * np.sin(2 * np.pi * hzm(mm + 12) * tt)
    return (lp(x, 1800) * adsr(d, 1.2, .3, .9, 1.5) * v).astype(np.float32)

# ———————— the score: piano (sampled), a soft pad, gentle and slow ————————
# the score is written on the 78 s story time and squeezed onto the fast cut (same table as main.js)
CUT = [(0, 4.7, 0, 5.3), (4.7, 5.4, 5.3, 6.0), (5.4, 6.1, 6.33, 7.03), (6.1, 6.8, 7.36, 8.06), (6.8, 11.2, 8.4, 15.0), (11.2, 12.4, 15.0, 17.0),
       (12.4, 17.0, 17.0, 22.8), (17.0, 19.6, 22.8, 26.0), (19.6, 20.6, 26.0, 28.0), (20.6, 24.4, 28.0, 33.0), (24.4, 26.6, 33.0, 35.8), (26.6, 29.6, 35.8, 40.6),
       (29.6, 30.7, 40.6, 42.2), (30.7, 33.4, 42.2, 46.2), (33.4, 40.6, 46.2, 52.8), (40.6, 49.0, 52.8, 64.0), (49.0, 49.7, 64.0, 65.6), (49.7, 54.5, 65.6, 70.4), (55.65, 60.75, 72.2, 77.3)]
_xs = [p for a, b, sa, sb in CUT for p in (sa, sb)]; _ys = [p for a, b, sa, sb in CUT for p in (a, b)]
def T(ts): return float(np.interp(ts, _xs, _ys))
_add = add
def addT(buf, x, t, *a): return _add(buf, x, T(t), *a)
pno = []
def note(t, n, d=2.2, v=.3, pan=0): pno.append((T(t), 'piano', m(n) if isinstance(n, str) else n, d, v, pan))
CH = {'Am': ['A2', 'E3', 'A3', 'C4', 'E4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4'], 'C': ['C3', 'G3', 'C4', 'E4', 'G4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'], 'Dm': ['D3', 'A3', 'D4', 'F4', 'A4'], 'Em': ['E2', 'B2', 'E3', 'G3', 'B3']}
def arp(t0, ch, step=.42, v=.22, pat=(0, 2, 3, 4, 3, 2)):
    c = CH[ch]
    for i, k in enumerate(pat): note(t0 + i * step, c[k], 1.8, v * (1 if i == 0 else .72), .1 if i % 2 else -.1)
def melody(t0, notes, v=.2):
    for dt, n, d in notes: note(t0 + dt, n, d, v, .15)
# 0–15: the living room — piano enters under the game; the pattern; then slower on the controller
P1 = ['Am', 'F', 'C', 'G']
t = .9
for i in range(6): arp(t, P1[i % 4], .42, .2 + .02 * min(i, 3)); t += 2.52
melody(3.4, [(0, 'E5', 1.2), (1.26, 'D5', 1.0), (2.52, 'C5', 1.6)], .14)
for i, ch in enumerate(['F', 'C']): arp(t + i * 3.0, ch, .5, .17, (0, 2, 4, 2))
# 15–26: years pass — sparse, lower, the door, the corridor
for i, ch in enumerate(['Am', 'F', 'Dm', 'Em']): note(17.2 + i * 2.3, CH[ch][0], 3.0, .2, -.1); note(17.2 + i * 2.3 + .6, CH[ch][3], 2.4, .12, .1)
note(23.0, 'A2', 3.0, .18); note(23.6, 'E4', 2.2, .1)
# 26–28: silence (only the clock). 28–40: the mother alone at night — a hopeful, hesitant line
for i, ch in enumerate(['C', 'G', 'Am', 'F']): arp(28.4 + i * 2.6, ch, .48, .15, (0, 2, 4, 3))
melody(36.0, [(0, 'G4', 1.0), (1.0, 'A4', 1.0), (2.0, 'C5', 2.0)], .12)
# 42–52: 2026, the message — warmer, a pad under the piano
for i, ch in enumerate(['F', 'C', 'G', 'Am']): arp(42.4 + i * 2.5, ch, .4, .17)
for i, ch in enumerate(['F', 'C', 'G', 'Am']): addT(music, pad(m(CH[ch][2]) + 12, 2.8, .04), 42.4 + i * 2.5, 1, 0)
# 52.8–63.4: the Pixel Zone — fuller piano, pad, the melody
for i, ch in enumerate(['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C']):
    t0 = 52.9 + i * 1.32; arp(t0, ch, .22, .2 + .02 * (i > 3), (0, 2, 3, 4, 3, 2)); addT(music, pad(m(CH[ch][2]) + 12, 1.6, .05), t0, 1, 0)
melody(55.5, [(0, 'E5', .6), (.66, 'G5', .6), (1.32, 'A5', 1.2), (2.64, 'G5', .6), (3.3, 'E5', .6), (3.96, 'D5', 1.2), (5.28, 'C5', 2.4)], .16)
music_cut = 63.4
# 65.6: one chord for the moral; 72.2: the brand — impact, piano, chime
FIN = [('C2', .42), ('C3', .36), ('G3', .3), ('E4', .32), ('G4', .3), ('C5', .3)]
for n, v in FIN: note(65.62, n, 5.5, v * .7, 0)
for n, v in FIN: pno.append((55.3, 'piano', m(n), 5.4, v, 0))   # the brand chord lands on the logo impact
add(music, pad(m('C4'), 5.4, .08), 55.3, 1, 0); add(music, pad(m('G4'), 5.4, .06), 55.3, 1, 0)
print('piano…', flush=True)
music += S.render(pno, dur=N / SR, master=False)[:N]
music = S.room(music, size=.55, mix=.2).astype(np.float32)
a, b = int((T(music_cut) - .05) * SR), int(49.65 * SR); music[a:b] *= np.linspace(1, 0, b - a)[:, None] if False else 0
music[a - int(.6 * SR):a] *= np.linspace(1, 0, int(.6 * SR))[:, None]

# ———————— sounds of the situation ————————
def blip(notes, d=.08, v=.2):
    out = []
    for n in notes: tt = t_(d); ph = np.cumsum(hzm(n) * np.ones_like(tt) / SR) % 1; out.append(((ph < .5) * 2 - 1) * np.exp(-tt / .06) * v)
    return lp(np.concatenate(out), 5000).astype(np.float32)
def chip(d, v=.05):   # the game on the TV, heard from across the room
    y = np.zeros(len(t_(d)), np.float32); k = 0.0; mel = [72, 76, 79, 76, 74, 77, 81, 77]
    while k < d - .2:
        b = blip([mel[int(k * 4) % 8]], .12, 1.0); s0 = int(k * SR); y[s0:s0 + len(b)] += b[:len(y[s0:s0 + len(b)])]; k += .25
    return (lp(y, 1600) * v).astype(np.float32)
def tickc(): x = hp(noise(.03), 3000) * env_exp(.03, .006) + .5 * np.sin(2 * np.pi * 2400 * t_(.03)) * env_exp(.03, .005); return (x * .3).astype(np.float32)
def shimmer(d=1.4, v=.25, base=84):
    tt = t_(d); x = np.zeros_like(tt)
    for i in range(10): f = hzm(base + rng.integers(0, 14)); st = rng.uniform(0, d * .5); x += np.sin(2 * np.pi * f * tt) * np.exp(-np.clip(tt - st, 0, None) / .35) * (tt > st)
    return (x / 10 * v).astype(np.float32)
for e in E:
    t, ty = e['t'], e['type']
    if ty == 'btn': add(fx, X.click(rng.uniform(1.5, 2.2), .3).astype(np.float32), t, .25 * e.get('g', 1), rng.uniform(-.3, .3))
    elif ty == 'gameMusic': add(amb, chip(e['d'], .06 * e.get('g', 1)), t, 1.0, .1)
    elif ty == 'whoosh': add(fx, X.whoosh(.55, .8).astype(np.float32), t - .3, .55 * e.get('g', 1))
    elif ty == 'whip': add(fx, X.whoosh(.32, .9).astype(np.float32), t - .14, .4, rng.uniform(-.4, .4))
    elif ty == 'door': add(fx, X.thump(.8, 70).astype(np.float32), t + .9, .6); add(fx, X.creak(.6).astype(np.float32), t, .3, -.2)
    elif ty == 'tick': add(fx, tickc(), t, .7, .3)
    elif ty == 'pick': add(fx, X.click(1.2, .6).astype(np.float32), t, .5); add(fx, (bp(noise(.2), 800, 4000) * env_exp(.2, .06) * .3).astype(np.float32), t + .05, .4)
    elif ty == 'static': add(fx, (hp(noise(.45), 2000) * env_exp(.45, .2) * .5).astype(np.float32), t, .5); add(fx, X.thump(.5, 90).astype(np.float32), t, .3)
    elif ty == 'lose': add(fx, blip([67, 63, 60, 55], .11, .18), t, .7)
    elif ty == 'pencil': add(fx, (bp(noise(.09), 2500, 7000) * env_exp(.09, .03) * rng.uniform(.15, .3)).astype(np.float32), t, .6, .2)
    elif ty == 'notif': add(fx, blip([84, 91], .07, .16), t, .6, .1)
    elif ty == 'room': add(amb, chip(e['d'], .05), t, .8, -.1); add(amb, (lp(bp(noise(e['d']), 250, 2200), 1800) * .05).astype(np.float32), t, .6)
    elif ty == 'laugh': w = (bp(noise(1.0), 400, 2500) * (np.sin(2 * np.pi * 5 * t_(1.0)) > 0) * env_exp(1.0, .5)).astype(np.float32); add(fx, w * .25, t, .5, rng.uniform(-.3, .3))
    elif ty == 'heart': add(fx, shimmer(1.2, .35, 88), t, .6)
    elif ty == 'chord': add(fx, X.thump(.5, 50).astype(np.float32), t, .4)
    elif ty == 'shimmer': add(fx, shimmer(1.4, .35, 86), t, .6)
    elif ty == 'impact': add(fx, X.thump(.9, 48).astype(np.float32), t, .7); add(fx, X.whoosh(.6, .7).astype(np.float32), t - .45, .4)
    elif ty == 'chime': add(fx, blip([84, 88, 91, 96], .07, .14), t, .6)
amb[int(48.5 * SR):int(49.7 * SR)] = 0; fx[int(48.6 * SR):int(49.7 * SR)] = 0

# ———————— voices ————————
vo_spans = []
for e in E:
    if e['type'] != 'vo': continue
    w, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR).astype(np.float32)
    if e['id'].startswith('n'): w = lp(w, 9000).astype(np.float32)
    w = compress(w, thr=.2, ratio=3).astype(np.float32); w = w / (np.sqrt(np.mean(w[np.abs(w) > .01] ** 2)) + 1e-9) * .1
    add(vox, w, e['t'], 1.0, 0)
    vo_spans.append((e['t'], e['t'] + len(w) / SR))
duck = np.ones(N, np.float32)
for a, b in vo_spans:
    s, e_ = int((a - .15) * SR), int((b + .25) * SR); duck[max(0, s):e_] = np.minimum(duck[max(0, s):e_], .42)
k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same').astype(np.float32)
music *= (duck * 2.8)[:, None]; amb *= (.5 + .5 * duck)[:, None]; fx *= (.8 + .2 * duck)[:, None]
mix = music + fx + amb + vox * 1.9
mix = limit(mix, .95)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix, SR)
for nm, x in (('music', music), ('fx', fx), ('amb', amb), ('vox', vox)): sf.write(os.path.join(HERE, f'out/stem_{nm}.wav'), x[:int(DUR * SR)], SR)
print('mix →', f'{len(mix) / SR:.1f}s peak {np.abs(mix).max():.2f}')
