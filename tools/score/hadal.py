"""Down in Blue. A submerged pocket groove in G Dorian, 114 BPM."""
import numpy as np
import pedalboard as pb
from band import desk, kit, fill, midi, RATE
from arrange import bassline, comp

TITLE='Down in Blue'
CHANGES={
    'g':('Bb3 D4 F4 A4','F3 A3 Bb3 D4','G1','min'),
    'C':('E3 Bb3 D4 A4','Bb3 D4 E4 G4','C2','dom'),
    'e':('G3 Bb3 D4 F4','Bb3 D4 F4 G4','Eb2','maj'),
    'a':('G3 C4 Eb4 Bb4','C4 Eb4 G4 Bb4','A1','dim'),
    'D':('F#3 C4 Eb4 A4','C4 Eb4 F#4 A4','D2','dom'),
    'B':('A3 C4 D4 F4','D4 F4 A4 C5','Bb1','maj'),
    'c':('Eb3 G3 Bb3 D4','Bb3 D4 Eb4 G4','C2','min'),
    'F':('A3 C4 Eb4 G4','C4 Eb4 G4 A4','F1','dom'),
    'd':('F3 A3 C4 E4','A3 C4 E4 F4','D2','min'),
    'A':('G3 Bb3 C#4 E4','C#4 E4 G4 Bb4','A1','dom')
}

BLUE="""
0:D5/2.73~ 3:A4/.86 4:Bb4/2.54 7:G4/.72 8:F4/1.69 10:D4/3.74~ |
1:E4/.76 2:G4/2.69 5:Bb4/.88 6:A4/2.69~ 10:G4/1.72 12:E4/1.68 15:D4/.8 |
0:F4/2.63 3:G4/.84 4:A4/1.8 6:Bb4/3.39~ 10:D5/1.61 12:F5/2.55~ |
0:E5/1.76 2:D5/1.65 4:C5/2.84~ 7:Bb4/.72 8:A4/4.3~ 14:G4/1.48 |
0:Bb4/4.63~ 5:D5/.74 6:F5/2.53 9:G5/.77 10:F5/3.31~ 14:D5/1.66 |
0:C5/1.63 2:A4/1.75 4:F4/2.46 7:G4/.8 8:A4/1.64 10:C5/3.29 14:A4/1.39 |
0:G4/2.7 3:C5/.88 4:Eb5/2.1 7:D5/.84 8:C5/1.68 10:Bb4/1.6 12:G4/1.5 |
0:F#4/1.85 2:A4/1.69 4:D5/2.7 7:C5/.77 8:A4/2.4~ 12:F#4/2.78v
"""
TRENCH="""
0:G4/2.3 3:A4/.8 4:Bb4/3.1 8:D5/5.45~ 14:F5/1.62 |
0:Eb5/1.82 2:C5/1.65 4:A4/2.64 7:G4/.78 8:F4/4.24~ |
2:A4/.8 3:Bb4/.81 4:C5/1.68 6:D5/2.45 9:A4/.82 10:F4/2.9 14:D4/1.39 |
0:Eb4/3.42~ 5:G4/.92 6:Bb4/2.38 9:D5/.76 10:F5/2.88 13:D5/.73 14:Bb4/1.49 |
0:A4/1.62 2:Bb4/1.4 4:C5/2.61 7:D5/1.78 9:Eb5/.83 10:D5/1.77 12:Bb4/2.88~ |
0:C#5/2.38 3:E5/.86 4:G5/2.87~ 7:F5/.76 8:E5/4.95~ 14:C#5/1.51 |
0:C5/2.74 3:A4/.82 4:F4/2.15 7:E4/.82 8:D4/2.89~ 12:F4/1.55 14:A4/1.62 |
0:C5/2.65 3:Eb5/.78 4:D5/1.7 6:C5/1.78 8:A4/1.66 10:F#4/3.22~
"""
ECHO="""
2:G4/.93 3:A4/.81 4:Bb4/1.61 6:D5/2.45 9:Bb4/.89 10:F5/1.53 12:A5/2.72 |
0:G5/1.75 2:E5/1.62 4:D5/1.87 7:C5/1.58 9:Bb4/.86 10:G4/.86 11:E4/.76 12:G4/2.63 |
0:F4/1.84 2:D4/1.77 5:G4/.85 6:Bb4/1.8 8:C5/.86 9:D5/.78 10:F5/1.74 12:G5/1.6 14:A5/1.88 |
0:G5/3.76 5:E5/1.75 7:D5/.8 8:Bb4/1.9 10:G4/3.67 |
1:Eb4/.83 2:G4/1.63 4:Bb4/1.71 6:D5/1.79 8:G5/2.95 11:F5/.86 12:D5/2.8 |
0:C5/1.46 2:A4/1.86 4:F4/1.48 6:D4/2.66 9:E4/.78 10:F4/1.69 12:A4/1.58 14:D5/1.7 |
0:Eb5/1.67 2:C5/1.75 4:G4/1.79 6:A4/2.41 10:Bb4/1.71 12:Eb5/3.58 |
0:D5/2.52 3:C5/.79 4:A4/2.5 7:F#4/.75 8:Eb4/1.6 10:D4/2.96
"""


