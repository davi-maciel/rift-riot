"""Four circular stereo field recordings. Keep the beds light under the score."""
import numpy as np

from interface import BELL, TINE
from studio import (eq, fade, master, mix, modal, noise, pan, raw, sample, samples,
                    save, seed, shape, speed)

CYCLE = 18.
OVERLAP = 2.
D = CYCLE + OVERLAP


def reference(x):
    """Match long layers by energy rather than the loudest individual droplet."""
    return x * (.16 / np.sqrt(np.mean(x * x)))


def field(lib, key, start, lo=73, hi=14400, duration=D, dual=None, rate=1.):
    x = raw(lib, key, True)
    rate = round(rate * 240) / 240
    if dual is not None:
        # Two non-coincident excerpts from one microphone create a diffuse bed.
        a = x[samples(start):samples(start + duration * rate), 0]
        b = x[samples(dual):samples(dual + duration * rate), -1]
        x = np.column_stack((a, b))
    else:
        x = x[samples(start):samples(start + duration * rate)]
        if x.shape[1] == 1:
            x = x[:, 0]
    return reference(eq(speed(x, rate)[:samples(duration)], lo, hi))


def bed(stage, lo, hi, ratio):
    """Refilter and extend a previous environment into a full stereo layer."""
    audio = speed(master(f'ambience{stage}', stereo=True), ratio)
    src = np.tile(audio, (samples(D) // len(audio) + 1, 1))[:samples(D)]
    return reference(eq(src, lo, hi))


def air(lo=80, hi=727):
    return reference(np.column_stack([eq(noise(D), lo, hi) for _ in range(2)]))


def loop(name, *layers):
    x = mix(*layers)
    assert len(x) == samples(D) and x.ndim == 2
    x = eq(x, 46, 17000)
    n = samples(OVERLAP)
    angle = np.linspace(0., np.pi / 2, n)[:, None]
    y = x[:-n].copy()
    y[:n] = x[-n:] * np.cos(angle) + x[:n] * np.sin(angle)
    # Linked gain for both channels preserves the movement of passing vehicles.
    y = .72 * np.tanh(reference(y) / .72)
    save(name, y)


def sunset():
    seed('Sunset Line')
    ocean = field('sea', 1, .75, lo=204, hi=11700)
    breeze = shape(air(86, 662), [.59, .83, .54, 1., .38, .85, .52, .71])
    trains = field('train', 1, .05, lo=81, hi=8100, duration=6.18)
    train = pan(fade(trains, .57, .91), [-.84, -.71, -.37, .29, .7, .91])
    rails = sample('prop', 'metal_sheet_06', .31, 191, 2240, .51, release=.29)
    track = [(rails, -23. - abs(i - 5.) * 1.3, 4.03 + .257 * i, -.52 + i * .106)
             for i in range(11)]
    loop('ambience0', (ocean, 0), (breeze, -5.), (train, -3.5, 2.11), *track)


def moonfall():
    seed('Moonfall')
    night = field('owl', 'Ambience/night-crickets-ambience-on-rural-property',
                  4.1, 327, 10200, dual=38.2)
    wind = shape(air(85, 1700), [.61, .95, .36, .42, .88, .53, .84, .38])
    water = field('falls', 1, 1.1, 760, 9500, dual=4.5, rate=.71)
    bronze = modal(4.08, 146.83, BELL, .014, 5.2, shimmer=.00064)
    bell = mix((bronze, -17., 0, -.37), (bronze, -25., .173, .48))
    leaves = [(sample('leaves', i, rate, 280, 9400, .81, attack=.048, release=.25),
               level, t, side) for i, rate, level, t, side in [
               (4, .68, -17., 6.1, .53), (11, .81, -19., 6.6, .71), (19, .59, -17., 15.1, -.71)]]
    glass = [(modal(1.83, hz, TINE, .008, 4.7, shimmer=.003), level, t, .54)
             for hz, level, t in [(1174., -23., 11.25), (1760., -26., 11.47), (1320., -24., 12.16)]]
    loop('ambience1', (night, -2.), (wind, -3.), (water, -8.), (bell, 0, 3.09), *leaves, *glass)


def neon():
    seed('Neon Ward')
    drops = field('rain', 3, 6.37, lo=208, hi=13100)
    street = field('rain', 1, 3.7, lo=85, hi=2710)
    traffic = field('cars', 1, 1.31, lo=75, hi=8500)
    sign = sample('loops', 'ambient_02', .83, 111, 3580, 7., trim=False, release=.45, attack=.34)
    motor = sample('loops', 'machine_11', .54, 114, 2210, .968, trim=False, release=.28, attack=.18)
    loop('ambience2', (drops, -2), (street, -5), (traffic, -6), (sign, -23., 8.12, .61),
         (motor, -26., 10.13, -.48), (air(73, 263), -11.))


def falls():
    seed('Titan Falls')
    water = field('falls', 1, 1.12, 201, 14300, dual=5.24)
    spray = field('rain', 2, 2.32, lo=97, hi=4530)
    ravine = air(86, 811)
    bird_a = field('birds', 1, 3.19, 1110, 10900, 4.3, rate=.82)
    bird_b = field('birds', 1, 11.12, 1380, 11100, 3.7, rate=1.08)
    bird_c = field('birds', 1, 24.17, 1210, 10300, 2.7, rate=.72)
    machine = sample('loops', 'machine_06', .37, 97, 2240, 1.21, trim=False, release=.37, attack=.04)
    hiss = sample('steam', 3, .42, 610, 9100, 1.86, attack=.079, release=.91)
    loop('ambience3', (water, -3), (spray, -4), (ravine, -4),
         (fade(bird_a, .19, .46), -8., 2.31, [-.59, -.11]),
         (fade(bird_b, .24, .39), -10., 9.1, [.72, .43]),
         (fade(bird_c, .27, .38), -9., 15.6, [-.62, -.39]),
         (machine, -22., 7.263, -.49), (hiss, -24., 7.34, -.39))


def build():
    sunset()
    moonfall()
    neon()
    falls()
