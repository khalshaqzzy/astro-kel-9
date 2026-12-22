"""DEM lokal Ranu Kumbolo (AWS terrarium z14) + poligon danau (OpenFreeMap) -> data/lake_dem.npy, lake_mask.png"""
import math,io,sys,urllib.request,pickle,concurrent.futures as cf
import numpy as np, cv2
from PIL import Image
LAT0,LON0=-8.0463,112.9210; HALF=6000.0   # meter
Z=14
def xy(lon,lat,z):
    n=2**z; r=math.radians(lat); return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
mpp=40075016.686*math.cos(math.radians(LAT0))/2**Z/256
cx,cy=xy(LON0,LAT0,Z); hp=HALF/mpp/256
xs=range(int(cx-hp),int(cx+hp)+1); ys=range(int(cy-hp),int(cy+hp)+1)
def get(a):
    x,y=a; u=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'
    return a,np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'edu-map'}),timeout=40).read())).convert('RGB')).astype(np.float32)
M=np.zeros((len(ys)*256,len(xs)*256),np.float32)
with cf.ThreadPoolExecutor(12) as ex:
    for (x,y),a in ex.map(get,[(x,y) for x in xs for y in ys]):
        M[(y-ys[0])*256:(y-ys[0])*256+256,(x-xs[0])*256:(x-xs[0])*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
px=(cx-xs[0])*256; py=(cy-ys[0])*256; r=HALF/mpp
N=1200
g=(np.arange(N)+.5)/N*2-1
X,Y=np.meshgrid(px+g*r,py+g*r); H=cv2.remap(M,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC)
np.save('data/lake_dem.npy',H); print(H.shape,H.min(),H.max(),'pusat',H[N//2,N//2])
sh=cv2.normalize(H,None,0,255,cv2.NORM_MINMAX).astype(np.uint8)
gx,gy=np.gradient(H,2*HALF/N); s=1/np.sqrt(1+gx*gx+gy*gy); hs=np.clip((.6*s-.5*gy*s-.5*gx*s),0,1)
cv2.imwrite('data/lake_hill.png',(hs*255).astype(np.uint8))
