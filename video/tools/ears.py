"""Tanya model audio. python tools/ears.py PROMPTFILE file1 [file2...]  (wav/mp3/m4a/mp4)"""
import sys,json,base64,subprocess,urllib.request,os
P=subprocess.run(['gcloud','config','get-value','project'],capture_output=True,text=True).stdout.strip()
T=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip()
M={'wav':'audio/wav','mp3':'audio/mpeg','m4a':'audio/mp4','mp4':'video/mp4','jpg':'image/jpeg','png':'image/png'}
parts=[]
for f in sys.argv[2:]:
    parts+= [{'text':'Berkas: '+'/'.join(f.split('/')[-2:])},{'inlineData':{'mimeType':M[f.rsplit('.',1)[1]],'data':base64.b64encode(open(f,'rb').read()).decode()}}]
p=sys.argv[1]; parts.append({'text':open(p).read() if os.path.exists(p) else p})
b={'contents':[{'role':'user','parts':parts}],'generationConfig':{'temperature':0.2}}
r=urllib.request.Request(f'https://aiplatform.googleapis.com/v1beta1/projects/{P}/locations/global/publishers/google/models/{os.environ.get("MODEL","gemini-3.8-flash")}:generateContent',data=json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
try: d=json.load(urllib.request.urlopen(r,timeout=280)); print(''.join(x.get('text','') for x in d['candidates'][0]['content']['parts']))
except urllib.error.HTTPError as e: print(e.read().decode()[:600])
