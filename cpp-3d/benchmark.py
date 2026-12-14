import json,os,pathlib,subprocess,sys,time,shutil
mode=sys.argv[1]
if mode not in ('fast','full'): raise ValueError(mode)
width,height,scale=(540,960,'0.5') if mode=='fast' else (1080,1920,'1')
out=pathlib.Path('cpp-output');out.mkdir(exist_ok=True)
public=pathlib.Path('public');public.mkdir(exist_ok=True)
sample=pathlib.Path('cpp-upstream/examples/wet-enamel')
metrics={'mode':mode,'width':width,'height':height,'source_fps':24,'final_fps':30,'upstream':'839fc738a85513fc7bd14fb36076029e3d6ac89f','seconds':{}}
def run(name,args,**kw):
    t=time.monotonic()
    subprocess.run(args,check=True,**kw)
    metrics['seconds'][name]=round(time.monotonic()-t,3)
    print(name,metrics['seconds'][name],flush=True)
run('adapt',[sys.executable,'cpp-3d/prepare.py',str(sample/'main.cpp')])
run('compile',['c++','-std=c++20','-O3','-pthread',str(sample/'main.cpp'),'-o','cpp-output/lamp'])
t=time.monotonic()
with subprocess.Popen(['cpp-output/lamp','all',str(width)],stdout=subprocess.PIPE) as p:
    ff=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','public/cpp-lamp.mp4'],stdin=p.stdout)
    p.stdout.close()
    if ff.returncode: p.terminate()
    rc=p.wait()
    if rc or ff.returncode: raise RuntimeError(f'native render failed: {rc}, {ff.returncode}')
metrics['seconds']['cpp_and_encode']=round(time.monotonic()-t,3)
for i,sec in enumerate([1,3,5],1):
    run('cover_source_'+str(i),['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(sec),'-i','public/cpp-lamp.mp4','-frames:v','1','public/cpp-cover-'+str(i)+'.png'])
run('remotion',['npx','remotion','render','cpp-3d/index.tsx','CppHybrid','cpp-output/final.mp4','--scale='+scale,'--concurrency=2','--gl=swangle'])
for i in range(1,4):
    run('cover_'+str(i),['npx','remotion','still','cpp-3d/index.tsx','CppCover'+str(i),'cpp-output/cover_0'+str(i)+'.png','--gl=swangle'])
def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate,nb_frames:format=duration','-of','json',str(path)]))
for path,w,h in [(public/'cpp-lamp.mp4',width,height),(out/'final.mp4',width,height)]+[(out/f'cover_0{i}.png',1080,1920) for i in range(1,4)]:
    p=probe(path); st=p['streams'][0]
    assert (st['width'],st['height'])==(w,h), (path,p)
    if path.suffix=='.mp4':
        assert abs(float(p['format']['duration'])-6)<.12,(path,p)
        assert st['r_frame_rate']==('24/1' if path.parent==public else '30/1'),(path,p)
    metrics[str(path)]={'probe':p,'bytes':path.stat().st_size}
run('decode_check',['ffmpeg','-v','error','-xerror','-i','cpp-output/final.mp4','-f','null','-'])
shutil.copy('cpp-3d/publication.json',out/'publication.json')
shutil.copy('cpp-upstream/LICENSE',out/'UPSTREAM-LICENSE.txt')
(out/'metrics.json').write_text(json.dumps(metrics,indent=2))
(out/'lamp').unlink()
print(json.dumps(metrics,indent=2))
