#!/usr/bin/env python3
import json,pathlib,subprocess
out=pathlib.Path("eternal-pencil-001/output");video=out/"final.mp4"
def probe(path):return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries","stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels","-show_entries","format=duration,size","-of","json",str(path)]))
subprocess.run(["ffmpeg","-v","error","-i",str(video),"-f","null","-"],check=True)
p=probe(video);streams=p["streams"];fmt=p["format"];v=next(s for s in streams if s["codec_type"]=="video");a=next((s for s in streams if s["codec_type"]=="audio"),None);duration=float(fmt["duration"])
assert (v["width"],v["height"])==(540,960),(v["width"],v["height"])
assert v["r_frame_rate"]=="30/1",v["r_frame_rate"]
assert 11.9<=duration<=12.1,duration
assert a is not None,"Audio track missing";assert a["codec_name"]=="aac",a
covers=[]
for i in range(1,4):
 path=out/f"cover_0{i}.png";q=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","json",str(path)]));st=q["streams"][0]
 assert (st["width"],st["height"])==(1080,1920),(i,st)
 covers.append({"file":path.name,"width":st["width"],"height":st["height"],"bytes":path.stat().st_size})
metrics={"video":{"file":"final.mp4","width":v["width"],"height":v["height"],"fps":v["r_frame_rate"],"duration_seconds":duration,"bytes":video.stat().st_size,"video_codec":v["codec_name"],"audio_codec":a["codec_name"],"sample_rate":a["sample_rate"],"channels":a["channels"]},"covers":covers,"decode":"passed"}
(out/"metrics.json").write_text(json.dumps(metrics,ensure_ascii=False,indent=2));print(json.dumps(metrics,ensure_ascii=False,indent=2))
