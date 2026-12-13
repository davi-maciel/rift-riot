"""Offline sequencer and mix desk. Time is in sixteenths, bars count from 0.
The same arrangement is rendered every time, including its player's timing.
"""
from collections import defaultdict
from pathlib import Path
from functools import lru_cache
import os
import re
import random
import subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
import pedalboard as pb
from scipy import signal, ndimage
from instruments import performance, wave, stereo, level, db, loop, midi, IR, RATE

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = Path(os.environ.get('SCORE_OUTPUT', ROOT/'build'/'music'))
MUSIC = ROOT/'assets'/'audio'
METER = pyln.Meter(RATE)

def wrap(y, start, clip):
    """Add the entire tail, including notes crossing a loop point."""
    start %= len(y)
    while len(clip):
        length = min(len(y)-start,len(clip))
        y[start:start+length] += clip[:length]
        clip = clip[length:]
        start = 0


def pan(x, p=0, width=1):
    y = stereo(x)
    if width != 1 and x.shape[1]>1:
        mid = y.mean(axis=1,keepdims=True)
        y = mid + (y-mid)*width
    if p:
        return y*np.sqrt([1-p,1+p]).astype('float32')
    return y


def fx(x, *effects):
    if not effects:
        return x
    board = pb.Pedalboard(list(effects))
    # Roll from the end to warm up filters & modulation on the downbeat.
    tail = min(RATE*2,len(x))
    y = np.concatenate((x[-tail:],x))
    return np.ascontiguousarray(board(y.T,RATE).T[tail:])


def spectral(x, hp=28, lp=None, tone=(), comp=None):
    effects = [pb.HighpassFilter(cutoff_frequency_hz=hp)]
    if lp:
        effects += [pb.LowpassFilter(cutoff_frequency_hz=lp)]
    for freq, gain, q in tone:
        effects.append(pb.PeakFilter(cutoff_frequency_hz=freq,gain_db=gain,q=q))
    if comp:
        effects.append(pb.Compressor(*comp))
    return fx(x, *effects)


def plate(x, name, predelay):
    impulse = stereo(wave(next(IR.rglob(name+'.SDIR'))))
    impulse = impulse/np.sqrt((impulse**2).sum()/2)
    convolved = signal.oaconvolve(x, impulse,axes=0)
    out = np.zeros_like(x)
    wrap(out, round(predelay*RATE), convolved)
    return spectral(out, hp=235, lp=8300)


def delay(x, beats, t, regen=.33, repeats=4):
    y = np.zeros_like(x)
    z = spectral(x,hp=260,lp=4700)
    for k in range(repeats):
        z = z[:,::-1]
        wrap(y,round((k+1)*beats*t*RATE),z*(regen**k))
    return y


def glue(x, target=-14.6):
    """Low-ratio bus compression, headroom for codec overs and a final limiter."""
    x = spectral(x,23, tone=((260,-.75,.8), (7600,.85,.6)))
    x *= db(-17.5-METER.integrated_loudness(x))
    x = fx(x,pb.Compressor(threshold_db=-15,ratio=1.7,attack_ms=26,release_ms=135))
    # Linked-channel look-ahead peak control with a circular envelope.
    x *= db(target-METER.integrated_loudness(x))
    for _ in range(2):
        peak = ndimage.maximum_filter1d(abs(x).max(axis=1), size=1103, mode='wrap')
        gain = np.minimum(1,db(-1.65)/np.maximum(peak,1e-5))
        gain = ndimage.uniform_filter1d(gain, size=815, mode='wrap')
        x *= gain[:,None]
        x *= db(target-METER.integrated_loudness(x))
    return np.clip(x,-.868,.868)


def output(name,title,x,encode=False):
    OUTPUT.mkdir(parents=True,exist_ok=True)
    path = OUTPUT/(name+'.wav')
    sf.write(path,x,RATE,subtype='PCM_24')
    print(f'{name}  {title}  {len(x)/RATE:.3f}s   {METER.integrated_loudness(x):.1f} LUFS   {20*np.log10(abs(x).max()):.1f} dBFS',flush=True)
    if encode:
        MUSIC.mkdir(parents=True,exist_ok=True)
        subprocess.check_call(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),
                               '-codec:a','libmp3lame','-q:a','1','-metadata','title='+title,
                               '-metadata','artist=Rift Riot'+(' feat. CHiAKi' if name in ('title','menu','win') else ''),'-metadata','album=Rift Riot • Original Soundtrack',
                               str(MUSIC/(name+'.mp3'))])
    return path


