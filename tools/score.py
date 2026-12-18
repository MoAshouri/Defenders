"""Original 120 bpm score. Render with libfluidsynth, TimGM6mb, numpy and scipy.
Usage: python tools/score.py [trailer] (writes a stereo WAV to the current directory).
"""
import ctypes as C, ctypes.util, random, sys
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt
rate=44100
trailer='trailer' in sys.argv
rand=random.Random(243)
rng=np.random.default_rng(535)
fl=C.CDLL(ctypes.util.find_library('fluidsynth'))
P=C.c_void_p
I=C.c_int
def api(n,ret,*args):
 f=getattr(fl,n);f.argtypes=args;f.restype=ret;return f
settings=api('new_fluid_settings',P)()
synth=api('new_fluid_synth',P,P)(settings)
sf=api('fluid_synth_sfload',I,P,C.c_char_p,I)(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
assert sf>=0
api('fluid_synth_set_gain',None,P,C.c_float)(synth,.7)
on=api('fluid_synth_noteon',I,P,I,I,I)
off=api('fluid_synth_noteoff',I,P,I,I)
render=api('fluid_synth_write_float',I,P,I,P,I,I,P,I,I)
program=api('fluid_synth_program_select',I,P,I,I,I,I)
cc=api('fluid_synth_cc',I,P,I,I,I)
for ch,(inst,pan,level) in enumerate([(48,37,97),(60,73,109),(45,39,106),(46,88,102),(73,78,79),(42,49,100),(49,94,83),(47,60,122),(56,36,73),(0,64,100),(52,93,67),(68,36,82)]):
 program(synth,ch,sf,128 if ch==9 else 0,inst)
 cc(synth,ch,10,pan);cc(synth,ch,7,level);cc(synth,ch,91,36)
events=[]
def note(t,c,n,d,v):
 start=int(max(0,(t*.5+rand.uniform(-.009,.009))*rate))
 events.extend([(start,1,c,n,min(126,int(v+rand.uniform(-3,4)))),(start+int(d*.5*rate),0,c,n,0)])
# D minor, Dorian lift. The answering figure returns in the horn choir.
chords=[(38,53,57,62),(34,53,58,62),(41,53,57,60),(36,52,55,60),(38,50,53,57),(34,50,53,58),(31,50,55,58),(33,52,57,61)]
lead=[[(62,.7),(65,.24),(69,1.35),(67,.45),(65,1.1)],[(62,1.5),(58,.5),(60,.9),(62,.9)],[(65,.45),(67,.45),(69,1.35),(72,.5),(69,1.1)],[(67,2.4),(64,.5),(60,1)],[(62,.7),(65,.25),(69,1),(74,1.8)],[(72,1.4),(70,.5),(69,1),(65,.9)],[(67,.45),(69,.45),(70,1.35),(69,.45),(67,1.1)],[(64,1.5),(61,.5),(57,1.8)]]
bars=16 if trailer else 48
for b in range(bars):
 t=b*4;idx=b%8;act=b//8;big=trailer or act in [2,4,5]
 end=trailer and b==15
 if end:idx=0
 root,a,z,h=chords[idx]
 for nn in (a,z,h):
  note(t,0,nn,3.8,61 if big else 42)
  if b>=4:note(t+.08,6,nn+12,3.85,43 if big else 31)
  if big and act%2:note(t,10,nn,3.9,48)
 for j in range(8 if not end else 1):
  note(t+j*.5,5,root+(0,12,7,12)[j%4],.34 if not end else 3.6,(85 if big else 53)-(j%2)*18)
  val=(a,z,h,z,a,h,z,h)[j]
  note(t+j*.5,2,val,.26,68 if big else 56)
  if j%2==0:note(t+j*.5,3,val+12,.92,53)
 if not end:
  voice=1 if big else 4 if act%2==0 else 11
  pos=0
  for nt,d in lead[idx]:
   note(t+pos,voice,nt+(12 if voice==4 else 0),d*.96,93 if big else 76)
   if big and act%2:note(t+pos+.02,8,nt+12,d*.87,69)
   if act in (3,5) and d>1:note(t+pos+.6,3,nt+12,.38,68)
   pos+=d
 else:
  for nn in (50,57,62,74):note(t,1,nn,3.6,100)
 for j in ([0] if end else ([0,1.5,2,3.5] if big else [0,2.5])):
  note(t+j,7,root+12,.32,101 if big else 57)
  note(t+j,9,36,.4,100 if big else 65)
 if big:
  if b%4==0 or end:note(t,9,49,2,90)
  if not end:
   for j in [1,3]:note(t+j,9,38,.22,86)
   for j in range(8):note(t+j*.5,9,42,.14,46+(j%2)*9)
   if idx in [3,7,6]:
    for j in range(6):note(t+3+j/6,9,38,.11,53+j*9)
length=int((bars*2+2)*rate)
data=np.zeros((length,2),np.float32)
pos=0
for frame,status,c,n,v in sorted(events)+[(length,0,0,0,0)]:
 if frame>pos:
  ptr=data.ctypes.data+pos*8
  render(synth,frame-pos,ptr,0,2,ptr,1,2)
  pos=frame
 if status:on(synth,c,n,v)
 else:off(synth,c,n)
def impact(t,vol):
 u=np.arange(rate*1.1)/rate
 samples=vol*(np.sin(2*np.pi*(44*u+2.6*(1-np.exp(-u*30))))*np.exp(-5*u)+rng.standard_normal(len(u))*.25*np.exp(-25*u))
 i=int(t*rate);data[i:i+len(u)]+=samples[:,None]
def sweep(t,v):
 n=int(rate*.45);i=int(t*rate)-n
 snd=sosfilt(butter(3,[390,2700],fs=rate,btype='band',output='sos'),rng.standard_normal((n,2)),axis=0)
 data[i:i+n]+=snd*np.linspace(0,v,n)[:,None]**2
if trailer:
 for j in [0,4,8,12,16,20,24,28,30]:
  if j:sweep(j,.65)
  impact(j,.61)
 for j in [6.25,10,13.7,18.3,25.25,26.8]:impact(j,.33)
else:
 for b in range(16,44,4):impact(b*2,.24)
data=data[:bars*2*rate]
fade=int((1.1 if trailer else .4)*rate)
data[-fade:]*=np.linspace(1,0,fade)[:,None]
data[:900]*=np.linspace(0,1,900)[:,None]
data=.85*np.tanh(data*1.14)
write(('trailer' if trailer else 'score')+'.wav',rate,(data*32767).astype('<i2'))
