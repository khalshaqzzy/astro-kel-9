"""Frames in which Chrome repeated one raster tile over the picture (GPU under load): tools/tiled.py DIR from to [--rm]
A clean picture is never equal to itself 360 px lower (1440/4). Prints the bad frames; --rm deletes them so tools/seq.mjs redoes them."""
import sys, os, cv2, numpy as np, concurrent.futures as cf
d, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
def one(f):
    p = f'{d}/{f:05d}.jpg'
    if not os.path.exists(p): return f, None
    g = cv2.imread(p, cv2.IMREAD_REDUCED_GRAYSCALE_4)
    if g is None: return f, 'unreadable'
    g = g.astype(np.float32); H, W = g.shape; h = H // 4; R = []
    for k in range(3):                      # each row of tiles against the next
        x, y = g[k * h:(k + 1) * h], g[(k + 1) * h:(k + 2) * h]; s = min(x.std(), y.std())
        for c in range(4):                  # and each quarter of it, for partly broken frames
            i, j = x[:, c * W // 4:(c + 1) * W // 4], y[:, c * W // 4:(c + 1) * W // 4]; v = min(i.std(), j.std())
            if v > 4 and np.abs(i - j).mean() < .16 * v: R.append((k, c))
    return f, R or None
with cf.ThreadPoolExecutor(10) as ex: bad = [(f, r) for f, r in ex.map(one, range(a, b + 1)) if r]
full = [f for f, r in bad if len(r) > 7]; print(len(full), 'tiled:', *full); print('looks repeated in places (check by eye):', *[f for f, r in bad if len(r) <= 7]); bad = [(f, r) for f, r in bad if len(r) > 7]
if '--rm' in sys.argv:
    for f, _ in bad: os.remove(f'{d}/{f:05d}.jpg')
