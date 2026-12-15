import json,re,pathlib
p=pathlib.Path('nero-terminal-001')
words=json.loads(pathlib.Path('audio/words.json').read_text())
assert len(words)>40 and all(0<=w['s']<=w['e']<=62 for w in words)
# Match spoken milestones; preserve the original duration and audio.
patterns=[r'эксперимент|попробовал|решил|обычн',r'терминал|инструмент|команд',r'склад|панел|приложени',r'лимит|счётчик|счетчик|процент',r'собствен|кодекс|codex|nero|неро']
fallback=[12,22,36,47,55]
bounds=[0.]
for i,pat in enumerate(patterns):
    lo=max(bounds[-1]+3,fallback[i]-6)
    hi=min(58,fallback[i]+6)
    hits=[w['s'] for w in words if lo<=w['s']<=hi and re.search(pat,w['t'],re.I)]
    bounds.append(min(hits,key=lambda x:abs(x-fallback[i])) if hits else max(lo,fallback[i]))
bounds.append(60.7333333333)
assert all(a<b for a,b in zip(bounds,bounds[1:]))
(p/'public/timing.json').write_text(json.dumps({'words':words,'bounds':bounds},ensure_ascii=False))
(p/'bounds.txt').write_text(' '.join(map(str,bounds)))
print('Word timestamps:',len(words),'scene boundaries:',bounds)
