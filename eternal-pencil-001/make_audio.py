#!/usr/bin/env python3
import math,random,wave,struct
from pathlib import Path
SR=48000;DURATION=12.0;N=int(SR*DURATION);random.seed(41027)
def env(t,a,b,fade=.08):
 if t<a or t>b:return 0.0
 return min(1.0,(t-a)/fade,(b-t)/fade)
def click(t,at,freq,amp,decay):
 d=t-at
 if d<0 or d>.22:return 0.0
 return amp*math.exp(-d*decay)*(math.sin(2*math.pi*freq*d)+.32*math.sin(2*math.pi*freq*1.73*d))
out=Path("public/sound.wav");out.parent.mkdir(parents=True,exist_ok=True);lp=0.0;frames=[]
for i in range(N):
 t=i/SR;n=random.uniform(-1.0,1.0);lp+=.055*(n-lp);hp=n-lp
 chord=(220.00,277.18,329.63) if t<4 else ((196.00,246.94,293.66) if t<8 else (220.00,261.63,329.63))
 music=0.0
 for j,f in enumerate(chord):music+=.0075*math.sin(2*math.pi*f*t+j*.31)+.0022*math.sin(2*math.pi*(f*2.002)*t+j*.18)
 music*=.75+.25*math.sin(2*math.pi*.12*t)
 ni=int(t/.82);age=t-ni*.82;nf=(440.0,554.37,659.25,493.88)[ni%4]
 pluck=.010*math.exp(-age*5.2)*math.sin(2*math.pi*nf*age) if age<.55 else 0.0
 writing=0.0
 if .18<t<1.48:
  q=t-.18;pulse=.32+.68*abs(math.sin(2*math.pi*5.4*q));writing=(.023*lp+.035*hp)*pulse*env(t,.18,1.48,.10)
 rubbing=0.0
 if 2.02<t<4.78:
  q=t-2.02;pulse=.24+.76*abs(math.sin(2*math.pi*4.1*q));rubbing=(.047*lp+.027*hp)*pulse*env(t,2.02,4.78,.10)
 metal=click(t,5.22,1850,.075,36)+click(t,7.36,2260,.060,42)
 swish=0.0
 if 9.02<t<9.78:
  q=t-9.02;swish=(.012*lp+.012*hp)*math.sin(math.pi*q/.76)*env(t,9.02,9.78,.06)
 accent=click(t,9.05,660,.026,10);mono=music+pluck+writing+rubbing+metal+swish+accent
 left=max(-.92,min(.92,mono*(.98+.02*math.sin(2*math.pi*.17*t))))
 right=max(-.92,min(.92,mono*(.98+.02*math.cos(2*math.pi*.15*t))))
 frames.append(struct.pack("<hh",int(left*32767),int(right*32767)))
with wave.open(str(out),"wb") as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(b"".join(frames))
print(f"sound ready: {out} / {N} frames / {SR} Hz stereo")
