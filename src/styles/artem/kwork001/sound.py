import numpy as np
from scipy.io.wavfile import write,read
from scipy.signal import resample_poly
r=48000
mix=np.zeros(int(40.5*r)); rng=np.random.default_rng(42)
def note(at,f,d,g,slide=0,noise=0,pan=0):
 i=int(at*r);t=np.arange(min(len(mix)-i,int(r*d)))/r
 if not len(t):return
 phase=6.283185*(f*t+slide*t*t/2)
 mix[i:i+len(t)]+=g*(np.sin(phase)+.17*np.sin(phase*2)+noise*rng.normal(size=len(t)))*np.minimum(t*340,1)*np.exp(-5*t/d)*np.minimum((d-t)*80,1)
for k in range(20):
 root=[50,45,47,43][k%4]
 hz=lambda n:440*2**((n-69)/12)
 for j in [0,1.5,2.5]:
  note(k*2+j*.5,hz(root-12),.64,.053)
  note(k*2+j*.5,111,.17,.047,-530)
 for j in [.5,2,3.5]:
  for n in [12,19,28 if root!=47 else 27]:note(k*2+j*.5,hz(root+n),.44,.010)
 for j in range(8):note(k*2+j*.25,0,.068,.006 if j%2 else .002,noise=1)
for a in [1.61,3.54,5.99,16.81,17.42,18.48,26.42,38.01]:
 note(a,230,.087,.11,-1200,.36);note(a+.06,428,.06,.05,30,.32)
for a in [4.8,6.8,21.8]:note(a,182,.24,.084,-500,.12)
for a in [9.56,13.32,21.48,27.88]:note(a,430,.43,.026,-810,.65)
for a in [15.05,23.16,29.52,35.65]:
 note(a,740,.35,.052);note(a+.115,1108,.45,.045)
note(37.99,494,.4,.05,-345);note(38.21,370,.6,.04,-118)
mix[-38400:]*=np.linspace(1,0,38400)
write('bed.wav',r,(mix*32767).astype('int16'))
