"""The film's sound: python tools/mix.py -> out/mix.wav (48 kHz stereo) + out/mix-*.wav stems. Times come from data/clock.json (node tools/clock.mjs)."""
import json,subprocess,sys,os,numpy as np
SR=48000; K=json.load(open('data/clock.json')); C,D,H,IN,N,END=K['CUT'],K['DAY'],K['HIT'],K['IN'],K['NOTES_T'],K['END']; E=K['seg']; L=int((END+.02)*SR)
DOC='../documentations/IMG_%s.MOV'; SFX=json.load(open('public/sfx/sfx.json')); rng=np.random.default_rng(9)
db=lambda x:10**(x/20); USED=set()
def load(f,a=0,d=None,ch=2,af=None):
    if f.startswith('../documentations/'):   # every piece of the booth recordings that the film uses is kept in data/rekaman, so the mix also builds without the raw files
        k='data/rekaman/%s_%.3f_%.3f.flac'%(os.path.basename(f)[4:8],a,d); USED.add(k)
        if not os.path.exists(k): os.makedirs('data/rekaman',exist_ok=True); subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',f,'-vn','-ac','1','-ar',str(SR),'-sample_fmt','s16',k],check=True)
        f,a,d=k,0,None
    c=['ffmpeg','-v','error']+(['-ss',str(a)] if a else [])+(['-t',str(d)] if d else [])+['-i',f]+(['-af',af] if af else [])+['-vn','-ac',str(ch),'-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).astype(np.float64).copy()
def fade(x,i=.01,o=.01):
    n=len(x); a=min(int(i*SR),n); b=min(int(o*SR),n); x=x.copy()
    if a: x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]**2
    if b: x[n-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]**2
    return x
def put(bus,x,t,g=1.,pan=0.):
    i=int(round(t*SR)); x=x*g
    if x.shape[1]==1: x=np.repeat(x,2,1)
    if pan: x=x*np.array([min(1,1-pan),min(1,1+pan)])
    a=max(0,i); b=min(L,i+len(x)); 
    if b>a: bus[a:b]+=x[a-i:b-i]
def curve(P):
    """gain curve in dB through (time, dB) points, smooth"""
    t=np.arange(0,L,480)/SR; T,V=zip(*P); y=np.interp(t,T,V); w=np.hanning(31); w/=w.sum(); y=np.convolve(np.pad(y,15,'edge'),w,'valid'); return db(np.interp(np.arange(L),np.arange(len(y))*480,y))[:,None]
def loud(x):
    e=np.sqrt(np.convolve((x**2).mean(1),np.ones(4800)/4800,'same')); return 20*np.log10(np.sqrt((e[e>e.max()*.1]**2).mean())+1e-9)
vo=np.zeros((L,2)); mus=np.zeros((L,2)); room=np.zeros((L,2)); fx=np.zeros((L,2)); bite=np.zeros((L,2))
# ---- narration
for i in [k for k in E if k[0]=='s' and k[1].isdigit()]: put(vo,load(f'public/audio/vo/{i}.wav',ch=1),K['seg'][i][0],db(1.0))
# ---- voices of the day: hello, the count, "di ufuknya kena skyglow"
CLEAN='highpass=f=110,afftdn=nr=9:nf=-38,equalizer=f=3200:t=q:w=1.1:g=2.5,acompressor=threshold=-26dB:ratio=2.4:attack=8:release=160:makeup=3'
def say(src,a,d,t,target=-19,i=.12,o=.25,eq=''):
    x=load(DOC%src,a,d,1,CLEAN+eq); x=fade(x*db(target-loud(x)),i,o); put(bite,x,t)
