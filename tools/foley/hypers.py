"""Hyper cues. A wind-up, sustained release, contact and final blow can play
independently, so guards, interrupts and late hits sound right at match speed.

The original eight releases live in techniques.py. Short cuts of the lossless
skill and impact masters supply physical detail underneath the new synthesis.
No compressed samples are re-encoded, and this pass works offline.
"""

import numpy as np
from scipy import signal

from combat import pulse
from impacts import ALLOY
from interface import BELL, TINE
from sources import SR
from studio import (breeze, choice, clock, envelope, eq, fade, finish,
                    hiss, master, mix, modal, noise, pitch, rand, sat, scatter,
                    seed, shape, speed, tail, take, thump, unit)
from techniques import halo, vortex
from travel import BRONZE, HULL


def render(prefix, name, *layers, space=.36, wet=-15, drive=1.8):
    # Center the sub and leave room for a shouted line over the opening.
    x = mix(*layers)
    if x.ndim == 2:
        mid = x.mean(axis=1)
        side = eq(x[:,0]-mid, 148)
        x = np.column_stack((mid+side, mid-side))
    if prefix == 'start_':
        x = x-.27*eq(x, 1040, 3300)
    finish(prefix+name, x, space=space, wet=wet, drive=drive, stereo=True)


def start(name, *layers):
    render('start_', name, *layers, space=.29, wet=-15)


def cast(name, *layers):
    render('move_', name, *layers, space=.46, wet=-16)


def strike(name, *layers):
    # A rush can land every four ticks. Alternate the timing and emphasis of
    # individual layers, rather than repeating one transient like a drum roll.
    render('strike_', name, *layers, space=.083, wet=-21, drive=1.54)
    if name == 'summit':  # One catch, the slam is the finisher.
        return
    for n in (2,3):
        lift = 1.126 if n == 2 else .894
        take_layers = []
        for i,(x,db) in enumerate(layers):
            rate = lift*rand(.84,1.147)
            weight = 2 if i == (n-1)%len(layers) else rand(-6.5,-1)
            pos = rand(.08,.4)*(-1)**(i+n)
            take_layers.append((speed(x,rate),db+weight,rand(.003,.012) if i else 0,pos))
        body = take(choice(['flurry','flurry4','flurry3','flurry5']),.079,lift,160)
        render('strike_', name+str(n), *take_layers, (body,-5), space=.079, wet=-19, drive=1.5)


def final(name, *layers):
    render('finish_', name, *layers, space=.47, wet=-14, drive=2.04)


def dive(d, curve, grain=1., width=.36):
    """A whistling trajectory and the turbulence chasing it."""
    t = clock(d)
    p = pitch(t, curve)
    hz = np.array(curve)
    air = breeze(d, hz, [0,.7,1,.87,.65,.2,0], width=width)
    core = np.sin(p+grain*np.sin(p*.087))*np.cos(t*25.4)
    whistle = unit(eq(core+.32*np.sin(1.44*p+.8*np.sin(.03*p)), 80, 9600))
    return unit(shape(.65*air+.25*whistle, [0,.4,.81,1,.72,.38,0]))


def rock(d, hz=55):
    """Low thunder, fractured timber and accelerated stone displacements."""
    return unit(mix((thump(d, hz, 4., .018), 0),
                    (take('crash3', d, .48, 64, 4300, .021), -2, .011),
                    (scatter('heavy4', d*.53, 13, rate=.64, lo=495, g=.107), -3, .024)))


def ember(d, n=16):
    fire = scatter('move_flare', d*.81, n, rate=1.09, lo=1730, pos=.26)
    return unit(mix((fire, -3),
                    (hiss(d, 115, 1120, .016), -1),
                    (breeze(d, [1770,445,125,83], [0,1,.7,.42,0]), -2)))


