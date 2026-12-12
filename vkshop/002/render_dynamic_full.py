import base64, io, pathlib, subprocess, wave, json, math
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).parent
OUT=ROOT/'out_v30_full'; OUT.mkdir(exist_ok=True)
W,H,FPS=1080,1920,30
SW,SH=540,960
voice=OUT/'voice.wav'; voice.write_bytes(base64.b64decode((ROOT/'voice_v12.b64').read_text()))
with wave.open(str(voice),'rb') as f: duration=f.getnframes()/f.getframerate()
assert abs(duration-37.72)<0.05, duration
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font=ImageFont.truetype(fontpath,34)
def run(args): subprocess.run(args,check=True)
keys=[['n0','n1','n2','n3','n4','n5'],['o0','o1','o2','o3','o4','o5'],['e0','e1','e2','e3','e4','glass0'],['glass1','lamp0','lamp1','pack']]
assets={}
for batch,names in enumerate(keys):
    im=Image.open(io.BytesIO(base64.b64decode((ROOT/f'v3_assets_{batch}.b64').read_text()))).convert('RGB')
    assert im.size==(SW*3,SH*2),im.size
    for j,key in enumerate(names):
        x,y=j%3*SW,j//3*SH
        assets[key]=im.crop((x,y,x+SW,y+SH)).resize((W,H),Image.Resampling.LANCZOS)
# start time, image, optional edit (uniform crop only). New timing respects phrase blocks.
cuts=[(0,'n0',''),(.85,'n1',''),(2.25,'n2',''),(3.4,'o0',''),(5.1,'n3',''),(6.75,'n4',''),(8.25,'o1',''),(9.35,'n5','punch'),(10.67,'o2',''),(12.2,'e0',''),(13.65,'n4','punch'),(15.67,'o3',''),(18.75,'pack',''),(20.55,'o3',''),(23.0,'e1',''),(24.5,'e2',''),(25.9,'glass0',''),(26.7,'glass1',''),(27.5,'lamp0',''),(28.55,'lamp1',''),(29.35,'pack',''),(30.33,'o4',''),(32.65,'o5',''),(34.6,'e3',''),(36.15,'e4','')]
boundaries=[round(t*FPS) for t,_,_ in cuts]+[math.ceil(duration*FPS)]
clips=[]
for j,(_,key,edit) in enumerate(cuts):
    n=boundaries[j+1]-boundaries[j]; im=assets[key].copy()
    if edit=='punch':
        # A uniform crop as a cut, no nonlinear warp or depth displacement.
        im=ImageOps.fit(im.crop((48,86,W-48,H-86)),(W,H),Image.Resampling.LANCZOS)
    if key.startswith(('glass','lamp')) or key=='pack':
        d=ImageDraw.Draw(im); f=ImageFont.truetype(fontpath,38)
        label='Фото из карточки товара'
        if key!='pack': label+= ' · '+('ДО' if key.endswith('0') else 'ПОСЛЕ')
        d.rounded_rectangle((48,208,1032,282),radius=20,fill='#1d2534')
        d.text((540,244),label,font=f,anchor='mm',fill='white')
    still=OUT/f'scene_{j:02}.jpg'; im.save(still,quality=98,subsampling=0)
    clip=OUT/f'clip_{j:02}.mp4'; clips.append(clip)
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-loop','1','-framerate',str(FPS),'-i',str(still),'-frames:v',str(n),'-c:v','libx264','-preset','medium','-crf','16','-threads','2','-pix_fmt','yuv420p',str(clip)])
lst=OUT/'concat.txt'; lst.write_text(''.join(f"file '{x.name}'\n" for x in clips))
base=OUT/'base.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(lst),'-c','copy',str(base)])
# Original procedural score and foley. No borrowed samples or music.
with wave.open(str(voice),'rb') as f:
    sr=f.getframerate(); nch=f.getnchannels(); sw=f.getsampwidth(); raw=f.readframes(f.getnframes())
assert sw==2 and nch==1,(sw,nch)
speech=np.frombuffer(raw,dtype='<i2').astype(np.float32)/32768
N=len(speech); music=np.zeros(N,np.float32); foley=np.zeros(N,np.float32)
rng=np.random.default_rng(20261212)
def put(track,start,sig,amp=1):
    a=round(start*sr); b=min(N,a+len(sig))
    if a>=0 and b>a: track[a:b]+=sig[:b-a]*amp
