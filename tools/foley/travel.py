"""Movement, pressure and distance for the animated arenas.

The first four stereo stems supply field textures. Running gear, air displacement,
resonances, pressure pulses, bubbles and the encounter cues are newly performed.
"""
import numpy as np
import soundfile as sf

from sources import OUTPUT, SR
from studio import (clock, seed, rand, unit, eq, mix, db, shape, fade, cut, speed,
                    samples, modal, thump, finish, breeze, pitch, hiss)
from scenes import D, loop, air, reference
from interface import TINE, BELL

BRONZE = [(1.,0.,1.),(1.34,-8.,.63),(2.061,-13.,.55),(2.81,-14.,.51),
          (4.39,-18.,.31),(5.346,-21.,.23),(7.863,-17.,.29)]
PIPE = [(1.,0.,1.),(1.02,-10.,.84),(3.14,-9.,.63),(5.07,-9.,.51),
        (7.23,-13.,.37),(9.09,-16.,.27)]
HULL = [(1.,0.,1.),(1.49,-8.,.64),(1.991,-11.,.42),(2.57,-16.,.51),
        (3.699,-23.,.29),(5.023,-24.,.16)]


def field(stage, lo, hi, ratio):
    x,rate=sf.read(OUTPUT/f'ambience{stage}.wav', always_2d=True)
    assert rate==SR
    audio=speed(x,ratio)
    src=np.tile(audio, (int(D*SR/len(audio))+1,1))[:samples(D)]
    return reference(eq(src,lo,hi))


def motor(d,hz,rpm):
    """Coupled drive and rotor, with slow pitch drift and textured harmonics."""
    t=clock(d)
    p=pitch(t,hz)
    rotor=pitch(t,rpm)
    grit=air(135,702)[:len(t)]
    source=(np.sin(p)*.23+np.sin(2*p+np.sin(rotor)*.11)*.19+
            np.sin(3.038*p+np.sin(p*.04)*.47)*.11+np.sin(4.877*p)*.04)
    return reference((source[:,None]+grit)*(.62+.31*np.cos(rotor)[:,None]**2))


def ping(d,f):
    return modal(d,f,PIPE,.011,6.71,-.04,.0018)


def shoal(n=35):
    layers=[]
    for i in range(n):
        d=rand(.042,.124)
        t=clock(d)
        root=rand(210,1190)
        p=pitch(t,[root*.8,root,root*1.19,root*1.27])
        a=np.sin(p)+.31*np.sin(p*1.995)+.06*np.sin(p*3)
        bubble=unit(fade(a*np.exp(-t*6.39/d),.0021,.011))
        layers.append((bubble,rand(-16,-4),i/n*1.49,rand(-.79,.79)))
    return mix(*layers)


def express():
    seed('railcar')
    train=field(0,59,1970,.62)
    rotors=motor(D,[39.4,40.2,41.4,39.8,42.7,40.2],7.9)
    passing=breeze(1.16,[182,322,720,410,202],[.02,.42,1,.57,.12,.01])
    joints=[]
    for i in range(27):
        t=.19+.719*i
        joint=mix((thump(.136,88,1.48),-2),
                  (modal(.18,rand(157,168),BRONZE,.002,6),-4,.003),
                  (hiss(.096,450,4800),-11,.002))
        joints.extend([(joint,-16+rand(-2,1),t,-.32),
                       (joint,-21+rand(-1,1),t+.125,.25)])
    for i in range(13):
        joints.append((passing,-21+rand(-1,1),i*1.457, [.78,.13,-.97]))
    loop('ambience4',(train,-6.2),(rotors,-3.7),(air(215,3050),-5.7),
         (air(95,956),-2.5),*joints)


def trench():
    seed('submersible')
    water=field(3,52,392,.5)
    hum=motor(D,[52.3,51.2,49.9,51.6],4.7)
    pops=[(shoal(24),-12+rand(-3,2),i*2.89) for i in range(7)]
    sona=ping(2.74,587.33)
    cable=modal(2.36,143,HULL,.058,3.69,bend=.061,shimmer=.008)
    for i in range(3):
        t=3.79+5.47*i
        pops.extend([(sona,-17,t,.19),(sona,-23,t+.268,-.42),(sona,-29,t+.479,.57),
                     (cable,-16,t-1.89,[-.47,.36])])
    loop('ambience5',(water,-1.2),(hum,-6.3),(air(62,173),-2.8),
         (shape(air(142,704),[.31,.8,.19,1,.36,.73,.43,.7,.12]),-6),*pops)