def kairo():
    # A stove lighting, pressure collecting at the throat, then an immense flare.
    seed('nova')
    start('nova', (take('move_cmd0', .096, .82), 0),
          (ember(.46), -1), (pulse(.54,[63,87,125,188,322,723], width=1.78), -3),
          (breeze(.475, [111,169,370,2100,3300]), -3, .057, [-.68,0,.53]))
    strike('nova', (take('move_burn',.088,.91,680), 0),
           (hiss(.078,1520,8140), -5), (thump(.096,121), -1))
    final('nova', (ember(.72,26), -1), (thump(.65,54,3.4,.029), -1),
          (take('heavy3', .23, .75, 275), 0), (pulse(.55,[232,114,78,55],width=1.83), -4),
          (breeze(.54,[212,272,1400,2610]), -4,.045,[.52,.05,-.71]))

    # Falling bodies crossing the listener overhead before an off-center boom.
    seed('meteor')
    start('meteor', (take('wall',.125,1.14,410), -2),
          (dive(.47,[2160,1940,1460,760,292,82]), -1,0,[-.75,.14,.71]),
          (dive(.32,[3110,2520,1450,391,105]), -3,.17,[.6,0,-.75]),
          (rock(.23,86), -4,.293), (take('move_rise',.32,.56,460,9800,0,True), -6,.167))
    trails = []
    for i, delay in enumerate([0,.092,.21,.331,.464,.562,.731]):
        side = (-1)**i*rand(.45,.82)
        d = rand(.17,.31)
        trails.extend([(dive(d, [rand(1950,3900),1270,359,95]), -5,
                        delay, [-side,.34*side,side]),
                       (ember(.236,7), -5, delay+d*.56, [side*.5,side]),
                       (rock(.29,rand(48,75)), -4, delay+d*.77, side*.54)])
    cast('meteor', (take('spike',.208,.72), -4), *trails,
         (breeze(.93,[2400,1200,770,295,120]), -5,0,[.67,-.85]))
    strike('meteor', (take('heavykick4',.083,.72,460), 0),
           (dive(.086,[1780,612,107]), -4), (thump(.107,84,4,.009), -2))
    final('meteor', (take('heavykick3',.155,.74,250), 0),
          (rock(.635,51), 0), (rock(.49,66), -4,.078,.48),
          (ember(.456), -3,.026,-.36),
          (scatter('wall',.71,27,rate=.68,lo=780,g=.127), -5,.04))

    # An underground fault grows faster and faster, then vents on both sides.
    seed('caldera')
    rips = []
    for i, at in enumerate([0,.152,.264,.337,.39,.431,.458]):
        rips.append((take('heavy5',.117,.47+i*.116,420), -5+i*.7, at, .62*(-1)**i))
    start('caldera', (rock(.334,60), -2), *rips,
          (hiss(.52,43,216,.083,.052), 0), (ember(.31), -4,.209))
    vents = []
    for i, at in enumerate([0,.167,.306,.469,.574,.736]):
        pos = [0,-.44,.48,-.75,.83,.08][i]
        vents.extend([(breeze(.32,[92,180,831,1320,3170],[0,.97,.69,.3,0]), -1,
                       at,[pos*.32,pos]),
                      (take('move_quake',.234,.47+i*.073,70,1520), -3,at,pos*.4),
                      (ember(.392,7), -4,at+.016,pos)])
    cast('caldera', (hiss(1.12,45,208,.007), 0), *vents,
         (pulse(.96,[57,84,95,68,104],width=2.7), -6))
    strike('caldera', (take('move_quake',.095,.77,233), 0),
           (take('move_rise',.076,.73,2300), -2), (thump(.121,75), -1))
    final('caldera', (take('wall',.26,.61,130), 0), (rock(.81,48), -1),
          (breeze(.565,[80,117,984,2000],[0,1,.7,.4,0]), -2,.017),
          (ember(.52), -2,.136), (hiss(.762,1750,7700,.115), -5,.046))


# Nyx. Frozen glass has sharp, widely spaced flexural modes and an almost
# silent gap after it breaks. Keep the high partials short, especially on hits.
GLASS = [(1,0,1), (1.013,-8,.9), (2.71,-5,.69), (5.4,-11,.53), (8.88,-13,.37)]


def shard(d, root, tilt=0.):
    return modal(d, root, GLASS, bend=tilt, shimmer=.002, decay=4.1)


def splinters(d, root, n=11):
    pieces = []
    for i in range(n):
        u = (i + rand(0,.71))/n
        side = rand(.23,.96)*(-1)**i
        tone = shard(rand(.067,.246), root*rand(.63,1.91))
        pieces.append((tone, -8*u+rand(-6,0), u*d, side))
    return unit(mix(*pieces))


def laser(d, root):
    """Two particles leave the same facet at slightly different angles."""
    t = clock(d)
    u = t/d
    freq = root*(.19+1.85*np.exp(-u*5.33))
    p = np.cumsum(freq)*(2*np.pi/SR)
    ray = np.sin(p+.97*np.sin(2.31*p))+.47*np.sin(p*1.034)
    x = unit(eq(ray,280,8150))
    return unit(mix((fade(x*(1-u)**.89,.0005,.011), -2),
                    (breeze(d,[3850,2110,740,257],[0,1,.67,.3,0]), -2),
                    (shard(d*1.7,root*.86), -4)))


