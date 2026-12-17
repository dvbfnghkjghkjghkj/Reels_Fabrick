import json,os,pathlib,sys,urllib.request,urllib.parse
root=pathlib.Path(sys.argv[1]); token=os.environ.get('TELEGRAM_BOT_TOKEN',''); chats=[x.strip() for x in os.environ.get('TELEGRAM_CHAT_ID','').split(',') if x.strip()]
if not token or not chats: raise SystemExit('Telegram credentials are not configured')
pub=json.loads((root/'publication.json').read_text(encoding='utf-8'))
files=[root/'final.mp4']+[root/f'cover_0{i}.png' for i in range(1,4)]
if not all(p.is_file() and p.stat().st_size for p in files): raise SystemExit('Package incomplete')
def send(method,chat,fields,filekey=None,filepath=None):
    boundary='----ReelsFabrikBoundaryA82F'
    body=bytearray()
    for k,v in fields.items():
        body.extend((f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n').encode())
    if filekey:
        p=pathlib.Path(filepath); body.extend((f'--{boundary}\r\nContent-Disposition: form-data; name="{filekey}"; filename="{p.name}"\r\nContent-Type: '+('video/mp4' if p.suffix=='.mp4' else 'image/png')+'\r\n\r\n').encode());body.extend(p.read_bytes());body.extend(b'\r\n')
    body.extend((f'--{boundary}--\r\n').encode())
    req=urllib.request.Request(f'https://api.telegram.org/bot{token}/{method}',data=bytes(body),headers={'Content-Type':f'multipart/form-data; boundary={boundary}'})
    with urllib.request.urlopen(req,timeout=180) as r:
        result=json.loads(r.read())
        if not result.get('ok'): raise RuntimeError(f'{method} rejected')
for chat in chats:
    send('sendVideo',chat,{'chat_id':chat,'caption':'REELS FABRIK · GEMINI TITANIUM · FAST — визуальный черновик без озвучки'},'video',files[0])
    for key,label in [('title','Название YouTube'),('description','Описание YouTube'),('comment','Первый комментарий YouTube')]:
        send('sendMessage',chat,{'chat_id':chat,'text':label+'\n'+pub[key]})
    for i,p in enumerate(files[1:],1):
        send('sendDocument',chat,{'chat_id':chat,'caption':f'GEMINI TITANIUM · FAST · обложка {i}'},'document',p)
print('Telegram package delivered: video + 3 YouTube texts + 3 covers for each configured recipient')