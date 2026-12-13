"""Sample players for the local instruments installed with GarageBand on Mac.
No source recordings are included in Rift Riot. Used at score render time only.
"""
from functools import lru_cache
from pathlib import Path
import re
import struct
import subprocess
import numpy as np
import soundfile as sf
import soxr

RATE = 44100
LOGIC = Path('/Library/Application Support/Logic')
ORCHESTRA = Path('/Library/Application Support/GarageBand/Instrument Library/Sampler/Sampler Files')
LOOPS = Path('/Library/Audio/Apple Loops/Apple')
IR = Path('/Library/Audio/Impulse Responses/Apple/03 Small Spaces')
KEYS = dict(zip('CDEFGAB', (0, 2, 4, 5, 7, 9, 11)))


def midi(note):
    if not isinstance(note, str):
        return note
    k, accidental, octave = re.fullmatch(r'([A-Ga-g])([#b]?)(-?\d+)', note).groups()
    return (int(octave)+1)*12 + KEYS[k.upper()] + {'b': -1, '#': 1, '': 0}[accidental]


def db(v):
    return 10 ** (v/20)


def level(x):
    """Strongest 50 ms, not peak or file average (insensitive to tails)."""
    b = min(2205, len(x))
    y = x[:len(x)//b*b].reshape(len(x)//b, -1)
    return np.sqrt((y*y).mean(axis=1).max()) + 1e-7


def stereo(x):
    if x.ndim == 1:
        return np.column_stack((x, x))
    if x.shape[1] == 1:
        return np.repeat(x, 2, axis=1)
    return x[:, :2]


@lru_cache(64)
def wave(name):
    x, r = sf.read(str(name), dtype='float32', always_2d=True)
    return x if r == RATE else soxr.resample(x, r, RATE)


@lru_cache(None)
def kit(name):
    """Read a local EXS map's note, dynamic layer and CAF frame ranges."""
    label = {'piano':'Steinway Piano 2', 'strat':'Vintage Strat',
             'acoustic':'Acoustic Guitar', 'drums':'SoCal Kit'}[name]
    data = next((LOGIC/'Sampler Instruments').rglob(label+'.exs')).read_bytes()
    blocks, samples = [], []
    # Local EXS instruments use little-endian zone and sample chunks.
    for match in re.finditer(b'TBOS', data):
        pos = match.start()-16
        tag = data[pos+3]&15
        if tag == 3:
            file = data[pos+20:pos+84].split(b'\0')[0].decode()
            if name == 'acoustic':
                file = label+'_consolidated.caf'
            path = next((LOGIC/'EXS Factory Samples').rglob(file))
            samples.append(sf.SoundFile(path))
        if tag == 1:
            root = data[pos+85]
            lo, hi = data[pos+93:pos+95]
            start, end = struct.unpack_from('<II', data, pos+96)
            group, sample = struct.unpack_from('<ii', data, pos+172)
            if name == 'piano':
                if 16 <= group < 21:   # pedal release layers
                    continue
                layer = min(group//4, 4)
                lo, hi = (0,54,75,96,113)[layer], (53,74,95,112,127)[layer]
            blocks.append((root, lo, hi, group, sample, start, end))
    return blocks, samples


@lru_cache(None)
def orchestra(name, short, strong):
    off = 0
    if name in ['trumpet', 'bone', 'flute', 'clarinet']:
        section, loud, soft = {
            'trumpet':('Trumpets','f','mf'), 'bone':('Trombones','ff','mf'),
            'flute':('Flute Solo','f','mp'), 'clarinet':('Clarinet Solo','f','mp')
        }[name]
        spec = '*stac_'+(loud if strong else soft)+'1' if short else '*sus_'+(
            'mf' if name in ['flute','clarinet'] else loud if strong else soft)
        folder = next((ORCHESTRA/section).glob(spec))
        pattern = '*.wav'
    elif name in ['rhodes', 'organ']:
        folder = LOGIC/'Alchemy Samples'/('Keys/Electric Pianos/EPiano Mrk II'
                                          if name == 'rhodes' else 'Organs/60s Transistor Organ')
        pattern = '*.wav' if name == 'rhodes' else '*Organ [A-G]*.wav'
        off = 12
    elif name == 'strings':
        folder, pattern = ORCHESTRA/'String Ensemble', '??f*' if strong else '??[nm]*'
    else:
        section, pattern, off = {
            'bass':('Fingerstyle Electric Bass','IBFIL*.aif',0),
            'jazz':('Upright Jazz Bass','*KBLONS*',0), 'sax':('Alto Sax','YT*',12)
        }[name]
        folder = ORCHESTRA/section
    sources = []
    for p in sorted(folder.glob(pattern)):
        m = re.search(r'([A-G]#?\d)(?:X(\d+))?(?: M)?$', p.stem)
        if m:
            n = midi(m[1])+off
            dyn = int(m[2] or '1')
            sources.append((n, dyn, p))
    if not sources:
        raise ValueError((folder, pattern))
    return sources


@lru_cache(256)
def source(name, n, vel, short=False):
    if name in ('drums','piano','strat','acoustic','muted'):
        zones, samples = kit('strat' if name=='muted' else name)
        choices = [z for z in zones if z[1]<=vel<=z[2] and
                   (8<=z[3]<14 if name=='muted' else z[3] in range(6) if name in ('strat','acoustic') else True)]
        if name=='drums' and n in (42,44,46):
            group = {42:14,44:12,46:9}[n]
            choices = [z for z in choices if z[3]==group]
        root, _, _, _, sample, a, b = min(choices, key=lambda z: (abs(n-z[0]),-z[3]))
        stream = samples[sample]
        stream.seek(a)
        x = stream.read(b-a, dtype='float32', always_2d=True)
        if name == 'drums' and root != n:
            raise ValueError(f'No such drum {n}')
    else:
        strong = vel >= (99 if name=='strings' else 94)
        options = orchestra(name, short, strong)
        dyn = min(7, max(3, round((vel-25)/16))) if name=='bass' else min(5, max(1, round((vel-34)/16)))
        root, _, path = min(options, key=lambda v: (abs(n-v[0]),abs(v[1]-dyn)))
        x = wave(path)
    ratio = 2**((n-root)/12)
    if ratio != 1:
        x = soxr.resample(x, RATE*ratio, RATE, quality='HQ')
    amp = np.max(abs(x), axis=1)
    onset = int(np.argmax(amp>amp.max()*.032))
    start = max(0, onset-130)
    if name == 'strings':
        start = max(0, onset-1800)
    x = x[start:]
    return x * (.125/level(x))


def performance(name, note, vel, hold, bend=0, fall=0, vib=0, release=None, cents=0):
    """Resample with continuous bends at the two ends, delay vibrato until sustain."""
    vel = min(127,max(1,round(vel)))
    tight = name in ('bone','trumpet','flute','clarinet') and hold<.205 and not fall
    # Share recordings between notes in the same dynamic layer, keeping
    # continuous, individual gain and articulation at the sequencer level.
    if name in ('bass','jazz'):
        layer = vel//6*6+3
    elif name == 'piano':
        layer = next(v for v in (53,74,95,112,127) if v>=vel)
    elif name in ('strat','acoustic'):
        layer = 113 if vel<114 else 120
    elif name=='drums':
        layer = vel
    else:
        layer = 110 if vel>=(99 if name=='strings' else 94) else 77
    x = source(name, midi(note), layer, tight)
    if name=='drums':
        if not cents:
            return x
        return soxr.resample(x, RATE*2**(cents/1200), RATE, quality='MQ')
    if release is None:
        release = {'bass':.044, 'jazz':.089, 'rhodes':.165,'piano':.14,'strings':.35,
                   'strat':.055,'organ':.065,'muted':.026,'acoustic':.112}.get(name, .105)
    if tight:
        release = .16
    total = min(len(x), max(220,round((hold+release)*RATE)))
    if bend or fall or vib or cents:
        t = np.arange(total)/RATE
        semis = cents/100 + bend*np.maximum(0,1-t/min(.129,hold*.8))**2
        if vib:
            semis += np.minimum(1,np.maximum(0,t-.125)*4)*vib*np.sin(2*np.pi*(5.3*t+t*t*.22))
        if fall:
            dur = min(.19, hold*.68)
            semis += fall*np.clip((t-hold+dur)/dur, 0, 1)**2
        pos = np.cumsum(2**(semis/12))
        end = int(pos.searchsorted(len(x)-1))
        pos = pos[:end]
        frac = (pos%1).astype('float32')[:,None]
        index = pos.astype(int)
        y = x[index]*(1-frac) + x[index+1]*frac
    else:
        y = x[:total].copy()
    n = min(len(y),round(release*RATE))
    y[-n:] *= np.cos(np.linspace(0, np.pi/2,n))[:,None]**2
    attack = min(50, len(y))
    y[:attack] *= np.linspace(0,1,attack)[:,None]
    return y


@lru_cache(18)
def loop(label, target, source_beats=None):
    """Read rhythm performances with AAC priming removed, then varispeed."""
    if '/' in label:
        path = LOOPS/(label+'.caf')
    else:
        path = LOOPS/'10 Vintage Breaks'/(label+'.caf')
        if not path.exists():
            path = LOOPS/'Apple Loops for GarageBand'/(label+'.caf')
    beats = source_beats or int(re.search(b'beat count\x00([0-9]+)',path.read_bytes())[1])
    data = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-ar',str(RATE),
                                    '-ac','2','-f','f32le','-'])
    x = np.frombuffer(data,dtype='<f4').reshape(-1,2)
    frames = round(60*RATE*beats/target)
    x = soxr.resample(x,len(x),frames)
    return x[:frames] * (.125/level(x)), beats
