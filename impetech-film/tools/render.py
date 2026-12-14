# Impetech brand film "Do topo ao fundo" — 2.5D animatic from the 16 storyboard frames.
# python3 render.py <frames_dir> <logo_dir> <out_dir> [worker workers] [--only t1,t2]
import sys, os, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

FR, FPS, W, H, DUR = sys.argv[1], 30, 1920, 1080, 10.0
LOGO, OUT = sys.argv[2], sys.argv[3]
args = sys.argv[4:]
only = None
if '--only' in args:
    only = [float(x) for x in args[args.index('--only') + 1].split(',')]; args = args[:args.index('--only')]
WK, NW = (int(args[0]), int(args[1])) if len(args) >= 2 else (0, 1)
os.makedirs(OUT, exist_ok=True)

clamp = lambda x, a=0., b=1.: min(b, max(a, x))
seg = lambda t, a, b: clamp((t - a) / (b - a))
lerp = lambda a, b, k: a + (b - a) * k
def bez(x1, y1, x2, y2):
    def f(x):
        if x <= 0: return 0.
        if x >= 1: return 1.
        s = x
        for _ in range(8):
            cx, bx = 3 * x1, 3 * (x2 - x1) - 3 * x1; ax = 1 - cx - bx
            X = ((ax * s + bx) * s + cx) * s; d = (3 * ax * s + 2 * bx) * s + cx
            if abs(d) < 1e-6: break
            s -= (X - x) / d
        cy, by = 3 * y1, 3 * (y2 - y1) - 3 * y1; ay = 1 - cy - by
        return ((ay * s + by) * s + cy) * s
    return f
E_BRAND, E_IO = bez(.16, 1, .3, 1), bez(.45, 0, .55, 1)

# ---- shots: frame, start, end, (cx, cy, zoom) at start -> end ----
SHOTS = [
    ('f01', 0.00, 0.85, (.50, .40, 1.12), (.52, .56, 1.24)),
    ('f02', 0.65, 1.45, (.62, .36, 1.18), (.66, .56, 1.30)),
    ('f03', 1.25, 2.05, (.66, .48, 1.12), (.80, .54, 1.42)),
    ('f04', 1.85, 2.60, (.55, .34, 1.15), (.58, .60, 1.28)),
    ('f05', 2.40, 3.15, (.50, .42, 1.12), (.52, .62, 1.28)),
    ('f06', 2.95, 3.75, (.50, .34, 1.18), (.50, .66, 1.32)),
    ('f07', 3.55, 4.35, (.46, .44, 1.12), (.40, .56, 1.30)),
    ('f08', 4.15, 5.05, (.52, .50, 1.10), (.70, .44, 1.40)),
    ('f09', 4.85, 5.60, (.55, .48, 1.15), (.66, .42, 1.48)),
    ('f10', 5.40, 6.10, (.56, .52, 1.12), (.72, .40, 1.34)),
    ('f11', 5.90, 6.60, (.42, .62, 1.24), (.60, .44, 1.36)),
    ('f12', 6.40, 7.10, (.55, .50, 1.30), (.52, .50, 1.14)),
    ('f13', 6.90, 7.60, (.50, .50, 1.22), (.50, .50, 1.10)),
    ('f14', 7.40, 8.40, (.50, .50, 1.16), (.50, .50, 1.04)),
]
XF = 0.22          # crossfade length at the head of each shot
SRC = {}
def src(n):
    if n not in SRC: SRC[n] = Image.open(f'{FR}/{n}.png').convert('RGB')
    return SRC[n]
def rect(im, c):
    iw, ih = im.size; cx, cy, z = c
    w = iw / z; h = w / (W / H)
    if h > ih: h = ih; w = h * W / H
    x0 = clamp(cx * iw - w / 2, 0, iw - w); y0 = clamp(cy * ih - h / 2, 0, ih - h)
    return (x0, y0, x0 + w, y0 + h)
def shot_img(i, t):
    n, a, b, c0, c1 = SHOTS[i]; k = seg(t, a, b)
    c = tuple(lerp(c0[j], c1[j], k) for j in range(3))
    im = src(n); box = rect(im, c)
    return im.transform((W, H), Image.EXTENT, box, Image.BICUBIC), box

