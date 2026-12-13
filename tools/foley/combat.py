"""Throws, reversals, finishers, the freeze-frame build and the team release."""
import numpy as np

from impacts import ALLOY, block, contact, take_name
from interface import chime, ring_bell, vinyl
from motion import gust, landing
from studio import (breeze, clock, db, fabric, fade, finish, hiss, mix, modal,
                    pitch, rand, sample, sat, seed, shape, speed, tail, thump, unit)


def pressure(d=.58, hz=50, start=2.24):
    """Deep, diffuse thunder underneath a short close bass transient."""
    storm = sample('thunder', 1, rand(.83, 1.2), 47, 2900, d, False, start, .004, d * .48)
    skin = thump(d * .85, hz, 3.4, .015, drive=1.9)
    air = hiss(d, 125, 1260, .01, d * .83)
    return unit(mix((skin, -1), (tail(storm, d * 2.1), -2, .016), (air, -11, .003)))


def pulse(d, bends, movement=16., shape_curve=None, width=1.):
    """Resonances traveling through a turbulent air column."""
    t = clock(d)
    p = pitch(t, bends)
    y = np.zeros_like(t)
    for harmonic, amp in [(1., -2), (1.49, -6), (2.03, -6), (2.97, -8), (4.01, -14), (6.1, -17)]:
        vibration = width * np.sin(2 * np.pi * t * (movement + rand(-3., 3.)))
        flutter = 1. + .26 * np.sin(t * (130. + harmonic * 6.)) + .16 * np.cos(t * 345.)
        y += db(amp) * np.sin(p * harmonic + vibration * harmonic) * flutter
    x = sat(unit(mix((unit(y), -1), (hiss(d, 340, 1840, .014), -8))), 2.2)
    return unit(fade(shape(x, shape_curve or [0, 1., .74, .34, .093, 0]), .001, .026))


def shatter(d=.376, rate=1.):
    ice = sample('ice', 1, .88 * rate, 470, 13800, d, False, .21, release=d * .48)
    crystal = sample('glass', 1, rate, 750, 13000, d, False, 1.91, release=d * .51)
    stone = sample('prop', 'wood_breaking_01', .56 * rate, 197, 8600, d, release=d * .47)
    return unit(mix((ice, -3), (crystal, -3, .008), (stone, -4)))


def crash(n=0):
    rate = [.79, .89, .82, .76][n]
    impact = contact('heavykick' if n % 2 else 'heavy', [0, 3, 4, 2][n])
    splinter = shatter(.331, rate * [1., 1.15, .78, .92][n])
    prop = ['metal_sheet_06', 'wood_breaking_02', 'metal_sheet_02', 'wood_slam_02'][n]
    debris = sample('prop', prop, rate * .74, 190, 10700, .299, release=.124)
    return unit(mix((impact, 0), (splinter, -5.4, .014), (debris, -7, .011),
                    (pressure(.447, 53. - 2. * n), -2.5, .009),
                    (gust(.235, 180, 1930, False, .72), -7.5, .014)))


def reactions():
    for n in range(4):
        name = take_name('crash', n)
        seed(name)
        finish(name, crash(n), space=.345, wet=-16, drive=1.93)
    for name, up in [('launcher', True), ('spike', False)]:
        seed(name)
        trail = [170, 231, 382, 625, 1140]
        if not up:
            trail.reverse()
        x = mix((contact('heavy' if up else 'heavykick', 3), 0),
                (gust(.394, 182, 2920, up, .81), -4, .01),
                (pulse(.339, trail, 11., width=1.8), -10, .012),
                (thump(.351, 65. if up else 53.), -5))
        finish(name, x, space=.287, wet=-16, drive=1.82)

    seed('throw')
    grip = sample('owl', 'Impacts/shouldergrab', .85, 127, 11200, .206)
    x = mix((grip, -1), (gust(.274, 190, 2670, True, .68), -5),
            (fabric(.24, .77), -4), (contact('heavy', 1), -1, .069),
            (pressure(.36, 64), -4, .072))
    finish('throw', x, space=.317, wet=-16, drive=1.9)

    seed('snap')
    kick = sample('owl', 'Impacts/slap2', .826, 320, 10300, .222)
    x = mix((kick, -2), (contact('heavykick', 1), -1), (vinyl(.154), -7, .071),
            (gust(.32, 90, 3610), -5), (shatter(.24), -6, .03))
    finish('snap', x, space=.302, wet=-14, drive=1.92)

    seed('wall')
    body = sample('prop', 'wood_slam_04', .68, 81, 7100, .319)
    rattle = sample('prop', 'metal_falling_01', .84, 330, 12400, .374, start=.47)
    x = mix((contact('kick', 2), -2), (body, -2), (pressure(.487, 51.), -3),
            (shatter(.355, .56), -7), (rattle, -10, .044))
    finish('wall', x, space=.41, wet=-16, drive=1.96)

    seed('down')
    x = mix((landing(2), -3), (contact('heavykick', 4), -1), (pressure(.69, 50.), -2),
            (fabric(.42, .7), -7, .131), (landing(0), -8., .181))
    finish('down', x, space=.58, wet=-16, drive=1.81)

    seed('ko')
    split = sample('prop', 'wood_breaking_02', .34, 275, 11900, .624)
    x = mix((crash(1), -1), (pressure(1.31, 41.), -2, .031), (split, -4, .034),
            (speed(ring_bell(1.16, 296), .75), -6, .059),
            (shatter(.59, .44), -6, .032, [-.18, -.87]),
            (shatter(.63, .62), -7, .065, [.13, .91]),
            (breeze(.916, [1300, 740, 410, 150, 80]), -7, .043))
    finish('ko', x, stereo=True, space=.978, wet=-13, drive=1.98)


