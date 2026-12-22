"""Waktu kata (Speech-to-Text v2, chirp_2). python tools/align.py out.json file1.wav ..."""
import sys,json,base64,subprocess,urllib.request,concurrent.futures as cf
P=subprocess.run(['gcloud','config','get-value','project'],capture_output=True,text=True).stdout.strip()
T=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip()
def one(f):
    b={'config':{'autoDecodingConfig':{},'languageCodes':['id-ID'],'model':'chirp_2','features':{'enableWordTimeOffsets':True}},'content':base64.b64encode(open(f,'rb').read()).decode()}
    r=urllib.request.Request(f'https://us-central1-speech.googleapis.com/v2/projects/{P}/locations/us-central1/recognizers/_:recognize',data=json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json','x-goog-user-project':P})
    try: d=json.load(urllib.request.urlopen(r,timeout=60))
    except urllib.error.HTTPError as e: return f,e.read().decode()[:400]
    w=[]
    for x in d.get('results',[]):
        for k in x.get('alternatives',[{}])[0].get('words',[]): w.append([k['word'],float(k.get('startOffset','0s')[:-1]),float(k.get('endOffset','0s')[:-1])])
    return f,w
o={}
with cf.ThreadPoolExecutor(6) as ex:
    for f,w in ex.map(one,sys.argv[2:]): o[f.split('/')[-1][:-4]]=w; print(f.split('/')[-1],w if isinstance(w,str) else ' '.join(f'{a}@{b:.2f}' for a,b,c in w))
json.dump(o,open(sys.argv[1],'w'),ensure_ascii=False)
