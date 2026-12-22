"""Sudden jumps and stand-stills in a video: python tools/spikes.py VIDEO   (every cut shows up; anything else is a bug)"""
import cv2, numpy as np, sys
c = cv2.VideoCapture(sys.argv[1]); fps = c.get(cv2.CAP_PROP_FPS); p = None; D = []; L = []
while 1:
    ok, f = c.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(f, (256, 144), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(float); D.append(0 if p is None else abs(g - p).mean()); L.append(g.mean()); p = g
D = np.array(D); n = len(D); print(n, 'frames', fps, 'fps')
for i in range(2, n - 2):
    nb = np.median(D[max(0, i - 6):i + 7])
    if D[i] > 4 * nb + .6: print(f'jump {i / fps:.2f}s frame {i} d={D[i]:.1f} around={nb:.2f} light {L[i - 1]:.0f}->{L[i]:.0f}')
r = []
for i in np.where(D < .02)[0]:
    if r and i == r[-1][1] + 1: r[-1][1] = i
    else: r.append([i, i])
print('still:', [(round(a / fps, 2), round(b / fps, 2)) for a, b in r if b - a > .2 * fps])
