"""Relief (AWS Terrain Tiles) dan cahaya malam (NASA GIBS Black Marble) untuk Jawa Timur di sekitar Ranu Kumbolo."""
import math, io, os, sys, urllib.request, concurrent.futures as cf
import numpy as np
from PIL import Image
Z=12
LON0,LON1,LAT0,LAT1=112.32,113.62,-8.52,-7.22   # barat, timur, selatan, utara
def xy(lon,lat,z):
    n=2**z; r=math.radians(lat)
    return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
def get(u,tries=4):
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'edu-map'}),timeout=40).read()
        except Exception as e: err=e
    raise err
def mosaic(fmt,z,mode='RGB'):
    x0,y0=xy(LON0,LAT1,z); x1,y1=xy(LON1,LAT0,z)
    xs=range(int(x0),int(x1)+1); ys=range(int(y0),int(y1)+1)
    im=Image.new(mode,(len(xs)*256,len(ys)*256))
    def one(a):
        i,j,x,y=a; return i,j,Image.open(io.BytesIO(get(fmt.format(z=z,x=x,y=y)))).convert(mode)
    with cf.ThreadPoolExecutor(16) as ex:
        for i,j,t in ex.map(one,[(i,j,x,y) for i,x in enumerate(xs) for j,y in enumerate(ys)]): im.paste(t,(i*256,j*256))
    b=((x0-xs[0])*256,(y0-ys[0])*256,(x1-xs[0])*256,(y1-ys[0])*256)
    return im,b
im,b=mosaic('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',Z)
im=im.crop([round(v) for v in b]); a=np.asarray(im).astype(np.float32); h=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.save('data/height.npy',h); print('height',h.shape,h.min(),h.max())
bm,b=mosaic('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',8)
bm=bm.crop([round(v) for v in b]); bm.save('data/blackmarble.png'); print('bm',bm.size)
