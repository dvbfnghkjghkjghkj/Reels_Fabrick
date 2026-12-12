import math, random, wave, array, sys
# Original procedural score and sound effects; no samples or external recordings.
rate=24000; n=int(33.5*rate); mix=array.array('f',[0.0])*n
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
for k in range(65):
    at=k*.50
    if 20.5<at<23.2 or 29.0<at<32.0: continue
    root=[130.81,146.83,110,123.47][(k//8)%4]
    tone(at,.27,root,.029,3)
    if k%2==0: tone(at+.24,.15,root*2,.014,4)
    if k%4==0: tone(at,.055,80,.021,5,noise=.3)
for at in [0,1.3,2.96,8.89,9.32,9.8,20.0,22.79,24.18]:
    for j,f in enumerate([520,660,880]): tone(at+j*.055,.18,f,.085,4)
for at in [10.29,10.94,11.54,12.1,12.81,14.52,19.55,21.25,31.0]:
    tone(at,.18,220,.093,3,slide=-100);tone(at,.085,125,.028,5,noise=.45)
for at in [4.92,6.55,16.52,18.68,19.15,30.35]:
    tone(at,.13,420,.042,3,slide=-320,noise=.65)
for at in [25.66,29.07]:
    for j,f in enumerate([392,494,587,784]): tone(at+j*.085,.23,f,.06,3)
for at in [16.65,16.99,17.33,17.67,18.01]:
    tone(at,.075,100,.045,4,noise=.55)
tone(32.7,.35,150,.065,4,slide=-70)
with wave.open(sys.argv[1],'wb') as w:
    w.setparams((1,2,rate,n,'NONE','not compressed'))
    w.writeframes(array.array('h',(round(max(-.95,min(.95,v))*32767) for v in mix)).tobytes())
