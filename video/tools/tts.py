"""TTS per segmen. python tools/tts.py MODEL VOICE OUTDIR [ids...]"""
import sys,json,base64,subprocess,urllib.request,wave,os,concurrent.futures as cf,time
P=subprocess.run(['gcloud','config','get-value','project'],capture_output=True,text=True).stdout.strip()
T=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip()
model,voice,out=sys.argv[1:4]; ids=sys.argv[4:]
STYLE=("Bacakan sebagai narator film dokumenter pendek berbahasa Indonesia. Suara hangat, tenang, akrab, seperti bercerita kepada teman. "
"Pelafalan Indonesia baku yang luwes, tempo sedang, jeda alami di koma dan titik, tanpa nada iklan. Bacakan hanya teks ini: ")
segs=[s for s in json.load(open('script/narration.json'))['segments'] if not ids or s['id'] in ids]
os.makedirs(out,exist_ok=True)
def one(s,loc='us-central1'):
    h='aiplatform.googleapis.com' if loc=='global' else f'{loc}-aiplatform.googleapis.com'
    b={'contents':[{'role':'user','parts':[{'text':STYLE+s.get('tts',s['text'])}]}],'generationConfig':{'responseModalities':['AUDIO'],'temperature':0.9,'speechConfig':{'languageCode':'id-ID','voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}}
    for k in range(5):
        try:
            r=urllib.request.Request(f'https://{h}/v1beta1/projects/{P}/locations/{loc}/publishers/google/models/{model}:generateContent',data=json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
            d=json.load(urllib.request.urlopen(r,timeout=90)); p=[x for x in d['candidates'][0]['content']['parts'] if 'inlineData' in x][0]['inlineData']
            pcm=base64.b64decode(p['data']); f=f'{out}/{s["id"]}.wav'
            with wave.open(f,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
            return s['id'],round(len(pcm)/48000,2),p.get('mimeType')
        except urllib.error.HTTPError as e: err=e.read().decode()[:300]; time.sleep(4+4*k)
        except Exception as e: err=repr(e)[:200]; time.sleep(3)
    return s['id'],'ERR',err
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one,segs): print(*r)
