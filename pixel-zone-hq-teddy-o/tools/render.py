"""Motion comic 9:16 da HQ "Origem de Teddy-O".

python3 render.py PAGES_DIR VO_DIR OUT_DIR [--only t1,t2,...] [--from S --to S]
  PAGES_DIR: imagens das páginas (pdfimages -j), p-000.jpg ...
  VO_DIR:    falas l000.mp3 ... (voices.py)
  OUT_DIR:   timeline.json + video.mp4 (ou frames de teste com --only)
"""
import json, math, os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); from cast import SPK
PAGES, VO, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
args = sys.argv[4:]
ONLY = [float(x) for x in args[args.index("--only") + 1].split(",")] if "--only" in args else None
W, H, FPS = 1080, 1920, 30
FB = os.path.join(ROOT, "fonts", "BarlowCondensed-Bold.ttf"); FI = os.path.join(ROOT, "fonts", "BarlowCondensed-BoldItalic.ttf")
WIN_W, WIN_H, WIN_CY = 1016, 1100, 840        # janela do quadro
SMAX = 2.4                                      # ampliação máxima da arte
XF = 0.28                                       # crossfade entre quadros (s)
LEAD, GAP, TAIL = 0.35, 0.28, 0.45
VIS = 0.52                                      # fração mínima da largura do quadro visível

panels = json.load(open(os.path.join(HERE, "panels.json")))
lines = json.load(open(os.path.join(HERE, "lines.json")))
pages = sorted(panels)

def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout.strip() or 0)

# ---------------- linha de tempo ----------------
by_panel = {}
for i, l in enumerate(lines):
    by_panel.setdefault((l["page"], l["panel"]), []).append(i)
shots, t = [], 0.0
INTRO, OUTRO = 3.4, 4.2
shots.append(dict(kind="title", t0=0.0, t1=INTRO)); t = INTRO
for pi, pg in enumerate(pages):
    for k, box in enumerate(panels[pg]):
        ids = sorted(by_panel.get((pi, k), []))
        x0, y0, x1, y1 = box; ph = y1 - y0
        cur, ls = LEAD, []
        for i in ids:
            if SPK[i] == "SFX":
                d = 0.95
            else:
                d = dur(os.path.join(VO, f"l{i:03d}.mp3"))
            ls.append(dict(id=i, spk=SPK[i], text=lines[i]["text"], t=round(cur, 3), d=round(d, 3),
                           cx=(lines[i]["bbox"][0] + lines[i]["bbox"][2]) / 2 - x0))
            cur += d + GAP
        if ids: length = cur - GAP + TAIL
        else: length = 1.1 if ph < 130 else 1.8
        shots.append(dict(kind="panel", page=pi, panel=k, box=box, t0=round(t, 3), t1=round(t + length, 3), lines=ls))
        t += length
shots.append(dict(kind="end", t0=round(t, 3), t1=round(t + OUTRO, 3))); TOTAL = t + OUTRO
json.dump(dict(total=TOTAL, fps=FPS, shots=shots), open(os.path.join(OUT, "timeline.json"), "w"), ensure_ascii=False, indent=1)
print(f"{len(shots)} planos, {TOTAL:.1f} s")

# ---------------- recursos ----------------
page_img, page_bg = {}, {}
def get_page(pi):
    if pi not in page_img:
        im = cv2.imread(os.path.join(PAGES, pages[pi]))
        page_img[pi] = im
        small = cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        bg = cv2.GaussianBlur(small, (0, 0), 9)
        bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32) * 0.34
        page_bg[pi] = bg
    return page_img[pi], page_bg[pi]

def unsharp(im, amt=0.55, r=1.6):
    b = cv2.GaussianBlur(im, (0, 0), r); return cv2.addWeighted(im, 1 + amt, b, -amt, 0)

