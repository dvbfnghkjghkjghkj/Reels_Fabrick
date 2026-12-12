import base64, io, pathlib, subprocess
from PIL import Image, ImageOps, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).parent
OUT=ROOT/'out'; OUT.mkdir(exist_ok=True)
W,H=540,960
sheet=Image.open(io.BytesIO(base64.b64decode((ROOT/'panels.b64').read_text()))).convert('RGB')
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def panel(i):
    c,r=i%3,i//3
    x0=round(c*sheet.width/3)+4; x1=round((c+1)*sheet.width/3)-4
    y0=round(r*sheet.height/2)+4; y1=round((r+1)*sheet.height/2)-4
    return ImageOps.fit(sheet.crop((x0,y0,x1,y1)),(W,H),method=Image.Resampling.LANCZOS)
def title(im,lines):
    im=im.convert('RGBA'); overlay=Image.new('RGBA',im.size); d=ImageDraw.Draw(overlay)
    for y in range(610,H):
        a=int(175*(y-610)/(H-610))
        d.line((0,y,W,y),fill=(8,18,28,a))
    im=Image.alpha_composite(im,overlay); d=ImageDraw.Draw(im); f=ImageFont.truetype(font,32)
    y=790-len(lines)*20
    for line in lines:
        d.text((W/2,y),line,font=f,anchor='mm',fill='white',stroke_width=2,stroke_fill='#142334');y+=42
    return im.convert('RGB')
scenes=[(0,5,['Зимнее утро']),(1,6,['Зимние раскопки']),(2,5,['Машина или','участок для раскопок?']),(3,7,['LAVR • до −30 °C']),(4,8,['Распылить. Протереть.']),(5,7,['Скребок пусть лежит.'])]
clips=[]
for j,(i,sec,lines) in enumerate(scenes):
    im=panel(i)
    still=OUT/f'scene_{j:02}.jpg'; im.save(still,quality=95)
    clip=OUT/f'clip_{j:02}.mp4'; clips.append(clip)
    # Subtle camera move; a photographic animatic, not live-action footage.
    filt=f"scale=1080:1920,zoompan=z='1+0.055*on/{sec*30}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={sec*30}:s={W}x{H}:fps=30,format=yuv420p"
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(still),'-vf',filt,'-frames:v',str(sec*30),'-c:v','libx264','-preset','veryfast','-crf','20','-threads','2',str(clip)],check=True)
lst=OUT/'concat.txt';lst.write_text(''.join(f"file '{x.name}'\n" for x in clips))
dest=OUT/'base.mp4'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(lst),'-c','copy','-movflags','+faststart',str(dest)],check=True)
subprocess.run(['ffmpeg','-v','error','-i',str(dest),'-f','null','-'],check=True)
subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',str(dest)],check=True)

# Approved script, provisional phrase and word timings pending WAV.
groups=[
['Мужчины купили машину','с подогревом сидений,','зеркал и руля.'],
['А потом','каждое зимнее утро','стоят со скребком','и занимаются археологией.'],
['Милые мои,','вы автомобиль купили','или участок','для раскопок?'],
['Для таких случаев','есть зимний очиститель','стёкол ЛАВР.','Рассчитан на температуру','до минус тридцати.'],
['Распылить на стекло','и протереть насухо.','Подходит также','для зеркал','и фар.','Не содержит метанола.'],
['Ссылку на товар','оставлю в посте.','А скребок','пусть лежит.','Вдруг действительно найдёте','что-нибудь историческое.']]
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
events=[]; t=0.0
for (_,duration,_), phrases in zip(scenes,groups):
    weights=[sum(max(3,len(w)) for w in p.split()) for p in phrases]
    total=sum(weights); start=t
    for p,weight in zip(phrases,weights):
        end=start+duration*weight/total
        words=p.split(); ww=[max(3,len(w)) for w in words]; ws=start
        for k,w in enumerate(words):
            we=ws+(end-start)*ww[k]/sum(ww)
            parts=[(r'{\1c&H0049D9FF&}'+word+r'{\1c&H00FFFFFF&}') if n==k else word for n,word in enumerate(words)]
            # Short pop on the first word of each phrase; no moving subtitle baseline.
            tag=r'{\pos(248,785)}' if k else r'{\pos(248,785)\fscx92\fscy92\t(0,100,\fscx100\fscy100)}'
            events.append(f'Dialogue: 0,{stamp(ws)},{stamp(we)},Caption,,0,0,0,,{tag}'+ ' '.join(parts))
            ws=we
        start=end
    t+=duration
ass=OUT/'captions.ass'; ass.write_text(header+'\n'.join(events)+'\n',encoding='utf-8')
final=OUT/'VKSHOP-002-fast.mp4'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(dest),'-vf',f'ass={ass}','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2','-movflags','+faststart',str(final)],check=True)
subprocess.run(['ffmpeg','-v','error','-i',str(final),'-f','null','-'],check=True)
subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',str(final)],check=True)
