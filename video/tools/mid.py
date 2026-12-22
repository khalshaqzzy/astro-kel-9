"""The ring between the detail map and the wide map: roads (OpenStreetMap through OpenFreeMap, z13) weighted with NASA Black Marble, and relief (terrarium z11)
-> public/geo/m-lights.png, public/geo/m-normal.png     python tools/mid.py"""
import math, io, json, gzip, os, pickle, urllib.request, concurrent.futures as cf, numpy as np, cv2
from PIL import Image
import mapbox_vector_tile as mvt
LON0, LON1, LAT0, LAT1 = 111.35, 114.65, -8.95, -6.70
def xy(lon, lat, z): n = 2 ** z; r = math.radians(lat); return (lon + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n
def get(u):
    for k in range(5):
        try: b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'edu-map'}), timeout=30).read(); return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b
        except Exception as e: err = e
    return None
def mos(fmt, z):
    x0, y0 = xy(LON0, LAT1, z); x1, y1 = xy(LON1, LAT0, z); xs = range(int(x0), int(x1) + 1); ys = range(int(y0), int(y1) + 1); im = Image.new('RGB', (len(xs) * 256, len(ys) * 256))
    with cf.ThreadPoolExecutor(24) as ex:
        for i, j, t in ex.map(lambda a: (a[0], a[1], Image.open(io.BytesIO(get(fmt.format(z=z, x=a[2], y=a[3])))).convert('RGB')), [(i, j, x, y) for i, x in enumerate(xs) for j, y in enumerate(ys)]): im.paste(t, (i * 256, j * 256))
    return np.asarray(im.crop([round(v) for v in ((x0 - xs[0]) * 256, (y0 - ys[0]) * 256, (x1 - xs[0]) * 256, (y1 - ys[0]) * 256)])).astype(np.float32)
Z = 13; x0, y0 = xy(LON0, LAT1, Z); x1, y1 = xy(LON1, LAT0, Z); P = 'data/roads-mid.pkl'
if not os.path.exists(P):
    T = json.loads(get('https://tiles.openfreemap.org/planet'))['tiles'][0]
    def one(t):
        x, y = t; b = get(T.format(z=Z, x=x, y=y)); out = []
        if not b: return out
        d = mvt.decode(b, default_options={'y_coord_down': True}).get('transportation')
        if not d: return out
        e = d['extent']
        for f in d['features']:
            g = f['geometry']; c = f['properties'].get('class')
            if c in ('rail', 'path', 'track', 'ferry', 'pier') or g['type'] not in ('LineString', 'MultiLineString'): continue
            for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']): out.append((c, np.float32([((x + px / e - x0) / (x1 - x0), (y + py / e - y0) / (y1 - y0)) for px, py in l])))
        return out
    ts = [(x, y) for x in range(int(x0), int(x1) + 1) for y in range(int(y0), int(y1) + 1)]; R = []
    with cf.ThreadPoolExecutor(32) as ex:
        for n, a in enumerate(ex.map(one, ts)):
            R += a
            if n % 500 == 0: print(n, len(ts), len(R), flush=True)
    pickle.dump(R, open(P, 'wb'))
R = pickle.load(open(P, 'rb')); W = 6144; H = round(W * (y1 - y0) / (x1 - x0)); print(len(R), 'roads', W, H)
bm = mos('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png', 8) / 255
warm = np.clip((bm[..., 0] * .6 + bm[..., 1] * .4) - bm[..., 2] * .55 - .03, 0, 1); warm = np.clip(warm / np.percentile(warm, 99.7), 0, 1); I = np.clip(cv2.GaussianBlur(cv2.resize(warm, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 7), 0, 1)
S = 2
def draw(cls, th):
    L = np.zeros((H * S, W * S), np.uint8); cv2.polylines(L, [np.round(p * [W * S * 16, H * S * 16]).astype(np.int32) for c, p in R if c in cls and len(p) > 1], False, 255, th, cv2.LINE_AA, 4); return cv2.resize(L, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
rng = np.random.default_rng(9); sp = cv2.GaussianBlur((rng.random((H, W)) < .16).astype(np.float32), (0, 0), .7) * 2.2; J = I ** .85
L = draw({'motorway', 'trunk'}, 3) * (.10 + 1.5 * J) + draw({'primary', 'secondary'}, 3) * (.045 + 1.15 * J) + draw({'tertiary'}, 2) * (.02 + .75 * J) + draw({'minor', 'service'}, 1) * 1.5 * J * (.30 + 1.25 * sp)
core = cv2.GaussianBlur(np.clip(L, 0, 1.6), (0, 0), .8) * .5 + np.clip(L, 0, 1.6) * .8; cv2.imwrite('public/geo/m-lights.png', np.clip(core / 1.5 * 255, 0, 255).astype(np.uint8))
a = mos('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', 11); h = np.maximum(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768, -20); W2 = 4096; H2 = round(W2 * H / W); mpp = 40075016 * math.cos(math.radians(7.8)) * (LON1 - LON0) / 360 / W2
g = cv2.GaussianBlur(cv2.resize(h, (W2, H2), interpolation=cv2.INTER_AREA), (0, 0), .8); gx = cv2.Sobel(g, cv2.CV_32F, 1, 0) / 8 / mpp; gy = cv2.Sobel(g, cv2.CV_32F, 0, 1) / 8 / mpp; n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
cv2.imwrite('public/geo/m-normal.png', ((n[..., ::-1] * .5 + .5) * 255).astype(np.uint8)); print('ok')
