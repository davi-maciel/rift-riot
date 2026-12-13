"""Light the City Up — main groove & sung team selection. F minor, 116."""
from pathlib import Path
import os
from band import desk, brass, kit, fill, funk
from studio import wave, level, output

TITLE='Light the City Up'
LINES=Path(os.getenv('RIOT_VOCALS', Path(__file__).resolve().parents[2]/'build'/'vocals'))

# Fm9, Bb13, Dbmaj9, C7(#9,b13), with a bridge via Ab and half-diminished ii.
KEYS = ['Ab3 C4 Eb4 G4','Ab3 C4 D4 G4','F3 Ab3 C4 Eb4','E3 Bb3 Eb4 Ab4',
        'G3 Bb3 C4 Eb4','G3 Bb3 C4 E4','F3 Bb3 Db4 Ab4','E3 Bb3 Db4 G4']
GT = ['Eb4 G4 Ab4 C5','D4 G4 Ab4 C5','Eb4 F4 Ab4 C5','E4 G4 Bb4 Eb5',
      'Eb4 G4 Bb4 C5','E4 G4 Bb4 C5','Db4 F4 Ab4 Bb4','Db4 E4 G4 Bb4']
BASS = [
    "0:F1/2.6! 3:F2/1 5:Eb2/1.6 7:C2/.8' 8:F1/1.9! 10:Ab1/1.3 12:C2/.8 13:Eb2/1.6 15:A1/.9",
    "0:Bb1/3.1! 4:F2/1 6:Ab2/1.4 7.5:Bb2/.7' 8:Bb1/2.4 11:F2/1.3 13:D2/.85' 14:C2/1.6",
    "0:Db2/2! 3:Ab1/1.35 5:C2/.7' 6:Db2/1.8 9:Ab1/.8' 10:Db2/1.65 12:C2/1.5 14:Ab1/1.2 15:B1/.65'",
    "0:C2/1.85! 2:G1/.7' 3:C3/1.4 5:Bb2/1.4 7:G2/.69' 8:C2/2.6 11:C2/1 12:Eb2/1 13:E2/1 14:G2/1.66v",
    "0:F1/2 2:C2/.8' 3:F2/1.4 5:Ab2/1.75^ 7:C2/.83 8:F1/1.4 10:Eb2/1.68 12:F2/1 13:Eb2/.8 14:C2/.7 15:A1/.8",
    "0:Bb1/1.7! 2:F2/1 3:Ab2/1.6 6:Bb2/1.55 8:Bb1/2! 11:Bb1/1 12:C2/.8 13:D2/.8 14:F2/1.75",
    "0:Db2/2.4! 3:Db3/1.4 5:C3/.7' 6:Ab2/1.4 8:Db2/2.5 11:Db2/.7 12:Eb2/.9 13:C2/1 14:Ab1/1.56",
    "0:C2/2.5! 3:G1/1.6 5:C2/.8' 6:C3/1.4 8:Bb2/1.6 10:G2/1.1 12:E2/1 13:C2/.9 14:Eb2/.95 15:E2/.74",
    "0:Ab1/3 3:Eb2/1.8 6:G2/1.6 8:Ab2/2.3 11:Eb2/1.6 13:Bb1/1.55 15:Ab1/.8",
    "0:A1/1.8 3:C2/2.4 6:F2/1.4 8:A1/2! 11:C2/1.6 13:Eb2/.8 14:F2/1.5",
    "0:G1/2.7 3:Db2/1.4 5:F2/1 6:G2/1.8 8:G1/2.5 11:Bb1/1 12:Db2/1.5 14:C2/1.4",
    "0:C2/3 4:G2/.86 5:E2/1.45 7:C2/.8 8:G1/2 10:Bb1/.6 11:C2/1.6 13:E2/.78 14:G2/1.69v",
]


def hook(s, bar, pad=False, adlib=False):
    def take(name, lane, gain=0, p=0):
        path=LINES/(name+'.wav')
        if path.exists():
            x=wave(path)
            s.add(lane,bar*16,lambda:x*(.125/level(x)),gain,p)
    take('lead','lead')
    if pad:
        take('alto','choir',0,-.39)
        take('low','choir',-1,.39)
    if adlib:
        take('adlib','back')


