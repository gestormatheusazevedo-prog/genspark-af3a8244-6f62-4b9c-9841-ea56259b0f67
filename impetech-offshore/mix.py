"""Impetech · Manutenção offshore — dry marimba/vibraphone at 100 BPM, E minor on a bow-to-stern tour,
near-silence into the hull, pads + glockenspiel through corrosion and IRATA, the pattern back at the end;
deck foley per event; voice in front → out/mix.wav.
Run: LIB=<lemo-opuscar> "$LIB/.venv/bin/python" mix.py"""
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or sys.exit('set LIB to the library folder')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add, lp, hp, bp, noise, t_, env_exp, compress, limit

S.seed(7)
EV = json.load(open(os.path.join(HERE, 'events.json'))); DUR = EV['dur']; E = EV['ev']
N = int(DUR * SR) + SR
rng = np.random.default_rng(5)
def mk(): return np.zeros((N, 2), np.float32)
music, fx, amb, vox = mk(), mk(), mk(), mk()
def hzm(m): return 440 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(n): return 12 * (int(n[-1]) + 1) + NM[n[0]] + (1 if '#' in n else 0) - (1 if 'b' in n[1:-1] else 0)
def adsr(d, a=.01, dc=.1, s=.7, r=.2):
    n = len(t_(d)); e = np.ones(n) * s; na, nd, nr = min(int(a * SR), n), int(dc * SR), min(int(r * SR), n // 2)
    if na: e[:na] = np.linspace(0, 1, na)
    if nd: e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd]))
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def pad(mm, d, v=.05, cut=1400):
    tt = t_(d); x = sum(np.sin(2 * np.pi * hzm(mm) * (1 + dt) * tt) for dt in (-.003, 0, .004)) / 3 + .25 * np.sin(2 * np.pi * hzm(mm + 7) * tt)
    return (lp(x, cut) * adsr(d, 1.4, .3, .9, 1.8) * v).astype(np.float32)
def bass(mm, d, v=.22):
    tt = t_(d); x = np.sin(2 * np.pi * hzm(mm) * tt) + .25 * np.sin(4 * np.pi * hzm(mm) * tt)
    return (lp(x, 500) * adsr(d, .008, .2, .6, .12) * v).astype(np.float32)
def kick(v=.5):
    tt = t_(.25); f = 48 + 90 * np.exp(-tt / .03); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .09)
    return (x * v).astype(np.float32)

