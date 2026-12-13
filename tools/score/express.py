"""A Mile Above. Cloud Express. A major to F-sharp minor, 136 BPM."""
from band import desk, kit, fill, funk
from studio import midi
from arrange import bassline, comp, accent

TITLE = 'A Mile Above'
# Fender Rhodes, electric guitar, horn section, bass
CHANGES = {
    'D': ('F#3 A3 C#4 E4','C#4 E4 F#4 A4','F#3 C#4 A4','D2','maj'),
    'c': ('E3 G#3 B3 D#4','B3 D#4 E4 G#4','E3 B3 G#4','C#2','min'),
    'b': ('D3 F#3 A3 C#4 E4','A3 C#4 D4 F#4','D3 A3 F#4','B1','min'),
    'E': ('G#3 D4 F#4 C#5','D4 F#4 G#4 C#5','D3 G#3 C#5','E1','dom'),
    'A': ('G#3 B3 C#4 E4','C#4 E4 G#4 B4','C#3 G#3 E4','A1','maj'),
    'F': ('A#3 C#4 E4 G4','E4 G4 A#4 C#5','E3 A#3 C#5','F#1','dom'),
    'f': ('A3 C#4 E4 G#4','C#4 E4 G#4 A4','A3 E4 C#5','F#1','min'),
    'G': ('F#3 A3 B3 D4','B3 D4 F#4 A4','D3 F#3 B4','G1','maj'),
    'C': ('F3 B3 D4 G#4','B3 D4 F4 G#4','F3 B3 G#4','C#2','dom'),
    'a': ('G3 B3 C#4 F#4','C#4 F#4 G4 B4','C#3 G3 B4','A1','dom')
}
HEAD = """
0:A4/2.46! 3:C#5/.83 4:D5/1.7 6:E5/4.06^~ 11:F#5/.76 12:E5/1.64 14:C#5/1.75 |
0:B4/1.54 2:G#4/3~ 6:E4/1.6 9:G#4/.89 10:B4/3.37 14:C#5/1.73 |
0:D5/2.3! 3:F#5/.84 4:E5/1.49 6:C#5/2.83 9:D5/.75 10:B4/2.52~ 14:A4/1.72 |
0:G#4/1.55 2:B4/1.89 4:E5/4.11^~ 9:C#5/.86 10:B4/2.41 14:G#4/.96 |
0:A4/2.46! 3:C#5/.84 4:E5/1.78 6:G#5/3.31~ 10:F#5/1.53 12:E5/1.73 14:C#5/1.76 |
0:A#4/1.65 2:C#5/1.66 4:E5/1.65 6:G5/2.7 9:F#5/.83 10:E5/1.57 12:C#5/2.37~ |
0:D5/3.74~ 5:B4/1 6:A4/2.63 9:F#4/.77 10:E4/1.66 12:F#4/1.68 14:A4/1.62 |
0:B4/1.53! 2:C#5/1.6 4:E5/2.5^ 7:C#5/.74 8:B4/2.31 11:G#4/.79 12:E4/2.37v
"""
SKY = """
0:C#5/4.77~ 6:E5/1.57 8:F#5/4.5^~ 13:E5/.82 14:C#5/1.6 |
0:A4/2.57 3:B4/.83 4:C#5/1.86 6:A4/3.65~ 10:F#4/.9 11:A4/.9 12:C#5/2.9 |
0:D5/2.37 3:F#5/.8 4:G5/2.32 7:F#5/.71 8:D5/1.52 10:B4/2.79 13:A4/.9 14:B4/1.51 |
0:C#5/1.5 2:D5/1.74 4:F5/3.9^ 8:G#5/1.62 10:F5/1.7 12:C#5/2.87v |
0:A5/4.58~ 6:G#5/1.73 8:E5/3.5~ 12:C#5/2.7 |
0:B4/2.55 3:C#5/1 4:E5/1.42 6:G5/3.43! 10:F#5/1.6 12:E5/1.78 14:C#5/1.6 |
0:D5/2.5 3:E5/.77 4:F#5/2.95 8:E5/1.72 10:D5/1.68 12:C#5/2.65 |
0:B4/1.65 2:G#4/1.84 4:B4/1.47 6:C#5/4.61~ 12:B4/2.7v
"""
SOLO = """
0:F#4/.87 1:A4/.81 2:C#5/.87 3:D5/.85 4:E5/1.7 6:F#5/2.25 9:A5/.74 10:F#5/1.67 12:E5/1.96 14:D5/.83 15:C#5/.75 |
0:B4/1.64 3:G#4/.9 4:B4/1.67 6:C#5/1.62 8:D#5/.8 9:E5/.9 10:G#5/1.42 12:B5/1.2 14:E5/1.71 |
0:F#5/2.6 3:D5/1.75 5:B4/.78 6:A4/1.83 8:F#4/1.9 10:D4/1.48 12:F#4/1.6 14:A4/.76 15:B4/.77 |
0:C#5/1.46 3:D5/.77 4:G#5/2.27 7:F#5/1.33 9:E5/.76 10:D5/1.8 |
2:B4/.84 3:C#5/.78 4:E5/1.66 6:A5/3.63 10:G#5/1.61 12:E5/.72 13:C#5/.78 14:B4/1.6 |
0:A#4/.81 1:C#5/.8 2:E5/.78 3:F#5/.76 4:G5/1.68 6:F#5/1.64 8:E5/.77 9:C#5/.84 10:A#4/.72 11:G4/.8 12:F#4/1.63 14:E4/1.72 |
0:D4/2.63 3:F#4/.7 4:B4/1.95 6:C#5/1.8 8:D5/2.5 11:A4/.77 12:B4/1.78 14:D5/1.7 |
0:E5/3.48 4:G#5/1.6 6:B5/3.35! 10:G#5/1.45 12:F#5/1.54 14:E5/1.67
"""


