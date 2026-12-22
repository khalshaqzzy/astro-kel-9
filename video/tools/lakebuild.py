"""Mesh polar danau (berpusat di pantai barat, sumbu pandang timur) + sebaran pohon. Koordinat: x timur, y atas, z selatan (meter)."""
import numpy as np, cv2, math
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
rng=np.random.default_rng(9)
H=np.load('data/lake_dem2.npy').astype(np.float32); mask=np.load('data/lake_flat.npy')>0; N=1200; HALF=6000.
H=cv2.medianBlur(H,5); H=np.where(np.abs(H-cv2.medianBlur(H,5))>12,cv2.medianBlur(H,5),H); H=gaussian_filter(H,1.3)
lev=np.median(H[mask]); print('muka air',lev)
F=4; big=cv2.resize(H,(N*2,N*2),interpolation=cv2.INTER_CUBIC)
def noise(shape,scale,seed,oct=5):
    r=np.random.default_rng(seed); out=np.zeros(shape,np.float32); a=1.
    for o in range(oct):
        n=max(2,int(shape[0]/scale*2**o)); g=r.standard_normal((n+3,n+3)).astype(np.float32); out+=a*cv2.resize(g,(shape[1],shape[0]),interpolation=cv2.INTER_CUBIC); a*=.52
    return out/out.std()
M=N*2; m2=cv2.resize(mask.astype(np.uint8),(M,M),interpolation=cv2.INTER_LINEAR)
m2=(gaussian_filter(m2.astype(np.float32),2.5)>.5)
dout=distance_transform_edt(~m2)*HALF*2/M; din=distance_transform_edt(m2)*HALF*2/M
h=big-lev
n1=noise((M,M),60,1); n2=noise((M,M),12,2,4)
gy,gx=np.gradient(gaussian_filter(h,4),2*HALF/M); slope=np.hypot(gx,gy)
h=h+(n1*3.0+n2*1.1)*np.clip(slope*2.2,.12,1)*np.clip(dout/120,0,1)
# pantai landai: naik pelan dari garis air
ramp=dout*.055+ (dout/60)**2*.9
h=np.where(dout<200, np.minimum(np.maximum(h,ramp*.5),ramp+np.maximum(h,0)*np.clip(dout/160,0,1)**1.5+.15), h)
h=np.where(m2,-np.minimum(din*.12,6)-.05,np.maximum(h,.05+dout*.004) if False else np.where(dout<260,np.maximum(h,.03+dout*.03),h))
print('h',h.min(),h.max())
def samp(A,x,z,order=1):
    x=np.asarray(x,float); z=np.asarray(z,float); s=x.shape; o=map_coordinates(A,[(z.ravel()/HALF+1)*M/2-.5,(x.ravel()/HALF+1)*M/2-.5],order=order,mode='nearest'); return o.reshape(s)
CAM=(-352.,492.)
print('di kamera',samp(h,*CAM), 'jarak ke air',samp(dout,*CAM))
# titik kamera: geser sampai 6 m di luar air
for t in np.arange(0,120,1.):
    c=(CAM[0]-t,CAM[1]+t*.15)
    if samp(dout,*c)>5: CAM=c; break
print('kamera',CAM,samp(h,*CAM))
NR,NA=380,1440
r=np.concatenate([[0.4],np.geomspace(1.5,6400,NR-1)]); a=np.linspace(0,2*np.pi,NA+1)
R,A=np.meshgrid(r,a,indexing='ij'); X=CAM[0]+np.sin(A)*R; Z=CAM[1]-np.cos(A)*R
Y=samp(h,X,Z)
e=np.maximum(R*.006,3.); nx=-(samp(h,X+e,Z)-samp(h,X-e,Z))/(2*e); nz=-(samp(h,X,Z+e)-samp(h,X,Z-e))/(2*e); ln=np.sqrt(nx*nx+1+nz*nz)
buf=np.stack([X-CAM[0],Y,Z-CAM[1],nx/ln,1/ln,nz/ln],-1).astype(np.float32); buf.tofile('public/lake/terrain.bin'); print('terrain',buf.shape,buf.nbytes/1e6,'MB')
# pohon
def pts(n,rmin,rmax):
    u=rng.random(n); rr=np.sqrt(rmin**2+u*(rmax**2-rmin**2)); aa=rng.random(n)*2*np.pi; return CAM[0]+np.sin(aa)*rr,CAM[1]-np.cos(aa)*rr,rr
dens=noise((M,M),42,5,4); dens2=noise((M,M),9,6,3)
T=[]
for n,a0,a1 in((90000,35,900),(120000,900,2000),(90000,2000,3600)):
    x,z,rr=pts(n,a0,a1); hh=samp(h,x,z); s=samp(slope,x,z); d=samp(dens,x,z)*.75+samp(dens2,x,z)*.35; do=samp(dout,x,z)
    p=1/(1+np.exp(-(d*1.9+np.clip((hh-14)/22,-2.2,1.3)+s*1.1-1.1)))
    p*=np.where(do<16,0,1)*np.where(samp(m2.astype(np.float32),x,z)>0,0,1)*np.where((rr<150),.18,1)
    k=rng.random(n)<p*(.62 if a0<900 else .5 if a0<2000 else .4); T.append(np.stack([x[k]-CAM[0],hh[k],z[k]-CAM[1]],1)); print(a0,k.sum())
T=np.concatenate(T); n=len(T)
sc=np.exp(rng.normal(0,.28,n))*13.5; sc*=np.where(np.hypot(T[:,0],T[:,2])<150,.7,1)
out=np.column_stack([T,sc,rng.integers(0,8,n),rng.random(n)]).astype(np.float32); d=np.hypot(out[:,0],out[:,2]); out=out[np.argsort(-d)]; out.tofile('public/lake/trees.bin'); print('pohon',n)
# profil cakrawala
q=np.degrees(np.arctan2(Y-1.8,R)); q=np.where(R<15,-90,q).max(0); print('cakrawala',[(int(i/4),round(float(q[i]),1)) for i in range(0,1440,60)])
