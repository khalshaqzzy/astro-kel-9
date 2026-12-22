"""Two renders of the same film may only differ where Chrome dropped or repeated a tile (text edges and noise move by a few levels at most).
tools/verify.py DIR_A DIR_B from to [min=8]   -> frames with a visible difference: frame, blocks of 32 px that differ, largest block difference."""
import sys, os, hashlib, cv2, numpy as np, concurrent.futures as cf
A, B, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); lim = float(sys.argv[5]) if len(sys.argv) > 5 else 8
def one(f):
    p, q = (f'{d}/{f:05d}.jpg' for d in (A, B))
    if not (os.path.exists(p) and os.path.exists(q)): return f, 'missing', 0
    x, y = open(p, 'rb').read(), open(q, 'rb').read()
    if x == y: return f, 0, 0
    x, y = (cv2.imdecode(np.frombuffer(k, np.uint8), cv2.IMREAD_REDUCED_COLOR_2).astype(np.float32) for k in (x, y))
    d = np.abs(x - y).max(2); m = d.reshape(45, 16, 80, 16).mean((1, 3)); return f, int((m > lim).sum()), round(float(m.max()), 1)
with cf.ThreadPoolExecutor(10) as ex: R = list(ex.map(one, range(a, b + 1)))
D = [r for r in R if r[1] == 'missing' or r[2] > 0]; V = [r for r in D if r[1]]
s = np.array([r[2] for r in D if r[1] != 'missing']); print(len(R), 'frames,', len(D), 'not identical, block difference percentiles 50/90/99/max:', *(np.percentile(s, [50, 90, 99, 100]).round(1) if len(s) else []))
print(len(V), 'visibly different:', *(f'{f}:{n}:{m}' for f, n, m in V))
