"""Refined people matte for a clip: python tools/matte.py NAME [from] [to] -> public/matte/NAME/0001.png (alpha = room for things behind people)."""
import sys, os, subprocess, numpy as np, cv2
n = sys.argv[1]; src = f'public/clip/{n}.mp4'; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; b = int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 6
W, H = 1280, 720; m = np.frombuffer(subprocess.run(['tools/bin/matte', src], capture_output=True).stdout, np.uint8).reshape(-1, H, W)
f = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout, np.uint8).reshape(-1, H, W)
print(n, m.shape, f.shape); os.makedirs(f'public/matte/{n}', exist_ok=True)
box = lambda x, r: cv2.boxFilter(x, -1, (r * 2 + 1, r * 2 + 1))
def guided(I, p, r, e): mi, mp = box(I, r), box(p, r); A = (box(I * p, r) - mi * mp) / (box(I * I, r) - mi * mi + e); B = mp - A * mi; return box(A, r) * I + box(B, r)
g = m.astype(np.float32) / 255
for i in range(max(0, a), min(len(g), b)):
    w = np.array([1, 2, 3, 2, 1.]) ; js = [min(len(g) - 1, max(0, i + k)) for k in (-1, 0, 1)]; p = (g[js[0]] + 2 * g[js[1]] + g[js[2]]) / 4
    x = guided(f[i].astype(np.float32) / 255, p, 5, 4e-4); x = np.clip((x - .12) / .72, 0, 1); room = ((1 - x) * 255).astype(np.uint8)
    cv2.imwrite(f'public/matte/{n}/{i:04d}.png', np.dstack([np.zeros_like(room)] * 3 + [room]), [cv2.IMWRITE_PNG_COMPRESSION, 4])
