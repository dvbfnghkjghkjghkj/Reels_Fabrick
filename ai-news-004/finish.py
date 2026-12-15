import json,subprocess,pathlib,hashlib
from PIL import Image,ImageDraw,ImageFont
p=pathlib.Path('result');v=p/'final.mp4'
def cmd(*args):return subprocess.check_output(args)
m=json.loads(cmd('ffprobe','-v','error','-show_streams','-show_format','-of','json',str(v)))
vs=next(x for x in m['streams'] if x['codec_type']=='video');a=next(x for x in m['streams'] if x['codec_type']=='audio')
assert (vs['width'],vs['height'],vs['codec_name'],vs['r_frame_rate'])==(540,960,'h264','30/1')
assert abs(float(m['format']['duration'])-45.09)<.15 and a['codec_name']=='aac'
subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(v),'-f','null','-'],check=True)
bounds=json.loads(pathlib.Path('ai-news-004/public/timing.json').read_text())['bounds']
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for i,(scene,title,tag) in enumerate([(0,['ДОСТАТОЧНО','ЗНАТЬ РУССКИЙ'],'КОД УСТУПАЕТ МЕСТО ЗАПРОСУ'),(2,['ПРИЛОЖЕНИЕ','ИЗ ОДНОЙ ФРАЗЫ'],'GROK BUILD'),(5,['ЧТО ТЫ','СОЗДАШЬ?'],'НОВЫЙ ЯЗЫК КОМПЬЮТЕРОВ')],1):
    frame=cmd('ffmpeg','-v','error','-ss',str((bounds[scene]+bounds[scene+1])/2),'-i','ai-news-004/public/native.mp4','-frames:v','1','-vf','scale=1080:1920','-f','image2pipe','-vcodec','png','-')
    import io
    im=Image.open(io.BytesIO(frame)).convert('RGB');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1080,490),fill=(9,20,37));d.rectangle((0,1390,1080,1920),fill=(9,20,37))
    d.text((76,110),'AI NEWS / 004',font=ImageFont.truetype(font,38),fill='#75f8e4')
    for j,line in enumerate(title):
        f=ImageFont.truetype(font,84)
        while d.textlength(line,font=f)>930:f=ImageFont.truetype(font,f.size-2)
        d.text((76,210+j*108),line,font=f,fill='white')
    d.text((76,1510),tag,font=ImageFont.truetype(font,31),fill='#75f8e4')
    im.save(p/f'cover_0{i}.png');assert im.size==(1080,1920)
pub={'title':'Достаточно знать русский? Grok создаёт веб-приложения','description':'От текстового запроса до веб-приложения: Grok Build меняет способ взаимодействия с компьютером. Визуализация условная, не скриншоты сервиса. Что бы вы создали первым? #Grok #ИИ #Shorts','comment':'Что бы ты создал, если бы мог описать приложение обычными словами?'}
(p/'publication.json').write_text(json.dumps(pub,ensure_ascii=False))
report={'width':540,'height':960,'fps':30,'duration':float(m['format']['duration']),'sha256':hashlib.sha256(v.read_bytes()).hexdigest(),'bytes':v.stat().st_size,'decoded':True,'bounds':bounds,'audio':a['codec_name']}
(p/'metrics.json').write_text(json.dumps(report))
print('MP4_VERIFIED',json.dumps(report))
