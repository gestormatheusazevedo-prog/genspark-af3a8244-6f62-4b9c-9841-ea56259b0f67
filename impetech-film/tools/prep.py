# Cut the 16 storyboard frames out of the two sheets, remove the corner numbers, upscale x4 (EDSR).
# python3 prep.py <sheet_01-08> <sheet_09-16> <edsr_x4.pb> <outdir>
import sys, os, cv2, numpy as np
a, b, model, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
COLS = [(0, 565), (568, 1134)]; ROWS = [(2, 344), (348, 690), (694, 1037), (1041, 1387)]
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(model); sr.setModel('edsr', 4)
n = 0
for sheet in (a, b):
    im = cv2.imread(sheet)
    for r in ROWS:
        for c in COLS:
            n += 1; t = im[r[0]:r[1], c[0]:c[1]].copy()
            h, w = t.shape[:2]
            # number label sits in the bottom-left corner: inpaint it
            mask = np.zeros((h, w), np.uint8); mask[h - 40:h - 6, 6:64] = 255
            lab = cv2.cvtColor(t, cv2.COLOR_BGR2GRAY)
            mask = cv2.bitwise_and(mask, (lab > 150).astype(np.uint8) * 255)
            mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
            t = cv2.inpaint(t, mask, 7, cv2.INPAINT_TELEA)
            up = sr.upsample(t)
            cv2.imwrite(f'{out}/f{n:02d}.png', up); print(n, up.shape, flush=True)
