"""The fighter-specific sounds. Durations begin on the first active animation frame."""
import numpy as np

from combat import beam, pressure, pulse, shatter
from impacts import ALLOY, SHELL
from interface import BELL, vinyl
from motion import gust, swing
from studio import (SR, breeze, choice, clock, cut, eq, fabric, fade, finish, hiss, mix,
                    modal, noise, pitch, rand, room, sample, sat, seed, shape, speed,
                    thump, unit)


def move(name, *layers, space=.298, stereo=False, wet=-17):
    finish('move_' + name, mix(*layers), stereo=stereo, space=space, wet=wet, drive=1.68)


def ultimate(name, *layers):
    move(name, *layers, space=.56, wet=-15, stereo=True)


def sparks(lib, times, rate=1., d=.159):
    """Scatter tight, independently varispeeded fragments around an onset."""
    offsets = {'fire': [.56, 2.48, 8.3, 11.8, 17.36, 27.67, 39.16],
               'ice': [.194, .296, .422, .602],
               'glass': [.164, 1.916, 3.826, 6.19],
               'weld': [.187, 2.72, 2.876, 3.347, 5.35, 7.92, 8.219, 8.523]}
    layers = []
    for t in times:
        x = sample(lib, 1, rate * rand(.65, 1.32), 370, 12500, d, False,
                   choice(offsets[lib]), attack=.001, release=d * .41)
        layers.append((x, rand(-4., -1.), t))
    return unit(mix(*layers))


def flame(d, rising=False):
    bands = [2460, 380, 211, 154, 98]
    if rising:
        bands.reverse()
    roar = breeze(d, bands, [0, 1, .82, .65, .4, .14, 0], width=.92)
    rush = hiss(d, 94, 990, .012, d * .74)
    crackle = sparks('fire', [0, .032, d * .21, d * .41, d * .57, d * .71], .74)
    flint = sample('leaves', 9, .71, 1320, 11600, d)
    crackle = shape(crackle, [1, .95, .87, .48, .24, .05, 0])
    return unit(mix((roar, -1.), (rush, -4), (crackle, -4),
                    (flint, -5), (pressure(d * .71, 76.), -6)))


def kairo():
    seed('Kairo')
    move('cmd0', (swing(True), 0), (flame(.199), -3), (sparks('fire', [0, .024]), -4))
    move('flare', (flame(.508), -2), (thump(.268, 65.), -4),
         (pulse(.456, [331, 195, 120, 89], width=1.82), -7),
         (gust(.38, 169, 2480), -4))
    move('burn', (flame(.464), 0), (gust(.26, 250, 2640, True), -6),
         (flame(.186), -4, .105), (flame(.236), -3, .239))
    move('rise', (flame(.417, True), -1), (gust(.38, 169, 3040, True), -3),
         (pulse(.333, [82, 116, 183, 413], width=2.32), -7),
         (sparks('fire', [0, .096, .18], 1.52), -5))
    move('recoil', (cut(flame(.115), .082)[::-1], -4), (flame(.408), -1, .059),
         (pressure(.379, 53.), -2, .057), (gust(.246, 114, 3350), -5, .064))
    ultimate('nova', (beam(1.18, 92), -4), (flame(.891), -1), (pressure(1.34, 48.), -3),
             (flame(.741), -5, .177, [-.18, -.82]), (flame(.73), -5, .364, [.17, .85]),
             (sparks('fire', [.116 * i for i in range(10)], .92), -5, .041, [-.51, .61]),
             (pulse(1.21, [155, 118, 91, 116, 70], width=2.1), -8))


def crystal(d, root, count=5, rising=True):
    layers = []
    for i in range(count):
        f = i if rising else count - 1 - i
        hz = root * [1., 1.12, 1.5, 1.68, 2., 2.24, 2.52, 3.][f % 8]
        when = (i / count) * d * .69 + rand(0., .011)
        layers.append((modal(d * .61, hz * rand(.992, 1.008), ALLOY, shimmer=.004),
                       rand(-4., -1.), when))
    return unit(mix(*layers))


