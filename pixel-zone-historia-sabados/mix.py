"""Pixel Zone · Histórias — "Sábados": calm piano that grows at the Pixel Zone and drops before the moral,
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

# ———————— the score: piano (sampled), a soft pad — written on the film's own timeline ————————
pno = []
def note(t, n, d=2.2, v=.3, pan=0): pno.append((t, 'piano', m(n) if isinstance(n, str) else n, d, v, pan))
CH = {'Am': ['A2', 'E3', 'A3', 'C4', 'E4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4'], 'C': ['C3', 'G3', 'C4', 'E4', 'G4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'], 'Dm': ['D3', 'A3', 'D4', 'F4', 'A4'], 'Em': ['E2', 'B2', 'E3', 'G3', 'B3']}
def arp(t0, ch, step=.42, v=.22, pat=(0, 2, 3, 4, 3, 2)):
    c = CH[ch]
    for i, k in enumerate(pat): note(t0 + i * step, c[k], 1.8, v * (1 if i == 0 else .72), .1 if i % 2 else -.1)
def melody(t0, notes, v=.2):
    for dt, n, d in notes: note(t0 + dt, n, d, v, .15)
# 0–31.3: the Saturdays together — warm, major, the ritual (the buttons, the toque da sorte, asleep on his shoulder)
P1 = ['C', 'G', 'Am', 'F']; t = .9
for i in range(12): arp(t, P1[i % 4], .4, (.19 + .02 * min(i, 3)) * (.75 if 12.0 < t < 18.0 else 1)); t += 2.4
melody(7.4, [(0, 'E5', 1.2), (1.2, 'G5', 1.0), (2.4, 'E5', .8), (3.2, 'D5', 1.4)], .13)
melody(18.1, [(0, 'G5', .5), (.5, 'A5', .5), (1.0, 'C6', 1.6)], .11)
melody(22.8, [(0, 'C5', 1.0), (1.2, 'D5', 1.0), (2.4, 'E5', 2.0)], .12)
melody(25.8, [(0, 'E5', 1.4), (1.5, 'D5', 1.4), (3.0, 'C5', 2.4)], .1)
# 31.3–44.8: the plans, the drawer — sparse, lower
for i, ch in enumerate(['Am', 'F', 'Dm', 'Em', 'Am']): note(32.4 + i * 2.4, CH[ch][0], 3.0, .19, -.1); note(32.4 + i * 2.4 + .6, CH[ch][3], 2.4, .11, .1)
note(42.8, 'A2', 2.6, .16); note(43.4, 'E4', 2.0, .09)
# 44.8–54.4: 2026, the message — hopeful, a pad under it
for i, ch in enumerate(['F', 'C', 'G', 'Am']): arp(46.2 + i * 2.1, ch, .38, .16); add(music, pad(m(CH[ch][2]) + 12, 2.4, .04), 46.2 + i * 2.1, 1, 0)
melody(49.8, [(0, 'G4', 1.0), (1.0, 'A4', 1.0), (2.0, 'C5', 2.0)], .12)
# 54.4–64.6: the Copo, the toque da sorte again, the Pixel Zone — fuller, the same race
for i, ch in enumerate(['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F']):
    t0 = 54.5 + i * 1.26; arp(t0, ch, .21, .2 + .02 * (i > 3), (0, 2, 3, 4, 3, 2)); add(music, pad(m(CH[ch][2]) + 12, 1.5, .05), t0, 1, 0)
melody(59.1, [(0, 'E5', .6), (.63, 'G5', .6), (1.26, 'A5', 1.2), (2.52, 'G5', .6), (3.15, 'E5', .6), (3.78, 'D5', 1.2)], .14)
# 64.6–69.6: her head on his shoulder — slow again, the first melody comes back
for i, ch in enumerate(['F', 'C', 'G']): arp(64.6 + i * 1.7, ch, .3, .15); add(music, pad(m(CH[ch][2]) + 12, 2.0, .05), 64.6 + i * 1.7, 1, 0)
melody(64.7, [(0, 'E5', 1.2), (1.2, 'G5', 1.0), (2.4, 'E5', .8), (3.2, 'D5', 1.0), (4.2, 'C5', 1.6)], .12)
music_cut = 69.7
# 71.0: one chord for the moral; 76.2: the brand chord on the logo impact
FIN = [('C2', .42), ('C3', .36), ('G3', .3), ('E4', .32), ('G4', .3), ('C5', .3)]
for n, v in FIN: note(71.02, n, 5.0, v * .7, 0)
for n, v in FIN: note(76.2, n, 5.4, v, 0)
add(music, pad(m('C4'), 5.4, .08), 76.2, 1, 0); add(music, pad(m('G4'), 5.4, .06), 76.2, 1, 0)
print('piano…', flush=True)
_r = S.render(pno, dur=(N + 8) / SR, master=False)[:N]; music[:len(_r)] += _r
music = S.room(music, size=.55, mix=.2).astype(np.float32)
a, b = int((music_cut - .05) * SR), int(70.97 * SR); music[a:b] *= np.linspace(1, 0, b - a)[:, None] if False else 0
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
amb[int(69.8 * SR):int(71.0 * SR)] = 0; fx[int(69.9 * SR):int(71.0 * SR)] = 0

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