def nyx():
    seed('zero')
    start('zero', (take('move_geyser',.271,.74,485), 0),
          (shard(.53,1231), -6), (thump(.225,80), -1),
          (splinters(.36, 1932), -7,.1),
          (breeze(.41,[240,751,3801,7710],[0,.54,1,.88,0]), -3,.08,[-.72,.82]))
    strike('zero', (take('move_ice',.078,1.33,980), 0),
           (shard(.123,1646), -7), (thump(.094,110), -1))
    final('zero', (take('move_geyser',.52,.48), 0), (thump(.46,58), -2),
          (scatter('move_ice',.47,26,lo=1920), -3,.029),
          (splinters(.54,1550,21), -4,.04), (shard(.76,418), -4,.013))

    seed('prism')
    start('prism', (laser(.161,1450), -1,0,[-.1,.8]),
          (laser(.119,1750), -3,.098,[.78,-.72]), (thump(.26,76), -1),
          (shard(.422,864,.19), -5,.174),
          (take('move_blink',.294,1.11,580,9300,0,True), -3,.165,[-.64,.61]))
    rays = []
    for i, at in enumerate([0,.119,.215,.301,.43,.547,.609,.741,.842]):
        loc = (-1)**i*rand(.56,.94)
        rays.extend([(laser(rand(.089,.193),rand(860,2140)), -3,at,[-loc,.7*loc,loc]),
                     (take('move_blink',.1,rand(.93,1.37),940), -4,at,loc),
                     (thump(.146,rand(73,104)), -5,at)])
    cast('prism', *rays, (vortex(.937,True), -6),
         (splinters(.89,2187,16), -9), (hiss(.946,130,619,.011), -6))
    strike('prism', (laser(.072,1086), -3), (take('flurry4',.068,1.14,410), -2),
           (thump(.077,140), -3))
    final('prism', (thump(.491,63), 0), (take('reflect',.34,1.14), 0),
          (shard(.593,880), -5,.071,.49), (shard(.628,876), -5,.049,-.48),
          (laser(.41,2680), -4,.013,[-.73,.7]), (splinters(.461,1530), -4))

    # The reflected clock hand moves backwards and holds its breath on impact.
    seed('mirror')
    tick = mix((take('cursor',.069,.67,1500), -1), (shard(.18,702), -5),
               (take('guard2',.096,.52,310,4300), -1))
    reverse = mix((take('move_geyser',.401,.67,418,14500,0,True), -1),
                  (splinters(.249,1518), -5))
    start('mirror', (tick, 0,0,-.47), (speed(tick,.82), -2,.228,.55),
          (thump(.34,68,1.2), 0), (shard(.445,414)[::-1], -4),
          (reverse, -3,.055,[-.81,.03,.78]))
    cast('mirror', (take('move_ice',.091,.67), 0), (shard(.55,685), -4), (thump(.26,74), -1),
         (speed(tick,.68), -2,.237,-.32), (tick, -4,.352,.54),
         (speed(reverse,.91), -2,.073), (reverse[::-1], 0,.49), (vortex(.424), -2,.479),
         (shard(.694,872,-.34), -7,.481), (splinters(.459,1845), -6,.482))
    strike('mirror', (speed(tick,1.34), -2), (take('move_glide',.064,1.24,1610), -3),
           (thump(.106,119), -2))
    final('mirror', (take('crash2',.197,.62,245), -1), (thump(.39,51), -1),
          (reverse[::-1], 0), (speed(reverse,1.2), -4,.085),
          (shard(.72,997), -5,.42), (tick, -3,.409))


def hammer(d, hz, rate=1.):
    plate = modal(d, hz, ALLOY, bend=.041, decay=4.69)
    bolt = take('move_press',d*.48,rate,180)
    latch = take('guard3',d*.43,rate*.76,1280)
    return unit(mix((bolt,0), (latch,-3,.004), (plate,-4), (thump(d*.76,hz*.39),-2)))


def whistle(d, passing=False):
    """A steam whistle. The choked overtone disappears as the train passes."""
    t = clock(d)
    rail = envelope(t,[1.11,1.08,1.05,.81,.78,.76] if passing else [.77,.98,1,1.01,1,.89])
    flutter = unit(eq(noise(d),0,39))
    x = np.zeros(len(t))
    for i,freq in enumerate((311,392,448,638,773,886)):
        p = np.cumsum(freq*rail*(1+.015*flutter+rand(-.012,.008)))*(2*np.pi/SR)
        reed = np.tanh(1.8*np.sin(p+.37*flutter))
        x += (.86**i)*fade(reed,.014+i*.012,d*.36)
    return unit(mix((unit(x),-2),(hiss(d,1080,6500,.017), -5),
                    (breeze(d,[660,1300,1840,930]), -4)))


def brass():
    seed('piston')
    start('piston', (hammer(.281,211), -1,0,-.27),
          (hammer(.308,157,.72), 0,.151,.35),
          (take('move_piston',.314,1.14,1170,11680,.214,True), -4,.17),
          (hiss(.347,1100,7800,.094,.07), -4,.157),
          (pulse(.44,[61,67,88,94,133]), -5))
    strike('piston', (hammer(.106,246,1.25), 0), (hiss(.071,1700,9100), -6))
    final('piston', (hammer(.64,124,.61), 0), (hammer(.353,216,.82), -4,.06,.51),
          (thump(.47,54,4.2), 0), (scatter('armor',.279,12,rate=.53,lo=830), -5),
          (hiss(.472,1470,10320,.027), -3,.087,[-.27,-.83]))

    seed('rail')
    start('rail', (whistle(.477), -1,0,[-.63,-.42,.11]),
          (thump(.278,66), -2), (take('move_armor',.337,.58,85,760), -2),
          (hammer(.137,140), -4,.215), (hammer(.149,207), -3,.372,-.41))
    chugs = []
    for i,at in enumerate([0,.132,.251,.357,.452,.537,.613,.68,.738,.788,.833,.874]):
        pan = -.72+.134*i
        chugs.extend([(hammer(.152,156+rand(-17,30),.69+i*.037), -3,at,pan),
                      (take('move_armor',.114,.81+i*.037,740), -4,at+.029,pan+.14),
                      (hiss(.109,1020,6650,.013), -7,at,-pan*.48)])
    cast('rail', *chugs, (whistle(.684,True), 2,.114,[-.83,.03,.92]),
         (breeze(1.02,[66,88,360,1090,230,112]), -2,0,[-.71,.06,.84]),
         (hiss(.954,61,216,.036), -1), (dive(.46,[3150,2560,2130,1050]), -7,.517))
    strike('rail', (take('move_armor',.104,.68,425), 0),
           (hammer(.122,198,.96), -3), (hiss(.088,1600,7900,.014), -5))
    final('rail', (hammer(.497,135,.69), 0), (thump(.643,48,3.9), -1),
          (breeze(.65,[3700,2900,2700,1280,340],[0,1,.89,.65,.13,0]), -3,.03,[-.83,.72]),
          (dive(.58,[2870,2380,2540,1300,188],2.34), -5,.02),
          (scatter('move_press',.51,19,rate=.62,lo=630), -4,.01))

    seed('anvil')
    chain = []
    for i,at in enumerate([0,.054,.103,.151,.19,.228,.255,.276]):
        chain.append((hammer(.132,rand(341,668),rand(1.24,1.87)), -4,at,.5*(-1)**i))
    start('anvil', *chain, (take('move_rocket',.39,.53,81,1840,0,True), -1),
          (modal(.527,144,HULL,bend=.07), -4),
          (hammer(.236,134,.7), 0,.327), (hiss(.319,2190,12700), -9,.071))
    cast('anvil', (hammer(.32,421,.91), -2),
         (pulse(.571,[711,433,276,165,82,55],width=2.), -3),
         (breeze(.697,[2150,1330,670,221,88],[0,.61,.88,1,.52,0]), 0),
         (take('move_press',.386,.37,170,6900,0,True), -3,.113),
         (hammer(.504,103,.46), -2,.551), (thump(.547,51,3.4,.028), -2,.558),
         (hiss(.483,1060,9400,.013), -4,.558,[0,.88]),
         (hiss(.417,970,6100,.018), -3,.577,[0,-.83]))
    strike('anvil', (take('guard',.121,.63,127), 0),
           (thump(.127,66), -2), (modal(.131,352,BRONZE), -4))
    final('anvil', (hammer(.827,149,.44), 0), (thump(.624,46,4.61,.023), -1),
          (take('crash4',.497,.51,210), -2),
          (modal(.763,388,BRONZE,bend=.05), -2,.033,.38),
          (modal(.74,230,ALLOY,bend=.06), -2,.02,-.4),
          (hiss(.288,376,5500,.006), -4,.009))