say(4493,1.85,3.45,C['hai']+1.85,-16.8,.32,.35,',equalizer=f=300:t=q:w=1.1:g=-3,equalizer=f=5200:t=q:w=1.2:g=2')
say(4497,47.7+2.9,4.15,C['tiga']+2.9,-18.5,.25,.4)
say(4497,77.85,2.15,C['tunjuk']+3.75,-15.8,.12,.25,',highpass=f=130,equalizer=f=300:t=q:w=1.1:g=-2')
say(4493,26.22,4.62,E['kisah'][0]-.03,-17.0,.08,.35,',equalizer=f=300:t=q:w=1.1:g=-2.5,equalizer=f=5200:t=q:w=1.2:g=2')
say(4497,97.36,.62,E['tepuk'][0],-17.5,.05,.12,',equalizer=f=300:t=q:w=1.1:g=-2')
say(4497,101.0,1.95,C['tepuk'],-17.5,.10,.30,',equalizer=f=300:t=q:w=1.1:g=-2')
x=load(DOC%4497,102.55,3.35,1,'highpass=f=170,lowpass=f=7000,equalizer=f=3200:t=q:w=0.8:g=-4,afftdn=nr=6:nf=-38,acompressor=threshold=-30dB:ratio=5:attack=1:release=60'); put(room,fade(x*db(-23-loud(x)),.6,1.3),C['tepuk']+1.55) # the applause itself, on into the prints
# ---- the room, low, only while its pictures are on screen
CLIP={'datang':(4495,15.6),'hai':(4493,0),'salam':(4494,10.7),'kisah':(4493,21.6),'demo':(4495,3.0),'bortle':(4494,97.2),'objek':(4496,43.6),'runding':(4497,37.7),'pindai':(4494,21.8),'meja':(4497,56.6),'tiga':(4497,47.7),'pikir':(4497,59.9),'tunjuk':(4497,74.1)}
SEQ=['datang','hai','salam','kisah','demo','bortle','objek','pindai','meja','game','runding','tiga','pikir','cetak','tunjuk','tepuk','enam','notes']
for n,m in zip(SEQ,SEQ[1:]):
    if n not in CLIP: continue
    s,a=CLIP[n]; a+=0 if n=='demo' else IN.get(n,0); d=C[m]-C[n]; pre=min(.32,a); x=load(DOC%s,a-pre,d+pre+.6,1,'highpass=f=140,lowpass=f=5200,afftdn=nr=6:nf=-36'); put(room,fade(x*db(-31.5-loud(x)),.25+pre,.6),C[n]-pre)
# one unbroken bed of the hall from the first picture to the notes, so no cut between recordings opens a hole
x=load(DOC%4495,2.6,5.4,1,'highpass=f=150,lowpass=f=2400,afftdn=nr=4:nf=-38,acompressor=threshold=-40dB:ratio=6:attack=5:release=200'); x=x*db(-37-loud(x)); bed=np.zeros((L,2)); q=C['foto']-.3
while q<C['notes']+1: put(bed,fade(x,1.3,1.3),q); q+=4.1
room+=bed*curve([(0,-80),(C['foto']-.3,-80),(C['foto']+.9,0),(C['enam'],0),(C['notes']+1.5,-9),(C['notes']+4.5,-80),(END,-80)])
# cheers from the booth at the win
x=load('data/bite/sorak.wav',6.62,2.35,1,'highpass=f=190,lowpass=f=8500,equalizer=f=3000:t=q:w=0.9:g=-3,afftdn=nr=6:nf=-36'); x=x*db(-25.5-loud(x)); put(room,fade(x,.30,.9),C['juara']-.55); put(room,fade(x[::1],.7,1.2),C['juara']+.75,db(-4),.15)
# night air over the lake: soft, moving noise
def air(d,seed):
    r=np.random.default_rng(seed); n=int(d*SR); w=r.standard_normal((n,2)); f=np.fft.rfft(w,axis=0); q=np.fft.rfftfreq(n,1/SR); g=1/np.maximum(q,60)**.9*(q>70)/(1+(q/900)**3); y=np.fft.irfft(f*g[:,None],n,axis=0); y/=y.std(); t=np.arange(n)/SR; m=.62+.25*np.sin(t*.43+seed)+.13*np.sin(t*1.07+2*seed); return y*m[:,None]
def night(a,b,g=-41,i=1.2,o=1.2): put(room,fade(air(b-a,int(a)+1),i,o)*db(g),a)
W=lambda i,q,n=0:[w for w in K['words'][i] if w[0].lower().startswith(q)][n][1]
night(.2,11.2,-45,.6,.5); night(11.0,E['s04'][0]+3.8); night(E['s06'][0]-.6,E['s08'][0]-.4,-43); CORE=W('s08','cukup')-.04; night(CORE,D['paper']+.7,-40,.3,1.4); night(C['langit']+.1,END,-41,.8,2.4)
x=air(4.6,77); y=np.arange(len(x))/SR; x*=np.where(y<3.0,(y/3.0)**2.2,np.clip(1-(y-3.0)/1.6,0,1)**1.5)[:,None]; put(room,x,D['paper']-1.9,db(-25))   # the morning breeze that lifts the print off the table carries the night into the day
# ---- effects: dry, quiet, paper first
def hit(id,t,peak=-24,pan=0.,rate=1.,o=None,lp=None):
    q=SFX[id]; af=[];
    if rate!=1: af.append(f'asetrate={int(48000*rate)},aresample=48000')
    if lp: af.append(f'lowpass=f={lp}')
    x=load('public/'+q['src'],0,o,2,('aresample=48000,'+','.join(af)) if af else None); p=np.abs(x).max(); lead=q['leadMs']/1000/rate; put(fx,fade(x/p*db(peak),.002,.03),t-lead,1,pan)
