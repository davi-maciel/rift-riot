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
    }
    s.light(x,y-4,z-1,53*size,9*size,col,.8,0,9,t*.09)
  }
  // Curved sheet of water, widening as it falls. The foam and fine spray
  // move independently of the longitude streaks on its surface.
  new S.Model('fall').grid(12,18,(u,v)=>{
    const x=u-.5,z=(1-Math.exp(-v*26))*.34+v*v*.49+.04*sin(32*u)+.03*cos(58*u)
    return [[x*(1+.31*v*v),v,-z],null,u,v]
  },true)
  function waterfall(s,t,x,y,z,w,h,c,seed=0){
    s.put('fall',x,y,z,w,h,w,c,CASCADE,0,0,0,seed)
    for(let i=0;i<10;i++){
      const u=mod(hash(seed+i)+t*.71,1)
      s.light(x+(hash(i*3+seed)-.5)*w,y+h*u*u,z-w*(.54+.5*u**3),.44+hash(i)*1.5,h*(.05+.18*u),0xe2f6ff,.41,0,8,i)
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
  new S.Model('cloth').grid(10,4,(u,v)=>[[u-.5,v-.5,0]],true)
  function flag(s,t,x,y,z,col,scale=1,sign=-1){
    s.group(x,y,z,()=>{
      s.rod([0,0,0],[0,-33,0],.83,iron,METAL)
      s.dot(0,-33,0,1.7,gold,GOLD)
      s.bone(4,t,()=>{
        s.put('cloth',10,-25,0,20,10,11,col,LEATHER)
        s.put('cloth',10,-25,-.37,20,2,11,0xffd38d,LEATHER)
      })
    },0,0,0,sign*scale,scale,scale)
  }
  function fan(s,t,x,y,z,r,c,blades=3,rx=0,ry=0){
    s.group(x,y,z,()=>{
      for(let j=0;j<blades;j++){
        s.group(0,0,0,()=>{
          s.ball(.51,0,0,.49,.12,.051,c,METAL,.067,0,.57)
          s.cut(.84,.019,-.018,.064,.165,.057,0xfdb358,GOLD,.065,0,.57)
        },0,0,t+j*tau/blades)
      }
      s.disc(0,0,0,.18,.19,iron,METAL)
      s.ball(0,0,-.089,.151,.151,.19,gold,GOLD)
    },rx,ry,0,r)
  }
  function lantern(s,t,x,y,z,r,c=0xff5424){
    s.group(x,y,z,()=>{
      s.ball(0,0,0,1,1.24,1,c,LAMP,0,0,0,1.02)
      s.ball(0,.15,-.31,.75,.93,.74,tint(c,0xffe577,.38+.16*sin(t*4)),LAMP)
      for(let d of [-1,1]){
        s.disc(0,d*1.19,0,.58,.25,dark,METAL,PI/2)
        s.disc(0,d*1.06,0,.65,.08,gold,GOLD,PI/2)
      }
      for(let j=-2;j<=2;j++)s.ring(0,.4*j,0,1-.06*j*j,.032,0x921c33,WOOD,PI/2)
      s.rod([0,1.25,0],[.22*sin(t*4),2.06,0],.17,c,WOOD)
      s.glow(0,0,-1.1,4.31,c,.53+.16*cos(t*4))
    },0,0,.088*sin(t*1.4),r)
  }
  // Tiny actors use a head, two ears, a visor and independently posed paws.
  function cat(s,t,fur=0xf5c269,hat=true){
    s.ball(0,-4,0,5,6,4,fur)
    s.ball(0,-2,-2,4,4,2.6,0xffe5b1)
    s.group(0,-11-.44*cos(t*3),0,()=>{
      s.ball(0,0,0,7.2,5.9,5.6,fur)
      for(const d of [-1,1]){
        s.rod([d*4,-2,0],[d*6,-9,0],3,fur,0,'tip')
        s.rod([d*4,-3,-1.6],[d*6,-8,-1],1.6,0xd9484a,0,'tip')
        s.ball(2*d,1.56,-4.07,2.77,2,1.65,0xffefb8)
        s.ball(3*d,-.44,-5.01,1,1.26,.67,dark)
        s.dot(2.9*d,-.86,-5.68,.32,0xffffff,LAMP)
        for(let i of [-1,1])s.rod([3*d,1.65,-5.6],[9*d,1.1+i*1.46,-5.2],.18,dark)
      }
      s.dot(0,.89,-5.89,.86,0x7d173b)
      if(hat){
        s.disc(0,-5,0,5.6,1.5,dark,METAL,PI/2)
        s.cut(0,-5,-4,9,1.2,4,gold,GOLD)
        s.disc(0,-6.55,0,3.91,2.5,0x07395d,0,PI/2)
        s.dot(0,-6.5,-4,1,gold,GOLD)
      }
    },0,.39*sin(t*.74),.08*sin(t*2))
    s.rod([-4,-5,0],[-7,-6,0],2,fur)
    const u=sin(t*6)*2.1
    s.rod([4,-4,-1],[9,-8+u,-1],2,fur)
    s.dot(9,-8+u,-1,2.2,0xffe2ac)
  }
  Object.assign(S,{water,foam,waterfall,smoke,flag,fan,lantern,cat})
})(globalThis.Riot.Sets)
