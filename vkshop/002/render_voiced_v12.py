import base64, io, pathlib, subprocess, wave, json
from PIL import Image, ImageOps, ImageFont
ROOT=pathlib.Path(__file__).parent
OUT=ROOT/'out_v12'; OUT.mkdir(exist_ok=True)
W,H,FPS=1080,1920,30
sheet=Image.open(io.BytesIO(base64.b64decode((ROOT/'panels.b64').read_text()))).convert('RGB')
voice=OUT/'voice.wav'; voice.write_bytes(base64.b64decode((ROOT/'voice_v12.b64').read_text()))
with wave.open(str(voice),'rb') as f: duration=f.getnframes()/f.getframerate()
assert abs(duration-37.72)<0.05, duration
import math
boundaries=[0,153,320,470,690,910,math.ceil(duration*FPS)]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
def panel(i):
    c,r=i%3,i//3
    x0=round(c*sheet.width/3)+4; x1=round((c+1)*sheet.width/3)-4
    y0=round(r*sheet.height/2)+4; y1=round((r+1)*sheet.height/2)-4
    return ImageOps.fit(sheet.crop((x0,y0,x1,y1)),(W,H),method=Image.Resampling.LANCZOS)
def run(args): subprocess.run(args,check=True)
clips=[]
for i in range(6):
    n=boundaries[i+1]-boundaries[i]
    # The fourth image already contains the bottle. No additional product image.
    still=OUT/f'scene_{i:02}.jpg'; panel(i).save(still,quality=95)
    clip=OUT/f'clip_{i:02}.mp4'; clips.append(clip)
    filt=f"scale=1440:2560,zoompan=z='1+0.045*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s={W}x{H}:fps={FPS},format=yuv420p"
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(still),'-vf',filt,'-frames:v',str(n),'-c:v','libx264','-preset','veryfast','-crf','20','-threads','3',str(clip)])
lst=OUT/'concat.txt'; lst.write_text(''.join(f"file '{x.name}'\n" for x in clips))
base=OUT/'base.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(lst),'-c','copy',str(base)])
# Voice activity boundaries measured from supplied WAV. Word boundaries are estimates.
blocks=[
(0.30,4.74,'Мужчины купили машину с подогревом сидений, зеркал и руля.'),
(5.31,10.44,'А потом каждое зимнее утро стоят со скребком и занимаются археологией.'),
(10.83,15.27,'Милые мои, вы автомобиль купили или участок для раскопок?'),
(16.02,22.68,'Для таких случаев есть зимний очиститель стёкол ЛАВР. Рассчитан на температуру до минус тридцати.'),
(23.25,24.36,'Распылить на стекло'),
(24.54,25.77,'и протереть насухо.'),
(26.13,28.35,'Подходит также для зеркал и фар.'),
(28.59,30.03,'Не содержит метанола.'),
(30.60,32.52,'Ссылку на товар оставлю в посте.'),
(33.00,34.44,'А скребок пусть лежит.'),
(34.62,37.68,'Вдруг действительно найдёте что-нибудь историческое.')]
def stamp(sec):
    cs=round(sec*100); h,cs=divmod(cs,360000); m,cs=divmod(cs,6000); ss,cs=divmod(cs,100)
    return f'{h}:{m:02}:{ss:02}.{cs:02}'
header="""[Script Info]
ScriptType: v4.00+
PlayResX: 540
PlayResY: 960
ScaledBorderAndShadow: yes
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00201713,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,24,64,155,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
events=[]; timeline=[]
for start,end,phrase in blocks:
    words=phrase.split(); weights=[max(3,len(w.strip(',.!?'))) for w in words]
    times=[start]
    for weight in weights: times.append(times[-1]+(end-start)*weight/sum(weights))
    times[-1]=end
    # Short chunks, with width checked against safe area. No title overlay.
    chunks=[]; a=0
    while a<len(words):
        b=a+1
        while b<len(words) and b-a<3 and font.getlength(' '.join(words[a:b+1]))<=418:
            b+=1
        chunks.append((a,b)); a=b
    for a,b in chunks:
        for k in range(a,b):
            parts=[(r'{\1c&H0049D9FF&}'+words[n]+r'{\1c&H00FFFFFF&}') if n==k else words[n] for n in range(a,b)]
            tag=r'{\pos(248,785)}' if k!=a else r'{\pos(248,785)\fscx92\fscy92\t(0,100,\fscx100\fscy100)}'
            events.append(f'Dialogue: 0,{stamp(times[k])},{stamp(times[k+1])},Caption,,0,0,0,,{tag}'+' '.join(parts))
            timeline.append({'start':round(times[k],3),'end':round(times[k+1],3),'word':words[k],'estimated':True})
ass=OUT/'captions.ass'; ass.write_text(header+'\n'.join(events)+'\n',encoding='utf-8')
(OUT/'timings.json').write_text(json.dumps({'audio_duration':duration,'scene_frames':boundaries,'phrase_blocks':blocks,'words':timeline},ensure_ascii=False,indent=2))
final=OUT/'VKSHOP-002-voiced-v1.2.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base),'-i',str(voice),'-map','0:v:0','-map','1:a:0','-vf',f'ass={ass}','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','160k','-movflags','+faststart',str(final)])
run(['ffmpeg','-v','error','-i',str(final),'-f','null','-'])
run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,width,height,r_frame_rate,sample_rate','-of','json',str(final)])
for j,t in enumerate([2.5,8,13,19.5,26,35]):
    run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=540:960',str(OUT/f'qc_{j+1}.jpg')])
