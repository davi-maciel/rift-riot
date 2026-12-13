"""Movement and cloth, from walking to aerial entry."""
from impacts import ALLOY, take_name
from studio import (breeze, choice, fabric, finish, mix, modal, rand, sample,
                    seed, thump, unit)


def gust(d=.25, low=336, high=1950, rise=False, weight=.86):
    # The whistle is a narrow band of air moving in the opposite direction
    # to the fabric, over a broader displacement of air at low frequencies.
    band = [high, high * .77, low * 1.86, low, low * .6, low * .47]
    if rise:
        band.reverse()
    broad = breeze(d, band, [0, .45, 1, .78, .46, .2, .06, 0], .83)
    thin = breeze(d * .8, [f * 1.37 for f in band], [0, .4, 1, .25, 0], .34)
    whip = sample('air', choice([1, 3, 5, 6, 8, 9]), weight, 75, 3900, d, reverse=rise)
    return unit(mix((broad, 0), (thin, -6), (whip, -4, d * .025)))


def walk(n):
    sole = sample('owl', 'Footsteps/hard-footstep' + str(n + 1), 1.09, 85, 11000, .182)
    heel = sample('owl', 'Footsteps/step' + str(n + 1), 1.04, 109, 7500, .124)
    shift = fabric(.123, rand(1.1, 1.4))
    return unit(mix((sole, -2), (heel, -4, .002), (shift, -13, .01),
                    (thump(.117, 109 + n * 4, 1.28), -7, .001)))


def landing(n):
    scrape = sample('owl', 'Footsteps/grassy-footstep' + str(n + 2), 1.03, 110, 8700, .197)
    sole = sample('owl', 'Footsteps/hard-footstep' + str(n + 2), .82, 87, 10000, .238)
    cloth = fabric(.226, .85)
    return unit(mix((walk(n), -3), (sole, -1, .025), (scrape, -6, .01),
                    (cloth, -9, .062), (thump(.23, 78 - n * 3, 2.15), -5, .002)))


def travel(n, rising):
    low = [270, 317, 293][n]
    high = [1900, 2150, 1980][n]
    d = .282 if rising else .217
    body = gust(d, low, high, rising, .71 + .08 * n)
    skid = sample('owl', 'Footsteps/grassy-footstep' + str(n + 2), 1.39, 180, 11500, .122)
    if rising:
        air = sample('air', [10, 12, 11][n], .85, 120, 2900, .14, reverse=True)
    else:
        air = sample('owl', 'Paper/tissue-pull', 1.19, 270, 8900, .174, release=.066)
    return unit(mix((body, 0, .005), (fabric(d, .98), -4), (walk(n), -3),
                    (skid, -6, .006), (air, -9, .038), (thump(.131, 83, 1.7), -7)))


def swing(heavy=False, up=False):
    d = (.182 if heavy else .125) * rand(.91, 1.09)
    low = rand(186, 227) if heavy else rand(370, 425)
    whoosh = gust(d, low, 6.4 * low, up, rand(.72, .87) if heavy else rand(1.1, 1.3))
    air = sample('air', choice([10, 11, 12, 13]), .91 if heavy else 1.17, 370, 6400, d, reverse=up)
    layers = [(whoosh, 0), (air, -8, d * .12), (fabric(d, rand(.96, 1.26)), -4.)]
    if heavy:
        layers.append((breeze(.159, [490, 215, 90], width=.55), -3, .028))
    return unit(mix(*layers))


def entry(n):
    d = [.408, .37, .302][n]
    air = gust(d, 210, 3150, True, .68)
    zip_sound = sample('owl', 'Cloth, Rustle/212180__owlstorm__bag-zipper',
                       [1.2, 1.35, 1.51][n], 530, 9800, d * .67)
    click = sample('prop', 'metal_hit_05', .71, 540, 8200, d * .68)
    ring = modal(d, [540, 585, 730][n], ALLOY, attack=.003, bend=-.46, shimmer=.014)
    return unit(mix((air, 0), (zip_sound, -8, .018), (ring, -10, .003),
                    (click, -7), (fabric(d, 1.42), -6), (walk(n), -5),
                    (gust(d * .7, 183, 2210), -5, d * .24)))


def build():
    for kind, count in [('swing', 5), ('swingHeavy', 4), ('step', 4), ('land', 3),
                        ('dash', 3), ('jump', 3), ('tag', 2), ('assist', 1)]:
        for n in range(count):
            key = take_name(kind, n)
            seed(key)
            if kind.startswith('swing'):
                x = swing(kind == 'swingHeavy', n % 2 == 1)
            elif kind == 'step':
                x = walk(n)
            elif kind == 'land':
                x = landing(n)
            elif kind in ['jump', 'dash']:
                x = travel(n, kind == 'jump')
            else:
                x = entry(2 if kind == 'assist' else n)
            finish(key, x, space=.135 if kind in ('step', 'swing') else .219,
                   wet=-19 if kind != 'tag' else -15, drive=1.49)
