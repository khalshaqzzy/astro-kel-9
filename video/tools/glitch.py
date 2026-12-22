"""One-frame faults anywhere in the picture: tools/glitch.py DIR from to
Every block is compared with the frame before and after: a block far from both while those two agree is a fault, not motion."""
import sys, os, cv2, numpy as np, concurrent.futures as cf
d, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
def rd(f):
    p = f'{d}/{f:05d}.jpg'
    if not os.path.exists(p): return f, None
    g = cv2.imread(p, cv2.IMREAD_REDUCED_COLOR_8); return f, None if g is None else cv2.resize(cv2.GaussianBlur(g, (0, 0), 1), (160, 90), interpolation=cv2.INTER_AREA).astype(np.float32)
B = lambda x: x.reshape(9, 10, 16, 10, 3).mean((1, 3, 4)); W = []; out = []
with cf.ThreadPoolExecutor(10) as ex:
    for f, g in ex.map(rd, range(a, b + 1)):
        if g is None: W = []; print('missing', f); continue
        W.append(g)
        if len(W) < 3: continue
        p, q, r = W[-3:]; W = W[-3:]
        s, t, u = B(abs(q - p)), B(abs(q - r)), B(abs(p - r)); k = np.minimum(s, t); m = (k > 3) & (k > 1.6 * u + 1)
        if m.any(): out.append((f - 1, int(m.sum()), round(float(k[m].max()), 1)))
print(len(out), 'suspicious (frame, blocks of 144, size):'); print(*(f"{f}:{m}:{s}" for f, m, s in out))
