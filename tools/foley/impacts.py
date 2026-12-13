"""Contact library. Distinct takes of each blow keep fast chains legible."""
from studio import (breeze, choice, fabric, finish, hiss, mix, modal, rand, sample, seed, tail, thump, unit)

# Each column is a recorded transient, a second contact, a resonant prop and
# the resting pitch of the impact. Kicks have a wider, later second transient.
TAKES = {
    'hit': [(14, 18, 8, 106), (12, 10, 4, 111), (23, 14, 8, 103), (15, 32, 4, 109),
            (18, 29, 5, 113), (17, 31, 8, 104)],
    'kick': [(27, 14, 8, 88), (26, 9, 9, 95), (28, 15, 8, 89), (29, 18, 9, 93), (25, 12, 8, 91)],
    'heavy': [(10, 24, 4, 70), (11, 37, 8, 73), (9, 31, 8, 69), (6, 10, 4, 74),
              (24, 17, 8, 70), (31, 9, 4, 76)],
    'heavykick': [(21, 11, 9, 62), (26, 24, 8, 65), (22, 6, 9, 63), (24, 12, 9, 60), (19, 9, 8, 65)],
    'flurry': [(14, 31, 4, 120), (23, 14, 5, 122), (18, 17, 8, 118), (12, 29, 4, 115),
               (17, 32, 8, 120), (15, 18, 4, 116)],
}

SHELL = [(1, 0, .7), (1.77, -2, .96), (2.28, -5, .6), (3.83, -9, .42)]
ALLOY = [(1, -2, 1.), (1.48, 0, .87), (2.19, -5, .61), (2.84, -4, .93),
         (3.71, -7, .73), (5.36, -12, .53), (7.17, -15, .36)]


def take_name(key, n):
    return key + (str(n + 1) if n else '')


def contact(kind, n):
    a, b, c, hz = TAKES[kind][n]
    heavy = kind.startswith('heavy')
    kick = kind.endswith('kick')
    quick = kind == 'flurry'
    rate = (1.32 if quick else .9 if heavy else 1.1) * rand(.967, 1.052)
    d = (.286 if heavy else .128 if quick else .19) + .03 * kick
    thickness = (1.35 if heavy else 1.) * (1.28 if kick else 1.)
    hand = sample('punch', a, rate, 124, 14800, d, release=.055)
    lining = sample('punch', b, rate * 1.13, 245, 16900, d * .74, release=.037)
    chest = sample('prop', f'wood_hit_0{c}', rate * .8, 98, 5100, d, release=.033)
    detail = sample('prop', choice(['wood_cracking_01', 'wood_cracking_02', 'wood_hit_01']),
                    rate * .86, 940, 13600, d * .7)
    edge = tail(hiss(.068, 850, 10900), .034 * thickness)
    layers = [
        (hand, -1),
        (lining, -2.8 if kick else -5, .009 * thickness),
        (chest, -8 if kick else -10, .005),
        (detail, -8 if heavy else -11, .002),
        (thump(d * 1.28, hz, amount=3.4 if heavy else 2.5, drop=.008 * thickness), -2.5, .004),
        (modal(d * .71, hz * 2.32, SHELL, bend=.1), -12, .004),
        (edge, -7, .001),
    ]
    if heavy:
        crack = sample('prop', 'wood_breaking_02', rate * .72, 370, 8600, .157, release=.081)
        body = breeze(.267, [580, 240, 155, 100], [0, 1, .48, .27, .11, 0])
        layers += [(crack, -7.6, .014), (tail(hiss(.23, 135, 1320), .271), -11.5, .009),
                   (body, -13.5, .008)]
    if kick:
        foot = breeze(d, [920, 640, 305, 140], [0, 1, .45, .18, 0])
        layers.append((foot, -10, .002))
    if quick:
        # Alternate the direction of the cloth sweep on each hand.
        freqs = [370, 1550, 3100] if n % 2 else [2900, 1100, 390]
        air = breeze(.113, freqs, [0, .71, 1, .49, .08, 0])
        sleeve = fabric(.126, rand(1.08, 1.41), reverse=bool(n % 2))
        layers += [(air, -8.4, .01), (sleeve, -6., .003)]
    return unit(mix(*layers))


def block(n):
    key = ['metal_sheet_01', 'metal_hit_01', 'metal_sheet_05', 'metal_sheet_02'][n]
    clang = sample('prop', key, .71 + n * .043, 330, 9900, .18, release=.062)
    grit = sample('prop', 'metal_spring_01', rand(.71, .83), 910, 13000, .09)
    shell = sample('prop', f'wood_hit_0{[4,6,4,8][n]}', .93, 166, 9200, .113)
    ring = modal(.324, [717, 760, 704, 736][n], ALLOY, bend=.03, shimmer=.002)
    cuff = sample('punch', [12, 17, 14, 18][n], .83, 184, 7400, .117)
    return unit(mix((clang, -6), (shell, -6, .003), (grit, -8), (ring, -9., .006),
                    (cuff, -2), (thump(.153, 130, 1.96, .006), -5., .002),
                    (tail(hiss(.085, 720), .084), -8)))


def build():
    for kind, takes in TAKES.items():
        for n in range(len(takes)):
            key = take_name(kind, n)
            seed(key)
            space = .34 if kind.startswith('heavy') else .105 if kind == 'flurry' else .2
            finish(key, contact(kind, n), space=space, wet=-15 if kind != 'flurry' else -20, drive=1.96)
    for n in range(4):
        key = take_name('guard', n)
        seed(key)
        finish(key, block(n), space=.18, wet=-19, drive=1.94)
