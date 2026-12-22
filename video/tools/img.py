"""Gambar lewat Vertex. python tools/img.py OUT.png ASPECT SIZE "prompt" [input.jpg ...]"""
import sys,json,base64,subprocess,urllib.request,os,time
P=subprocess.run(['gcloud','config','get-value','project'],capture_output=True,text=True).stdout.strip()
T=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip()
out,asp,size,prompt=sys.argv[1:5]
parts=[{'inlineData':{'mimeType':'image/jpeg','data':base64.b64encode(open(f,'rb').read()).decode()}} for f in sys.argv[5:]]+[{'text':prompt}]
M=os.environ.get('MODEL','gemini-nano-banana-3')
b={'contents':[{'role':'user','parts':parts}],'generationConfig':{'responseModalities':['IMAGE','TEXT'],'imageConfig':{'aspectRatio':asp,'imageSize':size}}}
for k in range(9):
    try:
        r=urllib.request.Request(f'https://aiplatform.googleapis.com/v1beta1/projects/{P}/locations/global/publishers/google/models/{M}:generateContent',data=json.dumps(b).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'})
        d=json.load(urllib.request.urlopen(r,timeout=100)); ps=d['candidates'][0]['content']['parts']
        im=[x for x in ps if 'inlineData' in x][-1]['inlineData']; open(out,'wb').write(base64.b64decode(im['data'])); print(out,im['mimeType'],os.path.getsize(out)); break
    except urllib.error.HTTPError as e: e.read(); time.sleep(12+6*k)
    except Exception as e: print(k,repr(e)[:300]); time.sleep(3)
