"""Cascada! — Titan Falls. Horn section, flute, tumbao and piano."""
from studio import midi, output
from band import desk, brass, kit, fill
TITLE='Cascada!'

# The last note of a bar anticipates the next harmony. Unison and octave
# figures alternate at the top of the montuno.
CHANGES={
    'c':('C2','G2','Eb3 G3 C4','G4','C4 Eb4'),
    'f':('F1','C2','Ab3 C4 F4','Ab4','C4 F4'),
    'g':('G1','D2','B3 D4 F4','G4','B3 F4'),
    'A':('Ab1','Eb2','G3 C4 Eb4','Ab4','C4 Eb4'),
    'e':('Eb2','Bb2','G3 Bb3 D4','G4','Bb3 Eb4'),
    'b':('Bb1','F2','Ab3 D4 F4','Bb4','D4 F4'),
    'd':('D2','Ab2','F3 Ab3 C4','F4','Ab3 D4'),
    'C':('C2','G2','E3 Bb3 D4','G4','Bb3 E4'),
    'D':('D2','A2','F#3 C4 E4','A4','C4 F#4'),
    'G':('G1','D2','F3 B3 Eb4','Ab4','B3 D4')
}
A='cgcCfAdg'
B='eAfbecdG'
C='cAcgcfcg'

def bandplay(s):
    prog=A+A+B+C+C+B+A
    for b,letter in enumerate(prog):
        section,j=divmod(b,8)
        bridge=section in [2,5]
        solo=section in [3,4]
        t=b*16
        n=prog[(b+1)%len(prog)]
        root,fifth,keys,upper,lower=CHANGES[letter]
        anticipation=CHANGES[n][0]
        # Alternate the 2 and 3 side of the clave.
        if not j%2:
            pattern=[(0,upper),(3,lower),(6,upper),(8,lower),(10,upper),(12,lower),(14,upper)]
        else:
            pattern=[(0,lower),(2,upper),(4,lower),(6,upper),(9,lower),(12,upper),(14,lower)]
        for d,voice in pattern:
            if section==3 and d not in [0,6,10,12]:
                continue
            v=voice.split() if ' ' in voice else [midi(voice),midi(voice)-12]
            s.chord('piano',t+d,v,1.56 if d in [0,6,12] else 1.28,
                    97 if voice==upper else 88,.004,offset=.007,jitter=.005,
                    gain=1.5 if section==4 else -.8 if section==3 else 0)
        if bridge:
            s.chord('strings',t,[midi(p)+12 for p in keys.split()],14.9,93,.015)
        for pos in ([0,6,12] if b%2==0 else [4,8,12]):
            s.chord('rhodes' if solo else 'acoustic',t+pos,keys,1.6 if not bridge else 2.31,
                    89,-.005 if pos==6 else .008,tilt=2,offset=-.006,
                    gain=.4 if solo else 1.5)
        if j in (0,4) or section in (0,1):
            s.note('bass',t,root,3.6,101)
        else:
            s.note('bass',t+2,midi(root)+12,1.69,89)
        if b%2:
            s.note('bass',t+4,root,1.57,86)
        s.note('bass',t+6,fifth,3.48 if b%2 else 3.74,97)
        s.note('bass',t+10,midi(root)+12,1.6,85)
        if j==7:
            s.line('bass',b,'12:G2 13:F2/.84 14:D2 15:B1/.72',92)
        else:
            s.note('bass',t+12,anticipation,5.16 if j not in (3,7) and section not in (0,1) else 3.4,104)
        s.breakbeat('conga',b,'Latin Day Conga 03' if section in (2,4,5) else 'Latin Day Conga 01',1,b%4)
        s.breakbeat('perc',b,'Latin Day Guiro 04',1,b%4,gain=-5)
        if not solo or section==4:
            s.breakbeat('aux',b,'Latin Day Bongo 05' if not bridge else 'Latin Day Bongo 07',1,b%2,gain=-3)
        if section!=3:
            s.breakbeat('groove',b,'Conga Bells Topper',.75 if j==7 else 1,b%2,gain=-2 if j%2==0 else -4)
        if section in [1,5,6]:
            s.breakbeat('hats',b,'Crispy Vintage Funk Break',.5 if j==7 else 1,b%2,gain=-2 if not bridge else -5)
        if section==3:
            s.drums(b,37,'0 6 12' if not j%2 else '4 8',92,lane='snare',gain=-4)
        else:
            s.drums(b,37,'0 6 12' if not j%2 else '4 8',99,lane='snare',gain=-1.4)
            s.drums(b,38,'4:-9 12' if j!=7 else '4',98,lane='snare',gain=-2.5)
        kit(s,b,'0 6:-5 10:-14 12:-6' if not bridge else '0 6:-7 8 12:-7',
            ride='0 2:-12 4 6:-12 8 10:-12 12 14:-12' if bridge else '',
            crash=57 if j==0 else 0,gain=-.5)
        if j==3:
            s.drums(b,48,'10:-8 11 12:-9',101,lane='kit')
            s.drums(b,47,'13 14',102,lane='kit')
            s.drums(b,43,'15',105,lane='kit')
        elif j==7:
            fill(s,b,[1,2,3,0,1,2,3][section],1)
        if j in (1,5):
            s.note('drums',t+12,53,1,95,lane='cym')

