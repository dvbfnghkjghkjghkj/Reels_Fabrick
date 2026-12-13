import os,sys,io,zipfile,hashlib,base64,json,re
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey,X25519PublicKey
from cryptography.hazmat.primitives.serialization import Encoding,PublicFormat,PrivateFormat,NoEncryption
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes

def pub(k):
    return k.public_key().public_bytes(Encoding.Raw,PublicFormat.Raw)
def key(k,peer):
    shared=k.exchange(X25519PublicKey.from_public_bytes(peer))
    return AESGCM(HKDF(algorithm=hashes.SHA256(),length=32,salt=None,info=b'artem-v1').derive(shared))
def seal(peer,data):
    ephemeral=X25519PrivateKey.generate()
    nonce=os.urandom(12)
    return pub(ephemeral)+nonce+key(ephemeral,peer).encrypt(nonce,data,peer)
def unseal(k,data):
    return key(k,data[:32]).decrypt(data[32:44],data[44:],pub(k))
def pack(video,folder):
    out=io.BytesIO()
    with zipfile.ZipFile(out,'w') as z:
        z.write(video,'video.mp4')
        for f in ('publication.md','cover_01.png','cover_02.png','cover_03.png'):
            z.write(Path(folder)/f,f)
    data=out.getvalue()
    prepare(data)
    return data
def prepare(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        if sum(f.file_size for f in z.infolist())>74000000:raise ValueError('Package too large')
        video=z.read('video.mp4')
        if video[4:8]!=b'ftyp' or len(video)>49000000:raise ValueError('Invalid video or over 49 MB')
        covers=[z.read('cover_0%d.png'%i) for i in range(1,4)]
        if not all(c.startswith(b'\x89PNG') for c in covers):raise ValueError('Invalid cover')
        raw=z.read('publication.md').decode('utf-8-sig').replace('\r','')
    title=raw.splitlines()[0].lstrip('# ').split(' • ')[0].strip()
    parts=re.split(r'(?m)^## +',raw)[1:]
    if len(parts)<4:raise ValueError('Need four publication sections')
    texts=[]
    for part in parts[:4]:
        heading,body=part.strip().split('\n',1)
        body=body.replace('**','').strip()
        text=heading+'\n\n'+body
        if len(text)>4000:raise ValueError('Message too long')
        texts.append(text)
    return title,video,texts,covers,raw
if __name__=='__main__':
    if sys.argv[1]=='init':
        k=X25519PrivateKey.generate()
        p=Path(os.environ['RUNNER_TEMP'])/'key.bin'
        with os.fdopen(os.open(p,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),'wb') as f:
            f.write(k.private_bytes(Encoding.Raw,PrivateFormat.Raw,NoEncryption()))
        Path('public.txt').write_text(pub(k).hex())
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:print('pub='+pub(k).hex(),file=f)
    elif sys.argv[1]=='pack':
        data=pack(sys.argv[3],sys.argv[4])
        Path(sys.argv[5]).write_bytes(seal(bytes.fromhex(sys.argv[2]),data))