def frost(d, rate=1.):
    air = sample('steam', 4, .71, 970, 13200, d, release=d * .78)
    snap = sample('ice', 1, .92 * rate, 460, 13200, d, False, .218, release=d * .53)
    glitter = sparks('glass', [0, d * .19, d * .44], rate)
    return unit(mix((snap, 0), (air, -5), (glitter, -4), (breeze(d, [2900, 1770, 370]), -5)))


def nyx():
    seed('Nyx')
    move('cmd1', (swing(True), -2), (frost(.197, .8), -3),
         (sample('owl', 'Impacts/scrape1', .69, 265, 10300, .191), -6))
    move('ice', (frost(.389), -1), (crystal(.341, 1114., 4, False), -6),
         (gust(.31, 301, 3490), -3), (thump(.181, 94.), -6))
    slide = sample('owl', 'Impacts/scrape2', .69, 215, 8700, .368, release=.116)
    move('glide', (frost(.34, .69), -2), (slide, -3), (breeze(.328, [1890, 840, 1710]), -5),
         (thump(.236, 77.), -6))
    move('geyser', (shatter(.312, .71), -1), (frost(.442), -3),
         (pressure(.47, 64.), -4), (crystal(.518, 871.), -6, .021))
    phantom = gust(.249, 240, 3330, True, .83)
    move('blink', (frost(.264, 1.24), -3), (phantom, -1, 0, [-.71, .38]),
         (phantom[::-1], -5, .105, [.72, -.2]), (crystal(.244, 1033., 3), -7),
         space=.424, wet=-14, stereo=True)
    shards = []
    for i in range(5):
        side = (-1) ** i * .72
        shards += [(frost(.31, .76 + .149 * i), -5, .184 * i, [side, -side]),
                   (gust(.24, 272, 3980, i % 2 == 0), -7, .184 * i, [side, -side])]
    ultimate('zero', (shatter(.521, .57), -1), (pressure(.839, 68.), -2),
             (breeze(.94, [480, 1950, 4170]), -6), (crystal(.891, 763., 8), -7),
             (crystal(.792, 1160., 6, False), -9, .234), *shards)


def piston(d=.271, rate=1.):
    cleat = sample('prop', 'metal_slam_01', rate * .77, 89, 11700, d)
    ratchet = sample('prop', 'tools_05', rate, 148, 12800, d * .58)
    vent = sample('steam', 3, rate * .51, 340, 10300, d, release=d * .83)
    steel = sample('prop', 'metal_sheet_02', rate * .66, 190, 9900, d * .67)
    return unit(mix((cleat, -1), (ratchet, -3, .014), (steel, -4, .003),
                    (vent, -6, .036), (thump(d, 69. * rate), -4)))


def brass():
    seed('Brass')
    move('cmd2', (piston(.227, .89), -2), (gust(.231, 146, 1870), -3))
    release = sample('steam', 1, .43, 691, 9300, .529, release=.361)
    move('rocket', (piston(.287, 1.19), -1), (release, -4),
         (pressure(.429, 48.), -3), (pulse(.562, [148, 277, 172, 118]), -8))
    move('armor', (piston(.353, .73), -1), (piston(.243, .93), -6, .139),
         (sample('prop', 'metal_sheet_01', .52, 241, 11600, .331), -4),
         (gust(.325, 119, 1770), -5))
    ground = sample('owl', 'Ambience/earthquake', 1.64, 63, 3100, .531, release=.243)
    move('quake', (piston(.229, .71), -1), (ground, -2), (pressure(.575, 46.), -3),
         (shatter(.391, .49), -3), (sparks('ice', [.13, .207, .281], .42), -6),
         stereo=True, space=.412)
    move('press', (piston(.173, 1.21), -2), (piston(.26, .63), -2, .081),
         (sample('prop', 'metal_sheet_05', .57, 121, 9000, .211), -4, .087))
    rods = []
    for i in range(9):
        side = (-1) ** i * .44
        rods.append((piston(.179, (.83 if i % 2 else 1.06) + i * .01), -3, i * .097, side))
    steam = sample('steam', 2, .45, 372, 10800, 1.122, release=.439)
    ultimate('piston', (pressure(.541, 56.), -2), (pressure(.527, 49.), -4, .768),
             (steam, -8), (pulse(.916, [74, 87, 104, 141], 12.6), -9), *rods)


