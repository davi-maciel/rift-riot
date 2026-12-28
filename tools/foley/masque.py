"""Midnight Masque. Canal, stone arch, winged gondola and mechanical peacock.

The two water beds and small cuts of paper, locks and brass come from
the game's lossless masters. Keep the original 48 kHz slot lengths so
every existing sound stays at its own timestamp in the effects bank.
"""
import numpy as np

from interface import BELL
from scenes import air, bed, loop
from sources import SR
from studio import (breeze, clock, eq, fade, hiss, mix, modal, noise, pitch,
                    rand, room, sat, save, scatter, seed, shape, take, thump, unit)

SLOTS = {'route6': 108515, 'visit6': 87470, 'encore6': 85623}
TIMBER = [(1., 0., .85), (1.08, -7., .69), (2.35, -6., .41),
          (3.51, -10., .37), (5.59, -14., .21)]
CRYSTAL = [(1., 0., 1.), (1.006, -4., .79), (2.64, -8., .54),
           (3.49, -16., .49), (4.8, -11., .24)]
GILT = [(1., -4., .69), (1.71, 0., .96), (2.28, -6., .53),
        (3.94, -8., .64), (5.07, -11., .43), (8.64, -17., .31)]


def print_cue(name, *layers, decay, wet):
    """Center the low end. Keep the stereo movement in the room reflections."""
    x = mix(*layers)
    mid = x.mean(axis=1)
    side = eq(x[:, 0] - mid, 126)
    x = sat(unit(np.column_stack((mid + side, mid - side))), 1.86)
    y = room(x, decay, wet, True, color=9100, delay=.013)
    assert len(y) >= SLOTS[name]
    save(name, fade(eq(y, 39, 17200)[:SLOTS[name]], .00039, .084))


def ripple(d, count, width=1.):
    """Distributed splashes with independently pitched, fast-decaying bubbles."""
    layers = []
    for _ in range(count):
        t = clock(rand(.021, .128))
        hz = 10 ** rand(2.2, 3.35)
        p = pitch(t, [hz, hz * rand(1.14, 1.45), hz * 1.59])
        x = np.sin(p) + .24*np.sin(1.93*p) + .28*unit(eq(noise(len(t)/SR), 1370, 12100))
        drop = fade(x * np.exp(-5*t/t[-1]), .0014, .004)
        a = rand(0., 1.)
        layers.append((drop, rand(-7., 1.) - 10*a, a*d, width*rand(-.93, .93)))
    return unit(mix(*layers))


def oarlock(d, f):
    """Wooden rowlock under load, releasing in irregular stick-slip impulses."""
    t = clock(d)
    p = pitch(t, [f, .93*f, 1.27*f, .62*f])
    buzz = np.sin(p + .31*np.sin(p*.111)) + .5*np.sin(2.08*p) + .27*np.sin(3.35*p)
    rough = unit(eq(noise(d), 41, 165))
    grain = (.58+.37*np.sin(pitch(t, [33, 21, 48, 19]))) * (.71+.66*rough)
    x = buzz*grain + .32*unit(eq(noise(d), 516, 2640))
    return unit(fade(shape(x, [.19, .85, .43, 1., .12]), .024, .091))


def canal():
    seed('Masque / waterline')
    water = shape(bed(3, 131, 1180, .64), [.57, .94, .73, .65, .96, .53, .79, .57])
    current = shape(air(69, 478), [.36, .43, .87, .48, .61, .77, .45, .36])
    wash = [(water, -3.7), (current, -3.8), (air(812, 3810), -15.)]
    # The travelling boat pulls past the stage. Dip, pull, unload the
    # oarlock, then a much smaller spray as the blade leaves the water.
    for i, at in enumerate((.54, 3.39, 6.11, 8.44, 10.83, 13.32, 16.13, 18.65)):
        side = .79 - i*.223
        depth = 1. - abs(side)
        gain = -12.3 + depth*3.5
        scoop = take('ambience0', 1.12, rand(.51, .88), 162, 7530, rand(16.94, 17.31))
        wash += [(modal(.29, rand(131, 188), TIMBER, .0021, 6, .15), gain-4, at, side),
                 (fade(scoop, .18, .25), gain+5, at+.019, [side, side-.16]),
                 (ripple(.47, 43, .32), gain-2, at+.037, side),
                 (breeze(.86, [193, 427, 760, 531, 194, 165]), gain-6, at+.024, [side, side-.09]),
                 (ripple(.26, 19, .27), gain-6., at+.69, side-.14)]
        if i in (1, 3, 4, 6):
            wash.append((oarlock(rand(.21, .43), rand(161, 224)), gain-6.5, at+.42, side))
    # One distant bell and the two separate returns from the canal walls.
    toll = modal(5.83, 118., BELL, .014, 4.46, shimmer=.00083)
    wash += [(toll, -11.8, 5.17, -.42), (toll, -14.9, 5.34, .64),
             (eq(toll, 212, 1190), -19., 5.62, -.14)]
    loop('ambience6', *wash)


