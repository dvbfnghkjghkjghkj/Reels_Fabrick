import base64, io, pathlib, subprocess
from PIL import Image, ImageOps, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).parent
OUT=ROOT/'out'; OUT.mkdir(exist_ok=True)
W,H=540,960
sheet=Image.open(io.BytesIO(base64.b64decode((ROOT/'panels.b64').read_text()))).convert('RGB')
product=Image.open(io.BytesIO(base64.b64decode((ROOT/'product.b64').read_text()))).convert('RGB')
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
    if i==3:
        # Exact source product card, not a purported test.
        p=ImageOps.contain(product,(200,267))
        im.paste(p,(24,410))
    im=title(im,lines)
    still=OUT/f'scene_{j:02}.jpg'; im.save(still,quality=95)
    clip=OUT/f'clip_{j:02}.mp4'; clips.append(clip)
    # Subtle camera move; a photographic animatic, not live-action footage.
    filt=f"scale=1080:1920,zoompan=z='1+0.055*on/{sec*30}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={sec*30}:s={W}x{H}:fps=30,format=yuv420p"
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(still),'-vf',filt,'-frames:v',str(sec*30),'-c:v','libx264','-preset','veryfast','-crf','20','-threads','2',str(clip)],check=True)
lst=OUT/'concat.txt';lst.write_text(''.join(f"file '{x.name}'\n" for x in clips))
dest=OUT/'VKSHOP-002-fast.mp4'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(lst),'-c','copy','-movflags','+faststart',str(dest)],check=True)
subprocess.run(['ffmpeg','-v','error','-i',str(dest),'-f','null','-'],check=True)
subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',str(dest)],check=True)
