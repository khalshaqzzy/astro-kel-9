"""Cut the camp pictures (tents, hikers) out of their key colour -> public/lake/camp-*.png (crop, despill, soft alpha)."""
import sys,numpy as np,cv2,json
D={}
for n in ['tentA','tentB','duduk','foto']:
    im=cv2.imread(f'data/gen/camp/{n}.png')
    if im is None: print('missing',n); continue
    f=im.astype(np.float32)/255; b,g,r=f[...,0],f[...,1],f[...,2]
    k=g-np.maximum(r,b); a=1-np.clip((k-.10)/.42,0,1)
    a=cv2.GaussianBlur(a,(0,0),.7); a=np.clip((a-.12)/.80,0,1)
    g2=np.minimum(g,np.maximum(r,b)*.98+.0); o=np.dstack([b,g2,r])
    # keep the largest piece
    nl,lb,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8)); keep=1+np.argmax(st[1:,4]); m=cv2.dilate((lb==keep).astype(np.uint8),np.ones((9,9))); a=a*m
    ys,xs=np.where(a>.05); y0,y1,x0,x1=ys.min()-6,ys.max()+2,xs.min()-6,xs.max()+7
    o,a=o[y0:y1,x0:x1],a[y0:y1,x0:x1]
    # bleed colour outward so the edge never shows the key
    w=(a>.9).astype(np.float32); c=o*w[...,None]; 
    for s in (2,6,18,50): cc=cv2.GaussianBlur(c,(0,0),s); ww=cv2.GaussianBlur(w,(0,0),s)[...,None]; o=np.where(((w[...,None]>0)|(ww<.02)),o,cc/np.maximum(ww,1e-4)); w=np.maximum(w,(ww[...,0]>=.02).astype(np.float32)); c=o*w[...,None]
    H=720; s=H/o.shape[0]; o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); a=cv2.resize(a,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'public/lake/camp-{n}.png',(np.dstack([o,a])*255).clip(0,255).astype(np.uint8)); D[n]=round(o.shape[1]/o.shape[0],4)
print(json.dumps(D))