HOOK="""
0:G4/2.5! 3:C5/2.36 6:Eb5/2.75 10:G5/1.65 12:F5/2.3 15:Eb5/.87 |
0:D5/3.4~ 4:B4/1.46 6:D5/1.54 8:G4/3.62 12:B4/2.68^ |
0:C5/2.71 3:Eb5/2.55 6:G5/2.63 10:F5/1.55 12:Eb5/2.72 |
0:E5/3.64~ 4:C5/1.53 6:Bb4/2.59 10:G4/1.6 12:C5/2.1v |
0:Ab4/2.61 3:C5/2.42 6:F5/3.28~ 10:Eb5/1.76 12:C5/3.36 |
0:Eb5/1.66 2:F5/1.62 4:G5/2.49 7:F5/.75 8:Eb5/2.51 11:C5/2.44 14:Ab4/1.55 |
0:Bb4/1.8 2:Ab4/1.59 4:F4/2.69 8:Ab4/1.7 10:C5/1.56 12:F5/2.89 |
0:D5/3.5~ 4:B4/1.58 6:G4/2.42 10:B4/1.57 12:D5/2.79!v"""

RISE="""
0:G5/3.61~ 4:F5/1.57 6:Eb5/2.46 9:G5/1.7 12:Bb5/2.79 |
0:Ab5/3.6~ 4:G5/1.61 6:Eb5/2.79 10:C5/1.44 12:Ab4/3.43 |
0:C5/2.67 3:F5/2.41 6:Ab5/3.36 10:G5/1.6 12:F5/2.66 |
0:D5/3.56~ 4:Bb4/1.51 6:D5/2.23 9:F5/1.67 12:Ab5/2.58 |
0:G5/5.24~ 6:Eb5/1.5 8:F5/1.71 10:G5/1.61 12:Bb5/3.12 |
0:C6/2.54 3:Bb5/2.4 6:G5/2.41 9:Eb5/1.71 12:C5/2.92 |
0:D5/1.73 2:F5/1.8 4:Ab5/2.45 7:G5/.84 8:F5/2.48 11:D5/1.75 14:C5/1.48 |
0:B4/2.62 3:D5/2.53 6:F5/2.85 10:Ab5/1.71 12:G5/3.42~"""

SOLO="""
0:C5/1.83 2:Eb5/.91 3:G5/2.48 6:F5/2.43 9:Eb5/1.51 12:C5/2.67 |
0:Ab4/1.69 2:C5/1.62 4:Eb5/1.8 6:G5/2.68 9:Ab5/1.45 11:G5/.93 12:F5/1.75 14:Eb5/1.63 |
0:D5/2.72 3:Eb5/1.8 6:G5/1.6 8:Bb5/2.5 11:G5/2.3 14:Eb5/1.82 |
0:D5/1.53 2:B4/1.57 4:G4/1.61 6:F4/2.48 9:G4/1.56 11:B4/2.4 14:D5/1.57 |
0:Eb5/1.88 2:G5/1.69 4:C6/2.68 7:Bb5/.79 8:G5/2.62 11:Eb5/1.46 13:D5/.91 14:C5/1.45 |
0:Ab4/2.45 3:C5/1.64 6:F5/2.67 9:Ab5/1.64 12:C6/2.4 |
0:G5/1.7 2:F5/1.74 4:Eb5/2.52 7:C5/.86 8:Bb4/1.63 10:G4/1.49 12:Eb4/3.2 |
0:D4/1.6 2:G4/1.74 4:B4/1.64 6:D5/1.73 8:F5/1.58 10:D5/1.66 12:B4/2.34v"""


