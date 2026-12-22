"""Booth photo 4488 in two layers: people + poster + table (cut out), and the room behind them (filled where they stood).
python tools/cut.py IMG_4488.jpg   (data/seg/4488-soft.png comes from tools/birefnet.py with 1400 px tiles)"""
import sys, cv2, numpy as np
p = cv2.imread(sys.argv[1]); m = cv2.imread('data/seg/4488-soft.png', 0); h, w = p.shape[:2]
g = np.zeros((h, w), np.uint8)
cv2.fillPoly(g, [np.int32([(905, 917), (1492, 922), (1518, 1200), (1550, 1630), (1582, 2130), (1593, 2268), (915, 2268), (900, 1700), (884, 1100)])], 255)
cv2.fillPoly(g, [np.int32([(1746, 1806), (1800, 1740), (2200, 1690), (3560, 1690), (3560, 2268), (1746, 2268)])], 255)
cv2.fillPoly(g, [np.int32([(1650, 1318), (2236, 1318), (2400, 1500), (3040, 1500), (3070, 1720), (1680, 1760)])], 255)
g = cv2.GaussianBlur(g, (0, 0), 1.2); m = np.clip((m.astype(np.float32) - 14) * 255 / 215, 0, 255); f = np.maximum(m, g)
W = 3200; H = W * h // w; big = cv2.resize(p, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32); a = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA) / 255
# what is really behind the soft edge (nearest clear room colour) and inside it (nearest solid colour): unmix the edge
def spread(mask, s, k=2):
    q = cv2.resize(mask.astype(np.float32), None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA); q = (q > .999).astype(np.float32); im = cv2.resize(big, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA)
    n = 0; d = 0
    for r in (s, s * 3, s * 9): n = n + cv2.GaussianBlur(im * q[..., None], (0, 0), r) * (.02 ** (r / s / 3)); d = d + cv2.GaussianBlur(q, (0, 0), r) * (.02 ** (r / s / 3))
    return cv2.resize(n / np.maximum(d, 1e-9)[..., None], (W, H))
B = spread(a < .01, 4); F = spread(a > .985, 4)
d = B - F; est = ((B - big) * d).sum(2) / np.maximum((d * d).sum(2), 1); sure = np.clip((np.sqrt((d * d).sum(2)) - 60) / 90, 0, 1)
band = cv2.dilate(((a > .01) & (a < .985)).astype(np.uint8), np.ones((9, 9))) > 0
poly = cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA) / 255
a2 = np.where(band, np.minimum(a, a * (1 - sure) + sure * np.clip(est * 1.06, 0, 1)), a); a2 = np.maximum(a2, poly)
C = (big - (1 - a2[..., None]) * B) / np.maximum(a2[..., None], .12); mixk = np.clip(a2[..., None] * 1.6 - .2, 0, 1); C = F * (1 - mixk) + C * mixk
fg = np.where((a2 < .985)[..., None], np.clip(C, 0, 255), big)
cv2.imwrite('public/booth/depan.png', np.dstack([fg, a2 * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 6])
sm = 1000; b = cv2.resize(p, (sm, sm * h // w), interpolation=cv2.INTER_AREA); mm = (cv2.resize(f, (sm, sm * h // w)) > 8).astype(np.uint8); mm = cv2.dilate(mm, np.ones((9, 9))); fill = cv2.inpaint(b, mm, 9, cv2.INPAINT_TELEA); fill = cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC); M = cv2.GaussianBlur(cv2.resize(mm.astype(np.float32), (W, H)), (0, 0), 4)[..., None]
cv2.imwrite('public/booth/belakang.jpg', (big * (1 - M) + fill * M).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