prep = {}
def prep_shot(s):
    """arte ampliada + geometria da janela"""
    key = (s["page"], s["panel"])
    if key in prep: return prep[key]
    im, bg = get_page(s["page"]); x0, y0, x1, y1 = s["box"]
    crop = im[y0:y1, x0:x1]; ph, pw = crop.shape[:2]
    sc = min(WIN_H / ph, SMAX, WIN_W / (VIS * pw))
    ww, wh = min(WIN_W, pw * sc), min(WIN_H, ph * sc)
    if pw * sc < WIN_W and ph * sc < WIN_H:               # pequeno: preenche a largura
        sc = min(WIN_W / pw, SMAX); ww, wh = min(WIN_W, pw * sc), min(WIN_H, ph * sc)
    zmax = 1.06
    big = cv2.resize(crop, (int(pw * sc * zmax), int(ph * sc * zmax)), interpolation=cv2.INTER_LANCZOS4)
    big = unsharp(big)
    prep[key] = dict(big=big, sc=sc * zmax, ww=int(ww), wh=int(wh), pw=pw, ph=ph, bg=bg)
    return prep[key]

def ease(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)

def camera(s, lt):
    """centro (em px da arte original) e zoom da câmara no tempo local lt"""
    P = prep_shot(s); dur_ = s["t1"] - s["t0"]
    vis_w = P["ww"] / (P["sc"] / 1.06)                    # largura visível (px originais) com zoom 1
    half = vis_w / 2
    lo, hi = half, P["pw"] - half
    ls = [l for l in s["lines"] if l["spk"] != "SFX"]
    if hi <= lo:
        cx = P["pw"] / 2
    else:
        rev = len(ls) > 1 and ls[0]["cx"] > ls[-1]["cx"] + 60
        u = ease(lt / dur_); u = 1 - u if rev else u
        cx = lo + (hi - lo) * (0.1 + 0.8 * u)
    z = 1.0 + 0.055 * (lt / max(dur_, 0.1))
    return cx, P["ph"] / 2, z

