"""Pictures side by side: python tools/mosaic.py OUT.jpg cols cellWidth a.jpg b.jpg ..."""
import sys; from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims)
r=-(-len(ims)//cols); m=Image.new('RGB',(cols*w+(cols-1)*6,r*h+(r-1)*6),(90,0,90))
for k,i in enumerate(ims): m.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
m.save(out,quality=90)
