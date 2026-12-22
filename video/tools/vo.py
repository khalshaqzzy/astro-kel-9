"""Pilih take, rapikan hening, percepat sedikit, samakan keras -> public/audio/vo/sNN.wav + src/films/main/vo.json (waktu kata dalam detik)"""
import subprocess,sys,json,os,re,wave,numpy as np
TAKE={'s07':'a2','s19':'b1','s07b':'n2','s08':'n3','s08b':'n1','s08c':'m1','s11':'n2','s15':'n1','s15b':'n3','s15c':'n2'}; SP={'s08':1.12,'s08b':1.11,'s08c':1.12,'s07b':1.12}   # tempo, 1.075 unless given
CUT={'s10':(None,5.0),'s15b':(2.92,None)}   # seconds of the take that are used
os.makedirs('public/audio/vo',exist_ok=True); os.makedirs('data/tts/t',exist_ok=True)
ALL=[s['id'] for s in json.load(open('script/narration.json'))['segments']]; ids=sys.argv[1:] or ALL   # with ids: only those are redone, the rest of vo.json keeps its word times
for i in ids:
    f=f'data/tts/{TAKE.get(i,"a1")}/{i}.wav'; w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; sr=24000; c0,c1=CUT.get(i,(None,None)); x=x[int((c0 or 0)*sr):int(c1*sr) if c1 else None]
    e=np.sqrt(np.convolve(x*x,np.ones(480)/480,'same')); th=max(e.max()*.012,.0012); on=np.where(e>th)[0]; a,b=max(0,on[0]-int(.05*sr)),min(len(x),on[-1]+int(.16*sr))
    y=x[a:b]; e=e[a:b]; q=e<th; out=[];k=0   # jeda dalam kalimat dibatasi 0.42 s
    n=len(y); j=0
    while j<n:
        if q[j]:
            m=j
            while m<n and q[m]: m+=1
            L=m-j; mx=int(.42*sr)
            if L>mx: h=mx//2; seg=np.concatenate([y[j:j+h],y[m-h:m]])
            else: seg=y[j:m]
            out.append(seg); j=m
        else:
            m=j
            while m<n and not q[m]: m+=1
            out.append(y[j:m]); j=m
    z=np.concatenate(out); z[:120]*=np.linspace(0,1,120); z[-480:]*=np.linspace(1,0,480)
    p=f'data/tts/t/{i}.wav'; o=wave.open(p,'wb'); o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr); o.writeframes((np.clip(z,-1,1)*32767).astype(np.int16).tobytes()); o.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af',f'atempo={SP.get(i,1.075)},aresample=48000,highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.2,equalizer=f=3800:t=q:w=1.1:g=1.6,acompressor=threshold=-24dB:ratio=2.2:attack=12:release=140:makeup=2,loudnorm=I=-17:TP=-2:LRA=7,aresample=48000','-ar','48000','-ac','1',f'public/audio/vo/{i}.wav'],check=True)
subprocess.run(['python3','tools/align.py','data/vo-al.json']+[f'public/audio/vo/{i}.wav' for i in ids],check=True,stdout=subprocess.DEVNULL)
al=json.load(open('data/vo-al.json')); N={s['id']:s for s in json.load(open('script/narration.json'))['segments']}; out=json.load(open('src/films/main/vo.json')) if ids!=ALL else {}; tot=0
for i in ids:
    w=wave.open(f'public/audio/vo/{i}.wav'); d=w.getnframes()/w.getframerate(); tot+=d; out[i]={'dur':round(d,3),'text':N[i]['text'],'words':[[a,round(b,2),round(c,2)] for a,b,c in al[i]]}
json.dump(out,open('src/films/main/vo.json','w'),ensure_ascii=False); print('total',round(tot,1),{i:out[i]['dur'] for i in ids})
