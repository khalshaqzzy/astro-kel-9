"""Frames for the six moving prints: python tools/spread.py -> public/spread/m-##.jpg (the applause, full size) and r-###.jpg (five others, 3 x 2 cells)
Every picture carries its own white print border."""
import subprocess, os, glob, numpy as np, cv2
B = 44; os.makedirs('public/spread', exist_ok=True); [os.remove(f) for f in glob.glob('public/spread/*.jpg')]
def read(n, a, d, fps, w, h):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d + .05), '-i', f'public/clip/{n}.mp4', '-vf', f'fps={fps},scale={w}:{h}:flags=lanczos', '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.uint8).reshape(-1, h, w, 3)
def border(x, b): return cv2.copyMakeBorder(x, b, b, b, b, cv2.BORDER_CONSTANT, value=(244, 249, 249))
m = read('tepuk', 7.38, .42, 60, 1920, 1080)[:25]
for i, x in enumerate(m): cv2.imwrite(f'public/spread/m-{i:02d}.jpg', border(x, B), [1, 88])
R = [read(n, a, 3.4, 30, 640, 360)[:100] for n, a in [('a1', .1), ('jari', .3), ('layar', 0.), ('sqm', .35), ('poster', .6)]]; b = 15
for i in range(100):
    c = [border(r[min(i, len(r) - 1)], b) for r in R]; c.append(np.full_like(c[0], 240))
    cv2.imwrite(f'public/spread/r-{i:03d}.jpg', np.vstack([np.hstack(c[:3]), np.hstack(c[3:])]), [1, 84])
print(len(m), [len(r) for r in R])
