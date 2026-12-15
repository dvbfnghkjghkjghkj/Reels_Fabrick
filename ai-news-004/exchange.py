import sys,os,time,pathlib,urllib.request,urllib.error,json,re,io,zipfile,hashlib
sys.path.insert(0,'tools/artem-notify')
from packet import seal,unseal,X25519PrivateKey
repo=os.environ['GITHUB_REPOSITORY'];run=os.environ['GITHUB_RUN_ID'];tmp=pathlib.Path(os.environ['RUNNER_TEMP'])
def request(url):
    req=urllib.request.Request(url,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    with urllib.request.urlopen(req,timeout=90) as r:return r.read()
def artifact(prefix,seconds):
    for _ in range(seconds//5):
        d=json.loads(request(f'https://api.github.com/repos/{repo}/actions/runs/{run}/artifacts?per_page=100'))
        a=[x for x in d['artifacts'] if x['name'].startswith(prefix) and not x['expired']]
        if len(a)==1:return a[0]
        if len(a)>1:raise ValueError('Ambiguous artifact')
        if prefix=='ai004-delivery-packet':
            jobs=json.loads(request(f'https://api.github.com/repos/{repo}/actions/runs/{run}/jobs?per_page=100'))['jobs']
            if any(j['name']=='render' and j['status']=='completed' and j['conclusion']!='success' for j in jobs):raise RuntimeError('Render failed; no delivery packet')
        time.sleep(5)
    raise TimeoutError('Missing artifact '+prefix)
if sys.argv[1]=='seal':
    a=artifact('ai004-delivery-key-',120)
    peer=bytes.fromhex(a['name'].removeprefix('ai004-delivery-key-'))
    ret=bytes.fromhex('1d8e2743dd0eeaf74df7b83dae43d06b62a1b2c332147975c54f74fc54493018')
    names=['final.mp4','publication.json','metrics.json','cover_01.png','cover_02.png','cover_03.png']
    o=io.BytesIO()
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
        for name in names:z.write(pathlib.Path('result')/name,name)
    b=o.getvalue();assert len(b)<74_000_000
    pathlib.Path('sealed').mkdir()
    for name,key in [('delivery.bin',peer),('return.bin',ret)]:
        (pathlib.Path('sealed')/name).write_bytes(seal(key,b))
    print('Encrypted output',len(b),hashlib.sha256(b).hexdigest())
else:
    a=artifact('ai004-delivery-packet',2100)
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,req,fp,code,msg,headers,newurl):return None
    opener=urllib.request.build_opener(NoRedirect())
    req=urllib.request.Request(a['archive_download_url'],headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    try:
        with opener.open(req,timeout=30) as resp:archive=resp.read()
    except urllib.error.HTTPError as ex:
        if ex.code not in (301,302,303,307,308):raise
        url=ex.headers['Location'];assert url.startswith('https://')
        with urllib.request.urlopen(url,timeout=120) as resp:archive=resp.read()
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        assert z.namelist()==['delivery.bin'];b=z.read('delivery.bin')
    p=tmp/'key.bin';k=X25519PrivateKey.from_private_bytes(p.read_bytes());p.unlink()
    d=unseal(k,b);assert len(d)<74_000_000
    root=pathlib.Path('result');root.mkdir()
    with zipfile.ZipFile(io.BytesIO(d)) as z:
        names={'final.mp4','publication.json','metrics.json','cover_01.png','cover_02.png','cover_03.png'}
        assert set(z.namelist())==names and sum(x.file_size for x in z.infolist())<74_000_000
        for n in names:(root/n).write_bytes(z.read(n))
    m=json.loads((root/'metrics.json').read_text())
    assert m['decoded'] and hashlib.sha256((root/'final.mp4').read_bytes()).hexdigest()==m['sha256']
    for i in range(1,4):
        b=(root/f'cover_0{i}.png').read_bytes();assert b[:8]==b'\x89PNG\r\n\x1a\n' and int.from_bytes(b[16:20],'big')==1080 and int.from_bytes(b[20:24],'big')==1920
    print('Delivery input verified')