def defenses():
    seed('burst')
    x = mix((pressure(.77, 56), -1), (gust(.476, 88, 3890), -3), (shatter(.523, .79), -3),
            (contact('heavy', 2), -4), (pulse(.441, [315, 139, 101, 81]), -8))
    finish('burst', x, space=.473, wet=-13, stereo=True, drive=1.85)

    seed('push')
    x = mix((block(2), -1), (gust(.342, 126, 2800), -3), (thump(.237, 70.), -4),
            (modal(.346, 486, ALLOY, attack=.005, bend=.35), -10))
    finish('push', x, space=.25, wet=-15)

    seed('reflect')
    x = mix((block(1), -2), (shatter(.25, 1.33), -5),
            (gust(.31, 370, 3120, True), -5), (chime(.484, 879., True), -5, .035),
            (chime(.386, 1318.), -7, .082))
    finish('reflect', x, stereo=True, space=.35, wet=-15)

    seed('clash')
    blade = sample('prop', 'tools_06', .832, 390, 11000, .351)
    x = mix((block(0), -2), (block(3), -6, .017), (blade, -4, .012), (shatter(.22, 1.23), -6),
            (modal(.473, 824, ALLOY, shimmer=.009), -10))
    finish('clash', x, space=.261, wet=-15)

    seed('armor')
    clang = sample('prop', 'metal_sheet_02', .52, 98, 10600, .276)
    shell = sample('prop', 'metal_slam_01', .71, 109, 9200, .293)
    x = mix((clang, -2), (shell, -3), (thump(.268, 82.), -4), (block(3), -5))
    finish('armor', x, space=.238, wet=-17)

    seed('cancel')
    x = mix((gust(.234, 246, 2580, True), -2),
            (vinyl(.19, [1.24, -.2, -.81, -.44, .26, 1.63]), -3),
            (thump(.176, 101.), -5), (chime(.328, 1120.), -6))
    finish('cancel', x, space=.238, wet=-16)


def startup(team=False):
    # Freeze plus the 7-frame wind-up. Pull the air away just before release.
    d = 1.054 if team else .706
    glass = sample('glass', 1, .71, 920, 10800, .284)
    layers = [(shatter(.182, 1.33), -3), (thump(.342, 62, 4.), -2.5),
              (pressure(.426, 48.), -5),
              (breeze(d, [239, 430, 790, 1270, 2060, 4900], [0, .27, .52, .61, 1, .01]), -4),
              (pulse(d, [84, 109, 148, 170, 214, 328], 9., [0, .18, .31, .48, .66, 1., 0]), -12),
              (glass[::-1], -4, d - .29),
              (sample('steam', 1, .53, 1300, 13100, d, reverse=True), -8),
              (ring_bell(.585, 521), -6)]
    for side in (-1, 1):
        layers += [(gust(d * .72, 119, 3520, True, .69), -7, .11, [side * .91, side * .06]),
                   (modal(d, rand(344., 348.), ALLOY, bend=.04, shimmer=.006), -13, 0, side * .71)]
    if team:
        for i, side in enumerate([-.66, .66, 0]):
            when = .163 + .166 * i
            layers += [(chime(.352, [522, 784, 1045][i], True), -6, when, side),
                       (thump(.2, 79. - i * 7.), -6, when),
                       (shatter(.158, .92 + .21 * i), -9., when, side)]
    return unit(mix(*layers))


def beam(d=1.13, root=129):
    grain = sample('steam', 2, .6, 436, 11100, d, release=d * .38)
    core = pulse(d, [root * 2.4, root * 1.24, root, root * .81, root * .64], 21.,
                 [0, 1, .89, .76, .72, .64, .31, 0])
    layers = [(pressure(d * .76), -2), (shatter(.219, .9), -3),
              (core, -5, 0), (grain, -5, .019), (gust(d * .61, 131, 2580), -4)]
    for side in (-1., 1.):
        layers.append((breeze(d, [1440, 630, 1380, 316, 163], [0, 1, .84, .71, .68, .38, 0]),
                       -7, 0, [side * .3, side * .81]))
    return unit(mix(*layers))


def build():
    reactions()
    defenses()
    seed('hyper')
    finish('hyper', startup(), stereo=True, space=.34, wet=-18)
    seed('team')
    finish('team', startup(True), stereo=True, space=.423, wet=-17)
    seed('shot')
    x = mix((thump(.168, 83.), -5), (gust(.342, 166, 2450), -2),
            (pulse(.417, [630, 281, 150, 104]), -7), (shatter(.18), -6))
    finish('shot', x, space=.249, wet=-16)
    seed('beam')
    finish('beam', beam(), stereo=True, space=.43, wet=-15)
