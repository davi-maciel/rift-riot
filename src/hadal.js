// Pelagos Trench. The lift descends through ruins, drifting jellyfish,
// wrecks and a field of vents. All marine life moves on the combat clock.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,glide,mix,mod,tau,tint,shade,loft}=S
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
  // Fluted limestone, a hollow sponge and curling blades of brown algae.
  const pillar=new S.Model('flutedColumn')
  pillar.grid(40,4,(u,v)=>{
    const a=u*tau,h=1+.083*cos(10*a)-.13*v
    return [[h*cos(a),h*sin(a),v-.5]]
  })
  S.lathe('sponge',[[-.5,.38],[-.32,.72],[.11,.69],[.37,.81],[.48,1],[.51,.71],[.38,.5],[.18,.44],[.02,.01]],9)
  const kelp=new S.Model('kelp')
  kelp.grid(3,9,(u,v)=>{
    const a=2*u-1
    const span=sin(PI*v)**.71
    return [[.45*sin(7*v)+a*span*(1+.18*sin(23*v)),-v,.27*a*a*span+.31*cos(5*v)]]
  },false,false,true)
  kelp.outline=[[-.12,0],[-1,-.73],[.29,-1],[.76,-.34]]
  function arch(s,n,t){
    for(let i=0;i<=n;i++){
      const x=i*74
      s.put('flutedColumn',x,-42,0,9.4,9.4,88,0xb4b39f,ROCK,PI/2,0,0,i)
      for(const y of [-73,-14]){
        s.ring(x,y,0,9.8,1.43,0xc49e56,MAT.ALLOY,PI/2)
        s.disc(x,y===-73?-76:-9,0,11.4,4.3,0x728d8a,ROCK,PI/2)
      }
      for(let y of [-84,-2]){
        s.disc(x,y,0,13,9,0xc5b687,ROCK,PI/2)
        s.cut(x,y+4,0,27,6,27,0x94ad99,ROCK)
        s.ring(x,y-2,0,13,1.7,0xcc9847,GOLD,PI/2)
      }
      s.cut(x,-109,0,14,52,16,0x819992,ROCK)
      s.put('diamond',x,-111,-9,14,24,5,0xb49d77,MAT.ALLOY)
      s.put('diamond',x,-111,-12,7.4,13,2,light,GEM)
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
      const cx=x+37
      s.put('keystone',cx,-124,-11,14,19,8,0x968e68,MAT.ALLOY)
      s.disc(cx,-125,-16,4.25,2,0x255e6e,METAL)
      s.dot(cx,-125,-17,2,light,GEM)
      if(i%2===1){
        S.palm(s,t,x,-139,0,.59,i,5)
        s.group(cx-4,-137,-6,()=>reef(s,t+i,17+i,.63))
      }
    }
  }
  function reef(s,t,seed,k){
    const c=[coral,pink,0xfca439,0x9654ed,0x05f6b6][seed%5]
    // A single calcareous base follows the ledge, including its roll.
    // Each sponge grows from a raised collar in the same bed.
    s.put('pebble',0,4.7,-2,23,6,10,0x224363,ROCK,.27,0,.064)
    for(let i=-2;i<=2;i++){
      const x=i*7,h=(18+19*hash(34*i+seed))*k
      if(i%2===0){
        s.put('pebble',x,2.4,-5,5,4.29,5.41,tint(c,0x152b55,.78),ROCK,.21,i,.14)
        s.rod([x,2,-6],[x+5*sin(i+seed),-h*.56,-7],3.35*k,tint(c,sun,.31),MAT.NACRE,'sponge')
        continue
      }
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
      s.bone(7,t*1.17+i+seed,()=>s.put('kelp',x,1,-5,(2.1+hash(i+seed)*3)*k,h*k,6.3,
        tint(0x07715a,0x65c379,hash(i*61+seed)),LEAF,0,.27*cos(i),.087*osc))
      if(i%2===0)s.put('pebble',x,1,-6,9,5,7,0x314967,ROCK,.21,i,.1)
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
            s.put('flutedColumn',0,-h*.5,0,12,12,h,0x9db6b1,ROCK,PI/2)
            s.disc(0,-h+12,0,12,5,0xc49553,MAT.ALLOY,PI/2)
            for(let j=0;j<3;j++)s.put('pebble',j*7-8,-h-4,-4,8,5+hash(i*3+j)*6,7,0x748388,ROCK,0,i,.37*j)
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
        s.rod([x+7,y+h*.49,-52],[px,py,-73],2.21,0x193453,ROCK,'taper')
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
  const ribs=[[-168,-32,4,5],[-157,-13,23,28],[-132,-2,34,38],[-84,0,37,43],
    [-24,1,38,44],[51,0,37,43],[94,-3,34,38],[127,-9,30,28],[151,-17,24,16],[169,-34,11,2]]
  const hullPath=S.spline(ribs,3,true)
  loft('wreckHull',hullPath,32,.51)
  function planking(x,y){
    // A horizontal cut through the superellipse at each frame of the hull.
    let i=1
    while(i<hullPath.length-1&&x>hullPath[i][0])i++
    const a=hullPath[i-1],b=hullPath[i],f=(x-a[0])/(b[0]-a[0])
    const h=(y-mix(a[1],b[1],f))/mix(a[2],b[2],f)
    return -mix(a[3],b[3],f)*max(.03,1-min(1,abs(h))**(2/.51))**(.51/2)
  }
  for(let row=0;row<3;row++){
    const y=-29+row*15
    S.sweep('wale'+row,Array.from({length:18},(_,i)=>{
      const x=-145+17*i
      return [x,y,planking(x,y),1.54]
    }),8,2)
  }
  const rag=new S.Model('tornSail')
  const hem=Array.from({length:31},(_,i)=>
    (.45+.55*hash(i+77))*(1-.73*smooth(.16,.01,abs(i/30-.73))))
  rag.grid(90,14,(u,v,i)=>{
    const k=min(29,Math.floor(i/3)),sag=v*mix(hem[k],hem[k+1],i/3-k)
    return [[96*(u-.5)+9*sag*sag,71*sag,-13*sin(sag*2.74)+4*sag*sin(u*29+1)]]
  })
  rag.outline=[[-48,0],[48,0],[41,38],[23,21],[18,41],[0,32],[-12,60],[-26,27],[-48,39]]
  S.lathe('funnel',[[-.5,.9],[.24,1],[.32,1.13],[.43,1.14],[.5,1],[.5,.85],[.25,.82],[-.14,.78]],16)
  function liner(s,t,j){
    s.put('wreckHull',0,0,0,1,1,1,j?0x7c4446:0x644053,PLANK)
    for(let i=0;i<3;i++){
      const y=-22+i*15
      s.put('wale'+i,0,0,0,1,1,1,0x29182f,METAL)
      for(let k=-6;k<=6;k++){
        if(k===-4&&i>0)continue
        const x=21*k,z=planking(x,y)-1,turn=-(planking(x+3,y)-planking(x-3,y))/6
        s.group(x,y,z,()=>{
          s.disc(0,0,0,4.61,1.96,0x060b1f)
          s.ring(0,0,-1.32,3.86,.91,0xd89145,MAT.ALLOY)
          if(hash(i*13+k+j*2)>.68){
            s.dot(0,0,-1.5,1.36,pink,LAMP)
            s.glow(0,0,-4,12,pink,.54+.21*sin(t+i+k))
          }
        },0,turn)
      }
    }
    s.put('rock',-86,0,-44,17,19,6,0x08081c,ROCK)
    for(let k=0;k<8;k++){
      const a=k*tau/8
      s.rod([-85+22*cos(a),22*sin(a),-40],[-85+13*cos(a),13*sin(a),-53],2.7,0x793e42,WOOD,'bell')
    }
    // Overgrown turtleback deck with snapped rail, companionway and capstan.
    s.put('prow',-2,-36,0,309,10,62,0x4c2945,DECK)
    let last
    for(let i=0;i<17;i++){
      const x=-146+i*18,z=planking(x,-26)*.82,y=-55+(i===6?12:i===11?9:0)
      s.rod([x,-28,z],[x,y,z],1.3,0x865040,METAL)
      if(last&&i!==7&&i!==12)s.rod(last,[x,y,z],1.3,0x745044,METAL)
      last=[x,y,z]
      if(i%3===j)s.group(x,-37,z+5,()=>reef(s,t+i,i,.54))
    }
    s.cut(-62,-60,0,135,37,44,0x442339,PLANK)
    s.cut(-62,-79,0,144,5,51,0x985548,METAL)
    for(let i=0;i<13;i++){
      const x=-121+10*i
      s.cut(x,-65,-23,6.86,11,3,0x181632,METAL)
      s.box(x,-65,-25,5,8.5,2,i%4?navy:0xa55082,i%4?GLASS:LAMP)
      s.box(x,-67,-26,.95,9,1,0x663854,METAL)
    }
    for(let i=0;i<(j?2:3);i++){
      const x=-103+i*(j?66:45)
      s.group(x,-79,0,()=>{
        s.put('funnel',0,-24,0,14,14,55,0x8e4548,MAT.ALLOY,PI/2)
        for(const y of [-43,-29,-9])s.ring(0,y,0,14.1,1.83,y===-29?0xb57a52:navy,METAL,PI/2)
        for(let k=0;k<3;k++){
          const u=mod(t*.38+k/3+i*.73,1),r=1.3+u*2
          s.light(-9*sin(u*6+i),-51-u*52,0,r,r,light,.41*sin(PI*u),0,1)
        }
      },.18,0,i===1&&j===1?.67:.12)
    }
    s.group(76,-38,0,()=>{
      s.rod([0,7,0],[9,-156,0],5.44,0x744444,WOOD,'taper')
      s.rod([-46,-106,0],[56,-106,0],2.9,0x5e3347,WOOD)
      s.line([[83,0,0],[9,-148,0],[-112,-39,-19]],1.12,0x241537)
      for(let k=-3;k<=3;k++){
        s.rod([6+k*7,-106,0],[6+k*14,-3,0],.71,0x1d152c,WOOD)
      }
      s.bone(8,t,()=>s.put('tornSail',5,-105,-1,1,j?1:.69,1,j?0x5a3546:0x254363,MAT.LEATHER))
      for(let k=0;k<4;k++)s.ring(6,-108+k*4,0,4.3,1.23,bronze,MAT.ALLOY,PI/2)
      s.disc(7,-134,0,10,6,0x4a3054,PLANK,PI/2)
    },0,0,j?-.26:.077)
    s.ring(132,-26,planking(132,-26)-1.3,6.4,1.5,0xc47735,MAT.ALLOY,0,-.43)
    s.line([[132,-21,-31],[142,-7,-33],[145,23,-41]],1.13,0x855546,METAL)
    s.rod([145,19,-41],[145,40,-41],2.4,0x51334e,METAL)
    s.line([[131,33,-40],[135,39,-41],[145,42,-41],[156,39,-41],[159,33,-41]],1.54,0x764f58,METAL)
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
        liner(s,t,j)
        shelf(s,w,j)
        for(let i=0;i<7;i++){
          s.group(i*47-145,42,-53,()=>reef(s,t+i,i,.86))
          s.glow(-117+i*13,-61,-45,16,pink,.44+.31*cos(t*3+i))
        }
      },1-j*.21,.11,j?.14:-.13,j?.41:-.27)
    }
  }

  const {foil,sweep}=S
  loft('butterflyFish',[[-7,0,.31,.37],[-5.6,0,1.51,.74],[-3,-.4,4.3,1.93],[0,-.63,5.21,2.48],
    [2.6,-.67,4.4,2.44],[4.32,.06,2.9,1.66],[5.61,.08,1.51,.98],[7,.39,.41,.36]],10)
  foil('banner',[[-1,0,4,.37],[-5,-.35,2.42,.48],[-7,-1.77,1.37,.28],[-9,-5,.54,.2],[-9.4,-8,.04,.04]],true,6,1)
  foil('tailFan',[[-4,-4,.01,.01],[-2,-2.42,1.34,.26],[0,-.58,2.22,.68],[2,-2.43,1.34,.26],[4,-4,.01,.01]],true,8,2)
  // Keep the actions in the animal's own clock. Holds are intentional:
  // the cat searches, a hunting fish stations itself and the rays glide.
  // The inspection camera calls these same tracks to follow each animal.
  const pulse=(a,b,t,r=.36)=>smooth(a,a+(b-a)*r,t)*smooth(b,b-(b-a)*r,t)
  function sharkPath(t,leg=0){
    const ascend=glide(.12,.85,leg)
    const drive=glide(.18,3.08,t),turn=glide(2.9,8.9,t),coast=glide(7.7,11.51,t)
    const bank=pulse(2.4,7.2,t,.49)-.57*pulse(7,11.4,t)
    return {
      x:-32+50*t+61*drive+22*turn+69*coast+134*ascend,
      y:147-50*glide(.63,4.6,t)-9*glide(4.4,6,t)+53*glide(5.65,9.87,t)-
        12*glide(8.55,11.9,t)-374*ascend,
      z:621-146*bank,scale:1.091+.073*bank,
      pitch:-.22*pulse(.23,4.61,t)+.24*pulse(5.55,9.66,t)-.5*pulse(.12,.85,leg),
      roll:.21+.37*bank,yaw:.25*bank-.13,
      cycles:.343*t+.59*drive+.79*coast+.71*ascend
    }
  }
  function anglerPath(travel,late=0){
    const u=mod(travel,23),flee=glide(.17,3.95,late,.4)
    const stalk=glide(5.18,7.42,u,.29),strike=glide(7.48,8.68,u,.39)
    const hunt=pulse(5.21,8.56,u),snap=pulse(7.25,8.41,u,.48)
    return {
      x:1040-52*u-254*glide(0,4.93,u)-111*glide(4.14,6.71,u)+68*stalk-
        88*strike-145*glide(9.74,12.6,u)-228*flee,
      y:94+50*glide(2.28,5.25,u)+16*glide(5.31,7.17,u)-44*glide(7.32,8.42,u)+
        81*glide(8.73,11.24,u)-378*flee,
      pitch:-.127*pulse(1.9,5,u)+.275*pulse(7,8.65,u)-.264*pulse(8.49,11.4,u)+.64*pulse(.17,3.95,late),
      roll:.092+.19*hunt,yaw:.043+.27*hunt-.18*snap,
      drive:3.4*strike+.8*stalk+2.37*flee,hunt,snap,flee
    }
  }
  function rayPath(t,i=0){
    const clock=t/[17.4,14.7,21.4][i]+i*.332,u=mod(clock,1),pass=Math.floor(clock)
    const arc=glide(.15,.49,u,.31),kick=glide(.68,.86,u,.36)
    const reach=pulse(.12,.56,u),dive=pulse(.65,.88,u,.45)
    const bend=i===1?-1:1,amplitude=46+23*hash(57+11*pass+i)
    const bank=bend*(reach-.82*dive)
    const phase=t*(2.16+i*.32)+arc*6.4+kick*5.6+3*i
    return {
      x:897-1042*(.89*u+.085*arc+.025*kick),
      y:[125,113,206][i]+bend*(-amplitude*arc+.82*amplitude*kick)+2.4*cos(phase-.41),
      z:926+i*211-181*bank,scale:.68+.084*bank+.04*i,
      pitch:bank*.24+.047*sin(phase-1.86),roll:.52+bank*.49,yaw:.29*bank-.19,phase,bank
    }
  }
  function shoalPath(t,near=true,reveal=0,predator){
    // The nearer shoal splits around the reef; schools further back
    // dart out of the angler's way, then close ranks in its wake.
    const course=near?421+87*t:423+43.8*t,span=near?1320:1250
    const pass=Math.floor(course/span),distance=mod(course,span)
    const dir=near?-1:1,turn=hash(177+pass+dir*5)-.5
    const x=near?858-distance-67*glide(675,786,distance)+67*glide(837,1145,distance):
      distance-230+64*glide(449,518,distance)-64*glide(527,722,distance)
    const hazard=predator?smooth(218,16,abs(predator.x-84-x))*predator.hunt:0
    const bend=near?glide(302,622,distance)-1.82*glide(719,941,distance):
      glide(292,475,distance)-1.44*glide(704,871,distance)
    const y=near?193+34*bend+22*reveal+turn*27:142-49*bend+turn*34
    return {x,y,dir,distance,hazard,turn}
  }
  function school(s,w,near,predator){
    const {t,reveal:b}=w,{x,y,dir,distance,hazard,turn}=shoalPath(t,near,b,predator)
    const z=near?314+795*b:924,size=near?.99:.68,count=near?10:16
    for(let i=0;i<count;i++){
      const off=hash(i+120)*132,u=hash(i+4),c=i%3===1?0xe5fff3:0xffac0e
      const h=hash(i+91)-.5,side=h<0?-1:1
      const a=distance-off*.63+u*19+turn*23,split=near?pulse(611,879,a):hazard
      const dart=near?glide(613,701,a):glide(412,514,a)
      const d=t*(6.71+u*2.73)+i*7+4.83*dart
      const dx=-off+7*sin(.92*t+u*11)-12*split*u
      const dy=h*(off*.56+17)+side*(19+24*u)*split+4*cos(t*1.12+i)
      const lean=near?.14*pulse(281,608,a)-.26*pulse(732,927,a):-.28*pulse(300,472,a)+.21*pulse(698,856,a)
      const steer=near?pulse(597,719,a)-pulse(764,884,a):hazard
      // Project each fish at its own depth so a pan fans out the shoal.
      s.at(x+dir*dx*size,y+dy*size,z+46*sin(i)+49*side*split,()=>s.group(0,0,0,()=>{
        s.put('butterflyFish',0,0,0,1,1,1,c,MAT.REEF)
        s.put('tailFan',-6,0,0,1,1,1,0xf6712f,MAT.MEMBRANE,0,.69*cos(d),0,6)
        s.put('banner',-.62,0,0,1,1,.77,c,MAT.MEMBRANE,0,.15*cos(d))
        s.put('oval',-1.5,2.7,0,3.7,1.6,.7,c,0,0,0,-.35)
        s.put('bead',3.8,-1,-1.8,1.06,1.02,.71,dark)
        s.dot(4,-1.21,-2.28,.34,ivory,LAMP)
        s.put('wing',-.4,1.38,-2.51,3.8,2.1,.42,coral,MAT.MEMBRANE,0,.43*sin(d),-.57,4)
      },0,0,0,dir,1,1),size*(.84+.49*u),.19*side*split+.08*cos(d*.32),
        dir*(.23*side*split+.16*sin(d)),dir*(lean+.31*side*steer+.054*sin(d*.57)),.94,.7)
    }
  }
  const ray=new S.Model('ray')
  ray.grid(48,28,(u,v)=>{
    // Keep more samples at the leading and trailing edges, where the
    // top and underside turn through 180 degrees in a fraction of a unit.
    const a=v*tau-.38*sin(2*v*tau),d=abs(u-.5)*2,x=cos(a),l=sin(a)
    const chord=.095+21*(1-d**1.37)+2.4*sin(d*5.6)*(1-d)
    return [[x*chord-19*d**1.27,-.3-1.1*x*(1-d)+l*(.069+.18*(1-d)+5.55*(1-d)**2.48),78*(u-.5)]]
  })
  ray.outline=[[-21,0],[-12,-5],[11,-6],[22,-1],[11,5],[-14,3]]
  sweep('cephalicFin',[[11,-.42,7,3.8],[18,.35,7.5,3],[23,1.3,7.4,2.3],[26,.27,5.8,1.57],[27,-1.4,6,.16]],10,3)
  function manta(s,{phase,bank},j){
    s.bone(5,phase,()=>s.put('ray',0,0,0,1,1,1,0x10316e,MAT.RAY))
    for(const d of [-1,1]){
      s.put('cephalicFin',0,0,0,1,1,d,0x4b98ae,ICE)
      s.put('oval',13,-1,8.9*d,3,2.16,1.8,navy)
      s.dot(14,-1.21,d*10.2,1.13,0xffb734,GEM)
      for(let i=0;i<4;i++)s.ball(2.5+i*2.7,3.41,d*5,.5,.67,3.2,dark,0,.3)
    }
    s.put('fin',-15,-3,0,11,8,2,navy,0,0,PI)
    s.tube('whip'+j,[[-15,0,0,1.51],[-28,1.4,0,.97],[-45,1+2.5*sin(phase-1.1),1,.66],
      [-58,2+4*sin(phase-1.95),4+4*bank,.46],[-71,4+5*sin(phase-2.9),8+12*bank,.04]],navy,0,6,4)
  }
  const medusa=new S.Model('bellJelly')
  medusa.grid(40,13,(u,v)=>{
    const a=u*tau,r=sin(1.76*v)*17*(1+.032*cos(8*a))
    return [[r*cos(a),-2.6-18*cos(1.76*v)+v*v*1.6*sin(8*a),r*sin(a)],v?null:[0,1,0]]
  },false,false,'start')
  medusa.outline=[[-17,0],[-15,-12],[-7,-19],[0,-21],[7,-19],[15,-12],[17,0]]
  // All the fine tentacles share one skinned draw, including the pleated
  // oral arms. The upper ring is tucked inside the pulsing bell. Each
  // strand occupies a separate UV tile so its whole cross-section gets
  // one displacement even where the tip is thinner than a pixel.
  const fringe=new S.Model('fringe')
  for(let j=0;j<10;j++){
    const a=tau*j/10,h=26+hash(j+14)*31
    fringe.grid(4,10,(u,v)=>{
      const r=(.27+.46*hash(j+92))*(1-.81*v),l=14.6-v*5
      return [[cos(a)*l+r*cos(tau*u)+1.4*v*cos(v*7+j),-3+h*v,l*sin(a)+r*sin(tau*u)],null,2+2*j+u,v]
    })
  }
  for(let j=0;j<4;j++){
    const a=tau*j/4
    fringe.grid(8,22,(u,v)=>{
      const b=2.1*sin(v*24+j)*(1-v*.73),r=(2.61+.4*cos(3*tau*u+v*18+j))*(1-.85*v)
      return [[6*cos(a)+r*cos(a+tau*u)+b,-5+v*(36+7*hash(j+4)),
        6*sin(a)+r*sin(a+tau*u)+cos(v*24+j)*1.7],null,22+2*j+u,v]
    })
  }
  fringe.outline=[[-13,-2],[-8,32],[-6,24],[-3,46],[2,30],[5,44],[8,27],[11,37],[13,-2]]
  function jellyPath(t,i=6){
    // Expel water while the bell contracts, coast as it fills. Integrate
    // whole pulses as well as this stroke so slow and fast bells never
    // fall back down at the boundary of an animation cycle.
    const r=hash(i+77),hz=.39+.24*hash(i+46)
    const cycle=hz*t+hash(i+27),stroke=mod(cycle,1),phase=tau*stroke+PI*.5
    const push=glide(.071,.57,stroke,.36)-stroke
    const distance=(21+r*22)*(t+.68*push/hz)
    const y=mod(36+i*161-distance,587)-123
    const drift=hash(23+i)*2-1,bend=glide(364,123,y)-.52*glide(179,-26,y)
    const x=mod(160+hash(i+404)*825,825)-93+drift*(41*bend-19)+4*push
    return {x,y,r,phase,pitch:drift*(.29*pulse(113,339,y)-.15*pulse(-22,133,y))+.057*cos(phase)}
  }
  function jelly(s,a,col){
    const k=1+.132*sin(a)
    s.bone(6,a,()=>{
      s.put('bellJelly',0,0,0,1,1,1,col,MAT.MEDUSA)
      s.put('fringe',0,0,0,1,1,1,col,MAT.MEDUSA)
    })
    s.light(0,-8,-19,38,33,col,.31)
    s.ring(0,-1,0,16*k,1.13,tint(col,0xfffaff,.61),LAMP,PI/2)
    s.glow(0,5,0,13,col,.39)
  }
  const bronze=0xeab04e,brass=0xffd76b,trim=0x253557
  S.form('bathyscaphe',[[-52,0,.1,.1],[-49,0,7,6],[-37,0,13,12],[-27,0,18,17],
    [-10,0,23,22],[11,0,25,24],[23,.5,24,23],[28,.3,21.8,20.8],[31,0,21.5,20.5],[32,0,.5,.5]],30)
  S.form('subDome',[[30,0,21,20],[34,.18,20,19],[39,.5,18,17],[44,.8,14,13],[48,1,8,8],[49.5,1,.1,.1]],32)
  S.lathe('shaftGuard',[[-3.2,17.5],[-3.2,18.1],[3.2,18.1],[3.2,17.5],[-3.2,17.5]],20)
  sweep('subPipe',[[-47,3,8,1.5],[-37,12,14,1.48],[-19,17,15,1.47],[4,20,18,1.47],[22,18,14,1.33],[28,12,11,1.34]],10,3)
  S.lathe('subBrace',[[-2,1],[-1.2,1.08],[.2,1.08],[2.2,1],[2.2,.87],[0,.86],[-2,.9],[-2,1]],24)
  function subPath(e){
    // Coast into a ballast stop. Dip the bow for a scan, spool up the
    // impeller and clear the wreck before easing back on course.
    const stop=glide(4.28,6.37,e,.4),escape=glide(7.15,10.3,e,.34)
    const x=-256+118*e-148*stop+80*escape
    const y=170-66*glide(.8,3.47,e)+56*glide(3.52,5.58,e)+
      8*glide(5.49,6.43,e)-96*glide(6.38,8.93,e)+52*glide(9.4,11.6,e)
    const pitch=-.16*pulse(.5,3.34,e)+.21*pulse(3.22,5.7,e)-
      .29*pulse(6.08,9.14,e)+.16*pulse(9.38,11.62,e)
    const scan=pulse(3.83,6.76,e),beam=.09+.66*glide(4,5.39,e)-.88*glide(5.44,6.52,e)+.46*escape
    return {x,y,pitch,scan,beam}
  }
  function sub(s,w){
    const {egg:e,t}=w
    if(e<0||e>12)return
    const {x,y,pitch,scan,beam:a}=subPath(e)
    s.at(x,y,227,()=>{
      s.put('bathyscaphe',0,0,0,1,1,1,sun,MAT.HULL,0,0,0,11)
      // A rounded glass bow, protective ribs and a watertight hatch.
      s.put('subDome',0,0,0,1,1,1,0x136e93,GLASS)
      for(const [x,r] of [[-41,11],[-24,18.4],[26,23],[31,22]])s.ring(x,0,0,r,1.26,trim,METAL,0,PI/2)
      s.ring(28,-.31,0,22.34,1.59,brass,MAT.ALLOY,0,PI/2)
      s.cut(-10,-22,0,23,12,17,sun,MAT.HULL)
      s.disc(-9,-28,0,10,3,trim,GRATE,PI/2)
      s.disc(-9,-30,0,8,2.3,bronze,GOLD,PI/2)
      s.rod([-10,-29,0],[-10,-43,0],2.6,trim,METAL,'drum')
      for(let a=0;a<3;a++)s.ring(-10,-41+a*4,0,2.8,.8,brass,GOLD,PI/2)
      s.group(-10,-43,0,()=>{
        s.rod([-3,0,0],[8,0,0],3.86,sun,GOLD,'drum')
        s.disc(8,0,0,4.6,2.5,trim,METAL,0,PI/2)
        s.ball(9.3,0,0,1.83,3.4,3.4,light,GLASS)
      },0,.27+.78*scan+.12*sin(t*1.8))
      s.rod([-32,-10,0],[-34,-36,0],1.16,trim,METAL,'taper')
      s.dot(-34,-36,0,1.82,coral,LAMP)
      s.glow(-34,-36,0,9,coral,.42+.39*cos(8*t))
      for(let d of [-1,1]){
        s.put('subPipe',0,0,0,1,1,d,bronze,MAT.ALLOY)
        s.cut(-30,2,d*14,27,12,8,0xdd512a,METAL)
        for(let j=-1;j<=1;j++)s.cut(-30+j*6,2,d*18.1,2.9,7.5,2.1,navy,GRATE,-.14)
        s.put('wing',-31,4,d*21,19,2,18,0xffa218,METAL,0,.23*d)
        s.dot(-36,3,30*d,1.44,d>0?coral:light,LAMP)
        s.rod([-23,20,d*13],[33,20,d*13],2,trim,METAL,'drum')
        s.rod([33,20,d*13],[34,13,d*13],2,trim,METAL)
      }
      s.disc(6,-2,-22,16.8,5,trim,METAL)
      s.disc(6,-2,-25.3,14.9,2,navy,GLASS)
      s.put('subBrace',6,-2,-29,15.5,15.5,2,bronze,MAT.ALLOY)
      s.ring(6,-2,-32,14,.81,brass,GOLD)
      for(let i=0;i<12;i++)s.dot(6+15.37*cos(tau*i/12),-2+15.37*sin(tau*i/12),-33,.77,trim,METAL)
      s.cut(6,7,-28,19,5.5,5,0x533546,MAT.LEATHER)
      s.group(6,6.7,-26,()=>S.cat(s,t,0xffa639),0,.14,0,.87)
      s.ring(6,7.6,-31.9,3.62,.67,trim,METAL,.47)
      s.dot(6,7.23,-32.5,1.39,bronze,GOLD)
      s.box(6,7.6,-32,7,.66,1,bronze,METAL)
      s.put('fin',-42,0,0,17,45,4,0xf36f17,METAL)
      // The sealed bearing stops short of the rotor. Only its spindle
      // enters the brass impeller, leaving daylight around the blade roots.
      s.rod([-41,0,0],[-51.6,0,0],4.86,trim,METAL,'drum')
      s.disc(-51.3,0,0,4.23,2.1,brass,MAT.ALLOY,0,PI/2)
      s.rod([-50,0,0],[-58.7,0,0],1.6,0x8294bf,METAL,'drum')
      s.put('shaftGuard',-58,0,0,1,1,1,trim,METAL,0,PI/2)
      for(const i of [-1,1]){
        s.ring(-58+i*3,0,0,17.7,1.33,bronze,GOLD,0,PI/2)
        s.rod([-45,6*i,0],[-54,17.7*i,0],1.34,trim,METAL)
      }
      S.fan(s,e*6.3+(x+256)*.085,-58,0,0,16.7,sun,5,0,PI/2)
      s.group(42,8,-12,()=>{
        s.put('orb',0,0,0,7,6.8,6.7,trim,METAL)
        s.disc(4,0,0,5.7,4,bronze,GOLD,0,PI/2)
        s.put('oval',6,0,0,2.7,5.3,5.3,ivory,LAMP)
      },0,0,a)
      s.light(42+113*cos(a),8+113*sin(a),-12,68,107,0xfff077,.62,a-PI*.5,2)
      s.flare(42+7*cos(a),8+7*sin(a),-18,27,0xffbb42,.82)
      s.illuminate(46,8,-21,152,0xffcc4c,1.26,.66)
      s.illuminate(42+139*cos(a),8+139*sin(a),-31,113,0xffeeb2,.52,.21)
    },1.12,.07-.14*scan,.16+.19*scan,pitch)
    // Leave a trail where the propeller was. Old bubbles neither turn
    // with the boat nor freeze beside the hull on a ballast stop.
    for(let i=0;i<(w.low?9:18);i++){
      const k=mod(e*1.38+hash(i),1),r=1.71+3.68*hash(i+88)
      const a=subPath(e-k/1.38),x=a.x-69*cos(a.pitch)-33*k
      const y=a.y-69*sin(a.pitch)-k*k*48+sin(i+e*5)*6
      s.at(x,y,227,()=>s.light(0,0,0,r,r,light,.78*smooth(1,.64,k),0,1))
    }
  }

  S.lathe('seabedVent',[[-.5,1],[-.27,.79],[-.22,.88],[-.1,.61],[.14,.51],
    [.2,.53],[.31,.4],[.45,.41],[.5,.32],[.5,.24],[.38,.23],[.29,.05]],13)
  function vent(s,t,i){
    s.put('seabedVent',0,56,0,44,44,112,0x16465a,ROCK,PI/2,.21*i,0,i)
    for(const d of [-1,1]){
      const x=d*26,h=19+23*hash(i*8+d)
      s.put('seabedVent',x,h+32,0,22,22,64,0x0e2c51,ROCK,PI/2,0,d*.16,i+d)
      for(let j=0;j<3;j++)s.put('pebble',d*(11+8*j),h+19+j*8,-23,14,12,13,0x1e556a,ROCK,0,i,j)
    }
    s.disc(0,.5,0,11,1,light,LAMP,PI/2)
    for(let j=0;j<12;j++){
      const u=mod(t*.43+hash(j*14+i),1)
      const r=1.76+1.4*hash(i+j)
      s.light((5+u*9)*sin(t*1.51+j),-97*u,-4,r,r,light,sin(u*PI),0,1)
    }
    S.smoke(s,t+i,0,0,0,1.53,0x14848a,.24,i)
    s.glow(0,0,0,82,light,.43)
  }
  S.lathe('guideRoller',[[-.56,.2],[-.5,.84],[-.36,1],[-.19,.77],[.19,.77],
    [.36,1],[.5,.84],[.56,.2]],14)
  // The old lift ran past a 25 m marker every 104 units at 85 units/s.
  // Keep the first 75 m plate as our datum. Camera motion, the accelerated
  // route after a KO, and reduced background motion cannot move the gauge.
  S.hadalDepth=seconds=>75+max(0,seconds)*85*25/104
  const segments=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
  function sounder(s,w,d){
    const depth=S.hadalDepth(w.sec),digits=String(Math.floor(depth))
    // Clamped to each guide above the head of a standing fighter, with
    // two inward-facing repeats so one always stays in the combat camera.
    s.cut(0,-74,-9,24,32,16,trim,METAL)
    for(const h of [-1,1]){
      s.cut(0,-74+14*h,-11,23,3,14,bronze,MAT.ALLOY)
      s.rod([0,-74+24*h,-8],[-d*34,-74+8*h,-13],2.3,trim,METAL)
      s.rod([0,-74+24*h,-8],[-d*11,-74+19*h,-10],1.4,bronze,MAT.ALLOY)
    }
    s.group(-d*28,-74,-19,()=>{
      s.cut(0,0,0,68,26,8,trim,METAL)
      s.cut(0,0,-3,65,23,5,bronze,MAT.ALLOY)
      s.cut(0,0,-5,62,20,3,0x031126,METAL)
      for(const h of [-1,1]){
        s.box(h*29,0,-6.5,1,14,1,teal,METAL)
        for(const v of [-1,1])s.disc(h*31,v*9,-5.6,.91,.73,navy,METAL)
      }
      // The down chevrons chase with each ten metres of cable paid out.
      for(let i=0;i<3;i++){
        const y=-6+i*4,lit=.44+.89*smooth(.35,0,abs(mod(depth*.1-i/3+.5,1)-.5))
        for(const h of [-1,1])s.box(-23+h*1.77,y,-6.91,4.3,1.66,.54,brass,LAMP,-h*.54,0,0,lit)
      }
      // Backlit seven-segment numerals. Keep the decimal places aligned
      // and fit long training runs without wrapping the display.
      const step=min(8.4,34/digits.length)
      for(let i=0;i<digits.length;i++){
        const bits=segments[digits[i]],x=16-step*(digits.length-i-.5)
        for(let j=0;j<7;j++){
          if(!(bits&(1<<j)))continue
          const bar=j%3===0
          const dx=bar?0:j<3?.33:-.33,dy=j===6?0:j===0?-2:j===3?2:j===1||j===5?-1:1
          s.box(x+step*dx,dy*2.63,-6.94,step*(bar?.65:.17),bar?1.49:4.92,.46,0xa7fffa,LAMP)
        }
      }
      s.line([[18,6,-7],[18,.7,-7],[20,-.13,-7],[21.5,.71,-7],[21.5,6,-7]],.81,light,LAMP)
      s.line([[21.5,.71,-7],[23,-.13,-7],[25,.71,-7],[25,6,-7]],.81,light,LAMP)
    })
  }
  function cables(s,w){
    const {t,low}=w
    for(let d of [-1,1]){
      s.at(320+292*d,174,193,()=>{
        s.box(0,0,0,12,663,13,navy,GRATE)
        for(let j of [-1,1]){
          s.rod([j*7,-331,-5],[j*7,279,-5],2.49,0x426383,MAT.CABLE,'drum')
          s.rod([j*4.8,-331,-4],[j*4.8,279,-4],.71,teal,METAL)
        }
        for(let i=-11;i<=12;i++){
          const y=i*21-mod(77*t,21)
          s.cut(0,y,0,17,3.5,15,0x576a78,METAL)
          s.box(0,y-6,-7,1.83,5.91,2.11,light,LAMP,0,0,0,.64)
          for(const k of [-1,1])s.put('bar',k*5,y,-7.56,1,1,1,bronze,METAL)
        }
        for(let i=-3;i<=1;i++){
          const a=mod(t*77,139),y=198+139*i-a
          s.cut(0,y,-3,22,14,16,0x213758,METAL)
          s.box(0,y,-11,16,5,3,0xffa13f,MAT.STRIPE)
          for(const side of [-1,1])s.cut(side*9.71,y,-10,3.32,9,4,bronze,METAL)
        }
        sounder(s,w,d)
        // Both bearings enclose the moving rail. The floodlight shares
        // its hinge with the cone of scattered light in the water.
        s.cut(0,91,-9,32,32,17,trim,METAL)
        s.cut(0,92,-17,25,15,4,0x273655,GRATE)
        for(const side of [-1,1])for(const row of [-1,1]){
          const x=13*side,y=91+8*row
          s.put('guideRoller',x,y,-13,5,5,14,0x586386,METAL,0,0,-side*t*15.4)
          s.ring(x,y,-20,3,.94,bronze,MAT.ALLOY)
          s.put('bar',x,y,-20,1.86,1.86,2,navy,METAL,0,0,side*t*15.4)
        }
        const tilt=d*(.46+.32*sin(t*.77))
        s.group(0,82,-17,()=>{
          s.disc(0,0,0,7,11,0x9eaab1,METAL)
          s.disc(0,0,-6,4.75,4,navy,GRATE)
          s.rod([0,0,0],[0,-12,0],5.23,bronze,METAL,'drum')
          s.disc(0,-11,0,12,9,trim,METAL,PI/2)
          s.ring(0,-15,0,11.4,1.29,bronze,MAT.ALLOY,PI/2)
          s.put('oval',0,-16,0,11.73,3.38,11.73,light,LAMP)
          s.glow(0,-17,-7,34,light,.74)
          s.light(0,-122,0,66,111,light,.61,-tilt+PI,2)
        },0,0,-tilt)
      },1,0,0,0,.61,.76)
    }
    for(let i=0;i<(low?23:97);i++){
      const a=hash(i),r=a*a*4.41+.61
      const x=mod(hash(i*17)*792+13*sin(i+t*1.7),770)-65,y=354-mod(hash(i+91)*427+t*(26+53*a),418)
      s.at(x,y,121+hash(11+i)*1717,()=>s.light(0,0,0,r,r,light,.76,0,1))
    }
  }
  S.hadalPaths={shark:sharkPath,angler:anglerPath,ray:rayPath,shoal:shoalPath,jelly:jellyPath,sub:subPath}
  S.scenes[5]=(s,w)=>{
    const {change:q,t,age,travel,reveal:b}=w
    const deep=smooth(.19,.83,q),fog=sin(PI*q)**2
    w.lighting(tint(0x8bf9f5,0x617fe6,deep),tint(0x3b85ba,0x6046b3,deep),tint(0x125893,0x561e7c,deep),
      tint(tint(tint(0x05649a,0x0d174e,deep),0x033a56,b),0x06143a,fog),.00051+.00093*fog,
      [.54,-.84,-.28],[362-w.pan*.088,-83],.34)
    if(w.leg<.96)ruins(s,w)
    if(w.leg>.08&&w.late<5.57)wreck(s,w)
    for(let i=0;i<11;i++){
      const x=-81+hash(i+8)*884+sin(t*.7+i)*24
      s.at(x,104,622+132*i,()=>s.light(0,0,0,36+hash(i)*63,211,light,(1-q)*(.29+.064*sin(t*1.6+i)),.24+.19*sin(i+t*.19),11,i))
    }
    for(let i=0;i<3;i++){
      const a=rayPath(t,i)
      s.at(a.x,a.y,a.z,()=>s.group(0,0,0,()=>manta(s,a,i),0,0,0,-1,1,1),a.scale,a.roll,a.yaw,a.pitch)
    }
    const predator=travel>=0&&w.late<4.1?anglerPath(travel,w.late):null
    school(s,w,false,predator)
    if(w.leg<.87)S.swimmer(s,w,lag=>sharkPath(t-lag,w.leg-lag/(12*w.motion)),true)
    ledges(s,w)
    if(q>.08)for(let i=0;i<(w.low?6:14);i++){
      const {x,y,r,phase,pitch}=jellyPath(t,i)
      s.at(x,y,632+(1-r)*831+432*b,()=>jelly(s,phase,i%3?pink:light),(.34+r*.61)*smooth(.08,.42,q)*(1-b*.42),0,0,pitch)
    }
    if(predator){
      const {x,y,roll,yaw,pitch,flee}=predator
      if(x> -313&&x<1038)s.radiance(smooth(1,.36,flee),()=>s.at(x,y,383,()=>{
        s.group(0,0,0,()=>S.angler(s,t,predator),0,0,0,-1,1,1)
      },1.07,roll,yaw,pitch))
    }
    if(b>0){
      for(let i=0;i<6;i++){
        const x=28+i*114+24*(hash(i+77)-.5)
        const arrive=S.glide(.075*i,4.22+.13*i,w.late,.32)
        s.radiance(smooth(0,.61,arrive),()=>s.at(x,446-arrive*238+43*sin(i*5),1603,()=>{
          vent(s,t,i)
        }))
      }
      S.leviathan(s,w)
    }
    school(s,w,true)
    // The searchlight and the bubble trail can cross the edge of the
    // screen a full second before or after the hull itself.
    s.radiance(smooth(0,.84,w.egg)*smooth(12,11.31,w.egg),()=>sub(s,w))
    cables(s,w)
  }
})(globalThis.Riot.Sets)