# ---- logo ----
ICON = Image.open(f'{LOGO}/icon.png').convert('RGBA')        # 6.png: 1254x1254
TEXT = Image.open(f'{LOGO}/text.png').convert('RGBA')
LOCK = dict(w=1801, cx=998.5, cy=325, icx=289.5, k=0.447, tx=527, ty=200, split=213)
LS = 0.72
ICX, ICY = 605.5, 632
AL = json.load(open(f'{LOGO}/align.json'))                   # icon placement matching the f14 emblem
HERO = dict(x=AL['x'], y=AL['y'], s=AL['s'])
FIN = dict(x=W / 2 + (LOCK['icx'] - LOCK['cx']) * LS, y=H / 2, s=LOCK['k'] * LS)
BG = None
def lockup_bg():
    global BG
    if BG is None:
        im = src('f15'); iw, ih = im.size
        w = iw * .32; h = w * H / W
        BG = im.crop((iw * .08, 0, iw * .08 + w, h)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    return BG
def paste_scaled(base, im, cx, cy, s, ox, oy, alpha=1.0):
    w, h = max(1, int(round(im.width * s))), max(1, int(round(im.height * s)))
    r = im.resize((w, h), Image.LANCZOS)
    if alpha < 1: r.putalpha(r.getchannel('A').point(lambda v: int(v * alpha)))
    base.alpha_composite(r, (int(round(cx - ox * s)), int(round(cy - oy * s))))

# ---- particles ----
rng = np.random.default_rng(3)
SPARKS = [dict(t0=rng.uniform(1.25, 2.6), vx=rng.uniform(-260, 120), vy=rng.uniform(-380, 60), life=rng.uniform(.35, .8), x=rng.uniform(.82, .9), y=rng.uniform(.5, .58), w=rng.uniform(1.2, 2.6)) for _ in range(140)]
FALL = [dict(x=rng.uniform(.25, .95), y=rng.uniform(-.2, .3), v=rng.uniform(.5, 1.1), l=rng.uniform(18, 48), w=rng.uniform(1.2, 2.4), ph=rng.uniform(0, 1)) for _ in range(60)]
BUB = [dict(x=rng.uniform(.05, .95), y0=rng.uniform(.6, 1.3), v=rng.uniform(.12, .35), r=rng.uniform(2, 9), wob=rng.uniform(0, 6)) for _ in range(70)]
MOTES = [dict(x=rng.uniform(0, 1), y=rng.uniform(0, 1), r=rng.uniform(.8, 2.2), a=rng.uniform(.2, .7)) for _ in range(120)]

def glow_layer(draw_fn, blur=6, boost=1.0):
    L = Image.new('RGB', (W, H), 0); d = ImageDraw.Draw(L); draw_fn(d)
    g = L.filter(ImageFilter.GaussianBlur(blur))
    return ImageChops.add(L, g if boost == 1 else Image.eval(g, lambda v: min(255, int(v * boost))))

def sparks_overlay(t):
    def fn(d):
        # weld sparks spraying from the torch (screen space follows shot f03 camera end)
        if 1.25 <= t <= 2.25:
            for p in SPARKS:
                k = t - p['t0']
                if k < 0 or k > p['life'] or p['t0'] > 2.05: continue
                x = p['x'] * W + p['vx'] * k; y = p['y'] * H + p['vy'] * k + 900 * k * k
                vx, vy = p['vx'], p['vy'] + 1800 * k; n = math.hypot(vx, vy) + 1e-6; L = 22
                a = 1 - k / p['life']
                d.line([(x, y), (x - vx / n * L, y - vy / n * L)], fill=(int(255 * a), int(170 * a), int(60 * a)), width=int(p['w'] + .5))
        # sparks falling past the hull (f04)
        if 1.85 <= t <= 2.7:
            fa = seg(t, 1.85, 2.05) * (1 - seg(t, 2.45, 2.7))
            for p in FALL:
                y = ((p['y'] + (t - 1.85) * p['v'] * 1.6 + p['ph']) % 1.3 - .15) * H; x = p['x'] * W
                d.line([(x, y), (x - 2, y - p['l'])], fill=(int(255 * fa), int(160 * fa), int(50 * fa)), width=int(p['w'] + .5))
    return glow_layer(fn, 5, 1.4)

def bubbles_overlay(t, alpha):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for p in BUB:
        y = (p['y0'] - (t - 3.4) * p['v']) * H; x = p['x'] * W + 6 * math.sin(t * 3 + p['wob'])
        if y < -20 or y > H + 20: continue
        r = p['r']; a = int(150 * alpha)
        d.ellipse((x - r, y - r, x + r, y + r), outline=(200, 230, 255, a), width=1)
        d.ellipse((x - r * .45, y - r * .55, x - r * .05, y - r * .15), fill=(230, 245, 255, a))
    return L

def render(t):
    fr = None
    active = [i for i, s in enumerate(SHOTS) if s[1] <= t < s[2] + 1e-9]
    for i in active:
        im, _ = shot_img(i, t)
        a = SHOTS[i][1]; k = 1.0 if i == 0 else clamp((t - a) / XF)
        fr = im if fr is None else Image.blend(fr, im, k * k * (3 - 2 * k))
    # overlays on the live-action part
    if fr is not None:
        if 1.25 <= t <= 2.7:
            fr = ImageChops.add(fr, sparks_overlay(t))
        ba = seg(t, 3.5, 3.8) * (1 - seg(t, 4.9, 5.3))
        if ba > 0:
            f2 = fr.convert('RGBA'); f2.alpha_composite(bubbles_overlay(t, ba)); fr = f2.convert('RGB')
        # waterline crossing: brief blue wash between f05 and f06/f07
        wash = math.sin(math.pi * seg(t, 3.0, 3.75)) * .35
        if wash > 0:
            fr = Image.blend(fr, Image.new('RGB', (W, H), (8, 52, 78)), wash)
    # brand lockup: the emblem becomes the official vector logo
    lk = seg(t, 8.05, 8.3)
    if t >= 8.05:
        bg = lockup_bg().copy()
        navy = Image.new('RGB', (W, H), (0, 21, 37))
        bg = Image.blend(bg, navy, E_IO(seg(t, 8.6, 9.5)))
        base = bg.convert('RGBA')
        mv = E_BRAND(seg(t, 8.55, 9.1))
        x, y, s = lerp(HERO['x'], FIN['x'], mv), lerp(HERO['y'], FIN['y'], mv), lerp(HERO['s'], FIN['s'], mv)
        ia = seg(t, 8.22, 8.48); s *= lerp(1.07, 1, E_BRAND(seg(t, 8.22, 8.65)))
        if ia > 0: paste_scaled(base, ICON, x, y, s, ICX, ICY, ia)
        tx = W / 2 + (LOCK['tx'] - LOCK['cx']) * LS; ty = H / 2 + (LOCK['ty'] - LOCK['cy']) * LS
        tk = E_BRAND(seg(t, 8.78, 9.28))
        if tk > 0:
            title = TEXT.crop((0, 0, TEXT.width, LOCK['split']))
            tl = title.resize((int(title.width * LS), int(title.height * LS)), Image.LANCZOS)
            cw = int(tl.width * tk)
            if cw > 0: base.alpha_composite(tl.crop((0, 0, cw, tl.height)), (int(tx), int(ty)))
        gk = E_BRAND(seg(t, 9.02, 9.42))
        if gk > 0:
            tag = TEXT.crop((0, LOCK['split'], TEXT.width, TEXT.height))
            paste_scaled(base, tag, tx, ty + LOCK['split'] * LS + (1 - gk) * 12, LS, 0, 0, gk)
        lock_img = base.convert('RGB')
        fr = lock_img if fr is None else Image.blend(fr, lock_img, lk * lk * (3 - 2 * lk))
    # finishing: vignette + grain on the photographic part only (the end card stays clean)
    clean = seg(t, 8.7, 9.4)
    arr = np.asarray(fr).astype(np.float32)
    if clean < 1:
        yy, xx = np.mgrid[0:H, 0:W]
        if not hasattr(render, 'vig'):
            render.vig = (1 - .38 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / 2)[..., None].astype(np.float32)
        g = np.random.default_rng(int(t * 1000)).normal(0, 5.5, (H, W, 1)).astype(np.float32)
        arr = arr * lerp(render.vig, 1, clean) + g * (1 - clean)
    # fade in from black / gentle fade at the very end of audio handled in mux
    fi = seg(t, 0, .25)
    arr = arr * fi
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

times = only if only else [i / FPS for i in range(int(DUR * FPS))]
for i, t in enumerate(times):
    if not only and i % NW != WK: continue
    name = f't_{t}.jpg' if only else f'f_{i:04d}.png'
    if not only and os.path.exists(f'{OUT}/{name}'): continue
    render(t).save(f'{OUT}/{name}', quality=92)
print('done', WK)
