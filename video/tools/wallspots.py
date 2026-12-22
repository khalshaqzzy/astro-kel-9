"""Takes four small dark marks off the white wall in the award photos, where the lettering goes (they read as punctuation): python tools/wallspots.py"""
import cv2, numpy as np
for i in range(5):
    p = f'public/booth/juara-{i}.jpg'; a = cv2.imread(p); x0, y0, x1, y1 = 50, 1590, 460, 1900; w = a[y0:y1, x0:x1]; g = cv2.cvtColor(w, cv2.COLOR_BGR2GRAY).astype(np.float32)
    m = ((cv2.GaussianBlur(cv2.medianBlur(g.astype(np.uint8), 41).astype(np.float32), (0, 0), 6) - g) > 26).astype(np.uint8); print(i, int(m.sum()))
    m = cv2.dilate(m, np.ones((9, 9))); a[y0:y1, x0:x1] = cv2.inpaint(w, m, 7, cv2.INPAINT_TELEA); cv2.imwrite(p, a, [cv2.IMWRITE_JPEG_QUALITY, 95])