def answer(s, b, variant=0):
    t=b*16
    brass(s,t,'F3 Ab4 C5',1.23,105,gain=-.6)
    if variant%2:
        brass(s,t+16+5,'Ab3 D4 G4',1,91)
        brass(s,t+16+7,'Bb3 F4 Ab4',1,102)
        brass(s,t+16+10,'Ab3 G4 C5',3.6,108,fall=True)
        s.line('piano',b+3,'5:C5 6:Eb5 7:E5 8:G5/1.72! 10:E5 11:C5 12:Bb4/2.43^',101,lane='solo')
        brass(s,t+16*3+6,'E3 Bb3 G4',1.4,90)
        brass(s,t+16*3+12,'C3 E4 Bb4',1.4,102)
    else:
        brass(s,t+16+6,'Ab3 D4 F4',1.35,103)
        brass(s,t+16+9,'Bb3 F4 Ab4',1.4,100)
        brass(s,t+16+12,'D4 Ab4 C5',2.7,109,bend=True)
        s.line('sax',b+3,'5:G4/1.3^ 7:Bb4/.8 8:C5/2.35!~ 11:Eb5/.95 12:E5/2.9!v',100)
        brass(s,t+16*3+6,'G3 E4 Bb4',1.3,96)
        brass(s,t+16*3+12,'C3 Bb3 G4',2.1,103,fall=True)


