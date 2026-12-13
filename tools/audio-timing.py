"""Make short timing references for decoders that retain MP3 encoder delay or padding."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

root=Path(__file__).resolve().parents[1]/'assets/audio'
timing={}
for path in sorted(root.rglob('*.mp3')):
    with sf.SoundFile(path) as f:
        rate=f.samplerate
        frames=len(f)
        x=f.read(rate//2,dtype='float32',always_2d=True)[:,0]
    # 96 scattered samples spanning 26-52 ms, max-energy window in the first
    # half second. A decoder can locate this even if it has inserted silence.
    stride=13
    starts=range(317,len(x)-96*stride,256)
    a=max(starts,key=lambda k:np.std(x[k:k+96*stride:stride]))
    take=x[a:a+96*stride:stride]
    index=(take/np.max(abs(take))*126).round().astype(int).tolist()
    key=path.relative_to(root).with_suffix('').as_posix()
    timing[key]=dict(rate=rate,frames=frames,start=a,stride=stride,wave=index)
print('Indexed',len(timing),'recordings')
(root/'timing.json').write_text(json.dumps(timing,separators=(',',':'))+'\n')
