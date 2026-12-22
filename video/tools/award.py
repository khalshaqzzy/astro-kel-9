"""Line up the five award photos on one background, so the people can change pose while the room stands still."""
import sys, cv2, numpy as np
d = sys.argv[1]; P = [cv2.imread(f'{d}/IMG_{n}.jpg') for n in range(4498, 4503)]; W, H = 2268, 4032; P = [p if p.shape[0] > p.shape[1] else cv2.rotate(p, cv2.ROTATE_90_CLOCKWISE) for p in P]
r = 2; s = .5; sift = cv2.SIFT_create(9000); g = [cv2.cvtColor(cv2.resize(p, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for p in P]
m = np.full(g[0].shape, 255, np.uint8); m[int(1700 * s):int(2900 * s)] = 0  # not the people
K = [sift.detectAndCompute(x, m) for x in g]; ref = P[r].astype(np.float32); mean = ref[:1500].mean((0, 1))
for i, p in enumerate(P):
    if i == r: q = p
    else:
        M = cv2.BFMatcher().knnMatch(K[i][1], K[r][1], k=2); G = [a for a, b in M if a.distance < .72 * b.distance]
        A = np.float32([K[i][0][a.queryIdx].pt for a in G]) / s; B = np.float32([K[r][0][a.trainIdx].pt for a in G]) / s; Hm, inl = cv2.findHomography(A, B, cv2.RANSAC, 4.0); print(i, len(G), int(inl.sum()))
        q = cv2.warpPerspective(p, Hm, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    q = np.clip(q.astype(np.float32) * (mean / q[:1500].astype(np.float32).mean((0, 1))), 0, 255); q = q[20:, 50:-50]
    x = q / 255.; x = np.clip(x + .05 * np.sin(2 * np.pi * (x - .5)) * .6, 0, 1); cv2.imwrite(f'public/booth/juara-{i}.jpg', (x * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 91]); print(q.shape)
