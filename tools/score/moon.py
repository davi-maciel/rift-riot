"""Lanterns in the Rain — Moonfall. Acoustic bossa in D minor."""
from band import desk, kit, fill, brass
from studio import output, midi

TITLE='Lanterns in the Rain'
# High strings of the guitar, piano shell, bass movement.
H={
 'd':('F3 C4 E4 A4','F3 A3 C4 E4', '0:D2/5.75 6:A2/1.62 8:A1/4.9 13:C2/1.42 15:F#2/.86'),
 'g':('F3 B3 E4 A4','F3 A3 B3 E4', '0:G2/4.5 5:B1/.9 6:D2/1.55 8:G1/3.6 12:A1/1.4 14:B1/1.58'),
 'c':('E3 B3 D4 G4','E3 G3 B3 D4', '0:C2/5.45 6:G2/1.36 8:E2/4.5 13:D2/1.45 15:C2/.76'),
 'f':('A3 E4 G4 B4','G3 A3 B3 E4', '0:F2/5.8 6:C2/1.5 8:A1/3.45 12:G1/.87 13:A1/.87 14:C2/1.47'),
 'b':('F3 A3 D4 F4','F3 A3 B3 D4', '0:B1/5.5 6:F2/1.7 8:A2/3.7 12:F2/1.37 14:D2/1.57'),
 'e':('G#3 D4 F4 B4','G#3 B3 D4 F4', '0:E2/4.73 5:B1/.82 6:E2/1.44 8:G#2/3.62 12:B2/1.46 14:G#2/1.68'),
 'a':('G3 C4 E4 B4','G3 B3 C4 E4', '0:A1/5.4 6:E2/1.37 8:A2/4.6 13:G2/.9 14:E2/1.54'),
 'A':('G3 C#4 E4 Bb4','G3 Bb3 C#4 F4', '0:A1/5.4 6:E2/1.52 8:A2/1.8 10:G2/1.7 12:E2/1.68 14:C#2/1.71'),
 'B':('F3 A3 D4 G4','A3 C4 D4 F4', '0:Bb1/5.3 6:F2/1.48 8:Bb2/4.29 13:F2/1 14:D2/1.43'),
 'D':('F#3 C4 E4 A4','F#3 A3 C4 E4', '0:D2/5.1 6:A1/1.62 8:D2/3.81 12:E2/1.4 14:F#2/1.77'),
 'G':('F3 Bb3 D4 A4','F3 A3 Bb3 D4', '0:G1/6 6:D2/1.37 8:G2/3.78 12:F2/1.8 14:D2/1.64'),
 'C':('E3 Bb3 D4 A4','E3 A3 Bb3 D4', '0:C2/5.45 6:G2/1.38 8:Bb2/3.9 12:G2/1.52 14:E2/1.64'),
 'h':('G3 Bb3 D4 G4','G3 Bb3 D4 F4', '0:E2/5.8 6:Bb1/1.45 8:E2/2.7 11:G2/.85 12:Bb2/1.76 14:G2/1.69')
}

A="""
0:A4/1.79 2:C5/2.71 5:D5/3.14^ 9:E5/1.54 11:F5/5.32~ |
2:E5/1.68 4:D5/1.45 6:B4/3.81~ 11:A4/1.43 14:G4/2.78 |
2:A4/1.56 4:B4/1.4 6:D5/2.58 9:E5/1.72 11:G5/4.92~ |
2:E5/1.45 4:C5/1.53 6:B4/3.37 10:A4/3.16 14:G4/1.76 |
0:F4/2.74 3:A4/1.48 6:D5/4.64~ 11:F5/2.72 14:E5/1.59 |
0:D5/2.76 3:B4/1.66 6:G#4/4.1~ 11:F4/1.37 14:E4/2.92 |
2:G4/1.78 4:A4/1.52 6:B4/1.67 8:C5/2.61 11:E5/3.58~ |
0:Bb4/2.71 3:A4/1.55 6:G4/2.45 9:E4/1.84 11:C#4/4.3~"""

