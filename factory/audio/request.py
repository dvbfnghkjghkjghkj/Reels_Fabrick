import os,json,re,subprocess
from pathlib import Path
p=os.environ.get('REQUEST_PATH','').strip()
if os.environ.get('EVENT')=='push':
    before=os.environ.get('BEFORE','')
    if before and set(before)!={'0'}:
        changed=subprocess.check_output(['git','diff','--name-only','--diff-filter=AM',before,'HEAD'],text=True).splitlines()
    else:changed=subprocess.check_output(['git','show','--format=','--name-only','HEAD'],text=True).splitlines()
    paths=[s for s in changed if re.fullmatch(r'factory/requests/[A-Z0-9_-]+\.json',s)]
    if len(paths)>1:raise SystemExit('One factory request per commit')
    p=paths[0] if paths else ''
if p:
    if not re.fullmatch(r'factory/requests/[A-Z0-9_-]+\.json',p):raise SystemExit('Invalid request path')
    r=json.loads(Path(p).read_text())
else:r={'episode':'FACTORY_SMOKE','language':'ru','source':'smoke'}
Path('factory-request.json').write_text(json.dumps(r))
