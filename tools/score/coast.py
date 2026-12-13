"""Westbound at Six — Sunset Line. E minor / G major, 126."""
import numpy as np
import pedalboard as pb
from band import desk, brass, kit, fill, funk
from studio import output, midi, RATE

TITLE='Westbound at Six'
CHORDS={
    # keybed, rhythm-guitar grips, bass
    'e': ('G3 B3 D4 F#4','D4 F#4 G4 B4',
          "0:E1/2.4! 3:B1/.85 4:D2/.7' 5:E2/1.73 7:G2/.85 8:E1/1.9! 10:B1/.7 11:D2/1.6 13:E2/.78 14:G2/1.6"),
    'a': ('G3 B3 C#4 F#4','C#4 F#4 G4 B4',
          "0:A1/1.9 2:E2/.7 3:A2/1.25 5:G2/.75 6:E2/1.66 8:A1/1.45 10:E2/2 12:F#2/.8 13:E2/.74 14:C#2/1.45"),
    'c': ('G3 B3 D4 E4','E4 G4 B4 D5',
          "0:C2/3! 3:G1/1.33 5:B1/.78 6:C2/1.54 8:C3/1.2 10:G2/1.65 12:D2/.87 13:E2/.85 14:C2/1.56"),
    'b': ('F#3 A3 D#4 G4','D#4 F#4 A4 D5',
          "0:B1/2.6! 3:F#2/1.55 5:A2/.82 6:B2/1.5 8:B1/1.5 10:F#2/.7 11:A2/1.55 13:F#2/.8 14:D#2/1.5"),
    'E': ('G3 D4 F#4 B4','E4 G4 B4 D5',
          "0:E1/2! 2:B1/.71' 3:E2/1.55 5:G2/1.7^ 7:D2/.85 8:E2/2.35 11:B1/1 12:E1/1.6 14:F#1/.94 15:G1/.83"),
    'A': ('G3 C#4 E4 F#4','E4 G4 B4 C#5',
          "0:A1/2.4 3:E2/.7 4:G2/1.4 6:C#3/1.65 8:A2/1.42 10:E2/.74 11:G2/.8 12:A2/1.6 14:E2/1.45"),
    'm': ('G3 B3 C4 E4','C4 E4 G4 B4',
          "0:A1/2.17 3:E2/1.6 5:A2/.82 6:G2/1.4 8:A1/2 11:B1/.88 12:C2/.83 13:E2/.8 14:A1/1.25"),
    'd': ('F#3 C4 E4 A4','C4 E4 F#4 B4',
          "0:D2/1.99 2:A1/.71 3:C2/1.67 6:D2/1.86 8:F#2/1.27 10:A2/.79 11:C3/1.45 13:A2/.67 14:F#2/1.6"),
    'g': ('F#3 A3 B3 D4','D4 F#4 A4 B4',
          "0:G1/3 3:D2/.75 4:F#2/1.73 6:G2/1.8 8:B1/1.95 11:D2/1.34 13:F#2/.7 14:G2/1.65"),
    'f': ('A3 C4 E4 G4','E4 G4 A4 C5',
          "0:F#1/2.8 3:C2/1.66 5:E2/.66 6:F#2/1.66 8:A2/2.3 11:E2/.8 12:C2/.87 13:A1/.72 14:F#1/1.45"),
    'h': ('F#3 B3 D4 G4','D4 G4 A4 B4',
          "0:G1/3 3:D2/1.6 5:F#2/.86 6:G2/1.85 8:G1/1.8 11:D2/.85 12:B1/2 14:D2/1.45"),
    't': ('G3 B3 D4 F#4','D4 G4 B4 E5',
          "0:E1/2.9! 3:B1/1.7 5:E2/.82 6:G2/1.37 8:D2/2.23 11:A1/.87 12:C2/.75 13:D2/.75 14:F#2/1.7"),
}


