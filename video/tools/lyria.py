import sys,json,base64,subprocess,urllib.request,os
P=subprocess.run(['gcloud','config','get-value','project'],capture_output=True,text=True).stdout.strip()
T=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip()
def post(url,body):
    r=urllib.request.Request(url,data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
    try: return json.load(urllib.request.urlopen(r,timeout=500))
    except urllib.error.HTTPError as e: return {'error':str(e.code)+' '+e.read().decode()[:700]}
model,prompt,out=sys.argv[1],open(sys.argv[2]).read(),sys.argv[3]
u=f'https://aiplatform.googleapis.com/v1beta1/projects/{P}/locations/global/interactions'
d=post(u,{'model':model,'input':[{'type':'text','text':prompt}]})
if 'error' in d:
    print('interactions:',d['error'][:400])
    for loc in('us-central1','global'):
        h='aiplatform.googleapis.com' if loc=='global' else f'{loc}-aiplatform.googleapis.com'
        d=post(f'https://{h}/v1beta1/projects/{P}/locations/{loc}/publishers/google/models/{model}:generateContent',{'contents':[{'role':'user','parts':[{'text':prompt}]}],'generationConfig':{'responseModalities':['AUDIO','TEXT']}})
        if 'error' not in d: break
        print(loc,d['error'][:400])
n=0
def walk(o):
    global n
    if isinstance(o,dict):
        if isinstance(o.get('data'),str) and len(o['data'])>5000:
            m=o.get('mimeType') or o.get('mime_type') or 'audio/mpeg'; ext='wav' if 'wav' in m else 'mp3'
            f=f'{out}-{n}.{ext}'; open(f,'wb').write(base64.b64decode(o['data'])); print('saved',f,m,os.path.getsize(f)); n+=1
        elif isinstance(o.get('text'),str): print('TEXT',o['text'][:1500])
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(d)
if n==0: print(json.dumps(d)[:800])
