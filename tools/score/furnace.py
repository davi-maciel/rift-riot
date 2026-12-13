"""Redline Boogie. A horn-band rally in C, played behind the beat."""
import pedalboard as pb
from band import desk, kit, fill, funk
from arrange import bassline, comp, accent

TITLE='Redline Boogie'
CHANGES={
    'c':('E3 Bb3 D4 A4','Bb3 D4 E4 G4','E3 Bb3 D4 G4','C2','dom'),
    'f':('Eb3 A3 C4 G4','A3 C4 Eb4 G4','Eb3 A3 Eb4 A4','F1','dom'),
    'g':('F3 B3 E4 A4','B3 D4 F4 A4','F3 B3 E4 B4','G1','dom'),
    'a':('G3 C#4 E4 Bb4','C#4 E4 G4 Bb4','G3 C#4 E4 Bb4','A1','dom'),
    'd':('F3 A3 C4 E4','C4 E4 F4 A4','F3 C4 F4 A4','D2','min'),
    'b':('D3 Ab3 C4 G4','Ab3 C4 D4 F4','D3 Ab3 D4 F4','Bb1','dom'),
    'e':('G3 Bb3 Db4 F4','Bb3 Db4 F4 G4','G3 Db4 F4 Bb4','Eb2','dom'),
    'A':('C4 Eb4 G4 Bb4','C4 Eb4 G4 Bb4','C3 G3 Eb4 Bb4','Ab1','maj'),
    'D':('F#3 C4 E4 A4','C4 E4 F#4 A4','F#3 C4 E4 A4','D2','dom'),
    'h':('B3 D4 F4 Ab4','D4 F4 Ab4 B4','F3 B3 D4 Ab4','B1','dim')
}
RIFF="""
0:C4/1.41! 2:G4/1.32 4:Bb4/2.24^ 7:G4/.81 8:F4/1.61 10:Eb4/.9 11:E4/1.74 14:C4/1.6 |
0:A3/2.43 3:C4/.98 4:Eb4/1.66 6:F4/2.88^~ 10:C4/1.64 12:A3/2.87v |
0:C4/1.45 2:G4/1.45 4:Bb4/2.35^ 7:G4/.8 8:C5/1.56! 10:Bb4/1.64 12:G4/2.6~ |
0:E4/2.58 3:G4/1.66 6:C5/2.71!v |
0:A4/1.66 2:Bb4/1.38 4:C5/2.78^~ 7:Eb5/.76 8:C5/1.78 10:A4/1.69 12:F4/2.43 |
0:Ab4/1.74 2:F4/1.73 4:D4/1.82 6:Bb3/3.68~ 11:D4/.81 12:F4/1.62 14:Ab4/1.53 |
0:G4/2.6~ 3:Bb4/.82 4:C5/1.62 6:Eb5/2.86^ 10:E5/1.57! 12:C5/1.52 14:G4/1.49 |
0:E4/1.68 2:C#4/1.7 4:Bb3/2.75 7:A3/.84 8:C#4/3.42v
"""
REPLY="""
0:D4/1.71 2:E4/1.73 4:F4/2.81 7:A4/.78 8:C5/2.98~ 12:F4/1.72 14:A4/1.41 |
0:B4/2.54 3:A4/.95 4:G4/2.23 7:F4/.8 8:D4/3.51~ 12:B3/1.61 14:D4/1.72 |
0:E4/1.52 2:G4/1.71 4:C5/2.44^ 7:Bb4/.8 8:G4/1.59 10:E4/2.81 14:Bb4/1.31 |
0:A4/2.68 3:E4/.84 4:G4/1.58 6:Bb4/2.73 9:C#5/.84 10:E5/2.73v |
0:F5/2.21~ 3:E5/.8 4:D5/1.71 6:A4/2.89 10:F4/1.73 12:A4/1.61 14:C5/1.68 |
0:D5/2.7 3:C5/.79 4:Ab4/1.5 6:F4/1.62 8:Eb4/1.5 10:D4/3.92~ |
0:E4/1.69 2:G4/1.68 4:Bb4/1.68 6:C5/2.65~ 10:G4/1.66 12:E4/1.47 14:G4/1.59 |
0:B4/1.79 2:D5/1.53 4:F5/1.66 6:D5/2.87 10:B4/2.28v
"""
STACKS="""
0:Eb5/4.71~ 6:C5/1.86 8:G4/3.51~ 12:Bb4/1.51 14:C5/1.64 |
0:D5/2.55 3:B4/1.8 5:G4/.79 6:A4/2.84 10:B4/1.76 12:D5/3.61 |
0:F5/1.49 2:G5/1.62 4:Bb5/4.81~ 9:Ab5/.8 10:G5/1.65 12:Eb5/2.52 |
0:C5/1.52 2:A4/1.69 4:F#4/1.79 6:A4/2.7 10:C5/1.66 12:D5/1.49 14:E5/1.64 |
0:F5/4.41~ 5:D5/.83 6:C5/2.47 9:A4/.75 10:F4/2.88 14:A4/1.45 |
0:Ab4/1.57 2:B4/1.42 4:D5/2.64 8:F5/2.83! 12:Ab4/1.42 14:F4/1.72 |
0:E4/2.74 3:G4/.8 4:Bb4/1.71 6:C5/3.36 10:E5/1.58 12:Bb4/1.62 14:G4/1.57 |
0:F4/1.86 2:D4/1.72 4:B3/1.71 6:D4/2.71 10:G4/3.1v
"""
RUN="""
0:C4/.8 1:Eb4/.8 2:E4/.72 3:G4/.8 4:Bb4/1.86 6:C5/3.83^~ 10:G4/1.47 12:E4/1.73 14:C4/1.47 |
0:F4/1.47 2:A4/1.6 4:C5/.85 5:Eb5/.71 6:F5/2.95 10:C5/1.56 12:A4/1.69 14:Eb4/1.61 |
0:E4/1.5 2:G4/.81 3:Bb4/.82 4:C5/1.68 6:Eb5/2.41^ 9:E5/.78 10:G5/1.57 12:C5/1.61 14:Bb4/1.59 |
0:G4/2.38 3:E4/.8 4:Eb4/.84 5:C4/.9 6:G3/2.87v |
0:C4/1.72 2:Eb4/.76 3:F4/.85 4:A4/1.64 6:Eb5/3.17~ 10:C5/1.67 12:A4/1.76 14:F4/1.55 |
0:D4/.88 1:F4/.78 2:Ab4/.74 3:Bb4/.74 4:D5/1.49 6:F5/2.71 9:D5/.8 10:Bb4/1.6 12:F4/3.64 |
0:G4/1.46 2:Bb4/1.51 4:D5/1.83 6:E5/3.35^ 10:G5/1.62 12:E5/1.79 14:G4/1.68 |
0:G4/1.5 2:Bb4/1.36 4:C#5/1.73 6:E5/2.6 10:C#5/2.41v
"""


