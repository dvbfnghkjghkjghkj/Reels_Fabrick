import base64, io, pathlib, subprocess, wave, json, math
import cv2, numpy as np
from PIL import Image, ImageOps, ImageFont
ROOT=pathlib.Path(__file__).parent
OUT=ROOT/'out_v20'; OUT.mkdir(exist_ok=True)
W,H,FPS=540,960,30
cv2.setNumThreads(2)
sheet=Image.open(io.BytesIO(base64.b64decode((ROOT/'panels.b64').read_text()))).convert('RGB')
voice=OUT/'voice.wav'; voice.write_bytes(base64.b64decode((ROOT/'voice_v12.b64').read_text()))
with wave.open(str(voice),'rb') as f: duration=f.getnframes()/f.getframerate()
assert abs(duration-37.72)<0.05, duration
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
def run(args): subprocess.run(args,check=True)
def panel(i):
    c,r=i%3,i//3
    x0=round(c*sheet.width/3)+4; x1=round((c+1)*sheet.width/3)-4
    y0=round(r*sheet.height/2)+4; y1=round((r+1)*sheet.height/2)-4
    return cv2.cvtColor(np.array(ImageOps.fit(sheet.crop((x0,y0,x1,y1)),(W,H),method=Image.Resampling.LANCZOS)),cv2.COLOR_RGB2BGR)