def clarinet(s):
    s.channel('clarinet',-6.6,.08,.9,179,10450,((900,-2,1.5),),(-16,2.3,20,96),
              {'hall':-14,'plate':-15},(3,-16,.33))


def build(cut=None):
    s=desk(114,40,5501,.0133,cut)
    clarinet(s)
    s.channel('droplets',-11.4,.22,1,355,13800,((1820,-1.2,1.2),),(-18,2,18,127),
              {'hall':-10,'plate':-16},(3,-12,.46),
              effects=[pb.Chorus(rate_hz=.76,depth=.37,mix=.38)])
    s.tracks['flute'].update(gain=-6.8,echo=(3,-15,.33),p=-.17)
    s.tracks['groove'].update(gain=-3.7,lp=12200)
    s.tracks['rhodes'].update(gain=-11.45,sends={'hall':-16,'plate':-16})
    s.tracks['solo'].update(gain=-5.6)
    s.tracks['jazz'].update(gain=-2.18,p=-.03)
    s.tracks['strings'].update(gain=-17.5)
    for b,key in enumerate('gCgCedaD'*2+'cFBecAdD'+'gCgCedaD'*2):
        t=b*16
        sec,i=divmod(b,8)
        changes,shape,root,flavor=CHANGES[key]
        weightless=sec==2
        sparse=(i==7 and sec in (0,2,3)) or (sec==2 and i<2)
        take=['Bristol Deep Break','Rimshot Dub Break','Midnight Break','Squeaky Dub Break','Bristol Deep Break'][sec]
        if not (sec==2 and i==0):
            s.breakbeat('groove',b,take,.5 if sparse else .75 if i==7 else 1,i)
        s.breakbeat('aux',b,'Vintage Sidestick Topper',.75 if i==7 else 1,i%2,gain=-7)
        if sec in (1,3,4):
            s.breakbeat('perc',b,'Wah Wah Conga Topper',.75 if i==7 else 1,i%4,gain=-3.8)
        kit(s,b,'0 6:-4' if sparse else ['0 3:-8 6 10 15:-5','0 6 8 14','0 3:-8 7 10 14:-4','0 5 8 11:-4 14'][i%4],
            '8' if weightless else '4' if sparse or i==7 else '4 7:-42 12 15:-43',
            hat='1:-27 2 6 10 11:-12 14' if not weightless else '',
            ride='0 6 10 14:-12' if weightless else '',crash=57 if i==0 and sec>0 else 0)
        if i==7:
            if sec==2:
                s.drums(b,48,'10 11:-12 12',lane='kit')
            else:
                fill(s,b,[0,3,1,1,3][sec],-.7)
        if weightless:
            pattern='0:r!:5.9 6:f:2.44 9:b:1.45 11:o^:2.63 14:f:1.68'
        else:
            pattern=[
                '0:r!:3.54 5:f:1.27 7:b:1.6 9:o:2.41 12:t:1.78 14:f:1.38',
                '0:r!:2.66 3:f:1.8 6:o^:2.88 9:b:1.37 11:f:3.4',
                '0:r!:3.68 5:f:1.72 7:b:2.73 10:o:1.57 13:b:2.31',
                '0:r!:2.65 3:f:1.52 6:t:1.92 8:f:2.6 11:b:1.62 13:ov:2.49'
            ][i%4]
        bassline(s,b,root,flavor,pattern,inst='bass' if weightless else 'jazz')
        comp(s,b,'rhodes',changes,[(0,6.7,90),(10,3.68,77)] if weightless else
             [(0,3.49,89),(5,1.75,75),(9,5.8,88)] if i%2 else [(0,4.51,91),(7,1.45,77),(10,2.86,84),(14,1.46,71)])
        if sec!=2:
            comp(s,b,'acoustic',shape,[(2,1.41,81),(6,1.44,83),(9,2.51,71),(13,1.9,85)],gain=-3,rake=.006)
        if sec in (2,4):
            for i,n in enumerate(changes.split()[1:3]):
                s.note('strings',t+.06*i,midi(n)+12,15.15,86,gain=-.6,p=.26*(-1)**i)
        for j,pos in enumerate([2.57,6.16,12.6] if b%2==0 else [1.57,11.22]):
            pitch=midi(changes.split()[j])+24
            s.note('rhodes',t+pos,pitch,2.6,79,gain=0 if weightless else -5,lane='droplets',p=.6*(-1)**b)
    s.line('clarinet',0,BLUE,103)
    s.line('flute',8,BLUE,100,gain=1.1)
    s.line('clarinet',8,BLUE,84,gain=-7.1,shift=-12)
    s.line('sax',16,TRENCH,99,gain=-1.54)
    s.line('flute',16,TRENCH,87,gain=-3.5)
    s.line('rhodes',24,ECHO,103,lane='solo')
    s.line('clarinet',32,BLUE,98,gain=-1.2)
    s.line('flute',32,BLUE,83,gain=-3.32)
    return s
