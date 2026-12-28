// Stage choreography, sampled directly from the simulation clocks. A seek,
// rollback, camera cut or frame skip must never need an earlier pose.
'use strict'
;((R)=>{
  const S=R.Sets,{glide,smooth,hash,mix,mod}=S,{sin,cos,abs,min,max,PI,floor}=Math
  const limit=(v,amount)=>max(-amount,min(v,amount))
  const between=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t)
  // Monotone Hermite interpolation between authored stations. At a crest
  // or a hold the tangent is zero. Through stations keep a continuous
  // velocity, which also drives the attitude of the craft.
  function curve(...keys){
    const n=keys.length-2,v=[0]
    for(let i=2;i<n;i+=2){
      const left=(keys[i+1]-keys[i-1])/(keys[i]-keys[i-2])
      const right=(keys[i+3]-keys[i+1])/(keys[i+2]-keys[i])
      v[i]=left*right<=0?0:2*left*right/(left+right)
    }
    v[n]=0
    return (t,rate=false)=>{
      if(t<=keys[0])return rate?0:keys[1]
      if(t>=keys[n])return rate?0:keys[n+1]
      let i=0
      while(t>keys[i+2])i+=2
      const h=keys[i+2]-keys[i],u=(t-keys[i])/h
      const a=keys[i+1],d=keys[i+3]-a,b=v[i]*h,c=v[i+2]*h
      const p=b+c-2*d,q=3*d-2*b-c
      return rate?((3*p*u+2*q)*u+b)/h:a+((p*u+q)*u+b)*u
    }
  }
  // One wheel passes a joint. Return to rest instead of applying a
  // constant vibration while travelling over uninterrupted road or rail.
  function spring(x,span){
    if(x<=0||x>=span)return 0
    const u=x/span
    return sin(u*PI*3.4)*(1-u)**2
  }

  // SUNSET LINE
  // Fixed order in each lane. Compress traffic approaching a bridge tower
  // and let it spread out on the long span. Conserved headway prevents
  // small cars passing through one another or reappearing at the far wall.
  const flow=curve(0,0,181,12,304,2,468,24,611,-4,725,-32,792,-31,948,8,1126,14,1288,0)
  function bridgeCar(t,i,d){
    const spacing=46,phase=i*spacing+20*(hash(i+58*d)-.5)
    const u=mod(phase+t*(d>0?53:45),1288)
    const x=d*(u-644+flow(u))
    return {x,brake:max(0,-flow(u,true)*3)}
  }
  const local=curve(0,0,2,38,4.37,0,5.8,-56,6.8,-84,8.9,-31,11,0)
  const express=curve(0,0,2,-29,4.37,0,6.1,71,7.5,87,9.4,19,11,0)
  const metro=curve(0,0,196,-11,450,33,758,59,1020,-16,1215,-40,1520,-7,1720,0)
  function railway(t,ward=false){
    if(ward){
      const u=mod(t*172+338,1720),d=floor((t*172+338)/1720)%2?-1:1
      return {x:u-123+d*metro(u),speed:1+d*metro(u,true)}
    }
    const v=mod(t+1.3,17.2),blue=!!(floor((t+1.3)/17.2)%2),brake=blue?express:local
    return {x:(v-3)*268+brake(v),speed:1+brake(v,true)/268,v,blue}
  }
  const airRace=curve(0,155,135,144,275,77,422,70,565,125,715,102,863,35,1009,46,1330,92)
  const splitS=curve(0,53,128,65,190,98,290,160,407,151,632,64,770,91,984,106,1330,92)
  const throttle=curve(0,0,125,-8,297,11,428,23,565,0,646,0,751,11,889,43,1211,0)
  const wingover=curve(0,.11,164,.32,247,-.73,331,-.15,472,.2,589,.91,732,-.18,998,.25)
  function comet(t,leg){
    const clock=564+t*72,u=mod(clock,1330),pass=floor(clock/1330)
    const route=pass%2?splitS:airRace,climb=glide(.17,.76,leg)
    const vx=1+throttle(u,true),slope=route(u,true)/vx
    const bank=wingover(u)*(pass%2?-1:1)+climb*.44
    return {x:u-125+throttle(u),y:route(u)-218*climb,z:1551-148*between(343,504,656,782,u),
      size:1-.24*climb,bank,yaw:.08-.14*bank,pitch:.71*Math.atan(slope)-.45*sin(PI*climb),
      trim:limit(slope*.22,.15)-.09*climb}
  }
  // Each bird does work to gain height, flattens its wings to coast and
  // tucks for the dive. Pairs surf the ferry wake, the last bird peels off.
  const wakeDive=curve(0,76,105,84,176,117,219,163,268,181,317,177,418,113,565,90,739,128,898,124)
  const climbOut=curve(0,104,115,117,235,64,335,45,456,61,509,108,576,126,730,72,898,67)
  const sail=curve(0,94,198,121,321,103,453,95,592,56,741,61,898,88)
  function gull(t,i){
    const speed=27+hash(i+54)*7,clock=t*speed+[655,620,334,301,475,112,58][i]
    const u=mod(clock,898),index=(floor(clock/898)+[1,1,0,0,2,2,0][i])%3
    const path=[wakeDive,climbOut,sail][index],dy=path(u,true)
    const tucked=min(1,max(0,dy)*1.8)
    const beating=min(1,max(0,-dy)*2.8+.82*between(0,15,36,72,mod(u+11*i,161)))
    const stroke=sin(t*(7.04+.64*hash(i+11))+i*.97)
    const y=path(u)+(i%2?-9:0)+stroke*beating*.66
    return {x:u-125,y,z:1020+36*i-119*tucked,pitch:.62*Math.atan(dy),bank:.32+dy*.88,
      yaw:.22*dy-.18,fold:tucked*.72,beat:mix(-.08,stroke,beating)}
  }
  const ferryLane=curve(0,0,151,17,286,23,417,1,595,-24,750,-5,918,0)
  const steamerLane=curve(0,0,2,15,4,24,7.6,0,10,-33,13,9,17,18,24,0)
  // Sample two points on each hull to estimate its pitch over a passing wake.
  const swell=curve(-280,0,-150,.15,-127,.63,-92,-.25,-35,-.91,0,.83,15,.39,45,-1.02,92,.31,158,0,180,.56,239,-.14,280,0)
  function boat(t,ending,steamer){
    const u=steamer?mod(ending,24):mod(262+t*44,918)
    const drive=steamer?steamerLane:ferryLane
    const progress=steamer?u*71-218:u-113
    const x=progress+drive(u),phase=mod(x+t*23+(steamer?70:0),560)-280
    const half=steamer?78:37
    const bow=swell(mod(phase+half+280,560)-280),stern=swell(mod(phase-half+280,560)-280)
    const wave=(bow+stern)*.62+(steamer?.34:.75)*swell(phase)
    const pitch=(bow-stern)/(2*half),power=drive(u,true)/(steamer?71:1)
    return {x,y:(steamer?203:202)+wave,z:steamer?661:839,size:steamer?.96:.43,
      pitch,yaw:(steamer?.015:.063)-.15*power,engine:steamer?ending+drive(u)/71:t+drive(u)/44}
  }
  const scoreRun=curve(-1,0,0,0,2,24,3.29,37,5,0,6.2,-46,7.8,-52,10,-7,11.7,0)
  const scoreAltitude=curve(0,133,1,119,3,87,4.6,98,6.4,101,8.1,118,9.7,104,11.7,43)
  const airMail=curve(0,65,146,48,355,64,527,54,676,34,826,41,950,57,1114,61)
  const mailRun=curve(0,0,196,-18,455,15,635,32,759,17,967,-4,1114,0)
  function blimps(travel,egg){
    const u=mod(travel*32,1114),reg=u-162+mailRun(u),hero=-181+egg*94+scoreRun(egg)
    // Air traffic control. The scheduled blimp rises to leave the cabin and
    // captain visible while the score blimp slows over the center of the bay.
    const apart=between(.2,2.6,9.1,11.7,egg)*between(0,100,1014,1114,u)*
      smooth(242,110,abs(reg-hero+36))*smooth(-3,2,travel)
    const gap=apart*max(0,103-(scoreAltitude(egg)-airMail(u)+43*apart))
    const climb=scoreAltitude(egg,true)/(94+scoreRun(egg,true))
    const trim=mailRun(u,true)
    return {
      regular:{x:reg,y:airMail(u)-24*apart-.46*gap,bank:-.09*trim,yaw:.13-.39*trim,pitch:.48*airMail(u,true),
        prop:mailRun(u)/32},
      guest:{x:hero,y:scoreAltitude(egg)+19*apart+.54*gap,bank:.21*climb,yaw:.04+scoreRun(egg,true)*.003,
        pitch:.44*climb-.02*apart,prop:scoreRun(egg)/94}
    }
  }

  // NEON WARD
  const inbound=curve(0,0,134,-7,270,-39,398,-18,558,51,630,63,758,18,890,-15,1040,0)
  const outbound=curve(0,0,165,11,277,31,478,-20,545,0,728,51,918,3,1091,0)
  const cabApproach=curve(0,62,187,70,252,86,329,124,427,143,520,131,659,77,785,69,961,102,1208,145)
  const cabRise=curve(0,112,164,139,286,126,406,108,538,55,691,64,825,114,939,92,1208,109)
  const cabStop=curve(0,79,201,58,358,66,501,113,599,121,662,117,786,46,879,38,1208,11)
  function taxi(t){
    const clock=t*94+412,u=mod(clock,1208),trip=floor(clock/1208)%3
    const motor=trip===2?outbound:inbound,path=[cabApproach,cabRise,cabStop][trip]
    const brake=motor(u,true),lift=path(u,true)
    const hover=between(188,360,563,840,u)
    return {x:866-u+motor(u),y:path(u),z:539-112*hover,size:.49+.06*hover,
      bank:limit(-.14*brake+.09*lift,.16),yaw:limit(.22*brake-.05,.14),
      pitch:limit(.31*Math.atan2(-lift,1-brake)-.07*brake,.25),
      power:limit(-lift+brake*.47,.64),trim:limit((lift-brake)*.28,.25)}
  }
  const scooter=curve(0,0,1.2,-9,2.4,22,3.16,14,4.2,0,5.33,-36,6.15,-37,7.9,17,9.4,0)
  const weave=curve(0,0,1.4,-8,2.7,-5,3.73,7,4.69,6,5.71,-11,6.32,-12,8.5,0)
  function delivery(egg){
    const x=egg*108-130-53*smooth(1.19,0,egg)+scooter(egg)
    const shock=spring(x-48,58)+1.4*spring(x-277,71)+spring(x-548,61)
    const check=between(3.51,4.08,4.37,4.98,egg)
    return {x,z:192+weave(egg),yaw:.12-weave(egg,true)/92,
      shock,check,wind:scooter(egg,true)/108}
  }
  const pursuitLead=curve(0,0,277,36,490,18,675,-42,803,-28,1017,33,1160,16,1422,0)
  const pursuitFollow=curve(0,0,328,-13,509,7,789,22,1032,-14,1289,37,1612,0)
  const avoidance=curve(0,0,348,-1,496,-9,707,8,821,9,977,-3,1257,0)
  const civilian=curve(-320,0,-38,2,213,16,428,-24,593,-32,954,0)
  function drive(u,police=false,trip=-1){
    const patrol=trip>=0
    const path=!patrol?civilian:police?pursuitFollow:pursuitLead
    const v=trip%3===1?u-131:trip%3===2?u+98:u
    const a=trip%3===1?-.84:trip%3===2?.63:1
    const x=(patrol?u-(police?633:366):u)+path(v)*a
    const lane=patrol?v-(police?121:0):v+339
    const steering=avoidance(lane,true)*a
    const shock=1.31*spring(x-73,111)+.89*spring(x-436,124)+spring(x-621,91)
    return {x,z:266+(police?71:0)+avoidance(lane)*a,
      yaw:-steering*.91,shock,brake:limit(-path(v,true)*a,.53)}
  }
  function chase(travel,low){
    const distance=travel*(low?149/.28:315),u=mod(distance,2410),pass=floor(distance/2410)
    return [drive(u,false,pass),drive(u,true,pass)]
  }
  const blueSpot=curve(0,124,1.43,468,1.98,484,2.77,310,3.23,306,4.42,514,5.69,561,6.87,108,7.39,91,9,124)
  const pinkSpot=curve(0,534,1.23,192,1.92,180,2.56,294,3.76,82,4.62,77,5.78,492,6.62,519,8.4,443,9,534)
  function spots(t){
    const u=mod(t-13.15,9)
    return [blueSpot(u),pinkSpot(u)]
  }

  // ORBIT BREAK
  const boresight=curve(0,-.21,218,-.29,371,.19,510,.15,614,-.23,652,-.23,728,.34,909,.42)
  function satellite(t,leg){
    const u=mod(605+t*31,980),coast=glide(.035,.46,leg)
    const approach=between(328,513,694,794,u)
    const trim=boresight(u)
    return {x:u-132+9*approach,
      y:133-.00029*(u-360)**2-8*glide(624,732,u)-273*coast,z:1240+311*coast,
      size:.91-.11*coast,bank:trim,yaw:.25-.38*trim,
      pitch:.18-.00041*(u-560)-.16*coast,track:trim-.071*(t-2),
      lock:between(564,620,664,746,u)}
  }
  const raceStart=curve(0,0,59,0,190,18,360,-22,477,0,648,66,894,86,1098,0)
  const approachLane=curve(0,218,171,239,281,184,337,178,476,204,644,182,815,96,1118,54)
  const launchRoll=curve(0,.12,173,-.35,281,-.75,375,.6,488,.23,679,-.34,836,-.82,1084,.2)
  function launch(t,leg){
    const u=11+t*62,bank=glide(.1,.49,leg),vel=1+raceStart(u,true),roll=launchRoll(u)
    return {x:u-158+raceStart(u)+289*bank,y:approachLane(u)-407*bank,z:489+312*bank,
      size:1.18-.23*bank,bank:roll-.6*bank,yaw:.072+.12*roll,
      pitch:.79*Math.atan2(approachLane(u,true),vel)-.84*sin(bank*PI),
      power:vel-.82+.31*bank}
  }
  const carrierLane=curve(0,136,295,148,474,153,658,135,824,113,984,113,1184,129,1382,135,1830,110)
  const carrierThrust=curve(0,0,367,-17,556,-8,837,0,1150,39,1649,0)
  function carrier(travel,leg,ending){
    const turn=glide(.07,3.88,ending,.31)
    const u=mod(travel*51+367*glide(.6,.997,leg),1830)
    return {x:u-510+carrierThrust(u),y:carrierLane(u)-358*turn,z:966,
      bank:.06+.19*between(503,792,879,1269,u)+.38*turn,
      yaw:-.078+.39*carrierThrust(u,true),pitch:.57*carrierLane(u,true)-.72*turn}
  }
  const escortRun=curve(0,0,209,18,367,27,549,-21,671,-33,853,11,1207,0)
  const escortLow=curve(0,218,263,220,424,176,531,183,693,246,822,238,972,146,1360,87)
  const escortHigh=curve(0,166,228,198,391,249,515,222,662,151,771,157,954,106,1301,121)
  function escort(travel,i,ending,q,gx,gy){
    const u=mod(travel*99-i*83+389,1660),path=i?escortHigh:escortLow
    const bank=glide(.12+i*.33,3.24+i*.35,ending,.34)
    const launch=smooth(.62+i*.039,.91+i*.046,q),a=i?-.65:1
    const vx=1+escortRun(u,true)*a,dy=path(u,true)
    return {x:mix(gx,u-207+escortRun(u)*a,launch),y:mix(gy,path(u),launch)-391*bank,
      z:312+i*123+1522*(1-launch),size:(.62-.13*i)*launch,launch,
      bank:dy*.91+.75*bank+(i?.36:-.34),yaw:.06+.08*dy,
      pitch:.68*Math.atan2(dy,vx)-.79*bank,power:vx-.96+.42*bank}
  }
  // Debris in the two shells coasts along inclined tracks. Gravity adds
  // curvature while the lane is frozen during the draw into the horizon.
  function rock(index,t,ending,motion){
    const u=hash(index+24),size=10+u*u*52,speed=21+size*1.08
    const lane=mod(index*279-(t-ending*motion)*speed,1262)-203
    const x=lane-ending*motion*speed,l=(x-320)/520
    const y=35+218*hash(index+638)+(2*hash(index+91)-1)*36*l+(18-27*u)*(l*l-.21)
    return {x,y,u,size}
  }
  // Separate race lines, with two squads taking alternate lines on the
  // next lap. Pull up at the rim, undercut in front, feint out and roll.
  const slingshot=curve(0,213,195,217,345,170,475,87,557,77,751,134,891,94,1130,31)
  const undercut=curve(0,126,177,149,307,204,441,234,552,211,701,116,852,98,1111,152)
  const corkscrew=curve(0,151,166,94,316,82,471,118,636,200,779,188,897,108,1055,82)
  const pace=curve(0,0,189,-7,375,-12,508,-5,691,14,773,31,945,38,1261,0)
  const draft=curve(0,0,175,9,282,15,475,-9,627,0,842,28,1242,0)
  const breakaway=curve(0,0,279,-8,445,7,524,9,690,-8,869,14,1140,0)
  function squadron(ending,i,low=false){
    const clock=ending-i*.82,u=mod(clock,14)
    const route=mod(i+floor(clock/14),3),position=u*124
    const line=[slingshot,undercut,corkscrew][route],overtake=[pace,draft,breakaway][route]
    const speed=1+overtake(position,true),slope=line(position,true)
    const near=between(143,378+route*42,596+route*81,968,position)
    const roll=route===2&&!low?2*PI*glide(450,807,position,.42):0
    return {x:position-278+overtake(position),y:line(position),z:260+i*119+63*(1-near),
      size:.58+(.39-.04*route)*near,bank:roll+limit(slope*1.13,.62),yaw:.10+.14*(1-near),
      pitch:.73*Math.atan2(slope,speed),power:speed-.88,visible:u<10.8}
  }
  const arrival=curve(0,136,.91,115,2.63,75,3.57,84,4.54,96,5.6,93,7.6,95,8.1,94,11,84)
  const drift=curve(0,119,1.32,132,3.15,185,4.19,207,5.52,193,7.2,178)
  const attitude=curve(0,-.14,.86,-.08,2.28,.17,3.54,-.08,4.75,0,7.41,0,8.16,.11,9.88,-.25,11.8,-.26)
  function rescue(e){
    const halt=smooth(0,4.6,e),depart=smooth(8.1,11,e)
    const lift=smooth(5,7.2,e),lock=between(4,4.7,7.25,8,e)
    const entry=64*(1-smooth(.08,2.46,e))
    const x=804-halt*481-578*depart+entry,y=arrival(e)-108*depart
    const align=smooth(3.88,5.17,e)
    const px=(815+entry-492*smooth(.7,4.94,e)-x)*(1-align),py=mix(drift(e)-y,3,lift)
    return {x,y,px,py,lock,align,lift,depart,bank:attitude(e),roll:.13+.52*attitude(e)}
  }
  S.crossings={spring,railway,bridgeCar,comet,gull,boat,blimps,taxi,drive,chase,delivery,spots,
    satellite,launch,carrier,escort,rock,squadron,rescue}
  // One sample of the street per frame, shared between the physical models
  // and the broadcast. The TV gets even the easing, blackout and wheel dips.
  S.wardCues=w=>{
    const {t,age,low,travel,egg,pan,air}=w
    const alarm=smooth(14,18.5,age)
    const level=low?.61:.924+.036*cos(6*t)+.014*cos(12*t)
    const outage=smooth(13,14.45,age)*smooth(17.61,15.93,age)*level
    const flicker=alarm*(.5+.5*cos(t*3.6))*(low?.42:1)
    // Let each civilian clear the intersection before switching to the chase.
    const cars=[{pose:drive(218+316*t),index:0}]
    if(!low)cars.push({pose:drive(1040+(age-R.crossing[2])*264),index:0})
    if(travel>=0)chase(travel,low).forEach((pose,index)=>cars.push({pose,index}))
    const bike=egg>=0&&egg<9.4?delivery(egg):null
    const road=z=>S.axis+(304-S.axis+w.g.camera.y-.83*air)/(1+z/S.focal)
    return {t,age,low,travel,egg,pan,air,alarm,level,outage,flicker,road,
      cars,bike,metro:railway(t,true),taxi:taxi(t),spots:spots(t)}
  }
})(globalThis.Riot)
