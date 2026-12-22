"""Peta lebar Jawa Timur - Flores: relief (terrarium z9) + Black Marble (z8) -> public/geo/w-{height,normal,lights}.png"""
import math,io,urllib.request,concurrent.futures as cf,numpy as np,cv2
from PIL import Image
LON0,LON1,LAT0,LAT1=110.0,122.8,-11.4,-5.6
def xy(lon,lat,z):
    n=2**z; r=math.radians(lat); return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'edu-map'}),timeout=30).read()
        except Exception as e: err=e
    raise err
def mos(fmt,z):
    x0,y0=xy(LON0,LAT1,z); x1,y1=xy(LON1,LAT0,z); xs=range(int(x0),int(x1)+1); ys=range(int(y0),int(y1)+1); im=Image.new('RGB',(len(xs)*256,len(ys)*256))
    with cf.ThreadPoolExecutor(24) as ex:
        for i,j,t in ex.map(lambda a:(a[0],a[1],Image.open(io.BytesIO(get(fmt.format(z=z,x=a[2],y=a[3])))).convert('RGB')),[(i,j,x,y) for i,x in enumerate(xs) for j,y in enumerate(ys)]): im.paste(t,(i*256,j*256))
    return np.asarray(im.crop([round(v) for v in ((x0-xs[0])*256,(y0-ys[0])*256,(x1-xs[0])*256,(y1-ys[0])*256)])).astype(np.float32)
a=mos('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',9); h=a[...,0]*256+a[...,1]+a[...,2]/256-32768; h=np.maximum(h,-20)
b=mos('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',8)
W,H=4096,round(4096*h.shape[0]/h.shape[1]); print(h.shape,b.shape,(W,H))
hh=cv2.resize(h,(W,H),interpolation=cv2.INTER_AREA); q=np.clip((hh+20)/4000*65535,0,65535).astype(np.uint16); q2=cv2.resize(q,(W//2,H//2),interpolation=cv2.INTER_AREA)
rgb=np.zeros((H//2,W//2,3),np.uint8); rgb[...,2]=q2>>8; rgb[...,1]=q2&255; cv2.imwrite('public/geo/w-height.png',rgb)
mpp=40075016*math.cos(math.radians(8.5))*(LON1-LON0)/360/W; g=cv2.GaussianBlur(hh,(0,0),.7); gx=cv2.Sobel(g,cv2.CV_32F,1,0)/8/mpp*3; gy=cv2.Sobel(g,cv2.CV_32F,0,1)/8/mpp*3
n=np.dstack([-gx,-gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True); land=np.clip(cv2.GaussianBlur((hh>.5).astype(np.float32),(0,0),.8),0,1)
cv2.imwrite('public/geo/w-normal.png',(np.dstack([n[...,2]*.5+.5,n[...,1]*.5+.5,n[...,0]*.5+.5,land])*255).astype(np.uint8))
l=b.max(2)/255; l=np.clip(l-.16,0,1); l=cv2.resize(l,(W,H),interpolation=cv2.INTER_CUBIC); l=np.clip(l,0,1)*np.clip(land*1.2,0,1); core=np.clip(l/.55,0,1)**1.25; gl=cv2.GaussianBlur(core,(0,0),14); gl/=gl.max()
cv2.imwrite('public/geo/w-lights.png',np.dstack([gl*255,gl*0,core*255]).astype(np.uint8)); cv2.imwrite('data/w-prev.jpg',cv2.resize((np.clip(n[...,2]*.3-n[...,0]*.3-n[...,1]*.2+core,0,1)*255).astype(np.uint8),(1600,1600*H//W)))
