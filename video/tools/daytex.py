"""Textures for the day part: page atlas, board, game photos, wood, sticky notes."""
import cv2, numpy as np, sys, glob
from PIL import Image
S='data/src'; O='public/day/'  # from tools/sources.sh
def notes():
    im=cv2.imread(S+'/jpg/IMG_4504.jpg'); K=2.0; N=640
    # TL,TR,BR,BL in the 2016 px preview, visible share of the note's height
    Q={'keren':([(147,111),(435,112),(415,390),(113,392)],1.0),'semeru':([(1437,178),(1747,181),(1760,470),(1437,468)],1.0),
       'mantap':([(1127,706),(1443,673),(1462,915),(1156,945)],.74),'bintang':([(1452,887),(1781,937),(1758,1132),(1424,1092)],.64),
       'aku':([(160,1002),(468,934),(488,1130),(186,1132)],.64),'insightful':([(475,323),(782,324),(785,428),(474,456)],.40),
       'interaktif':([(459,461),(771,487),(771,530),(456,531)],.20),'bagus':([(793,249),(1089,259),(1074,374),(786,383)],.42),
       'banget':([(780,470),(1078,450),(1078,612),(780,624)],.52),'semangat':([(1109,330),(1414,297),(1424,372),(1115,424)],.30),
       'rinci':([(151,641),(410,623),(442,661),(152,732)],.28),'sangatt':([(429,533),(739,530),(740,585),(432,610)],.25),
       'sip':([(180,522),(428,535),(428,592),(177,601)],.27),'web':([(1102,620),(1412,584),(1419,675),(1106,706)],.29),'alasan':([(1127,543),(1439,521),(1413,584),(1129,615)],.21),
       'info':([(636,629),(946,679),(911,846),(600,789)],.42)}
    out={}
    blank=None
    for k,(q,v) in Q.items():
        h=int(N*v); M=cv2.getPerspectiveTransform(np.float32(q)*K,np.float32([(0,0),(N,0),(N,h),(0,h)])); w=cv2.warpPerspective(im,M,(N,h),flags=cv2.INTER_AREA if False else cv2.INTER_CUBIC); out[k]=(w,h)
    src=out['keren'][0][int(N*.45):int(N*.93),20:N-20]; src=cv2.resize(src,(N,N)); low=cv2.GaussianBlur(src,(0,0),60); fine=src.astype(np.float32)-low
    base=np.float32([150,228,240])  # BGR of the note in soft daylight
    for k,(w,h) in out.items():
        w=w.astype(np.float32); lo=cv2.GaussianBlur(w,(0,0),70); med=np.median(w.reshape(-1,3),0); g=w/np.maximum(lo,1)*med
        g=np.clip(g*(base/med),0,255); full=np.zeros((N,N,3),np.float32)+base+fine
        if h<N:
            f=np.ones((h,1,1),np.float32); m=min(22,h//6); f[-m:,0,0]=np.linspace(1,0,m); full[:h]=g*f+full[:h]*(1-f)
        else: full=g
        # inset by 8 px to drop neighbours at the rim
        c=full[9:N-9,9:N-9] if h==N else full[7:N,9:N-9]; c=cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA); out[k]=np.clip(c,0,255).astype(np.uint8)
    b=np.clip(np.zeros((N,N,3),np.float32)+base+fine,0,255).astype(np.uint8); out['blank']=cv2.resize(b,(512,512))
    ks=['keren','semeru','bintang','bagus','insightful','banget','aku','mantap','interaktif','semangat','rinci','sangatt','sip','web','alasan','info','blank','blank','blank','blank']
    at=np.zeros((2560,2048,3),np.uint8)
    for i,k in enumerate(ks): at[(i//4)*512:(i//4+1)*512,(i%4)*512:(i%4+1)*512]=out[k]
    cv2.imwrite(O+'notes.jpg',at,[1,93])
def pages():
    W,H=620,876; at=Image.new('RGB',(W*10,H*5),'white')
    for i,f in enumerate(sorted(glob.glob(S+'/pdf/h/p-*.png'))): at.paste(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS),((i%10)*W,(i//10)*H))
    at.save(O+'pages.jpg',quality=92)
    for p in (1,29,33,39,40,28): Image.open(S+f'/pdf/h/big-{p:02d}.jpg').convert('RGB').resize((1447,2048),Image.LANCZOS).save(O+f'page-{p:02d}.jpg',quality=92)
def board():
    b=cv2.imread('data/gen/board.png').astype(np.float32); h,w=b.shape[:2]; y0=int(h*.335); hd=b.copy()
    fine=b-cv2.GaussianBlur(b,(0,0),12); lo=cv2.GaussianBlur(b,(0,0),80); ref=np.median(b[int(h*.32):int(h*.4)].reshape(-1,3),0)
    low=np.zeros_like(b)+ref; low+=fine*1.0
    f=np.zeros((h,1,1),np.float32); f[:,0,0]=np.clip((np.arange(h)-h*.31)/(h*.06),0,1); o=b*(1-f)+low*f
    cv2.imwrite(O+'board.jpg',cv2.resize(np.clip(o,0,255).astype(np.uint8),(2400,int(2400*h/w)),interpolation=cv2.INTER_AREA),[1,92])
def wood():
    w=cv2.imread('data/gen/wood.png').astype(np.float32); lo=cv2.GaussianBlur(w,(0,0),90); w=w/lo*np.mean(lo,(0,1)); n=w.shape[0]; m=n//8
    # make it tile
    a=np.linspace(0,1,m)[:,None,None]; w[:m]=w[:m]*a+w[n-m:]*(1-a); w=w[:n-m]; n2=w.shape[1]; a=np.linspace(0,1,m)[None,:,None]; w[:,:m]=w[:,:m]*a+w[:,n2-m:]*(1-a); w=w[:,:n2-m]
    cv2.imwrite(O+'wood.jpg',cv2.resize(np.clip(w,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[1,92])
def photos():
    W=1200
    for i in range(1,7):
        try: im=Image.open(f'data/gen/p{i}.png').convert('RGB')
        except Exception as e: print(i,e); continue
        im=im.resize((1110,740),Image.LANCZOS); c=Image.new('RGB',(1200,830),(246,246,243)); c.paste(im,(45,45)); c.save(O+f'sky{i}.jpg',quality=92)
for f in sys.argv[1:]: globals()[f]()
