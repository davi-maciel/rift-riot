"""Build the short stereo cast sampler from the shipped album and sound banks."""
from pathlib import Path
import io
import json
import subprocess
import tempfile
from zipfile import ZipFile
import numpy as np
import soundfile as sf
import soxr
from scipy.signal import butter,sosfilt
from music import songs
from studio import ROOT, RATE, db, glue, METER

def frames(t):
    return round(t*RATE)


def samples(bank):
    folder=ROOT/'assets'/'audio'/bank
    data,r=sf.read(folder/'bank.mp3',dtype='float32',always_2d=True)
    out={}
    for key,(offset,length) in json.loads((folder/'index.json').read_text()).items():
        x=data[round(r*offset):round(r*(offset+length))]
        out[key]=soxr.resample(x,r,RATE)
    return out


def build():
    fx=samples('effects')
    voices=samples('voices')
    bed,cast,sounds=[np.zeros((frames(65),2),dtype='float32') for _ in range(3)]
    ducks=np.ones(len(bed),dtype='float32')
    clock=0.
    album=ZipFile(ROOT/'Rift Riot - Original Soundtrack.zip')
    tracks=[name for name in album.namelist() if name.endswith('.flac')]
    def add(bus,x,at,gain=0,side=0):
        start=frames(at)
        bus[start:start+len(x)]+=x*db(gain)*np.sqrt([1-side,1+side])

    def back(name,bpm,bars,begin=0,level=-4.6):
        nonlocal clock
        number=list(songs).index(name)
        x,r=sf.read(io.BytesIO(album.read(tracks[number])),dtype='float32')
        assert r==RATE
        quarter=60/bpm
        a=frames(begin*4*quarter)
        n=frames(bars*4*quarter)
        layer=x[a:a+n].copy()
        end=frames(.068)
        layer[-end:]*=np.cos(np.linspace(0,np.pi/2,end))[:,None]
        layer[:130]*=np.linspace(0,1,130)[:,None]
        here=clock
        add(bed,layer,here,level)
        print(f'{here:5.2f}  {songs[name][0]}',flush=True)
        clock+=bars*4*quarter
        if name=='win':
            # Join the dedicated record ending on its own downbeat.
            tail=x[frames(16*4*quarter-.091):]
            add(bed,tail,clock-.091,level+1)
            clock+=len(tail)/r-.091
        return lambda beat:here+beat*quarter

    def speak(name,at,side=0,trim=0):
        x=voices[name]
        if name.startswith(('hex.','rook.')):trim+=1.1
        add(cast,x,at,trim,side)
        # Brief, filtered reflections bounce to the opposite speaker.
        y=sosfilt(butter(2,[270,4900],btype='bandpass',fs=RATE,output='sos'),x,axis=0)
        announced=name.startswith('ann.')
        for offset,p,g in [(.059,-.52,-17),(.113,.6,-19),(.2,-.32,-23)]:
            add(cast,y,at+offset,trim+g-(0 if announced else 3.5),p)
        a=max(0,frames(at-.048))
        through=frames(at)+len(x)
        env=np.r_[np.linspace(1,.716,frames(.09)),np.full(through-a-frames(.09),.716),
                  np.linspace(.716,1,frames(.225))]
        ducks[a:a+len(env)]=np.minimum(ducks[a:a+len(env)],env)

    def effect(name,at,level,side=0):
        add(sounds,fx[name],at,level,side)

    t=back('title',116,2)
    speak('ann.title',t(.16))
    effect('select',t(3.5),-12)
    speak('ann.select',t(4))
    t=back('menu',116,4,16,-3.5)
    speak('ann.ready',t(12.5),trim=-.5)
    speak('ann.fight',t(14.59))
    effect('fight',t(14.61),-8)

    # An entrance and a signature attack for every fighter. Give the reply
    # its own side of the stage and let each last release tail into the cut.
    pairs=[
        ('0',126,4,'kairo.pick','nyx.pick','nova','zero'),
        ('1',109,4,'hex.intro','akari.last','eclipse','sun'),
        ('2',162,6,'brass.pick','volt.pick','piston','live'),
        ('3',152,6,'rook.pick','zuri.intro','king','tempo'),
    ]
    for song,bpm,n,left,right,s1,s2 in pairs:
        t=back(song,bpm,n)
        grid=(.75,4.17,7.33,11.55) if n==4 else (1.45,6,11,17.2)
        for j,(entry,special) in enumerate([(left,s1),(right,s2)]):
            p=(-1 if not j else 1)
            a=t(grid[j])
            effect('tag' if j==0 else 'tag2',a-.093,-14,p*.48)
            speak(entry,a,p*.3)
            h=t(grid[2+j])
            role=entry.split('.')[0]
            call=role+'.'+special
            effect('hyper',h-.213,-12,p*.38)
            speak(call,h,p*.34,.52)
            effect('move_'+special,h+max(.61,len(voices[call])/RATE-.306),-7.6,p*.53)

    t=back('win',116,4,0,-3.86)
    speak('ann.combo4',t(1),trim=.15)
    album.close()
    mix=(bed*ducks[:,None]+cast+sounds)[:frames(clock)]
    mix[-frames(.24):]*=np.cos(np.linspace(0,np.pi/2,frames(.24)))[:,None]
    return glue(mix,-14.3)


if __name__=='__main__':
    x=build()
    print(f'{len(x)/RATE:.3f}s, {METER.integrated_loudness(x):.1f} LUFS')
    with tempfile.TemporaryDirectory() as temp:
        path=Path(temp)/'cast.wav'
        sf.write(path,x,RATE,subtype='PCM_24')
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(path),'-i',str(ROOT/'assets/logo.png'),
            '-map','0:a:0','-map','1:v:0','-c:a','libmp3lame','-q:a','0','-c:v','copy','-disposition:v','attached_pic',
            '-id3v2_version','3','-metadata','title=Roll Call','-metadata','artist=Rift Riot feat. CHiAKi',
            '-metadata','album=Rift Riot','-metadata','comment=Cast and music sampler. Vocal: CHiAKi (DiffSinger).',
            str(ROOT/'docs'/'Roll Call.mp3')],check=True)
