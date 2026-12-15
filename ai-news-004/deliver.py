import json,os,pathlib,subprocess,sys
token=os.environ.get('BOT_TOKEN','');ids=list(dict.fromkeys(os.environ.get('CHAT_IDS','').replace(',',' ').split()))
assert token and ids
label='AI_NEWS_004 / Fast v3 — исправленная анимация'
url=os.environ['RUN_URL']
def send(method,chat,fields):
    cmd=['curl','-sS','--max-time','180','-X','POST','https://api.telegram.org/bot'+token+'/'+method,'-F','chat_id='+chat]
    for k,v in fields.items():cmd+=['-F',k+'=@'+str(v)] if isinstance(v,pathlib.Path) else ['--form-string',k+'='+str(v)]
    r=subprocess.run(cmd,capture_output=True,text=True)
    try:reply=json.loads(r.stdout);ok=r.returncode==0 and reply.get('ok') is True
    except Exception:ok=False
    if not ok:raise RuntimeError('Telegram '+method+' failed')
def notify(msg):
    for chat in ids:send('sendMessage',chat,{'text':msg})
if sys.argv[1]=='error':
    notify(label+' — ошибка рендера или передачи. '+url);sys.exit(1)
root=pathlib.Path('result');pub=json.loads((root/'publication.json').read_text());count=0
try:
    for chat in ids:
        send('sendVideo',chat,{'video':root/'final.mp4','caption':label,'supports_streaming':'true'});count+=1
        for k,h in [('title','Название'),('description','Описание'),('comment','Первый комментарий')]:
            send('sendMessage',chat,{'text':label+'\n'+h+':\n'+pub[k]});count+=1
        for i in range(1,4):
            send('sendDocument',chat,{'document':root/f'cover_0{i}.png','caption':label+' / обложка '+str(i)});count+=1
    print('Confirmed elements:',count,'of',7*len(ids))
except Exception:
    try:notify(label+' — неполная доставка: '+str(count)+'/'+str(7*len(ids))+'. '+url)
    except Exception:pass
    raise SystemExit('Telegram package incomplete')