def build(cut=None):
    s=desk(116,32,858,.0055,cut)
    s.channel('lead',-4,0,.9,165,14900,((670,-1.6,.84),(3070,-1,1.13),(9100,1.2,.8)),
              (-21,2.45,14,150),{'plate':-14,'room':-17},(3,-17.6,.24))
    s.channel('choir',-11,0,1,190,12400,((1900,-1.5,.9),),(-23,2,14,110),{'plate':-12})
    s.channel('back',-9,.24,1,210,14000,sends={'plate':-12},echo=(4,-14,.3))
    for b in range(32):
        t=b*16
        bridge=b//4 in (3,7)
        key=b%4+4*bridge
        i=b%8 if not bridge else 8+b%4
        light=8<=b<12
        breakdown=24<=b<28
        end=b%8==7
        if not breakdown:
            s.breakbeat('groove',b,'Dry Disco Break',.75 if end else 1,b%8)
            if end:
                fill(s,b,3 if b==31 else 0)
            s.breakbeat('perc',b,'Shakers Delight Break',.75 if end else 1,b%2,gain=-4.2)
            if not light:
                s.breakbeat('aux',b,'Simple Snap Topper',1,b%6,gain=-2)
            kit(s,b,'0 4:-8 8 12:-8' if not end else '0 4 8',
                '4 12' if not end else '4',crash=49 if b%8==0 else 0,gain=-1.8)
        else:
            s.breakbeat('groove',b,'Shakers Delight Break',1,b%2,gain=-4)
            kit(s,b,'0 3:-12 8 10:-10','4 12',gain=-3)
        if b%8==3:
            fill(s,b,4,-3)
        if b%8==6:
            s.note('drums',t+14,57,1,92,lane='cym')
        s.line('bass',b,BASS[i],96,jitter=.003)
        for pos,dur,vel in ([(-.07,4.8,86),(6,1.57,72),(10,3.75,89)] if b%2==0 else
                            [(0,2.35,89),(3,1.55,76),(6,5.2,83),(13,1.2,68)]):
            s.chord('rhodes',t+pos,KEYS[key],dur,vel,.006,offset=.011)
        if not light:
            funk(s,t,GT[key],("1x 2! 4x 5x 7 9x 10+ 12x 14 15x",
                              "0 1x 3! 5x 6 8x 10! 11x 13 14",
                              "0x 2+ 4x 5 7! 9x 10 12x 13x 14!",
                              "1x 2 3! 5x 6+ 8x 9x 10 12!")[b%4],-1 if not breakdown else 1.5)
        if bridge or (16<=b<24):
            s.chord('strings',t,[n+12 for n in
                    [[56,63,67],[58,62,67],[56,60,65],[55,58,64],
                    [55,60,63],[55,60,64],[53,58,61],[52,58,62]][key]],15.6,82,rake=.016)
        if b%4==1 and not light:
            s.chord('piano',t+6,GT[key],2.55,91,.009)
        if b%4==2:
            s.chord('piano',t,KEYS[key],4.2,94,.006)
    for b in [0,4,16,20]:
        hook(s,b,b!=0)
        answer(s,b,b//4)
    s.line('sax',8,"""
    0:C5/2! 3:Eb5/.84 4:F5/4.4^~ 9:Eb5/.9 10:C5/2 12:Ab4/1.45 14:G4/1.6 |
    0:F4/3.5~ 5:D4/.9* 6:F4/2 8:Ab4/1.8 10:C5/1.6! 13:Bb4/.85 14:Ab4/2 |
    0:G4/1.82 2:Ab4/1.5^ 4:C5/3.6~ 8:F5/2.1! 11:Eb5/.98 12:C5/1.51 14:Ab4/1.2 |
    0:G4/2! 3:Bb4/1.24 5:C5/.95 6:E5/2.2! 9:Eb5/1.45 11:C5/4!v """, 99)
    s.line('piano',12,"""
    0:C5/2 2:Eb5/3 5:G5 7:F5 8:Eb5/3 11:C5 12:Bb4 14:G4 |
    0:A4/2! 2:C5 3:Eb5/1 4:F5/1 5:G5 6:A5/2 9:G5 10:F5 11:Eb5 12:C5/2 14:A4 |
    0:Bb4/3 3:Db5 4:F5/2 6:Ab5/2.6! 9:F5 10:Db5 11:Bb4 12:G4/2 14:F4 |
    0:E4/3 3:G4 4:Bb4 5:Db5 6:E5/4! 10:C5 11:Bb4 12:G4/2 14:E4
    """,99,lane='solo')
    for b in [8,12,28]:
        brass(s,b*16+6,'C4 Eb4 Ab4',.93,94,-2.5)
        brass(s,b*16+9,'C4 G4 C5',1.54,96,-2.5)
        brass(s,b*16+16+12,'A3 Eb4 G4' if b!=8 else 'Ab3 D4 G4',1.52,101,-2)
        brass(s,b*16+32+3,'Db3 Ab3 F4',2,93,-2)
        brass(s,b*16+48+6,'C3 Bb3 G4',1.5,99,-2)
        brass(s,b*16+48+10,'E3 Bb3 Db4 G4',2.1,109,-1,fall=True)
    improv=LINES/'adlib.wav'
    if improv.exists():
        x=wave(improv)
        s.add('back',24*16,lambda:x*(.125/level(x)),gain=2.5)
        s.add('back',14*16,lambda:x[182483:]*(.125/level(x)),gain=-1.5)
    # A second line hands the comeback from the rhythm section to the horns.
    s.line('rhodes',24,"""
    0:C5/3 3:Eb5 4:F5/2 6:G5/3! 9:F5 10:Eb5/2 13:C5/3 |
    0:D5/2 2:F5/2 4:Ab5/1.4 7:G5/2 10:F5/1.78 12:D5/2 14:C5 |
    0:F5/2 3:Eb5 4:C5/3 7:Ab4 8:G4/2.5 11:Ab4 12:C5/2 14:Eb5 |
    0:E5/5 6:G5/2 9:Bb5 10:G5/3 13:E5/1 14:C5/2!""",105,lane='solo')
    s.line('sax',28,"""
    0:G4/1.5 2:Ab4/.78 3:C5/2! 6:Eb5/2.4 9:F5/2^ 12:Eb5/2 14:C5/1.6 |
    0:A4/1.98 3:C5 4:Eb5 5:F5 6:G5/3.5~ 10:F5 11:Eb5 12:C5/2 14:A4 |
    0:Bb4/4^~ 5:Db5/.85 6:F5/2.5 9:Db5 10:Bb4/2 12:Ab4/2~ 14:G4/2 |
    0:E4/2 2:G4 3:Bb4 4:C5/2 6:Db5/2 8:C5/1.4 10:G4/4v
    """,96)
    s.tracks["bass"]["gain"]+=1.45
    return s

if __name__=='__main__':
    import sys
    bars=int(sys.argv[1]) if len(sys.argv)>1 else None
    output('menu',TITLE,build(bars).render(stems=bool(bars)))
