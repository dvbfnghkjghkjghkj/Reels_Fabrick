import math, random, wave, array, sys
# Original procedural score and sound effects; no samples or external recordings.
rate=24000; n=int(36*rate); mix=array.array('f',[0.0])*n
rng=random.Random(301)
def tone(at,dur,freq,amp,decay=4,slide=0,noise=0):
    start=round(at*rate); count=round(dur*rate)
    for i in range(count):
        j=start+i
        if not 0<=j<n: continue
        t=i/rate; a=min(1,t/.008)*min(1,(dur-t)/.025)*math.exp(-decay*t/max(dur,.01))
        phase=2*math.pi*(freq*t+slide*t*t/(2*max(dur,.01)))
        mix[j]+=amp*a*((1-noise)*(math.sin(phase)+.12*math.sin(2*phase))+noise*rng.uniform(-1,1))
# Understated bouncy original bed, sparse around the punchline.
for k in range(71):
    at=k*.50
    if 25.8<at<28.3 or 31.7<at<35.3: continue
    root=[130.81,146.83,110,123.47][(k//8)%4]
    tone(at,.27,root,.029,3)
    if k%2==0: tone(at+.24,.15,root*2,.014,4)
    if k%4==0: tone(at,.055,80,.021,5,noise=.3)
for at in [0,1.75,4.77,11.67,15.17,20.4,24.04,29.04,30.3]:
    for j,f in enumerate([520,660,880]): tone(at+j*.055,.18,f,.085,4)
for at in [9.84,17.65,18.75,22.97,25.82,32.23,34.62]:
    tone(at,.18,220,.093,3,slide=-100);tone(at,.085,125,.028,5,noise=.45)
for at in [3.1,12.74,24.81,28.3]:
    tone(at,.13,420,.042,3,slide=-320,noise=.65)
for at in [20.4]:
    for j,f in enumerate([392,494,587,784]): tone(at+j*.085,.23,f,.06,3)
for at in [6.96,7.46,7.96,15.75,16.25,16.75,17.25,17.75]:
    tone(at,.075,100,.045,4,noise=.55)
tone(35.35,.35,150,.065,4,slide=-70)
with wave.open(sys.argv[1],'wb') as w:
    w.setparams((1,2,rate,n,'NONE','not compressed'))
    w.writeframes(array.array('h',(round(max(-.95,min(.95,v))*32767) for v in mix)).tobytes())
