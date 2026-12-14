"""Reels Fabrik reusable audio stage. No unpublished audio or transcript in public artifacts."""
import os,sys,json,re,base64,hashlib,time,subprocess,urllib.request,urllib.error,shutil,io,zipfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'tools/artem-notify'))
from packet import pub,seal,unseal,X25519PrivateKey,Encoding,PrivateFormat,NoEncryption
ROOT=Path('factory-result')
ROOT.mkdir(exist_ok=True)
TEMP=Path(os.environ['RUNNER_TEMP'])/'factory-audio'
TEMP.mkdir(mode=0o700,exist_ok=True)
RUN=os.environ['GITHUB_RUN_ID']
def require(ok,msg):
    if not ok: raise ValueError(msg)
def read_request():
    p=Path('factory-request.json')
    r=json.loads(p.read_text())
    require(re.fullmatch(r'[A-Z0-9_-]{2,64}',r['episode']),'Invalid episode')
    require(r['language'] in ('ru','en','de','es','fr','fi','uk','auto'),'Invalid language')
    require(r['source'] in ('smoke','encrypted'),'Invalid source')
    if r['source']=='encrypted':
        require(re.fullmatch(r'[0-9a-f]{64}',r['reply_public_key']),'Invalid reply key')
        require(re.fullmatch(r'[0-9a-f]{64}',r['audio_sha256']),'Invalid audio checksum')
    else:require(r['episode']=='FACTORY_SMOKE','Smoke must not be a production request')
    return r
def state(stage,extra=None):
    r=read_request()
    v={'episode':r['episode'],'stage':stage,'run_id':RUN,'run_url':os.environ['GITHUB_SERVER_URL']+'/'+os.environ['GITHUB_REPOSITORY']+'/actions/runs/'+RUN,'source':r['source'],'commit':os.environ['GITHUB_SHA']}
    if extra:v.update(extra)
    (ROOT/'status.json').write_text(json.dumps(v,indent=2))
    print('Stage:',stage,flush=True)
def api(path):
    req=urllib.request.Request('https://api.github.com/repos/'+os.environ['GITHUB_REPOSITORY']+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    with urllib.request.urlopen(req,timeout=30) as f:return json.load(f)
def key_init():
    r=read_request()
    state('waiting_for_input' if r['source']=='encrypted' else 'smoke_preparation')
    if r['source']=='encrypted':
        k=X25519PrivateKey.generate()
        p=TEMP/'key.bin'
        with os.fdopen(os.open(p,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),'wb') as f:f.write(k.private_bytes(Encoding.Raw,PrivateFormat.Raw,NoEncryption()))
        (ROOT/'runner-public-key.txt').write_text(pub(k).hex())
    else:(ROOT/'runner-public-key.txt').write_text('smoke-no-key\n')
def receive():
    r=read_request(); audio=TEMP/'input.wav'
    if r['source']=='smoke':
        subprocess.run(['espeak-ng','-v','ru','-s','145','-w',str(audio),'Проверка фабрики роликов. Это тест расшифровки речи.'],check=True)
    else:
        p=TEMP/'key.bin';k=X25519PrivateKey.from_private_bytes(p.read_bytes());p.unlink()
        for i in range(120):
            try:
                meta=json.loads(base64.b64decode(api('/contents/factory/inbox/'+RUN+'.json?ref=main')['content']))
                if str(meta.get('run'))==RUN and meta.get('pub')==pub(k).hex():break
            except urllib.error.HTTPError as e:
                if e.code not in (404,502,503):raise
            time.sleep(5)
        else:raise TimeoutError('Encrypted input not received')
        chunks=meta['chunks'];require(1<=len(chunks)<=100,'Invalid chunk count')
        buf=bytearray()
        for sha in chunks:
            require(re.fullmatch(r'[0-9a-f]{40}',sha),'Invalid blob id')
            buf.extend(base64.b64decode(api('/git/blobs/'+sha)['content']))
            require(len(buf)<=50_000_100,'Encrypted input too large')
        require(hashlib.sha256(buf).hexdigest()==meta['digest'],'Encrypted checksum mismatch')
        raw=unseal(k,bytes(buf));require(hashlib.sha256(raw).hexdigest()==r['audio_sha256'],'Audio checksum mismatch')
        audio.write_bytes(raw)
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(audio)],text=True).strip())
    require(0<duration<=600,'Audio duration outside 0-600 s')
    state('input_verified',{'duration_seconds':duration})
    (TEMP/'duration').write_text(str(duration))
def transcribe():
    r=read_request();duration=float((TEMP/'duration').read_text())
    state('transcribing',{'duration_seconds':duration})
    # Existing shared Whisper implementation prints words; keep them off public CI logs.
    with (TEMP/'whisper.log').open('wb') as log:
        proc=subprocess.run(['node','tools/audio-to-script.mjs',str(TEMP/'input.wav'),r['language']],stdout=log,stderr=subprocess.STDOUT)
    if proc.returncode:raise RuntimeError('Whisper command failed (exit '+str(proc.returncode)+')')
    words=json.loads(Path('transcript/words.json').read_text())
    require(isinstance(words,list) and len(words)>0,'Empty transcript')
    prev=-1
    for w in words:
        require(isinstance(w.get('t'),str) and w['t'].strip() and 0<=w['s']<=w['e']<=duration+.5 and w['s']>=prev-.05,'Invalid word timings')
        prev=w['s']
    if r['source']=='smoke':
        for name in ('full.txt','first-5s.txt','words.json'):shutil.copyfile(Path('transcript')/name,ROOT/name)
    else:
        mem=io.BytesIO()
        with zipfile.ZipFile(mem,'w',compression=zipfile.ZIP_DEFLATED) as z:
            for name in ('full.txt','first-5s.txt','words.json'):z.write(Path('transcript')/name,name)
        (ROOT/'transcript.enc').write_bytes(seal(bytes.fromhex(r['reply_public_key']),mem.getvalue()))
    state('transcript_ready',{'duration_seconds':duration,'word_count':len(words),'next':'Review transcription and word timestamps before rendering'})
if __name__=='__main__':
    try: {'init':key_init,'receive':receive,'transcribe':transcribe}[sys.argv[1]]()
    except Exception as e:
        # Never output exception text containing unpublished material or secrets.
        stage=sys.argv[1]
        reason=str(e) if isinstance(e,(ValueError,RuntimeError,TimeoutError)) and str(e) in ['Encrypted input not received','Audio checksum mismatch','Encrypted checksum mismatch','Empty transcript','Invalid word timings','Audio duration outside 0-600 s'] else type(e).__name__
        try:state('failed',{'failed_step':stage,'error':reason})
        except Exception:pass
        print('Factory audio failed:',stage,reason,file=sys.stderr);sys.exit(1)
