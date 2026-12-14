import pathlib, subprocess, json, time, shutil
out=pathlib.Path('cpp-output');out.mkdir(exist_ok=True)
public=pathlib.Path('public');public.mkdir(exist_ok=True)
metrics={}
def run(name,args):
    t=time.monotonic();subprocess.run(args,check=True);metrics[name]=round(time.monotonic()-t,2)
run('compile',['g++','-std=c++20','-O3','cpp-3d/altyn.cpp','-o','/tmp/altyn'])
run('smoke',['bash','-o','pipefail','-c','/tmp/altyn 540 0 24 | ffmpeg -hide_banner -loglevel error -y -f image2pipe -framerate 24 -i pipe:0 -c:v libx264 -pix_fmt yuv420p /tmp/altyn-smoke.mp4'])
run('native',['bash','-o','pipefail','-c','/tmp/altyn 540 0 1272 | ffmpeg -hide_banner -loglevel error -y -f image2pipe -framerate 24 -i pipe:0 -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p public/altyn-native.mp4'])
for i,sec in enumerate([1,6,17],1):
    run('cover_source_'+str(i),['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(sec),'-i','public/altyn-native.mp4','-frames:v','1',f'public/altyn-cover-{i}.png'])
run('remotion',['npx','remotion','render','cpp-3d/altyn-index.tsx','AltynCpp','cpp-output/final.mp4','--scale=0.5','--concurrency=2','--gl=swangle'])
for i in range(1,4):
    run('cover_'+str(i),['npx','remotion','still','cpp-3d/altyn-index.tsx',f'AltynCover{i}',f'cpp-output/cover_0{i}.png','--gl=swangle'])
for p,w,h in [(out/'final.mp4',540,960)]+[(out/f'cover_0{i}.png',1080,1920) for i in range(1,4)]:
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate:format=duration','-of','json',str(p)]));st=info['streams'][0];assert (st['width'],st['height'])==(w,h),info
    if p.suffix=='.mp4':assert abs(float(info['format']['duration'])-53)<.15 and st['r_frame_rate']=='30/1',info
    metrics[str(p)]=info
run('decode',['ffmpeg','-v','error','-xerror','-i','cpp-output/final.mp4','-f','null','-'])
(out/'metrics.json').write_text(json.dumps(metrics,indent=2))
(out/'publication.json').write_text(json.dumps({'title':'Твои деньги не пустили за границу?!','description':'Что делать, когда зарубежный сервис отклоняет оплату? Комикс о кошельке Алтын и международной карте. Регистрация и проверка личности обязательны. Возможности и ограничения: https://altyn.one/ #Алтын #Комиксы #Shorts','comment':'А у тебя бывало, что зарубежный сервис отклонял оплату? Расскажи в комментариях.'},ensure_ascii=False))
print(json.dumps(metrics,indent=2))