def render_art(s, lt):
    P = prep_shot(s); cx, cy, z = camera(s, lt)
    k = P["sc"] / 1.06 * z                                 # px de saída por px original
    src_w, src_h = P["ww"] / k, P["wh"] / k
    # janela em coords da imagem ampliada (escala P["sc"])
    f = P["sc"]
    cx = min(max(cx, src_w / 2), P["pw"] - src_w / 2) if src_w < P["pw"] else P["pw"] / 2
    cy = min(max(cy, src_h / 2), P["ph"] - src_h / 2) if src_h < P["ph"] else P["ph"] / 2
    M = np.array([[k / f, 0, P["ww"] / 2 - cx * k], [0, k / f, P["wh"] / 2 - cy * k]], np.float32)
    M[0, 2] = P["ww"] / 2 - cx * f * (k / f); M[1, 2] = P["wh"] / 2 - cy * f * (k / f)
    return cv2.warpAffine(P["big"], M, (P["ww"], P["wh"]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

# ---------------- textos ----------------
def wrap(d, text, font, maxw):
    words, out, cur = text.split(), [], ""
    for w_ in words:
        t_ = (cur + " " + w_).strip()
        if d.textlength(t_, font=font) <= maxw: cur = t_
        else: out.append(cur); cur = w_
    out.append(cur); return out

cap_cache = {}
def caption(line, tail_x):
    key = (line["id"], int(tail_x) // 8)
    if key in cap_cache: return cap_cache[key]
    spk = line["spk"]; thought = spk.endswith("_T") or spk in ("NARR", "LIA_ECO")
    font = ImageFont.truetype(FI if thought else FB, 64)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    rows = wrap(tmp, line["text"], font, 820)
    lh = 70; tw = max(tmp.textlength(r, font=font) for r in rows)
    bw, bh = int(tw + 90), int(lh * len(rows) + 52)
    im = Image.new("RGBA", (W, bh + 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bx = int(min(max(tail_x - bw / 2, 40), W - 40 - bw)); by = 46
    if thought:
        d.rectangle([bx + 6, by + 6, bx + bw + 6, by + bh + 6], fill=(0, 0, 0, 150))
        d.rectangle([bx, by, bx + bw, by + bh], fill=(218, 232, 248, 255), outline=(12, 18, 40, 255), width=5)
        col = (14, 24, 56)
    else:
        tx = int(min(max(tail_x, bx + 60), bx + bw - 60))
        d.rounded_rectangle([bx + 6, by + 6, bx + bw + 6, by + bh + 6], radius=bh // 2 if len(rows) == 1 else 46, fill=(0, 0, 0, 150))
        d.polygon([(tx - 26, by + 8), (tx + 22, by + 8), (tx + 4, 0)], fill=(0, 0, 0, 255))
        d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=bh // 2 if len(rows) == 1 else 46, fill=(255, 255, 255, 255),
                            outline=(0, 0, 0, 255), width=5)
        d.polygon([(tx - 18, by + 10), (tx + 14, by + 10), (tx + 4, 8)], fill=(255, 255, 255, 255))
        d.line([(tx - 24, by + 3), (tx + 3, 3)], fill=(0, 0, 0, 255), width=5)
        d.line([(tx + 20, by + 3), (tx + 3, 3)], fill=(0, 0, 0, 255), width=5)
        d.polygon([(tx - 19, by + 6), (tx + 16, by + 6), (tx + 3, 9)], fill=(255, 255, 255, 255))
        col = (0, 0, 0)
    for j, r in enumerate(rows):
        d.text((bx + bw / 2, by + 26 + j * lh), r, font=font, fill=col, anchor="ma")
    arr = np.array(im); cap_cache[key] = arr; return arr

sfx_cache = {}
def sfx_text(text):
    if text in sfx_cache: return sfx_cache[text]
    f = ImageFont.truetype(FI, 230); d0 = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    tw = int(d0.textlength(text, font=f)) + 80
    im = Image.new("RGBA", (tw, 330), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((tw / 2, 40), text, font=f, fill=(255, 236, 120, 255), anchor="ma", stroke_width=14, stroke_fill=(0, 0, 0, 255))
    sfx_cache[text] = np.array(im); return sfx_cache[text]

def over(dst, src, x, y, a=1.0):
    """alpha-composite RGBA src (numpy, RGB order) em dst BGR float"""
    h, w = src.shape[:2]; x, y = int(x), int(y)
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    s = src[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    al = s[..., 3:4] / 255 * a
    dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - al) + s[..., 2::-1] * al

# ---------------- cartões ----------------
def card(kind):
    im, bg = get_page(0 if kind == "title" else 25)
    base = Image.fromarray(cv2.cvtColor(np.clip(bg * 0.8, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)).convert("RGBA")
    d = ImageDraw.Draw(base)
    if kind == "title":
        d.text((W / 2, 640), "PIXEL ZONE", font=ImageFont.truetype(FB, 120), fill=(255, 255, 255), anchor="ma")
        d.text((W / 2, 790), "HQ · TEMPORADA 01", font=ImageFont.truetype(FB, 64), fill=(150, 210, 255), anchor="ma")
        d.text((W / 2, 960), "ORIGEM DE", font=ImageFont.truetype(FI, 110), fill=(255, 255, 255), anchor="ma")
        d.text((W / 2, 1060), "TEDDY-O", font=ImageFont.truetype(FI, 250), fill=(235, 60, 70), anchor="ma",
               stroke_width=10, stroke_fill=(0, 0, 0))
    else:
        d.text((W / 2, 760), "CONTINUA…", font=ImageFont.truetype(FI, 150), fill=(255, 255, 255), anchor="ma")
        d.text((W / 2, 980), "PIXEL ZONE", font=ImageFont.truetype(FB, 96), fill=(255, 255, 255), anchor="ma")
        d.text((W / 2, 1100), "Caldas da Rainha · pixelzone.pt", font=ImageFont.truetype(FB, 60), fill=(150, 210, 255), anchor="ma")
    return cv2.cvtColor(np.array(base.convert("RGB")), cv2.COLOR_RGB2BGR).astype(np.float32)
cards = {}

grain = np.random.default_rng(3).normal(0, 1, (H // 2, W // 2)).astype(np.float32)
vign = None
def vignette():
    global vign
    if vign is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2)
        vign = np.clip(1.08 - 0.42 * r ** 2, 0.55, 1)[..., None].astype(np.float32)
    return vign

def frame_shot(s, t):
    lt = t - s["t0"]
    if s["kind"] in ("title", "end"):
        if s["kind"] not in cards: cards[s["kind"]] = card(s["kind"])
        f = cards[s["kind"]].copy()
        a = min(1, lt / 0.8) if s["kind"] == "title" else 1
        return f * a
    P = prep_shot(s); f = P["bg"].copy()
    art = render_art(s, lt).astype(np.float32)
    ww, wh = P["ww"], P["wh"]; x0 = (W - ww) // 2; y0 = int(WIN_CY - wh / 2)
    cv2.rectangle(f, (x0 - 14, y0 - 14 + 10), (x0 + ww + 14, y0 + wh + 14 + 10), (0, 0, 0), -1)
    cv2.rectangle(f, (x0 - 8, y0 - 8), (x0 + ww + 7, y0 + wh + 7), (245, 245, 245), -1)
    f[y0:y0 + wh, x0:x0 + ww] = art
    # legendas
    cx, _, z = camera(s, lt); k = P["sc"] / 1.06 * z
    cur = [l for l in s["lines"] if l["t"] - 0.05 <= lt]
    if cur:
        l = cur[-1]
        if l["spk"] == "SFX":
            u = lt - l["t"]; sc_ = 0.6 + 0.5 * ease(u / 0.18) - 0.1 * ease((u - 0.18) / 0.3)
            src = sfx_text(l["text"]); hh, ww2 = src.shape[:2]
            src = cv2.resize(src, (int(ww2 * sc_), int(hh * sc_)))
            jit = 10 * math.sin(u * 60) * max(0, 1 - u / 0.5)
            over(f, src, W / 2 - src.shape[1] / 2 + jit, y0 + wh * 0.42 - src.shape[0] / 2, min(1, u / 0.06))
        else:
            sx = x0 + ww / 2 + (l["cx"] - cx) * k
            arr = caption(l, min(max(sx, 80), W - 80))
            a = min(1, (lt - l["t"] + 0.05) / 0.12)
            over(f, arr, 0, y0 + wh + 22, a)
    return f

def render(t):
    i = max(j for j, s in enumerate(shots) if s["t0"] <= t) if t >= 0 else 0
    s = shots[i]; f = frame_shot(s, t)
    if i > 0 and t - s["t0"] < XF:
        a = ease((t - s["t0"]) / XF); f = frame_shot(shots[i - 1], t) * (1 - a) + f * a
    if t > TOTAL - 1.2: f *= max(0, (TOTAL - t) / 1.2)
    f = f * vignette()
    g = cv2.resize(grain, (W, H))[..., None] * 5
    g = np.roll(g, int(t * 997) % 400, axis=0)
    return np.clip(f + g, 0, 255).astype(np.uint8)

if ONLY:
    for tt in ONLY:
        cv2.imwrite(os.path.join(OUT, f"t{tt:07.2f}.jpg"), render(tt), [cv2.IMWRITE_JPEG_QUALITY, 88])
    sys.exit()

t_from = float(args[args.index("--from") + 1]) if "--from" in args else 0.0
t_to = float(args[args.index("--to") + 1]) if "--to" in args else TOTAL
name = os.path.join(OUT, "video.mp4" if "--from" not in args else f"video_{t_from:07.2f}.mp4")
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
                      "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
                      "-tune", "animation", name], stdin=subprocess.PIPE)
n0, n1 = int(round(t_from * FPS)), int(round(t_to * FPS))
for n in range(n0, n1):
    p.stdin.write(render(n / FPS).tobytes())
    if n % 900 == 0: print(f"{n / FPS:.0f}/{t_to:.0f} s", flush=True)
p.stdin.close(); p.wait(); print("ok", name)