def spool(d, velocity):
    """Pull an existing Zuri scratch forwards or backwards under the stylus."""
    x = eq(master('move_ring'), 170, 7100)
    t = clock(d)
    v = envelope(t, velocity)
    pos = np.cumsum(v)+.118*SR
    y = np.interp(pos,np.arange(len(x)),x,period=len(x))
    y *= np.minimum(np.abs(v),1.)**.56
    return unit(fade(eq(y,302,10400),.002,.009))


def cone(d, hz):
    """Woofer excursion saturates, then the grille chatters against the rim."""
    t = clock(d)
    p = pitch(t,hz)
    cone = np.sin(p)*.88+np.sin(2*p)*.39
    buzz = np.maximum(0,abs(cone)-.67)*eq(noise(d),213,3600)
    w = np.sin(3.12*p+.65*np.sin(p*.12))*.19
    source = sat(cone+w,1.4)
    return unit(mix((fade(source,.002,d*.45), -2),
                    (unit(fade(buzz,.001,d*.54)), -4)))


def echoes(x, delay, n=4, side=1):
    copies = [(x,0,0,-side*.27)]
    for i in range(n):
        spread = (-1)**i*(.89-.12*i)*side
        y = eq(speed(x,.982**(i+1)), 130+i*126, 7100/(1+i*.38))
        copies.append((y,-3.6*(i+1),delay*(i+1),spread))
    return unit(mix(*copies))


def zuri():
    seed('tempo')
    start('tempo', (thump(.274,65,3.5), 0), (take('move_flip',.193,1.17,230), -1),
          (spool(.433,[.69,2,.16,-1.47,-.54,1.8,.02]), -1,.023,[-.53,.68,-.6]),
          (take('snap',.14,.87,430), -4,.292,.44),
          (take('move_spin',.19,1.,660), -3,.352,-.33))
    strike('tempo', (thump(.114,91,3.6,.008), 0),
           (take('move_spin',.084,1.46,710), -1), (take('snap',.069,1.54,1850), -4))
    final('tempo', (thump(.474,57), 0), (take('heavykick2',.213,.81,261), 0),
          (echoes(spool(.275,[1.29,1.,.8,.46,.21,.12,0]),.107), -3,.023),
          (hiss(.316,4100,11500,.006), -6))

    seed('anthem')
    start('anthem', (take('pick',.118,.71,523), -2), (cone(.481,[224,95,81,107,166]), -2),
          (thump(.38,54), 0), (take('move_ring',.384,.69,640,8700,0,True), -4,.091),
          (dive(.4,[810,1280,1440,1630,1900],.61), -4,.066,[.72,-.59]))
    wave = []
    for i,(at,d,hz) in enumerate([(0,.22,71),(.19,.25,62),(.416,.23,56),(.616,.506,51)]):
        wobble = cone(d,[hz*2.54,hz*1.14,hz,hz*.86,hz*.94])
        wave.extend([(wobble, -1,at),
                     (breeze(d,[120,461,1740,3250],[.1,1,.86,.42,0]), -3,at,[0,.87]),
                     (breeze(d,[110,360,1490,2700],[.1,1,.82,.46,0]), -3,at,[0,-.87]),
                     (take('move_ring',d*.87,.58,618,4700), -3,at+.012,(-1)**i*.51)])
    cast('anthem', *wave, (thump(.62,47,4.), -2), (spool(.48,[.25,.72,1.13,-1.34]),-6,.528))
    strike('anthem', (cone(.103,[258,108,78,62]), -1),
           (take('snap',.092,.86,546), -3), (breeze(.097,[150,2600]), -4))
    final('anthem', (cone(.491,[166,74,47,40]), -2), (thump(.521,53,4.,.027), 0),
          (echoes(take('snap',.19,.79,310),.076), 0),
          (take('burst',.381,.89,890), -2,.011), (hiss(.382,1510,7910), -5,.012))

    seed('encore')
    start('encore', (echoes(take('snap',.11,1.26,390),.076,3), 0),
          (thump(.327,73,1.91), -2), (spool(.388,[-.52,-.99,-2.34,-1.17,-.27]), -2,.071),
          (take('move_wheel',.29,.47,680,8610,0,True), -4,.13,[-.3,.87]))
    ghosts = []
    for i,at in enumerate([0,.273,.51,.73]):
        v = (-1)**i
        kick = mix((take('kick'+str(2+i),.185,1.08-.07*i,77), -1),
                   (take('move_flip',.219,.86+i*.083,740), -2),
                   (dive(.127,[2410,440,159]), -5))
        ghosts.extend([(echoes(kick,.069,3,v),0,at),
                       (take('move_wheel',.189,.61,620,8000,.135,True), -4,at,[v*.72,-v*.77])])
    cast('encore', *ghosts, (breeze(.79,[331,958,3620]),-4,.091))
    strike('encore', (echoes(take('flurry6',.063,.89,190),.026,2), 0),
           (thump(.125,97), -1))
    final('encore', (echoes(take('heavykick5',.211,.92,186),.117),0),
          (thump(.463,57), -1), (echoes(spool(.173,[1.7,.12,-1.97]),.123,3,-1), -3,.026),
          (breeze(.319,[2400,485,197]),-4,.035))


