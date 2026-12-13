"""Utilities for the four traveling-stage arrangements. 16 steps per bar."""
from instruments import midi
from band import brass


def bassline(s, b, root, shape, pattern, gain=0, inst='bass'):
    """Intervals in scale degrees including a chromatic approach and an octave."""
    third, fifth, seventh = {
        'maj': (4, 7, 11), 'min': (3, 7, 10), 'dom': (4, 7, 10),
        'dim': (3, 6, 10), 'sus': (5, 7, 10)
    }[shape]
    scale={'r':0,'s':2,'t':third,'p':5,'f':fifth,'v':9,'b':seventh,
           'o':12,'n':14,'T':third+12,'l':-5,'a':11,'x':6,'y':1}
    for token in pattern.split():
        pos, tone, sustain = token.split(':')
        note=midi(root)+scale[tone[0]]
        if note<28:
            note+=12
        vel=110 if '!' in tone else 68 if '*' in tone else 96
        s.note(inst, b*16+float(pos), note, float(sustain), vel, gain=gain,
               jitter=.0042, bend=-1.64 if '^' in tone else 0,
               fall=-3.19 if 'v' in tone else 0)


def comp(s,b,inst,pitches,touches,gain=0,rake=.004):
    for i,touch in enumerate(touches):
        t,hold,vel=touch
        s.chord(inst,16*b+t,pitches,hold,vel,rake if not i%2 else -rake,
                gain=gain,jitter=.005)


def accent(s,b,voicing,pattern,gain=-2):
    for tag in pattern.split():
        pos,dur=tag.split(':')
        brass(s,b*16+float(pos),voicing,float(dur.rstrip('!v^')),
              108 if '!' in dur else 91,gain=gain,fall='v' in dur,bend='^' in dur)
