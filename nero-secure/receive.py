# Synthetic encrypted exchange test. No production data. Never executes payload.
import os,sys,pathlib,base64,json,time,hashlib,urllib.request,urllib.error,urllib.parse
sys.path.insert(0,"tools/artem-notify")
from packet import pub,seal,unseal,X25519PrivateKey
repo=os.environ["GITHUB_REPOSITORY"]
run=os.environ["GITHUB_RUN_ID"]
branch="nero/secure-transfer-20261215"
expected="49678af752ad90f22b73f5bb29ca38fa4fcf1224b72e00f40ae15683b8cf6bb8"
return_pub=bytes.fromhex("879561d1d6e8f50aa90c1a59cbc77b8d36e59de0db8befe6a18da0e3a70c7b61")
def github(path):
    req=urllib.request.Request("https://api.github.com/repos/"+repo+path,headers={"Authorization":"Bearer "+os.environ["GH_TOKEN"],"Accept":"application/vnd.github+json"})
    with urllib.request.urlopen(req,timeout=30) as r:
        data=r.read(1024*1024+1)
        if len(data)>1024*1024: raise ValueError("API response too large")
        return json.loads(data)
def content(path,ref):
    d=github("/contents/"+path+"?ref="+urllib.parse.quote(ref,safe=""))
    return base64.b64decode(d["content"])
p=pathlib.Path(os.environ["RUNNER_TEMP"])/"key.bin"
k=X25519PrivateKey.from_private_bytes(p.read_bytes());p.unlink()
for _ in range(84):
    try:
        ref=github("/git/ref/heads/"+urllib.parse.quote(branch,safe="/"))["object"]["sha"]
        m=json.loads(content("nero-secure/input.json",ref))
        if str(m["run"])==run and m["pub"]==pub(k).hex(): break
    except urllib.error.HTTPError as e:
        if e.code not in (404,502,503):raise
    time.sleep(5)
else: raise TimeoutError("No matching encrypted input")
assert m["return_pub"]==return_pub.hex() and m["plaintext_sha256"]==expected
total=m["bytes"];chunk=49152
assert total==2244285+60 and len(m["parts"])==(total+chunk-1)//chunk
buf=bytearray()
for i,part in enumerate(m["parts"]):
    name=f"part_{i:04d}.b64"
    assert part["name"]==name and part["bytes"]==min(chunk,total-i*chunk)
    b=base64.b64decode(content("nero-secure/parts/"+name,ref),validate=True)
    assert len(b)==part["bytes"] and hashlib.sha256(b).hexdigest()==part["sha256"]
    buf.extend(b)
assert len(buf)==total and hashlib.sha256(buf).hexdigest()==m["sha256"]
plain=unseal(k,bytes(buf))
assert len(plain)==2244285 and hashlib.sha256(plain).hexdigest()==expected
out=seal(return_pub,plain)
pathlib.Path("secure-output").mkdir()
(pathlib.Path("secure-output")/"returned.bin").write_bytes(out)
(pathlib.Path("secure-output")/"receipt.json").write_text(json.dumps({"input_verified":True,"plaintext_bytes":len(plain),"plaintext_sha256":expected,"returned_ciphertext_sha256":hashlib.sha256(out).hexdigest(),"run":run}))
print("SECURE_SYNTHETIC_ROUNDTRIP_INPUT_OK",len(plain),expected)
