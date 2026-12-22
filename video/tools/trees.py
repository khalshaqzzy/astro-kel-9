"""Atlas 8 pohon cemara gunung (dan 2 rumpun semak/rumput) digambar prosedural. R=terang daun, G=batang, A=alpha"""
import numpy as np, cv2, math
W,H,S=320,640,3
rng=np.random.default_rng(4)
def tree(seed):
    r=np.random.default_rng(seed); w,h=W*S,H*S
    al=np.zeros((h,w),np.float32); sh=np.zeros((h,w),np.float32)
    kind=seed%4; ht=h*(.95-.1*r.random()); base=h-6
    lean=r.normal(0,.03); bend=r.normal(0,.05)
    def tp(t): return w/2+(lean*t+bend*t*t)*h*.6+math.sin(t*5+seed)*w*.012, base-t*ht
    P=[tp(t) for t in np.linspace(0,1,40)]
    for i in range(39):
        th=max(1,int((1-i/39)**1.1*w*.032)); cv2.line(al,tuple(map(int,P[i])),tuple(map(int,P[i+1])),1.,th,cv2.LINE_AA); cv2.line(sh,tuple(map(int,P[i])),tuple(map(int,P[i+1])),.22,th,cv2.LINE_AA)
    start=[.16,.3,.22,.42][kind]; wid=[.30,.24,.36,.33][kind]
    nb=[54,42,60,40][kind]
    order=np.sort(r.random(nb))[::-1]
    for t0 in order:
        t=start+(1-start)*t0; x,y=tp(t); side=1 if r.random()<.5 else -1
        prof=(math.sin(min(1,(1-t0)*1.25+.12)*math.pi*.62))*(1 if kind!=3 else (.6+.7*t0*(1-t0)*3))
        L=w*wid*prof*(.55+.7*r.random()); up=(.15+.55*t0)*(.6+.7*r.random())
        n=max(4,int(L/16)); px,py=x,y; vx,vy=side*math.cos(up),-math.sin(up)
        depth=r.random()
        for k in range(n):
            vy+=.045+.02*r.random(); q=L/n; nx,ny=px+vx*q,py+vy*q
            cv2.line(al,(int(px),int(py)),(int(nx),int(ny)),1.,max(1,int(w*.006*(1-k/n)+1)),cv2.LINE_AA)
            m=int(6+10*r.random()*(.5+k/n))
            for _ in range(m):
                a=r.normal(-math.pi/2 if r.random()<.55 else math.pi/2*.9,.75); l=w*(.018+.034*r.random())*(1.15-.4*k/n)
                qx,qy=nx+r.normal(0,q*.55),ny+r.normal(0,q*.35); ex,ey=qx+math.cos(a)*l*.75,qy+math.sin(a)*l
                v=.45+.4*(a<0)+.18*r.random()-.25*depth+ (.12 if side<0 else 0)
                cv2.line(al,(int(qx),int(qy)),(int(ex),int(ey)),1.,S if r.random()<.6 else S+1,cv2.LINE_AA); cv2.line(sh,(int(qx),int(qy)),(int(ex),int(ey)),float(np.clip(v,.12,1)),S if r.random()<.6 else S+1,cv2.LINE_AA)
            px,py=nx,ny
    al=np.clip(al,0,1); a=cv2.resize(al,(W,H),interpolation=cv2.INTER_AREA); s=cv2.resize(sh*al,(W,H),interpolation=cv2.INTER_AREA)/np.maximum(a,1e-3)
    return a,np.clip(s,0,1)
def fill(s,a):
    m=(a>.02).astype(np.float32); b=cv2.GaussianBlur(s*m,(0,0),12)/np.maximum(cv2.GaussianBlur(m,(0,0),12),1e-3); return np.where(a>.02,s,b)
A=[];Sx=[]
for i in range(8): a,s=tree(i+11); A.append(a); Sx.append(fill(s,a))
a=np.hstack(A); s=np.hstack(Sx); im=np.dstack([s*255,s*255,s*255,a*255]).astype(np.uint8); cv2.imwrite('public/lake/trees.png',im); print(im.shape,a.mean())
v=(np.array([60,40,20])*(1-a[...,None])+s[...,None]*a[...,None]*np.array([90,150,110])).astype(np.uint8); cv2.imwrite('data/trees_prev.jpg',v)
# rumput pantai: 4 rumpun
G=[]
for k in range(4):
    r=np.random.default_rng(90+k); w,h=320*S,320*S; al=np.zeros((h,w),np.float32); sh=np.zeros((h,w),np.float32)
    for _ in range(150):
        x=w/2+r.normal(0,w*.15); L=h*(.3+.6*r.random()**1.5); a=r.normal(0,.32)+(x-w/2)/w*1.0; px,py=x,h-2; v=.3+.7*r.random()
        for q in range(14):
            t=q/14; aa=a*(1+1.7*t*t); nx,ny=px+math.sin(aa)*L/14,py-math.cos(aa)*L/14; th=max(1,int((1-t)*S*1.7)); cv2.line(al,(int(px),int(py)),(int(nx),int(ny)),1.,th,cv2.LINE_AA); cv2.line(sh,(int(px),int(py)),(int(nx),int(ny)),v*(.35+.65*t),th,cv2.LINE_AA); px,py=nx,ny
        if r.random()<.14:
            cv2.ellipse(al,(int(px),int(py)),(int(S*3),int(S*11)),math.degrees(aa),0,360,1.,-1,cv2.LINE_AA); cv2.ellipse(sh,(int(px),int(py)),(int(S*3),int(S*11)),math.degrees(aa),0,360,.95,-1,cv2.LINE_AA)
    a1=cv2.resize(np.clip(al,0,1),(320,320),interpolation=cv2.INTER_AREA); s1=cv2.resize(sh*np.clip(al,0,1),(320,320),interpolation=cv2.INTER_AREA)/np.maximum(a1,1e-3); G.append((a1,fill(np.clip(s1,0,1),a1)))
a=np.hstack([g[0] for g in G]); s=np.hstack([g[1] for g in G]); cv2.imwrite('public/lake/grass.png',np.dstack([s*255]*3+[a*255]).astype(np.uint8))
