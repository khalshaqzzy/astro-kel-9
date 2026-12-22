"""Chrome sometimes hands back a frame whose right part repeats the left (page surface still 1200 px wide).
tools/torn.py VIDEO [first comp frame] [step]  -> prints the frames where x>=1200 equals x-1200 (in 1920 units)."""
import sys, subprocess, numpy as np
p, f0, st = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0, int(sys.argv[3]) if len(sys.argv) > 3 else 1
W, H = 480, 270
pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
n, bad = 0, []
while True:
    b = pr.stdout.read(W * H)
    if len(b) < W * H: break
    a = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
    L, R = a[:230, :176], a[:230, 302:478]
    best = min(np.abs(a[:230, s:s + 176] - L).mean() for s in (299, 300, 301))
    if best < 2.2 and L.std() > 3: bad.append((f0 + n * st, round(float(best), 2)))
    n += 1
print(n, 'frames; torn:', bad)
