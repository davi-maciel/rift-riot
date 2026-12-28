"""Offline sound stage for Rift Riot. Time in seconds, gains in dB, frequencies in Hz."""
import hashlib
import math
from functools import lru_cache

import numpy as np
from scipy import ndimage, signal
import soundfile as sf

from sources import OUTPUT, SR, raw

_rng = np.random.default_rng(0)


def seed(key):
    global _rng
    _rng = np.random.default_rng(int.from_bytes(hashlib.sha256(key.encode()).digest()[:8], 'big'))


def resume_noise(position):
    """Resume a seeded noise stream at a captured sample-generation boundary."""
    generator = _rng.bit_generator
    data = generator.state
    assert data['bit_generator'] == 'PCG64' and not data['has_uint32']
    data['state']['state'] = position
    generator.state = data


def rand(a, b):
    return _rng.uniform(a, b)


def choice(a):
    return a[_rng.integers(len(a))]


def noise(seconds):
    return _rng.standard_normal(samples(seconds))


def samples(seconds):
    return int(round(seconds * SR))


def length(x):
    return len(x) / SR


def clock(seconds):
    return np.arange(samples(seconds)) / SR


def peak(x):
    return np.max(np.abs(x)) if len(x) else 0.


def unit(x):
    return x / max(1e-10, peak(x))


def db(level):
    return 10 ** (level * .05)


def envelope(t, values):
    if np.isscalar(values):
        return np.full(len(t), values)
    # Explicit time/value pairs, or control points equally spaced over the duration.
    if isinstance(values[0], (tuple, list)):
        times, values = zip(*values)
    else:
        times = np.linspace(0, t[-1], len(values))
    return np.interp(t, times, values)


def shape(x, values):
    g = envelope(clock(length(x)), values)
    return x * (g if x.ndim == 1 else g[:, None])


def fade(x, attack=.001, release=.01):
    y = x.copy()
    for chunk, dur in ((y, attack), (y[::-1], release)):
        n = min(len(y), samples(dur))
        if n > 0:
            g = .5 - .5 * np.cos(np.linspace(0, np.pi, n))
            chunk[:n] *= g if x.ndim == 1 else g[:, None]
    return y


def tail(x, seconds, attack=.0005):
    t = clock(length(x))
    return fade(x, attack, .003) * np.exp(-t * 6.91 / seconds)


def cut(x, seconds, release=.012, attack=.0004, start=0):
    i = samples(start)
    return fade(x[i:i + samples(seconds)], attack, release)


