// Moonfall residents. The rail, the lake and the air above the torii each
// have their own reference frame. Keep all joints in the parent's frame.
'use strict'
;((S)=>{
  const {MAT,tau,smooth,mix,tint,hash,mod,form,sweep,foil,section}=S
  const {sin,cos,abs,sqrt,PI,min,max,atan2,hypot}=Math
  const {METAL,LAMP,GOLD,GLASS,ICE,FUR,BRUSH,MEMBRANE,JADE,GEM}=MAT
  const ink=0x190e32,red=0xdb1831,fur=0xffeeff,snow=0xf8ffff,gold=0xffb23e,ice=0x85f6ff
  form('foxBody',[[-22,0,.1,.1],[-18,-.71,6,6],[-13,-.86,8.45,8.6],[-5,-1.2,7.1,6.8],
    [4,-1.54,8.11,7.2],[11,-3.24,10,9],[15,-6,8.3,7.7],[19,-9,.16,.13]],18)
  form('foxHead',[[-11,1,.18,.15],[-8,.5,7.1,6.82],[-3,-.9,9.44,9.3],[2,-.31,9.54,9.17],
    [7,.92,6.31,6.66],[10,2,3.65,4.54],[14.5,2.41,2,2.67],[16,2.5,.16,.31]],20)
  form('foxEar',[[0,0,5.3,3.67],[4,0,5.52,3.6],[9,.38,3.72,2.21],[14,.14,1.5,1],[17,-.59,.08,.01]],14)
  form('furLock',[[-10,1,.14,.07],[-5,.02,2.51,1.66],[0,0,3.5,2.11],[4,0,.12,.27]],10,1,2)
  sweep('foxSlash',[[-4,-4,7,.1],[.48,-2.93,9.26,.97],[4.9,-1.28,8.28,.83],[8,1,6.13,.11]],8,3)
  const tails=[
    [[-14,0,3,3],[-23,-2,7,4.6],[-33,1,10,6],[-44,-1,13,6.37],[-52,-7,14,4.7],[-60,-8,16,2.81],[-64,-13,16,.13]],
    [[-14,-1,0,3],[-22,-7,2,4.6],[-31,-12,1,6.38],[-39,-18,1,6.6],[-44,-28,0,4.7],[-51,-33,-2,3],[-53,-40,-2,.12]],
    [[-14,0,-4,3],[-17,-9,-6,4.78],[-19,-20,-9,6],[-23.9,-28,-12,6.4],[-26,-36,-14,5],[-24.6,-45,-16,2.87],[-26,-52,-17,.09]]
  ]
  function brushes(s,t,h,coil){
    for(let i=0;i<3;i++){
      const a=i*.84+t*3.17
      const path=tails[i].map(([x,y,z,r],k)=>{
        const u=k/6,b=a-2.4*u
        return [x+u*(3.67*sin(b)-12*h*i+7*coil),y+u*(4.1*cos(b)+7*h*i-6*coil),z+4.26*u*sin(b*.7),r]
      })
      s.tube('spiritTail'+i,path,fur,BRUSH,12,4,i)
      s.glow(...path[4].slice(0,3),13,i===1?0xb563ff:0x5eefff,.41)
    }
  }
  function mask(s,t){
    s.put('foxHead',0,0,0,1,1,1,fur,FUR)
    for(const d of [-1,1])s.group(0,0,0,()=>{
      const flick=(.19+.12*sin(6*t+d)*smooth(.17,.04,abs(sin(t*1.47))))
      s.group(-3,-5,5,()=>{
        s.put('foxEar',0,0,0,1,1,1,fur,FUR,0,0,-PI/2-flick)
        s.put('foxEar',.77,-1.29,1.85,.72,.69,.62,0xd03954,0,0,0,-PI/2-flick)
      },-.21)
      s.put('furLock',-2,3,7,1,1,1,snow,FUR,0,.23,.33)
      s.put('furLock',-2,4,6,.77,.86,1,fur,FUR,0,.2,-.27)
      s.put('foxSlash',0,0,0,1,1,1,red)
      const blink=.12+.88*smooth(.03,.19,abs(sin(1.1*t)))
      s.group(4.34,.02,8.17,()=>{
        s.put('oval',0,0,0,2.47,1.81,1.31,ink)
        s.put('oval',.46,0,1.12,1.4,1.33,.53,0xce5e1a,GEM)
        s.put('oval',.68,0,1.41,.91,1.12,.39,ink)
        s.dot(.88,-.57,1.74,.46,snow,LAMP)
      },0,.2,.29,1,blink,1)
      s.put('oval',3.04,3.13,8.4,2.19,.69,.41,red,0,.0,.1,-.19)
      s.dot(1.03,5.1,7.57,.81,red)
      s.put('oval',9.4,4,3.17,3.91,.34,.65,ink,0,0,.48,-.16)
    },0,0,0,1,1,d)
    s.put('oval',15.6,1.54,0,1.62,1.61,2.39,ink)
    s.put('oval',6.94,-4.59,0,3.23,.86,1.63,red,0,0,0,.89)
    s.ring(-2,7.6,0,8.02,1.49,red,0,1.23)
    s.dot(4,10.6,0,2.86,gold,GOLD)
    s.dot(5.62,11.71,-.44,.74,ink)
  }
  function shrineFox(s,w){
    const {x,y,stretch:h,curl,u,yaw,phase}=S.foxPath(w.t)
    if(phase==='away')return
    const t=w.t
    s.plane(()=>{
      s.light(x,-54,124,32*(1-.44*h),3,0x100f25,.95-h*.56,0,12)
      s.group(x,y,139,()=>{
        const lift=-17-.77*sin(t*3.21)+4*curl,tilt=h*(u-.5)*1.59
        const reach=h*smooth(.32,.73,u),look=smooth(.72,.94,curl)
        s.group(0,lift,0,()=>{
          brushes(s,t,h,curl)
          s.put('foxBody',0,0,0,1+.21*h,1-.083*h,1,fur,FUR)
          for(const d of [-1,1])for(let j=0;j<3;j++)
            s.put('furLock',10,-4+j*3.4,7.1*d,.82,.82,.81,snow,FUR,.13,.12*d,-.43+j*.21)
          // Sight the next cap ahead of the body and lower the nose on landing.
          s.group(16+3*h+look,-12+.66*sin(t*2.7)+reach*2,0,()=>mask(s,t),0,
            cos(yaw)*(.51+.16*cos(t*.91)-.31*look),-.11+.13*sin(t*1.32)-tilt*.47+.21*reach)
        },0,0,tilt)
        for(const d of [-1,1])for(const side of [-1,1]){
          const a=d*(12+4*h),z=side*5.62
          const hip=[a*cos(tilt),lift+1+a*sin(tilt),z]
          const far=side*cos(yaw)>0
          const shade=far?0xabb2ee:0xf4e2f7
          // Turn in four diagonal pairs. One pair stays planted in deck
          // space while the other traces a short arc to its next contact.
          const stride=min(4,max(0,(1-yaw/PI)*4)),step=Math.floor(stride)
          const swing=smooth(0,1,2*(stride-step)-(d===side?0:1))
          const roll=PI*(stride-step-swing)/4
          const px=d*(13+16*h)+side*2.85+(d>0?reach*4:(h-reach)*7)
          const toe=[px*cos(roll)+z*sin(roll),-1.86-(6+2*side)*h-3.27*sin(PI*swing)+(d>0?4*reach:0),z*cos(roll)-px*sin(roll)]
          const knee=[hip[0]+(d<0?4.45:-1)+d*h*5,hip[1]*.59-.81+1.33*curl,mix(z,toe[2],.43)]
          const ankle=[toe[0]-2.28+d*1.11,toe[1]-2.75-1.78*h,toe[2]]
          s.rod(hip,knee,d<0?5.18:3.21,shade,FUR,'bell')
          s.ball(...hip,d<0?5.68:4.1,6,3.59,shade,FUR)
          s.ball(...knee,2.71,3.19,2.59,shade,FUR)
          s.rod(knee,ankle,2.79,shade,FUR,'bell')
          s.rod(ankle,toe,2.25,shade,FUR)
          s.put('oval',...ankle,2.48,1.03,2.49,red)
          s.put('oval',...toe,4.31,2.04,2.27,shade,FUR,0,roll)
        }
        s.glow(1,-19,12,70,0x549dff,.26)
        s.illuminate(-11,-25,-17,112,0x75efff,.52+.12*cos(t*2),.38)
      },0,yaw,0,1.09)
    })
  }
  const jade=0x10997f,lagoon=0x18c6bc,ruby=0xcf263d,amber=0xff7f2d
  form('dragonSkull',[[-22,-1,.22,.24],[-15,-3,10,9],[-6,-2,15.2,14.45],[3,-2,14,14],
    [10,-1,10.3,11],[17,1,6.42,8.74],[22,.4,6.2,7.9],[28,-1,7.14,8.99],
    [33,-.62,4,6.31],[34,0,.2,.21]],20)
  form('dragonJaw',[[-12,0,.2,.1],[-8,-.43,4.69,9],[0,.02,4.71,11],
    [13,2.7,3.71,8],[22,3,3.37,6.21],[26,0,.91,2.14],[27,0,.11,.1]],16)
  sweep('antler',[[-3,-8,6.6,3.7],[-7,-16,7.5,3.1],[-14,-22.6,8.6,2.54],
    [-18,-29,10.5,1.64],[-26,-33,13,1.12],[-30,-40,15,.13]])
  sweep('tine',[[-10,-20,8,2.26],[-16,-20,10.5,1.41],[-24,-19,13.7,1.21],[-29,-24,16,.08]])
  sweep('mane',[[0,0,0,3.46],[-9,-2,1,5],[-16,-4,2,3.17],[-20,-8,3,2.14],[-27,-10,3,.07]])
  sweep('facialRidge',[[15,-5,10.4,.42],[10,-9,13.86,2.52],[1,-11.6,13.69,3.04],
    [-7,-11.2,13.2,2.61],[-17,-17,16,.17]])
  sweep('lipRidge',[[5,3,12,.61],[11,6,10,2.1],[19,6,7.1,1.46],[27,4,7.6,1.6],[33,3,3,.81]])
  sweep('dragonSpur',[[-2,0,2,2.1],[1,0,-1.32,3.63],[3,0,-5,3],[7,0,-9,1.69],[12,0,-10,.08]],9,3)
  sweep('goldTalons',[[0,0,0,1.84],[4,1,0,1.59],[6,4,0,.84],[7,7,0,.12]],8,3)
  function talons(s,t,d,j){
    const a=.23*sin(t*3.72+j+.83*d)
    const elbow=[-7+j*3,9,6],paw=[5+6*sin(a*2)+j*4,16+5*cos(t*3.73+j+d),10]
    s.rod([0,0,-3],elbow,4.37,jade,JADE,'bell')
    s.put('oval',...elbow,3.81,4.63,3.82,jade,JADE)
    s.rod(elbow,paw,3.78,lagoon,JADE,'bell')
    s.put('mane',...elbow,.46,.47,.63,amber,MAT.NACRE,0,0,-.24)
    s.group(...paw,()=>{
      s.put('oval',0,0,0,5,3.13,4.5,lagoon,JADE)
      for(let k=-1;k<=1;k++)s.put('goldTalons',1,1,k*2.7,1,1,1,gold,GOLD,-.29*k,-.23*k,.17*k)
    },0,.27,a)
  }
  function dragonHead(s,t,dive){
    s.put('dragonSkull',0,0,0,1,1,1,lagoon,JADE)
    const bite=.105+.05*sin(t*4)+.23*dive
    s.group(4,10,0,()=>{
      s.put('dragonJaw',0,0,0,1,1,1,0xffb544,METAL)
      s.put('dragonJaw',0,-1.24,0,.97,.77,1.034,ruby)
      s.put('mane',7,2,0,.86,.91,1,amber,MAT.NACRE)
    },0,0,bite)
    for(let d of [-1,1])s.group(0,0,0,()=>{
      s.put('antler',0,0,0,1,1,1,0xffc556,MAT.ALLOY,0,0,d*.12)
      s.put('tine',0,0,0,1,1,1,gold,MAT.ALLOY,0,0,d*.12)
      for(let i=0;i<4;i++){
        const c=i%2?0xff9321:0xed4520
        s.put('mane',-6,-9+5*i,11,1.23+.13*sin(t*3+i),1,1,c,MAT.NACRE,0,.26,.53-.39*i+.096*sin(t*3+i))
      }
      s.put('lipRidge',0,0,0,1,1,1,0xffdf95)
      s.put('fang',24.6,11.43,6.3,6.53,-1.71,1.71,snow,MAT.ENAMEL,0,0,-PI/2)
      s.put('oval',7,-4,12,6.82,6.37,3.37,ink)
      s.put('oval',7.6,-4,14,5.1,5.16,2.1,0xffc94d,GEM)
      s.put('oval',9,-4,15.5,2.24,3.89,1.9,ink)
      s.dot(10,-5.57,16.93,1.14,snow,LAMP)
      s.put('facialRidge',0,0,0,1,1,1,ruby)
      s.put('oval',29,-3,7,2.58,1.41,.89,ink,0,0,.41,-.54)
      const curl=u=>sin(t*2.9-5*u+d*2.1)
      const barb=Array.from({length:11},(_,j)=>{
        const u=j/10
        return [29+19*sin(1.29*PI*u)-43*u*u,2.5+u*(24+6.4*curl(u)+d*1.7),6.3+19*u,.22+1.13*(1-u)]
      })
      s.tube('barbel'+(d<0?'Left':'Right'),barb,gold,MAT.ALLOY,8,3)
    },0,0,0,1,1,d)
    s.put('jewel',5,-15,0,4.3,4,3.7,ice,GEM)
    s.glow(-15,0,-20,59,0x45dedd,.37)
    s.put('orb',61,2,0,8.4,8.4,8.4,0xffda55,GEM)
    s.ring(61,2,0,11,.84,gold,GOLD,.73,1.23*cos(t*3),t)
    s.flare(61,2,-11,29,0xff933c,.92)
    s.illuminate(57,0,-34,187,0xff773c,1.17,.67)
  }
  // Travel by distance along the river. The head slows over the torii,
  // dives to the lake and accelerates up through the pagodas. A fixed
  // spacing along the curve keeps the spine from stretching in each turn.
  const channel=S.spline([[-890,97,0],[-253,123,11],[-94,177,23],[-17,163,8],
    [85,87,-14],[157,67,-31],[222,72,-24],[282,98,-15],[344,113,-3],
    [425,102,-14],[491,123,-23],[571,169,2],[653,81,21],[719,49,13],
    [823,54,-15],[984,12,-8],[1420,-54,0]],32)
  channel[0][3]=0
  for(let i=1;i<channel.length;i++){
    const p=channel[i],q=channel[i-1]
    p[3]=q[3]+hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
  }
  function dragonPath(e,trail=0){
    const distance=channel[8*32][3]+(e-4.1)*116-205*smooth(1.72,0,e)
      +58*(smooth(4.1,5.73,e)-smooth(2.04,3.56,e)+1)+117*smooth(5.95,8.11,e)-trail
    let i=0,j=channel.length-1
    while(j>i+1){
      const k=(i+j)>>1
      if(channel[k][3]<distance)i=k
      else j=k
    }
    const a=channel[i],b=channel[j],u=(distance-a[3])/(b[3]-a[3])
    return [mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]
  }
  function riverDragon(s,w){
    const {egg:e,t}=w
    if(e<0||e>11.6)return
    const [x,y,z]=dragonPath(e)
    s.at(x,y,355,()=>{
      const pts=Array.from({length:32},(_,i)=>{
        const [px,py,z]=dragonPath(e,i*10.93),u=i/31
        return [px-x,py-y,z,.44+(12.2+.72*sin(t*2+i*.8))*(1-u**2.2)]
      })
      const curve=s.tube('riverWyrm',pts,jade,JADE,18,3,1)
      for(let j=1;j<26;j++){
        const u=.034*j
        curve.attach(s,u,PI/2,r=>{
          const k=r/11
          s.put('dragonSpur',0,0,0,k,k,k,j%4?ruby:amber,MAT.NACRE)
        },.91)
        for(const a of [0,PI])curve.attach(s,u+.013,a,r=>{
          s.put('oval',0,0,0,r*.214,r*.192,r*.13,ice,LAMP,0,0,0,.99+.29*sin(t*3-j*.61))
        })
      }
      for(let k=0;k<2;k++){
        const u=k===0?.14:.49
        for(let d of [-1,1]){
          const {pos}=curve.seat(u,d<0?-.5:PI+.5,.81)
          s.group(...pos,()=>talons(s,t,d,k),0,0,0,1,1,d)
        }
      }
      for(let k=-1;k<=1;k++)s.group(...pts.at(-3).slice(0,3),()=>{
        s.put('mane',0,0,0,1.39,.87,1,k?ruby:amber,MAT.NACRE,0,.24*k,.38*k+.27*sin(t*4))
      },0,0,atan2(pts[28][1]-pts[29][1],pts[28][0]-pts[29][0]))
      const [lead,level,bank]=dragonPath(e,-24)
      const slope=atan2(-pts[1][1],-pts[1][0]),pitch=atan2(level-y,lead-x)
      const swing=atan2(z-bank,lead-x)
      const dive=smooth(4.92,5.51,e)*smooth(6.56,6.07,e)
      s.group(5,0,z-4,()=>dragonHead(s,t,dive),swing*.26,.23+.45*swing,.28*slope+.55*pitch,1.19)
    })
  }
  const {web}=S
  const carp=[[-78,1,.1,.1],[-75,.8,6,4],[-67,-1,8,5],[-51,-3,14,8],[-28,-6,21,14],
    [-2,-4,27,18],[24,-2,25,16],[48,.4,20,14],[59,2.1,16,12.8],[67,4,12,10],[74,5,6,5],[76,6,.1,.1]]
  form('carp',carp,32,1,4)
  web('koiVeil',[[3,-6,0],[0,-4,0],[-3,-2,0],[-4,0,0],[-3,2,0],[0,4,0],[3,6,0]],
    [[-47,-31,4],[-38,-16,5],[-29,-7,2],[-22,0,1],[-31,7,3],[-36,17,2],[-46,26,2]],12,4)
  web('koiRuff',[[-59,-7,0],[-40,-14,0],[-16,-26,0],[4,-27,0],[19,-21,0]],
    [[-65,-21,2],[-39,-26,2],[-22,-37,1],[-3,-45,1],[21,-24,0]],10,2)
  web('silkFin',[[0,-6,0],[2,-2,0],[3,2,0],[4,5,0]],
    [[-33,4,13],[-35,14,15],[-19,22,11],[-7,17,9]],8,2.7)
  sweep('opercle',[[44,-16,7,.19],[39,-9,13.62,1.36],[36,2,15.38,1.79],[39,11,13.42,1.43],[43,16,9,.09]])
  sweep('carpWhisker',[[71,8,5,1.6],[76,9,9,1.28],[73,16,16,1.16],[62,21,19,.86],[48,24,23,.51],[43,21,25,.17]])
  sweep('carpLip',[[63,8.4,10,.11],[69,7.97,8,.76],[73,6.97,5,1.11],[75.72,6,1,1.16]])
  function koi(s,t,livery){
    const c=[0xec4611,0xde0b30,0x144bc5][livery],fin=tint(c,0xffb634,livery===2?.03:.45)
    const phase=t*5.6,wave=x=>S.spine(x,phase,true)
    s.bone(2,phase,()=>{
      s.put('carp',0,0,0,1,1,1,c,MAT.KOI,0,0,0,livery)
      s.put('koiRuff',0,0,0,1,1,1,fin,MEMBRANE,0,0,0,10)
    })
    const yaw=-Math.atan((wave(-72)-wave(-76))*.25)-.33*cos(phase-2.28)
    s.put('koiVeil',-74,1,wave(-74),1,1,1,fin,MEMBRANE,0,yaw,.1*sin(phase),12)
    for(const d of [-1,1])s.group(0,0,0,()=>{
      const b=sin(phase+d*.21)
      s.put('opercle',0,0,0,1,1,1.025+b*.022,0xffcf71,MAT.ALLOY)
      s.put('oval',55,-2.4,12.26,5.94,5.66,2.53,0x75262c)
      s.put('oval',55,-2.4,14,4.47,4.5,2.1,0xffab24,GEM)
      s.put('oval',55.61,-2.42,15.79,3.14,3.76,1.74,ink)
      s.dot(56.92,-3.59,17.31,1.04,snow,LAMP)
      s.put('carpLip',0,0,0,1,1,1,0x470e23)
      s.put('carpWhisker',0,0,0,1,1,1,gold,GOLD,.086*b)
      s.put('silkFin',30,7,12,1,1,1,fin,MEMBRANE,.18+.41*b,.11,-.32+.19*b,8)
      s.put('silkFin',-25,9,8+d*wave(-25),.72,.67,.78,fin,MEMBRANE,.3+.26*b,.07,-.27,8)
    },0,0,0,1,1,d)
    s.light(0,0,-22,134,64,fin,.27)
    s.glow(14,1,15,97,0xffc345,.38)
    s.illuminate(11,7,-18,151,0xff983b,.82,.36)
  }
  Object.assign(S,{shrineFox,dragonPath,riverDragon,koi})
})(globalThis.Riot.Sets)