def growl(d, base, throat=1.):
    """Asymmetric vocal folds with subharmonics and a changing oral cavity."""
    t = clock(d)
    wobble = unit(eq(noise(d),0,36))
    rattle = pitch(t,[31,43,33,26,17])
    f0 = base*envelope(t,[.68,1.5,1.23,1.12,.83,.72,.48])*(1+.24*wobble)
    phase = np.cumsum(f0)/SR
    p = phase % 1.
    folds = np.where(p < .46, .5-.5*np.cos(p*np.pi/.46), np.exp(-24*np.maximum(0,p-.46)))
    folds *= .65+.21*np.sin(phase*np.pi)+.25*wobble
    glottis = np.diff(folds,prepend=0)*112
    throat_noise = eq(noise(d), 160, 3100)
    growl = np.sin(phase*(2*np.pi)+.87*np.sin(phase*1.14*np.pi))
    voice = np.tanh(glottis+throat_noise*(.51+2.22*folds)+.68*growl)
    mouth = np.sin(t*np.pi/d)**.76
    bands = []
    for f,a in ((240,-2),(619,0),(1040,-1),(2200,-6)):
        for open_mouth in (0,1):
            center = f*throat*(1+.47*open_mouth)
            band = unit(eq(voice,center*.82,center*1.22,4))
            bands.append((band*(mouth if open_mouth else 1-mouth),a))
    flesh = unit(mix(*bands)*(.62+.31*np.sin(rattle+.47*wobble)+.16*np.sin(1.97*rattle)))
    rough = take('move_roar',d,.53*throat,91,2910,.053)
    return unit(shape(mix((flesh,0),(rough,-9)),[0,.83,1,.78,.91,.73,.44,.27,0]))


def rake(d, rate=1.):
    edges = []
    for i in range(3):
        edges.append((take('move_claw',d*.78,rate*(1+i*.11),813,12800,i*.041),
                      -i*.89,i*d*.09,(i-1)*.68))
    return unit(mix(*edges))


