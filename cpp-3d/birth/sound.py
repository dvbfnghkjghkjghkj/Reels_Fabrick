import math, wave, array, random
random.seed(17)
sr=44100
buf=array.array('h')
for i in range(sr*10):
    t=i/sr
    env=min(1,t/.8,(10-t)/.8)
    base=.11*math.sin(2*math.pi*(48*t+1.5*t*t))+.065*math.sin(2*math.pi*96*t)
    swell=min(1,max(0,(t-3)/4))
    pad=swell*(.075*math.sin(2*math.pi*144*t+.25*math.sin(t*2))+.055*math.sin(2*math.pi*192*t)+.035*math.sin(2*math.pi*288*t))
    phase=(t*2.5)%1
    pulse=.11*math.exp(-phase*12)*math.sin(2*math.pi*(420*t+12*math.sin(t*.7)))
    click=.045*math.exp(-phase*20)*(random.random()*2-1)
    bloom=.11*math.exp(-((t-4.9)/.6)**2)*math.sin(2*math.pi*(80*t+3*t*t))
    v=env*(base+pad+pulse+click+bloom)
    buf.append(int(max(-1,min(1,v))*32767))
with wave.open('public/birth-sound.wav','wb') as f:
    f.setparams((1,2,sr,0,'NONE','not compressed'));f.writeframes(buf.tobytes())
