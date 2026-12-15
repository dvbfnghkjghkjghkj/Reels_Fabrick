import json,re,pathlib
root=pathlib.Path('.')
words=json.loads((root/'audio/words.json').read_text())
assert len(words)>20 and all(0<=w['s']<=w['e']<=46 for w in words)
# Match spoken concepts, preserving actual word-level timestamps.
anchors=[r'grok|грок',r'клиент|систем[ау]',r'публик|размест|браузер',r'язык|компьютер',r'создать|хочешь']
defaults=[7.5,15,24,33,40]
bounds=[0.]
for i,pat in enumerate(anchors):
    lo=max(bounds[-1]+2,defaults[i]-5)
    hi=min(43,defaults[i]+5)
    hits=[w['s'] for w in words if lo<=w['s']<=hi and re.search(pat,w['t'],re.I)]
    bounds.append(min(hits,key=lambda x:abs(x-defaults[i])) if hits else max(lo,defaults[i]))
bounds.append(45.1)
assert all(a<b for a,b in zip(bounds,bounds[1:]))
(root/'ai-news-004/public/timing.json').write_text(json.dumps({'words':words,'bounds':bounds},ensure_ascii=False))
(root/'ai-news-004/bounds.txt').write_text(' '.join(map(str,bounds)))
print('Word timestamps:',len(words),'scene boundaries:',bounds)
