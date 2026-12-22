"""Langit asli di atas Ranu Kumbolo: katalog HYG v4.1 + peta Bima Sakti NASA SVS 4851, diproyeksikan ke koordinat horizon."""
import csv, json, math, numpy as np
LAT=math.radians(-8.04633)
stars=[]
for r in csv.DictReader(open('data/hyg-full.csv')):
    if not r.get('mag') or not r.get('dec'): continue
    m=float(r['mag'])
    if m>7.2 or r['proper']=='Sol': continue
    ci=float(r['ci'] or .6); stars.append((float(r['ra'])*15,float(r['dec']),m,ci,r['proper'],r['con']))
stars.sort(key=lambda s:s[2]); print(len(stars),'bintang <=7.2;',sum(s[2]<=6.3 for s in stars),'<=6.3;',sum(s[2]<=3 for s in stars),'<=3')
buf=np.array([[s[0],s[1],s[2],s[3]] for s in stars],np.float32); buf.tofile('public/sky/stars.bin')
def altaz(ra,dec,lst):
    H=math.radians(lst*15-ra); d=math.radians(dec)
    a=math.asin(math.sin(LAT)*math.sin(d)+math.cos(LAT)*math.cos(d)*math.cos(H))
    A=math.atan2(-math.sin(H)*math.cos(d),math.sin(d)*math.cos(LAT)-math.cos(d)*math.sin(LAT)*math.cos(H)); return math.degrees(a),math.degrees(A)%360
for lst in (14,15,16,17,17.76,18.5): print(lst,'pusat galaksi alt/az',[round(v) for v in altaz(266.4,-29,lst)],'Antares',[round(v) for v in altaz(247.35,-26.4,lst)],'Crux',[round(v) for v in altaz(187,-60,lst)])
import OpenEXR, cv2
f=OpenEXR.File('data/milkyway_4k.exr'); ch=f.channels(); print(ch.keys())
a=ch['RGB'].pixels if 'RGB' in ch else np.dstack([ch[c].pixels for c in 'RGB']); a=a.astype(np.float32); print(a.shape,a.max(),np.percentile(a,[50,90,99,99.9]))
s=np.percentile(a,99.7); b=np.clip(a/s,0,1)**(1/2.2); cv2.imwrite('public/sky/milkyway.jpg',(b[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])