def speed(x, ratio):
    if ratio == 1.:
        return x
    n, d = round(ratio * 240), 240
    gcd = math.gcd(n, d)
    return signal.resample_poly(x, d // gcd, n // gcd, axis=0)


@lru_cache(maxsize=256)
def _filter(order, freq, kind):
    return signal.butter(order, freq, btype=kind, fs=SR, output='sos')


def eq(x, lo=0, hi=0, order=2):
    if lo:
        x = signal.sosfilt(_filter(order, lo, 'highpass'), x, axis=0)
    if hi and hi < SR / 2:
        x = signal.sosfilt(_filter(order, hi, 'lowpass'), x, axis=0)
    return x


def sample(lib, key, rate=1, lo=32, hi=0, duration=.5, trim=True, start=0,
           attack=.00045, release=.018, reverse=False):
    """Line up the leading edge of each recorded transient before mixing."""
    x = raw(lib, key)
    if trim:
        level = ndimage.uniform_filter1d(x * x, 96)
        i = max(0, np.argmax(level > np.max(level) * .019) - 84)
        x = x[i:]
    x = x[samples(start):]
    if duration:
        x = x[:samples(duration * rate + .01)]
    if reverse:
        x = x[::-1]
    x = speed(x, rate)
    x = eq(x, lo, hi)
    return unit(cut(x, duration or length(x), release, attack))


@lru_cache(maxsize=40)
def master(name, stereo=False):
    """Read an existing 48 kHz lossless master for layering or resampling."""
    audio, rate = sf.read(OUTPUT / (name+'.wav'), always_2d=True)
    assert rate == SR, name
    return audio if stereo else audio.mean(axis=1)


def take(name, d=.18, rate=1., lo=135, hi=12600, offset=0., back=False):
    """Cut, varispeed and filter a fragment of a dry source, typically <100 ms."""
    x = master(name)
    i = samples(offset)
    x = speed(x[i:i+samples(d*rate+.01)], rate)
    if back:
        x = x[::-1]
    return unit(cut(eq(x, lo, hi), d, min(.026, d*.34)))


def scatter(name, d, n, *, rate=1., lo=1900, hi=14500, g=.068, pos=.08):
    """Uncorrelated debris sprays from both sides of a single source transient."""
    layers = []
    for i in range(n):
        t = (i+rand(0, .86)) / n
        x = take(name, g*rand(.55, 1.54), rate*rand(.68, 1.41), lo, hi, rand(.003,pos))
        layers.append((x, rand(-5,0)-8*t, d*t, (-1)**i*rand(.26,.93)))
    return unit(mix(*layers))


def fabric(d=.16, rate=1., n=None, reverse=False):
    path, start = n or choice([
        ('Cloth, Rustle/320137__owlstorm__blanket-movement-1', .07),
        ('Cloth, Rustle/320141__owlstorm__blanket-movement-3', .54),
        ('Cloth, Rustle/320143__owlstorm__blanket-movement-5', .37),
        ('Paper/tissue-pull', .648),
    ])
    return sample('owl', path, rate, 310, 13000, d, False, start, .004, d * .38, reverse)


def sat(x, drive=1.7):
    """Oversampled, soft saturation for dense transients."""
    x = signal.resample_poly(x, 2, 1, axis=0)
    return unit(signal.resample_poly(np.tanh(x * drive), 1, 2, axis=0))


def pan(x, position):
    t = clock(length(x))
    theta = np.pi / 4 * (1. + envelope(t, position))
    gains = np.column_stack((np.cos(theta), np.sin(theta))) * np.sqrt(2)
    return gains * (x[:, None] if x.ndim == 1 else x)


def mix(*layers):
    """Accumulate (audio, dB, [start, [pan]]) tuples in floating point."""
    out_len = max(len(arg[0]) + (samples(arg[2]) if len(arg) > 2 else 0) for arg in layers)
    stereo = any(arg[0].ndim > 1 or len(arg) > 3 for arg in layers)
    y = np.zeros((out_len, 2) if stereo else out_len)
    for x, level, *params in layers:
        start = samples(params[0]) if params else 0
        if len(params) > 1:
            x = pan(x, params[1])
        elif stereo and x.ndim == 1:
            x = x[:, None]
        if start < 0:
            x = x[-start:]
            start = 0
        y[start:start + len(x)] += x * db(level)
    return y


def pitch(t, hz):
    return 2. * np.pi * np.cumsum(envelope(t, hz)) / SR


def thump(d=.18, hz=66, amount=2.6, drop=.014, drive=1.25):
    """Low membrane with a short pitch impulse, inharmonic overtones and head noise."""
    t = clock(d)
    f = hz * (1 + amount * np.exp(-t / drop) + .17 * np.exp(-t / .047))
    p = np.cumsum(f) * (2 * np.pi / SR)
    skin = unit(eq(noise(d), hz * 2, 880)) * np.exp(-t / .018)
    x = np.sin(p) + .35 * np.sin(1.59 * p) * np.exp(-t / .027) + .28 * skin
    return unit(fade(np.tanh(drive * x) * np.exp(-5 * t / d), .0005, .012))


def hiss(d=.15, lo=1400, hi=12000, attack=.001, release=None):
    return unit(fade(eq(noise(d), lo, hi), attack, d * .68 if release is None else release))


def breeze(d, freq, volume=None, width=.74):
    """Air crossing an opening. A moving bank tracks the changing formant."""
    t = clock(d)
    fm = np.log2(np.clip(envelope(t, freq), 40, 14000))
    x = np.zeros(len(t))
    for note in np.arange(np.floor(min(fm)) - .5, np.ceil(max(fm)) + .6, .5):
        g = np.exp(-.5 * ((fm - note) / width) ** 2)
        x += unit(eq(noise(d), 2 ** (note - .42), 2 ** (note + .42), 3)) * g
    return unit(fade(shape(x, volume or [0, .2, 1, .54, .16, 0]), .001, .014))


def modal(d, hz, modes, attack=.0007, decay=5., bend=0, shimmer=0):
    """Excite independently decaying modes of a plate, pipe, bell or shell."""
    t = clock(d)
    x = np.zeros(len(t))
    p = np.cumsum(hz * (1 + bend * np.exp(-t / .046) + shimmer * np.sin(t * 31.))) * (2 * np.pi / SR)
    for ratio, level, ring in modes:
        if ratio * hz < 19800:
            x += db(level) * np.sin(ratio * p + rand(0, np.pi)) * np.exp(-decay * t / (d * ring))
    return unit(fade(x, attack, .036))


def room(x, decay=.225, level=-19, stereo=False, color=6800, delay=.009):
    """Short synthetic space with early taps and a darker diffuse tail."""
    length_s = decay + delay
    t = clock(length_s)
    layers = [(x, 0)]
    for channel in range(2 if stereo else 1):
        src = x if x.ndim == 1 else x[:, channel if stereo else 0]
        ir = eq(noise(length_s), 250, color) * np.exp(-7.15 * t / decay)
        ir[:samples(delay)] = 0
        for ms, amp in [(11, 1.), (17, -.52), (23, .35), (34, -.15)]:
            i = samples(delay * .25 + .001 * ms * rand(.86, 1.3))
            ir[i] += amp * np.sqrt(np.sum(ir * ir)) * .24
        ir /= max(np.sqrt(np.sum(ir * ir)), 1e-8)
        echo = signal.fftconvolve(src, ir)
        if stereo:
            layers.append((echo, level - 3., 0, 2 * channel - 1))
        else:
            layers.append((echo, level))
    return mix(*layers)


def finish(key, x, *, space=.204, wet=-19, stereo=False, drive=1.58, color=7100):
    x = sat(unit(x), drive)
    if space:
        x = room(x, space, wet, stereo, color)
    x = eq(x, 34, 19000, 2)
    # Keep the full audible release but trim near-silent convolution padding.
    end = np.nonzero(np.abs(x) > db(-61))[0][-1]
    x = fade(x[:end + samples(.012)], .00035, .012)
    save(key, x)


def save(key, x):
    assert np.isfinite(x).all() and peak(x) > 1e-4, key
    x = unit(x) * db(-1.)
    path = OUTPUT / (key + '.wav')
    tmp = path.with_suffix('.wav.part')
    sf.write(tmp, x, SR, subtype='PCM_16', format='WAV')
    tmp.replace(path)
    rms = 10 * np.log10(np.mean(x ** 2))
    print(f'{key:22s} {length(x):5.3f}s {x.ndim}ch RMS {rms:5.1f} dB', flush=True)
