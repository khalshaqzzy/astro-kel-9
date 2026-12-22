"""Track a plane through a clip: python tools/track.py CLIP OUTNAME reftime model x0 y0 x1 y1 [from] [to] [matte=0|1] [sm=2]
Coordinates in 1920x1080. Writes data/track/OUTNAME.json: {f0, m:[[9 numbers: ref -> frame], ...]}"""
import sys, json, os, numpy as np, cv2
n, out, rt, model = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]; x0, y0, x1, y1 = map(float, sys.argv[5:9]); rest = [a for a in sys.argv[9:] if '=' not in a]; o = dict(a.split('=') for a in sys.argv[9:] if '=' in a)
W, H = 1280, 720; k = 1920 / W; c = cv2.VideoCapture(f'public/clip/{n}.mp4'); f = []
while True:
    ok, x = c.read()
    if not ok: break
    f.append(cv2.cvtColor(cv2.resize(x, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY))
N = len(f); a = int(float(rest[0]) * 60) if rest else 0; b = min(N, int(float(rest[1]) * 60)) if len(rest) > 1 else N; r = int(rt * 60)
def room(i):
    m = np.full((H, W), 255, np.uint8)
    if int(o.get('matte', 0)): q = cv2.imread(f'public/matte/{n}/{i:04d}.png', -1); m = cv2.erode((q[:, :, 3] > 230).astype(np.uint8) * 255, np.ones((13, 13)))
    return m
fit = {'homo': lambda p, q: cv2.findHomography(p, q, cv2.RANSAC, 2.0), 'affine': lambda p, q: cv2.estimateAffine2D(p, q, method=cv2.RANSAC, ransacReprojThreshold=2.0), 'sim': lambda p, q: cv2.estimateAffinePartial2D(p, q, method=cv2.RANSAC, ransacReprojThreshold=2.0)}[model]
sq = lambda M: M if M.shape[0] == 3 else np.vstack([M, [0, 0, 1]])
R = {r: np.eye(3)}; roi = np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).reshape(-1, 1, 2) / k; stat = []
for step in (1, -1):
    H0 = np.eye(3); i = r
    while a <= i + step < b:
        g = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(g, cv2.perspectiveTransform(roi, H0).astype(np.int32), 255); g &= room(i)
        p = cv2.goodFeaturesToTrack(f[i], 400, .004, 7, mask=g); M = np.eye(3); ins = 0
        if p is not None and len(p) >= 6:
            q, s1, _ = cv2.calcOpticalFlowPyrLK(f[i], f[i + step], p, None, winSize=(27, 27), maxLevel=4); z, s2, _ = cv2.calcOpticalFlowPyrLK(f[i + step], f[i], q, None, winSize=(27, 27), maxLevel=4)
            ok = (s1[:, 0] == 1) & (s2[:, 0] == 1) & (np.linalg.norm(p - z, axis=2)[:, 0] < .7)
            if ok.sum() >= 6:
                m, inl = fit(p[ok], q[ok])
                if m is not None: M = sq(m); ins = int(inl.sum())
        stat.append(ins); H0 = M @ H0; H0 /= H0[2, 2]; i += step; R[i] = H0
ks = sorted(R); A = np.stack([R[i] for i in ks]); sm = float(o.get('sm', 2))
# smooth the four corners' paths, then rebuild
P = np.stack([cv2.perspectiveTransform(roi, m)[:, 0] for m in A]); g = np.exp(-.5 * (np.arange(-9, 10) / sm) ** 2); g /= g.sum(); Q = np.pad(P, ((9, 9), (0, 0), (0, 0)), mode='reflect', reflect_type='odd'); Q = np.stack([[np.convolve(Q[:, c, d], g, 'valid') for d in range(2)] for c in range(4)]).transpose(2, 0, 1)
B = [cv2.getPerspectiveTransform((roi[:, 0] * k).astype(np.float32), (q * k).astype(np.float32)) for q in Q]
os.makedirs('data/track', exist_ok=True); json.dump({'f0': ks[0], 'm': [[round(float(v), 7) for v in m.flatten()] for m in B]}, open(f'data/track/{out}.json', 'w'))
print(out, 'frames', ks[0], ks[-1], 'inliers min/med', min(stat), int(np.median(stat)), 'corner travel', np.ptp(P[:, 0] * k, 0).round(0))
