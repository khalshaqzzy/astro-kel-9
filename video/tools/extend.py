"""Lengthen a piece of music by whole bars at the place where it repeats itself best.
python tools/extend.py IN.mp3 OUT.wav BARS BEAT PHASE FROM TO  -> plays up to t, then goes back BARS bars (searches t in FROM..TO), one-beat crossfade"""
import sys, subprocess, numpy as np
src, out = sys.argv[1:3]; bars, beat, ph, a, b = int(sys.argv[3]), *map(float, sys.argv[4:8]); SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
m = x.mean(1); hop = beat / 2; n = 8192; W = np.hanning(n); fr = np.fft.rfftfreq(n, 1 / SR); sel = (fr > 55) & (fr < 5000); pc = np.round(12 * np.log2(fr[sel] / 440)).astype(int); 
def feat(t):
    i = int(t * SR); s = np.abs(np.fft.rfft(m[i:i + n] * W))[sel] if i >= 0 and i + n < len(m) else np.zeros(sel.sum())
    c = np.zeros(12); np.add.at(c, pc % 12, s ** 2); g = np.zeros(8); np.add.at(g, np.clip((pc + 40) // 9, 0, 7), s ** 2); f = np.concatenate([np.sqrt(c), np.sqrt(g)]); return f / (np.linalg.norm(f) + 1e-9), np.log10((s ** 2).sum() + 1e-9)
T = np.arange(ph, len(m) / SR - .3, hop); F = [feat(t) for t in T]; V = np.array([f[0] for f in F]); E = np.array([f[1] for f in F]); J = bars * 8
best = []
for i in range(8, len(T) - 8):
    if not a <= T[i] <= b or i - J < 8: continue
    w = np.arange(-6, 7); sim = (V[i + w] * V[i - J + w]).sum(1).mean() - .12 * np.abs(E[i + w] - E[i - J + w]).mean() - .03 * (E[i] - E.min()) / np.ptp(E); best.append((sim, i))
best.sort(reverse=True); print([(round(s, 3), round(T[i], 2)) for s, i in best[:6]])
t1 = T[best[0][1]]; t2 = t1 - bars * 4 * beat; k = int(beat * SR); i1, i2 = int(t1 * SR) - k // 2, int(t2 * SR) - k // 2
r = np.arange(-600, 601); seg = m[i1:i1 + k]; q = max(r, key=lambda d: float((seg * m[i2 + d:i2 + d + k]).sum())); i2 += int(q)  # line the waves up
cc = float((seg * m[i2:i2 + k]).sum() / np.sqrt((seg ** 2).sum() * (m[i2:i2 + k] ** 2).sum() + 1e-9)); w = np.linspace(0, np.pi / 2, k)[:, None]
z = np.sqrt(1 + 2 * max(0, cc) * np.cos(w) * np.sin(w)); y = np.concatenate([x[:i1], (x[i1:i1 + k] * np.cos(w) + x[i2:i2 + k] * np.sin(w)) / z, x[i2 + k:]])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', out], input=np.clip(y, -1, 1).astype(np.float32).tobytes(), check=True)
print('alike', round(cc, 2), 'back from', round(t1, 2), 'to', round(t2, 2), 'shift', q, 'added', round((i1 - i2) / SR, 3), 'length', round(len(y) / SR, 2))
