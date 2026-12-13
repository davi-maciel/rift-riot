"""Overtime on Ninth — Neon Ward. F-sharp minor, broken beats at 162."""
import numpy as np
import pedalboard as pb
from band import desk, brass, kit, fill, funk
from studio import output, midi, fx, spectral, RATE
from coast import sweep

TITLE="Overtime on Ninth"

# Dominant side slips above an electric bass pedal, then Dmaj9 and C# altered.
H={
 'f':('A3 C#4 E4 G#4','E4 G#4 A4 C#5','0:F#1/4.9! 6:C#2/1.83 8:F#2/1.62 10:E2/2.57 13:C#2/1.46 15:G1/.86'),
 'F':('C#4 E4 A4 B4','E4 A4 B4 C#5','0:F#1/2.6! 3:F#2/1.56 6:E2/1.87 8:C#2/1.6 10:F#1/2.85 14:A1/1.54'),
 'b':('A3 C#4 D#4 G#4','D#4 G#4 A4 C#5','0:B1/5.16! 6:F#2/1.62 8:A2/1.76 10:B2/2.22^ 13:A2/.89 14:F#2/1.66'),
 'B':('A3 C#4 D4 F#4','D4 F#4 A4 C#5','0:B1/2.55 3:F#2/1.57 6:B2/2.61 10:F#2/1.7 12:D2/1.5 14:B1/1.63'),
 'd':('F#3 A3 C#4 E4','C#4 E4 F#4 A4','0:D2/4.86! 6:A1/1.73 8:C#2/1.62 10:D2/2.72^ 14:F#2/1.67'),
 'c':('B3 D4 F4 A4','D4 F4 A4 B4','0:C#2/3.7! 4:G#1/1.6 6:C#2/1.69 8:F2/1.92 10:B2/2.5 13:G#2/.87 14:F2/1.65'),
 'e':('G#3 D4 F#4 B4','D4 F#4 G#4 B4','0:E1/4.81 6:B1/1.73 8:E2/1.27 10:D2/2.85 13:B1/.77 14:G#1/1.65'),
 'a':('G#3 B3 C#4 E4','E4 G#4 B4 C#5','0:A1/4.54 6:E2/1.71 8:G#2/1.43 10:A2/2.98 14:E2/1.64'),
 'g':('F#3 A3 B3 D4','D4 F#4 A4 B4','0:G1/4.54 6:D2/1.71 8:G2/1.52 10:F#2/2.73 13:D2/.87 14:B1/1.64')
}
A='fFbfddBc'
B='deafBdgc'
R='ffFFbbcc'

# A half-time hook across the subdivisions. The brass copy the rhythm of the
# first phrase on the turnaround.
HEAD="""
0:F#4/2.72! 3:A4/1.79^ 6:C#5/2.95 10:B4/1.54 12:A4/2.73~ |
0:F#4/1.83 3:E4/1.54 6:F#4/4.72^~ 12:C#4/1.7 14:E4/1.62 |
0:D#4/1.75 3:F#4/2.4 6:A4/3.36! 10:B4/1.53 12:C#5/3.4~ |
0:E5/3.52 4:C#5/1.81 6:B4/1.47 8:A4/2.68 11:F#4/3.23v |
0:F#4/2.69 3:A4/1.69 6:C#5/2.93 10:B4/1.5 12:A4/2.7~ |
0:F#4/1.8 3:E4/1.5 6:D4/4.72^~ 12:E4/1.68 14:F#4/1.6 |
0:A4/2.5 3:B4/1.57 6:D5/3.52~ 10:C#5/1.54 12:B4/2.93 |
0:G#4/2.86 3:F4/1.5 6:G#4/2.58 10:C#5/1.42 12:E5/2.93!v"""

LIFT="""
0:F#5/4.73~ 6:E5/2.81 10:C#5/3.14 14:A4/2.5 |
2:B4/2.6 6:G#4/3.82 10:B4/1.48 12:E5/2.8~ |
0:C#5/5.27 6:B4/2.67 10:A4/2.83 13:E4/3.73 |
2:F#4/1.86 4:A4/1.63 6:C#5/3.28 10:E5/1.83 12:F#5/2.9! |
0:D5/5.3~ 6:C#5/2.81 10:B4/2.73 14:F#4/2.61 |
2:A4/2.7 6:C#5/3.67 10:D5/1.62 12:E5/3.21 |
0:G5/3.23 4:F#5/1.43 6:D5/2.69 10:B4/1.9 12:A4/2.7 |
0:G#4/2.7 3:F4/1.64 6:G#4/2.72 10:C#5/4.89~"""

