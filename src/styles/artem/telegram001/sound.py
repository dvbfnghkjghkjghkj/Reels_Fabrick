import numpy as np
from scipy.io.wavfile import write,read
from scipy.signal import resample_poly
import json,math
nom,sec=np.array(json.loads(open("timing.ts").read().split("cues=")[1])).T
duration=math.ceil(sec[-1]*30)/30
def at(t):return np.interp(t,nom,sec)
r=48000
mix=np.zeros(int(duration*r)); rng=np.random.default_rng(42)
def note(at,f,d,g,slide=0,noise=0,pan=0):
 i=int(at*r);t=np.arange(min(len(mix)-i,int(r*d)))/r
 if i>=len(mix) or not len(t):return
 phase=6.283185*(f*t+slide*t*t/2)
 mix[i:i+len(t)]+=g*(np.sin(phase)+.17*np.sin(phase*2)+noise*rng.normal(size=len(t)))*np.minimum(t*340,1)*np.exp(-5*t/d)*np.minimum((d-t)*80,1)
for k in range(int(duration/2)+1):
 root=[48,55,50,53][k%4]
 hz=lambda n:440*2**((n-69)/12)
 for j in [0,1.5,2.5]:
  note(k*2+j*.5,hz(root-12),.64,.053)
  note(k*2+j*.5,111,.17,.047,-530)
 for j in [.5,2,3.5]:
  for n in [12,19,28 if root!=47 else 27]:note(k*2+j*.5,hz(root+n),.44,.010)
 for j in range(8):note(k*2+j*.25,0,.068,.006 if j%2 else .002,noise=1)
note(at(.73),185,.27,.055,180,.32)
for t in [1.18,1.93,2.7]:note(at(t),116,.12,.07,-350,.22)
for t in [4.71,6.93,8.48,9.52,16.18,20.06,25.69,30.23,33.48]:note(at(t),532,.125,.035,550,.13)
for t in [14.03,14.67,15.31,15.95,20.23,20.96,21.69,22.42,23.15]:
 for f in [1090,1625]:note(at(t),f,.21,.028,5,.05)
note(at(23.47),428,.35,.025,740,.2)
for t in [27,28,29,34.2,35.14]:note(at(t),820,.07,.046,-1240,.4)
for t,f in [(36.28,784),(36.41,1046),(43.48,659),(43.67,784)]:note(at(t),f,.49,.038)
for t in [39.34,39.58,39.82]:note(at(t),300,.06,.05,-750,.65)
note(at(43.27),145,.16,.09,-340,.4)
mix[-r:]*=np.linspace(1,0,r)
write('bed.wav',r,(mix*32767).astype('int16'))
