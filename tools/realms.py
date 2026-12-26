"""Original looping movements for Reborn. From the project root run
python3 tools/realms.py. Requires the same TimGM6mb/FluidSynth setup as
score.py, plus ffmpeg. Each score is 16 bars at 120 BPM. The percussion
stem is synchronized with each battlefield at playback.
"""
import subprocess
from pathlib import Path
if len(__import__('sys').argv)==1:
 import sys
 for movement in range(12):
  subprocess.run([sys.executable,__file__,str(movement)],check=True)
 sys.exit()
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

idx=int(sys.argv[1])
# Title, tonic, scale, eight chords, signature phrase, lead, answering voice
scores=[
 ("crown",38,[0,2,3,5,7,9,10],[0,3,5,4,0,2,3,4],[0,2,4,7,6,4,3,2],60,68),
 ("jade",43,[0,2,4,7,9],[0,3,4,1,0,4,1,3],[2,3,4,5,7,6,4,3],77,46),
 ("dunes",38,[0,1,4,5,7,8,10],[0,1,0,5,3,1,3,0],[4,5,4,3,2,1,2,0],111,24),
 ("coral",41,[0,2,4,5,7,9,10],[0,4,5,3,1,4,3,0],[2,4,5,7,8,7,4,5],11,73),
 ("night",37,[0,2,3,5,7,8,11],[0,5,3,4,0,2,5,4],[7,6,4,2,1,2,3,1],71,8),
 ("sky",39,[0,2,4,6,7,9,11],[0,1,4,2,5,4,1,0],[0,4,7,8,9,7,6,4],73,52),
 ("siege",36,[0,1,3,5,6,8,10],[0,1,0,4,5,3,1,0],[0,7,6,4,3,1,2,0],61,60),
 ("drums",36,[0],[],[],0,0),
 ("abyss",36,[0,1,3,5,7,8,10],[0,1,0,4,5,3,1,0],[0,4,1,0,5,4,3,1],61,60),
 ("gears",40,[0,2,3,5,7,8,11],[0,4,1,5,2,3,4,0],[7,4,2,5,4,1,2,0],11,45),
 ("aether",41,[0,2,4,6,7,9,11],[0,2,4,1,5,3,4,0],[4,6,7,9,8,7,4,2],52,73),
 ("void",35,[0,1,3,5,6,8,11],[0,4,1,3,5,1,4,0],[7,1,3,5,2,1,4,0],71,14)]
title,tonic,scale,changes,theme,lead,answer=scores[idx]
program(synth,1,sf,0,lead);program(synth,4,sf,0,answer)
def pitch(degree):
 octaves,pos=divmod(degree,len(scale))
 return tonic+12*octaves+scale[pos]
bars=16
# A pickup bar and the previous cycle let instrument tails cross the loop point.
for b in range(-4,bars):
 t=(b+4)*4
 if idx in [6,7]:
  for beat in ([0,.75,2,2.5,3.5] if idx==6 else [0,1.5,2.5]):
   note(t+beat,9,36,.38,102 if beat==0 else 76)
   note(t+beat,9,41,.32,75)
  for beat in [1,3]:note(t+beat,9,38,.22,78)
  for j in range(8):note(t+.5*j,9,42,.14,39+(j%2)*15)
  if b%4==3:
   for j in range(6):note(t+3+j/6,9,47-j//2,.16,55+j*8)
  if b%8==0:note(t,9,49,1.2,68)
  if idx==7:continue
 root=changes[b%8]; dominant=idx in (6,8,11)
 base=pitch(root)
 chord=[pitch(root+j)+12 for j in ([0,1,3] if idx==1 else [0,2,4])]
 for n in chord:
  note(t,0,n,3.85,54 if dominant else 42)
  if idx in (4,5,6,10,11):note(t+.12,10,n+12,3.74,36)
 for j in range(8):
  if j%2==0 or dominant:
   note(t+.5*j,5,base+[0,12,7,12][j%4],.37 if dominant else .70,82 if dominant else 61)
  if j%2 or b%4!=3:
   note(t+j*.5,3 if idx!=6 else 2,chord[[0,2,1,2,0,1,2,1][(j+idx)%8]]+12,.44,53 if j%2 else 65)
 timing=[0,.75,1,1.5,2.5,3.5] if idx in (2,3,6,8,9) else [0,.5,1.5,2,2.5,3]
 for j,v in enumerate(timing):
  if j>2 and b%4==3:break
  degree=theme[(j+2*(b%4))%8]+(root if b%2 else 0)
  if b%4==3 and j==2:degree=root
  length=2.15 if b%4==3 and j==2 else (timing+[4])[j+1]-v
  note(t+v,1 if b%4<2 else 4,pitch(degree)+(12 if dominant else 24),length*.89,79 if j in (0,3) else 67)
  if b>=8 and j%2==0:note(t+v,2,pitch(degree)+12,.36,73)
 if idx>=8:
  for beat in ([0,.75,1.5,2,3.5] if idx==8 else [0,2.5] if idx==10 else [0,1.5,3]):
   note(t+beat,7,base+12,.28,76)
   note(t+beat,9,41 if idx in (8,11) else 53,.2,53)
  if idx==9:
   for j in range(8):note(t+j*.5,9,76+j%2,.13,42+12*(j%3==0))
  if b%4==3:
   for j in range(4):note(t+3+j*.25,8,pitch(theme[j]+7),.23,61+j*6)
 if b%4==0:note(t,9,81,.5,48)
length=int((bars*2+10)*rate)
data=np.zeros((length,2),np.float32)
pos=0
for frame,status,c,n,v in sorted(events)+[(length,0,0,0,0)]:
 if frame>pos:
  ptr=data.ctypes.data+pos*8
  render(synth,frame-pos,ptr,0,2,ptr,1,2)
  pos=frame
 if status:on(synth,c,n,v)
 else:off(synth,c,n)

data=data[8*rate:40*rate]
data=np.tanh(data*min(4.5,.105/max(.001,np.sqrt(np.mean(data**2)))))*.86
data[:220]*=np.linspace(0,1,220)[:,None];data[-220:]*=np.linspace(1,0,220)[:,None]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(rate),"-ac","2","-i","pipe:0","-ar","32000","-c:a","libvorbis","-q:a","2",f"app/assets/{title}.ogg"],input=data.astype("<f4").tobytes(),check=True)
print(title,round(float(np.max(abs(data))),3),flush=True)
