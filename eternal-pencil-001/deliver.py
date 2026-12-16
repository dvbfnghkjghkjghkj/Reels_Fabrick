import json,os,pathlib,subprocess,sys
token=os.environ.get("BOT_TOKEN","");ids=os.environ.get("CHAT_IDS","").replace(","," ").split();run_url=os.environ.get("RUN_URL","")
if not token or not ids:raise SystemExit("Missing Telegram configuration")
label="ETERNAL_PENCIL_001 / FAST / черновик"
def send(method,chat,fields):
 cmd=["curl","-sS","--max-time","180","-X","POST","https://api.telegram.org/bot"+token+"/"+method,"-F","chat_id="+chat]
 for k,v in fields.items():cmd+=["-F",k+"=@"+str(v)] if isinstance(v,pathlib.Path) else ["--form-string",k+"="+str(v)]
 p=subprocess.run(cmd,capture_output=True,text=True)
 try:ok=p.returncode==0 and json.loads(p.stdout).get("ok") is True
 except Exception:ok=False
 if not ok:raise RuntimeError("Telegram "+method+" failed")
def notify(msg):
 for chat in ids:send("sendMessage",chat,{"text":msg})
if len(sys.argv)>1 and sys.argv[1]=="error":
 notify("Reels Fabrik / ETERNAL_PENCIL_001: ошибка, отмена или неполный комплект. "+run_url);sys.exit(0)
root=pathlib.Path(sys.argv[1]);pub=json.loads((root/"publication.json").read_text());json.loads((root/"metrics.json").read_text())
files=[root/"final.mp4"]+[root/f"cover_0{i}.png" for i in range(1,4)]
assert all(f.is_file() and f.stat().st_size>0 for f in files)
receipts=[]
try:
 for chat in ids:
  send("sendVideo",chat,{"video":files[0],"caption":label,"supports_streaming":"true"});receipts.append("video")
  for key,heading in [("title","Название YouTube"),("description","Описание YouTube"),("comment","Первый комментарий YouTube")]:
   send("sendMessage",chat,{"text":label+"\n"+heading+":\n"+pub[key]});receipts.append(key)
  for i,path in enumerate(files[1:],1):
   send("sendDocument",chat,{"document":path,"caption":label+" / обложка "+str(i)});receipts.append("cover_"+str(i))
 print("Confirmed elements:",len(receipts),"of",7*len(ids))
except Exception:
 try:notify(label+" — доставка неполная; подтверждено элементов: "+str(len(receipts))+"/"+str(7*len(ids))+". Проверь запуск перед повторной отправкой. "+run_url)
 except Exception:pass
 raise SystemExit("Telegram package incomplete")
