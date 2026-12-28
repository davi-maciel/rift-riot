// Marine animals shared by the sky railway and the deep-sea lift. Position
// along the spine controls both skin deformation and the attached fin joints.
'use strict'
;((S)=>{
  const {MAT,loft,mod,tint,hash,tau,smooth}=S
  const {sin,cos,sqrt,abs,min,max,PI}=Math
  const {SKIN,METAL,ICE,LAMP,GEM}=MAT
  const ivory=0xc6eff1,navy=0x0a225d,foam=0x8fd9ee
  const whale=[
    [-112,-5,.1,.1],[-109,-5,3.1,5.6],[-103,-4,4.8,5.1],[-93,-3,6.2,4.6],
    [-86,-2,7.1,5.1],[-79,-1,8.1,6.7],[-69,-1,10,7.8],[-61,-1,12.4,9.3],
    [-49,-1,15.7,11],[-39,-1,18.2,13.3],[-28,-.44,21.1,16.9],[-18,0,24.1,19],
    [-6,1.1,26.1,21.1],[4,1.52,27.7,22.6],[16,2,29.6,24.3],[29,2.2,30.1,25.5],
    [39,2.5,29.9,26.3],[47,2.7,29.3,26.4],[56,2.9,28.2,25.76],[63,3,26.8,24.6],
    [71,3.4,24,23.3],[77,3.8,21.7,21.4],[83,4.3,18.6,19.4],[87,4.7,15.4,16.9],
    [91,4.7,11.5,13.7],[94,4.6,8.6,11.4],[96,4.7,5.4,8.6],[97,4.8,3.1,5.7],[98,4.8,.1,.1]
  ]
  const shark=[
    [-106,0,.01,.01],[-101,0,5,4],[-97,0,6,4],[-90,0,8,6],[-82,0,9,7],[-73,0,10,8],
    [-65,0,11,9],[-54,0,13,12],[-44,0,14,13],[-33,0,16,14],[-22,-.3,18,16],
    [-8,-.8,20,19],[8,-.9,21,21],[21,-.4,22.8,22.7],[37,0,23,25.3],[49,.5,21.7,27],
    [61,.5,19.8,27],[73,1,17.3,26],[84,1,14,25],[92,1,10,23],[97,1,7.2,19],
    [100,1,5.7,14],[102,1,3,10],[103,1,.1,.1]
  ]
  const {foil,sweep,section}=S
  const whaleShape=S.spline(whale,2,true)
  S.loft('whale',whaleShape,44);S.form('whaleShark',shark,40,.83,2)
  foil('fluke',[[0,0,7,2.8],[5,-4,12,3.6],[12,-7,16,3.32],[20,-9,15,2.46],
    [28,-13,13,1.96],[35,-18,10,1.46],[42,-23,6,1.04],[48,-28,2.4,.75],[51,-31,.1,.1]])
  const longFin=[[0,0,8,4],[6,-2,9,4.5],[12,-5,10,3.6],[22,-12,8.6,3.1,1],
    [31,-19,8.1,2.4,2],[40,-26,7.4,2,3],[49,-34,6,1.42,3.33],[56,-42,3,1.1,3],[61,-49,.1,.1,2]]
  foil('flipper',longFin)
  sweep('wingLeading',longFin.map(([z,x,w,,y=0])=>[x+w*.93,y,z,.18+w*.086]),10,3)
  foil('hump',[[-8,-42,15,3],[-14,-43,12,3.7],[-17,-43,9.3,2.9],
    [-21,-45,6,2],[-24,-48,4,1.31],[-27,-53,.17,.23]],true)
  // Surface coordinates measured on the rounded cheek, not world-space
  // line segments. A second convex roll below the crease catches sunlight.
  for(const [name,offset,r] of [['whaleMouth',0,1.04],['whaleLip',.094,1.48]]){
    const lip=[[52,1.33],[62,1.34],[74,1.48],[83,1.61],[89,1.73],[94,1.78],[97,1.81]]
    const pts=lip.map(([x,a],i)=>[...section(whaleShape,x,a-offset,1,.21),i?r:.12])
    pts.push([98.09,4.07+offset*18,0,r*.88])
    sweep(name,pts,10,4)
  }
  for(let j=0;j<7;j++){
    const knots=Array.from({length:14},(_,i)=>{
      const u=i/13,k=.1+j*.173,x=-16+u*(109-j*.54)
      return [...section(whaleShape,x,k+.168*u*u),.19+.46*sin(u*PI)]
    })
    sweep('pleat'+j,knots,6,2)
  }
  function spine(x,phase,shark=false){
    const w=min(1,max(0,(38-x)/144))
    return w*w*(shark?31:24)*sin(phase-w*2.78)
  }
  S.spine=spine
  function humpback(s,w,t,phase,calf,breath,angle){
    const skin=calf?0x325fa6:0x143d79,m=MAT.WHALE
    const wave=x=>spine(x,phase)
    s.bone(1,phase,()=>{
      s.put('whale',0,0,0,1,1,1,skin,m)
      s.put('hump',0,0,0,1,1,1,skin,m,0,0,0,1)
    })
    const pitch=Math.atan((wave(-101)-wave(-105))*.25)+.27*cos(phase-2.68)
    s.group(-105,wave(-105)-4,0,()=>{
      for(const side of [-1,1]){
        s.group(0,0,0,()=>s.bone(9,phase-2.93,()=>{
          s.put('fluke',0,0,0,1,1,1,skin,m,0,0,0,1)
        }),side*(.14*sin(phase-1.26)),0,0,1,1,side)
      }
    },.32+.27*cos(phase*.7),0,pitch)
    const pad=cos(phase-.72)
    for(const side of [-1,1])s.group(0,0,0,()=>{
      s.group(26,10+wave(26),19,()=>{
        s.bone(9,phase-.37,()=>{
          s.put('flipper',0,0,0,1,1,1,0x2c639b,m,0,0,0,1)
          s.put('wingLeading',0,0,0,1,1,1,ivory,ICE)
        })
        for(let i=1;i<8;i++){
          const [z,x,width,,y=0]=longFin[i]
          const u=z/61
          s.ball(x+width*.94,y+u*u*9*sin(phase-.37-u*1.54),z,1.33,1.16,1.45,i%2?ivory:foam,ICE)
        }
      },-(.51+.48*pad+.08*side),-.18+.13*sin(phase),-.16)
      s.put('whaleMouth',0,0,0,1,1,1,0x09142c)
      s.put('whaleLip',0,0,0,1,1,1,0xb2d3e5)
      for(let j=0;j<8;j++){
        const x=66+4*j
        s.dot(...section(whaleShape,x,2.15+.31*sin(j*.54)),1.29+.57*sin(.51*j),0x3d7095,ICE)
        s.dot(...section(whaleShape,x,2.73),.78+.4*sin(j*.42),foam,ICE)
      }
      s.put('oval',55,3,25.4,6.3,4.26,2.11,0x0c2453,0,0,.06,.15)
      const blink=1-.89*smooth(.147,.05,abs(mod(t+(calf?.4:0),4.93)-.29))
      s.group(56,3.45,26.7,()=>{
        s.put('oval',0,0,0,3.26,2.7,1.83,0xf89833,GEM)
        s.put('oval',.34,.04,1.23,2.1,2,.89,0x0a0924)
        s.dot(1,-.81,2.12,.65,ivory,LAMP)
      },0,.15,0,1,blink,1)
      s.bone(1,phase,()=>{
        for(let i=0;i<7;i+=calf?2:1)s.put('pleat'+i,0,0,0,1,1,1,0x5183aa)
      })
    },0,0,0,1,1,side)
    if(calf)return
    s.ball(47,-26.24,0,5.3,1.07,3.2,navy)
    // Blow only as the adult clears the cloud bank at the crest.
    if(breath>=0&&breath<1.43){
      const plume=smooth(0,.22,breath)*smooth(1.08,.52,breath)
      for(const d of [-1,1]){
        const h=21*plume,a=.19*d-.15
        if(h>.04)s.light(47+h*sin(a),-26-h*cos(a),0,8+5*plume,h,foam,.83*plume,PI+angle+a,2,d)
      }
      for(let j=0;j<(w.low?23:49);j++){
        const emitted=hash(j)*.77,q=(breath-emitted)/.66
        if(q<=0||q>=1)continue
        const x=47+(hash(j+6)-.77)*51*q
        const y=-26-(28+18*hash(77+j))*(1-.55*emitted)*4*q*(1-q*.85)
        s.light(x,y,-1,4+8*q,6+8*q,j%2?ivory:foam,.83*(1-q),0,9,j)
        if(j%2===0)s.dot(x,y,-1,.91*(1-q)+.31,ivory,LAMP)
      }
    }
  }

  // Both dorsal fins include a submerged root. They deform at every
  // vertex with the back, including while the tail changes direction.
  foil('dorsal',[[-9,-13,22,1],[-16,-12,20,4.6],[-20,-12,16.4,4],
    [-26,-13,12,2.9],[-32,-16,9,2.2],[-38,-20,6.4,1.56],[-43,-25,2.8,.9],[-44,-27,.19,.03]],true)
  foil('dorsalSmall',[[-7,-65,11,1.8],[-11,-65,10,2.27],[-15,-65,5,1.9],[-20,-70,2,.8],[-21,-71,.14,.1]],true)
  foil('crescent',[[0,-1,9.5,3.5],[8,-4,11.5,3.6],[18,-9,10.4,3.32],[29,-14,8.2,2.7],
    [39,-20,7.5,2.3],[48,-26,6,1.8],[55,-32,3.5,1.1],[60,-38,.08,.08]],true)
  foil('pectoral',[[0,0,10,3],[8,-1,15,4.6],[14,-3,14,4],[23,-8,11.1,3.1],
    [34,-14,9.4,2.3,1],[41,-18,9,1.94,2],[49,-25,6,1.41,3.2],[55,-32,2.9,.89,4],[58,-36,.1,.1,5]])
  for(let j=0;j<3;j++){
    const pts=[]
    for(let i=0;i<=17;i++){
      const u=i/17,x=-88+119*u,a=1.75+.24*j+.073*sin(5*u)
      pts.push([...section(shark,x,a,.83),.17+sin(u*PI)*.87])
    }
    sweep('sharkKeel'+j,pts,8,2)
  }
  // Gill openings wrap the changing radius of the head. The raised edge
  // immediately aft of each opening catches the moving surface light.
  for(let j=0;j<5;j++){
    const pts=[],lips=[]
    for(let i=0;i<=5;i++){
      const u=i/5,x=44+4.2*j-2.4*sin(u*PI)+1.6*u
      const a=1.02+.049*j+u*(.83-.063*j)
      pts.push([...section(shark,x,a,.83,.02),.08+.78*sin(u*PI)])
      lips.push([...section(shark,x-1.12,a,.83,.03),.11+1.16*sin(u*PI)])
    }
    sweep('gillSlot'+j,pts,8,2);sweep('gillEdge'+j,lips,8,2)
  }
  sweep('sharkSmile',[[81,5.1,24.3,.14],[90,5.3,22.6,1.18],[97,3.5,18.9,1.79],
    [101.5,2.16,13.2,1.97],[103,1.48,6,2.39],[103.5,1.46,0,2.46]])
  sweep('sharkLip',[[83,6.4,23.4,.1],[90,7.2,21,1.19],[96,5.7,18,1.46],
    [100.5,4.6,13,1.65],[102,4.2,6,1.48],[103,4,0,1.58]])
  function whaleShark(s,w,t,phase){
    const wave=x=>spine(x,phase,true),body=0x165077,m=MAT.SHARK
    s.bone(2,phase,()=>{
      s.put('whaleShark',0,0,0,1,1,1,body,m)
      s.put('dorsal',0,0,0,1,1,1,body,m,0,0,0,.76)
      s.put('dorsalSmall',0,0,0,1,1,1,body,m,0,0,0,.42)
    })
    const yaw=-Math.atan((wave(-96)-wave(-101))*.2)-.24*cos(phase-2.68)
    s.group(-100,0,wave(-100),()=>{
      s.put('crescent',0,0,0,1,-1,1,body,m,0,0,0,1.41)
      s.put('crescent',0,0,0,.73,.67,.87,body,m,0,0,0,.98)
    },.092*cos(phase),yaw)
    for(const d of [-1,1])s.group(0,0,0,()=>{
      s.bone(2,phase+(d===1?0:PI),()=>{
        for(let i=0;i<3;i++)s.put('sharkKeel'+i,0,0,0,1,1,1,0x3378a2,MAT.ICE)
      })
      s.put('pectoral',31,8,17,.87,1,.84,body,m,-.41-.23*sin(phase+.41*d),-.16,-.12,1.21)
      s.put('pectoral',-31,8,wave(-31)*d+8,.48,.69,.46,body,m,-.42-.15*sin(phase-.87),-.18,0,.7)
      s.put('pectoral',-73,3,wave(-73)*d+3,.21,.45,.23,body,m,-.47,-.29,0,.48)
      s.put('oval',84,-1.4,24.5,4,2.73,1.57,0x0a2f48,0,0,.16,.25)
      s.put('oval',85,-1.46,25.69,1.97,1.95,1.21,0xe4b05d,MAT.GOLD)
      s.dot(85.4,-1.41,26.8,1.33,0x03112d)
      s.dot(85.9,-2,27.97,.47,ivory,LAMP)
      for(let i=0;i<5;i++){
        s.put('gillSlot'+i,0,0,0,1,1,1,0x092435)
        s.put('gillEdge'+i,0,0,0,1,1,1,0x356784)
      }
      s.put('sharkSmile',0,0,0,1,1,1,0x052036)
      s.put('sharkLip',0,0,0,1,1,1,0x82acbe)
    },0,0,0,1,1,d)
  }
  function swimmer(s,w,path,shark,calf=false){
    const now=path(0)
    if(now.x< -205*now.scale-90||now.x>640+244*now.scale+114||now.scale<.01)return
    function pose({x,y,z,scale,cycles,pitch,roll,yaw},draw){
      const phase=cycles*tau+.19*sin(2*cycles*tau)
      s.at(x,y,z,()=>draw(phase),scale,roll+.037*cos(phase-.8),
        yaw+(shark?.127:.069)*cos(phase-.71),pitch)
    }
    pose(now,phase=>{
      if(shark)whaleShark(s,w,w.t,phase)
      else humpback(s,w,w.t,phase,calf,now.breath,now.pitch)
    })
    // Emit at the tip of the actual travelling spinal wave. Sample the
    // earlier transform so foam hangs in the current through a bank.
    for(let j=0;j<(w.low?9:26);j++){
      const u=mod(w.t*.82+hash(23+j),1),a=1-u
      const wake=path(u/.82)
      if(wake.x>now.x+33)continue
      pose(wake,phase=>{
        const tail=spine(-105,phase,shark),spread=hash(j+31)-.5
        const y=(shark?spread*51:tail-4)-u*u*23
        const z=shark?tail:spread*73
        s.light(-117-22*u,y,z,3.4*a+.61,3.4*a+.61,shark?foam:ivory,.92*a,0,shark?1:4)
      })
    }
  }
  S.swimmer=swimmer
})(globalThis.Riot.Sets)
