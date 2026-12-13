"""Smaller arrangements for the cabinet, victory screen and continue screen."""
from studio import output, wave, level, midi
from band import desk, brass, kit, fill, funk
from city import LINES

def call(s,b,word):
    s.channel('shout',-4.8,0,.98,158,14200,((734,-1.5,.8),(3300,-1.4,.8),(8400,1,.7)),
              (-19,2,16,145),{'plate':-12,'room':-17},(3,-16,.29))
    def add(name,p,gain):
        x=wave(LINES/(name+'.wav'))
        s.add('shout',b*16,lambda:x*(.125/level(x)),gain,p)
    add(word,0,0)
    add(word+'-alto',-.46,-7.65)
    add(word+'-low',.46,-8.25)


H={
 'f':('Ab3 C4 Eb4 G4','C4 Eb4 G4 Ab4',
      "0:F1/2.7! 3:C2/1.4 5:F2/.87 6:Ab2/1.75 8:F1/2.44 11:Eb2/.83 12:C2/1.55 14:F2/1.65v"),
 'b':('Ab3 C4 D4 G4','D4 F4 Ab4 C5',
      "0:Bb1/2.58 3:D2/1.65 5:F2/.8 6:Ab2/1.55 8:Bb2/2.38! 11:F2/1.58 13:D2/.7 14:Bb1/1.45"),
 'd':('Ab3 C4 Eb4 F4','C4 Eb4 F4 Ab4',
      "0:Db2/2.65 3:Ab2/2.35 6:C3/1.6 8:Db3/2.11 10:Ab2/1.62 12:F2/1.34 14:Db2/1.56"),
 'c':('E3 Bb3 Eb4 Ab4','E4 G4 Bb4 Eb5',
      "0:C2/2.68! 3:G2/1.71 5:Bb2/.82 6:C3/1.63 8:C2/2.59 11:G1/1.4 13:Bb1/.83 14:C2/1.62"),
 'a':('G3 Bb3 C4 Eb4','C4 Eb4 G4 Bb4',
      "0:Ab1/2.82 3:Eb2/2.33 6:G2/1.7 8:Ab2/2.34 11:Eb2/1.67 13:C2/.74 14:Ab1/1.74"),
 'g':('F3 Ab3 Bb3 Db4','Db4 F4 Ab4 Bb4',
      "0:G1/2.52 3:Db2/1.68 5:F2/.7 6:G2/1.81 8:G1/2.55 11:Bb1/1.43 13:Db2/.8 14:F2/1.53"),
 'e':('G3 Db4 F4 C5','Db4 F4 G4 C5',
      "0:Eb2/2.38 3:Bb1/1.65 5:Db2/.9 6:Eb2/1.75 8:G2/2.2 11:Bb2/1.5 13:G2/.87 14:Eb2/1.56"),
 'F':('A3 C4 E4 G4','C4 E4 G4 A4',
      "0:F1/2.88 3:C2/1.6 5:F2/.76 6:A2/1.7 8:C3/2.37 11:A2/1.44 13:E2/.75 14:C2/1.45")
}

def backline(s,prog,win=False):
    s.tracks['bass'].update(gain=-2.5)
    for b,i in enumerate(prog):
        keys,guitar,bass=H[i]
        t=b*16
        s.line('bass',b,bass,97)
        if b in (0,1) and win:
            for d in ([0,3,6,8,12] if b==0 else [0,6,10,12]):
                s.drums(b,36,str(d),101,lane='kick')
                s.drums(b,38,str(d),98,lane='snare')
            s.note('drums',t,57,8,99,lane='cym')
        else:
            take='Disco Classic Break 01' if win else ('Funky Classic Break' if b<8 else 'Straight Disco Break')
            s.breakbeat('groove',b,take,1 if b%4!=3 else .75,b%4,gain=-.7)
            kit(s,b,'0 6:-5 8 11:-8' if b%2==0 else '0 3:-6 8 10:-6',
                '4 12' if b%4!=3 else '4',crash=49 if b%8==0 else 0,gain=-1.9)
            s.breakbeat('perc',b,'Shakers Delight Break',1,b%2,gain=-4)
        if b%4==3:
            fill(s,b,3 if b%8==7 else 0,-1)
        for j in ([0,6,10,13] if b%2 else [0,3,6,12]):
            s.chord('piano' if win else 'rhodes',t+j,keys,2.5 if j in [0,6] else 1.58,
                    91 if j in [0,6] else 76,.004)
        if b>=2:
            funk(s,t,guitar,'1x 2! 4x 6+ 8x 10 12x 13!' if b%2 else '0 2x 3! 6 7x 9x 10+ 14',-1)
        if win or b>=8:
            s.chord('strings',t,[midi(p)+12 for p in keys.split()[:-1]],15.6,92,.017,gain=-.87)


