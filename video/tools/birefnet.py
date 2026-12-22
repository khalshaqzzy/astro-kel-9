"""Soft people matte for a photo, whole picture plus overlapping tiles for hair: PY tools/birefnet.py MODEL.onnx IN.jpg OUT.png [tile] (needs onnxruntime, numpy, opencv)."""
import sys, cv2, numpy as np, onnxruntime as ort
so = ort.SessionOptions(); s = ort.InferenceSession(sys.argv[1], so, providers=['CPUExecutionProvider']); n = s.get_inputs()[0].name
def run(im):
    x = cv2.resize(im[..., ::-1], (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).astype(np.float32).transpose(2, 0, 1)[None]
    y = s.run(None, {n: x})[-1][0, 0]; y = 1 / (1 + np.exp(-y)) if y.min() < -0.01 or y.max() > 1.01 else y
    return cv2.resize(y, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC).clip(0, 1)
im = cv2.imread(sys.argv[2]); H, W = im.shape[:2]; whole = run(im); T = int(sys.argv[4]) if len(sys.argv) > 4 else 0
cv2.imwrite(sys.argv[3].replace('.png', '-whole.png'), (whole * 255).astype(np.uint8))
if T:
    acc = np.zeros((H, W), np.float32); wt = np.full((H, W), 1e-4, np.float32); ramp = lambda k: np.minimum(1, np.minimum(np.arange(k) + 1, np.arange(k)[::-1] + 1) / (T * .25))
    for y in sorted({min(v, H - T) for v in range(0, H, T // 2)}):
        for x in sorted({min(v, W - T) for v in range(0, W, T // 2)}):
            c = whole[y:y + T, x:x + T]
            if c.max() < .05: continue
            m = run(im[y:y + T, x:x + T]); w = np.outer(ramp(T), ramp(T)); acc[y:y + T, x:x + T] += m * w; wt[y:y + T, x:x + T] += w; print(x, y, float(abs(m - c).mean()), flush=True)
    cv2.imwrite(sys.argv[3], (acc / wt * 255).clip(0, 255).astype(np.uint8))
