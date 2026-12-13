"""Slingshot. Liquid breakbeats and a split horn section, 174 BPM in B minor."""
import pedalboard as pb
from band import desk, kit, fill, midi, funk
from arrange import comp, bassline, accent

TITLE='Slingshot'
HARM={
    'b':('D3 F#3 A3 C#4','A3 C#4 D4 F#4','D3 A3 F#4','B1','min'),
    'G':('B3 D4 F#4 A4','D4 F#4 A4 B4','D3 B3 F#4','G1','maj'),
    'a':('G3 B3 C#4 E4','C#4 E4 G4 B4','G3 C#4 E4','A1','dom'),
    'f':('A3 C#4 E4 G#4','C#4 E4 G#4 A4','A3 C#4 G#4','F#1','min'),
    'e':('G3 B3 D4 F#4','B3 D4 F#4 G4','G3 D4 B4','E1','min'),
    'F':('A#3 E4 G4 C#5','E4 G4 A#4 C#5','E3 A#3 C#5','F#1','dom'),
    'D':('F#3 C#4 E4 A4','A3 C#4 E4 F#4','F#3 C#4 A4','D2','maj'),
    'C':('E3 B3 D4 G4','B3 D4 E4 G4','E3 B3 G4','C2','maj'),
    'E':('G#3 B3 D4 F#4','B3 D4 F#4 G#4','G#3 D4 B4','E1','dom'),
    'c':('E3 B3 C#4 F#4','B3 C#4 E4 F#4','E3 B3 F#4','C#2','min')
}
THEME="""
0:F#4/1.62! 3:B4/2.61 6:D5/2.7^ 9:C#5/.9 10:B4/3.86~ 14:A4/1.83 |
0:F#4/1.65 2:G4/1.68 4:A4/2.84 7:B4/.86 8:D5/1.66 10:F#5/3.61~ |
0:E5/2.6 3:B4/2.67 6:C#5/2.67 9:B4/.81 10:G4/1.68 12:E4/1.72 14:C#4/1.56 |
0:F#4/3.91~ 6:G#4/1.68 8:A4/1.63 10:C#5/3.61~ |
0:F#4/1.5 3:B4/2.62 6:D5/2.72^ 9:E5/.8 10:F#5/3.57!~ 14:E5/1.56 |
0:D5/1.68 2:B4/1.65 4:G4/2.6 7:A4/.86 8:B4/1.75 10:D5/1.68 12:F#5/2.41 |
0:G5/2.79~ 3:F#5/.87 4:E5/1.71 6:B4/2.87 9:A4/.87 10:G4/1.61 12:E4/1.8 |
0:F#4/2.49 3:A#4/.8 4:B4/1.61 6:C#5/3.76 10:A#4/2.47 13:F#4/2.53v
"""
RINGS="""
0:B4/6.4~ 7:C#5/.9 8:D5/2.69 11:F#5/.82 12:A5/2.6 |
0:G5/2.63 3:F#5/.89 4:E5/2.3 7:C#5/.86 8:A4/5.23~ |
0:F#5/1.73 2:E5/1.68 4:D5/3.64~ 8:C#5/1.62 10:A4/2.81 14:F#4/1.75 |
0:B4/2.49 3:C#5/.82 4:D5/1.75 6:F#5/3.8~ 10:E5/1.67 12:D5/2.65 |
0:E5/5.75~ 6:D5/1.67 8:B4/3.78 12:G4/1.74 14:B4/1.83 |
0:C#5/1.76 2:E5/1.67 4:G#5/2.63 7:F#5/.86 8:E5/3.7~ 12:B4/1.81 14:G#4/1.65 |
0:G4/2.61 3:B4/.87 4:D5/2.62 7:G5/1.87 9:F#5/.87 10:D5/1.6 12:B4/1.84 14:G4/1.56 |
0:A#4/2.51 3:C#5/.87 4:F#5/2.68~ 7:E5/.89 8:C#5/3.74 12:A#4/2.65v
"""
DIVE="""
1:B4/.84 2:C#5/.83 3:D5/.8 4:F#5/2.62 7:A5/1.73 9:F#5/.76 10:E5/1.77 12:D5/1.57 14:C#5/1.83 |
0:B4/2.72 3:F#4/.8 4:G4/1.76 6:B4/1.57 8:D5/1.55 10:G5/1.72 12:F#5/1.63 14:B4/1.63 |
0:C#5/.91 1:D5/.83 2:E5/1.84 4:A5/3.65 8:G5/1.83 10:E5/1.78 12:C#5/1.66 14:G4/1.63 |
0:F#4/2.72 3:A4/.86 4:C#5/1.74 6:G#5/2.59 9:E5/.77 10:C#5/2.71 |
0:B4/1.63 2:D5/1.48 4:F#5/.78 5:G5/.8 6:A5/3.13 10:D6/1.74 12:F#5/1.76 14:E5/1.7 |
0:D5/2.81 3:B4/.8 4:A4/.83 5:G4/.72 6:F#4/2.91 9:A4/.8 10:B4/1.72 12:D5/1.58 14:A5/1.63 |
0:G5/1.82 2:E5/1.59 4:B4/1.75 6:D5/2.68 9:G5/.8 10:B5/2.71 13:G5/.77 14:E5/1.75 |
0:F#5/.81 1:G5/.82 2:A#5/1.65 4:C#6/2.46 7:A#5/.81 8:F#5/1.61 10:E5/1.83 12:C#5/3.64
"""