def rook():
    seed('king')
    start('king', (growl(.54,79),3), (rake(.249,.67), -6),
          (thump(.36,64), -1), (breeze(.32,[175,410,1130,3560]), -2,.13,[.03,-.8]))
    strike('king', (take('heavy4',.105,.84,181), 0),
           (rake(.096,1.39), -2), (thump(.11,90), -2))
    final('king', (growl(.514,61,.88), -3), (take('move_maul',.312,.68), 0),
          (thump(.549,51,4.3,.021), -1), (rake(.493,.53), -1,.031),
          (scatter('heavykick4',.24,16,lo=1190),-5,.008))

    seed('pack')
    start('pack', (growl(.421,131,1.2),0,0,[-.77,-.41,.28]),
          (growl(.358,96,.92),-1,.141,[.87,.38,-.11]),
          (take('move_fang',.223,1.24,1320),-3), (thump(.31,61), -1))
    pride = []
    for i,at in enumerate([0,.11,.223,.343,.545,.676]):
        side = (-1)**i
        stride = rand(.139,.181)
        pride.append((growl(.432,rand(68,131),rand(.81,1.22)),0,at,[-.84*side,.12,.92*side]))
        for j in (0,.31,.76,1.07,1.47):
            paw = mix((thump(.121,rand(64,111),2.04),-1),
                      (take(choice(['land','land2','land3']),.119,rand(.71,1.16),264),-1))
            pride.append((paw,-6,at+j*stride,side*(j-.68)))
    cast('pack', *pride, (rake(.33,.68), -2),
         (hiss(1.04,117,417,.082),-3), (breeze(.904,[180,680,1770,212]), -5,0,[.76,-.63]))
    strike('pack', (take('move_fang',.109,1.14,340), 0),
           (thump(.112,78), -2), (take('heavy2',.074,.92,1560),-3))
    final('pack', (growl(.579,95,1.11),-2,.024,[-.48,.8]),
          (growl(.61,73,.84), -2,0,[.63,-.35]), (rock(.45,62), 0),
          (take('move_maul',.227,.84,441), 0), (rake(.241,.97), -3,.043))

    seed('summit')
    start('summit', (take('move_maul',.161,.54,128),0), (growl(.294,55,.79), -3),
          (thump(.441,51,1.8), -2),
          (breeze(.416,[105,331,1581,7710],[0,.68,.95,1,.1]), -1,.051),
          (scatter('move_ice',.287,19,rate=.61,lo=1490), -5,.13))
    cast('summit', (take('launcher',.307,.73), 0),
         (dive(.471,[149,466,1330,2440],2.5,.72), -3,0,[-.46,.74]),
         (breeze(.422,[150,311,1380,4810]), -2),
         (hiss(.792,1210,6310,.157,.38), -5,.069),
         (dive(.479,[3450,1100,610,417,88],2.1,.79), -2,.39,[.71,.18,-.69]),
         (breeze(.491,[1260,620,277,70],[0,.46,.76,1,.22]),-1,.411))
    strike('summit', (take('throw',.113,.81,246), 0),
           (take('heavy6',.122,1.21,1480),-3), (thump(.132,72,3.81),-1))
    final('summit', (thump(.718,46,4.5,.029), 0), (take('spike',.388,.58), 0),
          (rock(.73,57), -2,.026), (scatter('crash',.537,32,rate=.57,lo=524),-4,.043),
          (scatter('move_ice',.649,31,rate=.54,lo=2340), -4,.03),
          (hiss(.727,314,1605,.097),-5,.029))


def fold(d, rate=1.):
    """A sheet buckles once, then settles with tiny independent creases."""
    x = take('move_fan',d,rate,720,13000,.022)
    y = scatter('move_petal',d*.65,9,rate=rate*.87,lo=1510,g=.038)
    return unit(mix((x,-1),(y,-2),(take('move_cmd5',d*.58,rate*.87,510),-5)))


def bell(d, hz, bend=.012):
    return unit(mix((modal(d,hz,BELL,.003,4.22,bend,.002),-1),
                    (modal(d*.96,hz*.992,BRONZE,.007,4.33,bend,.0025),-4)))


def wing(d, size):
    fan = fold(d,.71/size)
    down = breeze(d,[1390,680,318,195/size,121/size],[0,.92,1,.33,.1,0])
    return unit(mix((fan,-3),(down,-1),(thump(.81*d,88/size,1.66,.023),-3,.023)))


def akari():
    seed('sun')
    start('sun', (fold(.39), -1), (bell(.587,687), -3), (thump(.28,91), -2),
          (scatter('move_fan',.312,28,rate=1.37,lo=2670,g=.047), -3,.077),
          (breeze(.424,[323,1380,3100,8800]), -4,.059,[-.78,.84]))
    strike('sun', (fold(.084,1.3), 0), (thump(.087,144), -2),
           (modal(.122,1271,TINE),-6))
    final('sun', (bell(.819,433), -4), (fold(.381,.81), 0),
          (take('move_bloom',.33,.74,530), -1), (thump(.447,61), -1),
          (scatter('move_fan',.543,27,rate=1.24,lo=1810), -4,.013),
          (bell(.579,907), -6,.093,.6))

    seed('dragon')
    start('dragon', (wing(.337,1.08), 0,0,[-.57,.41]), (wing(.25,1.36), -1,.213,[.82,-.49]),
          (growl(.443,107,1.25), -4,.032), (bell(.407,312), -5,.004),
          (fold(.169,1.57),-4,.307))
    scales = []
    for i in range(18):
        at = i*.046
        scales.append((fold(.081,rand(1.11,1.73)), -8,at,.89*np.cos(i*.48)))
    cast('dragon', (growl(.886,96,1.58), 1),
         (wing(.409,1.36), 0,0,[-.85,.46]), (wing(.369,1.17), 0,.32,[.69,-.4]),
         (wing(.495,1.54),0,.593,[-.62,.81]), *scales,
         (dive(.791,[177,481,1340,1770,668,260],2.6,.68),-4,.127,[.67,-.83,.76]))
    strike('dragon', (take('move_cmd5',.092,.67,380), 0),
           (fold(.079,1.35), -3), (thump(.112,104), -1))
    final('dragon', (growl(.573,88,1.21), -3), (wing(.545,1.59), 0),
          (bell(.737,246), -3), (take('heavy5',.23,.68), 0), (thump(.557,46), -1),
          (scatter('move_fan',.385,21,lo=690), -2,.06))

    # Turn one paper flower inside out. Resolve the blades into a single bell.
    seed('lotus')
    start('lotus', (bell(.611,206), 0), (take('move_ward',.126,.67,710), -1),
          (thump(.427,68,1.72), -1), (fold(.37,.63)[::-1],-3,.113),
          (bell(.324,742,-.036)[::-1], -4,.179))
    petals = []
    for i in range(11):
        side = .86*np.sin(i*1.74)
        bud = fold(.179,1.41)
        at = .032+.066*i
        petals.extend([(bud[::-1],-5,at,side),
                       (take('move_fan',.13,rand(1.12,1.78),780),-5,at+.102,-side),
                       (shard(.24,rand(940,1660),.063),-11,at+.12,side)])
    cast('lotus', *petals, (thump(.53,65,2.3), -2), (bell(.892,386), -5),
         (vortex(.63,True), -2), (vortex(.427), -3,.54), (fold(.352,.72), -2,.639))
    strike('lotus', (take('move_ward',.088,1.49,630), 0),
           (modal(.108,774,ALLOY,bend=.06), -5), (thump(.102,129), -2))
    final('lotus', (bell(.924,278), 0), (thump(.509,53), -1),
          (take('move_ward',.311,.84,562), 0), (fold(.285,.55), -2),
          (bell(.553,1391), -7,.041,-.48), (bell(.561,1386),-7,.044,.49))