A2="""
0:A4/1.71 2:C5/2.7 5:D5/3.1^ 9:E5/1.57 11:F5/5.3~ |
2:G5/1.59 4:E5/1.62 6:D5/4.12~ 11:B4/1.43 14:G4/2.8 |
2:A4/1.56 4:B4/1.5 6:D5/2.47 9:E5/1.68 11:G5/4.89~ |
2:A5/2.25 5:G5/.86 6:E5/2.85 9:C5/1.57 11:B4/3.56~ |
0:A4/2.76 3:B4/1.64 6:D5/1.67 8:F5/2.43 11:A5/2.78 14:F5/1.57 |
0:E5/2.67 3:D5/1.64 6:B4/2.76 9:G#4/.85 10:A4/.83 11:B4/4.1~ |
0:C5/1.72 2:E5/1.64 4:A5/2.43 7:G5/1 8:E5/2.77 11:C5/2.56 14:B4/1.65 |
0:Bb4/2.73 3:G4/1.53 6:A4/2.5 9:C#5/1.56 11:E5/4.22~"""

B="""
0:F4/3.9~ 5:G4/.92 6:A4/2.44 9:C5/1.67 11:D5/4.8~ |
2:C#5/2.36 5:Bb4/1.65 8:G4/2.72 11:E4/3.95~ |
0:F4/3.64~ 5:A4/.85 6:C5/2.44 9:D5/1.75 11:E5/4.4~ |
2:D5/2.78 5:C5/.85 6:A4/3.4 10:F#4/2.69 14:A4/1.57 |
0:Bb4/3.59~ 5:D5/.86 6:F5/2.55 9:E5/1.72 11:D5/4.69~ |
2:C5/2.81 5:Bb4/.87 6:A4/3.7 10:G4/2.73 14:E4/1.58 |
0:G4/2.35 3:Bb4/1.74 6:D5/2.71 9:G5/.88 10:F5/.86 11:D5/3.86~ |
0:C#5/2.59 3:Bb4/1.44 6:G4/2.64 9:A4/1.63 11:E4/4.27~"""

SOLO="""
0:D5/2.15! 3:A4/1.62 5:C5/.9 6:E5/2.91 9:F5/.9 10:A5/1.86 12:G5/1.32 14:E5/1.86 |
0:D5/1.27 2:B4/.97 3:A4/1.55 6:G4/1 7:A4/.93 8:B4/2.63 11:E5/2.77 14:F5/1.5 |
0:G5/2.44 3:E5/1.55 5:D5/.73 6:B4/2.4 9:C5/.95 10:D5/2.57 13:G4/.92 14:E4/1.74 |
0:A4/2.66 3:C5/1.35 5:E5/.91 6:G5/2.46 9:B5/1.78 11:A5/1.42 13:G5/.86 14:E5/1.53 |
0:F5/2.63 3:D5/1.74 6:A4/1.6 8:F4/1.22 10:D4/.87 11:B3/3.66 |
0:E4/1.7 2:G#4/1.43 4:B4/.81 5:D5/.93 6:F5/1.64 8:E5/2.58 11:B4/1.56 13:G#4/.77 14:E4/1.7 |
0:A4/3.8 5:B4/.84 6:C5/2.38 9:E5/1.67 11:A5/2.6 14:G5/1.64 |
0:F5/2.4 3:E5/1.51 6:C#5/1.63 8:Bb4/2.51 11:A4/1.44 13:G4/.86 14:E4/1.7"""