def build(cut=None):
    s=desk(144,48,6074,.0147,cut)
    s.channel('amp',-8.1,-.1,.83,111,7100,((720,2,.8),(2200,-2,1.1)),
              (-18,3.1,16,91),{'plate':-14,'room':-14},(3,-16,.29),4.7,
              [pb.Distortion(drive_db=9.2)])
    s.tracks['bass'].update(gain=-3.1,amp=4.42)
    s.tracks['groove'].update(gain=-4.26,hp=73)
    s.tracks['organ'].update(gain=-13.2,p=.29)
    s.tracks['strat'].update(gain=-13.58)
    s.tracks['bone'].update(gain=-8.7)
    s.tracks['trumpet'].update(gain=-9.4)
    for b,key in enumerate('cfccfbca'+'dgcadbcg'+'cfccfbca'+'cfccfbca'+'AgeDdhcg'+'dgcadbcg'):
        t=b*16
        sec,i=divmod(b,8)
        piano,grip,voices,root,mode=CHANGES[key]
        stop=i==3 and sec in (0,2,3)
        end=i==7
        take=['Get Funky Break','Hard Funk Break','Upbeat Funk Break','Cowbell Funk Break','Heavy Toms Break','Get Funky Break'][sec]
        s.breakbeat('groove',b,take,.5 if stop else .75 if end else 1,i)
        if not stop:
            s.breakbeat('perc',b,'Rattle Snare Topper' if i%2 else 'Simple Snap Topper',
                        .75 if end else 1,i%2,gain=-4.2)
        if sec in (2,4,5):
            s.breakbeat('aux',b,'Conga Bells Topper',.5 if stop else 1,i,gain=-6)
        kit(s,b,'0 3 6' if stop else '0 6 8 11' if end else
            ['0 3:-5 6 8 10','0 6 8 11 14','0 3:-4 8 10 14','0 6 7:-6 10 12 14'][i%4],
            '4' if stop or end else '4 7:-37 12 14:-39',
            '0 2:-15 4 6:-4 8 10 12 14:-7' if not stop else '0 2 4 6',
            crash=49 if i==0 else 0)
        if end:
            fill(s,b,[1,2,0,3,2,3][sec],.2)
        if stop:
            s.drums(b,36,'10 13 15',lane='kick')
            s.drums(b,38,'10 13',lane='snare')
        line=[
            '0:r!:1.54 2:t:1.6 4:f:1.55 6:v:1.6 8:b:1.57 10:v:1.72 12:f:1.58 14:t:1.63',
            '0:r!:2.41 3:f:1.2 5:v*:1 6:b:1.9 8:o!:2 10:b:1.74 12:v:1.54 14:f:1.71',
            '0:r!:1.71 2:f:1.57 4:b:1.83 6:o^:2.56 9:o*:1.51 11:b:1.35 13:f:1.55 15:x*:.71',
            '0:r!:2.49 3:f:1.57 6:o!:2.5 10:b:1.52 13:fv:2.23'
        ][i%4]
        if 'h'==key:
            line='0:r:2.9 3:t:1.58 6:f:2.66 9:b:1.47 11:o:3.24'
        bassline(s,b,root,mode,line)
        comp(s,b,'piano',piano,[(0,2.79,96),(3,1.38,82),(6,2.63,96)] if stop else
            [(0,1.67,93),(3,2.4,94),(6,3.54,88),(11,1.41,83),(14,1.63,84)],-1)
        if sec!=3:
            funk(s,t,grip,'0! 2 3x 5x 6!' if stop else
                 ['0! 1x 2 3x 5x 6 7x 9 10! 12x 14','0x 2! 4x 5 6+ 8 9x 11! 13x 14'][i%2],-2.5)
        if not stop and i in (1,2,4,6):
            s.chord('organ',t+1.67,grip,9,83)
        if stop:
            accent(s,b,voices,'10:1.53! 13:2.48!v',-.52)
        elif end:
            accent(s,b,voices,'0:1.45 6:1.55 12:2.53!v',-2.19)
        elif i in (1,5):
            accent(s,b,voices,'2:1.25 6:1.58! 11:1.74',-3.4)
        elif sec in (3,4):
            accent(s,b,voices,'0:2.26!',-2.47)
    s.line('sax',0,RIFF,98,gain=-.59)
    s.line('bone',0,RIFF,88,gain=-2.77,shift=-12)
    s.line('trumpet',8,REPLY,99,gain=.82)
    s.line('sax',8,REPLY,93,gain=-3.85,shift=-12)
    s.line('sax',16,RIFF,101,gain=-.3)
    s.line('trumpet',16,RIFF,91,gain=-1.8)
    s.line('strat',24,RUN,96,lane='amp',gain=-.58)
    s.line('trumpet',32,STACKS,102)
    s.line('sax',32,STACKS,89,gain=-3.12,shift=-12)
    s.line('sax',40,REPLY,96)
    s.line('trumpet',40,REPLY,92,gain=-1.85)
    return s