def crossing():
    seed('Masque / stone vault')
    # Close reflections under the bridge give way to the taller, brighter
    # opera house. Change the size of the space across the same bow wave.
    bow = take('ambience0', 1.83, .55, 94, 3800, 16.91)
    splash = ripple(1.69, 146)
    stone = room(mix((bow, 1.8), (splash, -5.)), .27, -5., True, 1790, .008)
    curtains = []
    for sign in (-1, 1):
        curtains += [(breeze(.8, [393, 731, 1894, 824]), -8., .78, [0, sign*.54, sign*.9]),
                     (scatter('move_fan', .67, 24, rate=.65, lo=772), -6., .79, [0, sign*.69]),
                     (hiss(.59, 3211, 10221, .164), -15., 1.14, sign*.65)]
        for j in range(8):
            delay = 1.08 + j*.048 + rand(0., .027)
            curtains.append((modal(.42, rand(1335, 2342), CRYSTAL, .0017),
                             rand(-19., -12.), delay, sign*(.29+.081*j)))
    print_cue('route6', (stone, -.5), (thump(.41, 68, 1.3), -3.8),
              (breeze(1.31, [86, 171, 74, 88]), -3.3, .013, [-.21, 0, .37]),
              (splash, -7., .05, [.52, -.32, .64]),
              (take('versus', .152, .53, 241), -5., .902, .09),
              (modal(1.31, 155., BELL, .013, 2.72), -1.8, .913, .24),
              (modal(1.24, 178., GILT, .005, 3.85), -8., .939, -.39),
              *curtains, decay=1.38, wet=-10.8)


def wings():
    seed('Masque / winged gondola')
    # Three strokes, each with separate leading and trailing edges. The
    # rower's wooden oar and bronze fittings pass between the first two.
    layers = []
    for i, (at, side) in enumerate(((0., -.76), (.47, -.39), (1.087, -.04))):
        d = (.394, .557, .339)[i]
        feather = scatter('move_fan', d*.63, 13, rate=rand(.48, .81), lo=474, hi=8490)
        layers += [(breeze(d, [116, 219, 456, 319, 113], [.14, .83, 1., .31, 0.]),
                    -2.-i, at, [side, side+.21]),
                   (take('move_petal', .239, .41+.11*i, 421, 6510), -4., at+.023, side+.03),
                   (feather, -.51*i, at+.019, [side, side+.28]),
                   (thump(d*.63, 104+13*i, .52), -3.2, at+.046, side*.44),
                   (breeze(d*.62, [2610, 760, 147]), -11.-i, at+.19, side+.24)]
        for j in range(14):
            p = j/14.
            layers.append((hiss(rand(.047, .141), rand(1890, 2720), 9590, .009),
                           rand(-27., -19.)-p*4, at+.04+.21*p, side+.29*p))
    print_cue('visit6', *layers, (oarlock(.32, 238), -8., .093, -.49),
              (modal(.27, 163., TIMBER, .004), -3., .38, -.42),
              (modal(.93, 538., GILT, .002), -5., .415, -.37),
              (take('ambience0', .91, .84, 220, 6980, 17.07), -5., .621, [-.53, .35]),
              (ripple(.61, 42), -9., .61, [-.22, .36]), decay=.96, wet=-12.7)


def peacock():
    seed('Masque / clockwork fan')
    # Escapement release. Successive pairs of enamelled tail vanes lock
    # from the spinal hinge to the tips and leave a canopy of fine rattles.
    leaves = []
    for j in range(17):
        u = j/16.
        at = .048 + .734*(.45*u + .55*u*u)
        for side in (-1, 1):
            pos = side*(.13+.79*u)
            latch = take('cursor', .127, rand(.36, .61), 242, 7710)
            dust = modal(rand(.38, .68), rand(1181, 2419), CRYSTAL, .0011, 4.23)
            leaves += [(latch, rand(-9., -5.)-2*u, at+rand(0., .007), pos),
                       (dust, rand(-22., -14.), at+rand(.016, .052), pos),
                       (hiss(.13, 1340, 11590, .009), -21., at, pos)]
    lift = breeze(.91, [155, 289, 483, 1458, 2411, 6893], [.08, .71, 1., .7, .66, .19])
    plate = modal(1.62, 168., GILT, .003, 3.96, .022, .0026)
    print_cue('encore6', (thump(.52, 71, 2.24), .38), (plate, -5.2),
              (take('versus', .109, .39, 148, 5300), -2.1, .016), *leaves,
              (lift, -8., .051), (thump(.74, 58, 1.08), 1.4, .812),
              (take('move_geyser', .45, .41, 294, 9510), -2.4, .806),
              (modal(1.06, 274., GILT, .004, 3.5), -1.6, .817, -.11),
              (modal(1.31, 105., BELL, .004, 4.1), -.3, .812, .07),
              (hiss(.64, 625, 12100, .021), -8., .806, [.44, -.57]),
              (ripple(.33, 94), -9., .839), decay=1.4, wet=-10.6)


def build():
    canal()
    crossing()
    wings()
    peacock()


if __name__ == '__main__':
    build()