def beat(n, rate=1., d=.195):
    drum = sample('owl', f'Impacts/djembe{n}', rate, 108, 11200, d, release=d * .57)
    clip = sample('owl', 'Human/click-finger-snap', rate, 740, 12500, d)
    return unit(mix((drum, -1), (clip, -5, .011), (thump(d, 75. * rate, 3.), -4),
                    (modal(d, 270. * rate, SHELL, bend=.076), -7)))


def cue(d, backwards=False):
    """A clipped minor ninth on the deck. Bright upper partials die away first."""
    x = np.zeros_like(clock(d))
    t = clock(d)
    for f in (195.998, 293.66, 369.99, 440.):
        p = pitch(t, [f * 1.012, f, f * .991])
        pluck = sum(np.sin(n * p + rand(-1., 1.)) * np.exp(-t * (12. + 4. * n)) / n ** .68
                    for n in range(1, 12))
        x += pluck
    x = fade(eq(unit(x), 294, 5810), .001, .018)
    return unit(x[::-1] if backwards else x)


def scratch(d, pattern, rate=1.):
    """Crossfader cuts with a decelerating echo on the opposite side."""
    body = sample('scratch2', 1, rate * .91, 410, 11400, d, start=.021, release=.025)
    curve = [-.4, 1.1, -.72, 1.25, -.26] if pattern == 1 else [.67, 1.69, -.48, -1.04, .15]
    record = mix((body, -1), (vinyl(d, curve), -3), (cue(.129, True), -7))
    gate = ([.08, 1., .81, 0., .04, 1., .4, .01, 1., .59, .01] if pattern == 1 else
            [.06, 1., .85, .59, .06, .96, .84, .04])
    record = unit(shape(record, gate))
    echo = eq(speed(record, .89), 466, 6400)
    return unit(mix((record, 0), (echo, -8, .096, -.51),
                    (speed(echo, .87), -13, .192, .57)))


def drum_break(pattern, step=.097):
    """Cut the break onto a record and tug it under the needle."""
    layers = []
    for i, code in enumerate(pattern):
        pos = step * i + (.006 if i % 2 else 0.)
        if code == 'K':
            layers += [(thump(.184, 57., 3.81, .009), -2., pos),
                       (beat(1, .61), -4., pos), (cue(.115), -4., pos + .006)]
        if code in ('S', 's'):
            snare = sample('snare', 1, 1.12 if code == 'S' else .97, 119, 12400, .169, release=.064)
            layers += [(snare, -2 if code == 'S' else -9, pos),
                       (beat(3, 1.17), -7, pos + .007)]
        if code == 'O':
            layers += [(sample('open', 1, .83, 960, 11200, .184, release=.124), -4, pos),
                       (cue(.123, True), -6, pos)]
        elif code != '.':
            layers.append((sample('closed', 1, rand(.87, 1.14), 1310, 13200, .091), -8, pos))
    drum = sat(unit(mix(*layers)), 1.86)
    t = np.arange(len(drum))
    # A short hand brake at the end of each phrase.
    read = t + 28. * np.sin(t * 17. / SR) - .11 * np.maximum(t - len(t) * .76, 0.) ** 1.16
    return unit(fade(np.interp(read, t, drum), .001, .043))