# Artist-guided depth mattes in the 270x480 reference grid. Soft depth boundaries
# preserve faces, hands and label. No product-card overlays or fabricated tests.
polys=[
[(0,42),(35,28),(55,38),(91,20),(123,35),(154,70),(171,113),(153,180),(164,205),(162,250),(196,314),(207,377),(183,429),(100,460),(0,477)],
[(0,162),(39,127),(78,98),(126,87),(153,83),(193,95),(215,141),(200,187),(174,212),(179,258),(199,290),(181,318),(144,313),(118,290),(80,334),(0,373)],
[(0,193),(28,173),(38,109),(63,60),(100,22),(155,10),(207,1),(253,25),(269,75),(269,480),(0,480)],
[(0,260),(9,215),(26,180),(26,88),(125,88),(133,110),(128,143),(148,121),(151,64),(189,14),(236,0),(270,0),(270,480),(0,480)],
[(97,109),(140,96),(183,98),(225,105),(270,109),(270,480),(153,480),(151,403),(99,404),(42,373),(31,277),(71,250),(110,261),(142,293),(143,232),(104,197),(97,155)],
[(0,0),(46,0),(61,37),(59,86),(46,120),(65,160),(101,210),(102,151),(113,93),(155,48),(202,48),(239,68),(257,110),(252,169),(270,216),(270,480),(0,480)]
]
images=[]; depths=[]
for i in range(6):
    im=panel(i); images.append(im)
    mask=np.zeros((H,W),np.float32)
    cv2.fillPoly(mask,[np.array(polys[i],np.int32)*2],1.0)
    mask=cv2.GaussianBlur(mask,(0,0),12)
    # foreground car/glass in scrape and spray scenes; near objects travel faster.
    if i in (1,4):
        near=np.zeros_like(mask); cv2.fillPoly(near,[np.array([(0,385),(270,270),(270,480),(0,480)],np.int32)*2],1.)
        mask=np.maximum(mask,cv2.GaussianBlur(near,(0,0),20)*.65)
    depths.append(mask)
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
# 15 distinct edits from six approved source illustrations; detail crops stay
# on the existing character and objects rather than generating fake motion.
# start, end, panel, zoom, center_x, center_y, direction, exterior
cuts=[
(0,2.1,0,1.10,.48,.43,1,False),
(2.1,5.1,0,1.39,.30,.34,-1,False),
(5.1,7.2,1,1.12,.50,.47,-1,True),
(7.2,9.0,1,1.55,.65,.66,1,True),
(9.0,10.67,1,1.55,.52,.33,-1,True),
(10.67,12.5,2,1.08,.54,.42,1,True),
(12.5,15.67,2,1.35,.55,.31,-1,True),
(15.67,18.0,3,1.08,.50,.50,1,True),
(18.0,20.45,3,1.22,.42,.49,-1,True),
(20.45,23.0,3,1.10,.49,.50,1,True),
(23.0,25.9,4,1.12,.53,.49,-1,True),
(25.9,28.5,4,1.46,.39,.66,1,True),
(28.5,30.33,4,1.32,.71,.42,-1,True),
(30.33,33.0,3,1.08,.50,.50,-1,True),
(33.0,35.2,5,1.10,.52,.50,1,True),
(35.2,duration,5,1.31,.66,.36,-1,True)]
bounds=[round(c[0]*FPS) for c in cuts]+[math.ceil(duration*FPS)]
boundaries=bounds
rng=np.random.default_rng(20261212)
# Independent background and foreground snow layers; muted in the product shot.
flakes=[(float(rng.uniform(0,W)),float(rng.uniform(0,H)),float(rng.uniform(15,100)),float(rng.uniform(-18,10)),int(rng.choice([1,1,2,2,3])),float(rng.uniform(.15,.55))) for _ in range(65)]
base=OUT/'base.mp4'
enc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-pix_fmt','yuv420p',str(base)],stdin=subprocess.PIPE)
for ci,cut in enumerate(cuts):
    start,end,i,z,cx,cy,sgn,outside=cut
    n=bounds[ci+1]-bounds[ci]
    for k in range(n):
        u=k/max(1,n-1); t=(bounds[ci]+k)/FPS
        smooth=u*u*(3-2*u)
        # Camera travel with depth-dependent remapping: near subjects move
        # differently from distant backgrounds. Small displacement limits distortion.
        zoom=z*(1+.035*smooth)
        tx=sgn*(smooth-.5)*18; ty=(smooth-.5)*8
        centerx=np.clip(cx*W,W/(2*zoom)+12,W-W/(2*zoom)-12) if zoom>1.07 else W/2
        centery=np.clip(cy*H,H/(2*zoom)+12,H-H/(2*zoom)-12) if zoom>1.07 else H/2
        mx=(X-W/2)/zoom+centerx+tx; my=(Y-H/2)/zoom+centery+ty
        depth=cv2.remap(depths[i],mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
        # Keep relative displacement subtle on the product/face to protect identity.
        strength=12 if i in (2,3) else 21
        mx=mx+sgn*(smooth-.5)*strength*depth
        my=my+(smooth-.5)*4*depth
        frame=cv2.remap(images[i],mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
        if outside:
            overlay=frame.copy()
            for fx,fy,speed,drift,rad,alpha in flakes:
                xx=int((fx+drift*t)%W); yy=int((fy+speed*t)%H)
                # sparse translucent flakes; don't cover label or eyes with large flakes
                if i==3 and 90<xx<470 and 170<yy<830: continue
                val=int(180+65*alpha)
                cv2.circle(overlay,(xx,yy),rad,(val,val,val),-1,cv2.LINE_AA)
            frame=cv2.addWeighted(overlay,.42,frame,.58,0)
        enc.stdin.write(frame.tobytes())
    print('cut',ci+1,'frames',n,flush=True)
enc.stdin.close()
if enc.wait()!=0: raise RuntimeError('video encoder failed')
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
final=OUT/'VKSHOP-002-2.5D-v2.0.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base),'-i',str(voice),'-map','0:v:0','-map','1:a:0','-vf',f'ass={ass}','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','160k','-movflags','+faststart',str(final)])
run(['ffmpeg','-v','error','-i',str(final),'-f','null','-'])
run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,width,height,r_frame_rate,sample_rate','-of','json',str(final)])
for j,t in enumerate([1.0,3.8,6.0,8.0,9.8,12,14,17,19,21.7,24,27,29.3,31.5,34,36.4]):
    run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=540:960',str(OUT/f'qc_{j+1}.jpg')])
