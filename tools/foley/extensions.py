"""Single-move releases using the same materials as each fighter's hypers."""
from hypers import (aperture, arc, bell, bend_space, cone, dive, echoes, ember,
                    foam, fold, growl, hammer, plunger, pop, rake, render, rock,
                    shard, splinters, spool, wing)
from impacts import ALLOY
from studio import breeze, hiss, modal, rand, scatter, seed, take, thump
from techniques import vortex


def move(name, *layers):
    render('move_', name, *layers, space=.281, wet=-17, drive=1.68)


def kairo():
    seed('cinder')
    pellets = []
    for i in range(4):
        side = (-1)**i*(.23+i*.091)
        t = .077*i
        pellets.extend([(take('move_flare',.066,1.11+i*.16,960), -2,t,side),
                        (breeze(.105,[438,1670,rand(3100,6000)]), -3,t,[0,side]),
                        (thump(.095,139+i*19), 0,t)])
    move('cinder', *pellets, (ember(.406,12),-6), (thump(.241,85),-2))
    seed('tail')
    move('tail', (breeze(.369,[2410,638,127,86,234]),0,0,[.77,.1,-.82]),
         (take('move_burn',.191,.67,202),-2), (ember(.233,9),-1,.14),
         (thump(.204,67),-2,.165), (take('heavykick4',.145,.69,351),-3,.187))
    seed('comet')
    move('comet', (take('move_rise',.226,.62,187,11420,.061,True),-2),
         (dive(.361,[2140,907,413,92],2.13,.59),0),
         (ember(.411),-1,.029), (rock(.273,68),-2,.297))


def nyx():
    seed('lance')
    move('lance', (take('move_ice',.09,1.2,510),0),
         (dive(.302,[240,372,978,2780],.39,.69),-2,0,[.2,-.74]),
         (thump(.193,89),-2), (shard(.419,1143,-.19),-5,.033),
         (splinters(.231,2370,7),-7,.116))
    seed('sleet')
    move('sleet', (take('move_glide',.258,.64,174),-2),
         (breeze(.469,[3730,2870,810,310],[0,.92,.93,.68,.11]),-1,0,[-.72,.69]),
         (scatter('move_geyser',.431,25,rate=.81,lo=1530,g=.091),-3),
         (splinters(.411,1038,9),-5), (thump(.318,87),-2))
    seed('flutter')
    wings = []
    for i, at in enumerate([0,.137,.239,.327]):
        side = .78*(-1)**i
        wings.extend([(take('move_blink',.09,1.06+i*.12,630),-2,at,[side,-side]),
                      (breeze(.084,[3400,1160,2030]),-3,at),
                      (shard(.131,1220+178*i),-2,at,side)])
    move('flutter', *wings, (thump(.157,110),-2), (vortex(.267,True),-4,.041))


def brass():
    seed('exhaust')
    move('exhaust', (hammer(.189,267,1.14),-2), (thump(.361,72,3.44,.024),-1),
         (hiss(.471,1140,11520,.011,.29), -2,.014,[0,.68]),
         (hiss(.451,840,9200,.016,.31), -2,.033,[0,-.63]),
         (breeze(.415,[314,1040,4050,8440]),-3))
    seed('hook')
    chain = []
    for i,at in enumerate([0,.034,.076,.123,.179,.253,.346,.411,.449]):
        chain.append((modal(.117,rand(528,885),ALLOY,bend=.087),-4,at,.41*(-1)**i))
    move('hook', *chain, (hammer(.21,204),0), (hammer(.196,138,.69),-2,.366),
         (breeze(.416,[1400,3280,368,1500,1710]),-3,.019,[-.66,.82,-.63]),
         (take('move_press',.249,.71,103),-3,.205))
    seed('booster')
    move('booster', (hammer(.17,167),-1), (thump(.381,65),-1),
         (dive(.471,[117,241,531,1680,3280],.72,.55), 2),
         (take('move_rocket',.316,.63,130),-2,.034),
         (hiss(.404,241,3470,.033),-3,.047), (hiss(.311,2600,11600,.019),-5,.081))