def zuri():
    seed('Zuri')
    move('cmd3', (beat(1, 1.03), -2), (beat(3, 1.22), -3, .11),
         (swing(True, True), -4), (vinyl(.213), -5), (cue(.143), -6))
    move('ring', (scratch(.337, 0), -2), (drum_break('KhS'), -2),
         (gust(.384, 290, 2260), -5), (modal(.42, 416., SHELL, bend=.52), -7), stereo=True)
    move('spin', (drum_break('KhsSO'), -1), (scratch(.384, 1, 1.21), -3),
         (gust(.243, 263, 2090), -6), (gust(.193, 210, 2980, True), -7, .196), stereo=True)
    move('wheel', (drum_break('KsO', .116), -2),
         (scratch(.278, 0, .81), -3), (gust(.329, 196, 3540, True), -4), stereo=True)
    move('flip', (drum_break('SK', .113), -1), (gust(.267, 189, 2670), -3),
         (vinyl(.241, [1.61, .8, .5, .09]), -4), (thump(.293, 48.), -6))
    rhythm = [(drum_break('KhShKsOhSKsS'), 0), (beat(1, .74), -4., .969)]
    for i in range(3):
        rhythm += [(scratch(.342, i % 2, .88 + i * .217), -3., .36 * i,
                    [-.47, .39] if i % 2 else [.47, -.39]),
                   (gust(.312, 294, 2190, i % 2 == 0), -7, .358 * i)]
    finish_hat = sample('open', 1, .91, 910, 12600, .406, release=.32)
    ultimate('tempo', (pressure(.514, 52.), -3), (pressure(.446, 58.), -4, .969),
             (cue(.191), -5., .969), (finish_hat, -5., 1.06), *rhythm)


def claw(d=.239, rate=1., rises=False):
    layers = [(gust(d, 281, 3750, rises, rate * .87), -2)]
    for i in range(3):
        slash = sample('prop', ['tools_07', 'metal_falling_02', 'tools_06'][i],
                       rate * (.51 + i * .13), 620, 12500, d * .74, release=d * .41)
        layers.append((slash, -4, i * .027))
    return unit(mix(*layers))


def snarl(d=.493, rate=1.):
    """Three coupled friction tones. Scraping metal plays the part of a growl."""
    scrape = sample('owl', 'Impacts/scrape3', .21 * rate, 116, 4300, d, release=.14)
    throat = sample('owl', 'Impacts/scrape2', .32 * rate, 91, 3800, d, release=.14)
    tone = pulse(d, [125 * rate, 97 * rate, 73 * rate, 64 * rate], 31., width=2.67)
    t = clock(d)
    flutter = .77 + .18 * np.sin(t * 211) + .17 * np.sin(t * 151)
    x = sat(unit(mix((scrape, -2), (throat, -2), (tone, -4),
                     (hiss(d, 127, 1130, .024), -5))), 2.43)
    return unit(x * flutter[:len(x)])


def rook():
    seed('Rook')
    move('cmd4', (swing(True), -2), (claw(.219), -4), (snarl(.22, 1.14), -6))
    move('claw', (claw(.326, .96), -1), (gust(.426, 117, 3100), -4),
         (modal(.416, 680, ALLOY, bend=.075), -10), (thump(.266, 81.), -5))
    move('fang', (snarl(.371, 1.13), -2), (claw(.189, .81), -3),
         (claw(.226, 1.22, True), -4, .126), (gust(.261, 196, 2620, True), -4))
    move('roar', (snarl(.54, .87), -1), (pressure(.591, 46.), -3),
         (shatter(.39, .66), -4), (claw(.32, .71, True), -5),
         (breeze(.415, [149, 318, 1980]), -6), space=.443, stereo=True)
    move('maul', (sample('owl', 'Impacts/shouldergrab', .61, 166, 9300, .237), -1),
         (snarl(.314, .88), -3), (claw(.236, .84), -4, .028),
         (thump(.314, 63.), -3, .043))
    cuts = [(claw(.23, .79 + i * .094, i % 2 == 0), -3, i * .158, [.64 * (-1) ** i, -.57 * (-1) ** i])
            for i in range(5)]
    ultimate('king', (snarl(.93, .81), -2), (pressure(.73, 48.), -3),
             (snarl(.694, 1.22), -5, .161), (pressure(.391, 51.), -4, .66),
             (gust(.643, 110, 2800, True), -6), *cuts)