def foundry():
    seed('blast furnace')
    steam=field(2,314,6600,.446)
    engines=motor(D,[45.,45.7,45.67,46.2,45.,45.48],5.6)
    heat=[]
    for i in range(8):
        time=.262+2.38*i
        heat.extend([(breeze(1.38,[320,2280,7777,2920,1150,300]),-13,time,rand(-.8,.8)),
                     (modal(1.92,rand(87,153),BRONZE,.004,6,shimmer=.003),-12,time+.31,rand(-.75,.75)),
                     (thump(.45,56),-12,time+.305)])
    crackle=np.zeros((samples(D),2))
    for i in range(450):
        a=int(rand(0,len(crackle)-6600))
        pop=hiss(rand(.02,.11),rand(300,1300),6342,.0016)
        crackle[a:a+len(pop),i%2]+=pop*rand(.02,.32)
    loop('ambience6',(steam,-6.9),(engines,-3.9),(air(65,790),-2.1),
         (shape(air(417,2689),[.51,.8,.3,.74,.92,.2]),-8.9),(crackle,-2.2),*heat)


def space():
    seed('relay')
    thrusters=motor(D,[70,69.52,70.23,72.1,72.5,69.84],17.5)
    cabin=field(2,72,515,.52)
    comms=[]
    for i,t in enumerate([2.54,7.81,14.71]):
        passing=breeze(3.67,[203,610,1324,380,81])
        comms.extend([(passing,-12,t-.47,[.71,.43,-.79]),
                      (ping(1.68,739.98),-22,t,.32),(ping(1.11,1108.73),-24,t+.132,-.46),
                      (ping(1.66,493.88),-23,t+.526,-.16)])
    loop('ambience7',(thrusters,-4.4),(air(52,298),-2.3),(cabin,-8.6),
         (shape(air(430,4400),[.18,.5,.36,.89,.45,.6,.3]),-12),*comms)


