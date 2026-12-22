import numpy as np, cv2, pickle, math
from scipy.ndimage import map_coordinates, gaussian_filter
H=np.load('data/lake_dem2.npy'); N=1200; HALF=6000.
lake=H[560:700,540:660]
# garis danau: komponen datar
R,W=pickle.load(open('data/roads.pkl','rb'))
LAT0,LON0=-8.0463,112.9210
def mx(lon): return (lon+180)/360
def my(lat): r=math.radians(lat); return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2
L0,L1,B0,B1=112.32,113.62,-8.52,-7.22
def uv(lon,lat): return (mx(lon)-mx(L0))/(mx(L1)-mx(L0)),(my(lat)-my(B1))/(my(B0)-my(B1))
mpu=40075016.686*math.cos(math.radians(LAT0))*(mx(L1)-mx(L0))
cu,cv=uv(LON0,LAT0); LK=[]
for c,p in W:
    q=(np.array(p)-[cu,cv])*mpu
    if np.hypot(*q.mean(0))<1200 and c=='lake': LK.append(q)
print(len(LK),[ (len(q),q.min(0).round(),q.max(0).round()) for q in LK])
m=np.zeros((N,N),np.uint8)
for q in LK: cv2.fillPoly(m,[np.round((q/HALF+1)*N/2*16).astype(np.int32)],1,cv2.LINE_8,4)
print('area ha',m.sum()*1e-2)
np.save('data/lake_flat.npy',m)
def m2p(x,y): return (x/HALF+1)*N/2-.5,(y/HALF+1)*N/2-.5   # x timur, y selatan (meter)
P=np.argwhere(m); ys,xs=P[:,0],P[:,1]; X=((xs+.5)/N*2-1)*HALF; Y=((ys+.5)/N*2-1)*HALF
print('x',X.min(),X.max(),'y',Y.min(),Y.max())
lev=np.median(H[m>0])
def prof(x,y,eye=3.):
    d=np.concatenate([np.arange(20,1500,6),np.arange(1500,9000,20)])
    az=np.radians(np.arange(0,360,.25)); out=[]
    for a in az:
        px,py=m2p(x+np.sin(a)*d,y-np.cos(a)*d); ok=(px>1)&(px<N-2)&(py>1)&(py<N-2)
        h=map_coordinates(H,[py[ok],px[ok]],order=1); out.append(np.degrees(np.arctan2(h-lev-eye,d[ok])).max())
    return np.array(out)
import sys
im=[]
for name,(x,y) in dict(barat=(X.min()+15,Y[X.argmin()]),barat_daya=(X[(Y-X).argmax()]+10,Y[(Y-X).argmax()]-10),timur=(X.max()-15,Y[X.argmax()]),utara=(X[Y.argmin()],Y.min()+15)).items():
    p=prof(x,y); print(name,round(x),round(y),'min',p.min().round(1),'max',p.max().round(1))
    c=np.zeros((220,1440,3),np.uint8)
    for i,v in enumerate(p): c[int(200-v*5):200,i]=(70,90,60)
    for a in range(0,360,45): cv2.putText(c,f'{a}',(a*4+3,215),0,.45,(255,255,255),1); cv2.line(c,(a*4,0),(a*4,200),(60,60,60),1)
    cv2.putText(c,name,(5,18),0,.5,(0,255,255),1); im.append(c)
cv2.imwrite('data/horizon.png',np.vstack(im))
z=cv2.resize(((H[540:740,480:720]-2300)/400*255).clip(0,255).astype(np.uint8),None,fx=5,fy=5); cv2.imwrite('data/lakezoom.png',np.dstack([z,z,z//2+cv2.resize(m[540:740,480:720]*127,None,fx=5,fy=5)]))