def build(cut=None):
    s=desk(109,40,230,.0079,cut)
    s.tracks['jazz'].update(gain=-2.45)
    s.tracks['acoustic'].update(gain=-13.2,p=.41,lp=9850)
    s.tracks['flute'].update(gain=-6.7,sends={'hall':-12,'plate':-15})
    s.tracks['groove'].update(gain=-3.6,hp=48,lp=13900)
    s.tracks['piano'].update(gain=-14.4,p=-.265)
    s.tracks['sax'].update(gain=-9.14,p=.082,lp=9800,sends={'plate':-14,'hall':-16})
    changes='dgcfbeaA'*2+'BAdDGChA'+'dgcfbeaA'*2
    for b,key in enumerate(changes):
        t=b*16
        guitar,keys,bass=H[key]
        j=b%8
        part=b//8
        # The plucked bass is slightly ahead of the right hand. The guitar
        # alternates the partido-alto accents over a two-bar cycle.
        s.line('jazz',b,bass,93,jitter=.009,offset=-.012)
        rhythm = [[(0,1.53,81),(3,2.32,78),(6,1.58,88),(10,1.95,79),(13,1.8,85)],
                  [(0,1.34,76),(2,2.54,88),(6,1.73,81),(8,1.58,79),(11,1.47,86),(14,1.55,73)]][b%2]
        for i,(beat,length,v) in enumerate(rhythm):
            grip=guitar.split()[i%2:] if i%3!=1 else guitar.split()[:3]
            s.chord('acoustic',t+beat,grip,length,v,(.006 if i%2==0 else -.0053),
                    offset=-.002,jitter=.006,gain=.15 if part==0 else -.7,release=.064)
        if j%2==1 or part==3:
            k='rhodes' if part==3 else 'piano'
            s.chord(k,t,keys,4.4,86,.008,offset=.014,gain=-1)
            s.chord(k,t+6,keys,1.71,74,.007,offset=.012)
            s.chord(k,t+11,keys,3.2,76,.011)
        else:
            s.chord('piano',t,keys,4.83,88,.011)
            s.chord('piano',t+8,keys,3.54,81,.009,offset=.019)
        if part in (1,2,4):
            ns=[midi(n)+12 for n in keys.split()[1:]]
            s.chord('strings',t,ns,15.85,83,.023,gain=1.4 if part==2 else -.2)
        # A soft backbeat with a second percussionist entering on the bridge.
        groove = ['01','02','03','01','02'][part]
        s.breakbeat('groove',b,'Latin Danza Drumset '+groove,1,j%2,gain=-1 if part==3 else 0)
        s.breakbeat('perc',b,'Shaker 05',1,b%2,gain=-7,p=.32)
        if part in (1,4):
            s.breakbeat('aux',b,'Cuban Timba Conga 01',gain=-6,p=-.25)
        if part==2:
            s.breakbeat('aux',b,'Latin Dulce Percussion 02',1,b%2,gain=-4,p=-.38)
        kit(s,b,'0 6:-11 8:-2 14:-14',crash=57 if j==0 else 0,gain=-5 if j else -3.7)
        if part in (2,3):
            kit(s,b,ride='0 2:-16 4:-7 6:-15 8:-4 10:-13 12 14:-7',gain=-4.5)
        else:
            s.drums(b,37,'3:-11 6 12:-5' if not b%2 else '2:-9 8 11:-14',81,lane='snare',gain=-6)
        if j==7:
            fill(s,b,1 if part in [1,4] else 4,-5.8)
        if j==3:
            s.drums(b,47,'13:-6 14 15:-10',83,lane='kit',gain=-5)
        if j==5 and part!=3:
            s.chord('piano',t+11,[midi(n)+12 for n in keys.split()[1:]],2.93,72,.012,gain=.3)
    for b,inst,score,velocity in [(0,'flute',A,99),(8,'sax',A2,96),(16,'sax',B,98),
                                  (24,'piano',SOLO,97),(32,'flute',A2,102)]:
        s.line(inst,b,score,velocity,jitter=.01,lane='solo' if b==24 else inst)
    # Passing a phrase from piano to flute, then harmonizing the return.
    for b in [0,3,6,8,12,14,35,36]:
        phrase=(A2 if b>=8 else A).split('|')[b%8]
        s.line('piano',b,phrase,79,-4.4,lane='solo',offset=.016,jitter=.009)
    for b in [16,17,20,22,23]:
        s.line('flute',b,B.split('|')[b%8],92,-3.88,shift=12,jitter=.011)
    s.line('piano',1,'10:D5/1.4 12:E5/1.36 14:G5/2.8',93,lane='solo')
    s.line('piano',4,'0:F5/2.8 3:D5/1.73 6:A4/2.35 9:F4/1.79 11:A4/2.69',86,gain=-2,lane='solo')
    s.line('flute',11,'8:A5/2.32 11:G5/1.44 13:E5/.87 14:D5/2.88~',94)
    s.line('flute',13,'10:D5/1.37 12:E5/1.86 14:G#5/1.58 16:A5/4.3~',94)
    s.line('flute',25,'6:D6/4.21~ 11:B5/3.38 | 0:G5/6.21~',78,gain=-1)
    s.line('sax',29,'6:B4/4.43~ 11:G#4/2.8 | 0:A4/5.57~',86,gain=-2)
    for j in [0,1,3,5,7]:
        s.line('sax',32+j,A2.split('|')[j],86,-3.8,shift=-12 if j in (1,3) else 0)
    return s

if __name__=='__main__':
    import sys
    n=int(sys.argv[1]) if len(sys.argv)>1 else None
    output('1',TITLE,build(n).render())
