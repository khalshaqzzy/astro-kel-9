"""Booth photo 4488 in two layers: people + poster + table (cut out), and the room behind them (filled where they stood).
python tools/cut.py IMG_4488.jpg   (data/seg/4488-soft.png comes from tools/birefnet.py with 1400 px tiles)"""
import sys, cv2, numpy as np
p = cv2.imread(sys.argv[1]); m = cv2.imread('data/seg/4488-soft.png', 0); h, w = p.shape[:2]
g = np.zeros((h, w), np.uint8)
cv2.fillPoly(g, [np.int32([(905, 917), (1492, 922), (1518, 1200), (1550, 1630), (1582, 2130), (1593, 2268), (915, 2268), (900, 1700), (884, 1100)])], 255)
cv2.fillPoly(g, [np.int32([(1746, 1806), (1800, 1740), (2200, 1690), (3560, 1690), (3560, 2268), (1746, 2268)])], 255)
cv2.fillPoly(g, [np.int32([(1650, 1318), (2236, 1318), (2400, 1500), (3040, 1500), (3070, 1720), (1680, 1760)])], 255)
cv2.fillPoly(g, [np.int32([(1540, 1747), (1722, 1739), (1745, 1850), (1747, 2268), (1584, 2268), (1566, 2016)])], 255)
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
# the room behind them: the real picture where it can be seen; where people stood, the same wall, frames, glass and frosted panes are continued
u = 3200 / 2576  # drawn in the units of a 2576 px wide picture
def med(x0, x1, y0, y1): q = big[int(y0 * u):int(y1 * u), int(x0 * u):int(x1 * u)].reshape(-1, 3); return np.median(q, 0)
R = big.copy(); FL = 1262
def rect(x0, x1, y0, y1, c0, c1=None):  # vertical ramp between two colours
    a0, a1, b0, b1 = (int(round(v * u)) for v in (x0, x1, y0, y1)); k = np.linspace(0, 1, max(1, b1 - b0))[:, None, None]; c0 = np.float32(c0); c1 = c0 if c1 is None else np.float32(c1); R[b0:b1, a0:a1] = c0 * (1 - k) + c1 * k
def copy(x0, x1, y0, y1, dx, dy): a0, a1, b0, b1, ex, ey = (int(round(v * u)) for v in (x0, x1, y0, y1, dx, dy)); h1 = min(b1, H - ey); R[b0 + ey:h1 + ey, a0 + ex:a1 + ex] = big[b0:h1, a0:a1]
frost = med(1900, 2040, 625, 640); fr2 = frost * .93; dark = med(1822, 1832, 420, 560) * .55; wall = med(1000, 1300, 520, 600); wl = med(850, 915, 420, 560); wr = med(1345, 1480, 520, 640); inn = med(570, 660, 440, 480)
# panes between the frames
for x0, x1 in ((76, 246), (290, 516), (555, 822), (1512, 1813), (1840, 2132), (2166, 2470), (2520, 2576)):
    rect(x0, x1, 606, FL, frost, fr2)
rect(290, 516, 432, 606, inn); rect(555, 676, 432, 606, inn); rect(2060, 2132, 400, 606, med(1920, 1950, 440, 560)); rect(1512, 1590, 575, 606, med(1592, 1640, 440, 560)); rect(2196, 2470, 366, 606, med(2210, 2260, 420, 440)); rect(2196, 2470, 366, 396, dark)
copy(424, 516, 330, 384, 0, 100); copy(424, 516, 330, 384, 0, 154); copy(424, 516, 330, 384, 0, 208); copy(676, 826, 508, 540, 0, 66); copy(1960, 2034, 400, 578, 96, 0); copy(1512, 1960, 545, 575, 0, 31); rect(2132, 2200, 366, 606, dark)
# wall and pillar
rect(842, 926, 560, 1449, wl, wl * .96); rect(926, 1330, 505, 1449, wall, wall * .95); rect(1330, 1490, 600, 1449, wr, wr * .95); rect(922, 929, 560, 1449, wall * .955, wall * .93); rect(1326, 1333, 505, 1449, wall * .95, wall * .92)
# floor
fl = med(2, 30, 1290, 1400); rect(0, 842, FL, 1449, fl); rect(1490, 2576, FL, 1449, fl)
# frames
for x0, x1, y0 in ((246, 290, 400), (516, 555, 400), (822, 842, 400), (1490, 1512, 560), (1813, 1840, 560), (2132, 2166, 380), (2470, 2520, 380), (2160, 2196, 380)): rect(x0, x1, y0, FL + 8, dark)
rect(76, 246, 1236, FL + 6, dark); rect(290, 822, 1236, FL + 6, dark); rect(1512, 2470, 1236, FL + 6, dark)
mm = cv2.dilate((a > .02).astype(np.uint8), np.ones((15, 15))); M = cv2.GaussianBlur(mm.astype(np.float32), (0, 0), 3.2)[..., None]; R = cv2.GaussianBlur(R, (0, 0), 1.0)
cv2.imwrite('public/booth/belakang.jpg', np.clip(big * (1 - M) + R * M, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
