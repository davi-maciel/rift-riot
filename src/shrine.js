// Mt. Tsukiyo. The roof, shrine, spirit animals, petals and lanterns
// are all built and animated in the same space as the rail they land on.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft,prism}=S
  const {sin,cos,abs,PI,min,max,sqrt}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,LEATHER,ROOF,ROCK,LEAF,GEM,SCALE}=MAT
  const ink=0x150f2e,red=0xd52826,deep=0x772038,gold=0xf4ae47,fire=0xff7827
  const ivory=0xffeee4,ice=0x7bdcff
  S.skies[1]=`
    vec3 sky1(vec2 p){
      vec2 d=p-source.xy;
      float r=length(d)/84.;
      // One passage across the lunar disc. At totality the shadow rests
      // over the moon, then continues out through the opposite limb.
      float transit=illumination.x;
      float eclipse=1.-abs(transit);
      float f=ramp(.0,218.,p.y);
      vec3 low=mix(rgb(0x337adb),rgb(0xc54a67),eclipse);
      vec3 c=palette(f,rgb(0x07032d),rgb(0x172273),low);
      c+=milky(p)*(.87+.34*eclipse);
      vec3 light=mix(vec3(.31,.44,1.),vec3(1.,.21,.16),eclipse);
      c+=light*(.32*bell(r*.95)+.55*bell((r-1.)*4.7));
      c+=light*.34*bell((r-1.19)*58.);
      c+=.14*light*bell((r-1.23)*124.);
      float a=atan(d.y,d.x);
      c+=light*(.11+.07*cos(a*125.-time*.32))*bell((r-1.17)*14.);
      if(r<1.02){
        float z=sqrt(max(0.,1.-r*r));
        vec2 uv=vec2(atan(d.x/84.,z),asin(clamp(d.y/84.,-1.,1.)));
        vec2 tc=uv*3.1+noise2(uv*14.)*.31+vec2(-time*.003,0.);
        float noise=fbm(tc)+.34*fbm(tc*8.4)+.09*n2(uv*140.);
        vec3 disk=mix(rgb(0x839ef7),vec3(1.21,1.18,1.13),smoothstep(.48,.84,noise));
        disk+=vec3(.34,.86,.83)*pow(1.-z,3.);
        vec2 mask=d/84.-vec2(2.02,-.12)*transit;
        float cover=1.-smoothstep(.81,.975,length(mask));
        vec3 lava=palette(sat(.36*r+.76*noise),rgb(0x1e0931),rgb(0x710e23),rgb(0xf33710));
        disk=mix(disk,lava*(.72+.29*r),cover);
        disk+=light*1.12*bell((r-1.)*57.);
        c=mix(c,disk,1.-smoothstep(.998,1.009,r));
      }
      if(r<1.51){
        float x=transit*1.012;
        vec2 edge=vec2(x,-sqrt(max(0.,1.-x*x)));
        vec2 glint=d-84.*mat2(.998,-.059,.059,.998)*edge;
        float shine=ramp(.04,.3,abs(x))*ramp(1.,.71,abs(x))*(1.-.64*reduced);
        c+=shine*vec3(1.,.71,.34)*(bell(length(glint)*.112)
          +1.5*bell(length(glint*vec2(.065,1.29))));
      }
      vec2 u=p+vec2(cam.x*.036-time*2.,-cam.y*.064);
      vec2 v=vec2(u.x*.008,(u.y+u.x*.21+9.*sin(p.x*.021))*.067);
      float n=fbm(v+.41*noise2(v*1.4));
      vec3 shade=mix(rgb(0x1e1c65),rgb(0x552345),eclipse);
      float silk=smoothstep(.57,.8,n)*ramp(.75,1.06,r);
      c=mix(c,mix(shade,light,sat(.5+1.7*(n-.6))),silk);
      c+=light*bell((n-.66)*52.)*silk*.41;
      vec2 peak=p+vec2(cam.x*.07,-.11*cam.y);
      float x=peak.x-363.;
      float h=86.+pow(max(0.,abs(x)-7.)*.027,1.07)*26.+12.*ridge(x,2.)+3.*n2(vec2(x*.227,5.));
      float y=peak.y-h;
      if(y>0.){
        float grit=fbm(vec2((x-.51*sign(x)*y)*.28,peak.y*.069));
        float snow=ramp(32.,6.,y+61.*(grit-.43));
        vec3 rock=mix(rgb(0x222f72),rgb(0x4459a2),grit);
        c=mix(c,mix(rock,vec3(.72,.8,1.)*(.57+.53*grit),snow),.83*ramp(0.,2.,y));
      }
      c=mountains(c,p,mix(rgb(0x343577),rgb(0x88263e),eclipse),light,185.,82.,15.,.11);
      c=mountains(c,p,rgb(0x192460),rgb(0x5756aa),203.,93.,382.,.18);
      c+=light*(.27*bell((p.y-192.)/22.))*fbm(p*vec2(.021,.062)+vec2(time*.23,0.));
      c+=dust(p,vec3(.66,.52,.86),.68);
      return c;
    }
  `
  // A hip roof with an upward curve at the corners and upturned eaves.
  const roof=(u,v)=>{
    const x=2*u-1
    return [x*(.5-.425*v),-(v**1.37)-.45*Math.abs(x)**4*(1-v),.5-.425*v]
  }
  const eave=new S.Model('eave')
  eave.grid(25,8,(u,v)=>[roof(u,v)])
  eave.outline=[[-.5,-.45],[-.075,-1],[.075,-1],[.5,-.45],[0,0]]
  S.sweep('ridge',Array.from({length:7},(_,i)=>[...roof(0,i/6),.016]),7,2)
  S.lathe('sorin',[[-4,3],[0,4.1],[4,6.36],[8,4.13],[14,2.4],[21,1.4],[29,1],[36,.44],[40,.14]],12)
  function hall(s,x,y,z,floors,size,seed=0){
    s.group(x,y,z,()=>{
      for(let j=0;j<floors;j++){
        const a=-36*j,width=94-10*j,r=width*.5
        const span=width*.62
        s.cut(0,a-15,0,span,29,span,deep,WOOD)
        s.cut(0,a-16,0,span+1,14,span+1,j%2?0xff5020:0xffa427,LAMP,0,0,0,1.13)
        for(let k=0;k<4;k++){
          s.group(0,a,0,()=>{
            const d=-span*.52
            if(k!==2)for(let i=-3;i<=3;i++)s.box(i*span/6,-16,d,2.5,24,3,i%3?ink:red,WOOD)
            if(k!==2)for(let i=0;i<3;i++)s.box(0,-10-i*5,d,span,.89,2,ink,WOOD)
            s.cut(0,-3,d-2,span+13,3,7,red,WOOD)
            s.cut(0,-7,d-4,span+11,1.8,2,gold,GOLD)
            s.cut(0,-26,d,span+12,5,7,deep,WOOD)
            s.cut(0,-28,d-1,span+16,1.7,7,gold,GOLD)
            s.put('eave',0,-25,0,width,17,width,0x233765,MAT.SLATE,0,PI,0,j)
            s.put('ridge',0,-25.57,0,width,17,width,0x836263,MAT.ALLOY,0,PI)
            if(k!==2)for(let j=-1;j<=1;j++){
              s.cut(span*j*.41,-23,d-1,6,7,6,red,WOOD)
              s.rod([span*j*.41,-20,d],[span*j*.41,-25,-r],1.36,gold,METAL)
            }
            const points=[]
            for(let n=0;n<=8;n++){
              const [xx,yy]=roof(n/8,0)
              points.push([xx*width,-25+yy*17,-r])
            }
            if(k!==2)s.line(points,1.59,ink,METAL)
            if(k!==2)s.line(points.map(([x,y,z])=>[x,y+.75,z-.66]),.52,gold,GOLD)
            const tip=[r,-33,-r]
            s.rod(tip,[r+3,-39,-r-3],1.54,gold,GOLD,'tip')
            s.dot(...tip,1.98,fire,LAMP)
            if(k<2){
              s.glow(r,-33,-r-5,13,fire,.61)
              s.light(0,-16,d-4,span*.86,16,0xff701c,.51)
            }
          },0,k*PI/2)
        }
      }
      const top=-36*floors
      s.put('sorin',0,top,0,1,1,1,gold,MAT.ALLOY,PI/2)
      for(let j=0;j<7;j++)s.disc(0,top-8-j*3,0,6-j*.69,1.54,gold,GOLD,PI/2)
      s.flare(0,top-41,0,10,0xff9944,.94)
    },0,.25+seed*.136,0,size)
  }
  // A lantern and a pair of paws travel with each pilgrim. The feet
  // follow the same faceted bridge arch that is visible below the rail.
  function crossing(s,t,i){
    // Shorter steps climbing an arch, then a quicker descent. Derive
    // the stride from distance as the pace changes so the feet still plant.
    const start=i*28+2.8*sin(2.51*i),arch=mod(start+14*t,84)
    const walked=14*t-(3+2.5*hash(i+21))*smooth(0,39,arch)*smooth(84,42,arch)
    const x=mod(start+walked,336)-168
    const path=a=>{
      const u=mod(a,84)/7,k=Math.floor(u)
      return -30-11*mix(sin(PI*k/12),sin(PI*(k+1)/12),u-k)
    }
    const pace=7.3+.98*hash(i+44),step=walked*pace/14+i*2.26,bob=.48*sin(step)**2,y=path(x)
    const c=i%3?0x161536:0x4f1a41
    // Pass behind the end pillars before wrapping to the other bank.
    const k=1.49*smooth(168,158,abs(x))
    if(k<.01)return
    s.group(x,y,-16,()=>{
      for(const d of [-1,1]){
        // Linear stance cancels the travel of the body. Match its
        // velocity at toe-off and landing with a cubic recovery.
        const u=mod(step/PI+(d===1?1:0),2),lift=u<1?sin(PI*u)**2:0
        const foot=(u<1?2*u*u*(3-2*u)-u-.5:1.5-u)*14*PI/(pace*1.49)
        s.rod([0,-3.31-bob,0],[foot,(path(x+foot*k)-y)/k-.98*lift,0],.94,ink)
        s.rod([d*1.64,-11-bob,0],[d*3.3,-15-bob,0],1.32,ink,WOOD,'tip')
      }
      s.ball(0,-5.72-bob,0,2.76,4.44,2.31,c,LEATHER,-.11)
      s.ball(.36,-10.2-bob,0,3.23,2.91,2.24,ink)
      s.dot(2.29,-10.63-bob,-1.78,.58,ivory,LAMP)
      const swing=.73*sin(step*.5),tip=[6.6+swing,-16.1-bob,-3.4]
      s.line([[0,-7-bob,0],[2.7,-9-bob,-2],tip],.78,deep,WOOD)
      s.line([[-1,-4-bob,0],[-4,-4.1,0],[-6,-6.4+sin(step),0]],.84,c)
      s.put('paper',tip[0],tip[1]+3.84,tip[2],2.17,2.94,2.11,i%2?fire:0xffbd62,MAT.PAPER)
      s.disc(tip[0],tip[1]+.43,tip[2],1.54,1.71,ink,METAL,PI/2)
      s.disc(tip[0],tip[1]+7.22,tip[2],1.37,1.48,ink,METAL,PI/2)
      s.glow(tip[0],tip[1]+3.84,-12,7.4,fire,.54)
    },0,0,0,k)
  }
  function pilgrimage(s,w){
    const {t,change:q}=w
    s.at(175,211,2307,()=>{
      for(let i=0;i<78;i++){
        const x=i*5-201,h=17+hash(i)*26+13*cos(x*.062)
        s.rod([x,23,0],[x,-h,0],9,tint(0x080d2a,0x241948,hash(i+1)),LEAF,'tip')
        if(i%3===0)for(let j=0;j<2;j++){
          const y=-h*.5-j*9
          s.rod([x,y+12,0],[x,y-13,0],11-j*2.9,0x1c183f,LEAF,'tip')
        }
      }
      for(let i=-2;i<=2;i++){
        const x=i*84
        s.cut(x,-15,-28,6,69,6,red,WOOD)
        s.cut(x,-49,-28,11,5,9,gold,GOLD)
        s.dot(x,-53,-28,2.4,fire,LAMP)
        s.glow(x,-53,-33,15,fire,.6)
        if(i===2)continue
        const point=k=>[x+k*7,-35-11*sin(PI*k/12),-24]
        s.rod([x,-21,-24],[x+84,-21,-24],2.6,red,WOOD)
        for(let j=0;j<4;j++){
          const a=PI*j/4,b=PI*(j+1)/4
          s.rod([x+42+40*cos(a),-2-17*sin(a),-25],[x+42+40*cos(b),-2-17*sin(b),-25],1.94,red,WOOD)
        }
        for(let k=0;k<12;k++){
          const p=point(k),b=point(k+1)
          s.rod([p[0],p[1]+6.29,-16],[b[0],b[1]+6.29,-16],1.46,deep,WOOD)
          s.rod([p[0],p[1]+6.29,-16],[p[0],p[1]+6.29,-24],1.47,red,WOOD)
          s.rod(p,b,2,red,WOOD)
          s.rod([p[0],p[1]-6,-24],[b[0],b[1]-6,-24],.82,gold,GOLD)
          s.box(p[0],p[1]-3,-25,1,7,1.6,red)
          s.rod([p[0],p[1]+2,-24],[p[0],-21,-24],1.35,deep,WOOD)
        }
      }
      for(let i=0;i<12;i++)crossing(s,t,i)
      for(let i=0;i<14;i++)s.light(32*i-215,1+6*cos(i+t*.74),-49,73,21,i%3?ice:0x7746ff,.39,0,8,i)
    })
    s.at(492,184,1950,()=>{
      hall(s,6,-46,24,4,.63)
      hall(s,-74,-13,-34,3,.46,1)
      hall(s,95,-27,-21,3,.52,2)
      hall(s,164,21,-35,2,.48,2)
      for(let i=0;i<16;i++){
        const x=-161+24*i,u=hash(i+83),y=-34+.31*abs(x)-26*u
        s.put('rock',x,y+82,-21,42,84,51,tint(0x10204e,0x4b3778,u),ROCK,.2*u,0,.06,i)
        for(let j=0;j<3;j++)s.put('bush',x+j*12-8,y+7+10*hash(21*i+j),-53,21,12,18,j?0x273468:0x8d2d62,LEAF,0,0,.12*j,i)
      }
      for(let i=0;i<8;i++){
        const x=-98+i*42,y=-20+.27*abs(x)
        s.cut(x,y,-51,43,5,16,red,WOOD,-.26*(i<2?1:-1))
        s.rod([x,y,-55],[x,y+22,-55],2.74,deep,WOOD)
        for(const d of [-1,1])s.rod([x,y+12,-55],[x+15*d,y+3,-55],1.6,0x762637,WOOD)
        s.dot(x,y-4,-55,2.5,0xff9253,LAMP)
        s.glow(x,y-4,-59,11,0xff7336,.8)
      }
    })
    s.at(320,140,1082,()=>{
      for(let i=0;i<17;i++){
        const x=i<5?-390+32*i:42+(i-5)*33
        const u=hash(i*47),y=34-.139*(x-231)-u*18-(i<5?72:0)
        s.put('rock',x,69+y,0,33,82,42,tint(0x0a1a36,0x2c2554,u),ROCK,-.05,0,.05,i)
        for(let j=0;j<4;j++){
          s.put('bush',x+12*j-15,y-11+hash(i*4+j)*7,-12,18,9,16,tint(0x191e4e,0x9d225a,hash(i*9+j)),LEAF,0,0,cos(i)*.28)
        }
        if(i%3===0){
          s.put('pebble',x,y-2,-30,8.29,8.39,8,0x1d1539,ROCK,.13,i)
          s.cut(x,y-7,-32,12,2.6,12,ink,ROCK)
          S.lantern(s,t+i,x,y-13,-32,4)
        }
        if(i%2===0)s.put('pebble',x+11,y+7,-32,18,13,15,0x211d48,ROCK,0,i,.33)
      }
      for(let [x,y,r] of [[-284,39,28],[79,39,22],[98,43,9],[206,26,35],[249,20,9],[308,11,43]]){
        // Slate shelves dip under the stream. Keep the upper lip below
        // its own banks so it reads as a spring even from the far wall.
        const tone=tint(0x40a2e9,0xb554c8,.28*q)
        s.put('rock',x,y+19,-28,r*.76+4,21,23,0x242142,ROCK,.12,0,-.07,x)
        s.cut(x,y+4.4,-42,r+5,8.3,23,0x242043,MAT.SLATE,-.014)
        s.cut(x,y+.39,-38,r,1.55,31,shade(tone,.67),MAT.CASCADE,0,0,0,x*.1)
        for(const d of [-1,1]){
          const bank=x+d*(r*.5+4.8),k=hash(x+21*d)
          s.put('rock',bank,y+4,-42,8,12+6*k,10,0x31244d,ROCK,.16,k,.31*d)
          s.put('pebble',bank+d*2,y-3-k*7,-47,7,3.5+k*4,7,0x352350,MAT.SLATE,.11,d,.19*d)
          s.put('bush',bank+d*3,y-7-k*8,-43,9+4*k,4+k*2,8,tint(0x322052,0x8c325e,k),LEAF)
        }
        S.waterfall(s,t,x,y,-54,r,94-y,tone,x*.1,223,498)
      }
      for(let i=0;i<20;i++)s.light(i*47-421,86+9*sin(i+t*.44),-105,81,19,0x3094ea,.42,0,8,i)
    })
    S.water(s,w,223,0x112457,498)
  }

  // Five folded petals with a split tip. Several can share a twig without
  // hundreds of separately batched spheres or a camera-facing decal.
  const flower=new S.Model('sakura')
  for(let i=0;i<5;i++)flower.grid(4,2,(u,v)=>{
    const a=tau*i/5+(u-.5)*1.49,r=.11+v*(.8+.16*sin(u*tau)**2-.23*abs(u-.5))
    return [[r*cos(a),r*sin(a),-.18*v-.26*abs(u-.5)+.12*sin(PI*v)]]
  },true)
  flower.outline=Array.from({length:10},(_,i)=>[cos(tau*i/10)*(i%2?.55:1),sin(tau*i/10)*(i%2?.55:1)])
  const petal=new S.Model('petal')
  petal.grid(4,4,(u,v)=>{
    const a=2*u-1
    return [[a*sin(v*PI)**.66,-1+2*v,.5*a*a-.42*v*v]]
  })
  petal.outline=[[0,-1],[.78,-.13],[.6,.54],[0,1],[-.6,.54],[-.78,-.13]]
  // The braided cord has three physical strands and a thicker center.
  for(let i=0;i<3;i++){
    const line=[]
    for(let j=0;j<=96;j++){
      const u=j/96,a=2*PI*(i/3+u*13)
      line.push([196*u-98,-53+21*sin(PI*u)+1.08*cos(a),-9+1.17*sin(a),1.04+.59*sin(u*PI)])
    }
    S.sweep('braid'+i,line,6,1)
  }
  const streamer=new S.Model('shide')
  for(let i=0;i<4;i++){
    const x=i%2?3.8:0,y=3.53*i,z=-i*.92
    streamer.face([[x-3,y,z],[x+3,y,z],[x+3.66,y+4,z-1],[x-2.38,y+4,z-1]])
    if(i<3)streamer.face([[1,y+4,z-1],[3,y+4,z-1],[3.17,y+3.54,z-.92],[1.17,y+3.54,z-.92]])
  }
  streamer.outline=[[-3,0],[4,0],[7,14],[-3,14]]
  function shrine(s,w){
    s.at(157,136,596,()=>{
      for(let d of [-1,1]){
        const x=d*115
        s.group(x,0,0,()=>{
          s.rod([0,150,0],[0,-91,0],12.3,red,WOOD,'drum')
          for(let side of [-1,1])s.box(6.5*side,8,-10,1,171,1,0xe96337,WOOD)
          for(let y of [-85,-41,75]){
            s.disc(0,y,0,14.1,16,ink,METAL,PI/2)
            for(let j of [-6,6])s.disc(0,y+j,0,14.4,1.8,gold,GOLD,PI/2)
            s.disc(0,y,-14,5.72,1.4,gold,GOLD)
            s.dot(0,y,-15,3.32,deep,METAL)
          }
          s.disc(0,106,0,16.5,40,0x36203b,METAL,PI/2)
          s.cut(0,119,0,42,24,42,0x19132e,ROCK)
          for(let i=0;i<6;i++)s.ring(0,-36-i*2.8,0,14.41,1.34,0xe6ae5c,MAT.ALLOY,PI/2,0,.02)
          for(const d of [-1,1]){
            s.rod([0,60,0],[d*23,97,0],2.82,deep,WOOD)
            s.put('diamond',d*7,53,-10,4,12,2,gold,MAT.ALLOY,0,-d*.6)
          }
        },0,0,-d*.053)
        s.rod([d*115,-64,0],[d*115,-31,50],4,red,WOOD)
      }
      s.cut(0,-87,0,308,18,21,red,WOOD)
      s.cut(0,-53,0,291,11,14,red,WOOD)
      s.cut(0,-54,0,292,1.93,15,0xeb6536,WOOD)
      s.cut(0,-68,0,14,39,22,red,WOOD)
      s.cut(0,-70,-13.3,28,38,6.4,gold,GOLD)
      s.cut(0,-70,-17.64,25,35,3.82,ink)
      s.ring(0,-70,-20,8.4,1.05,gold,GOLD)
      for(let i=0;i<6;i++){
        const a=tau*i/6
        s.ball(4.1*cos(a),-70+4.1*sin(a),-20,3.34,1.72,1,ivory,GOLD,a)
        s.dot(11.33*cos(a),-70+15.4*sin(a),-19.76,1.01,gold,GOLD)
      }
      for(let i=-11;i<=11;i++){
        const x=i*15,y=-99-14*(i/11)**4,r=-.33*(i/11)**3
        s.box(x,y,0,16.7,11,35,0x1d1736,ROOF,r)
        s.box(x,y+6,0,16.7,2,37,gold,GOLD,r)
        s.box(x,y+10,0,16,7,24,red,WOOD,r)
        s.box(x,y-5,0,16.8,2,23,0x52618c,METAL,r)
      }
      for(let d of [-1,1]){
        s.put('fin',164*d,-117,0,32,26,36,0x302349,ROOF,0,d===1?PI:0,d*.12)
        s.rod([d*145,-115,-19],[d*177,-122,-19],2.3,0x572135,WOOD)
        s.rod([d*166,-118,-19],[d*176,-132,-19],2.41,gold,GOLD,'tip')
        s.dot(d*166,-119,-19,3.2,gold,GOLD)
      }
      for(let i=0;i<3;i++)s.put('braid'+i,0,0,0,1,1,1,[0xc38939,0xf6c364,0xe9993e][i],WOOD)
      for(let j=2;j<=26;j+=4){
        const x=7*j-98,y=-53+21*sin(j*PI/28)
        const a=.23*sin(w.t*2.+j)
        s.group(x,y,-11,()=>{
          s.put('shide',0,3,0,1,1,1,0xffeed7,MAT.LEATHER)
          s.rod([0,0,-1],[0,5,-1],1.81,gold,GOLD)
          s.ring(0,1,0,2.64,.76,0x912c34,WOOD,0,PI/2)
        },a*.55,0,a)
      }
      for(let d of [-1,1]){
        s.rod([d*144,-51,0],[d*144,-21,0],.91,gold,GOLD)
        S.lantern(s,w.t+d,d*144,-13,0,8.5,0xff3f28)
      }
    },1,0,.02,0,.6,.6)
  }
  function blossom(s,w,d){
    const sway=Math.sin(w.t*.72)*1.16
    s.at(320+d*339,27,223,()=>s.group(0,0,0,()=>{
      const bough=[[-180,246,18,26],[-132,188,16,19],[-93,147,12,15],
        [-51,119,13,14],[-25,85,13,12]]
      for(let j=0;j<7;j++)bough.push([j*21,36-12*j+7*cos(j*1.26)+j*sway*.34,
        -7-9*sin(j*.9),10-j*1.49])
      s.tube(d>0?'eastBough':'westBough',bough,0x521934,WOOD,10,3)
      for(let i=0;i<7;i++){
        const end=bough[5+i].slice(0,3),[x,y]=end
        for(let side of [-1,1]){
          const a=side===1?1.83:-.55
          const tx=x+37*cos(a)+2*sway,ty=y+27*sin(a),tz=(i+side)%3===0?-8:15-5*sin(i*2)
          s.rod(end,[tx,ty,tz],4.1-i*.49,0x43172f,WOOD,'taper')
          for(let j=0;j<5;j++){
            const k=hash(i*15+j+d*45)
            const bx=tx+31*cos(j*2.43+i)+sway,by=ty+15*sin(j*2.43+i)+sway
            s.rod([tx,ty,tz],[bx,by,tz-5],1.5,0x251732,WOOD,'taper')
            s.put('bush',bx,by,tz-5,12+10*k,6+10*k,9,tint(0x631235,0xf45488,k),MAT.BLOOM,0,i,k,i+j)
            for(let n=0;n<4;n++){
              const v=n*1.69+i+j,u=hash(n+231*i+11*j+d),r=2.44+u*3.4
              const x=bx+(9+7*k)*cos(v),y=by+(4+8*k)*sin(v),z=tz-15
              s.rod([bx,by,tz-5],[x,y,z],.68,0x753046,WOOD,'taper')
              s.put('sakura',x,y,z,r,r,r,tint(0xff648f,0xffe4dc,u),MAT.FUR,.74*cos(v),.73*sin(v),v)
              if(n%2===0)s.dot(x,y,z-.7,1.14,gold,GOLD)
            }
          }
        }
      }
      // Lash the rope to the branch itself. Its suspension point follows
      // the swaying spline, and the weight hangs below the brass eye.
      const [x,y,z,r]=bough[8]
      s.ring(x,y,z,r,.88,gold,GOLD,0,PI/2)
      s.ring(x,y+r+1.4,z,1.85,.7,gold,GOLD)
      const t=w.t+d,swing=.088*sin(t*1.4),len=85-r-3
      s.group(x,y+r+3,z,()=>{
        s.rod([0,0,0],[0,len-17.1,0],.81,gold,GOLD)
        s.dot(0,len-17.5,0,1.16,red,WOOD)
      },0,0,swing)
      S.lantern(s,t,x-len*sin(swing),y+r+3+len*cos(swing),z,10)
    },0,0,0,-d,1,1),1,0,0,0,.61,.66)
  }
  // Six takeoffs with a short coil, extension and compression on touchdown.
  // The rail is deliberately sampled in deck space, even on a camera zoom.
  const leaps=[
    [0,1.28,701,184,76],[5,5.86,184,92,51],[6.15,7.2,92,-92,67],
    [12.36,13.48,-92,92,64],[13.7,14.65,92,184,43],[18.16,19.62,184,701,84]
  ]
  function foxPath(seconds){
    const t=mod(seconds,22)
    let x=701,dir=-1,since=0
    for(const [a,b,start,end,rise] of leaps){
      if(t<a){
        const wait=a-t,curl=max(1-smooth(0,.21,since),smooth(.33,0,wait))
        const next=Math.sign(end-start),turn=smooth(1.36,.37,wait)
        const yaw=mix(dir<0?PI:0,next<0?PI:0,turn)
        return {x,y:-53.2,dir:turn<.5?dir:next,stretch:0,curl,u:0,yaw,phase:'rail'}
      }
      if(t<=b){
        const u=(t-a)/(b-a),h=4*u*(1-u)
        return {x:mix(start,end,u),y:-53.2-rise*h,dir:Math.sign(end-start),stretch:h,curl:1-smooth(0,.21,h),u,yaw:end<start?PI:0,phase:'leap'}
      }
      x=end;since=t-b;dir=Math.sign(end-start)
    }
    return {phase:'away'}
  }
  function procession(s,w){
    const {travel,t,reveal,low}=w
    if(travel<0)return
    for(let i=0;i<(low?10:33);i++){
      // Start below the waterline. The first group leaves the bridge,
      // followed by a steady stream of independent, full-size lanterns.
      const seed=hash(i+49),delay=i<9?i*.31:2.8+(i-9)*.57
      if(travel<delay)break
      const a=mod(travel-delay,17.4)
      // Each rising lantern heats up, catches a gust, then slips out of
      // the draft. Tilt follows the gust while climb speed follows heat.
      const drift=hash(i*22+69),warm=.42+.64*seed,start=2.3+3.1*drift
      const catchWind=smooth(start,start+3.5,a),release=smooth(8.3+seed,13.7+seed,a)
      const side=(low?13:39)*(2*hash(i+421)-1)
      const x=32+drift*566+(.5-drift)*a*6+side*(catchWind-.61*release)
      const y=233-(18.2+2.5*seed)*(a-warm*(1-Math.exp(-a/warm)))-12*catchWind+5*release
      const tilt=side*.017*(catchWind*(1-catchWind)-.4*release*(1-release))
      if(y< -62)continue
      const c=tint(i%3?0xff5624:0xffae32,i%3?0xf4769b:ice,reveal)
      s.at(x,y,713+hash(i+5)*443,()=>{
        s.radiance(smooth(0,1.1,a),()=>S.lantern(s,t+i,0,0,0,2.6+3*seed,c))
      },1,0,0,tilt,.83,.39)
    }
  }
  function breach(s,t,x,z,size,elapsed,c){
    if(elapsed<-.79||elapsed>2.06)return
    s.at(x,223,z,()=>{
      const spray=smooth(-.47,.04,elapsed)*smooth(1.25,.13,elapsed)
      if(spray>0)s.radiance(spray,()=>S.foam(s,t,0,0,0,size,c))
      for(let j=0;j<3;j++){
        const a=(elapsed+.79-j*.37)/2.11
        if(a<=0||a>=1)continue
        const r=(19+99*a)*size
        s.light(0,2+j*.79,-1,r,r*.105,c,.82*sin(PI*a),0,6)
      }
    },1,0,0,0,.83*(S.focal+z)/(S.focal+620),.39*(S.focal+z)/(S.focal+498))
  }
  // Launch, left/right banks, scale, airtime, rise, forward carry, depth.
  // The return takes place after the last blue tail has cleared the lake.
  // In each school the smaller fish leave later, on lower, shorter arcs.
  const shoal=[
    [0,76,564,.87,6.4,144,0,285],
    [2.08,91,537,.39,6.25,109,24,241],
    [3.44,118,494,.26,5.71,82,17,190],
    [10.52,561,83,.77,6.11,151,-38,218],
    [12.36,529,93,.37,6.17,101,-12,180],
    [13.80,515,125,.27,5.8,67,-20,140]
  ]
  function koiPath(i,u){
    const [,from,to,,,rise,carry,depth]=shoal[i],v=u*(1-u)
    const dx=to-from+carry*(1-2*u),dy=4*rise*(2*u-1)
    return {x:mix(from,to,u)+v*carry,y:223-4*rise*v,z:620-4*depth*v,
      angle:Math.atan(dy/dx),speed:Math.hypot(dx,dy)}
  }
  function spirits(s,w){
    const {ending:e,t}=w
    for(const [i,[delay,from,to,size,duration]] of shoal.entries()){
      if(e<delay)continue
      const v=i%3,sec=mod(e-delay,21)-.9,u=sec/duration
      const d=Math.sign(to-from),shine=v===2?ice:0xffb23e
      breach(s,t,from,482,size,sec,shine)
      breach(s,t,to,482,size,sec-duration,shine)
      if(u>1.36)continue
      const {x,y,z,speed,angle}=koiPath(i,u)
      if(u<1.21){
        // Kick clear of the water, coast over the crest, roll and snap
        // the tail as the head tips toward the returning splash.
        const phase=t*.53+i+.78*smooth(-.13,.15,u)+.65*smooth(.78,1.02,u)
        const roll=d*(.15-.38*smooth(.03,.56,u)+.47*smooth(.61,1.04,u))
        const glow=smooth(-.11,.11,u)*smooth(1.11,.86,u)
        s.at(x,y,z,()=>{
          s.radiance(glow,()=>s.group(0,0,0,()=>S.koi(s,phase,v),roll,0,0,d,1,1))
        },size,0,0,angle,.83,.39)
      }
      for(let j=0;j<17;j++){
        const m=hash(j+51),a=u-j*.011-99*size/speed
        if(a<=0||a>=1)continue
        const fade=(1-j/18)*smooth(0,.09,a)*smooth(1,.91,a)
        const wake=koiPath(i,a)
        s.at(wake.x,wake.y+(3+j*.5)*sin(9*m+t*4),wake.z,()=>{
          s.light(0,0,0,31*size,.9+4*size*m,shine,.8*fade,wake.angle)
          s.dot(8*cos(j),9*sin(j),0,1.52*fade,gold,LAMP)
        },1,0,0,0,.83,.39)
      }
    }
  }
  S.scenes[1]=(s,w)=>{
    const {t,reveal:b,change:q,pan,air,low}=w,eclipse=q*(1-b)
    w.lighting(tint(0xb795ff,0xff9357,eclipse),tint(0x7769bf,0x91769f,eclipse),0x713b69,
      tint(0x303a9d,0x982455,eclipse),.00026,[-.57,-.66,-.39],
      [153-.092*pan,111+.084*air],.37)
    w.params.illumination[0]=1-q-b
    pilgrimage(s,w)
    procession(s,w)
    shrine(s,w)
    for(let i of [-1,1])blossom(s,w,i)
    if(b)S.koiSchool(s,w)
    s.radiance(smooth(0,.5,w.egg),()=>S.riverDragon(s,w))
    S.shrineFox(s,w)
    for(let i=0;i<(low?22:86);i++){
      // Petals start high outside the frame. One gust lifts a petal,
      // turns its broad face into the wind and sends it out at a new angle.
      const r=hash(i),life=hash(i*87)+t/(8+7*r),pass=Math.floor(life),u=life-pass
      const breeze=hash(7+i*19+pass*67),start=.18+.5*hash(i+71+pass)
      const gust=smooth(start,start+.116,u),a=t*(1.74+2.34*r)+i*41+gust*PI
      const y=-68+u*554-(53+33*r)*gust
      const x=mod(946*breeze+(193+449*r)*u+gust*(89+51*breeze),946)-153
      s.at(x,y,115+921*hash(i*13),()=>{
        const c=i%3?0xffaac7:0xff4a69
        s.put('petal',0,0,0,.92+r,1.21+2*r,1.61,c,MAT.FUR,.61*cos(a),a*.56,a)
        if(i%4===0)s.glow(0,0,0,4.31,c,.37)
      })
    }
  }
  S.foxPath=foxPath
  S.koiPath=koiPath
  S.koiSchool=spirits
})(globalThis.Riot.Sets)
