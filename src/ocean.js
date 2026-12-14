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
  loft('whale',whale,40);loft('whaleShark',shark,32,.83)
  // A waterfoil has a rounded leading edge, camber and a thin trailing edge.
  function fin(name,sections,n=14){
    new S.Model(name).grid(n,sections.length-1,(u,v,i,j)=>{
      const [z,x,r,thickness,bend=0]=sections[j],a=tau*u
      return [[x+r*cos(a),bend+thickness*sin(a),z]]
    })
  }
  fin('fluke',[[0,0,7,2.8],[5,-4,12,3.6],[12,-7,16,3.32],[20,-9,15,2.46],
    [28,-13,13,1.96],[35,-18,10,1.46],[42,-23,6,1.04],[48,-28,2.4,.75],[51,-31,.1,.1]])
  fin('flipper',[[0,0,8,4],[6,-2,9,4.5],[12,-5,10,3.6],[22,-12,8.6,3.1,1],
    [31,-19,8.1,2.4,2],[40,-26,7.4,2,3],[49,-34,6,1.42,3.33],[56,-42,3,1.1,3],[61,-49,.1,.1,2]])
  fin('sickle',[[0,0,8,4],[6,-3,10,4.4],[16,-9,10.7,3.14],[27,-16,9,2.5,2],
    [39,-23,7,1.4,3],[50,-32,4,1,3.3],[59,-42,.1,.1,4]])
  function spine(x,phase,shark=false){
    const w=min(1,max(0,(38-x)/144))
    return w*w*(shark?31:24)*sin(phase-w*2.78)
  }
  S.spine=spine
  function humpback(s,w,t,phase,calf){
    const skin=calf?0x3069b2:0x174584
    const wave=x=>spine(x,phase)
    s.bone(1,phase,()=>s.put('whale',0,0,0,1,1,1,skin,SKIN))
    const pitch=Math.atan((wave(-101)-wave(-105))*.25)+.32*cos(phase-2.68)
    s.group(-105,wave(-105)-4,0,()=>{
      for(const side of [-1,1]){
        s.group(0,0,0,()=>{
          s.put('fluke',0,0,0,1,1,1,skin,SKIN)
          s.line([[5,0,1],[9,0,11],[4,0,21],[-2,0,28],[-14,0,38],[-29,0,49]],1.2,foam,METAL)
        },side*(.12*sin(phase-1.26)),0,0,1,1,side)
      }
    },.28+.25*cos(phase*.7),0,pitch)
    s.put('fin',-48,-18+wave(-48),0,24,15,4.8,skin,SKIN,0,PI,.22)
    const pad=cos(phase-.72)
    for(let side of [-1,1]){
      s.group(27,10+wave(27),21*side,()=>{
        s.put('flipper',0,0,0,1,1,1,0x2169ad,SKIN)
        s.line([[6,1,3],[4,1,12],[-6,3,24],[-15,4,34],[-23,3,43],[-33,4,51],[-47,2,60]],1.23,ivory,METAL)
        for(let i=0;i<8;i++)s.dot(4-4*i,1.4+2*sin(i*.38),10+5.79*i,1.58,i%2?ivory:0x49aff4,METAL)
      },-side*(.45+.6*pad+.08*side),side*(-.13+.12*sin(phase)),0,1,1,side)
      // Eye and jaw hinge remain stable as the tail reverses.
      s.ball(56,4,25.8*side,4.41,3.2,1.78,0x07273e,0,-.34)
      s.dot(57,4.2,26.54*side,2.63,0xeca237,GEM)
      s.dot(57.5,4.2,28.07*side,1.69,0x020623)
      s.dot(58,3.54,29.46*side,.61,ivory,LAMP)
      s.line([[58,9,25*side],[68,7.8,24*side],[79,4,21.5*side],[90,1.61,14*side],[96,2,8*side],[98.1,4,0]],1.17,navy)
      s.line([[59,11,25*side],[69,10,24*side],[80,6,21*side],[90,4,15*side],[96,4,9*side],[98.2,5,0]],1.4,ivory,METAL)
      // Bumps on the rostrum and individual throat pleats follow the jaw.
      for(let j=0;j<7;j++){
        const a=j/6
        s.dot(69+26*a,-13+12*a**1.83,(18-10*a)*side,1.63,0x326599,SKIN)
      }
      for(let j=0;j<(calf?3:6);j++){
        const pts=[]
        for(const [x,y,ry,rz] of whale){
          if(x< -19||x>91)continue
          const a=.3+j*.175+Math.max(0,x-40)*.00456
          pts.push([x,y+ry*cos(a)+wave(x),side*(rz+.49)*sin(a)])
        }
        s.line(pts,.49,0x548fa7)
      }
    }
    if(calf)return
    s.ball(47,-26.24,0,5.3,1.07,3.2,navy)
    const e=mod(phase/tau+.16,2)
    if(e<.39){
      for(let j=0;j<32;j++){
        const q=(e-hash(j)*.091)/.3
        if(q<=0||q>=1)continue
        const x=47+(hash(j+6)-.53)*71*q,y=-26-64*4*q*(1-q*.87)
        s.light(x,y,-1,2.5+3*q,4+5*q,j%2?ivory:foam,1-q,0,9,j)
        s.dot(x,y,-1,1.1*(1-q)+.46,ivory,LAMP)
      }
    }
  }
  function whaleShark(s,w,t,phase){
    const wave=x=>spine(x,phase,true),body=0x104874
    s.bone(2,phase,()=>s.put('whaleShark',0,0,0,1,1,1,body,SKIN))
    const yaw=-Math.atan((wave(-96)-wave(-101))*.2)-.35*cos(phase-2.68)
    s.group(-100,0,wave(-100),()=>{
      for(const d of [-1,1])s.put('sickle',0,0,0,d<0?1:.77,1,d<0?1:.68,body,SKIN,-d*PI/2)
    },0,yaw)
    for(const [x,r] of [[-22,1],[-68,.42]]){
      s.put('fin',x,-(13+16*r),wave(x),48*r,30*r,6*r,body,SKIN,0,PI,.18)
    }
    for(let d of [-1,1]){
      s.put('sickle',34,8,17*d,.86,1,.85*d,body,SKIN,-d*(.49+.23*sin(phase)),0,-.25)
      s.put('sickle',-29,10,wave(-29)+9*d,.45,.81,.44*d,body,SKIN,-d*.34)
      s.put('sickle',-73,3,wave(-73)+4*d,.24,.5,.25*d,body,SKIN,-d*.43)
      s.dot(84,-1.76,25*d,2.98,0x2c9cb2)
      s.dot(84,-1.76,26.91*d,1.94,0x031934)
      s.dot(85,-2.18,28.45*d,.61,ivory,LAMP)
      for(let i=0;i<5;i++)s.ball(46+4.7*i,4,(27+.17*i)*d,.91,8-.53*i,.81,0x092b3f,0,.18)
      s.line([[96,5,17*d],[103,4,10*d],[104,4,0]],1.64,0x0d2a3a)
      s.line([[96,6,17*d],[103,5.6,10*d],[104,6.1,0]],1.22,ivory)
    }
  }
  function swimmer(s,w,x,y,z,scale,shark,cycles,pitch,calf=false){
    if(x< -205*scale-90||x>640+225*scale+90||scale<.01)return
    const phase=cycles*tau+.19*sin(2*cycles*tau)
    const roll=(shark?.37:.29)+.15*cos(phase*.57)
    s.at(x,y,z,()=>{
      if(shark)whaleShark(s,w,w.t,phase)
      else humpback(s,w,w.t,phase,calf)
      for(let j=0;j<26;j++){
        const u=mod(w.t*.63+hash(23+j),1),a=1-u
        const x=-108-114*u,y=21*sin(phase-3.85*u-2.4)+18*sin(j*31)-u*18
        s.light(x,y,-11,3.4*a+.61,3.4*a+.61,shark?foam:ivory,.93*a,0,shark?1:4)
      }
    },scale,roll,(shark?.26:.07)*cos(phase-.71),pitch)
  }
  S.swimmer=swimmer
})(globalThis.Riot.Sets)
