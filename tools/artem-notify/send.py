import urllib.request,urllib.error,time,uuid
from packet import *
def github(route):
    req=urllib.request.Request('https://api.github.com/repos/'+os.environ['GITHUB_REPOSITORY']+route,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    with urllib.request.urlopen(req,timeout=40) as r:return json.load(r)
def receive():
    run=os.environ['GITHUB_RUN_ID']
    p=Path(os.environ['RUNNER_TEMP'])/'key.bin'
    k=X25519PrivateKey.from_private_bytes(p.read_bytes())
    p.unlink()
    for _ in range(100):
        try:
            meta=json.loads(base64.b64decode(github('/contents/.github/artem-packet.json?ref=main')['content']))
            if str(meta.get('run'))==run and meta.get('pub')==pub(k).hex():break
        except urllib.error.HTTPError as ex:
            if ex.code not in (404,502,503):raise
        time.sleep(5)
    else:raise TimeoutError('Waiting for encrypted files')
    chunks=meta['chunks']
    if not 1<=len(chunks)<=160:raise ValueError('Chunk count')
    buf=bytearray()
    for sha in chunks:
        if not re.fullmatch('[a-f0-9]{40}',sha):raise ValueError('Blob id')
        buf.extend(base64.b64decode(github('/git/blobs/'+sha)['content']))
    if hashlib.sha256(buf).hexdigest()!=meta['digest']:raise ValueError('Checksum')
    return prepare(unseal(k,bytes(buf)))
def api(method,fields,files):
    boundary=uuid.uuid4().hex
    body=bytearray()
    for field,val in fields.items():
        body.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"\r\n\r\n{val}\r\n'.encode())
    for field,name,kind,data in files:
        body.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="{name}"\r\nContent-Type: {kind}\r\n\r\n'.encode())
        body.extend(data);body.extend(b'\r\n')
    body.extend(f'--{boundary}--\r\n'.encode())
    req=urllib.request.Request('https://api.telegram.org/bot'+os.environ['BOT_TOKEN'].strip()+'/'+method,data=bytes(body),headers={'Content-Type':'multipart/form-data; boundary='+boundary})
    for i in range(2):
        try:
            with urllib.request.urlopen(req,timeout=90) as r:
                reply=json.load(r)
                if not reply.get('ok'):return 'rejected'
                result=reply['result']
                if method=='sendMediaGroup' and len(result)!=3:return 'incomplete'
                if method=='sendVideo' and not result.get('video'):return 'missing video'
                return 'ok'
        except urllib.error.HTTPError as e:
            if e.code==429 and i==0:
                delay=json.loads(e.read()).get('parameters',{}).get('retry_after',2)
                if delay<=30:time.sleep(delay+1);continue
            return 'HTTP '+str(e.code)
        except Exception as e:return type(e).__name__
def deliver(bundle):
    title,video,texts,covers,raw=bundle
    ids=list(dict.fromkeys(x.strip() for x in os.environ['CHAT_IDS'].split(',') if x.strip()))
    assert ids and all(re.fullmatch(r'-?\d+',x) for x in ids) and os.environ['BOT_TOKEN'].strip()
    event=json.loads(Path('.github/artem-delivery.json').read_text())
    project=event['project']
    assert re.fullmatch('[A-Z0-9_-]{2,64}',project)
    profile={'fast':'Fast','full':'Full HD','balanced':'Balanced'}[event['profile']]
    media=[{'type':'document','media':'attach://cover'+str(i)} for i in range(3)]
    media[0]['caption']='Три обложки · PNG · '+project
    jobs=[('video','sendVideo',{'caption':f'🎬 {title}\n{project} · {profile}','supports_streaming':'true'},[('video',project+'.mp4','video/mp4',video)])]
    for i,t in enumerate(texts):
        jobs.append(('text'+str(i+1),'sendMessage',{'text':t,'disable_web_page_preview':'true','disable_notification':'true'},[]))
    jobs.append(('covers','sendMediaGroup',{'media':json.dumps(media),'disable_notification':'true'},[('cover'+str(i),'cover_0%d.png'%(i+1),'image/png',c) for i,c in enumerate(covers)]))
    jobs.append(('publication','sendDocument',{'caption':'Полный комплект текстов и примечания к публикации','disable_notification':'true'},[('document','publication.txt','text/plain',raw.replace('**','').encode())]))
    good=0
    for index,chat in enumerate(ids,1):
        outcomes=[]
        for label,method,fields,files in jobs:
            status=api(method,dict(fields,chat_id=chat),files)
            print(f'Recipient {index} {label}: {status}',flush=True)
            outcomes.append(status)
            if status=='HTTP 403':break
            time.sleep(1.15)
        good+=int(outcomes==['ok']*len(jobs))
    print(f'Complete packages {good}/{len(ids)}',flush=True)
    if good!=len(ids):sys.exit(1)
if __name__=='__main__':deliver(receive())