PAPER=['kenney-rpg-bookflip3','kenney-rpg-cloth4','kenney-rpg-bookflip2','kenney-rpg-cloth3','mixkit-2384','kenney-rpg-bookopen']
def paper(t,peak,pan=0.): hit(PAPER[int(rng.integers(0,len(PAPER)))],t,peak+rng.uniform(-3,1.5),pan+rng.uniform(-.25,.25),rng.uniform(.88,1.14),None,7000)
T0=D['paper']
hit('mixkit-1530',T0+1.15,-24,.1,.9)
for k in np.linspace(0,1,15): paper(T0+1.05+1.75*k**.9,-27-3*k,-.3+.6*k)
for i in range(4): hit('kenney-rpg-cloth4',D['pick']+.3+i*.17+.28,-27,.1+.1*i,1.05+.05*(i%2))
hit('mixkit-1530',D['rest']+.05,-25,-.3,1.); hit('mixkit-1530',D['rest']+.62,-27,-.35,1.12); hit('kenney-rpg-cloth3',D['rest']+1.45,-26,-.4,.9)
hit('kenney-rpg-cloth3',D['poster']+.42,-20,.1,.82)
hit('kenney-interface-switch_001',D['open']-.42,-32,0,.9,None,6000)
W12=lambda q:[w for w in K['words']['s12'] if w[0].lower().startswith(q)][0][1]
for k in range(1,12): hit('kenney-interface-tick_001',float(np.interp(2012+3*k,[2012,2016.5,2032,2045],[W12('untuk')+.05,W12('dari')+.1,W12('sampai')-.1,W12('2045')+.3])),-36+k*.35,-.35+.065*k)
for i in range(6): paper(D['deal']-.12+i*.19+.36,-23,-.25+.1*i)
hit('kenney-rpg-cloth3',D['vote']+.42,-23,.1,.8)
for i in range(3): hit('kenney-rpg-cloth4',D['vote']+2.35+i*.42,-26,.1,1.+.06*i)
hit('mixkit-1433',C['foto']+.02,-21)
hit('kenney-interface-switch_001',C['pindai']+1.45,-29,.3)
# the score improves: two points land, then the needle; the lamps go out
hit('mixkit-1530',W('s07b','pemandu')+.92,-30,.15,1.25,None,3800); hit('mixkit-1530',W('s07b','fasilitas')+.90,-31,.02,1.12,None,3800); hit('mixkit-1530',W('s07b','naik')+1.18,-28,0,.86,None,3400)
hit('kenney-interface-switch_001',CORE+.14,-33,-.3,.95,None,5000); hit('kenney-interface-switch_001',CORE+.30,-31,-.4,.82,None,5000)
hit('kenney-rpg-cloth3',C['enam']+.12,-25,.1,.9); hit('kenney-rpg-cloth4',C['enam']+1.95,-29,.3,.9)
hit('kenney-rpg-cloth3',C['cetak']+.30,-23,.2,.95)
nn=64
for i in range(0,nn,2):
    a=N['a']+.05+(N['full']-N['a'])*(i/nn)**.62*.96
    paper(a-.12,-29,(((i%6)-2.5)/2.5)*.45)