class Studio:
    def __init__(self, bpm, bars, seed=0, swing=0, cut=None):
        self.bpm,self.bars = bpm,bars
        self.cut = cut or bars
        self.tick = 15/bpm
        self.rng = random.Random(seed)
        self.length = round(self.cut*16*RATE*self.tick)
        self.swing = swing  # seconds late on off sixteenths
        self.events = defaultdict(list)
        self.tracks = {}
        self.halls = {
            'room':('01.0s Live Stage-OST',.009),
            'plate':('1.1s_Vocal Plate',.024),
            'hall':('1.6s_Short Vocal Hall',.036),
            'drum':('0.7s_Drum Plate',.012)}
        self.master = []
        self.bus = {}

    def channel(self, name, gain, p=0, width=1, hp=36, lp=None, tone=(), comp=None,
                sends=None, echo=None, amp=0, effects=None, mod=None):
        self.tracks[name] = locals().copy()
        del self.tracks[name]['self']

    def add(self, name, tick, generator, gain=0, p=0, offset=0, jitter=0):
        if jitter:
            offset += self.rng.uniform(-jitter, jitter)
        if self.swing and tick%2==1:
            offset += self.swing
        if self.cut != self.bars and (tick < 0 or tick >= self.cut*16):
            return
        start = round((tick*self.tick+offset)*RATE)
        self.events[name].append((start, generator, db(gain), p))

    def note(self, inst, t, pitch, dur=1.5, vel=92, gain=0, p=0, lane=None,
             offset=0, jitter=.005, spread=3, **kwargs):
        vel = min(127,max(1,round(vel+self.rng.uniform(-spread,spread))))
        if inst in ('sax','flute','trumpet','bone','clarinet'):
            offset -= {'sax':.021,'flute':.026,'trumpet':.012,'bone':.019,'clarinet':.025}[inst]
        elif inst=='strings':
            offset -= .070
        elif inst=='bass':
            offset -= .008
        hold = dur*self.tick
        self.add(lane or inst,t,lambda:performance(inst,pitch,vel,hold,**kwargs),
                 gain+20*np.log10(vel/100)*1.32,p,offset,jitter)

    def chord(self, inst, t, pitches, dur=2, vel=92, rake=.005, offset=0, jitter=.003,
              gain=0, tilt=0, **kw):
        if isinstance(pitches,str):
            pitches = pitches.split()
        if rake < 0:
            pitches = pitches[::-1]
        move = self.rng.uniform(-jitter,jitter)+offset
        for i,n in enumerate(pitches):
            self.note(inst,t,n,dur,vel+tilt*i,offset=move+i*abs(rake),jitter=.0017,
                      gain=gain,**kw)

    def line(self, inst, bar, notes, vel=96, gain=0, shift=0, lane=None, **kw):
        """score: beat:note/length! (16ths). ! accent, ' ghost, ~ vibrato,
           ^ scoop, v fall, + legato. A vertical bar advances to the next bar."""
        for part in notes.split('|'):
            for token in part.split():
                tick,n,dur,e = re.fullmatch(r'(-?[.\d]+):([A-Ga-g][#b]?\d)(?:/([.\d]+))?([!*+~^v\']*)',token).groups()
                v = vel+13*e.count('!')-16*e.count("'")-7*e.count('*')
                dur = float(dur or 1.4)
                patch = kw.copy()
                if '~' in e:
                    patch['vib'] = .13 if inst=='sax' else .085
                if '^' in e:
                    patch['bend'] = {'sax': -1.85,'bone':-2.3,'trumpet':-.94,
                                     'bass':-2, 'strat':-1.36}.get(inst,-.67)
                if 'v' in e:
                    patch['fall'] = {'sax':-4,'bone':-6,'trumpet':-4.5,'bass':-4}.get(inst,-1.5)
                if '+' in e:
                    patch['release'] = .038
                self.note(inst,bar*16+float(tick),midi(n)+shift,dur,v,gain,lane=lane,**patch)
            bar+=1

    def drums(self,bar,drum,pattern,vel=100,**kw):
        for hit in pattern.split():
            tick,delta = (hit.split(':')+['0'])[:2]
            self.note('drums',bar*16+float(tick),drum,1,vel+int(delta),**kw)

    def breakbeat(self,lane,bar,label,count=1,skip=0,at=0,gain=0,p=0,offset=0,rate=1):
        """count, skip in bars. Optionally splice one part of a percussion take."""
        n = round(count*16*self.tick*RATE)
        def sample():
            z,beats = loop(label,self.bpm*rate)
            start = round(skip*4/beats*len(z))%len(z)
            y = np.tile(z,(int(np.ceil((n+start)/len(z))),1))[start:start+n].copy()
            y[:45] *= np.linspace(0,1,45)[:,None]
            y[-175:] *= np.linspace(1,0,175)[:,None]
            return y
        self.add(lane,bar*16+at,sample,gain,p,offset)

    def render(self, target=-14.6, stems=False):
        mix = np.zeros((self.length,2),dtype='float32')
        sends = defaultdict(lambda: np.zeros_like(mix))
        for name,events in self.events.items():
            d = self.tracks[name]
            x = np.zeros_like(mix)
            for start,gen,amplitude,p in events:
                wrap(x,start,pan(gen(),p)*amplitude)
            x = spectral(x,d['hp'],d['lp'],d['tone'],d['comp'])
            if d['effects']:
                x = fx(x,*d['effects'])
            if d['amp']:
                drive = d['amp']
                x = np.tanh(x*drive)/drive
            if d['mod']:
                x = d['mod'](x)
            x = pan(x,d['p'],d['width'])*db(d['gain'])
            if stems:
                OUTPUT.mkdir(parents=True,exist_ok=True)
                sf.write(OUTPUT/('bus-'+name+'.wav'),x,RATE)
                print(name, len(events),round(float(METER.integrated_loudness(x)),1),round(20*np.log10(abs(x).max()),1),flush=True)
            for bus,level_db in (d['sends'] or {}).items():
                sends[bus] += x*db(level_db)
            if d['echo']:
                duration, vol, fb = d['echo']
                x += delay(x,duration,self.tick,fb)*db(vol)
            mix += x
        for name,x in sends.items():
            mix += plate(x,*self.halls[name])
        for fn in self.master:
            mix = fn(mix)
        return glue(mix,target)
