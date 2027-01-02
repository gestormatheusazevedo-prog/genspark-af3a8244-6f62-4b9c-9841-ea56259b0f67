"""Som da HQ: vozes com efeitos, banda sonora sintetizada, efeitos e ambientes.

python3 mix.py TIMELINE.json VO_DIR SFX_DIR OUT.wav
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cast import VOICE
TL, VO, SFX, OUT = sys.argv[1:5]
SR = 48000
tl = json.load(open(TL)); TOTAL = tl["total"]; N = int(TOTAL * SR) + SR
shots = tl["shots"]
rng = np.random.default_rng(7)

def load(path, filt=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR)]
    if filt: cmd += ["-af", filt]
    cmd += ["-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()

def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g

def db(v): return 10 ** (v / 20)

# ---------------- índices de tempo ----------------
def shot_of(page, panel):
    for s in shots:
        if s["kind"] == "panel" and s["page"] == page and s["panel"] == panel: return s
    raise KeyError((page, panel))
def T(page, panel=0, off=0.0): return shot_of(page, panel)["t0"] + off
def page_end(page):
    return max(s["t1"] for s in shots if s["kind"] == "panel" and s["page"] == page)

# ---------------- vozes ----------------
FX = {
    "dry": "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80",
    "narr": "highpass=f=90,aecho=0.8:0.5:45:0.12",
    "thought": "highpass=f=120,lowpass=f=6500,aecho=0.8:0.6:55|110:0.22|0.12",
    "memory": "highpass=f=260,lowpass=f=4800,aecho=0.8:0.7:120|240:0.35|0.25",
    "villain": "highpass=f=55,equalizer=f=140:t=q:w=1.2:g=4,equalizer=f=3000:t=q:w=1:g=2,aecho=0.8:0.45:35:0.18",
    "announcer": "highpass=f=320,lowpass=f=4200,aecho=0.8:0.6:170|340:0.35|0.2",
}
voice = np.zeros(N, np.float32)
vo_spans = []
for s in shots:
    if s["kind"] != "panel": continue
    for l in s["lines"]:
        if l["spk"] == "SFX": continue
        fx = VOICE[l["spk"]][3]
        x = load(os.path.join(VO, f"l{l['id']:03d}.mp3"), FX[fx])
        x /= max(1e-4, np.sqrt(np.mean(x ** 2))) / 0.1               # nivela por RMS
        g = {"thought": 0.82, "memory": 0.7, "narr": 0.9, "announcer": 0.85}.get(fx, 1.0)
        t0 = s["t0"] + l["t"]; put(voice, x, t0, g); vo_spans.append((t0, t0 + len(x) / SR))

# ---------------- síntese ----------------
def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(d, a=0.01, r=0.3):
    n = int(d * SR); e = np.ones(n, np.float32); na, nr = min(int(a * SR), n // 2), min(int(r * SR), n // 2)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); z = 0.0
    # filtro de 1 polo vectorizado por blocos (aproximação com lfilter manual)
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def saw(f, d, det=0.0):
    t = tt(d); ph = (t * f * (1 + det)) % 1; return (2 * ph - 1).astype(np.float32)
def pad(notes, d, v=0.12, fc=1400, a=1.2, r=1.5):
    x = sum(saw(hz(m), d, dt) for m in notes for dt in (-0.004, 0.0035)) / (2 * len(notes))
    return (lp(lp(x, fc), fc) * env(d, a, r) * v).astype(np.float32)
def piano(m, d=2.5, v=0.2):
    t = tt(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * (0.6 / k ** 1.3) * np.exp(-t * (1.6 + 0.9 * k)) for k in range(1, 6))
    x *= np.minimum(1, t / 0.004)
    return (x * v).astype(np.float32)
def celesta(m, d=1.8, v=0.16):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 7)
    return (x * np.minimum(1, t / 0.002) * v).astype(np.float32)
def pluck(m, d=0.35, v=0.1):
    x = lp(saw(hz(m), d), 2200) * np.exp(-tt(d) * 9); return (x * v).astype(np.float32)
def bass(m, d, v=0.22):
    t = tt(d); x = np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)
    return (x * env(d, 0.01, 0.08) * v).astype(np.float32)
def kick(v=0.5):
    t = tt(0.35); f = 45 + 90 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * v).astype(np.float32)
def taiko(v=0.6):
    t = tt(0.9); f = 60 + 40 * np.exp(-t * 14)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) + lp(noise(0.9), 900) * np.exp(-t * 18) * 0.5
    return (x * v).astype(np.float32)
def snare(v=0.25):
    t = tt(0.22); x = lp(noise(0.22), 6000) * np.exp(-t * 22) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (x * v).astype(np.float32)
def hat(v=0.06):
    t = tt(0.06); x = noise(0.06); x = x - lp(x, 6000); return (x * np.exp(-t * 70) * v).astype(np.float32)
def drone(m, d, v=0.1):
    t = tt(d); x = (np.sin(2 * np.pi * hz(m) * t) + 0.5 * np.sin(2 * np.pi * hz(m + 12) * t * 1.002)
                    + 0.3 * lp(saw(hz(m), d, 0.003), 500))
    return (x * env(d, 2.0, 2.0) * v).astype(np.float32)
def heartbeat(v=0.5):
    x = np.zeros(int(0.7 * SR), np.float32); k = kick(v * 0.8)[:int(0.3 * SR)]
    x[:len(k)] += k; x[int(0.22 * SR):int(0.22 * SR) + len(k)] += k * 0.7; return x

music = np.zeros(N, np.float32)
D, E, Fs, G, A, B, Cs = 62, 64, 66, 67, 69, 71, 73
HOPE = [[50, 57, 62, 66], [45, 57, 61, 64], [47, 54, 59, 62], [43, 55, 59, 62]]   # D A Bm G
DARK = [[47, 54, 59, 62], [43, 55, 59, 62], [50, 54, 57, 62], [45, 52, 57, 61]]  # Bm G D A
MEL = [Fs + 12, E + 12, D + 12, A, B, A, Fs, E]                                  # tema

def chords(t0, t1, prog, bar, v=0.1, fc=1400, bassv=0.0):
    t, k = t0, 0
    while t < t1:
        d = min(bar, t1 - t) + 1.0; c = prog[k % len(prog)]
        put(music, pad(c[1:], d, v, fc), t)
        if bassv: put(music, bass(c[0] - 12 if c[0] > 40 else c[0], bar * 0.95, bassv), t)
        t += bar; k += 1

def beat(t0, t1, bpm, kv=0.4, sv=0.0, hv=0.0, taikov=0.0, pulse=None, arp=None):
    b = 60 / bpm; n = 0; t = t0
    while t < t1:
        if kv and n % 4 in (0, 2) if sv else kv and n % 2 == 0: put(music, kick(kv), t)
        if sv and n % 4 in (1, 3): put(music, snare(sv), t)
        if hv: put(music, hat(hv), t + b / 2); put(music, hat(hv * 0.6), t)
        if taikov and n % 2 == 0: put(music, taiko(taikov * (1 if n % 8 == 0 else 0.6)), t)
        if pulse is not None:
            m = pulse(t)
            put(music, pluck(m, 0.25, 0.08), t); put(music, pluck(m, 0.25, 0.06), t + b / 2)
        if arp is not None:
            ns = arp(t)
            for j in range(4): put(music, pluck(ns[j % len(ns)] + 12, 0.3, 0.05), t + j * b / 4)
        t += b; n += 1

def melody(t0, notes, step, inst=piano, v=0.18, oct=0):
    for i, m in enumerate(notes):
        if m: put(music, inst(m + oct, 2.2, v), t0 + i * step)

def chord_at(prog, t0, bar):
    return lambda t: prog[int((t - t0) // bar) % len(prog)]

t_title = 0.0
p = {k: T(k) for k in range(26)}
# intro: riser e batida no título
put(music, load(os.path.join(SFX, "riser.wav")) * 0.5, 0.9)
put(music, load(os.path.join(SFX, "logo.wav")) * 0.9, 3.35)
# A — futuro feliz (p1–p2)
bpm = 96; bar = 4 * 60 / bpm
chords(p[0] - 0.5, p[2], HOPE, bar, 0.09, 1600, 0.14)
beat(p[1], p[2], bpm, kv=0.25, hv=0.03, arp=lambda t: chord_at(HOPE, p[0] - 0.5, bar)(t)[1:])
melody(p[0] + 0.5, MEL, bar / 2, piano, 0.16)
melody(p[1] + 0.2, MEL, bar / 2, celesta, 0.12, 12)
# B — bastidores (p3): piano suave + pad
chords(p[2], p[3], [[47, 54, 59, 62], [43, 55, 59, 62]], 5.0, 0.07, 900)
for i, m in enumerate([Fs, D, B - 12, D, E, Cs, A - 12, Cs]): put(music, piano(m, 2.5, 0.12), p[2] + 0.8 + i * 1.25)
# C — jogo decisivo (p4): pulso que cresce, cume no 3-2
t32 = T(3, 3)
chords(p[3], t32, DARK, 2.0, 0.07, 1200, 0.16)
beat(p[3], t32, 120, kv=0.35, sv=0.15, hv=0.04, pulse=lambda t: 47 + 12)
put(music, load(os.path.join(SFX, "riser.wav")) * 0.5, t32 - 2.45)
chords(t32, T(4, 1), HOPE, 2.0, 0.11, 2200, 0.2)
beat(t32, T(4, 1) - 0.2, 120, kv=0.45, sv=0.2, hv=0.05, arp=lambda t: chord_at(HOPE, t32, 2.0)(t)[1:])
# silêncio no "Lag... o que foi isso?" → explosão
# D — ataque e batalha (p5 painel 2 até p10)
t_att = T(4, 2); t_fall = T(9, 4)
put(music, drone(35, t_fall - t_att + 2, 0.12), t_att)
chords(t_att, t_fall, DARK, 2.0, 0.06, 900, 0.0)
beat(T(5, 0), T(7, 0), 110, kv=0.0, taikov=0.35, pulse=lambda t: 35 + 12)
beat(T(7, 0), t_fall, 120, kv=0.3, sv=0.12, taikov=0.45, pulse=lambda t: chord_at(DARK, T(7, 0), 2.0)(t)[0])
put(music, load(os.path.join(SFX, "portal.wav")) * 0.7, t_fall - 0.2)
# E — 2026, a sala vazia (p11–p14)
t26 = p[10]
chords(t26 + 1.5, p[12], [[47, 54, 59, 62], [43, 55, 59, 62], [50, 54, 57, 62], [45, 52, 57, 61]], 4.0, 0.05, 700)
for i, m in enumerate([Fs, None, E, D, None, B - 12, None, None] * 3):
    if m: put(music, piano(m, 3.0, 0.1), t26 + 2.5 + i * 1.5)
chords(p[12], p[14], HOPE, 3.2, 0.07, 1200, 0.1)              # "um dia vai ser muito maior"
melody(T(12, 1) + 0.3, MEL, 0.8, piano, 0.14)
# F — a comunidade chega (p15–p16)
bpm = 100; bar = 4 * 60 / bpm
chords(p[14], p[16] - 0.3, HOPE, bar, 0.08, 1800, 0.15)
beat(p[14] + bar, p[16] - 0.5, bpm, kv=0.3, sv=0.1, hv=0.035, arp=lambda t: chord_at(HOPE, p[14], bar)(t)[1:])
melody(p[15], MEL, bar / 2, celesta, 0.1, 12)
# G — Teddy (p17–p21)
t_ted = p[16]
put(music, drone(35, p[21] - t_ted, 0.1), t_ted)
put(music, drone(42, p[21] - T(16, 3), 0.05), T(16, 3))
k = T(16, 3)
while k < p[21] - 1:
    put(music, heartbeat(0.35), k); k += 1.6
for st in (T(16, 5), T(17, 3), T(20, 1)):
    put(music, pad([35, 47, 50, 53], 2.5, 0.16, 2500, 0.02, 2.0), st); put(music, taiko(0.6), st)
# H — a origem do Teddy (p22–p25): caixinha de música que entristece
bpm = 84; b3 = 60 / bpm
LUL = [D + 12, Fs + 12, A + 12, Fs + 12, E + 12, D + 12, Cs + 12, E + 12, A, B, Cs + 12, D + 12]
t = p[21]; i = 0
while t < T(22, 4):
    put(music, celesta(LUL[i % len(LUL)], 1.6, 0.11), t); t += b3; i += 1
chords(p[21], T(22, 4), HOPE, 3 * b3 * 4, 0.05, 1000)
SAD = [[47, 54, 59, 62], [43, 55, 59, 62], [40, 52, 55, 59], [42, 54, 57, 61]]
chords(T(22, 4), p[25], SAD, 4.5, 0.06, 900, 0.09)
t = T(22, 4); i = 0
while t < p[24]:
    m = [B, None, Fs, None, G, Fs, E, None][i % 8]
    if m: put(music, piano(m, 3.0, 0.11), t)
    t += 1.125; i += 1
put(music, drone(35, p[25] - p[24], 0.07), p[24])
# I — final: o tema volta (p26)
chords(p[25], TOTAL - 0.5, HOPE, 2.5, 0.09, 1800, 0.14)
melody(T(25, 3), MEL, 0.75, piano, 0.15)
beat(T(25, 4), TOTAL - 3, 100, kv=0.28, hv=0.03, arp=lambda t: chord_at(HOPE, p[25], 2.5)(t)[1:])
put(music, load(os.path.join(SFX, "logo.wav")) * 0.9, shots[-1]["t0"] + 0.2)

# ---------------- efeitos ----------------
fx = np.zeros(N, np.float32)
def S(name, t, g_db=0.0, filt=None):
    put(fx, load(os.path.join(SFX, name + ".wav"), filt), t, db(g_db))
S("whoosh_1", T(0, 0, 0.05), -2)                     # monocarril
S("clap", T(0, 1, 0.9), -4)                          # high five
S("cheer", t32 - 0.1, -2); S("cheer", T(3, 4, 0.2), -8)
S("boom", T(4, 2, 0.02), 2); S("debris", T(4, 2, 0.5), -2); S("thunder", T(4, 2, 1.0), -8)
S("debris", T(4, 4, 0.2), -6); S("crash_1", T(4, 5, 0.3), -4)
for j in range(6): S(f"metal_step_{1 + j % 2}", T(5, 0, 0.2 + j * 0.42), -2, "asetrate=36000,aresample=48000")
S("radio", T(5, 1, 0.1), -4); S("radio", T(5, 3, 0.1), -6)
S("metal_step_1", T(5, 4, 0.3), 2, "asetrate=26000,aresample=48000"); S("thunder", T(5, 4, 0.6), -6)
S("energy", T(6, 1, 0.1), -8); S("crit", T(6, 2, 0.35), 0); S("punch_1", T(6, 3, 0.3), -2); S("crash_2", T(6, 4, 0.3), -2)
S("crit", T(6, 5, 0.3), -2); S("thunder", T(6, 6, 0.2), -6)
S("whoosh_2", T(7, 0, 0.1), -2); S("crit", T(7, 2, 0.15), 2); S("boom", T(7, 2, 0.2), -4); S("debris", T(7, 3, 0.2), -6)
S("punch_2", T(8, 3, 0.25), -2); S("punch_3", T(8, 4, 0.2), -2); S("crit", T(8, 4, 0.9), -3); S("punch_1", T(8, 5, 0.2), -4)
S("punch_2", T(9, 0, 0.2), -2); S("crit", T(9, 3, 0.2), 0); S("energy", T(9, 3, 0.3), -6)
S("whoosh_3", T(9, 4, 0.0), -2)
S("portal", T(10, 1, 0.0), -6); S("whoosh_1", T(10, 3, 0.1), -2); S("plush", T(10, 4, 0.05), 4)
S("paper", T(12, 0, 0.5), -10)
S("door", T(14, 0, 0.2), -6); S("steps", T(14, 1, 0.1), -10); S("clap", T(15, 2, 0.3), -2)
S("door", T(15, 3, 0.1), -8)
S("paper", T(16, 2, 0.4), -6); S("door", T(16, 5, 0.0), -8)
S("door", T(18, 0, 0.5), -8); S("steps", T(19, 0, 0.0), -10)
S("rip", T(20, 1, 0.15), 0); S("unplug", T(20, 2, 0.3), -2); S("unplug", T(20, 2, 0.7), -3)
S("box", T(23, 1, 0.3), -6) if os.path.exists(os.path.join(SFX, "box.wav")) else None
S("steps", T(23, 6, 0.5), -8); S("bag", T(24, 1, 0.3), -2); S("thunder", T(24, 2, 0.2), -12)
S("door", T(25, 2, 0.1), -10)

# ---------------- ambientes ----------------
amb = np.zeros(N, np.float32)
def bed(name, t0, t1, g_db, fin=1.0, fout=1.5, filt=None):
    x = load(os.path.join(SFX, name + ".wav"), filt); n = int((t1 - t0) * SR)
    if n <= 0: return
    y = np.tile(x, n // len(x) + 1)[:n]
    e = np.ones(n, np.float32); a, r = min(int(fin * SR), n // 2), min(int(fout * SR), n // 2)
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r)
    put(amb, y * e, t0, db(g_db))
bed("crowd", p[0] - 0.3, p[2], -2)
bed("crowd", p[2], T(3, 0), -14, filt="lowpass=f=700")
bed("crowd", T(3, 0), T(4, 2), 2)
bed("rain", T(4, 2), t_fall + 1.0, 0, 2.0, 2.0)
bed("room", p[10], p[21], 2, 1.5, 1.5)
bed("rain", T(21, 2), T(21, 3), -10, 0.5, 0.8)
bed("rain", p[24], p[25], 0, 1.5, 2.0)
bed("room", p[25], TOTAL - 0.5, 0)

# ---------------- mistura ----------------
# ducking da música e dos ambientes debaixo das falas
duck = np.ones(N, np.float32)
for a, b in vo_spans:
    i, j = int((a - 0.08) * SR), int((b + 0.15) * SR); duck[max(i, 0):j] = 0.45
from scipy.signal import lfilter
k = np.exp(-1 / (0.12 * SR)); duck = lfilter([1 - k], [1, -k], duck).astype(np.float32)
mix = voice * 1.0 + music * duck * 0.95 + amb * (0.6 + 0.4 * duck) * 0.55 + fx * 0.8
mix = mix[:int(TOTAL * SR)]
tmp = OUT + ".raw.wav"
import wave
pk = np.max(np.abs(mix)); mix = mix / max(pk, 1e-6) * 0.9
with wave.open(tmp, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=150,loudnorm=I=-15:TP=-1.5:LRA=11,"
                "aformat=channel_layouts=stereo", "-ar", "48000", OUT], check=True)
os.remove(tmp); print("ok", OUT, f"{TOTAL:.1f} s")
