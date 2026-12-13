"""Index original effects, with padding sufficient for cross-browser MP3 decoding."""
from pathlib import Path
import sys
import subprocess
import json
import soundfile as sf
import numpy as np

src=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'build'/'foley'/'export'
out=Path(__file__).resolve().parents[1]/'assets/audio/effects'
out.mkdir(parents=True,exist_ok=True)
sr=48000
gap=np.zeros((3456,2),dtype='float32')
index={}
takes=[gap]
cursor=len(gap)

def encode(path,data,quality):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-',
                    '-codec:a','libmp3lame','-q:a',str(quality),'-write_xing','1',str(path)],
                   input=data.astype('<f4',copy=False).tobytes(),check=True)
    check,rate=sf.read(path,dtype='float32',always_2d=True)
    assert rate==sr and len(data)==len(check),(path,len(check),len(data))
    return check

# Preserve the original 139 one-shot offsets, then append the stage cues.
waves=sorted(src.glob('*.wav'), key=lambda p: (p.stem.startswith('encore'),p.stem.startswith(('route','visit')),p.name))
assert len(waves)==171, f'Expected 163 effects and eight environments. Check {src}'
assert {p.stem for p in waves if p.stem.startswith('ambience')}=={'ambience'+str(i) for i in range(8)}
for p in waves:
    name=p.stem
    x,rate=sf.read(p,dtype='float32',always_2d=True)
    assert rate==sr and len(x)>0 and np.isfinite(x).all(),name
    if x.shape[1]==1:
        x=np.repeat(x,2,axis=1)
    if name.startswith('ambience'):
        assert len(x)==sr*18
        encode(out/(name+'.mp3'),x*.87,3)
        continue
    index[name]=[round(cursor/sr,7),round(len(x)/sr,7)]
    takes.extend([x*.87,gap])
    cursor+=len(x)+len(gap)

assert len(index)==163
bank=np.concatenate(takes)
check=encode(out/'bank.mp3',bank,0)
corr={}
for key,(start,duration) in index.items():
    a=round(start*sr)
    b=a+round(duration*sr)
    x,y=bank[a:b],check[a:b]
    corr[key]=(x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum())
    assert corr[key]>.94,(key,corr[key])
print(f'{len(index)} effects, {len(check)/sr:.2f}s. Lowest correlation {min(corr.values()):.5f} ({min(corr,key=corr.get)}). Peak {20*np.log10(abs(check).max()):.2f} dBFS')
(out/'index.json').write_text(json.dumps(index,indent=2)+'\n')