def build(cut=None):
    s=desk(152,56,935,.0039,cut)
    s.channel('conga',-4.5,-.18,1.05,95,13800,((320,-1.4,.7),(3100,1.2,.8)),sends={'room':-14})
    s.channel('hats',-6,.12,1,126,15300,sends={'drum':-18})
    s.tracks['bass'].update(gain=-2.35)
    s.tracks['trumpet'].update(gain=-10.55,p=-.18,lp=13400)
    s.tracks['bone'].update(gain=-10.2,p=.23)
    s.tracks['piano'].update(gain=-11.9,p=-.3)
    s.tracks['groove'].update(gain=-10.5,hp=165,lp=9200)
    s.tracks['flute'].update(gain=-5.17)
    s.tracks['snare'].update(gain=-5.2)
    s.tracks['perc'].update(gain=-11.6,lp=9400)
    s.tracks['aux'].update(gain=-9.7)
    s.tracks['conga'].update(gain=-3.6)
    bandplay(s)
    for b in [0,8,48]:
        s.line('trumpet',b,HOOK,105,gain=-.86 if b==8 else 0)
        if b!=8:
            for j in [0,2,4,6,7]:
                s.line('sax',b+j,HOOK.split('|')[j],96,-3.4,shift=-12)
        else:
            s.line('flute',b,HOOK,98,gain=-1.6)
        for j,v in enumerate(['C3 Eb4 G4','G3 D4 B4','C3 G4 Eb5','C3 E4 Bb4',
                              'F3 Ab4 C5','Ab3 C4 G4','D3 Ab3 F4','G3 B3 D4']):
            t=(b+j)*16
            s.note('bone',t,v.split()[0],2.41,104)
            if j%2:
                brass(s,t+4,v,1.39,97,-1.57)
                brass(s,t+10,v,1.72,98,-1.42)
                brass(s,t+12,v,2.05,111,-1.27,fall=j in [3,7])
            else:
                brass(s,t+3,v,1.84,94,-2)
                brass(s,t+6,v,1.67,105,-2.3)
        if b==48:
            s.line('flute',b,HOOK,96,-2.51)
    for b in [16,40]:
        s.line('flute',b,RISE,100)
        s.line('sax',b,RISE,97,-1.83,shift=-12)
        for j,v in enumerate(['G3 Bb3 D4 G4','Ab3 C4 Eb4','F3 C4 Ab4','Bb3 D4 F4',
                              'Eb3 Bb3 G4','C3 G3 Eb4','D3 Ab3 F4','G3 B3 D4']):
            t=(b+j)*16
            if j%2:
                brass(s,t+4,v,1.71,96,-1.6)
                brass(s,t+8,v,1.92,102,-1.15)
            else:
                brass(s,t,v,2.1,93,-1.2)
                brass(s,t+6,v,1.85,96,-1.24)
            if j==7:
                brass(s,t+12,v,2.27,112,fall=True)
        if b==40:
            for j in [0,2,3,4,7]:
                s.line('trumpet',b+j,RISE.split('|')[j],99,-3.27,shift=-12)
    s.line('piano',24,SOLO,99,lane='solo',gain=2.6)
    s.line('sax',32,SOLO,101,shift=-12)
    for b in [24,32]:
        for j,v in enumerate(['C3 G3 Eb4','Ab3 C4 G4','Eb3 G3 C4','G3 D4 B4',
                              'G3 C4 Eb4','F3 C4 Ab4','Eb3 Bb3 G4','B3 D4 G4']):
            if j%2:
                t=(b+j)*16
                brass(s,t+6,v,1.66,99,-1.7)
                brass(s,t+9,v,1.45,94,-2.5)
                brass(s,t+12,v,1.97,108,-1.2)
    return s

if __name__=='__main__':
    import sys
    n=int(sys.argv[1]) if len(sys.argv)>1 else None
    output('3',TITLE,build(n).render())
