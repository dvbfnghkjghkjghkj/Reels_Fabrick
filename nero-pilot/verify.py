import base64, hashlib, json, pathlib, zipfile, io
root=pathlib.Path("nero-pilot")
m=json.loads((root/"manifest.json").read_text())
digest="49678af752ad90f22b73f5bb29ca38fa4fcf1224b72e00f40ae15683b8cf6bb8"
assert m["version"]==2 and m["bytes"]==2244285 and m["sha256"]==digest and len(m["parts"])==46
parts=[]
for i,p in enumerate(m["parts"]):
    assert p["name"]==f"part_{i:04d}.b64"
    b=base64.b64decode((root/"parts"/p["name"]).read_text(),validate=True)
    assert len(b)==p["bytes"] and hashlib.sha256(b).hexdigest()==p["sha256"]
    parts.append(b)
data=b"".join(parts)
assert len(data)==m["bytes"] and hashlib.sha256(data).hexdigest()==digest
with zipfile.ZipFile(io.BytesIO(data)) as z:
    expected={"scene.cpp","index.jsx","package.json","public/tone.wav","synthetic-test-data.bin"}
    assert len(z.infolist())==len(expected) and set(z.namelist())==expected
    assert sum(i.file_size for i in z.infolist())<3*1024*1024
    for name in sorted(expected-{"synthetic-test-data.bin"}):
        p=pathlib.Path("pilot-movie")/name
        p.parent.mkdir(parents=True,exist_ok=True)
        with p.open("xb") as f:f.write(z.read(name))
    assert z.read("synthetic-test-data.bin")==hashlib.shake_256(b"NERO-public-transfer-pilot-20261215").digest(2*1024*1024)
pathlib.Path("pilot-output").mkdir()
(pathlib.Path("pilot-output")/"input-receipt.json").write_text(json.dumps({"bytes":len(data),"sha256":digest,"parts":len(parts),"verified":True},indent=2))
print("INPUT_ARCHIVE_VERIFIED",len(data),digest)
