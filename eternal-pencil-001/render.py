#!/usr/bin/env python3
import json,pathlib,subprocess,sys,shutil
ROOT=pathlib.Path.cwd();JOB=ROOT/"eternal-pencil-001";OUT=JOB/"output";PUBLIC=ROOT/"public"
MODE=sys.argv[1] if len(sys.argv)>1 else "motion-test"
if MODE not in ("motion-test","fast"):raise SystemExit("Unknown mode: "+MODE)
W,H=540,960;OUT.mkdir(parents=True,exist_ok=True);PUBLIC.mkdir(parents=True,exist_ok=True);exe=OUT/"pencil-scene"
cmd=["g++","-std=c++20","-O3","-ffast-math","-fno-math-errno",str(JOB/"scene.cpp"),"-o",str(exe)]
print("Compile:", " ".join(cmd),flush=True);subprocess.run(cmd,check=True)
dest=OUT/"motion-test.mp4" if MODE=="motion-test" else PUBLIC/"native.mp4"
raw=subprocess.Popen([str(exe),MODE,str(W),str(H)],stdout=subprocess.PIPE)
ff=["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s:v",f"{W}x{H}","-r","24","-i","pipe:0","-vf","fps=30","-fps_mode","cfr","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",str(dest)]
try:subprocess.run(ff,stdin=raw.stdout,check=True)
finally:
 if raw.stdout:raw.stdout.close()
rc=raw.wait()
if rc:raise SystemExit("C++ scene process failed: "+str(rc))
probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries","stream=codec_name,width,height,r_frame_rate","-show_entries","format=duration,size","-of","json",str(dest)]))
print(json.dumps({"mode":MODE,"video":str(dest),"probe":probe},indent=2))
if MODE=="motion-test":
 shutil.copy2(JOB/"scene.cpp",OUT/"scene.cpp");shutil.copy2(JOB/"storyboard.md",OUT/"storyboard.md");shutil.copy2(JOB/"README.md",OUT/"README.md")
 (OUT/"motion-test-metrics.json").write_text(json.dumps(probe,indent=2))
else:
 for name in ("scene.cpp","index.jsx","make_audio.py","storyboard.md","README.md","publication.json"):shutil.copy2(JOB/name,OUT/name)
