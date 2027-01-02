"""Legendas .srt a partir da linha de tempo: python3 srt.py timeline.json out.srt"""
import json, sys
tl = json.load(open(sys.argv[1])); out = []
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s % 1) * 1000):03d}"
for s in tl["shots"]:
    if s["kind"] != "panel": continue
    for i, l in enumerate(s["lines"]):
        if l["spk"] == "SFX": continue
        a = s["t0"] + l["t"]; b = s["t0"] + (s["lines"][i + 1]["t"] if i + 1 < len(s["lines"]) else s["t1"] - s["t0"])
        out.append((a, min(b, a + l["d"] + 0.6), l["text"].capitalize() if False else l["text"]))
with open(sys.argv[2], "w") as f:
    for k, (a, b, t) in enumerate(out, 1): f.write(f"{k}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
print(len(out), "legendas")