def zuri():
    seed('cymbal')
    bronze = []
    for i in range(15):
        bronze.append((modal(.44,rand(710,2260),ALLOY,bend=.075,shimmer=.014),-14,
                       rand(.002,.034),rand(-.81,.81)))
    move('cymbal', *bronze, (hiss(.431,5100,15400), -4), (thump(.213,91),-2),
         (breeze(.32,[271,681,2100,6210]),-2), (take('snap',.135,1.04,480), -2))
    seed('sub')
    move('sub', (take('move_ring',.169,1.18,618),-1),
         (spool(.278,[.09,.32,1.,1.56]),-4,0,[-.53,.53]),
         (cone(.381,[204,95,66,52,48]),-1,.21), (thump(.403,53,4,.027),-1,.199),
         (take('snap',.15,.68,732),-2,.201))
    seed('solo')
    move('solo', (spool(.423,[.87,1.41,.26,-1.28,-.38,.91]),-2,0,[.73,-.61,.68]),
         (thump(.217,83),-1), (echoes(take('kick4',.146,.87,380),.061,2),-2,.132),
         (breeze(.359,[1740,236,115,840]),0))


def rook():
    seed('tusk')
    move('tusk', (take('armor',.113,.71,281),-1), (hammer(.182,322),0),
         (rake(.251,.87), -2), (growl(.427,98),2),
         (thump(.285,69),-1), (breeze(.293,[223,1580,3110]),-3,.014))
    seed('stalk')
    move('stalk', (growl(.531,63),0),
         (breeze(.417,[171,820,1840],[0,.6,1,.8,0]),-2,.024,[-.81,.79]),
         (take('land3',.131,.72,127),-2), (take('land',.131,.96,171),-2,.091),
         (rake(.239,1.36),0,.142), (thump(.227,81),-2,.15))
    seed('tremor')
    move('tremor', (take('land2',.189,.56,103),0), (rock(.493,55),-1),
         (take('heavy4',.214,.51,171), -2,.011),
         (scatter('crash3',.414,21,rate=.48,lo=487),-4,.046))


def akari():
    seed('needles')
    darts = []
    for i in range(5):
        side = (i-2)*.38
        darts.extend([(dive(.168,[3470+i*83,2081,717],.82,.59),-5,.039*i,[0,side]),
                      (fold(.103,1.41),-2,.039*i,side)])
    move('needles', *darts, (thump(.21,113),-2))
    seed('shoji')
    move('shoji', (take('move_ward',.138,.74,275),-1),
         (take('move_fan',.27,.61,470,10370,0,True),-2,.046),
         (fold(.303,.63),0,.116), (bell(.387,684),-4,.183),
         (take('guard3',.14,.71,359), -2,.232))
    seed('feather')
    move('feather', (wing(.32,.91),0),
         (fold(.19,1.21),-2,.107,[-.16,.78]),
         (dive(.364,[2030,1360,314,216],1.27,.89),-2,.018,[-.72,.51]),
         (bell(.271,833),-5,.187), (thump(.24,83),-2,.205))


def hex_weaver():
    seed('snag')
    move('snag', (take('move_cmd6',.213,.81,184),-1),
         (vortex(.363,True),0), (bend_space(.32,171,-1),-3),
         (take('snap',.084,.77,460),-1,.249))
    seed('omen')
    move('omen', (take('move_orb',.267,.71,410),-2),
         (dive(.396,[2110,1530,790,216,88],2.31,.77),-1),
         (vortex(.379),0,.046), (thump(.329,55,3.31),-2,.286),
         (bend_space(.271,111),-3,.288))
    seed('snare')
    move('snare', (aperture(.466,117),-1),
         (modal(.596,394,ALLOY,bend=.26,shimmer=.027),-5),
         (take('move_rift',.157,.89,814),-2), (vortex(.314,True),-3,.247))


def volt():
    seed('tongue')
    move('tongue', (pop(.146,451),-2), (plunger(.193,164),0),
         (dive(.284,[417,1840,830,240],1.78,.5), -2,0,[-.56,.76,-.47]),
         (arc(.193,492),-2,.13), (pop(.228,237), -2,.22))
    seed('spring')
    move('spring', (thump(.249,96), -1), (plunger(.436,248),2),
         (plunger(.269,436),-2,.148), (breeze(.27,[224,730,2490]),-3),
         (arc(.207,583),-4,.071))
    seed('pond')
    move('pond', (pop(.24,194),-1), (foam(.298,18,1030),-2),
         (arc(.297,471),-2,.11), (thump(.278,67),-1,.195),
         (hiss(.364,321,6810,.018),-3,.197), (foam(.316,31),-3,.21))


def build():
    for actor in (kairo, nyx, brass, zuri, rook, akari, hex_weaver, volt):
        actor()