SOLO="""
0:F#4/2.4^ 3:A4/1.4 5:B4/.88 6:C5/1.4 8:C#5/2.71^! 11:A4/.89 12:F#4/1.77 14:E4/1.75 |
0:F#4/3.42~ 4:F#4/.87 5:A4/.89 6:B4/2.73 10:C#5/1.5 12:E5/3.61^~ |
0:F#5/3.42~ 4:E5/1.76 6:C#5/1.76 8:B4/1.53 10:A4/1.92 12:F#4/2.73v |
0:F#3/1.8 2:A3/1.83 4:C#4/2.43 7:E4/.86 8:F#4/2.42 11:A4/1.65 14:B4/2.6~ |
2:F#4/1.49 4:D#4/1.67 6:B3/3.14 10:D#4/1.45 12:F#4/3.1 |
0:B4/1.8 2:A4/1.71 4:F#4/1.84 6:D#4/2.67 9:F#4/.85 10:A4/1.69 12:B4/2.79~ |
0:G#4/2.47 3:B4/1.71 6:C#5/3.17^ 10:E5/1.61 12:F5/2.8~ |
0:G#5/2.5~ 3:F5/1.72 6:C#5/2.5 10:B4/1.62 12:G#4/3.45v"""

def crank(x):
    # Asymmetric amp and close room. The DI bass remains clean under it.
    x=(np.tanh(x*11+.072)-np.tanh(.072)).astype('float32')*.25
    return spectral(x,113,4350,((205,-3,1),(780,2.4,.8),(2450,3.4,1.05),(5000,-6,.75)))


def rhythm(s):
    for b,d in enumerate(A+A+B+R+A+R+B+A):
        t=b*16
        j=b%8
        part=b//8
        rise=part in [2,6]
        drop=part in [3,5]
        end=j==7
        hold=j==3 and part in [3,5,7]
        x=.625 if end else .5 if hold else 1
        take='Busy Disco Break' if rise else 'Hard Funk Break' if drop else 'DnB Classic Break'
        s.breakbeat('groove',b,take,x,j,gain=-.3 if not drop else -1)
        if not drop or j>3:
            s.breakbeat('aux',b,'Rattle Snare Topper' if j%4==3 else 'Bouncy Break',x,j%4,
                        gain=-1 if j%4==3 else -2)
        if part in [1,2,4,6,7]:
            s.breakbeat('perc',b,'Crispy Vintage Funk Break',x,j%2,gain=-4 if rise else -7)
        kick='0 6 10 14:-8' if j%2 else '0 3:-11 10'
        if rise:
            kick='0 8 11:-7'
        kit(s,b,'0 6' if end or hold else kick,'4' if end or hold else '4 12' if rise else '4 7:-47 12 15:-50',
            crash=(49 if part%2==0 else 57) if j==0 else 0,gain=0)
        if end:
            fill(s,b,[1,3,1,2,1,3,1,2][part],.5)
            s.drums(b,36,'10 14:-6',101,lane='kick')
        if hold:
            s.drums(b,38,'8 10 13 14:-13 15',109,lane='snare')
        elif j in [2,5]:
            s.drums(b,47,'13:-10 14:-5 15',85,lane='kit')
        chord,grip,base=H[d]
        s.line('bass',b,base,102,jitter=.0034,release=.060)
        s.line('strat',b,base,91,-4 if rise else 0,shift=12,lane='grit',jitter=.006)
        for pos,dur,v in ([(0,5.83,92),(6,1.69,81),(10,4.21,94)] if rise else
                          [(0,1.86,96),(3,1.36,78),(6,2.57,88),(10,1.45,92),(13,1.61,74)]):
            s.chord('rhodes',t+pos,chord,dur,v,.005,gain=-.5)
        if rise:
            s.chord('strings',t,[midi(n)+12 for n in chord.split()[:3]],16,96,.01,gain=1.5)
            s.chord('piano',t,grip,4.1,96,.011)
            s.chord('piano',t+10,grip,3.67,86,-.009)
        if not drop and not rise and part!=0:
            funk(s,t,grip,'0 2x 3! 6+ 9x 10 12x 13! 15x' if j%2 else '1x 2 4x 6! 8x 9x 11 12x 14!',-1.5)
        if not rise and part!=0:
            for k in ([0,6,10] if not j%2 else [3,6,12]):
                s.chord('organ',t+k,chord,1.7 if k!=6 else 2.86,84,0,gain=-1.2 if part!=5 else -6.3)


