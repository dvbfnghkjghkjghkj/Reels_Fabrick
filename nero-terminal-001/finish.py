import json,subprocess,pathlib,hashlib,io
from PIL import Image,ImageDraw,ImageFont
p=pathlib.Path('result');v=p/'final.mp4'
def cmd(*args):return subprocess.check_output(args)
m=json.loads(cmd('ffprobe','-v','error','-show_streams','-show_format','-of','json',str(v)))
vs=next(x for x in m['streams'] if x['codec_type']=='video');a=next(x for x in m['streams'] if x['codec_type']=='audio')
assert (vs['width'],vs['height'],vs['codec_name'],vs['r_frame_rate'])==(540,960,'h264','30/1')
assert abs(float(m['format']['duration'])-60.72)<.18 and a['codec_name']=='aac'
subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(v),'-f','null','-'],check=True)
bounds=json.loads(pathlib.Path('nero-terminal-001/public/timing.json').read_text())['bounds']
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for i,(scene,title,tag) in enumerate([(0,['ОДИН ЛИМИТ','ДЛЯ ДВУХ?'],'ЭКСПЕРИМЕНТ В CHATGPT'),(3,['СОБСТВЕННЫЙ','CODEX?'],'РЕАЛЬНЫЕ ПРОВЕРКИ NERO MD'),(5,['ЧАТ СТАЛ','СРЕДОЙ РАЗРАБОТКИ'],'NERO MD TERMINAL')],1):
    frame=cmd('ffmpeg','-v','error','-ss',str(bounds[scene]+.86*(bounds[scene+1]-bounds[scene])),'-i',str(v),'-frames:v','1','-vf','scale=1080:1920','-f','image2pipe','-vcodec','png','-')
    im=Image.open(io.BytesIO(frame)).convert('RGB');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1080,330),fill=(9,20,37));d.rectangle((0,1470,1080,1920),fill=(9,20,37))
    d.text((76,57),'NERO MD / 001',font=ImageFont.truetype(font,37),fill='#75f8e4')
    for j,line in enumerate(title):
        f=ImageFont.truetype(font,79)
        while d.textlength(line,font=f)>930:f=ImageFont.truetype(font,f.size-2)
        d.text((76,128+j*90),line,font=f,fill='white')
    d.text((76,1560),tag,font=ImageFont.truetype(font,34),fill='#75f8e4')
    im.save(p/f'cover_0{i}.png');assert im.size==(1080,1920)
pub={'title':'Собственный Codex? Как я подключил NERO MD Terminal к обычному ChatGPT','description':'Эксперимент с ChatGPT Instant: локальный терминал, создание файлов, выполнение команд, зависимости и реальные тесты. В первом испытании видимые остатки лимитов не изменились; это не гарантия нулевого расхода. #ChatGPT #Codex #NeroMD #ИИ #Shorts','comment':'Что бы ты разработал первым, если бы обычный чат мог работать с твоим компьютером в защищённом окружении?'}
(p/'publication.json').write_text(json.dumps(pub,ensure_ascii=False))
report={'width':540,'height':960,'fps':30,'duration':float(m['format']['duration']),'sha256':hashlib.sha256(v.read_bytes()).hexdigest(),'bytes':v.stat().st_size,'decoded':True,'bounds':bounds,'audio':a['codec_name']}
(p/'metrics.json').write_text(json.dumps(report))
print('MP4_VERIFIED',json.dumps(report))
