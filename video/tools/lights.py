import pickle, numpy as np, cv2, sys
N=6144
R,W=pickle.load(open('data/roads.pkl','rb'))
bm=cv2.imread('data/blackmarble.png').astype(np.float32)/255   # BGR
warm=np.clip((bm[...,2]*.6+bm[...,1]*.4)-bm[...,0]*.55-0.03,0,1)   # cahaya lampu, laut/tanah biru dibuang
warm/=np.percentile(warm,99.9); warm=np.clip(warm,0,1)
cv2.imwrite('data/bm_light.png',(warm*255).astype(np.uint8))
I=cv2.GaussianBlur(cv2.resize(warm,(N,N),interpolation=cv2.INTER_CUBIC),(0,0),N/420); I=np.clip(I,0,1)
def draw(cls,th,step=8):
    L=np.zeros((N,N),np.uint8); s=16
    pts=[np.round(np.array(p)*N*s).astype(np.int32) for c,p in R if c in cls and len(p)>1]
    cv2.polylines(L,pts,False,255,th,cv2.LINE_AA,4); return L.astype(np.float32)/255
major=draw({'motorway','trunk'},3); prim=draw({'primary','secondary'},2); ter=draw({'tertiary'},1); minor=draw({'minor','service'},1)
rng=np.random.default_rng(9)
# titik lampu acak di sepanjang jalan kecil
sp=(rng.random((N,N))<.16).astype(np.float32); sp=cv2.GaussianBlur(sp,(0,0),.7)*2.2
J=I**.85
L=major*(.10+1.5*J)+prim*(.045+1.15*J)+ter*(.02+.75*J)+minor*J*(.30+1.25*sp)
L=np.clip(L,0,1.6)
core=cv2.GaussianBlur(L,(0,0),1.1)*.55+L*.75
np.save('data/lights.npy',core.astype(np.float16))
cv2.imwrite('public/geo/lights.png',np.clip(core/1.5*255,0,255).astype(np.uint8))
g=cv2.resize(core,(1536,1536),interpolation=cv2.INTER_AREA)
glow=sum(w*cv2.GaussianBlur(g,(0,0),s) for w,s in((.9,4),(.8,12),(.7,34),(.6,80)))
glow/=np.percentile(glow,99.95)
cv2.imwrite('public/geo/glow.png',np.clip(glow*255,0,255).astype(np.uint8))
# relief: tinggi 16 bit di RG dan normal map
h=np.load('data/height.npy'); h=np.maximum(h,-20)
H=cv2.resize(h,(2048,2048),interpolation=cv2.INTER_AREA)
q=np.clip((H+20)/4000*65535,0,65535).astype(np.uint16)
rgb=np.zeros((2048,2048,3),np.uint8); rgb[...,2]=q>>8; rgb[...,1]=q&255; cv2.imwrite('public/geo/height.png',rgb)
km=143.4; px=km*1000/4096; h4=cv2.resize(h,(4096,4096),interpolation=cv2.INTER_CUBIC); h4=cv2.GaussianBlur(h4,(0,0),.8)
gx=cv2.Sobel(h4,cv2.CV_32F,1,0,ksize=3)/8/px; gy=cv2.Sobel(h4,cv2.CV_32F,0,1,ksize=3)/8/px
ex=1.0
n=np.dstack([-gx*ex,-gy*ex,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
cv2.imwrite('public/geo/normal.png',((n[...,::-1]*.5+.5)*255).astype(np.uint8))
sea=(cv2.resize(np.load('data/height.npy'),(2048,2048),interpolation=cv2.INTER_AREA)<=0.5).astype(np.uint8)*255
wat=np.zeros((4096,4096),np.uint8)
for c,p in W:
    if c in('lake','river','ocean','reservoir','pond',None): cv2.fillPoly(wat,[np.round(np.array(p)*4096*16).astype(np.int32)],255,cv2.LINE_AA,4)
cv2.imwrite('public/geo/water.png',wat)
# pratinjau
v=np.clip(core/1.3,0,1)[...,None]; col=np.array([70,150,245])/255*v**.8*1.1+np.array([190,225,255])/255*np.clip(v-.45,0,1)*1.3
base=(n[...,0]*-.5+n[...,1]*-.5+n[...,2]*.6); base=cv2.resize(np.clip(base,0,1),(N,N))[...,None]*np.array([46,36,20])/255
im=np.clip(base+col+cv2.resize(glow,(N,N))[...,None]*np.array([40,95,170])/255*.55,0,1)
cv2.imwrite('data/preview.jpg',cv2.resize((im*255).astype(np.uint8),(1400,1400),interpolation=cv2.INTER_AREA))
x0=int((112.92328-112.32)/1.3*N); print('ranu',x0/N)
cv2.imwrite('data/preview2.jpg',(im[int(.33*N):int(.33*N)+1000,int(.12*N):int(.12*N)+1400]*255).astype(np.uint8))
