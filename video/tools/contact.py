"""Timestamped contact sheet of a video: python tools/contact.py VIDEO fromSec toSec stepSec cols cellWidth OUT.jpg"""
import sys,subprocess,numpy as np,cv2
src,a,b,step,cols,cw,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]; cols=int(cols);cw=int(cw);ch=cw*9//16
r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',src,'-vf',f'fps={1/step},scale={cw}:{ch}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
f=np.frombuffer(r,np.uint8).reshape(-1,ch,cw,3).copy()
for i,x in enumerate(f): cv2.putText(x,f'{a+i*step:.1f}',(6,26),0,.8,(0,0,0),4); cv2.putText(x,f'{a+i*step:.1f}',(6,26),0,.8,(0,255,255),2)
while len(f)%cols: f=np.concatenate([f,np.zeros_like(f[:1])])
cv2.imwrite(out,np.vstack([np.hstack(f[i:i+cols]) for i in range(0,len(f),cols)]))
