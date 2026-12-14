import json,os,pathlib,subprocess,sys
token=os.environ.get('BOT_TOKEN','')
ids=os.environ.get('CHAT_IDS','').replace(',',' ').split()
if not token or not ids: raise SystemExit('Missing Telegram configuration')
run_url=os.environ.get('RUN_URL','')
def send(method,chat,fields):
    # Never print token, chat IDs, raw response or curl command.
    cmd=['curl','-sS','--max-time','180','-X','POST','https://api.telegram.org/bot'+token+'/'+method,'-F','chat_id='+chat]
    for k,v in fields.items():
        cmd+=['-F',k+'=@'+str(v)] if isinstance(v,pathlib.Path) else ['--form-string',k+'='+str(v)]
    p=subprocess.run(cmd,capture_output=True,text=True)
    try: ok=p.returncode==0 and json.loads(p.stdout).get('ok') is True
    except Exception: ok=False
    if not ok: raise RuntimeError('Telegram '+method+' failed')
def notify(msg):
    for chat in ids: send('sendMessage',chat,{'text':msg})
if len(sys.argv)>1 and sys.argv[1]=='error':
    notify('Reels Fabrik / ALTYN-COMIC-001 C++ FAST: ошибка, отмена или неполный результат рендера. '+run_url)
    sys.exit(0)
root=pathlib.Path(sys.argv[1]); mode=sys.argv[2]; label='Reels Fabrik / ALTYN-COMIC-001 C++ / '+mode.upper()+' / черновик'
pub=json.loads((root/'publication.json').read_text())
m=json.loads((root/'metrics.json').read_text())
files=[root/'final.mp4']+[root/f'cover_0{i}.png' for i in range(1,4)]
assert all(f.is_file() and f.stat().st_size>0 for f in files)
receipts=[]
try:
    for chat in ids:
        try: send('sendVideo',chat,{'video':files[0],'caption':label,'supports_streaming':'true'})
        except RuntimeError as e:
            # Unknown transport failure can mean delivery happened: do not auto-repeat.
            raise e
        receipts.append('video')
        for k,heading in [('title','Название'),('description','Описание'),('comment','Первый комментарий')]:
            send('sendMessage',chat,{'text':label+'\n'+heading+':\n'+pub[k]});receipts.append(k)
        for i,p in enumerate(files[1:],1):
            send('sendDocument',chat,{'document':p,'caption':label+' / обложка '+str(i)});receipts.append('cover_'+str(i))
    print('Confirmed elements:',len(receipts),'of',7*len(ids))
except Exception:
    try: notify(label+' — доставка неполная; подтверждено элементов: '+str(len(receipts))+'/'+str(7*len(ids))+'. Проверь запуск перед повторной отправкой. '+run_url)
    except Exception: pass
    raise SystemExit('Telegram package incomplete')