def bend_space(d, hz, direction=1):
    """A sideband climbs on the left as its pair sinks on the right."""
    t = clock(d)
    rotor = pitch(t,[41,83,131,217,41])
    src = pulse(d,[hz*2,hz*1.46,hz,hz*.74],width=1.66)
    a = signal.hilbert(src)
    left = (a*np.exp(1j*direction*rotor)).real
    right = (a*np.exp(-1j*direction*.745*rotor)).real
    return unit(np.column_stack((left,right))+.86*src[:,None])


def blade(d, rate):
    rasp = take('armor',d*.51,rate*.48,510,9230,0,True)
    arc = dive(d,[438/ rate,2670,1160,331,110],2.41,.62)
    ring = modal(.97*d,721*rate,ALLOY,.011,3.4,-.28,.007)
    return unit(mix((arc,0),(rasp,-2),(vortex(d),-3),
                    (ring,0,.053),(take('clash',d*.73,rate*.72,460),-2,.018)))


def aperture(d, root):
    """A pair of portals coalesce under Doppler shift."""
    half = d*.53
    a = take('move_warp',half,.67,328,11400,.07)
    return unit(mix((bend_space(d,root),-1), (a, -2,0,[-.86,.14]),
                    (a[::-1], -2,d*.43,[.91,-.22]), (vortex(d,True), -3),
                    (pulse(d,[root,root*2.3,root*.68],width=2.16), -3)))


def hex_weaver():
    seed('eclipse')
    start('eclipse', (take('move_abyss',.484,.61,172), -1),
          (halo(.419,106,1), -2), (thump(.392,61), -1),
          (vortex(.47)[::-1], -3,0,[.67,-.54]), (bend_space(.462,81), -4))
    strike('eclipse', (take('move_abyss',.092,.68,340), 0),
           (vortex(.097), -3), (thump(.114,85,2.31), -1))
    final('eclipse', (thump(.578,47,4.8,.031), -1), (take('crash2',.224,.58,320), 0),
          (bend_space(.549,147), -2), (vortex(.548),-1), (halo(.516,112),-4,.035))

    seed('reaper')
    start('reaper', (blade(.418,.81), 0,0,[-.75,.13,.49]),
          (take('move_rift',.353,.73,62,6600), -1),
          (modal(.534,328,ALLOY,bend=.26), -3), (thump(.341,77), -1))
    arcs = []
    for i,(at,rate) in enumerate([(0,1.21),(.211,.94),(.454,.87),(.683,.72)]):
        side = .86*(-1)**i
        arcs.extend([(blade(.414,rate), -1,at,[-side,.27*side,side]),
                     (thump(.206,83*rate), -2,at+.026),
                     (take('move_rift',.224,rate*.72,124),-4,at,-.41*side)])
    cast('reaper', *arcs, (bend_space(.865,114,-1), -4),
         (breeze(.838,[211,440,1340,2280]), -4))
    strike('reaper', (take('clash',.089,.73,736),0), (vortex(.11),-4),
           (modal(.116,583,ALLOY,bend=.27),-6), (thump(.086,103),-1))
    final('reaper', (blade(.611,.66), 0,0,[.87,-.18,-.79]),
          (modal(.742,211,ALLOY,bend=.21), -4), (take('heavy6',.17,.76), 0),
          (thump(.47,54),-1), (bend_space(.487,118),-4,.065))

    seed('gate')
    start('gate', (aperture(.433,179), -1),
          (take('move_warp',.189,.52,443), -2,0,-.81),
          (take('move_warp',.21,1.37,720), -2,.131,.84),
          (thump(.42,61,3.64), -2), (hiss(.326,1900,10300,.23), -6,.14))
    cast('gate', (aperture(.573,128), -1), (aperture(.615,213)[::-1,::-1], -1,.362),
         (take('move_orb',.479,.67,121), -3,0,[-.87,.71]),
         (take('move_abyss',.534,.69,71), -3,.33,[.84,-.8]),
         (thump(.34,61),-2), (thump(.34,49),-1,.656),
         (blade(.285,.62), -5,.572), (hiss(.44,330,2410,.37,.031),-4,.467))
    strike('gate', (take('move_warp',.092,1.48,370), 0),
           (pulse(.09,[610,180,103],width=1.78), -3), (thump(.11,93),-1))
    final('gate', (thump(.463,46,4.17), -1), (take('move_rift',.241,.59,370),0),
          (aperture(.325,91), -2), (aperture(.405,128)[::-1,::-1], -3,.091),
          (take('snap',.158,.51,322), -1,.383), (vortex(.382), -3,.397))


