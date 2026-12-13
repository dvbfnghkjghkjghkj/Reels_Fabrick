import math, random, wave, array, sys
# Original procedural score and sound effects; no samples or external recordings.
rate=24000; n=int(39*rate); mix=array.array('f',[0.0])*n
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
for k in range(77):
    at=k*.50
    if 25.0<at<27.8 or 29.5<at<33.2 or 35.0<at<38.0: continue
    root=[130.81,146.83,110,123.47][(k//8)%4]
    tone(at,.27,root,.029,3)
    if k%2==0: tone(at+.24,.15,root*2,.014,4)
    if k%4==0: tone(at,.055,80,.021,5,noise=.3)
for at in [0,1.2,2.6,4.31,7.22,23.5,28.31,33.75]:
    for j,f in enumerate([520,660,880]): tone(at+j*.055,.18,f,.085,4)
for at in [8.09,9.5,14.15,15.61,16.4,17.2,18.3,19.3,20.3,25.27,26.35,35.73]:
    tone(at,.18,220,.093,3,slide=-100);tone(at,.085,125,.028,5,noise=.45)
for at in [11.51,12.99,21.38,31.92]:
    tone(at,.13,420,.042,3,slide=-320,noise=.65)
for at in [22.4]:
    for j,f in enumerate([392,494,587,784]): tone(at+j*.085,.23,f,.06,3)
for at in [15.75,16.05,16.55,16.85,17.35,17.65,21.50,21.80]:
    tone(at,.075,100,.045,4,noise=.55)
tone(37.8,.35,150,.065,4,slide=-70)
with wave.open(sys.argv[1],'wb') as w:
    w.setparams((1,2,rate,n,'NONE','not compressed'))
    w.writeframes(array.array('h',(round(max(-.95,min(.95,v))*32767) for v in mix)).tobytes())