def build(cut=None):
    s=desk(136,48,8105,.0043,cut)
    s.tracks['trumpet'].update(gain=-8.6,p=-.15,lp=13300)
    s.tracks['flute'].update(gain=-5.45)
    s.tracks['bass'].update(gain=-3.4)
    s.tracks['groove'].update(gain=-4.4,hp=61)
    s.tracks['solo'].update(gain=-6.5)
    for b,key in enumerate('DcbEAFbE'*2+'fDGCfaDE'+'DcbEAFbE'+'fDGCfaDE'+'DcbEAFbE'):
        sec,i=divmod(b,8)
        t=b*16
        piano,grip,horns,bass,mode=CHANGES[key]
        bridge=sec in (2,4)
        stop=i==7
        take='Riding High Break' if bridge else 'Vinyl Funk Break' if sec==3 else 'Disco Classic Break 01'
        s.breakbeat('groove',b,take,.75 if stop else 1,skip=i)
        s.breakbeat('perc',b,'Thin Conga Topper' if not bridge else 'Conga Bells Topper',
                    .5 if stop else 1,skip=b%4,gain=-3.8)
        if sec in (1,4,5):
            s.breakbeat('aux',b,'Shakers Delight Break',.75 if stop else 1,skip=i,gain=-6)
        kit(s,b,'0 3:-12 4 8 11:-8' if stop else '0 3:-8 6 8 13:-4' if bridge else '0 4:-5 8 12:-5',
            '4' if stop else '4 10:-39 12',hat='2 6 10 14' if not bridge else '',
            ride='0 3:-11 6 8 10 14' if bridge else '',crash=(57 if sec%2 else 49) if i==0 else 0)
        if stop or i==3:
            fill(s,b,[0,1,3,0,2,3][sec] if stop else 4,0 if stop else -3.2)
        pattern=[
            '0:r!:2 2:o:1.59 4:r:1.5 6:f:1.8 8:b:1.74 10:o:1.65 12:f:1.8 14:t:1.8',
            '0:r:2.63 3:f:1.65 5:b*:1 6:o^:1.65 8:r!:1.42 10:o:1.77 12:t:1.5 14:f:1.57',
            '0:r!:2.7 3:f:1.34 5:b*:1 6:o:2 8:r:2.58 11:f:1.2 13:o:1.8 15:T*:.71',
            '0:r!:2 2:f:1.68 4:o:1.77 6:b:2 8:f:1.83 10:s:1.7 12:t:1.63 14:f:1.55'][i%4]
        bassline(s,b,bass,mode,pattern)
        comp(s,b,'piano' if bridge else 'rhodes',piano,
             [(0,3.52,94),(6,2.35,78),(10,4.3,89)] if i%2 else [(0,2.46,93),(3,1.54,74),(6,4.61,94),(12,2.8,86)],-2 if sec==3 else .25)
        if sec!=3:
            funk(s,t,grip,['0x 2 3 5x 6! 8x 10+ 13x 14','0 1x 3 4x 6+ 9x 10 12x 14!'][i%2],-2.2)
        if bridge or sec==5:
            s.chord('strings',t,[midi(n)+12 for n in piano.split()[1:4]],15.43,91,.007,gain=.38)
        if i in (1,3,7) or sec==3 and i==5:
            accent(s,b,horns,'10:1.37 12:2.7!v' if stop else '12:1.24 14:1.67!',-2.8 if not stop else -1.7)
        elif bridge and i%2==0:
            accent(s,b,horns,'0:2.23! 6:1.43^ 11:2.1',-2.65)
    s.line('flute',0,HEAD,101,gain=.8)
    s.line('trumpet',0,HEAD.split('|')[0],94,gain=-2.75)
    s.line('trumpet',8,HEAD,98,gain=.56)
    s.line('sax',8,HEAD,87,gain=-4.4,shift=-12)
    s.line('flute',16,SKY,100)
    s.line('trumpet',16,SKY,84,gain=-5.9,shift=-12)
    s.line('piano',24,SOLO,103,lane='solo')
    s.line('trumpet',32,SKY,96,gain=1)
    s.line('flute',32,SKY,85,gain=-5.2)
    s.line('sax',40,HEAD,97,gain=-1.1)
    s.line('flute',40,HEAD,87,gain=-4.6)
    return s
