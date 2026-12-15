#!/usr/bin/env bash
set -euo pipefail
cd pilot-movie
g++ -std=c++20 -O3 scene.cpp -o /tmp/nero-pilot-scene
/tmp/nero-pilot-scene | ffmpeg -hide_banner -loglevel error -y -f image2pipe -framerate 30 -vcodec ppm -i pipe:0 -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p public/native.mp4
npm install --no-audit --no-fund --package-lock=false
npx --no-install remotion render index.jsx NeroPilot ../pilot-output/final.mp4 --concurrency=2 --gl=swangle
cd ..
for i in 1 2 3; do
  ffmpeg -hide_banner -loglevel error -y -ss "$((i-1)).4" -i pilot-output/final.mp4 -vf scale=1080:1920 -frames:v 1 "pilot-output/cover_0$i.png"
done
ffmpeg -v error -xerror -i pilot-output/final.mp4 -f null -
python3 - <<'PY'
import json,pathlib,subprocess,hashlib
p=pathlib.Path("pilot-output")
v=p/"final.mp4"
m=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(v)]))
video=next(s for s in m["streams"] if s["codec_type"]=="video")
audio=next(s for s in m["streams"] if s["codec_type"]=="audio")
assert (video["width"],video["height"],video["codec_name"])==(540,960,"h264")
assert abs(float(m["format"]["duration"])-3)<.15 and video["r_frame_rate"]=="30/1"
for i in range(1,4):
    b=(p/f"cover_0{i}.png").read_bytes()
    assert b[:8]==b'\x89PNG\r\n\x1a\n' and int.from_bytes(b[16:20],"big")==1080 and int.from_bytes(b[20:24],"big")==1920
report={"width":video["width"],"height":video["height"],"fps":video["r_frame_rate"],"duration":float(m["format"]["duration"]),"audio":audio["codec_name"],"bytes":v.stat().st_size,"sha256":hashlib.sha256(v.read_bytes()).hexdigest(),"decoded":True}
(p/"metrics.json").write_text(json.dumps(report,indent=2))
(p/"publication.json").write_text(json.dumps({"title":"NERO Terminal — технический тест, не публикация","description":"Синтетический тест передачи ZIP, C++ и Remotion. Не коммерческий ролик.","comment":"Проверка доставки тестового комплекта. Не публиковать."},ensure_ascii=False))
print("PILOT_MP4_VERIFIED",json.dumps(report))
PY
