"""Write a tagged FLAC album with played endings, from the same studio masters.
Run after tools/music.py. Set SCORE_OUTPUT to change the source WAV directory.
"""
from pathlib import Path
import argparse
import subprocess
import tempfile
import zipfile
import numpy as np
import soundfile as sf
from music import songs, hadal
from studio import RATE, ROOT, OUTPUT, METER
from band import desk, brass

TAGS={
    'title':(116,'F1','Ab3 C4 Eb4 G4','F3 Ab3 C4 F4'),
    'menu':(116,'F1','Ab3 C4 Eb4 G4','Ab3 C4 Eb4 G4'),
    '0':(126,'E1','G3 B3 D4 F#4','E3 G4 B4 E5'),
    '1':(109,'D2','F3 A3 C4 E4',None),
    '2':(162,'F#1','A3 C#4 E4 G#4','F#3 A3 C#4 F#4'),
    '3':(152,'C2','Eb3 A3 D4 G4','C3 Eb4 G4 C5'),
    'win':(116,'F1','A3 C4 E4 G4','F3 A3 C4 F4'),
    'loss':(92,'F1','Ab3 C4 Eb4 G4',None),
    '4':(136,'A1','G#3 B3 C#4 E4','C#3 G#3 C#4 A4'),
    '5':(114,'G1','Bb3 D4 F4 A4',None),
    '6':(144,'C2','E3 Bb3 D4 A4','E3 Bb3 D4 C5'),
    '7':(174,'B1','D3 F#3 A3 C#4','D3 A3 D4 B4')
}
ORIGINAL=dict(zip(['title','menu','0','1','2','3','win','loss'],
                  ['Theme','Team select','Sunset Line','Moonfall','Neon Ward','Titan Falls','Victory','Continue']))
ROUTES={'4':'Cloud Express','5':'Hadal Lift','6':'Furnace Rush','7':'Orbit Break'}
NOTES="""RIFT RIOT
Original Soundtrack

Music from the three-on-three arcade fighter.
Vocal: CHiAKi (DiffSinger)
https://chiaki.ch/en/character/chiaki

This edition pairs each game arrangement with a new ending played by the same
instrument section. The stage themes follow the four arenas in circuit order.
Stereo, 44.1 kHz, 16-bit FLAC.

"""
ROUTE_NOTES="""RIFT RIOT
Living Arenas

Four instrumentals from the moving stages of Rift Riot.
Each uses the full game arrangement and an ending written for this release.

Listen for the answering horns on the sky railway, the clarinet way down in
the trench and the rhythm guitar behind the brass in the steel works.
The last departure runs at 174 beats per minute, all the way to the rings.

Stereo, 44.1 kHz, 16-bit FLAC.

"""
def ending(key):
    bpm,root,chord,horns=TAGS[key]
    s=desk(bpm,4,82+list(TAGS).index(key))
    if horns:
        length=5 if key in ('title','2','3','6') else 8.8
        if key in ('3','6','win'):
            brass(s,16,horns,1.92,103)
            brass(s,19,horns,1.58,100)
            s.drums(1,38,'0 3',103,lane='snare')
            s.note('bass',16,root,2.52,103)
            s.note('bass',19,root,1.78,99)
            pos=22
        else:
            pos=16
        s.note('drums',pos,36,1,117,lane='kick')
        s.note('drums',pos,49,1,108,lane='cym')
        s.note('drums',pos,38,1,109,lane='snare')
        brass(s,pos,horns,length,105,fall=key in ('title','0','2','3','6'),bend=key=='menu')
        s.note('bass',pos,root,length+1,110,gain=2.1)
        s.chord('rhodes',pos,chord,length+1.2,98,.008,gain=1)
        s.chord('piano',pos,chord,length+2,100,.011,gain=2)
        s.chord('strat',pos,chord,length*.48,105,.009,gain=1.8)
        if key=='menu':
            s.line('sax',1,'0:C5/1.78 2:Ab4/1.54 4:F4/5.7~',98)
        if key=='2':
            s.line('strat',1,'0:F#4/5.66~v',104,lane='solo')
        if key=='win':
            s.line('flute',1,'0:A4 3:C5 6:F5/6.7~',100)
        if key=='4':
            s.line('sax',1,'0:A4/2.3 3:B4/.83 4:C#5/1.56 6:E5/5.8~',98)
        if key=='7':
            s.line('piano',1,'1:B4 3:D5 5:F#5 7:A5 9:C#6 11:B5/6.3',87,lane='solo')
    else:
        s.note('jazz',16,root,10.5,106,gain=2.4)
        s.note('drums',16,36,1,94,lane='kick')
        s.note('drums',16,57,1,77,lane='cym')
        s.chord('piano',16,chord,12,88,.023,gain=2)
        s.chord('acoustic',16,chord,9,83,.013,gain=1.7)
        s.chord('rhodes',16,chord,11,85,.017,gain=2)
        if key=='1':
            s.line('flute',1,'0:D5/5.6~',94)
            s.line('piano',1,'2:A4 3:C5 4:E5/2 6:A5/5.78',81,lane='solo')
        elif key=='5':
            hadal.clarinet(s)
            s.line('clarinet',1,'0:D5/2.28 3:Bb4/1.57 5:A4/.91 6:G4/6.7~',90)
            s.line('piano',1,'3:D5 5:F5 7:A5 9:G5/5.7',80,lane='solo')
        else:
            s.line('sax',1,'0:F4/6.4^~',94)
            s.line('piano',1,'4:C5/2.48 7:Eb5/2.2 10:F5/4.3',78,lane='solo')
    x=s.render(target=-16.1)
    n=round(16*s.tick*RATE)
    before=round(.112*RATE)
    end=round((3.5 if key in ('1','loss','win','5') else 2.76)*RATE)
    return x[n-before:n+end].copy(),before


