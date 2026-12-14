import os,sys,pathlib,json,re,uuid,struct,urllib.request,urllib.error
p=json.load(open('src/roblox/ep003-publication.json',encoding='utf-8'))
token=os.environ.get('BOT_TOKEN','').strip()
ids=list(dict.fromkeys(x.strip() for x in os.environ.get('CHAT_IDS','').split(',') if x.strip()))
if not token or not ids or not all(re.fullmatch(r'-?\d+',x) for x in ids):sys.exit('Missing Telegram configuration')
base='https://api.telegram.org/bot'+token+'/'
prefix=p['episode']+' | Fast — черновик'
url=os.environ['RUN_URL']
def send(method,body,ct):
    try:
        req=urllib.request.Request(base+method,data=body,headers={'Content-Type':ct})
        with urllib.request.urlopen(req,timeout=80) as r:
            return 'ok' if json.load(r).get('ok') else 'rejected'
    except urllib.error.HTTPError as e:
        print('Telegram HTTP',e.code);return 'rejected'
    except Exception as e:
        print('Telegram transport',type(e).__name__);return 'unknown'
def msg(chat,label,body):
    return send('sendMessage',json.dumps({'chat_id':chat,'text':prefix+'\n'+label+'\n\n'+body},ensure_ascii=False).encode(),'application/json')
def file(chat,path,caption,method,field):
    b=uuid.uuid4().hex; body=bytearray()
    for k,v in [('chat_id',chat),('caption',prefix+'\n'+caption)]+([('supports_streaming','true')] if method=='sendVideo' else []):
        body.extend(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    mime='video/mp4' if path.suffix=='.mp4' else 'image/png'
    body.extend(f'--{b}\r\nContent-Disposition: form-data; name="{field}"; filename="{path.name}"\r\nContent-Type: {mime}\r\n\r\n'.encode())
    body.extend(path.read_bytes());body.extend(f'\r\n--{b}--\r\n'.encode())
    return send(method,bytes(body),'multipart/form-data; boundary='+b)
video=pathlib.Path('out/ROBLOX-003_Got_A_Minute_Fast.mp4')
covers=[pathlib.Path(f'covers/cover_0{i}.png') for i in range(1,4)]
def valid_cover(c):
    if not c.is_file() or not 0<c.stat().st_size<=49000000:return False
    h=c.open('rb').read(24)
    return len(h)==24 and h[:8]==b'\x89PNG\r\n\x1a\n' and h[12:16]==b'IHDR' and struct.unpack('>II',h[16:24])==(1080,1920)
labels=[('Название YouTube','title'),('Описание YouTube','description'),('Первый комментарий YouTube','comment'),('Русская литературная адаптация','translation')]
status=os.environ.get('JOB_STATUS','unknown')
valid_video=video.is_file() and 0<video.stat().st_size<=49000000
valid_covers=all(valid_cover(c) for c in covers)
valid_texts=all(isinstance(p.get(k),str) and p[k].strip() for _,k in labels)
if status!='success' or not(valid_video and valid_covers and valid_texts):
    reason=f'Статус: {status}. Озвучка: {os.environ.get("VOICE","?")}; обложки: {os.environ.get("COVERS","?")}; рендер: {os.environ.get("RENDER","?")}; сведение: {os.environ.get("MIX","?")}. MP4: {valid_video}; PNG: {valid_covers}; тексты: {valid_texts}. Проверь журнал; повторять только после определения причины.\n'+url
    count=sum(msg(c,'⚠️ Производство не завершено',reason)=='ok' for c in ids)
    print('Error notices delivered',str(count)+'/'+str(len(ids)));sys.exit(1)
count=0
for i,chat in enumerate(ids,1):
    failed=[]
    def record(label,result):
        global count
        count+=int(result=='ok')
        print('Recipient',i,label,result)
        if result!='ok':failed.append(label)
    result=file(chat,video,'Озвученный MP4 для творческой приёмки','sendVideo','video')
    if result=='rejected':result=file(chat,video,'Озвученный MP4 для творческой приёмки','sendDocument','document')
    record('MP4',result)
    for label,key in labels:record(key,msg(chat,label,p[key]))
    for j,c in enumerate(covers,1):record('cover_'+str(j),file(chat,c,'Обложка №'+str(j)+' — PNG 1080 × 1920','sendDocument','document'))
    if failed:msg(chat,'⚠️ Неполная доставка','Не подтверждены: '+', '.join(failed)+'. Повторять только недоставленные части.\n'+url)
total=len(ids)*8
print('Delivered',str(count)+'/'+str(total))
if count!=total:sys.exit(1)