def paper(d, rate=1.):
    fold = sample('owl', 'Paper/pageturn1', rate, 183, 13900, d, release=d * .4)
    leaves = sample('leaves', choice([4, 11, 16, 19]), rate * .84, 510, 12800, d,
                    release=d * .49)
    return unit(mix((fold, -1), (leaves, -3), (fabric(d, .94), -4)))


def shrine_bell(d, hz):
    brass = sample('prop', 'keys_01', .84, 1140, 13400, min(d, .318))
    bell = modal(d, hz, BELL, .002, 4.3, shimmer=.003)
    return unit(mix((bell, -3), (brass, -6),
                    (modal(d, hz * 2.013, BELL, .003, 4.78), -6, .005)))


def akari():
    seed('Akari')
    move('cmd5', (swing(False), -1), (shrine_bell(.409, 677), -4),
         (paper(.116), -4), (shrine_bell(.32, 916), -6, .093))
    # A compact single flower. The engine issues three of these at 5-tick intervals.
    move('petal', (paper(.17, 1.36), -2), (gust(.158, 486, 2730, True), -2),
         (shrine_bell(.252, 779), -6), (thump(.148, 122), -8))
    move('fan', (paper(.173, 1.11), -1), (paper(.167, 1.28), -3, .12),
         (paper(.175, 1.37), -4, .212), (gust(.32, 280, 2060, True), -3),
         (shrine_bell(.467, 588), -6))
    move('bloom', (gust(.367, 294, 3370, True), -1), (paper(.336), -3),
         (shrine_bell(.492, 521), -5), (shrine_bell(.376, 783), -7, .062),
         (crystal(.438, 1033., 4), -8))
    move('ward', (shrine_bell(.713, 618), -1), (shrine_bell(.609, 925), -5, .029),
         (paper(.347)[::-1], -5), (gust(.291, 181, 2980, True), -4),
         (crystal(.442, 1060., 5, False), -9), space=.471, wet=-14, stereo=True)
    petals = []
    for i in range(8):
        side = (-1) ** i * .73
        petals += [(paper(.23, rand(.83, 1.52)), -5, .119 * i, [side, -.6 * side]),
                   (shrine_bell(.381, [518., 656., 781., 1046.][i % 4]), -8, .119 * i, -side)]
    ultimate('sun', (gust(.477, 178, 3550, True), -2), (pressure(.71, 61.), -3),
             (breeze(.94, [4960, 2780, 980, 2310]), -7), (shrine_bell(.968, 391), -4), *petals)


def vortex(d, up=False):
    """A hollow band of air folded back against itself through flanging delays."""
    f = [2540, 1070, 494, 281, 108]
    if up:
        f.reverse()
    source = breeze(d, f, [0, 1., .79, .6, .31, .12, 0])
    t = clock(d)
    y = source.copy()
    for i in range(1, 4):
        delay = .00125 + .0035 * np.sin(2.5 * t / d + i * .49) ** 2
        y += (-.68) ** i * np.interp(t - delay * i, t, source)
    return unit(fade(y, .002, .032))


def void(d, root=98., up=False):
    tones = [root * 2.66, root * 1.34, root, root * .74]
    if up:
        tones.reverse()
    air = vortex(d, up)
    chord = pulse(d, tones, 9.13, width=1.43)
    grain = sample('prop', 'metal_sheet_06', .31, 104, 5400, d, reverse=True)
    return unit(mix((air, -2), (chord, -4), (grain, -8)))


