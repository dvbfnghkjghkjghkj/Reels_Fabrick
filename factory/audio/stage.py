"""Reels Fabrik protected audio intake. No speech recognition is run here."""
import os,sys,json,re,base64,hashlib,time,subprocess,urllib.request,urllib.error,shutil,urllib.parse
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'tools/artem-notify'))
from packet import pub,unseal,X25519PrivateKey,Encoding,PrivateFormat,NoEncryption
ROOT=Path('factory-result'); ROOT.mkdir(exist_ok=True)
TEMP=Path(os.environ['RUNNER_TEMP'])/'factory-audio'; TEMP.mkdir(mode=0o700,exist_ok=True)
RUN=os.environ['GITHUB_RUN_ID']
def require(ok,msg):
    if not ok: raise ValueError(msg)
def read_request():
    r=json.loads(Path('factory-request.json').read_text())
    require(re.fullmatch(r'[A-Z0-9_-]{2,64}',r['episode']),'Invalid episode')
    require(r['language'] in ('ru','en','de','es','fr','fi','uk','auto'),'Invalid language')
    require(r['source'] in ('encrypted','smoke'),'Invalid audio source')
    if r['source']=='encrypted':
        require(re.fullmatch(r'[0-9a-f]{64}',r['reply_public_key']),'Invalid reply key')
        require(re.fullmatch(r'[0-9a-f]{64}',r['audio_sha256']),'Invalid audio checksum')
    else:
        require(r['episode']=='FACTORY_SMOKE','Smoke must not be a production request')
    return r
def state(stage,extra=None):
    r=read_request()
    v={'episode':r['episode'],'stage':stage,'run_id':RUN,'run_url':os.environ['GITHUB_SERVER_URL']+'/'+os.environ['GITHUB_REPOSITORY']+'/actions/runs/'+RUN,'source':('google_drive_connector_handoff' if r['source']=='encrypted' else 'synthetic_smoke'),'commit':os.environ['GITHUB_SHA']}
    if extra:v.update(extra)
    (ROOT/'status.json').write_text(json.dumps(v,indent=2))
    print('Stage:',stage,flush=True)
def api(path):
    req=urllib.request.Request('https://api.github.com/repos/'+os.environ['GITHUB_REPOSITORY']+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    with urllib.request.urlopen(req,timeout=30) as f:return json.load(f)
def key_init():
    r=read_request()
    if r['source']=='encrypted':
        k=X25519PrivateKey.generate()
        p=TEMP/'key.bin'
        with os.fdopen(os.open(p,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),'wb') as f:f.write(k.private_bytes(Encoding.Raw,PrivateFormat.Raw,NoEncryption()))
        (ROOT/'runner-public-key.txt').write_text(pub(k).hex())
        state('waiting_for_encrypted_drive_handoff')
    else:
        (ROOT/'runner-public-key.txt').write_text('smoke-no-key\\n')
        state('smoke_preparation')
def receive():
    r=read_request(); audio=TEMP/'input.wav'
    if r['source']=='smoke':
        subprocess.run(['ffmpeg','-y','-f','lavfi','-i','sine=frequency=440:duration=1','-c:a','pcm_s16le',str(audio)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        raw=audio.read_bytes()
    else:
        p=TEMP/'key.bin'
        require(p.is_file(),'Temporary private key missing')
        k=X25519PrivateKey.from_private_bytes(p.read_bytes()); p.unlink()
        meta=None
        for _ in range(120):
            try:
                meta=json.loads(base64.b64decode(api('/contents/factory/inbox/'+RUN+'.json?ref=main')['content']))
                if str(meta.get('run'))==RUN and meta.get('pub')==pub(k).hex():break
                meta=None
            except urllib.error.HTTPError as e:
                if e.code not in (404,502,503):raise
            time.sleep(5)
        require(meta is not None,'Encrypted Drive handoff not received')
        if meta.get('url_enc'):
            sealed=bytes.fromhex(meta['url_enc'])
            require(hashlib.sha256(sealed).hexdigest()==meta.get('digest'),'Handoff checksum mismatch')
            url=unseal(k,sealed).decode('utf-8')
            u=urllib.parse.urlparse(url)
            require(u.scheme=='https' and u.hostname and u.hostname.endswith('.oaiusercontent.com'),'Untrusted temporary download host')
            req=urllib.request.Request(url,headers={'User-Agent':'ReelsFabrik-Audio-Intake/1.0'})
            with urllib.request.urlopen(req,timeout=90) as response:
                raw=response.read(12_000_001)
            require(0<len(raw)<=12_000_000,'Downloaded audio size outside allowed limit')
        else:
            chunks=meta['chunks']; require(1<=len(chunks)<=100,'Invalid chunk count')
            buf=bytearray()
            for sha in chunks:
                require(re.fullmatch(r'[0-9a-f]{40}',sha),'Invalid blob id')
                buf.extend(base64.b64decode(api('/git/blobs/'+sha)['content']))
                require(len(buf)<=50_000_100,'Encrypted input too large')
            require(hashlib.sha256(buf).hexdigest()==meta['digest'],'Encrypted checksum mismatch')
            raw=unseal(k,bytes(buf))
        require(hashlib.sha256(raw).hexdigest()==r['audio_sha256'],'Audio checksum mismatch')
        audio.write_bytes(raw)
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(audio)],text=True).strip())
    require(0<duration<=600,'Audio duration outside 0-600 s')
    details={'duration_seconds':duration,'audio_bytes':len(raw)}
    if r['source']=='encrypted':details['audio_sha256']=r['audio_sha256']
    state('audio_received_and_verified',details)
    (TEMP/'duration').write_text(str(duration))
def prepare():
    audio=TEMP/'input.wav'; require(audio.is_file(),'Verified input audio missing')
    duration=float((TEMP/'duration').read_text())
    shutil.copyfile(audio,ROOT/'audio.wav')
    state('audio_ready_for_render',{'duration_seconds':duration,'audio_file':'audio.wav','speech_recognition':'not_used'})
if __name__=='__main__':
    try: {'init':key_init,'receive':receive,'prepare':prepare}[sys.argv[1]]()
    except Exception as e:
        stage=sys.argv[1]
        allowed=['Encrypted Drive handoff not received','Handoff checksum mismatch','Audio checksum mismatch','Downloaded audio size outside allowed limit','Audio duration outside 0-600 s','Temporary private key missing','Verified input audio missing','Untrusted temporary download host']
        reason=str(e) if isinstance(e,(ValueError,RuntimeError,TimeoutError)) and str(e) in allowed else type(e).__name__
        try:state('failed',{'failed_step':stage,'error':reason})
        except Exception:pass
        print('Factory audio failed:',stage,reason,file=sys.stderr);sys.exit(1)