def build(cut=None):
    s=desk(162,64,74,.003,cut)
    s.tracks['bass'].update(gain=-1.32)
    s.tracks['groove'].update(gain=-1.12,lp=16300,tone=((135,2.1,1),(450,-2,.8),(5300,2,.8)))
    s.tracks['aux'].update(gain=-6.7,p=-.15)
    s.tracks['snare'].update(gain=-2.1)
    s.tracks['kick'].update(gain=.44)
    s.tracks['organ'].update(gain=-19)
    s.tracks['trumpet'].update(p=-.39,gain=-12.8)
    s.tracks['bone'].update(p=.34,gain=-12.6)
    s.tracks['strat']['mod']=lambda x:sweep(x,16*s.tick)
    s.channel('grit',-11,-.13,1,78,5250,mod=crank,sends={'room':-17})
    s.channel('lead',-7.63,.22,.91,167,7200,mod=crank,sends={'plate':-14},echo=(3,-14,.33),
              effects=[pb.Chorus(rate_hz=.82,depth=.16,centre_delay_ms=8,mix=.22)])
    s.channel('spin',-9,.15,1,206,8500,((688,-3,.8),),(-17,2,21,134),{'plate':-12},
              (3,-17,.28),amp=3.7,effects=[pb.Chorus(rate_hz=5.85,depth=.18,centre_delay_ms=5,mix=.34)])
    rhythm(s)
    for b in [0,8,32,56]:
        s.line('strat',b,HEAD,106,lane='lead',jitter=.006)
        if b in (8,56):
            s.line('sax',b,HEAD,99,-2.5)
        else:
            s.line('organ',b+3,HEAD.split('|')[3],85,-6.7,lane='spin')
        for j,v in enumerate(['F#3 A3 C#4','E3 A3 C#4','B3 D#4 F#4','F#3 B3 A4',
                              'A3 C#4 F#4','D3 A3 E4','B3 D4 A4','F3 B3 G#4']):
            t=(b+j)*16
            if b==0 and j not in (2,6,7):
                continue
            if j%4 in [0,2]:
                brass(s,t,v,1.93,104,-1)
                brass(s,t+6,v,1.82,101,-1.2)
                brass(s,t+10,v,1.43,98,-1.48)
            if j%4==1:
                brass(s,t+3,v,1.49,97,-2)
                brass(s,t+12,v,1.67,104,-.5)
            if j%4==3:
                brass(s,t+10,v,1.48,104,-1)
                brass(s,t+12,v,2.38,112,-.25,fall=True)
        if b==56:
            for j in [0,2,4,6,7]:
                s.line('trumpet',b+j,HEAD.split('|')[j],98,-2.65)
    for b in [16,48]:
        s.line('sax',b,LIFT,101,-1.32)
        s.line('trumpet',b,LIFT,96,-1.95)
        for j in [1,3,5,7]:
            s.line('piano',b+j,LIFT.split('|')[j],83,-1.1,lane='solo')
        if b==48:
            s.line('strat',b,LIFT,101,-2,shift=-12,lane='lead')
    s.line('strat',24,SOLO,111,lane='lead')
    s.line('strat',24,SOLO,86,-4.9,shift=-12,lane='grit',jitter=.011)
    s.line('organ',40,SOLO,105,lane='spin')
    for b in (24,40):
        for j in (0,2,4,6):
            s.chord('piano',(b+j)*16,H[R[j]][1],3.65,94,.009,gain=1)
            s.chord('piano',(b+j)*16+6,H[R[j]][1],4.8,85,-.008)
        s.line('sax',b+3,"0:A4/1.7 3:B4/1.8 6:C#5/3.5~ 10:A4/1.65 12:F#4/3.2v",96)
        s.line('trumpet',b+7,'0:B4/1.71 3:G#4/1.71 6:F4/2.5 10:G#4/1.66 12:C#5/2.86v',109)
    return s

if __name__=='__main__':
    import sys
    n=int(sys.argv[1]) if len(sys.argv)>1 else None
    output('2',TITLE,build(n).render())