def cues():
    """Sixteen events triggered by the same simulation clocks as the artwork."""
    seed('arena cues')
    def cue(key,*layers,wet=-18,decay=.51):
        finish(key,mix(*layers),space=decay,wet=wet,stereo=True,drive=1.28)
    # Crossing, procession, grid failure, stone rising, whiteout, pressure
    # change, blast doors and an expanding wave through the orbital ring.
    cue('route0',(breeze(1.7,[112,378,604,264]),-1,0,[-.8,-.5,.19,.72]),
        (modal(2.28,247,PIPE,.018,3.6,shimmer=.004),-11,.023,-.52),
        (modal(2.16,370,PIPE,.025,4.55,shimmer=.002),-13,.082,-.21))
    cue('route1',(modal(2.46,220,BELL,.004,4.39,shimmer=.0014),-2,0,-.21),
        (breeze(2.24,[1411,2840,3200,1400]),-11,.085),
        (modal(1.75,881,TINE),-9,.64,.41),wet=-9,decay=1.1)
    cue('route2',(thump(.328,83),-3),(hiss(.3,1300,7200),-6),
        (breeze(1.57,[1700,740,210,146,69]),-2,0,.29),
        (fade(motor(1.61,[102,68,27,24],37),.014,.41),1,0,[-.61,.3]))
    cue('route3',(modal(2.64,66.3,BRONZE,.009,3.72,.3,.011),-3),
        (breeze(2.75,[68,137,338,150,51]),-4,0,[-.71,.06]),
        (hiss(2.65,281,6300,.57,1.2),-10,.18,-.24),
        (thump(.72,48),-3,.434,-.12),(ping(1.51,293.66),-13,1.03,-.18))
    cue('route4',(breeze(2.11,[192,670,1950,465,117]),-2,0,[.73,.06,-.93]),
        (fade(motor(1.9,[81,91,87,53,37],19),.034,.77),-.2),
        (hiss(1.67,1690,13000,.57,.81),-11,.21))
    cue('route5',(modal(1.82,97,BRONZE,.008,3.31,.072,.012),-1),
        (shoal(62),-9,.2),(breeze(1.67,[540,163,73,51]),-7,.024),
        (ping(2.32,783.99),-9,.72,.53),(ping(1.45,783.99),-16,1.04,-.52))
    cue('route6',(thump(.27,65),-1),(modal(1.97,109,HULL,.002,3.3,.26,.02),-5,.024,.49),
        (breeze(2.15,[134,720,2906,781,92]),-2,0,[.85,-.7]),
        (modal(1.28,91,BRONZE,.006,4,.12),-2,.574,-.35),(thump(.41,47),-3,.583))
    cue('route7',(modal(1.27,68,HULL,.004,4.82,.6),-6),
        (breeze(1.72,[71,186,556,2330,7373,1246,66],[.17,.21,.51,1,.71,.38,0]),-2,0,[-.85,.62,-.19]),
        (thump(.82,42,3.07,.059),-2,.91),(hiss(1.57,245,4900,.012),-4,.94),
        (ping(1.92,369.98),-9,.9,-.47),(ping(1.81,739.98),-11,1.035,.32),wet=-12,decay=1)
    cue('visit0',(ping(.52,740),-5,0,-.48),(ping(.58,880),-6,.084,.2),
        (ping(1.28,1108.73),-4,.179,.39),(breeze(.92,[260,2320,820]),-7))
    cue('visit1',(modal(1.71,92,HULL,.005,4,.36,.012),-3),
        (breeze(1.91,[210,570,355,1930,163]),-3,0,[-.89,.23,.74]),
        (ping(1.8,880),-9,.28,.26),decay=.79)
    cue('visit2',(fade(motor(1.71,[90,148,195,114],21),.047,.28),1,0,[-.73,.11,.82]),
        (ping(.41,529),-5,.017,-.17),(ping(.42,513),-5,.19,.04))
    cue('visit3',(modal(.66,385,BRONZE),-2),(modal(.89,466,BRONZE),-3,.19),
        (modal(.78,602,BRONZE),-4,.61,.26),(breeze(.79,[1320,516,723]),-8))
    cue('visit4',(fade(motor(2.18,[72,110,138,81,65],12),.05,.59),2,0,[-.76,.08,.61]),
        (breeze(2.02,[85,516,338,165]),-4,.094))
    cue('visit5',(ping(1.89,587.33),-4),(ping(1.01,880),-8,.23,.37),
        (shoal(41),-7,.36),(ping(1.28,587.33),-11,.73,-.35))
    cue('visit6',(modal(.92,156,BRONZE,.006,4,.46),-4),
        (breeze(1.58,[236,2521,1880,486,732]),-3,0,[-.61,.66]),
        (breeze(.86,[190,980,161]),-4,.77,.32),(hiss(1.14,3500,8150,.17),-8,.228))
    cue('visit7',(ping(.82,698.46),-8),(ping(.86,523.25),-6,.19),(ping(1.73,1046.5),-9,.4),
        (breeze(2.05,[222,751,363,623,210,69]),-4,.057),wet=-12)