# ———————— the score ————————
B = 60 / 100; BAR = 4 * B
notes = []
def note(t, ins, n, d=1.0, v=.3, pan=0): notes.append((t, ins, m(n) if isinstance(n, str) else n, d, v, pan))
CH = {'Em': ['E3', 'G3', 'B3', 'E4', 'G4', 'B4'], 'C': ['C3', 'E3', 'G3', 'C4', 'E4', 'G4'],
      'G': ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 'D': ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4'], 'Am': ['A2', 'E3', 'A3', 'C4', 'E4', 'A4']}
PROG = ['Em', 'C', 'G', 'D']
# one 8th-note figure per stop (the tour changes room, the pulse stays)
PATS = [(3, 4, 5, 4, 3, 4, 2, 4), (3, 5, 4, 5, 3, 5, 4, 2), (2, 3, 4, 3, 5, 4, 3, 4), (3, 4, 3, 5, 3, 4, 3, 2),
        (4, 3, 5, 3, 4, 3, 2, 3), (3, 2, 4, 3, 5, 4, 5, 3)]
STOPS = [12.6, 29.6, 44.4, 56.2, 71.6, 83.6]
# 0–12.6: studio room + one suspended vibraphone chord on the wave
for n, v in (('E3', .2), ('B3', .18), ('F#4', .16), ('A4', .14)): note(7.4, 'vibraphone', n, 4.5, v, 0)
for n in ('E4', 'B4'): note(9.0, 'vibraphone', n, 3.0, .1, .2)
# 12.6–95.7: the marimba tour
t = 12.6; i = 0
while t < 95.6:
    k = max(j for j, s in enumerate(STOPS) if s <= t + .01); ch = CH[PROG[(i // 1) % 4]]; pat = PATS[k]
    for j, idx in enumerate(pat):
        tn = t + j * B / 2
        if tn > 95.5: break
        acc = 1.0 if j in (0, 4) else .72
        note(tn, 'marimba', ch[idx], .5, .2 * acc, -.25 if j % 2 else .2)
    if t > 29.0:
        for j, dt in enumerate((0, 1.5 * B, 2 * B, 3.5 * B)):
            if t + dt < 95.5: add(music, bass(m(ch[0]) - 12 if m(ch[0]) > 45 else m(ch[0]), B * (1.4 if j == 0 else .5), .2), t + dt, 1, 0)
        for dt in (0, 2 * B):
            if t + dt < 95.5: add(music, kick(.32), t + dt, 1, 0)
    if i % 2 == 0: note(t, 'vibraphone', ch[3], BAR * 1.2, .07, 0)
    t += BAR; i += 1
music_cut = 95.7
# 97.3–125: pads + sparse glockenspiel, "inside the object"
PADS = [(97.3, 'Em'), (102.3, 'C'), (107.3, 'G'), (112.3, 'D'), (117.3, 'Am'), (122.3, 'C')]
for t0, c in PADS:
    for k, n in enumerate(CH[c][:3]): add(music, pad(m(n) + 12, 5.6, .045 - .008 * k), t0, 1, (-.3, 0, .3)[k])
for t0, n in ((98.4, 'B5'), (100.9, 'G5'), (103.4, 'E6'), (106.9, 'D6'), (108.5, 'E6'), (110.15, 'G6'), (113.1, 'B6'),
              (116.0, 'A5'), (117.3, 'E6'), (119.8, 'C6'), (122.3, 'G5')):
    note(t0, 'glockenspiel', n, 1.6, .12, .25)
# 125.6–: the pattern back, final chord at 128.0
for j, idx in enumerate((3, 4, 5, 4)): note(126.35 + j * B / 2, 'marimba', CH['D'][idx], .5, .18, .2 if j % 2 else -.2)
for n, v in (('E2', .32), ('B2', .28), ('E3', .26), ('G3', .22), ('B3', .22), ('E4', .2), ('F#4', .14), ('B4', .16)):
    note(128.0, 'vibraphone', n, 6.5, v, 0); note(128.0, 'marimba', n, 1.0, v * .7, 0)
add(music, bass(m('E2'), 4.0, .26), 128.0, 1, 0); add(music, kick(.42), 128.0, 1, 0)
add(music, pad(m('E4'), 6.5, .05), 128.0, 1, -.2); add(music, pad(m('B4'), 6.5, .04), 128.0, 1, .2)
print('instruments…', flush=True)
_r = S.render(notes, dur=(N + 8) / SR, master=False)[:N]; music[:len(_r)] += _r
music = S.room(music, size=.4, mix=.14).astype(np.float32)
a, b = int((music_cut - .5) * SR), int(music_cut * SR); music[a:b] *= np.linspace(1, 0, b - a)[:, None]
music[b:int(97.2 * SR)] = 0

# ———————— room + deck foley ————————
room = (lp(bp(noise(DUR + 1), 80, 900), 500) * .018).astype(np.float32)
add(amb, room, 0, 1, 0)
def water(d, v=.04): x = lp(bp(noise(d), 150, 1200), 700) * (.6 + .4 * np.sin(2 * np.pi * .3 * t_(d))); return (x * adsr(d, .8, .1, 1, .8) * v).astype(np.float32)
add(amb, water(16.0, .05), 56.2, 1, -.2); add(amb, water(13.0, .05), 83.6, 1, .2)
def wind(d, v=.04): x = lp(bp(noise(d), 300, 3000), 1500) * (.5 + .5 * np.sin(2 * np.pi * .17 * t_(d)) ** 2); return (x * adsr(d, 1.0, .1, 1, 1.0) * v).astype(np.float32)
add(amb, wind(11.5, .05), 114.4, 1, 0)
amb[int(95.7 * SR):int(97.0 * SR)] *= .35
def tickc(f=2400): x = hp(noise(.03), 3000) * env_exp(.03, .006) + .5 * np.sin(2 * np.pi * f * t_(.03)) * env_exp(.03, .005); return (x * .3).astype(np.float32)
def hum(d, f=70, v=.06):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * 2 * f * tt) + .15 * bp(noise(d), 1200, 3000)
    return (lp(x, 1500) * adsr(d, .25, .1, 1, .3) * v).astype(np.float32)
def whine(d, f0=180, f1=320, v=.05):
    tt = t_(d); f = np.linspace(f0, f1, len(tt)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * bp(noise(d), 600, 2500)
    return (x * adsr(d, .15, .1, 1, .3) * v).astype(np.float32)
def roll(d, v=.08): tt = t_(d); x = lp(bp(noise(d), 60, 900), 400) * (1 + .4 * np.sin(2 * np.pi * 11 * tt)); return (x * adsr(d, .3, .1, 1, .5) * v).astype(np.float32)
def blast(d, v=.12): return (hp(noise(d), 1500) * adsr(d, .05, .1, .9, .3) * v).astype(np.float32)
def roller(d, v=.07):
    tt = t_(d); x = bp(noise(d), 300, 1800) * (.55 + .45 * np.sin(2 * np.pi * 2.2 * tt) ** 2)
    return (lp(x, 1400) * adsr(d, .1, .1, 1, .2) * v).astype(np.float32)
def splash(v=.3): return (lp(bp(noise(1.2), 200, 4000), 2500) * env_exp(1.2, .25) * v).astype(np.float32)
def rope(d, v=.06): return (bp(noise(d), 1500, 5000) * adsr(d, .1, .1, .8, .3) * v).astype(np.float32)
def crack(v=.3):
    x = np.zeros(len(t_(.6)))
    for k in range(9): s = int(rng.uniform(0, .45) * SR); b = hp(noise(.02), 2500) * env_exp(.02, .004); x[s:s + len(b)] += b * rng.uniform(.4, 1)
    return (x * v).astype(np.float32)
SID = {'ant': .4, 'prov': .2, 'trol': -.1, 'rov': -.4, 'def': .1, 'cal': .3}
for e in E:
    t, ty = e['t'], e['type']
    if ty == 'wave': add(fx, X.whoosh(.9, .6).astype(np.float32), t - .2, .4)
    elif ty == 'move': add(fx, X.whoosh(.7, .5).astype(np.float32), t - .1, .32)
    elif ty == 'lift': add(fx, X.whoosh(.45, .8).astype(np.float32), t, .3, SID.get(e.get('g'), 0)); add(fx, hum(1.0, 60, .05), t, 1, SID.get(e.get('g'), 0))
    elif ty == 'label': add(fx, tickc(), t, .55, -.4)
    elif ty == 'warn': add(fx, tickc(1500), t, .6, -.4); add(fx, tickc(1150), t + .09, .5, -.4)
    elif ty == 'land': add(fx, X.thump(.5, 70).astype(np.float32), t, .45, SID.get(e.get('g'), 0)); add(fx, X.clack(.8, .4).astype(np.float32), t + .02, .25)
    elif ty == 'slew': add(fx, whine(e['d'], 160, 240, .04), t, 1, .2)
    elif ty == 'winch': add(fx, whine(e['d'], 260, 330, .045), t, 1, .1)
    elif ty == 'thud': add(fx, X.thump(.8, 58).astype(np.float32), t, .6); add(fx, X.clack(.6, .5).astype(np.float32), t, .3)
    elif ty == 'roll': add(fx, roll(e['d'], .1), t, 1, -.1)
    elif ty == 'hydraulic': add(fx, hum(e['d'], 95, .05), t, 1, -.3); add(fx, whine(e['d'], 120, 150, .03), t, 1, -.3)
    elif ty == 'splash': add(fx, splash(.3), t, 1, -.3)
    elif ty == 'rubber': add(fx, X.thump(.35, 90).astype(np.float32), t, .5, e.get('pan', 0))
    elif ty == 'squeeze': add(fx, X.thump(.8, 52).astype(np.float32), t, .6); add(fx, X.creak(.6).astype(np.float32), t + .1, .3, .2)
    elif ty == 'crack': add(fx, crack(.35), t, 1, 0)
    elif ty == 'step': add(fx, tickc(2000 + 300 * e['n']), t, .6, -.4)
    elif ty == 'blast': add(fx, blast(e['d'], .1), t, 1, .1)
    elif ty == 'roller': add(fx, roller(e['d'], .07), t, 1, .1)
    elif ty == 'rope': add(fx, rope(e['d'], .05), t, 1, -.1)
    elif ty == 'clip': add(fx, X.click(2.2, .8).astype(np.float32), t, .5); add(fx, X.click(2.6, .6).astype(np.float32), t + .12, .45)
    elif ty == 'pull': add(fx, X.whoosh(1.1, .7).astype(np.float32), t - .3, .4)
    elif ty == 'card': add(fx, X.whoosh(.5, .6).astype(np.float32), t - .2, .25)
# the radar, under the antennas stop
add(fx, (lp(bp(noise(15.0), 300, 2000), 900) * (.5 + .5 * np.sin(2 * np.pi * .8 * t_(15.0)) ** 8) * adsr(15.0, 1, .1, 1, 1.5) * .03).astype(np.float32), 13.0, 1, .4)
fx[int(95.7 * SR):int(96.95 * SR)] = 0

# ———————— voice ————————
vo_spans = []
for e in E:
    if e['type'] != 'vo': continue
    w, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'), dtype='float32')
    if w.ndim > 1: w = w.mean(1)
    w = soxr.resample(w, sr, SR).astype(np.float32)
    w = compress(w, thr=.2, ratio=3).astype(np.float32); w = w / (np.sqrt(np.mean(w[np.abs(w) > .01] ** 2)) + 1e-9) * .1
    add(vox, w, e['t'], 1.0, 0)
    vo_spans.append((e['t'], e['t'] + len(w) / SR))
duck = np.ones(N, np.float32)
for a, b in vo_spans:
    s, e_ = int((a - .15) * SR), int((b + .25) * SR); duck[max(0, s):e_] = np.minimum(duck[max(0, s):e_], .45)
k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same').astype(np.float32)
music *= (duck * 2.4)[:, None]; amb *= (.6 + .4 * duck)[:, None]; fx *= (.75 + .25 * duck)[:, None]
mix = music + fx + amb + vox * 1.9
end = int((DUR - 2.0) * SR); mix[end:int(DUR * SR)] *= np.linspace(1, 0, int(DUR * SR) - end)[:, None]
mix = limit(mix, .95)[:int(DUR * SR)]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix, SR)
for nm, x in (('music', music), ('fx', fx), ('amb', amb), ('vox', vox)): sf.write(os.path.join(HERE, f'out/stem_{nm}.wav'), x[:int(DUR * SR)], SR)
print('mix →', f'{len(mix) / SR:.1f}s peak {np.abs(mix).max():.2f}')
