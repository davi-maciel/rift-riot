"""Common desk layout, brass sections and rhythm-section articulations."""
import numpy as np
import pedalboard as pb
from instruments import midi,RATE
from studio import Studio


def desk(bpm,bars,seed,swing=.006,cut=None):
    s=Studio(bpm,bars,seed,swing,cut)
    # gain, placement, stereo spread, high-pass then low-pass
    s.channel('groove',-2,0,.95,43,None,((108,1.4,.9),(340,-1.7,.8),(8500,1.7,.9)),
              (-15,2,17,108),{'drum':-20})
    s.channel('kick',-1,0,.35,33,7300,((72,2.3,.8),(291,-3,1.1),(2680,1.5,.7)),amp=2.3)
    s.channel('snare',-4,.02,.84,89,None,((223,2,.92),(900,-1.8,.7),(4300,1.7,.8)),
              (-13,2,11,101),{'drum':-13},amp=1.6)
    s.channel('kit',-6,0,1,69,None,((440,-1,.8),),sends={'room':-14},amp=1.5)
    s.channel('cym',-12,.08,.98,566,13600,sends={'room':-18})
    s.channel('perc',-9,.12,1.05,250,13400,sends={'drum':-22})
    s.channel('aux',-9,-.23,1,320,13200,sends={'room':-18})
    s.channel('bass',-4,0,.12,31,7100,((95,.8,1.2),(245,-1.65,.85),(1030,2.2,.7)),
              (-19,3,27,102),amp=3.4)
    s.channel('jazz',-5,-.04,.24,29,8500,((116,1,.7),(310,-2.1,.8),(1546,2.5,.92)),
              (-16,2.6,25,92),{'room':-20},amp=2.5)
    s.channel('piano',-14,-.16,.83,127,15500,((430,-2,.92),(3260,1,.7)),
              (-16,2,19,145),{'plate':-16,'room':-19})
    s.channel('solo',-8,.035,.85,140,16000,((490,-1.45,1),(3000,1,.7)),
              (-18,2,17,120),{'plate':-14},echo=(3,-21,.27))
    s.channel('rhodes',-13,-.27,1.1,113,10000,((480,-1.7,.75),(2640,2,.7)),(-16,2,27,135),
              {'plate':-18},amp=2,effects=[pb.Chorus(rate_hz=.58,depth=.28,centre_delay_ms=9,mix=.21)])
    s.channel('organ',-17,.3,1,200,8100,((665,-2,.94),),(-14,2,12,88),{'room':-16},amp=2.9,
              effects=[pb.Chorus(rate_hz=3.85,depth=.12,centre_delay_ms=6,mix=.34)])
    s.channel('strat',-14,.43,1,257,9400,((1200,-1.7,1.1),(3850,2,.83)),(-18,2,19,107),
              {'room':-16,'plate':-23},amp=3.2)
    s.channel('muted',-15,.38,1,360,8800,((2600,1.2,1),),sends={'room':-14},amp=2.2)
    s.channel('acoustic',-14,.36,1,127,11500,((330,-2,.8),(3900,1.6,.7)),
              (-18,2,19,121),{'plate':-16,'room':-21},amp=1.82)
    s.channel('strings',-19,0,1.17,211,10900,((325,-1.7,1.1),(5450,1.3,.8)),sends={'hall':-11})
    s.channel('trumpet',-12,-.19,.82,216,14500,((2810,-1.9,.87),(7200,1.5,.7)),
              (-17,1.8,13,128),{'room':-15,'plate':-16},amp=1.68)
    s.channel('bone',-11,.16,.78,126,12000,((500,-2,.7),),(-18,2,16,116),
              {'room':-14,'plate':-18},amp=1.8)
    s.channel('sax',-7,.044,.8,147,12200,((825,-2,1.2),(2350,-1.1,.8),(5800,2.25,1)),
              (-19,2.1,21,114),{'plate':-12,'room':-18},(3,-19,.29),amp=1.7)
    s.channel('flute',-7,-.048,.94,235,14500,((2400,-1.6,.8),(7800,1.9,1)),
              (-19,2.2,14,121),{'plate':-12,'hall':-18},(3,-17,.28))
    return s


def brass(s,t,voicing,duration=1.6,vel=100,gain=0,fall=False,bend=False):
    """Bottom to top: trombone, inner voice (sax or brass), lead trumpets."""
    if isinstance(voicing,str):
        voicing = voicing.split()
    for k,note in enumerate(voicing):
        lead = k==len(voicing)-1
        mid = k>0 and not lead
        inst = 'trumpet' if lead or k>1 else 'sax' if mid else 'bone'
        s.note(inst,t,note,duration*(1+s.rng.uniform(-.052,.023)),vel if lead else vel-5,
               gain=gain+(0 if lead else -6.4 if mid else -.35),p=(k-(len(voicing)-1)/2)*-.155,
               jitter=.008,cents=s.rng.uniform(-6,6),
               fall=(-4.4 if lead else -6.1) if fall else 0,
               bend=(-.9 if lead else -1.6) if bend else 0)


def funk(s,t,shape,pattern,level=0):
    for item in pattern.split():
        d,mark = int(item.rstrip('x!+\'')),item[-1]
        if mark=='x':
            s.chord('muted',t+d,shape.split()[:2],.3,55,.008,gain=level-2)
        else:
            s.chord('strat',t+d,shape,1.71 if mark=='+' else .56,
                    95 if mark=='!' else 64 if mark=="'" else 81,
                    -.0047 if d%2 else .0064,offset=.003,gain=level)


def kit(s,bar,kick='',snare='',hat='',ride='',crash=0,gain=0):
    if kick:
        s.drums(bar,36,kick,105,lane='kick',jitter=.002,gain=gain)
    if snare:
        s.drums(bar,38,snare,103,lane='snare',jitter=.003,offset=.008,gain=gain)
    if hat:
        s.drums(bar,42,hat,78,lane='cym',jitter=.005,gain=gain-3)
    if ride:
        s.drums(bar,51,ride,83,lane='cym',jitter=.006,gain=gain-2)
    if crash:
        s.note('drums',bar*16,crash,8,95,lane='cym',gain=gain+.7)


def fill(s,bar,style=0,gain=0):
    # Signed offsets, accents and ghost notes for rolls that lead the downbeat.
    phrase = [
        [(38,12,99),(38,13,66),(48,14,109),(47,14.96,90),(43,15.53,92)],
        [(38,10,88),(38,11,55),(38,11.54,67),(38,12,114),(48,13.5,87),(43,14,104)],
        [(38,8,95),(38,8.7,73),(38,9.35,76),(38,10,118),(48,11.48,95),(47,12,103),
         (48,13,82),(47,13.54,74),(43,14,110),(43,15,102)],
        [(38,11,78),(38,12,110),(38,13,67),(38,13.53,77),(38,14,105),(38,15,85),(38,15.47,95)],
        [(38,14,101),(38,14.65,60),(38,15.31,81)],
    ][style]
    for drum,t,v in phrase:
        s.note('drums',bar*16+t,drum,1,v,lane='snare' if drum==38 else 'kit',
               gain=gain,jitter=.004,offset=.004)