def title():
    s=desk(116,16,131,.005)
    backline(s,'fbcf'+'fbdc'+'edgc'+'fbdc')
    call(s,2,'riot')
    for b in [0,12]:
        t=b*16
        brass(s,t,'F3 C4 Ab4 C5',2.47,109,bend=True)
        brass(s,t+3,'Ab3 C4 Eb5',1.79,107)
        brass(s,t+6,'C4 Ab4 F5',3.57,112,fall=True)
        brass(s,t+12,'Ab3 C4 Eb5',1.5,101)
        brass(s,t+16,'Bb3 F4 D5',1.84,105)
        brass(s,t+22,'D3 Ab4 C5',1.57,101)
        brass(s,t+26,'F3 D4 Ab4',1.5,106)
        brass(s,t+28,'Bb3 D4 F4',2.4,109,fall=True)
    s.line('piano',0,'9:Ab4 10:C5 11:Eb5 12:F5/2 14:Eb5 | 0:D5/1.75 3:Ab4/2 6:C5/1.5 10:G4/1.6 12:F4/2',98,lane='solo')
    s.line('sax',4,"""
     0:C5/2 3:Eb5/.88 4:F5/3.5^~ 8:Eb5/1.73 11:C5/1.77 14:Ab4/2.6 |
     2:F4/1.7 4:Ab4/1.47 6:Bb4/2.66 9:Ab4/1.62 12:F4/2.71v |
     0:C5/2.18 3:Eb5/.91 4:F5/2.43 7:G5/.8 8:Ab5/2.46!~ 11:G5/1.58 14:F5/1.63 |
     0:E5/1.72 2:Eb5/.88 3:C5/1.77 6:Bb4/2.46 10:G4/1.77 12:E4/3.44v
    """,101)
    s.line('piano',8,"""
     0:G4/2.38 3:Bb4/1.56 5:Db5/.89 6:Eb5/2.54 9:F5/1.55 11:G5/1.46 13:Eb5/1.4 15:Db5/.89 |
     0:C5/2 2:Eb5/1.4 4:F5/2 6:Ab5/2.51 9:G5/1.46 11:F5/.92 12:Eb5/1.67 14:C5/1.62 |
     0:Bb4/3.12 3:Db5 4:F5 5:G5 6:Ab5/2.36 9:F5/.9 10:Db5/.94 11:Bb4/.9 12:G4/2.43 |
     0:E4/2.38 3:Bb4/1.6 6:C5/2.61 9:Eb5/.9 10:E5/.9 11:G5/.9 12:Bb5/3.34
    """,100,lane='solo')
    s.line('sax',14,"0:Ab4/1.62 2:C5/1.45 4:Eb5/1.65 6:F5/3.7~ 10:C5/1.88 12:Ab4/2.63 | 0:G4/1.47 3:Bb4/1.71 6:E5/2.36 9:Eb5/.97 10:Bb4/1.39 12:G4/3.13v",99)
    for b in [3,5,9,11,15]:
        t=b*16
        k='Ab3 Eb4 C5' if b==3 else 'D3 F4 Ab4' if b==5 else 'E3 Bb3 G4'
        brass(s,t+8,k,1.48,98)
        brass(s,t+11,k,1.46,101)
        brass(s,t+14,k,1.5,109)
    return s


