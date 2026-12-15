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
            meta=json.loads(base64.b64decode(github('/contents/future001-input.json?ref=artem%2Ffuture-2027-001-fast')['content']))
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
    return unseal(k,bytes(buf))

import zipfile
if sys.argv[1]=='get':
 data=receive()
 if hashlib.sha256(data).hexdigest()!='313b1c1dcfff2452728017d0cc03d9515b6575b322497d03b7fe2397caa23a09':raise ValueError('input digest mismatch')
 zipfile.ZipFile(io.BytesIO(data)).extractall('movie')
else:
 Path('out.bin').write_bytes(seal(Path('movie/return.pub').read_bytes(),Path('movie/fast.mp4').read_bytes()))