def rhythm(s):
    for b,letter in enumerate('eacbEAmd'+'eacbEAfb'+'gcfbtcmd'+'EAcbeAcb'+'hcfbtcmd'+'eacbEAfb'):
        t=b*16
        section=b//8
        bar=b%8
        bright=section in [2,4]
        solo=section==3
        end=bar==7
        stop=bar==3 and section in [1,3,5]
        take='Riding High Break' if bright else 'DnB Classic Break' if solo else 'Tight Funk Break'
        s.breakbeat('groove',b,take,.5 if stop else .75 if end else 1,bar,gain=0 if not bright else -3)
        if not stop:
            s.breakbeat('perc',b,'Freestyle Conga Topper',.75 if end else 1,(b+1)%16,gain=-3)
        if bright or section in [1,5]:
            s.breakbeat('aux',b,'Shakers Delight Break',.5 if stop else .75 if end else 1,b%2,gain=-7)
        kick=['0 3:-6 8 11:-6','0 6 8 11:-7 14','0 3:-8 6 10 13:-8','0 6 8 11:-9'][b%4]
        kit(s,b,'0 3 6' if stop else '0 6 8' if end else kick,
            '4' if end or stop else '4 10:-45 12' if bar%2==0 else '4 12',
            ride='0 2:-16 4:-8 6 8 10:-12 12 14:-7' if bright else '',
            crash=(49 if section%2==0 else 57) if bar==0 else 0,gain=-1.1 if not bright else 0)
        if end:
            fill(s,b,[0,3,1,3,0,3][section],.7)
            s.note('drums',t+14,49,2,88,lane='cym')
        if stop:
            s.drums(b,36,'10 12',lane='kick')
            s.drums(b,38,'10 12',lane='snare')
            s.note('drums',t+12,57,1,106,lane='cym')
        elif bar==3:
            fill(s,b,4,-3)
        chord,guitar,bass=CHORDS[letter]
        s.line('bass',b,bass if not stop else '0:B1/2 3:F#2/2 6:B2/1.2 10:B1/1.4 12:D#2/2.2v',98)
        keys='piano' if bright else 'rhodes'
        for pos,dur,vel in [[(0,2.95,94),(5,1.8,81),(9,2,85),(13,1.88,84)],
                            [(0,2.4,90),(3,1.55,77),(6,4.73,93),(12,2.46,81)],
                            [(0,4.1,94),(6,1.5,88),(10,4.2,89)],
                            [(0,1.5,85),(3,2.1,92),(6,3.6,92),(11,1.7,83),(14,1.8,88)]][b%4]:
            if stop and pos>6:
                continue
            s.chord(keys,t+pos,chord,dur,vel,.005,gain=.8 if bright else 0)
        if not solo and not stop:
            funk(s,t,guitar,['0 1x 3! 5x 6 7x 9x 10! 12x 14','0x 2+ 5x 7 9x 10 12x 13! 15x',
                            '0! 2 4x 5x 6! 8x 10+ 13 15x','1x 2 3 5x 6! 8x 10+ 12x 13 14!'][b%4],
                 -3 if bright else -1.2)
        if bright:
            s.chord('strings',t,[midi(n)+12 for n in chord.split()[:3]],15.5,88,.01,gain=1)
        if bar in (2,5) and not solo:
            s.chord('organ',t+5,guitar,2.6,87,0)
            s.chord('organ',t+10,guitar,4.8,89,0)