def encores():
    """One event per stage, heard on the first knockout or timed reveal."""
    seed('second destinations')
    def cue(key,*layers,wet=-17,decay=.83):
        finish('encore'+str(key),mix(*layers),space=decay,wet=wet,stereo=True,drive=1.34)

    def call(hz, length, harmonics, wobble=0):
        t=clock(length)
        p=pitch(t,hz)+wobble*np.sin(t*23)
        tone=sum(np.sin(p*(i+1))*g for i,g in enumerate(harmonics))
        return unit(fade(tone,.043,length*.47))

    # Two short blasts and the sound of steam escaping over the paddles.
    horn=mix((call([151,164.8,164.6,163.4,157],.96,[1,.79,.51,.36,.29,.24,.09],.044),-2),
             (call([200,207.8,207.8,207.1,201],.85,[.63,.72,.26,.21,.19,.08],.038),-5,.019),
             (hiss(1.17,410,3930),-11))
    cue(0,(horn,0,0,[-.43,-.34]),(speed(horn,1.003),-1,.92,[-.28,-.15]),
        (breeze(1.79,[325,570,213],[.3,1,.73,.52,0]),-7,.031),
        (ping(1.87,987.77),-18,.067,.31))
    # Gold flecks in the koi wake, pitched in the song's D minor.
    chimes=[(modal(1.12,f,TINE,.004,4.2,.002,.0012),-5-i*.89,i*.109,-.67+i*.223)
            for i,f in enumerate((587.33,880,1046.5,1318.51,1760,2093,2349.32))]
    cue(1,(shoal(54),-4),(hiss(.55,1200,5300),-9,.01,-.36),
        (breeze(1.83,[1460,1220,2790,6200]),-9,0,[-.73,.82]),*chimes,wet=-10,decay=1.64)
    # Winch brakes, two panel latches and a broadcast carrier coming in.
    cue(2,(thump(.19,151),-3),(modal(.65,465,BRONZE,.003,6),-6,0,-.45),
        (thump(.24,110),-3,.217,.45),(hiss(.64,320,10500),-7,.26),
        (fade(motor(.59,[76,89,82,66,59],18),.011,.17),-1),
        (ping(.56,1108.73),-10,.52,-.45),(ping(.72,1641.24),-13,.601,.48))
    cue(3,(modal(2.18,76,HULL,.009,4.15,.068,.013),-2),
        (breeze(1.4,[675,1361,401,183],[.32,.57,1,.16,.02]),-3,.011,.47),
        (hiss(.69,329,3102),-8,.19,-.12),
        (modal(2.11,523.25,BELL,.037,4.53,.001,.003),-6,.54,.28),
        (ping(1.86,784),-10,.87,-.38),(ping(1.6,1046.5),-12,1.07,.52),wet=-13)
    # Rolling thunder. Delay increases and high-frequency energy drops
    # along each reflection, from one side of the canyon to the other.
    layers=[]
    for i in range(13):
        delay=i**1.33*.063
        layers.extend([(thump(.63+delay*.57,rand(49,81),1.67),-.57*i,delay,rand(-.62,.73)),
                       (hiss(.73,62,3100/(1+i*.71)),-4-i*.26,delay,[.78-.093*i,-.57])])
    cue(4,(breeze(2.67,[379,130,82,53]),-1),*layers,wet=-11,decay=1.4)
    # The low call uses two nearly locked fundamentals and an octave growl.
    cue(5,(call([77,120,143,113,92,66,72,60],2.78,[1,.49,.12,.24,.13,.06],.45),0,.068,[-.41,.29]),
        (call([116,139,119,86,71,54,78],2.35,[1,.33,.31,.07],.29),-3,.39,.19),
        (modal(2.64,65.4,PIPE,.011,3.6,-.16,.02),-4),(shoal(41),-7),
        (breeze(2.37,[1654,466,335,215]),-8,.049,[-.48,.81]),wet=-10,decay=1.76)
    cue(6,(thump(.86,54,4.25,.009),2),(hiss(.22,510,9707),-1),
        (modal(1.37,93,BRONZE,.0017,5,.064),-1,.001,-.23),
        (modal(1.67,224,BRONZE,.002,5.2,.011),-4,.006,.31),
        (hiss(1.44,272,4328,.018),-5,.048,[-.63,.8]),
        (thump(.25,101),-8,.221),(modal(.84,156,PIPE),-9,.237),wet=-10)
    cue(7,(modal(1.76,157,HULL,.006,5,.74,.01),-4),
        (call([371,217,121,82,66,63,58],2.69,[1,.47,.36,.19],.015),-1,.026),
        (breeze(2.38,[194,246,703,4002,178,84],[.07,.46,.88,1,.57,.27,0]),0,0,[.72,-.71,.28]),
        (thump(1.45,49,3.2),2,1.16),(ping(1.65,493.88),-12,1.3,-.39),wet=-12,decay=1.05)


def build():
    express()
    trench()
    foundry()
    space()
    cues()
    encores()


if __name__=='__main__':
    build()