def victory():
    s=desk(116,16,522,.004)
    backline(s,'cFcf'+'bead'+'bead'+'gbcF',True)
    call(s,2,'higher')
    for pos,k,d in [(0,'C3 Bb3 E4 G4',1.6),(3,'E3 Bb3 G4 C5',1.6),
                    (6,'G3 Bb3 C5 E5',1.65),(8,'Bb3 E4 G4 Bb4',2.42),
                    (12,'C4 G4 Bb4 E5',2.8),(16,'F3 A4 C5 F5',5.44),
                    (22,'A3 E4 G4 C5',1.7),(26,'G3 C4 E4 G4',1.28),(28,'F3 A3 C4 F4',2.4)]:
        brass(s,pos,k,d,107,bend=pos==16)
    for b in [4,8]:
        melody="""
        0:F4/1.87 3:Ab4/1.74 6:C5/3.54^~ 10:Bb4/1.76 12:Ab4/2.86 |
        0:G4/2.4 3:Bb4/1.61 6:Db5/3.1 10:C5/1.5 12:Bb4/2.71 |
        0:C5/2.68 3:Eb5/2.47 6:G5/2.41~ 9:F5/1.71 12:Eb5/2.64 |
        0:C5/2.76 3:Ab4/1.58 6:G4/2.79 10:F4/1.61 12:Ab4/2.77v"""
        s.line('sax' if b==4 else 'trumpet',b,melody,101,gain=2 if b==8 else 0)
        if b==8:
            s.line('flute',b,melody,90,-2.7)
        for j,k in enumerate(['D3 Ab3 F4','Db3 G3 Bb4','C3 G3 Eb4','F3 C4 Ab4']):
            brass(s,(b+j)*16,k,1.85,100,-1.82)
            brass(s,(b+j)*16+6,k,1.61,96,-2)
    s.line('piano',12,"""
    0:Bb4 1:Db5 2:F5/1.6 4:G5/1.65 6:Ab5/2.48 9:G5 10:F5 11:Db5 12:Bb4/2 14:G4 |
    0:Ab4/2.5 3:C5/1.67 6:D5/1.72 8:F5/2.34 11:Ab5/1.53 13:F5 14:D5 |
    0:C5/1.7 2:E5/1.66 4:G5/1.7 6:Bb5/2.33 9:G5 10:E5 11:C5 12:Bb4/2 14:E5 |
    0:F5/3.3 4:C5/1.5 6:A4/1.74 8:C5/2.69 11:E5 12:F5/3.3""",104,lane='solo')
    brass(s,15*16,'F3 A3 C4 F4',4.64,111,bend=True)
    return s


def encore():
    s=desk(92,12,32,.012)
    for b,k in enumerate('dbfc'+'adgc'+'dbgc'):
        t=b*16
        chord,gt,bass=H[k]
        s.line('jazz',b,bass,88)
        s.breakbeat('groove',b,'Rimshot Dub Break',1,b%8,gain=-.8)
        s.breakbeat('perc',b,'Shaker 01',1,b%2,gain=-7.5)
        kit(s,b,'0 6:-7 10 14:-12',crash=49 if b==0 else 0,gain=-3.1)
        s.chord('rhodes',t,chord,5.67,96,.012)
        s.chord('rhodes',t+6,chord,2.89,78,.005)
        s.chord('rhodes',t+10,chord,4.3,93,.009)
        s.chord('acoustic',t+3,gt,1.44,81,-.006)
        s.chord('acoustic',t+12,gt,1.83,82,-.005)
        if b<4:
            s.chord('strings',t,[midi(n)+12 for n in chord.split()[:3]],15.8,82)
        if b%4==3:
            fill(s,b,4,-6.6)
    head="""
    0:C5/4.73~ 6:Ab4/2.85 10:G4/1.68 12:F4/3.2 |
    0:D4/3.6^~ 5:F4/1.67 8:Ab4/2.8 11:G4/1.73 14:F4/1.69 |
    0:C4/5.14~ 6:Eb4/2.61 9:F4/1.44 12:Ab4/2.54 |
    0:G4/1.82 2:Bb4/1.5 4:C5/3.4~ 8:Bb4/2.42 11:G4/2.4 14:E4/1.84"""
    s.line('sax',0,head,94)
    s.line('piano',4,"""
    0:Eb5/1.87 2:C5/1.6 4:Bb4/1.85 6:G4/3.1 10:Ab4/1.67 12:C5/2.91 |
    0:Eb5/2.46 3:F5/2.85 6:Ab5/2.28 9:G5/1.83 12:F5/2.93 |
    0:Db5/2.5 3:Bb4/1.86 6:G4/3.21 10:F4/1.82 12:G4/2.86 |
    0:E4/2.64 3:G4/1.78 6:Bb4/2.63 9:C5/.92 10:Db5/.88 11:E5/4.1""",95,lane='solo')
    s.line('sax',8,head,91)
    s.line('piano',8,head,81,gain=-2.3,lane='solo',shift=12)
    return s

if __name__=='__main__':
    for name,title,music in [('title','Rift Riot!',title),('win','Take It Higher',victory),
                             ('loss','One More Credit',encore)]:
        output(name,title,music().render(),True)