for u in (2.9,3.6,4.35,5.05,5.75,6.45): hit('mixkit-1133',C['juara']+u,-27,0,1.)
for i in range(9): hit('kenney-rpg-cloth1',C['naik']+.75+i*.21,-33+i*.5,rng.uniform(-.5,.5),rng.uniform(.9,1.3))
hit('kenney-rpg-cloth1',C['langit']-.10,-24,0,.72)
# ---- music: night take, then the day take whose lift lands on "juara 1"
XD=12.434; DAY0=C['juara']-120.02-XD   # both tracks were lengthened by whole bars (tools/extend.py)
nx=load('data/music/malam-x.wav',.62); ng=db(-loud(nx)-18.5); put(mus,nx,0,ng)
dx=load('data/music/siang-x.wav'); dg=db(-loud(dx)-19)
BT=.61764; last=.138-.62+BT*4*np.floor((DAY0-1.6-.138+.62)/BT/4)   # the last downbeat of the night: struck once more, then left to ring in a big soft room
ir=np.random.default_rng(4).standard_normal((int(5*SR),2)); n=np.arange(len(ir))/SR; ir*=(np.exp(-n*.85)*np.minimum(1,n/.03))[:,None]; f=np.fft.rfft(ir,axis=0); fq=np.fft.rfftfreq(len(ir),1/SR); ir=np.fft.irfft(f/(1+(fq/2600)**2)[:,None],len(ir),axis=0); ir/=np.sqrt((ir**2).sum(0))
src=mus[int((last-1.2)*SR):int((last+.75)*SR)]; src=fade(src,.9,.35); M=len(src)+len(ir); wet=np.fft.irfft(np.fft.rfft(src,M,axis=0)*np.fft.rfft(ir,M,axis=0),M,axis=0)
mus*=curve([(0,0),(last+.45,0),(last+1.6,-9),(last+2.7,-24),(DAY0+1.4,-60),(END,-60)]); wet=wet[:int((DAY0+1.7-last+1.2)*SR)]; put(mus,fade(wet,.6,2.2),last-1.2,db(8))
dm=np.zeros((L,2)); put(dm,dx,DAY0,dg); dm*=curve([(0,-60),(DAY0-.3,-60),(DAY0-.05,-8),(D['paper']+1.2,0),(C['juara']-2.2,0),(C['juara'],1.8),(C['juara']+1.0,-1.6),(C['juara']+6.5,-1.6),(C['naik']-.4,0),(C['naik']+1.4,-2.5),(C['langit']-.2,-8),(C['langit']+1.5,-20),(C['langit']+2.6,-60),(END,-60)]); mus+=dm
# the night theme comes back with the lake; its quiet close falls on the title
RE=END-106.55; rx=load('data/music/malam.mp3',C['naik']+.6-RE); rm=np.zeros((L,2)); put(rm,rx,C['naik']+.6,ng); rm*=curve([(0,-60),(C['naik']+.6,-30),(C['naik']+1.5,-9),(C['langit']-.3,0),(E['s20'][1],0),(E['s20'][1]+1.5,4),(END-1.2,4),(END,-4)]); mus+=rm
mus*=curve([(0,5),(9,5),(E['s02'][1]-1,6),(E['s02'][1]+.9,2),(E['s03'][0]-.3,2),(E['s03'][0]+.6,0),(CORE-.6,0),(CORE+.6,2),(E['s08c'][0]-.4,2),(E['s08c'][0]+2.5,5),(DAY0-.3,5),(DAY0+.2,2.5),(E['s09'][0]+.4,1.5),(E['s09'][1]-.9,0),(C['pikir'],0),(C['cetak'],4),(C['tunjuk']+2,7),(C['notes'],5),(C['notes']+5,3),(C['juara']-1,0),(END,0)])
# ---- the bed steps back for every voice (8 dB), with look-ahead and a slow return
key=np.abs(vo).max(1)+1.2*np.abs(bite).max(1); b=480; e=key[:L//b*b].reshape(-1,b).max(1); on=(e>db(-34)).astype(float)
pre=int(.22*100); hold=int(.80*100); w=np.array([on[max(0,i-hold):i+pre+1].max() for i in range(len(on))]); s=np.zeros_like(w); y=0.
for i,v in enumerate(w): y+=(v-y)*(1-np.exp(-1/(14. if v>y else 62.))); s[i]=y
duck=lambda d: db(-d*np.interp(np.arange(L),(np.arange(len(s))+.5)*b,s))[:,None]
def ff(x,af): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',af,'-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
k=np.interp(np.arange(L),(np.arange(len(s))+.5)*b,s)[:,None]; q=ff(mus,'equalizer=f=2300:t=o:w=1.7:g=-4.5')[:L]; mus=mus*(1-k)+q*k   # a pocket for the voice in the music's middle, only while someone speaks
mus*=duck(8.5); room*=duck(4.0)
vk=np.convolve((np.abs(bite).max(1)[:L//b*b].reshape(-1,b).max(1)>db(-34)).astype(float),np.hanning(60)/np.hanning(60).sum(),'same'); mus*=db(-3.5*np.interp(np.arange(L),(np.arange(len(vk))+.5)*b,np.clip(vk*1.3,0,1)))[:,None]
mix=vo+bite+mus+room+fx
mix[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None]
def save(n,x): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','pcm_s24le',n],input=np.clip(x,-4,4).astype(np.float32).tobytes(),check=True)
os.makedirs('out',exist_ok=True); save('out/mix-raw.wav',mix)
for n,x in dict(vo=vo+bite,mus=mus,room=room,fx=fx).items(): save(f'out/mix-{n}.wav',x)
subprocess.run(['ffmpeg','-v','error','-y','-i','out/mix-raw.wav','-af','acompressor=threshold=-16dB:ratio=1.6:attack=25:release=250,loudnorm=I=-15:TP=-1.5:LRA=11:linear=true,alimiter=limit=0.84:level=false,aresample=48000','-c:a','pcm_s24le','out/mix.wav'],check=True)
for n in ('mix','mix-vo','mix-mus','mix-room','mix-fx'):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f'out/{n}.wav','-af','ebur128=framelog=quiet:peak=true','-f','null','-'],capture_output=True,text=True).stderr; print(n,[q.strip() for q in r.splitlines() if ' I:' in q or 'Peak:' in q or 'LRA:' in q])
for f in os.listdir('data/rekaman'):
    if 'data/rekaman/'+f not in USED: os.remove('data/rekaman/'+f)
