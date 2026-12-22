"""Stabilise, grade and cut a booth clip to CFR 60.
python tools/clip.py SRC START DUR OUT.mp4 [zoom=1.09] [smooth=45] [lock=0|1] [ev=0] [size=1440]
lock=1 holds the first frame's view (tripod look); smooth = window of the camera path in frames."""
import sys, subprocess, json, numpy as np, cv2
a = sys.argv[1:5]; o = dict(x.split('=') for x in sys.argv[5:]); src, st, du, out = a[0], float(a[1]), float(a[2]), a[3]
zoom = float(o.get('zoom', 1.09)); sm = int(o.get('smooth', 45)); lock = int(o.get('lock', 0)); ev = float(o.get('ev', 0)); H = int(o.get('size', 1440)); W = H * 16 // 9
w, h = 1920, 1080; n = int(round(du * 60))
p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(st), '-t', str(du + .1), '-i', src, '-vf', 'fps=60,hqdn3d=1.2:1:3:3,scale=in_range=tv:out_range=pc,format=bgr24', '-frames:v', str(n), '-f', 'rawvideo', '-'], capture_output=True)
f = np.frombuffer(p.stdout, np.uint8); n = len(f) // (w * h * 3); f = f[:n * w * h * 3].reshape(n, h, w, 3)
s = .5; g = [cv2.cvtColor(cv2.resize(x, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for x in f]
T = [np.zeros(4)]  # dx, dy, da, log scale between frames
for i in range(1, n):
    q = cv2.goodFeaturesToTrack(g[i - 1], 500, .006, 9); d = np.zeros(4)
    if q is not None and len(q) > 12:
        r, ok, _ = cv2.calcOpticalFlowPyrLK(g[i - 1], g[i], q, None, winSize=(23, 23), maxLevel=4); ok = ok[:, 0] == 1
        if ok.sum() > 10:
            M, _ = cv2.estimateAffinePartial2D(q[ok] - np.float32([w * s / 2, h * s / 2]), r[ok] - np.float32([w * s / 2, h * s / 2]), method=cv2.RANSAC, ransacReprojThreshold=1.6)
            if M is not None: d = np.array([M[0, 2] / s, M[1, 2] / s, np.arctan2(M[1, 0], M[0, 0]), np.log(np.hypot(M[0, 0], M[1, 0]))])
    T.append(d)
C = np.cumsum(T, 0)
if lock: S2 = np.repeat(C[:1], n, 0)
else:
    k = np.exp(-.5 * (np.arange(-2 * sm, 2 * sm + 1) / (sm * .6)) ** 2); k /= k.sum(); P = np.pad(C, ((2 * sm, 2 * sm), (0, 0)), mode='reflect', reflect_type='odd'); S2 = np.stack([np.convolve(P[:, j], k, 'valid') for j in range(4)], 1)
D = S2 - C  # correction
# keep the picture inside the crop: scale the correction down where it would show an edge
def inside(i, q):  # does the warped frame still cover the whole output?
    dx, dy, da, ds = D[i] * q; z = zoom * np.exp(ds); c, sn = np.cos(da) * z, np.sin(da) * z
    A = np.array([[c, -sn], [sn, c]]); X = np.array([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) - np.array([dx, dy]) * zoom
    y = X @ np.linalg.inv(A).T; return (np.abs(y[:, 0]) <= w / 2 - 2).all() and (np.abs(y[:, 1]) <= h / 2 - 2).all()
lim = np.ones(n)
for i in range(n):
    if not inside(i, 1.):
        lo, hi = 0., 1.
        for _ in range(12): mid = (lo + hi) / 2; lo, hi = (mid, hi) if inside(i, mid) else (lo, mid)
        lim[i] = lo
m = np.array([lim[max(0, i - 20):i + 21].min() for i in range(n)]); k = np.hanning(43); k /= k.sum(); m = np.convolve(np.pad(m, 21, mode='edge'), k, 'valid'); D *= m[:, None]
print(src.split('/')[-1], st, 'frames', n, 'max corr', np.abs(D).max(0).round(3), 'min keep', m.min().round(2))
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-g', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', out], stdin=subprocess.PIPE)
x = np.arange(256) / 255.
lut = x * (2 ** ev); lut = np.clip(lut, 0, 1.4); lut = lut + .055 * np.sin(np.pi * np.clip(lut, 0, 1)) * 0 ; lut = np.clip(lut, 0, 1); sc = lut + .07 * np.sin(2 * np.pi * (lut - .5)) * .55; sc = np.clip(sc, 0, 1); r = sc ** .985; gr = sc; b = sc ** 1.03
L = np.stack([np.clip(b * 255 * .985, 0, 255), np.clip(gr * 255, 0, 255), np.clip(r * 255, 0, 255)], 1).astype(np.uint8).reshape(256, 1, 3)
tr = []
for i in range(n):
    dx, dy, da, ds = D[i]; z = zoom * np.exp(ds) * W / w; c, sn = np.cos(da) * z, np.sin(da) * z
    M = np.float32([[c, -sn, W / 2 + (dx) * zoom * W / w - c * w / 2 + sn * h / 2], [sn, c, H / 2 + (dy) * zoom * W / w - sn * w / 2 - c * h / 2]]); tr.append(M.round(4).tolist())
    y = cv2.warpAffine(f[i], M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); bl = cv2.GaussianBlur(y, (0, 0), 1.6); y = cv2.addWeighted(y, 1.45, bl, -.45, 0); y = cv2.LUT(y, L); enc.stdin.write(y.tobytes())
enc.stdin.close(); enc.wait(); json.dump(tr, open(out.replace('.mp4', '.json').replace('public/clip', 'data/clip'), 'w'))
