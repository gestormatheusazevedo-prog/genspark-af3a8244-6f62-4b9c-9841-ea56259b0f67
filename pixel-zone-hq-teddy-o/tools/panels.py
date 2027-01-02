"""Deteta quadros nas páginas: python3 panels.py pages_dir out.json sheet_dir"""
import cv2, json, numpy as np, os, sys
src, out, sheet = sys.argv[1:4]; os.makedirs(sheet, exist_ok=True)

def runs(mask, minlen):
    """intervalos onde mask é True com comprimento >= minlen"""
    r, s = [], None
    for i, m in enumerate(list(mask) + [False]):
        if m and s is None: s = i
        if not m and s is not None:
            if i - s >= minlen: r.append((s, i))
            s = None
    return r

def split(seg_mask, n, minpanel):
    """divide [0,n) nos gutters; devolve segmentos de conteudo"""
    gut = runs(seg_mask, 3)
    cuts = [0] + [ (a+b)//2 for a, b in gut ] + [n]
    segs = []
    for a, b in zip(cuts[:-1], cuts[1:]):
        # apara o proprio gutter
        while a < b and seg_mask[a]: a += 1
        while b > a and seg_mask[b-1]: b -= 1
        if b - a >= minpanel: segs.append((a, b))
    return segs

res = {}
for f in sorted(os.listdir(src)):
    im = cv2.imread(os.path.join(src, f)); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); h, w = g.shape
    dark = g < 45
    rowdark = dark.mean(1) > 0.96
    panels = []
    for y0, y1 in split(rowdark, h, 60):
        band = dark[y0:y1]
        coldark = band.mean(0) > 0.96
        for x0, x1 in split(coldark, w, 80):
            panels.append([int(x0), int(y0), int(x1), int(y1)])
    res[f] = panels
    vis = im.copy()
    for i, (x0, y0, x1, y1) in enumerate(panels):
        cv2.rectangle(vis, (x0, y0), (x1, y1), (0, 255, 0), 4)
        cv2.putText(vis, str(i), (x0 + 10, y0 + 50), cv2.FONT_HERSHEY_SIMPLEX, 1.6, (0, 0, 255), 4)
    cv2.imwrite(os.path.join(sheet, f), cv2.resize(vis, (w//3, h//3)))
json.dump(res, open(out, "w"), indent=0)
print(sum(len(v) for v in res.values()), "quadros em", len(res), "paginas")
print({k: len(v) for k, v in res.items()})
