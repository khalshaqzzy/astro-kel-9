"""The dawn print: last frame of the night part with a paper border, pre-compensated so the cut into the paper studio is tone-exact.
python tools/dawn.py LAST_NIGHT.jpg [FIRST_PAPER.jpg]   (second picture = first studio frame made with the uncorrected print)"""
import sys,numpy as np,cv2
a=cv2.imread(sys.argv[1]); W,H=2714,1594; out=a.copy()
if len(sys.argv)>2:
    b=cv2.imread(sys.argv[2]); s=lambda x:cv2.GaussianBlur(cv2.resize(x,(1280,720),interpolation=cv2.INTER_AREA),(0,0),1.5)[8:-8,8:-8]
    p,q=s(a),s(b)
    for c in range(3):
        x=p[...,c].ravel().astype(int); y=q[...,c].ravel().astype(float); n=np.bincount(x,minlength=256); m=np.bincount(x,y,minlength=256)/np.maximum(n,1); ok=np.where(n>60)[0]
        m=np.interp(np.arange(256),np.r_[0,ok,255],np.r_[0 if ok[0]>0 else m[ok[0]],m[ok],255]); m=np.maximum.accumulate(cv2.GaussianBlur(m.reshape(-1,1),(0,0),3).ravel())+np.arange(256)*1e-4
        inv=np.interp(np.arange(256),m,np.arange(256)); out[...,c]=cv2.LUT(a[...,c],inv.clip(0,255).round().astype(np.uint8)); print('BGR'[c],[round(inv[k]) for k in (30,80,130,180,230,250)])
f=np.full((H,W,3),(246,248,248),np.uint8); f[(H-1440)//2:(H-1440)//2+1440,(W-2560)//2:(W-2560)//2+2560]=out; cv2.imwrite('public/day/dawn.jpg',f,[cv2.IMWRITE_JPEG_QUALITY,95])
