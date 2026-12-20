// Parts shared between the model kits. Their motion is driven entirely by
// the stage clock. A visit or a character hit can supply a separate phase.
'use strict'
;((S)=>{
  const {MAT,hash,mod,mix,tint,shade,smooth,tau}=S
  const {sin,cos,PI,abs,min,max}=Math
  const {METAL,GOLD,LAMP,WOOD,SEA,CASCADE,GRATE,LEATHER}=MAT
  const dark=0x180e2b,iron=0x3e4355,gold=0xe69639
  function water(s,w,y,col,z=450,kind=SEA){
    // Render after the reflected scenery, bounded by the true depth test.
    const anchor=y+(w.air*.39-.25)/(1+z/580)+w.oy
    s.layer(2,()=>s.at(320,y,z,()=>{
      s.box(0,120,0,1680,240,1,col,kind,0,0,0,anchor)
    },1,0,0,0,0,.39))
  }
  function foam(s,t,x,y,z,size=1,col=0xb5eefd){
    for(let i=0;i<17;i++){
      const a=mod(hash(i*31)+t*(.7+hash(i+4)*.41),1)
      const k=i%2?1:-1,r=(2+a*17)*size
      s.light(x+k*a*size*44,y-1-(1-a)*a*size*46*hash(i+81),z,
        r,r*.69,col,.83*(1-a),0,9,i)
      if(size>.38&&!s.w.low&&i%2){
        const f=4*(1-a)*a
        s.light(x+k*a*size*36,y-2-f*size*(7+12*hash(i+17)),z-1,
          size*.93,size*(1.2+1.9*abs(1-2*a)),0xd9ffff,.8*f,k*.45*(1-2*a))
      }
    }
    s.light(x,y-4,z-1,53*size,9*size,col,.8,0,9,t*.09)
  }
  // Curved sheet of water, widening as it falls. The foam and fine spray
  // move independently of the longitude streaks on its surface.
  new S.Model('fall').grid(24,22,(u,f,i,j)=>{
    // Roll the sheet over a lip. First two rows run back into the
    // feeder. Denser sampling near the top follows the falling arc.
    const v=(max(j-2,0)/20)**1.68,back=max(2-j,0)*.5
    const x=u-.5,z=(1-Math.exp(-5.42*Math.sqrt(v)))*.34+v*v*.49+.054*sin(32*u)+.031*cos(58*u)-.47*back
    const spread=1+.32*v*v-.063*sin(v*PI)
    const crest=(.0044*sin(u*18)+.0019*cos(u*41))*(1-v)
    return [[x*spread,v-.014*sin(PI*v*2)+crest-.003*back,-z],null,u,v]
  },true)
  function waterfall(s,t,x,y,z,w,h,c,seed=0,shore=0,depth=375){
    s.put('fall',x,y,z,w,h,w,c,CASCADE,0,0,0,seed)
    if(w>21){
      for(let d of [-1,1]){
        s.put('fall',x+d*w*.488,y+.3,z-w*.13,w*.116,h*.97,w*.67,0xa6ddea,CASCADE,0,0,0,seed+d)
        s.light(x+d*.36*w,y+2.1,z-w*.29,w*.24,4.2,0xd5ffff,.63,0,9,seed+d)
      }
      for(let j=0;j<8;j++){
        const a=mod(t*1.37+hash(j*53+seed),1)
        const p=x+w*(hash(j*67+seed)-.5)
        s.light(p,y+(.065*a*a-.012)*w,z-(.055+.18*a)*w,
          w*(.086+.047*hash(j+seed)),w*.041,0xc8fbff,.76*sin(a*PI),0,9,j)
      }
    }
    for(let i=0;i<10;i++){
      const u=mod(hash(seed+i)+t*.71,1)
      s.light(x+(hash(i*3+seed)-.5)*w,y+h*u*u,z-w*(.54+.5*u**3),.44+hash(i)*1.5,h*(.05+.18*u),0xe2f6ff,.44*sin(PI*u),0,8,i)
    }
    // The lake occludes the lower part of a curtain. Intersect the stream
    // with its projected waterline, so spray stays above water on jumps.
    if(shore){
      const [,py,pz]=S.point(s.m,x,y,z-w)
      const target=shore+s.w.air*.39/(1+depth/S.focal)
      h=min(h,((target-S.axis)*(1+pz/S.focal)-(py-S.axis))/s.m[5])
      if(h<1)return
    }
    foam(s,t+seed,x,y+h,z-w,w/42,c)
  }
  function smoke(s,t,x,y,z,scale=1,c=0xd7b2d9,drift=1,seed=0,count=13){
    for(let i=count-1;i>=0;i--){
      const u=mod(i/count+t*.53+seed*.75,1)
      const a=u*PI,b=hash(i+seed*30)
      const r=(9+27*u+5*b)*scale
      s.light(x+scale*(-67*drift*u*u+5*sin(a*4+seed)),y-84*u*scale,z,
        r,r*.86,c,(.72+.11*b)*(1-u)*smooth(0,.16,u),0,3,seed+i*23)
    }
  }
  new S.Model('cloth').grid(16,4,(u,v)=>[[u-.5,v-.5,0]],true)
  function flag(s,t,x,y,z,col,scale=1,sign=-1){
    s.group(x,y,z,()=>{
      s.rod([0,0,0],[0,-33,0],.83,iron,METAL)
      s.dot(0,-33,0,1.7,gold,GOLD)
      s.bone(4,t,()=>{
        s.put('cloth',10,-25,0,20,10,11,col,MAT.PENNANT)
      })
      for(let d of [-1,1])s.disc(0,-25+4*d,0,1.31,1.32,gold,GOLD,PI/2)
    },0,0,0,sign*scale,scale,scale)
  }
  const gasbag=new S.Model('envelope')
  gasbag.grid(80,29,(u,v)=>{
    const a=u*tau,b=PI*(v-.5)
    const r=cos(b)**.94*(.97+.03*abs(sin(a*8)))
    return [[sin(b),r*cos(a),r*sin(a)],v===0||v===1?[sin(b),0,0]:null,v,u]
  },false,false,true)
  S.foil('stabilizer',[[0,0,14,1.7],[7,-1,15,2.1],[19,-7,13,1.8],[25,-11,9,1.37],
    [27,-13,5,1.1],[27.5,-14,.045,.02]],true,10,2)
  function airbag(s,t,red,cream,r,city=false){
    s.put('envelope',0,0,0,66,r,r,cream,MAT.SILK,0,0,0,city?1:0)
    for(const i of [-2,-1,0,1,2]){
      const x=i*23,rim=r*(1-(x/66)**2)**.47
      s.ring(x,0,0,rim,.79,gold,MAT.ALLOY,0,PI/2)
      if(Math.abs(i)===2)s.ring(x+2.14*Math.sign(i),0,0,rim-1,.92,red,METAL,0,PI/2)
    }
    s.put('orb',59,0,0,8,r*.472,r*.472,red,METAL)
    s.ring(60,0,0,r*.419,1.16,gold,GOLD,0,PI/2)
    s.disc(66,0,0,5,5,gold,GOLD,0,PI/2)
    for(let d of [-1,1]){
      s.put('stabilizer',-52,d*7,0,1,d,1,red,MAT.WING)
      s.put('stabilizer',-52,0,d*7,.89,d,1,red,MAT.WING,PI/2+.13*sin(t*1.76))
    }
  }
  S.airbag=airbag
  // Swept propeller with a twisted airfoil, brass safety band and hub.
  const blade=new S.Model('rotor')
  const stations=[[.09,0,.053,.054],[.28,.016,.092,.054],[.58,.068,.125,.037],
    [.78,.15,.115,.026],[.92,.18,.076,.02],[1,.16,.001,.009]]
  blade.grid(8,5,(u,v,i,j)=>{
    const [x,y,r,h]=stations[j],a=(1.04-.79*x),c=r*cos(u*tau),m=h*sin(u*tau)
    return [[x,y+c*cos(a)-m*sin(a),c*sin(a)+m*cos(a)],null,x,u]
  })
  blade.outline=stations.map(([x,y,w])=>[x,y+w]).concat(stations.slice().reverse().map(([x,y,w])=>[x,y-w]))
  S.lathe('impeller',[[.19,.03],[.1,.14],[0,.19],[-.08,.17],[-.15,.123],[-.2,.035]],14)
  function fan(s,t,x,y,z,r,c,blades=3,rx=0,ry=0){
    s.group(x,y,z,()=>{
      for(let j=0;j<blades;j++){
        s.put('rotor',0,0,0,1,1,1,c,MAT.VANES,0,0,t+j*tau/blades)
      }
      s.put('impeller',0,0,0,1,1,1,gold,MAT.ALLOY)
      s.ring(0,-.001,-.04,.171,.021,dark,METAL)
      s.disc(0,0,-.19,.065,.058,iron,METAL)
    },rx,ry,0,r)
  }
  const paper=new S.Model('paper')
  paper.grid(18,12,(u,v)=>{
    const a=u*tau,r=.41+.59*sin(PI*v)**.72
    return [[r*cos(a),2.49*(v-.5),r*sin(a)]]
  })
  paper.outline=[[-.48,-1.2],[-1,-.23],[-.93,.52],[-.47,1.21],[.47,1.21],[.93,.52],[1,-.23],[.48,-1.2]]
  function lantern(s,t,x,y,z,r,c=0xff5424){
    s.group(x,y,z,()=>{
      s.put('paper',0,0,0,1,1,1,c,MAT.PAPER,0,0,0,t*.27)
      for(const d of [-1,1]){
        s.disc(0,d*1.21,0,.59,.24,dark,METAL,PI/2)
        s.disc(0,d*1.09,0,.67,.08,gold,GOLD,PI/2)
        s.ring(0,.81*d,0,.782,.043,0x912034,WOOD,PI/2)
      }
      s.put('diamond',0,-.05,-1,.58,.94,.12,0xffef97,GOLD)
      s.dot(0,-.05,-1.1,.147,0x9b1a30)
      s.ring(0,-1.45,0,.31,.067,gold,GOLD)
      s.dot(0,1.34,0,.16,gold,GOLD)
      for(let i=-1;i<=1;i++){
        s.rod([i*.13,2.33+.1*cos(t*3+i*2),0],[0,1.36,0],.136,c,WOOD,'taper')
      }
      s.glow(0,0,-1.1,4.31,c,.53+.16*cos(t*4))
    },0,0,.088*sin(t*1.4),r)
  }
  // Accessory and face details share the head pivot. Paws wave on
  // short two-link arms so the cuffs stay closed around the wrists.
  S.lathe('cap',[[1.4,3.9],[.4,4.6],[-1.3,5.6],[-2.24,4.6],[-2.36,.01]],16)
  S.prism('catEar',[[-.5,.5],[.22,-.61],[.5,.5]],.82)
  const nod=t=>-11-.44*cos(t*3),roll=t=>.08*sin(t*2)
  // Return a stage prop's attachment point in the cat's local frame.
  S.catMouth=(t,yaw)=>{
    const m=S.transform([],0,S.origin,0,nod(t),0,1,1,1,0,yaw,roll(t))
    return S.point(m,0,2.08,-5.98)
  }
  function cat(s,t,fur=0xf5c269,hat=true,pose=null){
    const chest=pose?.suit??(hat?0x146384:fur)
    s.put('orb',0,-4,0,5,6,4,chest,MAT.LEATHER)
    s.ball(0,-2,-2,3.65,4,2.61,0xffedf6)
    s.ring(0,-7,0,4.6,.83,0xc8373a,0,PI/2)
    s.dot(0,-6,-4.64,1.25,gold,GOLD)
    s.group(0,nod(t),0,()=>{
      s.put('orb',0,0,0,7.33,5.91,5.5,fur)
      const blink=1-.89*smooth(.14,.042,abs(mod(t,3.48)-2))
      for(const d of [-1,1]){
        s.put('catEar',d*4.61,-4.65,.12,d*5.8,7,3.5,fur)
        s.put('catEar',d*4.86,-5.2,-1.65,d*3.37,4.4,.61,0xf66764)
        s.ball(2*d,1.56,-4.15,2.77,1.98,1.87,0xffefce)
        s.ball(3*d,-.64,-5.01,1.06,1.43*blink,.78,dark)
        s.dot(2.84*d,-1.14*blink,-5.69,.38*blink,0xfffafe,LAMP)
        s.ball(5.02*d,.76,-3.83,1.16,.58,.39,0xff7b62)
        for(let i of [-1,1])s.rod([3*d,1.65,-5.6],[9*d,1.1+i*1.46,-5.2],.16,dark)
        s.line([[0,1,-6.13],[.81*d,2.21,-5.97],[1.75*d,1.92,-5.93]],.19,dark)
      }
      s.put('diamond',0,.95,-6.08,2.17,1.51,1,0x8e173e)
      if(hat)s.group(0,-5.92,0,()=>{
        s.put('cap',0,0,0,1,1,1,0x11325a,MAT.LEATHER,-PI/2)
        s.put('oval',0,.7,-3.95,5.23,.64,3.13,dark,MAT.LEATHER,.12)
        s.ring(0,.04,0,4.98,.38,gold,GOLD,PI/2)
        s.put('jewel',0,-.51,-5.26,1.19,1.11,.77,gold,GOLD)
      },.04,0,-.12)
      if(pose?.hat)pose.hat(s)
    },0,pose?.turn??.36*sin(t*.74),roll(t))
    for(const d of [-1,1]){
      const a=d<0?-.33:.64+.39*sin(t*5)
      const paw=pose?.hands?.[d>0?1:0]??[d*(6+3.5*cos(a)), -5-5*sin(a),-3]
      const elbow=[6*d,-4+.32*(paw[1]+4),-1+.4*(paw[2]+3)]
      s.rod([d*3,-5,0],elbow,2.11,chest,0,'bell')
      s.rod(elbow,paw,1.84,fur)
      s.ball(...paw,2.31,2.44,2.21,0xffe7ba)
      s.dot(paw[0],paw[1],paw[2]-2.1,.86,0xeb7e6b)
    }
  }
  Object.assign(S,{water,foam,waterfall,smoke,flag,fan,lantern,cat})
})(globalThis.Riot.Sets)