def release(key):
    song,r=sf.read(OUTPUT/(key+'.wav'),dtype='float32',always_2d=True)
    assert r==RATE
    coda,overlap=ending(key)
    # Fade out any pickup into the loop and retain the coda's natural attack.
    song[-overlap:]*=np.cos(np.linspace(0,np.pi/2,overlap))[:,None]
    song[-overlap:]+=coda[:overlap]
    x=np.concatenate((song,coda[overlap:]))
    x[:256]*=np.linspace(0,1,256)[:,None]
    x[-RATE//2:]*=np.cos(np.linspace(0,np.pi/2,RATE//2))[:,None]
    assert np.max(abs(x))<.98
    rng=np.random.default_rng(593)
    x+=(rng.random(x.shape,dtype='float32')-rng.random(x.shape,dtype='float32'))/65536
    return x


def build(routes=False):
    selection=ROUTES if routes else ORIGINAL
    album='Living Arenas' if routes else 'Original Soundtrack'
    title='Rift Riot - '+album
    notes=ROUTE_NOTES if routes else NOTES
    lines=[]
    with tempfile.TemporaryDirectory() as tmp:
        files=[]
        for i,(key,scene) in enumerate(selection.items()):
            label=songs[key][0]
            artist='Rift Riot feat. CHiAKi' if key in ('title','menu','win') else 'Rift Riot'
            x=release(key)
            tag=f'{i+1:02d}  {label}'
            path=Path(tmp)/(tag+'.flac')
            sf.write(path,x,RATE,subtype='PCM_16')
            tags={'TITLE':label,'TRACKNUMBER':str(i+1),'TRACKTOTAL':str(len(selection)),'ALBUMARTIST':'Rift Riot',
                  'ARTIST':artist,'ALBUM':'Rift Riot ('+album+')','GENRE':'Soundtrack',
                  'COMMENT':scene,'BPM':str(TAGS[key][0])}
            subprocess.run(['metaflac','--import-picture-from='+str(ROOT/'assets/logo.png'),
                            *['--set-tag='+k+'='+v for k,v in tags.items()],str(path)],check=True)
            subprocess.run(['flac','--silent','--test',str(path)],check=True)
            length=round(len(x)/RATE)
            lines.append(f'{tag}   /   {scene}   {length//60}:{length%60:02d}')
            print(lines[-1],round(METER.integrated_loudness(x),2),'LUFS',flush=True)
            files.append(path)
        with zipfile.ZipFile(ROOT/(title+'.zip'),'w') as z:
            for f in files:z.write(f,title+'/'+f.name)
            z.writestr(title+'/Liner Notes.txt',notes+'\n'.join(lines)+'\n')
            z.writestr(title+'/Rift Riot.m3u8','#EXTM3U\n'+'\n'.join(p.name for p in files)+'\n')
    return ROOT/(title+'.zip')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--routes',action='store_true',help='Build the four-track Living Arenas EP')
    print(build(parser.parse_args().routes))