A="""
0:B4/1.68! 3:D5/.91 4:E5/2.85^~ 8:B4/1.5 10:A4/.81* 11:G4/1.62 14:E4/2.6 |
2:F#4/1.1 3:G4/1.8 6:B4/2.64~ 9:A4/1.3* 11:G4/.75 12:E4/2.75 15:C#4/.8* |
0:D4/2! 3:E4/.86 4:G4/2.78^ 8:B4/1.8! 10:C5/1.67 12:D5/2.8~ 15:B4/.78 |
0:A4/1.42 3:F#4/1.83* 6:D#4/2.72 10:F#4/1.42! 12:B4/2.91!v |
0:B4/1.68! 3:D5/.91 4:E5/2.85^~ 8:F#5/1.69 10:G5/.86 11:F#5/1.6 14:E5/2.6 |
2:C#5/1.1 3:B4/1.7 6:A4/2.5 9:G4/.96 10:A4/.88 11:B4/.81 12:C#5/2.92^~ |
0:C5/1.35 2:B4/1.6 4:A4/2.8~ 8:G4/.82 9:A4/1.57 11:B4/.97 12:C5/1.54 14:E5/1.63! |
0:D5/3.9~ 5:B4/1.07* 6:A4/2.8 10:F#4/1.66 12:A4/2.92!v"""
A2="""
0:B4/1.65 3:D5/.99 4:E5/3.19^ 8:B4/1.5 10:A4/.81 11:G4/1.7 14:E4/2.6 |
3:A4/.8 4:B4/1.45 6:C#5/2.82 10:B4/.8 11:A4/.85 12:G4/2.68 15:E4/.85 |
0:G4/1.69 3:A4/.9 4:B4/2.88^ 8:D5/1.5 10:C5/.85 11:B4/1.48 14:A4/2.46 |
3:F#4/1.56 6:D#4/1.79 10:A4/1.65 12:B4/2.54v! |
0:B4/1.59 3:D5/.87 4:E5/2.87~ 8:B4/1.67 10:D5/.87 11:E5/1.69 14:F#5/2.64^ |
3:E5/1.38 6:C#5/2.74 9:E5/.9 10:C#5/.85 11:B4/.85 12:G4/2.61 15:E4/.88 |
0:A4/1.5 2:C5/1.58 4:E5/2.3 7:F#5/.8 8:E5/1.85 10:C5/.91 11:A4/2.2 14:B4/1.59 |
0:D#5/2.61 3:E5/.87 4:F#5/3.81~ 9:B4/2.39 12:A4/2.67v"""
B="""
0:G5/5.28~ 6:F#5/1.8 8:D5/2.85 11:B4/1.83 14:A4/1.54 |
0:G4/2.44 3:B4/1.46 6:D5/2.81^ 9:E5/.93 10:F#5/1.57 12:G5/3.48! |
0:A5/2.46~ 3:G5/1.78 6:E5/2.97 10:C5/1.74 12:A4/2.48 15:C5/.78 |
0:B4/2.77 3:D#5/1.65 6:F#5/2.46 9:A5/1.54 11:G5/.88 12:F#5/1.67 14:D#5/1.65 |
0:E5/4.87~ 5:B4/.86 6:D5/1.95 8:F#5/2.44 11:D5/1.33 14:A4/1.63 |
0:C5/3~ 4:E5/1.61 6:G5/3.5 10:E5/1.69 13:D5/1.53 15:B4/.69 |
0:C5/1.8! 2:E5/1.62 4:A5/2.7 7:G5/.8 8:F#5/1.76 10:E5/1.77 12:C5/2.5 15:B4/.83 |
0:A4/2.2 3:D5/.94 4:F#5/1.66 6:E5/2.87 10:D5/4.62~"""

def theme(s,b,second=False):
    melody=A2 if second else A
    s.line('sax',b,melody,99,gain=-.15 if not second else -2.9,jitter=.007)
    for j in ([0,3,4,7] if not second else [0,1,2,3,4,6,7]):
        s.line('trumpet',b+j,melody.split('|')[j],98,gain=.53 if second else -2.7,jitter=.010)
    for j,voicing in enumerate(['E3 G4 B4','A3 C#4 E4','G3 B3 E4','B3 F#4 A4',
                                'E3 D4 G4','A3 C#4 G4','F#3 C4 A4' if second else 'A3 C4 E4',
                                'B3 D#4 A4' if second else 'D3 C4 F#4']):
        start=(b+j)*16
        if j%4==3:
            brass(s,start+10,voicing,1.25,101,-2.4)
            brass(s,start+12,voicing,2.52,110,-2.4,fall=True)
        elif j%4==1:
            brass(s,start,voicing,1.12,94,-2.4)
            brass(s,start+5,voicing,1.5,96,-3)
            brass(s,start+12,voicing,.92,102,-1.9)
        elif j%4==0:
            s.note('bone',start,voicing.split()[0],1.5,114)
            s.note('bone',start+4,'E4',3.2,111,bend=-1.1)
            brass(s,start+9,voicing,1.23,96,-2.8)
        else:
            brass(s,start+6,voicing,1.65,99,-1.65)
            brass(s,start+9,voicing,1.29,104,-2.1)
    if second:
        s.line('piano',b+3,'0:B4 1:C5 2:D5 3:D#5 4:F#5 5:A5 6:B5/1.25! 10:A5/1.45 12:F#5/2.4',95,lane='solo')


def build(cut=None):
    s=desk(126,48,118,.0045,cut)
    rhythm(s)
    theme(s,0)
    theme(s,8,True)
    theme(s,40,True)
    later(s)
    return s

def sweep(x, seconds_per_bar, drive=4):
    # Moving band-pass resonance of a foot pedal feeding a small valve combo.
    from scipy import signal
    y=np.zeros_like(x)
    t=np.arange(len(x),dtype='float32')/float(RATE*seconds_per_bar)
    peak=2.9+1.9*np.sin(4*np.pi*t-.81)+.94*np.sin(10*np.pi*t+.7)+1.1*np.sin(16*np.pi*t-.1)
    peak=np.clip(peak,0,6)
    x=np.tanh(drive*x)/drive
    for i,f in enumerate([309,438,618,876,1236,1752,2472]):
        b,a=signal.iirpeak(f,2.3,RATE)
        weight=np.maximum(0,1-abs(peak-i))
        y+=signal.lfilter(b,a,x,axis=0).astype('float32')*weight[:,None]
    return np.tanh((x*.58+y*3.45)*4)/3.85


