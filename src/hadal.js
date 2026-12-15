// Pelagos Trench. The lift descends through ruins, drifting jellyfish,
// wrecks and a field of vents. All marine life moves on the combat clock.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,ROCK,LEAF,SKIN,ICE,GEM,SCALE,GRATE,PLANK,DECK}=MAT
  const blue=0x124379,navy=0x051635,dark=0x090e24,teal=0x1083aa
  const pink=0xfd429f,sun=0xffb315,coral=0xfb5735,light=0x62fff9,ivory=0xc4f6df
  S.skies[5]=`
    vec3 sky5(vec2 p){
      float q=progress,b=finale;
      vec2 uv=p+vec2(.12*cam.x,-.1*cam.y+time*2.64);
      float h=p.y/284.;
      vec2 d=p-source.xy;
      vec3 shallow=palette(h,rgb(0x0d789e),rgb(0x024f88),rgb(0x05225b));
      vec3 deep=palette(h,rgb(0x09285a),rgb(0x101347),rgb(0x390d64));
      vec3 vents=palette(h,rgb(0x051433),rgb(0x03415a),rgb(0x055a75));
      vec3 c=mix(shallow,mix(deep,vents,b),q)*(.62+.69*fbm(uv*.01));
      // Inverse perspective on the rippling surface, with overlapping
      // caustic arcs and a broad cone of scattered sunlight.
      float y=p.y+age*3.12;
      if(y<105.){
        vec2 u=vec2((p.x-327.)/max(28.,109.-y),114./max(7.,109.-y));
        vec2 n=noise2(3.*u+time*.21);
        float ripple=abs(fbm(u*vec2(14.,38.)+1.7*n+time*.39)-.47);
        float sheen=bell(ripple*36.);
        c+=vec3(.32,.81,.84)*(.23+.8*sheen)*ramp(87.,0.,y);
      }
      float x=atan(d.x,d.y)*13.;
      float ray=n2(vec2(x*2.4+time*.41,4.3))+.41*n2(vec2(x*9.-time*.6,1.));
      float sun=bell(length(d)/142.);
      float body=ramp(0.,146.,p.y);
      c+=mix(vec3(.38,.9,.86),vec3(.063,.23,.61),q)*sun*(.36+ray*ray)*mix(1.,.6,body);
      c+=vec3(.11,.42,.43)*sun*sun*(1.-q);
      c+=vec3(.09,.26,.62)*fbm(uv*.023+time*.14)*b;
      float darkness=sin(PI*q);
      c*=1.-.82*darkness*darkness;
      c+=dust(uv,vec3(.47,.87,.89),.48);
      return c;
    }
  `
  function arch(s,n,t){
    for(let i=0;i<=n;i++){
      const x=i*74
      s.disc(x,-42,0,9,88,0xa1a796,ROCK,PI/2)
      for(let j=0;j<5;j++){
        const a=(j/4-.5)*PI
        s.rod([x+9*sin(a),-9,-9*cos(a)],[x+8*sin(a),-76,-8*cos(a)],1.37,0xaab3ac,ROCK)
      }
      for(let y of [-84,-2]){
        s.disc(x,y,0,13,9,0xc5b687,ROCK,PI/2)
        s.cut(x,y+4,0,27,6,27,0x94ad99,ROCK)
        s.ring(x,y-2,0,13,1.7,0xcc9847,GOLD,PI/2)
      }
      s.cut(x,-109,0,14,52,16,0x819992,ROCK)
      if(i===n)continue
      for(let j=0;j<12;j++){
        const a=PI*(j+.5)/12,px=x+37+36*cos(a)
        if(i===0&&j===4)continue
        s.put('keystone',px,-87-36*sin(a),0,11.5,12,19,tint(0x7f9ca0,0xd7c9b5,hash(i*29+j)),ROCK,0,0,PI*.5-a)
      }
      s.cut(x+37,-132,0,75,11,26,0xb2b397,ROCK)
      s.box(x+37,-132,-14,71,3,3,0xbb9351,GOLD)
      s.cut(x+37,-138,0,75,4,27,0x67858b,ROCK)
      for(let j=0;j<5;j++)s.box(x+10+j*14,-125,-13,7,7,5,0x989e82,ROCK)
      if(i%2===1)S.palm(s,t,x,-139,0,.59,i,5)
    }
  }
  function reef(s,t,seed,k){
    const c=[coral,pink,0xfca439,0x9654ed,0x05f6b6][seed%5]
    for(let i=-2;i<=2;i++){
      const x=i*7,h=(18+19*hash(34*i+seed))*k
      const path=[[0,0,0],[x*.47,-h*.32,1],[x*1.13,-h*.65,0],[x*1.29,-h,-3]]
      s.line(path,1.53*k,c,LEAF)
      for(let j=1;j<=3;j++){
        const [x,y,z]=path[j],d=j%2===0?-1:1,y2=y-(3+11*hash(j*11+i+seed))*k
        s.rod([x,y,z],[x+7*d,y2,z+3*d],1.51*k,c,LEAF,'bell')
        s.dot(x+7*d,y2,z+3*d,1.84*k,tint(c,ivory,.25),GEM)
      }
    }
    for(let i=0;i<4;i++){
      const x=-17+i*8,h=11+hash(i*57+seed)*21,osc=4*cos(t*1.7+i)
      s.line([[x,0,-3],[x-2,-h*.4,-4],[x+osc,-h,-5]],1.61,0x2a8b71,LEAF)
    }
  }
  function ruins(s,w){
    const {t}=w
    const far=S.glide(.03,.96,w.leg,.29),near=S.glide(0,.87,w.leg,.26)
    for(let d of [-1,1]){
      const x=320+d*271
      s.at(x-(d>0?141:38),228-1.47*t-far*486,1628,()=>{
        arch(s,6,t)
        s.put('rock',191,52,0,271,68,44,0x2c586f,ROCK)
        for(let i=0;i<5;i++)s.group(35+i*69,0,-36,()=>reef(s,t+i,i,1))
      },d<0?.94:.82,0,d<0?-.71:-.45,d<0?.036:-.12)
      s.at(320+d*286,246-4*t-near*425,813,()=>{
        arch(s,3,t)
        s.put('rock',91,48,-2,167,51,36,0x346274,ROCK)
        for(let i=0;i<5;i++)s.group(i*37,2,-21,()=>reef(s,t+i,i,1))
      },.77,0,d===1?-.69:.69,.04*d)
    }
  }
  function ledges(s,w){
    const {t,change:q,reveal:b}=w
    for(let i=0;i<5;i++){
      const side=i%2===0?1:-1
      const lane=482+i*247-t*36
      const x=320+side*(322+21*hash(i)+52*b),y=mod(lane,1235)-211
      if(y< -227||y>534)continue
      s.at(x,y,476+i*93,()=>{
        for(let j=0;j<6;j++){
          const r=hash(i*68+j)
          s.put('rock',j*33-68,33+43*r,0,38,52+39*r,31,tint(0x194858,0x231544,q),ROCK,.21,0,.14,i+j)
          s.group(j*33-61,0,-18,()=>reef(s,t+j,j+i,.76+.74*r))
        }
        // A column belongs to its ledge for the whole pass. Later shelves
        // carry coral only, without collapsing the ruins in mid-water.
        if(lane>=1235||lane>=0&&i<3)for(let d of [-1,1]){
          const h=d===1?84:116
          s.group(32*d,-6,0,()=>{
            s.disc(0,-h*.5,0,11,h,0x94a9ac,ROCK,PI/2)
            for(let n=-2;n<3;n++)s.rod([4*n,0,-9],[4*n,-h,-9],1.18,0xb2b3a2,ROCK)
            s.cut(0,-h,0,29,9,28,0x8d9181,ROCK)
            s.ring(0,-h+7,0,12,2,0xbd9644,GOLD,PI/2)
          },0,0,.19*d)
        }
      },1,0,0,.057*side)
    }
  }
  // The ledge is seen from underneath as the lift passes the wrecks.
  // Break up the silhouette into outcrops, hanging fans and air pockets.
  function shelf(s,w,j){
    const {t}=w
    s.put('rock',-18,73,0,175,48,57,0x181933,ROCK,.07,j,-.056)
    for(let i=0;i<11;i++){
      const k=i+53*j,r=hash(k+514),v=hash(k+119),x=34*i-176
      const y=69+17*r,h=33+52*v
      s.put('rock',x,y,-32,36+r*23,h,27,tint(0x121735,0x214269,v),ROCK,.3*r,i,.21-r*.4,k)
      s.put('pebble',x+7,y+h*.49,-52,31,h*.55,21,0x142038,ROCK,.11,k,.17-v*.31)
      for(let a=0;a<5;a++){
        const u=a*13+k,c=a%3?0x27dce1:0xd14fe3
        const px=x+31*hash(u+71)-13,py=y+h*(.08+.51*hash(u+116))
        const pulse=.34+.23*cos(.92*t+u)
        s.dot(px,py,-73,.91+1.36*hash(41+u),c,GEM)
        s.glow(px,py,-76,12,c,pulse)
      }
      if(i%2===j){
        const foot=y+h*.73
        for(let n=0;n<3;n++){
          const a=n+k,len=24+52*hash(a+738)
          const reach=b=>[x+7*n+b*12*sin(t*1.41+a+b*3.1),foot+len*b,-57]
          s.line([reach(0),reach(.25),reach(.5),reach(.75),reach(1)],1.23,0x218591,LEAF)
          s.dot(...reach(1),1.51,light,GEM)
        }
      }
      if(!w.low)for(let a=0;a<4;a++){
        const u=mod(t*(.46+r*.32)+hash(i+a*11),1),size=1+2.3*u
        s.light(x+8*sin(5*u+a),y+h-112*u,-88,size,size,light,.61*sin(PI*u),0,1)
      }
    }
  }
  function wreck(s,w){
    const {t,leg,late}=w
    for(let j=0;j<2;j++){
      // Follow the mast in from below the deck and the keel all the way
      // past the lens. The farther wreck trails the nearer one.
      const enter=S.glide(.08+.07*j,.96+.04*j,leg,.27)
      const leave=S.glide(.43*j,5.23+.28*j,late,.26)
      const y=528-334*enter-39*j-538*leave-1.27*max(0,w.age-27)
      if(y>476||y< -305)continue
      s.at(141+j*378,y,1228+440*j,()=>{
        s.put('prow',0,0,0,324,84,68,0x452948,PLANK)
        s.put('prow',0,1,-19,326,74,47,0x413252,PLANK)
        for(let i=0;i<3;i++){
          s.cut(0,10-17*i,-43,297+i*9,3.6,4,0x151433,METAL)
          for(let j=-6;j<=6;j++){
            s.disc(21*j,3-17*i,-45,3.86,1.62,0x060b1f)
            s.ring(21*j,3-17*i,-47,3.75,.77,0xad6437,GOLD)
            if(hash(i*13+j)>.72){
              s.dot(21*j,3-17*i,-47,1.12,pink,LAMP)
              s.glow(21*j,3-17*i,-51,11,pink,.64)
            }
          }
        }
        s.put('rock',-86,-5,-44,17,23,12,0x0c1025,ROCK)
        for(let a of [-1,1])s.cut(-78,-2+a*11,-53,27,3.3,5,0x3d2a45,WOOD,.64*a)
        s.cut(0,21,-46,284,19,8,0x261236,WOOD)
        s.box(0,-37,0,334,12,76,0x2d1c3e,DECK)
        for(let i=0;i<12;i++){
          const x=-133+i*24
          s.disc(x,21,-51,5,2,0x112344,GLASS)
          s.ring(x,21,-53,5.36,1.4,0x896143,GOLD)
          s.box(x,-48,-39,2,18,4,0x281c41,METAL)
        }
        s.box(0,-55,-39,284,2,3,0x322043)
        s.cut(-62,-62,0,133,31,43,0x211d39,PLANK)
        for(let i=0;i<13;i++)s.cut(-120+10*i,-68,-23,6,9,3,i%4?navy:0xa55082,i%4?GLASS:LAMP)
        for(let i=0;i<3;i++){
          const x=-91+i*49
          s.disc(x,-98,0,13,47,0x543049,METAL,PI/2)
          s.disc(x,-119,0,15,12,navy,GRATE,PI/2)
          s.ring(x,-111,0,13,1.34,0xc47d49,GOLD,PI/2)
        }
        s.rod([81,-34,0],[89,-195,0],6.16,0x4e3654,WOOD,'taper')
        s.rod([34,-144,0],[135,-144,0],3.1,0x3b2c40,WOOD)
        s.line([[167,-41,0],[89,-188,0],[-29,-57,-31]],.96,0x131438)
        for(let i=0;i<8;i++){
          s.rod([57+i*7,-144,0],[37+i*12,-48,0],.68,0x1d152c,WOOD)
        }
        shelf(s,w,j)
        for(let i=0;i<7;i++){
          s.group(i*47-145,42,-53,()=>reef(s,t+i,i,.86))
          s.glow(-117+i*13,-61,-45,16,pink,.44+.31*cos(t*3+i))
        }
      },1-j*.21,.11,j?.14:-.13,j?.41:-.27)
    }
  }

  function school(s,w,x,y,z,dir,size,count){
    const {t}=w
    s.at(x,y,z,()=>s.group(0,0,0,()=>{
      for(let i=0;i<count;i++){
        const off=hash(i+120)*123,u=hash(i+4)
        const d=t*8.66+i*7
        s.group(-off,(hash(i+91)-.5)*(off*.65+12)+7*sin(i+t*3.2),23*sin(i),()=>{
          s.ball(0,0,0,7.34,5,2.6,i%3===1?ivory:sun)
          s.ball(-1,0,0,1.4,5,2.91,navy)
          s.ball(2.94,0,0,1.1,4.36,2.7,dark)
          s.dot(4,0,-2,1,dark)
          s.put('fin',-8,0,0,9,7,1,coral,SCALE,0,.73*cos(d),PI/2)
          s.put('fin',-3,-4,0,9,7,1,sun)
        },0,.19*sin(d),.13*sin(d*.57),.84+.49*u)
      }
    },0,0,0,dir,1,1),size,0,0,0,.94,.7)
  }
  new S.Model('ray').grid(20,20,(u,v)=>{
    const d=abs(u-.5)*2,x=cos(v*tau)
    return [[x*22*(1-d**1.26)-17*d**1.5,6.24*sin(tau*v)*(1-d)**2,76*(u-.5)]]
  })
  function manta(s,t){
    s.bone(5,t*3.64,()=>s.put('ray',0,0,0,1,1,1,0x153261,SKIN))
    for(let d of [-1,1]){
      s.rod([12,-1,d*9],[28,-3,d*6],3.63,teal,SKIN,'taper')
      s.dot(14,-1,d*10,2.43,0x042543)
      s.dot(15,-1,d*11,1.31,light,LAMP)
    }
    s.line([[-12,0,0],[-29,2,0],[-49,2+3*sin(t*3),3],[-72,6*cos(t*3),11]],.76,navy)
  }
  new S.Model('bellJelly').grid(26,11,(u,v)=>{
    const a=u*tau,r=sin(1.72*v)*18
    return [[r*cos(a),15-20*cos(1.71*v)+1.73*v*sin(8*a),r*sin(a)]]
  })
  function jelly(s,t,col){
    const a=4.33*t,k=1+.117*sin(a)
    s.put('bellJelly',0,-14,0,k,1.9-k,k,col,GEM)
    s.light(0,-8,-23,42,36,col,.44)
    for(let j=-3;j<=3;j++){
      const pts=[]
      for(let i=0;i<=7;i++){
        const r=i/7
        pts.push([j*4*k+sin(a+r*5+j)*4.7*r,1+(5+hash(j+7)*3)*i,5*cos(r*6+t*2+j)])
      }
      s.line(pts,j%2?.91:1.5,col,GEM)
    }
    s.ring(0,0,0,16*k,1.27,0xffe8fa,LAMP,PI/2)
    s.flare(-5,-8,-17,15,0xffcfde,.53)
  }
  loft('anglerFish',[[-89,4,1,1],[-73,4,7,5],[-55,2,14,13],[-34,-4,27,20],[-18,-4,34,27],
    [5,-2,41,37],[24,0,42,38],[45,-1,35,32],[61,0,25,24],[72,5,15,15],[77,7,1,1]],26)
  function angler(s,t){
    const phase=t*3.61
    s.bone(2,phase,()=>s.put('anglerFish',0,0,0,1,1,1,0x66275d,SCALE))
    s.group(-80,3,S.spine(-80,phase,true),()=>{
      for(let d of [-1,1])s.put('sickle',0,0,0,1,1,.73,0x932175,GEM,d*PI/2)
    },0,.55*cos(phase-1.94))
    s.put('fin',-9,-39,0,93,39,11,0xe44182,SCALE,0,PI,-.2)
    s.ball(58,11,0,23,23,29,0x170e28)
    s.ball(53,31,0,32,11,28,0x79204c,SCALE,-.16)
    for(let d of [-1,1]){
      s.ball(42,-14,27*d,16,13.7,8.81,0x252553)
      s.ball(46,-14,32*d,11,11.8,6.92,ivory,GEM)
      s.dot(50,-14,37*d,7,navy)
      s.dot(51,-15,43*d,2.1,light,LAMP)
      s.rod([29,-32,d*27],[58,-22,d*32],5,0x1b244d,SCALE,'bell')
      for(let i=0;i<6;i++){
        const a=i*.35,x=53+24*sin(a),z=d*(26*cos(a)+4)
        s.rod([x,-1,z],[x,10+hash(33*i)*8,z],2.87,ivory,0,'tip')
        s.rod([x+2,29,z],[x+2,14+hash(i*72)*7,z],2.86,ivory,0,'tip')
      }
      s.put('sickle',11,6,31*d,.75,.72,d*.57,0xea337a,GEM,-d*.69,d*.24,-.35+.27*sin(phase))
      for(let j=0;j<10;j++){
        const x=j*7-48
        s.dot(x,-6+6*sin(j*.57),S.spine(x,phase,true)+d*(17+j*2.37),2.7,light,LAMP)
      }
    }
    const lure=[91+6*sin(t*2),-32+11*cos(2*t),-9]
    s.line([[20,-33,0],[29,-58,0],[49,-72,0],[76,-71,-6],[89,-58,-9],lure],2.43,0x693061,GEM)
    s.dot(...lure,9.3,0xffdb37,LAMP)
    s.flare(lure[0],lure[1],-23,57,0xffea11,.94+.28*sin(5*t))
    s.illuminate(lure[0],lure[1],-27,187,0xd6ff33,1.55+.32*sin(5*t),.98)
    s.glow(lure[0],lure[1],-23,131,0x76ef4d,.26)
  }
  function sub(s,w){
    const {egg:e,t}=w
    if(e<0||e>12)return
    const x=83*e-140-34*smooth(1.32,0,e),y=139+sin(e*1.56)*23+44*cos(e*.9)
    s.at(x,y,227,()=>{
      s.ball(0,0,0,49,24,22,sun,METAL)
      s.ball(17,-3,0,29,22,23,teal,GLASS)
      s.ring(24,0,0,22,2.44,sun,GOLD,0,PI/2)
      s.cut(-16,-22,0,22,14,19,sun,METAL)
      s.rod([-13,-26,0],[-13,-39,0],3,sun,GOLD)
      s.rod([-16,-39,0],[-3,-39,0],3.15,sun,GOLD)
      s.cut(-28,3,0,30,11,44,0xf27517,METAL)
      for(let j=-1;j<=1;j++)s.box(-28+j*6,4,-22,3,7,2,dark,METAL)
      s.disc(6,-1,-21,13,4,navy,GLASS)
      s.ring(6,-1,-23,12,2.32,ivory,GOLD)
      s.group(6,7,-25,()=>S.cat(s,t,0xe59e35),0,.43,0,.71)
      s.cut(-44,-3,0,22,14,12,0x545148,METAL)
      S.fan(s,e*17,-57,-3,0,17,sun,5,0,1.22)
      s.dot(42,8,-12,5,ivory,LAMP)
      const a=.22+.31*sin(t*2.)
      s.light(42+106*cos(a),8+106*sin(a),-12,68,107,0xfff077,.62,a-PI*.5,2)
      s.flare(42,8,-18,27,0xffbb42,.82)
      s.illuminate(46,8,-21,152,0xffcc4c,1.26,.66)
      s.illuminate(42+139*cos(a),8+139*sin(a),-31,113,0xffeeb2,.52,.21)
      for(let i=0;i<18;i++){
        const k=mod(e*1.7+hash(i),1),r=1.71+3.68*hash(i+88)
        s.light(-56-k*74,-k*k*42+sin(i+e*5)*6,0,r,r,light,.78,0,1)
      }
    },1.04,0,.01,.077*cos(e*1.2))
  }

  // A tapered arm follows a distributed bend, with time lag increasing
  // toward the tip. The suckers face the inside of the curl.
  function arm(s,t,j,dir){
    const speed=1.05+.13*j,phase=t*speed+j*1.17+dir*.79
    const count=26
    let prev=[0,0,0]
    for(let i=0;i<count;i++){
      const a=i/count,b=sin(phase-3.7*a),c=cos(phase-1.41*a)
      const bend=.29+.39*b-.52*sin(4.4*a+.56*phase)+smooth(.53,1,a)*(5.1+c)
      const r=23*(1-a)**.93+1.48
      const x=prev[0]+12*sin(bend),y=prev[1]-12*cos(bend),z=prev[2]+2*cos(a*7+phase)
      const p=[x,y,z]
      s.rod(prev,p,r,0x7d2763,SCALE,'drum')
      s.ball(x,y,z,r-.41,r-.41,r-.41,0x862a75,SCALE)
      const u=.63*r
      if(i%2===0||i>12){
        s.ball(x+u*cos(bend),y+u*sin(bend),z-.62*r,r*.57,r*.35,r*.34,0xff756a,0,bend)
        s.ball(x+u*cos(bend),y+u*sin(bend),z-.89*r,r*.33,r*.19,r*.17,0x992361,0,bend)
      }
      s.dot(x-u*cos(bend),y-u*sin(bend),z-.71*r,r*.138,i%2?pink:light,GEM)
      prev=p
    }
  }
  function leviathan(s,w){
    const {t,late:e}=w
    const rise=smooth(1.14,5.9,e)
    const x=320+69*sin((t-3)*.34),y=439-293*rise+11*sin(t*1.6)
    const danger=smooth(.03,1,w.scene.alert)*(w.low?.46:1)
    const k=sin(t*2.04)
    if(rise>.07)s.at(x,y,807,()=>{
      s.ball(0,-12,0,78,74+3*k,56,0x611e66,SCALE)
      s.ball(0,-37,0,66,59+3*k,51,0x481b69,SCALE)
      for(let i=0;i<5;i++){
        const radius=41-i*5.72
        s.ring(0,-51-i*10,-29+i*2,radius,2.71,0x713696,ICE,1.18)
      }
      for(let d of [-1,1]){
        s.group(31*d,-4,-44,()=>{
          s.ball(0,0,0,29,27,15,0x1a0c38)
          const blink=1-smooth(.067,.223,abs(mod(t+.37,5.67)-.31))
          const r=(18.6+3.1*danger)*(1-.976*blink)
          const iris=tint(0xff722e,light,danger)
          s.ball(0,0,-5,21,r,12,iris,GEM)
          s.ball(-d*2+4*cos(t*1.4),0,-15,5.5,r*.89,3.2,navy,0,.17*d)
          s.dot(-d*3,-5,-19,2.41,ivory,LAMP)
          s.ball(0,-r-6,-14,29,7.14,6,0x933f80,SCALE)
          s.ball(0,r+4,-13,27,6,7,0x6b285c,SCALE)
          s.glow(0,0,-21,43,iris,.43*(1-blink))
          s.illuminate(0,0,-25,113,iris,.98*(1-blink),.61)
          s.flare(d*9,-6,-18,9,light,1-blink)
        },0,-d*.11,-.52*d)
        for(let i=0;i<7;i++){
          const a=1.34*i/6
          s.dot(d*(46+21*sin(a)),-67+56*sin(a),-36,2.15+1.33*sin(i),light,GEM)
        }
        for(let i=0;i<3;i++){
          s.group(d*(12+i*26),22+5*i,-38,()=>arm(s,t*1.15+i*3,i,d),0,0,-d*.68,d*.32,-.39,.38)
        }
        s.group(28*d,49,-24,()=>{
          for(let j=0;j<9;j++){
            const a=j/8
            s.ball(11*sin(t*2+j*.45),j*8,0,12-8*a,14-8*a,11-7*a,0x8a226c,SCALE)
            s.dot(9*sin(t*2+j*.45),j*8,-10+6*a,2.3,pink,GEM)
          }
        })
      }
      s.put('diamond',0,-33,-62,31,42,14,0xa93977,GOLD)
      s.put('diamond',0,-33,-70,19,31,8,light,GEM)
      s.flare(0,-33,-79,42,light,.65+.23*k+.78*danger)
      s.illuminate(0,-34,-95,185,light,.75+.24*k+.86*danger,.48)
    },1,.07,.13*cos(t*.96),.05*sin(t))
    for(let d of [-1,1])for(let i=0;i<3;i++){
      const u=S.glide(.26+i*.54,3.49+i*.73,e,.36)
      if(!u)continue
      const a=t*(.91+i*.14)+i*1.13+d*.84
      s.at(x+d*[164,259,92][i]+14*sin(a),321+(1-u)*294+17*cos(a*1.3),[621,761,391][i],
        ()=>s.group(0,0,0,()=>arm(s,t,i,d),0,0,d*(.18*sin(a)+.11),-d,1,1),[1.12,.87,.61][i])
    }
  }
  function cables(s,w){
    const {t,age,low}=w
    for(let d of [-1,1]){
      s.at(320+292*d,174,193,()=>{
        s.box(0,0,0,12,663,13,navy,GRATE)
        for(let j of [-1,1]){
          s.rod([j*7,-331,-5],[j*7,279,-5],2.49,0x234267,METAL)
          s.rod([j*4.8,-331,-4],[j*4.8,279,-4],.71,teal,METAL)
        }
        for(let i=-11;i<=12;i++){
          const y=i*21-mod(77*t,21)
          s.cut(0,y,0,17,3.5,15,0x576a78,METAL)
          s.box(0,y-6,-7,1.83,5.91,2.11,light,LAMP,0,0,0,.64)
        }
        for(let i=-3;i<=1;i++){
          const a=mod(t*77,139),y=198+139*i-a
          s.cut(0,y,-3,22,14,16,0x213758,METAL)
          s.box(0,y,-11,16,5,3,0xffa13f,MAT.STRIPE)
        }
        s.cut(0,88,0,28,23,23,0x747285,METAL)
        s.cut(0,75,0,30,6,24,navy)
        s.cut(0,72,0,19,5,22,light,LAMP)
        s.glow(0,71,-13,38,light,.74)
        const tilt=d*(.46+.32*sin(t*.77))
        s.light(-sin(tilt)*107,70-107*cos(tilt),0,66,111,light,.6,-tilt+PI,2)
      },1,0,0,0,.61,.76)
    }
    for(let i=0;i<(low?23:97);i++){
      const a=hash(i),r=a*a*4.41+.61
      const x=mod(hash(i*17)*792+13*sin(i+t*1.7),770)-65,y=354-mod(hash(i+91)*427+t*(26+53*a),418)
      s.at(x,y,121+hash(11+i)*1717,()=>s.light(0,0,0,r,r,light,.76,0,1))
    }
  }
  S.scenes[5]=(s,w)=>{
    const {change:q,t,age,travel,reveal:b}=w
    const deep=smooth(.19,.83,q),fog=sin(PI*q)**2
    w.lighting(tint(0x8bf9f5,0x617fe6,deep),tint(0x3b85ba,0x6046b3,deep),tint(0x125893,0x561e7c,deep),
      tint(tint(tint(0x05649a,0x0d174e,deep),0x033a56,b),0x06143a,fog),.00061+.00085*fog,
      [.54,-.84,-.28],[362-w.pan*.088,-83],.34)
    if(w.leg<.96)ruins(s,w)
    if(w.leg>.08&&w.late<5.57)wreck(s,w)
    for(let i=0;i<11;i++){
      const x=-81+hash(i+8)*884+sin(t*.7+i)*24
      s.at(x,104,622+132*i,()=>s.light(0,0,0,36+hash(i)*63,211,light,(1-q)*(.29+.064*sin(t*1.6+i)),.24+.19*sin(i+t*.19),11,i))
    }
    for(let i=0;i<3;i++){
      const x=897-mod(t*.058+i*.315,1)*1063,y=77+i*62+18*cos(t*1.28+i*3.12)
      s.at(x,y,926+i*211,()=>s.group(0,0,0,()=>manta(s,t+i),0,0,0,-1,1,1),.63,.58,.19*cos(t),.14*sin(t*1.7))
    }
    school(s,w,mod(324+t*57,1050)-152,123+sin(t*1.03)*17,924,1,.68,16)
    if(w.leg<.87){
      const ascend=S.glide(.12,.85,w.leg)
      S.swimmer(s,w,2+59*t+109*ascend,104+sin(t*.85)*15-314*ascend,539,1.13,
        true,t*.49,.13*cos(t*.83)-.49*sin(PI*ascend))
    }
    ledges(s,w)
    if(q>.08)for(let i=0;i<(w.low?6:14);i++){
      const r=hash(i+77),y=mod(110+i*161-t*(21+r*22),483)-78
      const x=mod(160+hash(i+404)*825,825)-93+13*cos(t+i)
      s.at(x,y,632+(1-r)*831,()=>jelly(s,t+i,i%3?pink:light),(.34+r*.61)*smooth(.08,.42,q)*(1-b*.42),0,0,.18*cos(t+i))
    }
    if(travel>=0&&w.late<4.1){
      const flee=S.glide(.17,3.95,w.late,.4),u=mod(travel,23)
      const x=1161-u*74-253*smooth(0,5,u)-228*flee,y=149+23*sin(u*1.2)-331*flee
      if(x> -313&&x<1038)s.radiance(smooth(1,.36,flee),()=>s.at(x,y,383,()=>{
        s.group(0,0,0,()=>angler(s,t),0,0,0,-1,1,1)
      },1.07,.11,.14,.08*sin(u*1.2)+.64*sin(PI*flee)))
    }
    if(b>0){
      for(let i=0;i<6;i++){
        const x=28+i*114+13*sin(t*.74+i)
        const arrive=S.glide(.075*i,4.22+.13*i,w.late,.32)
        s.radiance(smooth(0,.61,arrive),()=>s.at(x,446-arrive*238+43*sin(i*5),1603,()=>{
          s.rod([0,110,0],[0,0,0],46,0x133751,ROCK,'taper')
          S.smoke(s,t+i,0,0,0,1.57,0x14848a,.24,i)
          s.glow(0,0,0,82,light,.43)
        }))
      }
      leviathan(s,w)
    }
    school(s,w,754-mod(87*t+318,1172),209+22*sin(t*.65),314,-1,.99,10)
    // The searchlight and the bubble trail can cross the edge of the
    // screen a full second before or after the hull itself.
    s.radiance(smooth(0,.84,w.egg)*smooth(12,11.31,w.egg),()=>sub(s,w))
    cables(s,w)
  }
})(globalThis.Riot.Sets)
