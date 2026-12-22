"""Jalan (OpenStreetMap lewat OpenFreeMap) dirasterkan jadi peta cahaya, kekuatannya mengikuti NASA Black Marble."""
import json, math, urllib.request, concurrent.futures as cf, sys, os, pickle, gzip
import mapbox_vector_tile as mvt
sys.path.insert(0,'tools')
LON0,LON1,LAT0,LAT1=112.32,113.62,-8.52,-7.22
Z=int(sys.argv[1]) if len(sys.argv)>1 else 13
def xy(lon,lat,z):
    n=2**z; r=math.radians(lat); return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
def raw(u):
    for k in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'edu-map'}),timeout=30).read()
            return gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b
        except Exception as e: err=e
    return None
T=json.loads(raw('https://tiles.openfreemap.org/planet'))['tiles'][0]
x0,y0=xy(LON0,LAT1,Z); x1,y1=xy(LON1,LAT0,Z)
def one(t):
    x,y=t; b=raw(T.format(z=Z,x=x,y=y)); out=[];w=[]
    if not b: return out,w
    d=mvt.decode(b,default_options={'y_coord_down':True})
    for ly,keep in(('transportation',out),('building',None),('water',w)):
        if ly not in d or keep is None: continue
        e=d[ly]['extent']
        for f in d[ly]['features']:
            g=f['geometry']; c=f['properties'].get('class')
            if g['type'] in('LineString','MultiLineString'):
                L=[g['coordinates']] if g['type']=='LineString' else g['coordinates']
                for l in L: keep.append((c,[((x+px/e-x0)/(x1-x0),(y+py/e-y0)/(y1-y0)) for px,py in l]))
            elif ly=='water' and g['type'] in('Polygon','MultiPolygon'):
                P=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
                for p in P: keep.append((c,[((x+px/e-x0)/(x1-x0),(y+py/e-y0)/(y1-y0)) for px,py in p[0]]))
    return out,w
ts=[(x,y) for x in range(int(x0),int(x1)+1) for y in range(int(y0),int(y1)+1)]
R=[];W=[]
with cf.ThreadPoolExecutor(24) as ex:
    for a,b in ex.map(one,ts): R+=a;W+=b
from collections import Counter
print(len(ts),'tiles',len(R),'roads',Counter(c for c,_ in R).most_common(12),len(W),'water')
pickle.dump((R,W),open('data/roads.pkl','wb'))