def build(cut=None):
    s=desk(174,64,712,.0036,cut)
    s.channel('orbit',-13.54,.21,.96,294,10500,((2420,-1,.9),),(-16,2.2,12,126),
              {'hall':-11},(3,-12,.38),effects=[pb.Phaser(rate_hz=.27,depth=.38,mix=.25)])
    s.tracks['strings'].update(gain=-15.24,sends={'hall':-12,'room':-16})
    s.tracks['groove'].update(gain=-3.65,hp=61,lp=14300)
    s.tracks['bass'].update(gain=-2.64,amp=3.83)
    s.tracks['snare'].update(gain=-4.56)
    s.tracks['flute'].update(gain=-5.3,p=.12,echo=(3,-16,.39))
    s.tracks['trumpet'].update(gain=-9.45)
    s.tracks['solo'].update(gain=-6.07)
    main='bGafbGeF'
    rise='GaDbeECF'
    for b,key in enumerate(main*2+rise+main+rise+main+rise+main):
        t=b*16
        sec,i=divmod(b,8)
        piano,grip,horns,root,mode=HARM[key]
        half=sec==4 or sec==2 and i<4
        end=i==7
        stop=end and sec in (1,4,7)
        if half:
            s.breakbeat('groove',b,'Bristol Deep Break',.5 if stop else 1,i,rate=.5,gain=-2)
            kit(s,b,'0 6 12:-3','8','2 6 10 14',crash=57 if i==0 else 0)
        else:
            s.breakbeat('groove',b,'DnB Classic Break',.5 if stop else .75 if end else 1,i)
            s.breakbeat('perc',b,'Filthy Vintage Break' if sec in (1,5,7) else 'Rattle Snare Topper',
                        .5 if stop else .75 if end else 1,i%4,gain=-4.5)
            kit(s,b,'0 6' if stop else ['0 7:-12 10','0 3:-11 10 14:-5','0 6:-4 10 15:-5','0 7:-4 10 14:-7'][i%4],
                '4' if stop or end else '4 7:-44 12 14:-38',ride='0 2:-9 4 6:-9 8 10:-9 12 14:-9' if sec in (1,6) else '',
                crash=49 if i==0 else 0)
        if end:
            fill(s,b,[3,2,1,3,2,1,3,2][sec],.05)
        elif i==3 and sec!=4:
            fill(s,b,4,-3.5)
        if sec==4 and i==0:
            s.note('drums',t+8,57,6,73,lane='cym')
        pattern=['0:r!:5.48 6:o:2.61 9:b:2.69 12:f:3.11','0:r!:3.68 4:f:1.72 6:b:2.92 9:o^:3.62 13:t:2.37',
                 '0:r!:6.72 7:f:1.63 9:b:1.57 11:o:3.35 15:f*:.77','0:r!:3.58 4:f:1.61 6:o!:3.57 10:f:1.7 12:tv:2.8'][i%4]
        bassline(s,b,root,mode,'0:r!:7.62 8:f:3.74 12:o:3.23' if half else pattern)
        comp(s,b,'piano' if sec in (2,4,6) else 'rhodes',piano,
             [(0,9.81,93),(11,4.56,83)] if half else
             [(0,3.15,88),(6,2.77,82),(10,4.38,90)] if i%2 else [(0,4.81,89),(7,1.69,76),(10,2.78,92),(14,1.5,73)])
        if sec in (0,2,4,6,7):
            s.chord('strings',t,[midi(n)+12 for n in piano.split()[:3]],15.63,84,.006)
        if sec in (1,3,5,7) and not stop:
            funk(s,t,grip,'0x 2! 3x 5 6+ 9x 10 11x 13 14!',-3.3)
        if sec in (1,3,6,7) and i%2==1:
            accent(s,b,horns,'0:1.52 3:1.74 6:2.26!v' if stop else '10:1.71 12:2.62!',-3.74)
        for j in range(8):
            n=midi(grip.split()[[0,2,3,1,0,3,2,1][j]])+12
            s.note('rhodes',t+j*2,n,1.88,81 if j%2==0 else 72,lane='orbit',
                   gain=.9 if half else -4.13,p=(-1)**j*.39)
    s.line('sax',0,THEME,101,gain=-.23)
    s.line('trumpet',8,THEME,100,gain=.25)
    s.line('sax',8,THEME,88,gain=-3.64,shift=-12)
    s.line('flute',16,RINGS,100,gain=.44)
    s.line('piano',24,DIVE,101,lane='solo')
    s.line('flute',32,RINGS,92)
    s.line('sax',32,RINGS,93,gain=-3.43,shift=-12)
    s.line('sax',40,THEME,100)
    s.line('flute',40,THEME,89,gain=-4.1)
    s.line('trumpet',48,RINGS,98,gain=.42)
    s.line('flute',48,RINGS,83,gain=-4)
    s.line('sax',56,THEME,96,gain=-1.4)
    s.line('trumpet',56,THEME,94,gain=-.56)
    return s