def halo(d, root, direction=-1):
    """Overlapping bowed-glass modes, split in pitch and stretched out in space."""
    t = clock(d)
    layers = []
    breath = eq(noise(d), 72, 6700)
    for i, ratio in enumerate([.501, 1., 1.4983, 2.002, 3.1748, 4.012, 6.024, 8.931]):
        # The distant upper voices arrive after the low tone has already bent.
        window = [(0, 0), (.034 + i * .016, .81), (.38 * d, 1),
                  (.64 * d, .56), (.92 * d, .13), (d, 0)]
        wobble = .0038 * np.sin(2 * np.pi * t * (3.1 + .58 * i))
        hz = root * ratio * (1. + wobble + direction * (.12 * np.exp(-t / .048) - .056 * t / d))
        p = np.cumsum(hz) * (2 * np.pi / SR)
        resonator = np.sin(p + .21 * np.sin(2 * np.pi * t * 34.31))
        bow = np.sin(p * 1.012) + breath * .18
        color = unit(shape(.74 * resonator + .46 * bow + .22 * np.sin(.983 * p), window))
        side = (-1) ** i * (.14 + .084 * i)
        layers.append((color, [-3., 0., -8., -8., -10., -14., -17., -20.][i], 0, [side, -.7 * side]))
    layer = unit(mix(*layers))
    return unit(room(layer, min(d * .73, .64), -8.5, True, color=3800, delay=.026))


def hex():
    seed('Hex')
    move('cmd6', (void(.241, 125, True), -3), (swing(True, True), -3),
         (shatter(.164, .63)[::-1], -5), (halo(.481, 146.83, 1), -5), stereo=True)
    move('orb', (void(.712, 91), -1), (gust(.357, 112, 1990), -4),
         (pulse(.553, [132, 161, 233, 129]), -8), (thump(.242, 61.), -6),
         (halo(.98, 123.47), -3., .018), stereo=True, space=.52, wet=-15)
    move('rift', (void(.522, 106, True), -2), (shatter(.27, .43), -3),
         (pressure(.511, 46.), -3), (vortex(.324), -6, .052),
         (halo(.873, 164.81, 1), -4.), stereo=True, space=.45, wet=-14)
    move('abyss', (void(.589, 73.), -2), (void(.426, 112., True), -5, .084),
         (shatter(.392, .61)[::-1], -4), (pressure(.614, 42.), -3),
         (halo(.991, 98.), -4.), (halo(.743, 196., 1), -6., .112),
         space=.51, wet=-14, stereo=True)
    passage = void(.234, 132., True)
    move('warp', (passage, 0, 0, [-.86, .73]), (speed(passage[::-1], .83), -3, .101, [.81, -.64]),
         (halo(.737, 219.), -4, .014), (fabric(.267, 1.31), -6),
         (shatter(.161, 1.32), -6), wet=-13, stereo=True)
    layers = []
    for i in range(4):
        side = (-1) ** i * .79
        layers.append((vortex(.491, i % 2 == 0), -6, .172 * i, [side, -side]))
    ultimate('eclipse', (pressure(1.112, 44.), -2), (void(.87, 79.), -3),
             (void(.567, 112., True), -4, .383), (shatter(.562, .41)[::-1], -4, .314),
             (shatter(.314, .76), -5, .839), (pulse(.91, [95, 71, 55, 63], 6.), -6),
             (halo(1.349, 82.406), -3.), (halo(1.419, 164.81, 1), -4., .175),
             (halo(1.02, 246.94), -6., .301), *layers)


