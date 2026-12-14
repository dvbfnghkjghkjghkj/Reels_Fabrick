import pathlib,sys
# Adapt pinned upstream example; fail on source drift rather than silently misrender.
p=pathlib.Path(sys.argv[1])
s=p.read_text()
changes={
'int height=width*9/16;':'int height=width*16/9;',
'width%16':'width%2 || width%9',
'(2*(x+(offsets[k]+.5)/samples)-width)/height':'1.35*(2*(x+(offsets[k]+.5)/samples)-width)/width',
'1.-2*(y+(k+.5)/samples)/height':'1.35*(height-2*(y+(k+.5)/samples))/width',
}
for a,b in changes.items():
    if s.count(a)!=1: raise RuntimeError('Unexpected upstream source: '+a)
    s=s.replace(a,b)
p.write_text(s)
