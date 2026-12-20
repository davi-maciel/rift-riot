// Large residents of the trench. Every tooth is seated on a dental arch
// and each sucker has a frame on the same continuous skin as its arm.
'use strict'
;((S)=>{
  const {MAT,tau,smooth,mix,tint,mod,hash,Model,form,sweep,spline,lathe}=S
  const {sin,cos,sqrt,PI,abs,hypot,min,max}=Math
  const {METAL,LAMP,GLASS,GEM,ICE,NACRE,ARM,MANTLE,IRIS,MEMBRANE,ENAMEL}=MAT
  const ink=0x0d0721,night=0x191333,plum=0x703676,rose=0xbf396c,wine=0x8e244e
  const glow=0x52fff5,pearl=0xfff5cf,violet=0x7a48ad,fuchsia=0xf842a2
  // The equator of the snout is a U in plan view. Separate profiles above
  // and below that line leave the oral opening empty all the way to the lips.
  const cranial=[
    [-91,-1,2,1,5],[-79,-4,2,6,9],[-67,-7,1,10,12],[-54,-15,0,16,16],
    [-39,-26,-3,21,23],[-24,-37,-5,26,30],[-7,-45,-6,32,37],
    [11,-49,-4,37,42],[24,-50,-1,38,42],[33,-49,1,36.8,37],
    [41,-47,3,34,27],[48,-44,4,32,10],[55,-40,4.8,30,5.4],
    [62,-36,4.1,27.3,4.5],[69,-29,2.5,23.7,3],[75,-23,-.1,19.3,.4],
    [80,-17,-2,13,-1.6],[83,-12,-2.6,7,-2],[84,-6,-3,.1,-2.7]
  ]
  const dentary=[
    [-26,-3,1,6,9],[-13,-5,0,22,15],[-3,-3,-1,29,19],
    [6,-1,-.5,31,19],[14,1,1.5,30,18],[22,2,2.5,28,16],
    [29,2,2.5,25,15],[36,1,1.5,21,14],[42,-1,-.5,16,12],
    [46,-3,-2.5,10,10],[48,-4,-3.5,5,7],[49,-4,-3,.1,1]
  ]
  function jaw(name,rings){
    const path=spline(rings,4,true)
    const g=new Model(name)
    g.outline=path.map(r=>[r[0],r[1]]).concat(path.slice().reverse().map(r=>[r[0],r[4]]))
    g.grid(40,path.length-1,(u,v,i,j)=>{
      const [x,top,lip,r,bottom]=path[j],a=u*tau,c=cos(a)
      return [[x,lip+c*(c<0?lip-top:bottom-lip),sin(a)*r],null,v,u]
    })
    return path
  }
  const face=jaw('anglerCrown',cranial)
  jaw('anglerChin',dentary)
  // Both gums are continuous, rounded in front. The same parameterization
  // supplies the fang socket centers, even when the lower arch rotates.
  function arch(name,rings,start,r){
    const half=rings.slice(start).map(([x,,y,z])=>[x,y,z,r])
    const path=half.concat(half.slice(0,-1).reverse().map(([x,y,z])=>[x,y,-z,r]))
    return sweep(name,path,16,5).curve
  }
  const top=arch('palatine',cranial,9,3.13),bottom=arch('mandible',dentary,2,3.31)
  // A curved, receding pharynx is visible between the two rows.
  const throat=new Model('gullet')
  throat.grid(28,12,(u,v)=>{
    const a=(u-.5)*PI
    return [[40+42*cos(a)*(1-.034*sin(v*PI)),v-.5,18*sin(a)+6*sin(v*PI)]]
  })
  throat.outline=[[41,-.5],[78,-.5],[69,0],[78,.5],[41,.5]]
  const sockets=(curve,offset,heights)=>heights.map((h,i)=>{
    const u=.5-(i+offset)*.059,{pos}=curve.seat(u,0,0)
    return {pos,h,width:1.59+.093*h}
  })
  const upper=sockets(top,.5,[11,14,11.7,14,11,9,7])
  const lower=sockets(bottom,0,[7.4,9.7,11,12,9,9,7])
  function teeth(s,low){
    const dir=low?-1:1
    s.put(low?'mandible':'palatine',0,0,0,1,1,1,low?0xce4278:0xa83061,NACRE)
    for(const {pos:[x,y,z],width:r,h} of low?lower:upper){
      for(const side of [-1,1]){
        if(side===1&&z<.5)continue
        // Roots penetrate the gum. Hooks taper and turn into the mouth.
        s.put('fang',x-1.23,y+dir*h,side*max(0,z-.7),h,-dir*r,r,pearl,ENAMEL,
          side*.22,0,-dir*PI*.5)
      }
    }
  }
  const {web}=S
  web('anglerSail',[[-67,-4,0],[-49,-15,0],[-31,-29,0],[-13,-38,0],[0,-41,0],[12,-42,0]],
    [[-72,-7,0],[-60,-18,2],[-48,-39,4],[-39,-56,3],[-18,-65,2],[12,-45,0]],10,4)
  web('anglerFan',[[0,-5,0],[-4,-2,0],[-5,-1,0],[-6,0,0],[-5,1,0],[-4,2,0],[0,5,0]],
    [[-42,-41,1],[-38,-27,3],[-29,-13,1],[-24,-1,0],[-30,13,1],[-35,26,2],[-44,34,0]],12,4)
  web('anglerPaddle',[[0,0,0],[4,1,0],[7,3,0],[11,5,0],[14,7,0]],
    [[-39,14,11],[-34,25,13],[-22,33,14],[-7,34,10],[12,17,7]],7,4)
  sweep('jawFold',[[42,16,30,1],[36,11,34,3.1],[30,3,36.3,4.2],[26,-9,37,3.2],[21,-17,35.5,.12]],12)
  sweep('anglerBrow',[[21,-37,29,.1],[31,-34,34,3.7],[44,-32,36,5.1],[54,-28,34,4.3],[65,-22,28,3.2],[69,-17,25,.11]],16)
  sweep('gillFold',[[3,-17,-2,.42],[-1,-11,1,2],[-4,0,1.7,2.5],[-1,11,.9,1.7],[5,17,-2,.01]],12)
  sweep('vent',[[2,-13,-1,.08],[-1,-8,0,1.2],[-2,1,0,1.58],[2,12,-2,.12]],10)
  // Convex irises with radial UVs. All corneal accents move with the gaze.
  const lens=new Model('iris')
  lens.grid(40,10,(u,v)=>{
    const x=v*cos(u*tau),y=v*sin(u*tau)
    return [[x,y,v*v-1],S.norm([2*x,2*y,-1])]
  },false,false,'start')
  function eye(s,r,h,col,slit,gaze){
    s.put('sphere',0,0,0,r+1.6,h+1.6,4,ink)
    s.group(0,0,-2,()=>{
      s.put('iris',0,0,0,r,h,r*.47,col,IRIS)
      s.put('sphere',gaze,.3,-r*.42,r*slit,h*.82,2.5,0x09091f)
      s.put('oval',gaze+r*.19,-h*.32,-r*.42-2,r*.19,h*.18,.8,0xfffddf,LAMP)
      s.put('bead',gaze-r*.26,h*.25,-r*.42-1.7,r*.08,h*.08,.6,glow,LAMP)
    })
  }
  // The spots follow a measured contour of the flank, including skin flex.
  const marks=face.filter((v,i)=>i>=6&&i<27&&i%2===0).map(([x,top,y,r,bot],i)=>{
    const a=y+(.025+.21*sin(i*.54))*(bot-y)
    return [x,a,r*sqrt(1-((a-y)/(a<y?y-top:bot-y))**2),1.36+1.16*i/13]
  })
  function angler(s,t){
    const phase=t*3.61,wave=x=>S.spine(x,phase,true)
    const bite=.113+.085*sin(t*2.43)+.13*smooth(.36,.99,sin(t*1.1-.3))
    s.bone(2,phase,()=>{
      s.put('anglerCrown',0,0,0,1,1,1,plum,NACRE)
      s.put('anglerSail',0,0,0,1,1,1,0xe1499e,MEMBRANE,0,0,0,10)
    })
    s.group(-83,2,wave(-83),()=>{
      s.put('anglerFan',0,0,0,1,1,1,0xdf398e,MEMBRANE,0,0,0,12)
    },.13*sin(phase-1.2),.45*cos(phase-2.1))
    s.put('gullet',0,11+18*bite,1,1,27+37*bite,1,0x320821)
    teeth(s,false)
    s.group(36,22,0,()=>{
      s.put('anglerChin',0,0,0,1,1,1,0xb43a71,NACRE)
      s.put('sphere',18,.72,0,23,4,22,0xcb315e)
      teeth(s,true)
    },0,0,bite)
    for(const d of [-1,1]){
      s.group(0,0,0,()=>{
        for(const [x,y,z,r] of marks){
          const a=z+wave(x)*d
          s.put('oval',x,y,a,r*1.38,r*1.35,.92,night)
          s.put('oval',x,y,a+.42,r,r,.89,glow,LAMP,0,0,0,1.04+.25*sin(t*3+x*.1))
          s.put('bead',x,y-4.8,a-.37,.71,.63,.73,0x85b5ff,GEM)
        }
        for(let i=0;i<3;i++){
          s.put('vent',8+i*6,-7,37+.52*i,1,1,1,ink)
          s.put('gillFold',7+i*6,-7,36+i*.57,.89,1,1,0x70408e,NACRE)
        }
        s.put('jawFold',0,0,0,1,1,1,0x984582,NACRE)
        s.put('anglerBrow',0,0,0,1,1,1,0x884493,NACRE)
        s.put('sphere',48,-16,29,17,15.7,7,0x342155)
        s.group(48,-16,34,()=>{
          eye(s,11.8,11.8,0xff9834,.48,1.76+1.35*sin(t*2))
        },0,.24,-.19,1,1,-1)
        s.put('sphere',69,-13,21,3.5,2.1,2,0x1b1038,0,0,0,-.6)
        s.group(3,11,31,()=>{
          s.put('anglerPaddle',0,0,0,1,1,1,0xf33f93,MEMBRANE,0,0,0,7)
          s.put('sphere',6,3,0,10,6.4,5,0x96347b,NACRE,0,0,.47)
        },.34+.32*sin(phase+.7),.23,-.24+.22*sin(phase-.5))
      },0,0,0,1,1,d)
    }
    lure(s,t)
  }
  function lure(s,t){
    const x=93+6*sin(t*1.9),y=-38+10*cos(2*t),z=-10+4*sin(t*2.1)
    s.tube('lureStem',[[20,-41,0,5.4],[29,-60,1,3.1],[46,-75,2,2],[65,-78,0,1.67],
      [84,-70,-4,1.55],[x-1,(y-69)*.5,z,1.6],[x,y-3,z,2.34]],0xcd799d,NACRE,12,5)
    const n=1+.2*sin(t*4.2)
    s.group(x,y,z,()=>{
      s.put('sphere',0,-3,0,4.8,5.6,4.8,plum,NACRE)
      s.put('sphere',0,5,0,7,9,7,0xffee68,LAMP,0,0,0,n)
      for(let i=0;i<7;i++){
        const a=i*tau/7
        s.put('oval',5.7*cos(a),1,5.7*sin(a),2,5.3,1.8,0xff894b,GEM,.58*sin(a),0,-.58*cos(a))
      }
      s.ring(0,-4,0,3.83,.92,0xfcbd7d,LAMP,PI/2)
      s.flare(0,6,-12,32,0xffcf1b,.59*n)
      s.illuminate(0,5,-18,135,0xffbd38,1.37*n,.97)
      s.glow(0,5,-12,81,0xffc937,.23)
    },0,0,.17*sin(t*2))
  }

  // The crown, funnel and all eight arms share this mantle space. The
  // first part of each arm stays inside the skirt even during the ascent.
  form('krakenMantle',[[-98,0,.15,.1],[-94,0,23,18],[-81,0,45,34],[-66,0,58,43],
    [-42,0,68,52],[-11,0,76,56],[11,0,74,54],[33,0,60,41],[47,0,39,27],
    [54,0,11,9],[55,0,.01,.01]],48,.89,4)
  const skirt=new Model('skirt')
  skirt.grid(80,10,(u,v)=>{
    const a=u*tau,w=cos(8*a),r=1+.11*v+.12*w*v*v
    return [[r*57*cos(a),8+v*(37+8*w),r*36*sin(a)]]
  })
  skirt.outline=[[-56,8],[56,8],[69,48],[0,40],[-69,48]]
  sweep('krakenBrow',[[4,-11,-54,1.1],[17,-18,-59,6.4],[35,-25,-58,7.9],
    [58,-24,-50,6.5],[72,-34,-35,3.9],[79,-48,-27,.28]],18,5)
  sweep('krakenCheek',[[9,23,-49,1.4],[24,26,-54,5.2],[45,26,-48,6.5],
    [63,16,-41,7.7],[77,2,-27,4.7],[78,-9,-21,.21]],16,4)
  sweep('krakenHorn',[[15,-43,-39,9],[31,-54,-39,9.8],[47,-66,-28,8.7],
    [58,-80,-15,6.4],[61,-93,-9,3.3],[59,-106,-6,.05]],16,5)
  sweep('krakenFillet',[[1,-55,-50,1],[22,-50,-46,2.2],[42,-38,-43,3.2],
    [56,-36,-34,3.1],[69,-42,-26,1.7],[76,-55,-19,.09]],12)
  sweep('krakenRidge',[[0,-94,-18,.1],[0,-84,-33,3.6],[0,-72,-43,5.2],
    [0,-57,-52,3.8],[0,-45,-54,.2]],14)
  sweep('krakenLid',[[0,-18,-5,.16],[8,-17,-7,1.6],[18,-11,-6,2.7],
    [23,-2,-3,2.4],[21,7,-4,1.3],[14,12,-5,.08]],12)
  // Two opposed shells swing around the same socket. Their leading edges
  // coincide at closure. The eye itself stays round during the blink.
  new Model('blinkShell').grid(36,16,(u,v)=>{
    const a=(u-.5)*PI*.996,phi=v*1.63,c=cos(a)
    const p=[sin(a),c*sin(phi),-c*cos(phi)]
    return [p,p]
  },true)
  lathe('sucker',[[.36,.54],[.06,.78],[-.32,.98],[-.5,.96],[-.61,.82],
    [-.58,.6],[-.43,.46],[-.24,.37],[-.16,.02]],12)
  const poses=[
    [[36,4,14,25],[73,15,81,24],[114,16,85,21],[143,-3,81,19],
     [161,-39,74,17],[184,-66,70,16],[216,-78,68,14],[244,-64,63,13],
     [253,-34,61,11.5],[241,-10,57,10],[216,-6,51,8.5],[201,-20,47,7],
     [204,-36,43,5.6],[219,-43,41,4.3],[228,-34,39,2.7],[223,-26,37,.29]],
    [[40,16,-2,23],[76,42,25,22],[117,57,23,20],[161,54,18,18],
     [199,38,13,16],[237,32,13,15],[266,43,10,13],[282,68,5,11],
     [276,91,0,9.5],[256,100,-3,7.5],[238,91,-6,6.3],
     [237,75,-11,4.7],[247,69,-15,3.2],[254,78,-16,.29]],
    [[27,25,-13,22],[65,54,-22,21],[96,80,-30,18],[130,112,-35,17],
     [163,111,-39,15],[188,96,-45,12.4],[208,108,-53,10],
     [204,134,-58,8.4],[186,148,-62,6.3],[163,146,-67,4.4],[157,132,-72,2.8],[168,125,-75,.29]],
    [[12,17,-24,22],[24,41,-37,21],[40,67,-73,18],[34,94,-85,14.7],
     [51,119,-86,12.4],[79,122,-87,10.3],[93,106,-96,8],[86,91,-100,6.4],
     [72,88,-109,4.6],[63,99,-112,3],[72,107,-116,.29]]
  ]
  const sides=[18,16,16,16],cups=[21,17,14,12]
  // Each arm leaves the common web in its own depth range. Transport
  // the end curl in a rotating frame so an incoming wave bends its stem
  // without folding the point back through the previous turn.
  const curls=[[220,-29],[255,69],[178,125],[69,104]]
  function arm(s,t,e,d,j,alert){
    const phase=(.91+j*.087)*t+1.75*j+d*1.36
    const reach=(1-smooth(1.8,5.75,e))*smooth(.18+(d+1)*.33,2.4,e)
    const [cx,cy]=curls[j]
    const points=poses[j].map(([x,y,z,r],i,a)=>{
      const u=i/(a.length-1),k=smooth(0,.54,u)
      const p=phase-3.1*min(u,.51)-.29*u
      const lift=j===0?178*reach*smooth(.02,.34,u):j===1?68*reach*smooth(.01,.39,u):0
      const dx=sin(p)*(j===3?7:16)*k+(j===0?8*d*k:0)
      const dy=(cos(p*1.26-1.)*(j===3?7:13)+d*4)*k
      const turn=smooth(.31,.65,u)*.36*sin(phase-1.83)+smooth(.58,1,u)*.23*sin(phase-3.14)
      const size=1+.065*smooth(.32,.68,u)*cos(phase-2.37)
      const co=size*cos(turn),si=size*sin(turn)
      const px=cx+(x-cx)*co-(y-cy)*si,py=cy+(x-cx)*si+(y-cy)*co
      return [px+dx,py+dy-lift-alert*k*(j<2?15:6),z+k*(7*sin(p+.5)+2*cos(p*1.82)),r*(1+.034*cos(phase-9*u))]
    })
    // Fair the inside of the two tighter elbows. Preserve end points,
    // thickness and the final turn of each spiral.
    if(j>=2){
      const first=j===2?3:1
      const section=points.slice(first-1,first+5)
      for(let i=1;i<section.length-1;i++){
        const row=section[i],k=.22
        points[first+i-1]=row.map((x,a)=>a===3?x:x+k*(section[i-1][a]+section[i+1][a]-2*x))
      }
    }
    const twist=u=>.54*sin(.74*phase-u*5)+[.33,-.67,.82,-.83][j]
    const curve=s.tube('krakenArm'+(d===1?'R':'L')+j,points,0x773981,MAT.ARM,sides[j],4,j,twist)
    // Offset rows around the underside. The bell is open at its center
    // and its flared rim projects a real shadow on the skin.
    for(let i=0;i<cups[j];i++){
      const u=.154+.763*i/cups[j]
      for(const row of [-1,1]){
        const a=u+(row+1)*.135/cups[j]
        curve.attach(s,a,row*.415,r=>{
          const w=r*.327*min(1,10.1/r+.44)*[1,.95,.92,.86][j]
          s.put('sucker',0,0,0,w*.94,w,w,0xffaf8e,MAT.CUP)
        },.939)
      }
      const v=u+.27/cups[j]
      curve.attach(s,v,j%2===0?-1.33:1.33,r=>{
        const f=.139*r
        s.put('bead',0,0,0,f*1.19,f,.88*f,i%3?glow:0xfc66d4,LAMP,0,0,0,.84+.36*sin(phase-12*v))
      },.995)
    }
  }

  function crown(s,t,d,alert){
    const pulse=sin(t*1.6)
    s.put('krakenBrow',0,0,0,1,1,1,0x923977,MANTLE)
    s.put('krakenCheek',0,0,0,1,1,1,0x893066,MANTLE)
    s.put('krakenHorn',0,0,0,1,1,1,0x8b4c9a,NACRE)
    s.put('krakenFillet',0,0,0,1,1,1,0xec8569,METAL)
    s.put('krakenRidge',0,0,0,1,1,1,0x784596,NACRE,0,-.51)
    for(let i=0;i<6;i++){
      const a=i/6
      s.put('oval',42+24*sin(a*1.36),-60+30*a,-33+4*a,2.5,3.32,3.44,glow,GEM)
    }
    const blink=1-smooth(.043,.19,abs(mod(t+.37,5.67)-.31))
    const pigment=tint(0xff8116,0x27ffdd,alert)
    s.group(34,1,-53,()=>{
      s.put('sphere',0,0,0,28,25,11,0x280c37)
      const h=18+1.99*alert+.78*pulse
      const angle=Math.asin((h-.6)/24.6)*(1-blink)
      s.group(0,0,-9,()=>eye(s,18.3,h,pigment,.23,-1.73+d*2.52*cos(t*.86)))
      for(const side of [-1,1]){
        s.put('krakenLid',0,0,-8,side,1,1,0x571c67,MANTLE)
        s.put('blinkShell',0,0,-3.5,23.6,side*24.6,24.6,side===1?0x6e2a69:0x571960,MANTLE,side*angle,0,0,3,-angle)
      }
      s.glow(0,0,-28,39,pigment,.29*(1-blink))
      s.illuminate(0,0,-28,101,pigment,.98*(1-blink),.51)
    },0,-.29,-.28)
  }
  function leviathan(s,w){
    const {t,late:e}=w
    if(e<=.18)return
    const rise=smooth(1.14,5.9,e)
    const x=320+43*sin((t-3)*.34),y=439-301*rise+8.3*sin(t*1.39)
    const alert=smooth(.03,1,w.scene.alert)*(w.low?.46:1),k=sin(t*2.04)
    s.at(x,y,758,()=>{
      s.put('krakenMantle',0,0,0,1+.026*k,1,1,0x572869,MANTLE,0,0,PI/2)
      s.put('skirt',0,0,0,1,1,1,0x592b68,MANTLE)
      s.put('krakenRidge',0,0,0,1,1,1,0x9e4e9c,NACRE)
      for(const d of [-1,1])s.group(0,0,0,()=>{
        for(let j=0;j<4;j++)arm(s,t,e,d,j,alert)
        crown(s,t,d,alert)
      },0,0,0,d,1,1)
      s.put('jewel',0,-34,-57,17,24,8,0xffad56,METAL)
      s.put('jewel',0,-34,-61,12.5,18,8,0x2fdcd9,GEM)
      s.put('jewel',0,-34,-66,6,11,6,glow,LAMP)
      s.flare(0,-34,-77,35,glow,.51+.16*k+.63*alert)
      s.illuminate(0,-34,-83,153,glow,.79+.24*k+.83*alert,.54)
    },.96,.038,.10*cos(t*.96),.039*sin(t))
  }
  Object.assign(S,{angler,leviathan})
})(globalThis.Riot.Sets)