def current(d, root=162.):
    """An irregular electrical arc. Each gap restrikes and changes pitch."""
    t = clock(d)
    points = np.arange(0., d + .018, .009)
    curve = np.repeat([rand(.61, 1.56) for _ in points], round(SR * .009))[:len(t)]
    p = np.cumsum(curve * root) * (2 * np.pi / SR)
    arc = np.sin(p + .84 * np.sin(3.83 * p)) + .41 * np.sin(4.12 * p)
    jitter = eq(noise(d), 950, 4700)
    heat = np.tanh((arc + .74 * jitter) * 2.37)
    gate = np.interp(t, points, [choice([.01, .03, .12, .52, 1., 1.]) for _ in points])
    spark = sample('weld', 1, rand(.89, 1.32), 1740, 15100, d, False, 2.736, release=.058)
    latch = sample('weld', 1, .78, 950, 13900, d, False, 8.118, release=.025)
    ion = pitch(t, [root * n for n in [8.74, 4.22, 5.59, 2.1, 1.9]])
    corona = np.sin(ion + 1.94 * np.sin(ion * .37)) * (.66 + .34 * np.sin(t * 449.))
    # A bright filament with a tiny flyback chirp on each disconnect.
    gaps = np.arange(0., d, .036)
    clicks = []
    for i in range(len(gaps)):
        when = gaps[i] + rand(0., .023)
        duration = rand(.018, .061)
        u = clock(duration)
        w = pitch(u, [rand(3600, 6000), rand(1120, 2370), rand(710, 1710)])
        filament = .44 * np.sin(w) + .27 * np.sin(w * 1.034) + hiss(duration, 1810, 15100)
        clicks.append((fade(filament * np.exp(-4.3 * u / duration), .00025, .003), rand(-6, -1), when))
    snaps = unit(mix(*clicks))
    return unit(mix((fade(heat * gate, .002, d * .41), -3), (spark, -2),
                    (latch, -4, .033), (snaps, -2), (fade(corona, .004, d * .56), -6)))


def discharge(d, root):
    coil = current(d, root)
    echo = eq(speed(coil, .69), 490, 12100)
    return unit(mix((coil, -1), (echo, -8, .067, [-.41, .37]),
                    (speed(echo, .89), -14, .108, [.57, -.62])))


def volt():
    seed('Volt')
    move('cmd7', (current(.187, 269), -2), (swing(True, True), -2), (thump(.17, 91.), -6))
    move('bolt', (discharge(.287, 239.), 0), (gust(.219, 247, 3980), -6),
         (pulse(.244, [793, 268, 155, 91]), -7), (thump(.197, 82.), -5), stereo=True)
    move('spark', (discharge(.336, 164.), 0), (gust(.261, 209, 2630), -6),
         (current(.217, 288.), -4, .169), (thump(.251, 67.), -5), stereo=True)
    move('storm', (discharge(.403, 198.), 0), (pressure(.521, 55.), -4),
         (gust(.348, 114, 4190, True), -5), (pulse(.31, [89, 143, 269, 433]), -7), stereo=True)
    move('zip', (gust(.29, 160, 3410), -4), (discharge(.221, 317.), -1),
         (current(.137, 119.), -4, .072), (thump(.218, 77.), -6), stereo=True)
    sparks_lr = [(current(.31, 116 + 46 * i), -5, .211 * i, .68 * (-1) ** i) for i in range(6)]
    ultimate('live', (beam(1.337, 141), -5), (pressure(1.442, 47.), -4),
             (current(.765, 179.), -1), (current(.647, 213.), -2, .629),
             (shatter(.283, .93), -4), *sparks_lr)


def trinity():
    seed('Rift Riot')
    layers = []
    for i, side in enumerate([-.71, .71, 0]):
        t = i * .411
        layers += [(gust(.44, 108, 3390, True), -4, t, [side, 0]),
                   (pressure(.793, 59. - i * 6.), -3, t),
                   (shatter(.413, .63 + .23 * i), -4, t, -side),
                   (current(.541, 131. + 13. * i), -6, t, side)]
    ultimate('trinity', (beam(1.628, 107.), -2), (flame(.923), -5),
             (frost(.829, .67), -6, .55), (crystal(.92, 717., 8), -9, .367),
             (pressure(.642, 47.), -3, 1.377), (shatter(.494, .58), -4, 1.379), *layers)


def build():
    for render in (kairo, nyx, brass, zuri, rook, akari, hex, volt, trinity):
        render()