def arc(d, root):
    """Intermittent current, sped-up weld fragments and gaps from the contacts."""
    t = clock(d)
    p = pitch(t,[root,root*.48,root*1.84,root*.78,root*.46])
    ion = np.sin(p+.73*np.sin(p*4.14)+.32*np.sin(p*9.36))
    carrier = np.tanh(ion*1.73+.27*eq(noise(d),1700,6100))
    gate = unit(eq(noise(d),126,425))
    gas = fade(carrier*np.clip(gate+.15,0,.8),.0005,d*.5)
    spark = take('move_spark',d,.79,1300,12300,.051)
    strike = take('move_storm',d,1.24,490,11800,.163)
    return unit(mix((unit(gas),-2),(spark,-3),(strike,-2,.009)))


def plunger(d, hz):
    t = clock(d)
    f = hz*(1.+.96*np.exp(-33*t)+.15*np.sin(86*t)*np.exp(-8*t))
    p = np.cumsum(f)*(2*np.pi/SR)
    spring = np.sin(p+.81*np.sin(p*1.98))+.54*np.sin(p*2.42)
    coil = tail(unit(spring),d*1.67)
    return unit(mix((coil,-2),(modal(d*1.14,hz*2.61,TINE,bend=.123),-2),
                    (take('kick2',d*.64,1.27,410), -6)))


def pop(d, hz):
    # Pressure release from an air pocket. The collapsing neck lifts the pitch.
    t = clock(d)
    p = pitch(t,[hz*.78,hz,hz*1.34,hz*1.63])
    body = np.sin(p+.51*np.sin(1.62*p))+.28*np.sin(p*2.42)
    return unit(fade(body*np.exp(-t*5/d),.0016,.007))


def foam(d, count, root=870):
    drops = []
    for i in range(count):
        t = (i+rand(.01,.99))/count
        pitch_hz = root*rand(.28,2.13)
        drops.append((pop(rand(.044,.142),pitch_hz),rand(-8.,0.)-t*5.,
                      t*d,(-1)**i*rand(.1,.88)))
    return unit(mix(*drops))


def volt():
    seed('live')
    start('live', (take('move_storm',.44,.81,224),-2), (arc(.444,258),-1),
          (thump(.36,58,3.21), -1),
          (scatter('move_spark',.357,19,rate=1.15,lo=1940,g=.047),-4,.07),
          (breeze(.354,[200,994,1492,3100]),-3,.107,[.88,-.64]))
    strike('live', (arc(.072,402),0), (take('flurry3',.071,1.11,487),-4),
           (thump(.096,106),-1))
    final('live', (arc(.441,117),0), (rock(.617,48),-1),
          (take('move_storm',.32,.67,220),-2), (take('crash',.204,.68,1327),-1),
          (scatter('move_spark',.493,24,lo=2810),-4,.028))

    seed('pinball')
    start('pinball', (plunger(.28,264),0), (thump(.32,63),-1),
          (plunger(.213,157),-3,.144,.47), (arc(.215,370),-3,.212,-.3),
          (dive(.282,[110,179,418,1770,2910]),-3,.173,[-.75,.61]))
    bank = []
    for i,at in enumerate([0,.144,.289,.412,.533,.632,.728,.813,.89]):
        pos = (-1)**i*rand(.64,.93)
        bank.extend([(plunger(.171,rand(255,570)), 2,at,pos),
                     (arc(.098,rand(155,417)), -4,at,[pos,-pos]),
                     (thump(.128,104), -3,at),
                     (breeze(.142,[1400,3640,860]), -4,at+.012,[pos,-pos])])
    cast('pinball', *bank, (hiss(.937,127,510,.007), -6))
    strike('pinball', (plunger(.095,340),0), (take('move_zip',.076,1.13,860),-2),
           (thump(.094,117),-2))
    final('pinball', (plunger(.389,174),0), (take('heavykick2',.236,.83,265),0),
          (thump(.42,62), -1), (arc(.387,310), -2,.021),
          (modal(.627,853,TINE,bend=.031), -5,.033),
          (modal(.631,868,TINE,bend=.031), -5,.041,-.48))

    seed('bubble')
    start('bubble', (pop(.247,291),0), (foam(.411,25), -3), (thump(.242,68),-2),
          (arc(.319,169), -4,.127), (pop(.166,633),-3,.164,.6),
          (pop(.211,372),-3,.307,-.61), (breeze(.372,[165,297,1060]), -3,.089))
    cast('bubble', (pop(.328,231),-3), (foam(.876,55,670),0), (thump(.35,76),-1),
         (pulse(.911,[94,122,158,226,311],width=1.88),-4),
         (arc(.495,235),-4,.297,[-.72,.81]), (arc(.376,397),-3,.59,[.71,-.54]),
         (hiss(.634,326,799,.193),-4), (foam(.441,24,1350), -3,.594),
         (pop(.27,411), -3,.815))
    strike('bubble', (pop(.099,368),0), (take('move_bolt',.094,1.32,820),-3),
           (thump(.112,79),-2))
    final('bubble', (pop(.361,182),0), (foam(.577,72), -1), (thump(.418,56),-1),
          (hiss(.536,183,5900,.008),-3), (take('burst',.29,.69,281),-2),
          (arc(.481,317),-1,.034), (foam(.581,35,1720), -4,.127))


def build():
    for actor in (kairo, nyx, brass, zuri, rook, akari, hex_weaver, volt):
        actor()