def tone(freq,dur,decay=6):
    t=np.arange(round(dur*sr))/sr; env=(1-np.exp(-t*160))*np.exp(-t*decay)
    return ((np.sin(2*np.pi*freq*t)+.25*np.sin(2*np.pi*2*freq*t)+.10*np.sin(2*np.pi*3*freq*t))*env).astype(np.float32)
def note(m): return 440*2**((m-69)/12)
beat=60/112
chords=[(48,60,64,67,71),(45,57,60,64,67),(41,53,57,60,64),(43,55,59,62,65)]
for bar in range(math.ceil(duration/(4*beat))):
    root,*ch=chords[bar%4]; t=bar*4*beat
    for b in (0,2): put(music,t+b*beat,tone(note(root),.46,7),.029)
    for b,m in zip((.5,1.5,2.5,3.5),ch):
        put(music,t+b*beat,tone(note(m),.37,10),.018)
    # soft brushed percussion, lightly syncopated
    for b in (1,3):
        q=rng.normal(0,1,round(.09*sr)); q=np.diff(q,prepend=0)
        q=q/4*np.exp(-np.arange(len(q))/(.018*sr))
        put(music,t+b*beat,q,.022)
def noise_event(start,dur,amp,kind):
    t=np.arange(round(dur*sr))/sr; q=rng.normal(0,1,len(t))
    env=np.sin(np.pi*t/dur)**1.2
    if kind=='scrape':
        q=np.diff(q,prepend=0)/3; q*=.45+.55*np.sin(2*np.pi*18*t)**2
    elif kind=='spray':
        q=np.diff(q,prepend=0)/3; env*=np.minimum(1,t/.04)
    elif kind=='wipe':
        q=np.convolve(q,np.ones(12)/12,mode='same')*2
    else:
        q=np.diff(q,prepend=0)/3
    put(foley,start,q*env,amp)
put(foley,1.05,tone(1250,.12,22),.045)
noise_event(5.3,.46,.085,'scrape'); noise_event(6.84,.65,.13,'scrape'); noise_event(8.4,.51,.10,'scrape')
put(foley,9.42,tone(277,.32,9),.035)
put(foley,15.77,tone(659,.28,10),.035);put(foley,15.88,tone(880,.26,10),.025)
noise_event(23.25,.78,.13,'spray'); noise_event(24.55,.8,.10,'wipe')
put(foley,34.65,tone(440,.23,10),.028);put(foley,36.2,tone(659,.5,8),.04)
fade=np.minimum(1,np.arange(N)/(.3*sr))*np.minimum(1,(N-np.arange(N))/(.8*sr))
music*=fade
# Duck backing track under speech, retain original voice and rate.
win=max(1,int(.03*sr))
# envelope over 30ms blocks avoids expensive per-sample convolution
pad=(-N)%win; rms=np.sqrt(np.mean(np.pad(speech,(0,pad)).reshape(-1,win)**2,axis=1))
duck=np.repeat(np.clip(1-2.8*rms,.45,1),win)[:N]
mix=speech*.93+music*duck+foley*.85
if np.max(np.abs(mix))>.98: mix*=.98/np.max(np.abs(mix))
mixpath=OUT/'mix.wav'
with wave.open(str(mixpath),'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((mix*32767).astype('<i2').tobytes())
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
final=OUT/'VKSHOP-002-dynamic-v3.0-FULL.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base),'-i',str(mixpath),'-map','0:v:0','-map','1:a:0','-vf',f'ass={ass}','-c:v','libx264','-preset','medium','-crf','16','-threads','3','-c:a','aac','-b:a','192k','-movflags','+faststart',str(final)])
run(['ffmpeg','-v','error','-i',str(final),'-f','null','-'])
run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,width,height,r_frame_rate,sample_rate','-of','json',str(final)])
for j,t in enumerate([.4,1.5,2.7,4.0,6.0,7.5,9.8,11.3,13.1,16.9,19.2,21.5,23.7,25.1,26.2,27.1,28,29,30,31,34,35.6,36.8]):
    run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(final),'-frames:v','1','-vf','scale=540:960',str(OUT/f'qc_{j+1}.jpg')])

# Verify the delivered stream rather than assuming encoder settings.
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(final)]))
v=next(x for x in probe['streams'] if x['codec_type']=='video'); a=next(x for x in probe['streams'] if x['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'])==(1080,1920,'30/1'),v
assert abs(float(probe['format']['duration'])-duration)<.12,probe['format']['duration']
assert a['codec_name']=='aac',a
(OUT/'probe.json').write_text(json.dumps(probe,indent=2))
