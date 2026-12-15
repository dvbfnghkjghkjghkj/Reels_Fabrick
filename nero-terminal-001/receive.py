import os,sys,pathlib,base64,json,time,hashlib,urllib.request,urllib.error,urllib.parse,re
sys.path.insert(0,'tools/artem-notify')
from packet import pub,unseal,X25519PrivateKey
repo=os.environ['GITHUB_REPOSITORY'];run=os.environ['GITHUB_RUN_ID'];branch='nero/terminal-001-fast'
def github(path):
    req=urllib.request.Request('https://api.github.com/repos/'+repo+path,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    with urllib.request.urlopen(req,timeout=30) as r:return json.load(r)
def content(path,ref):return base64.b64decode(github('/contents/'+path+'?ref='+urllib.parse.quote(ref,safe=''))['content'])
p=pathlib.Path(os.environ['RUNNER_TEMP'])/'key.bin';k=X25519PrivateKey.from_private_bytes(p.read_bytes());p.unlink()
for _ in range(144):
    try:
        ref=github('/git/ref/heads/'+urllib.parse.quote(branch,safe='/'))['object']['sha']
        m=json.loads(content('nero-terminal-001/input.json',ref))
        if str(m['run'])==run and m['pub']==pub(k).hex():break
    except urllib.error.HTTPError as e:
        if e.code not in (404,502,503):raise
    time.sleep(5)
else:raise TimeoutError('No matching encrypted input')
assert m['bytes']==2914604+60 and len(m['parts'])==60
buf=bytearray()
for i,part in enumerate(m['parts']):
    name=f'part_{i:04d}.b64';assert part['name']==name
    b=base64.b64decode(content('nero-terminal-001/parts/'+name,ref),validate=True)
    assert len(b)==part['bytes']==min(49152,m['bytes']-i*49152) and hashlib.sha256(b).hexdigest()==part['sha256']
    buf.extend(b)
assert len(buf)==m['bytes'] and hashlib.sha256(buf).hexdigest()==m['sha256']
plain=unseal(k,bytes(buf))
assert hashlib.sha256(plain).hexdigest()=='796f0108cd71ac74e57ed491a075d691562d1c00a63878696001834f7f89cfc4'
(pathlib.Path(os.environ['RUNNER_TEMP'])/'nt001.wav').write_bytes(plain)
print('WAV verified',len(plain))
import io,zipfile
e=base64.b64decode(m['evidence'],validate=True)
assert len(e)<100000 and hashlib.sha256(e).hexdigest()==m['evidence_sha256']
data=unseal(k,e)
out=pathlib.Path(os.environ['RUNNER_TEMP'])/'nt-evidence';out.mkdir()
with zipfile.ZipFile(io.BytesIO(data)) as z:
    names={'dashboard.html','inventory.py','experiment.md'}
    assert set(z.namelist())==names and sum(x.file_size for x in z.infolist())<100000
    for name in names:(out/name).write_bytes(z.read(name))
print('Real evidence files authenticated')
