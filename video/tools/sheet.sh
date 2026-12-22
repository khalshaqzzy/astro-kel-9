#!/bin/zsh
# tools/sheet.sh name fromSec toSec stepSec [cols] [scale]  -> out/sheet-name.jpg
L=$(python3 -c "
a,b,s=$2,$3,$4; n=int(round((b-a)/s)); print(','.join(str(round((a+i*s)*60)) for i in range(n+1)))")
D=out/s-$1-$$; node tools/shots.mjs main $D ${6:-0.4} $L 2>&1 | cut -c1-500 | tail -6
python3 - $D $1 ${5:-6} <<'P'
import sys,glob
from PIL import Image,ImageDraw
d,n,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); fs=sorted(glob.glob(d+'/*.jpg')); w=2400//c; ims=[]
for f in fs:
    im=Image.open(f); im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS); k=int(f[-9:-4]); ImageDraw.Draw(im).text((5,4),f'{k/60:.2f}s f{k}',fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0)); ims.append(im)
h=ims[0].height; r=(len(ims)+c-1)//c; s=Image.new('RGB',(w*c,h*r))
for i,im in enumerate(ims): s.paste(im,((i%c)*w,(i//c)*h))
s.save(f'out/sheet-{n}.jpg',quality=88); print(s.size)
P
