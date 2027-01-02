"""Gera as falas: python3 voices.py out_dir   (usa tools/lines.json e tools/cast.py)"""
import asyncio, json, os, re, ssl, sys
import edge_tts.communicate as c
c.SSL_CTX = ssl.create_default_context(cafile=os.environ.get("CA", "/root/.ccr/ca-bundle.crt"))
import edge_tts
sys.path.insert(0, os.path.dirname(__file__)); from cast import SPK, VOICE
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
lines = json.load(open(os.path.join(os.path.dirname(__file__), "lines.json")))
NAMES = {"lag": "Lég", "lia": "Lia", "lagzilla": "Lagzila", "teddy": "Teddy", "pixel": "Pixel", "zone": "Zone",
         "caldas": "Caldas", "rainha": "Rainha", "lagzillaaaa": "Lagzilaaaa"}
OVERRIDE = {28: "Lia?", 35: "Lágzilaaa!", 53: "Claro! Chega mais!", 70: "Lég, para!", 18: "Segura em mim!"}
def speakable(t, i=None):
    if i in OVERRIDE: return OVERRIDE[i]
    t = t.lower().replace("…", "...")
    t = re.sub(r"\b(\w+)\b", lambda m: NAMES.get(m.group(1), m.group(1)), t)
    return re.sub(r"(^|[.!?]\s+|\.\.\.\s*)([a-záéíóúâêôãõç])", lambda m: m.group(1) + m.group(2).upper(), t)
async def main():
    sem = asyncio.Semaphore(4)
    async def one(i, l):
        spk = SPK[i]
        if spk == "SFX": return
        f = os.path.join(out, f"l{i:03d}.mp3")
        if os.path.exists(f) and os.path.getsize(f) > 1000: return
        v, rate, pitch, _ = VOICE[spk]
        async with sem:
            for k in range(4):
                try:
                    await edge_tts.Communicate(speakable(l["text"], i), v, rate=rate, pitch=pitch).save(f); return
                except Exception as e:
                    print("retry", i, e); await asyncio.sleep(2 + 2 * k)
    await asyncio.gather(*(one(i, l) for i, l in enumerate(lines)))
asyncio.run(main())
print("ok", len([f for f in os.listdir(out) if f.endswith(".mp3")]))