def later(s):
    s.tracks['bass']['gain']+=1.55
    s.channel('wah',-6,-.13,.91,121,7300,((450,-2,.92),(3480,2.9,.94)),(-17,2,21,107),
              {'room':-13,'plate':-17},(3,-16,.27),mod=lambda x:sweep(x,16*s.tick))
    for b in [16,32]:
        s.line('flute',b,B,97,gain=-.56)
        for j in [0,1,3,4,7] if b==16 else range(8):
            s.line('sax',b+j,B.split('|')[j],93,gain=-2.2,shift=-12,jitter=.010)
        for j,shape in enumerate(('B3 D4 G4','C4 E4 G4','A3 C4 E4','B3 F#4 A4',
                                  'G3 B3 D4','G3 E4 B4','A3 G4 C5','D3 C4 F#4')):
            t=(b+j)*16
            if j in (1,3,6):
                brass(s,t+2,shape,1.15,90,-2.2)
                brass(s,t+6,shape,2.9,96,-1.62,bend=True)
            if not j%2:
                brass(s,t+10,shape,1.45,95,-2.3)
                brass(s,t+13,shape,1.27,101,-1.33)
            if b==32 and j in (0,2,5,7):
                s.line('trumpet',b+j,B.split('|')[j],94,-3.8)
        brass(s,b*16+7*16+10,'D3 F#4 C5',1.49,105)
        brass(s,b*16+7*16+12,'D3 F#4 B4',2.73,111,fall=True)

    # A guitar chorus in the center, with a four-bar sax answer.
    s.line('strat',24,"""
    0:E4/1.88 2:G4/1.59 4:A4/.92 5:Bb4/.82 6:B4/2.66^~ 9:D5/.93 10:B4/1.5 12:G4/2.46~ 15:E4/.8 |
    0:C#4/1.32 2:E4/.84 3:G4/2.6~ 6:A4/2^! 8:G4/1.36 10:E4/.8 11:C#4/.88 12:E4/2.81~ |
    0:G4/1.72 2:B4/1.64 4:D5/2.85^! 7:E5/.82 8:D5/1.65 10:B4/1.95 12:A4/1.34 14:G4/1.56 |
    0:F#4/2.79 3:D#4/1.7 6:B3/1.92 10:A4/1.43 12:B4/2.3v""",105,lane='wah')
    s.line('sax',28,"""
    0:E4/.88 1:G4/.91 2:A4/.83 3:Bb4/.69 4:B4/3.51^~ 8:D5/1.38 10:B4/1 11:A4/.84 12:G4/2.72 |
    0:C#4/1.65 2:E4/.94 3:F#4/.79 4:G4/1.42 6:B4/2.46~ 9:A4/.83 10:G4/.84 11:E4/.8 12:C#4/2.87~ |
    0:D4/1.54 2:G4/1.64 4:B4/.91 5:C5/.82 6:D5/2.52 9:B4/.82 10:G4/1.66 12:E4/1.77 14:D4/1.44 |
    0:D#4/1.67 2:F#4/1.79 4:A4/.83 5:B4/.91 6:D#5/2.7! 9:F#5/.77 10:D#5/.8 11:B4/.8 12:A4/3.25v
    """,103)
    for j in range(8):
        shape=['D4 G4 B4','A3 E4 G4','C4 G4 B4','B3 D#4 A4'][j%4]
        s.chord('piano',(24+j)*16+3,shape,1.82,95,.006,gain=1.4)
        s.chord('piano',(24+j)*16+10,shape,2.07,87,.012,gain=2)
        if j%4==3:
            for k in [10,12]:
                brass(s,(24+j)*16+k,shape,1.33,104,-1.5)
    for b in range(40,48):
        s.chord('strings',16*b,[midi(n)+12 for n in CHORDS['eacbEAfb'[b-40]][0].split()[1:]],
                14.5,97,gain=-1.5)


if __name__=='__main__':
    import sys
    n=int(sys.argv[1]) if len(sys.argv)>1 else None
    output('0',TITLE,build(n).render())
