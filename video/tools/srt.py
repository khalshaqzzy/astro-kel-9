"""Subtitles from the film's clock: python tools/srt.py OUT.srt"""
import json,re,sys
K=json.load(open('data/clock.json')); cues=[]
norm=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
for i,W in K['words'].items():
    T=K['text'][i].split(); 
    # the aligner writes numbers as digits, so words are matched by position with the text as the reading form
    w=[(x[1],x[2]) for x in W]
    if len(T)!=len(w):
        out=[];k=0
        for t in T:
            if k<len(w): out.append(w[k])
            k+=1
        r=len(w)/len(T); w=[w[min(len(w)-1,int(j*r))] for j in range(len(T))]
    CONJ={'karena','dan','untuk','yang','tempat','lalu','ketika','supaya','kalau','dari','lewat','dengan','apakah','bagaimana','waktu','sampai','pada','atau','booth'}
    def cut(lo,hi):
        x=' '.join(T[lo:hi])
        if len(x)<=76: cues.append([w[lo][0],max(w[hi-1][1],w[lo][0]+.9),x]); return
        best=min(range(lo+2,hi-1),key=lambda k:abs(len(' '.join(T[lo:k]))-len(' '.join(T[k:hi])))+(0 if T[k-1][-1] in ',:' else 60 if T[k-1].lower() in ('lebih','kepada','untuk','di') else 8 if T[k].lower() in CONJ else 60)); cut(lo,best); cut(best,hi)
    lo=0
    for j,t in enumerate(T):
        if t[-1] in '.?!': cut(lo,j+1); lo=j+1
S=K['seg']; cues+=[[S['hai'][0],S['hai'][1],'“Halo, selamat datang di booth 8, kelompok 9.”'],[K['HIT']['satu']-.1,K['HIT']['tiga']+.6,'“Satu, dua, tiga!”'],[S['sky'][0],S['sky'][1],'“Di ufuknya kena skyglow.”']]
cues.sort()
for a,b in zip(cues,cues[1:]): a[1]=min(max(a[1]+.25,a[0]+1.0),b[0]-.04)
PAIR={('Bima','Sakti'),('Ranu','Kumbolo'),('Langit','Semeru'),('Malam','Langit'),('Gunung','Semeru'),('kode','QR'),('Kelompok','9'),('juara','1'),('booth','8'),('50','halaman'),('5','persen')}
def wrap(x):
    if len(x)<=42: return x
    w=x.split(); best=min(range(1,len(w)),key=lambda k:abs(len(' '.join(w[:k]))-len(' '.join(w[k:])))+(0 if w[k-1][-1] in ',.:' else 6)+(20 if (w[k-1],w[k].strip('.,?')) in PAIR else 0)); return ' '.join(w[:best])+'\n'+' '.join(w[best:])
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t%3600//60,t%60,round(t%1*1000)%1000)
open(sys.argv[1],'w').write('\n'.join(f'{n}\n{f(a)} --> {f(b)}\n{wrap(x)}\n' for n,(a,b,x) in enumerate(cues,1)))
print(len(cues),'cues, longest line',max(len(l) for c in cues for l in wrap(c[2]).split('\n')),'min dur',round(min(b-a for a,b,_ in cues),2))
