"""Brushed metal controls, turntable gestures and the opening/closing cards."""
import numpy as np
from scipy import ndimage

from impacts import SHELL
from motion import gust
from studio import (SR, breeze, clock, envelope, eq, fade, finish, mix,
                    modal, sample, seed, thump, unit)

TINE = [(1, 0, .92), (2.01, -6, .62), (3.92, -8, .67), (5.14, -10, .42),
        (6.71, -14, .5), (8.4, -21, .72)]
BELL = [(1., -7, .91), (1.49, -3, .81), (1.975, 0, .98), (2.48, -9, .84),
        (3., -8, .75), (4.11, -4, .92), (5.03, -9, .41), (7.19, -14, .65)]


def vinyl(d=.175, contour=(.35, 1.45, .42, -.99, -.18)):
    """Trace a stylus over a short, filtered percussion groove at variable speed."""
    groove = sample('owl', 'Technology/record_player_loop', 1., 520, 7400, d * 2., False, .21)
    friction = sample('owl', 'Impacts/scrape2', 1., 310, 5800, d * 2.)
    bed = mix((groove, -5), (friction, -2),
              (breeze(d * 2, [900, 1760, 1550, 750]), -3),
              (modal(d * 2, 433, SHELL, decay=1.24, shimmer=.061), -9))
    t = clock(d)
    velocity = envelope(t, contour)
    pos = np.cumsum(velocity) + .061 * SR
    x = ndimage.map_coordinates(bed, [pos], mode='reflect')
    x = eq(x * np.abs(velocity) ** .45, 255, 8300)
    needle = sample('scratch', 1, min(2.3, .258 / d), 270, 11000, d,
                    reverse=contour[0] > contour[-1])
    return unit(mix((unit(fade(x, .006, .017)), -3.5), (needle, -2)))


def latch(rate=1.):
    spring = sample('owl', 'Technology/plugpull', rate * 1.2, 250, 12000, .073)
    cap = sample('owl', 'Impacts/djembe3', rate * 1.41, 230, 7400, .088, release=.047)
    lock = sample('prop', 'lock_open_01', rate * 1.8, 640, 13300, .064)
    return unit(mix((spring, -2), (cap, -3, .003), (lock, -6, .007)))


def chime(d, root, double=False):
    a = modal(d, root, TINE, bend=.012, shimmer=.002)
    b = modal(d * .9, root * (1.498 if double else 1.007), TINE, shimmer=.002)
    click = sample('prop', 'metal_hit_05', .735, 1700, 11200, min(.128, d))
    return unit(mix((a, -4), (b, -5, .002), (click, -4, .001)))


def controls():
    seed('cursor')
    slide = breeze(.078, [3160, 1260, 980])
    x = mix((latch(1.53), -6), (slide, -12), (chime(.113, 1046.5), -4, .003))
    finish('cursor', x, space=.084, wet=-21)
    for name, rate in [('pick', 1.22), ('select', 1.)]:
        seed(name)
        d = .33 if name == 'pick' else .27
        snap = sample('owl', 'Human/click-finger-snap', rate, 120, 13500, d)
        slide = vinyl(.117, [.3, 1.06, .49])
        accent = sample('prop', 'tools_05', rate * 1.45, 250, 11000, .12)
        x = mix((latch(rate), -3), (accent, -7, .014), (slide, -10),
                (snap, -7, .024), (chime(d, 523.25 * rate, True), -4, .01),
                (chime(d, 783.99 * rate, True), -3, .076), (thump(.149, 98, 2.4), -7))
        finish(name, x, space=.28, wet=-14, stereo=True)
    seed('deny')
    x = mix((latch(.69), 0), (latch(.74), -1.5, .076), (vinyl(.223, [1.2, .45, -.56, -.16]), -6),
            (thump(.104, 123), -5), (thump(.144, 99), -5, .074))
    finish('deny', x, space=.157, wet=-19)
    seed('back')
    x = mix((latch(.87), -1.5), (vinyl(.143, [1.31, .8, .31]), -4),
            (chime(.174, 519), -11), (thump(.156, 121), -7))
    finish('back', x, space=.15, wet=-18)
    for name, up in [('pause', False), ('resume', True)]:
        seed(name)
        curve = [1.66, 1.26, .79, .24, .13]
        if up:
            curve.reverse()
        x = mix((latch(.98), 0, .25 if up else .001), (vinyl(.32, curve), -3),
                (chime(.271, 880 if up else 440), -8, .244 if up else 0.),
                (breeze(.22, [f * 990 for f in curve]), -9))
        finish(name, x, space=.281, wet=-16, stereo=True)


def ring_bell(d=.98, pitch=360):
    strike = sample('prop', 'metal_hit_02', .72, 630, 15600, d)
    metal = sample('prop', 'metal_hit_01', .97, 480, 11000, min(d, .191))
    return unit(mix((strike, -2), (metal, -3), (modal(d, pitch, BELL, shimmer=.001), -6),
                    (modal(d, pitch * 1.009, BELL), -9, .004)))


def cards():
    seed('versus')
    face = mix((gust(.245, 239, 2930, True, .71), -3, 0, [-.86, 0]),
               (gust(.236, 341, 2470, True, .84), -3, .01, [.86, 0]))
    clash = sample('prop', 'metal_slam_01', .73, 59, 11000, .441)
    impact = sample('prop', 'metal_sheet_02', .57, 195, 12800, .533)
    spark = sample('prop', 'tools_07', .63, 940, 8900, .587)
    x = mix((face, -2), (vinyl(.178), -6), (clash, -2, .211), (impact, -1, .205),
            (spark, -7, .218, [-.64, .51]), (ring_bell(.94, 254), -7, .21),
            (thump(.691, 47, 4., .023), -2, .214),
            (breeze(.56, [2880, 1590, 640, 110, 90]), -6, .2, [.15, -.36]))
    finish('versus', x, stereo=True, space=.708, wet=-13, drive=1.82)

    seed('ready')
    x = mix((ring_bell(.94, 379.), -2), (latch(.87), -5),
            (gust(.23, 333, 1750), -7), (thump(.29, 72.), -5),
            (breeze(.828, [121, 188, 414, 920, 2880], [0, .2, .45, 1, .21]), -8, .173))
    finish('ready', x, stereo=True, space=.52, wet=-14)
    seed('fight')
    clap = sample('owl', 'Human/solo-clap', 1.18, 290, 14400, .167)
    x = mix((clap, 0), (gust(.37, 191, 3120, False, .64), -5),
            (ring_bell(.52, 477.), -3), (ring_bell(.463, 481.), -6, .081),
            (thump(.32, 61., 4.3), -3, .003), (vinyl(.111), -7))
    finish('fight', x, stereo=True, space=.39, wet=-14, drive=1.81)
    for name, win in [('win', True), ('lose', False)]:
        seed(name)
        contour = [.34, .99, -.4, -1.2, -.6] if win else [1.56, 1.04, .51, .25, 0]
        chimes = [523.25, 783.99, 1046.5] if win else [493.88, 392, 246.94]
        posts = [(chime(.676, hz, win), -6., i * .084, -.34 + .34 * i) for i, hz in enumerate(chimes)]
        x = mix((vinyl(.284, contour), -5), (thump(.527, 61. if win else 51.), -4),
                (latch(), -2), (gust(.45, 190, 2570, win, .57), -5),
                (ring_bell(.96, chimes[2] / (3 if win else 1)), -6., .174), *posts)
        finish(name, x, stereo=True, space=.72, wet=-14, drive=1.68)


def build():
    controls()
    cards()
