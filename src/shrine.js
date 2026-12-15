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
    return [x*.5*(1-.64*v),-(v**1.37)-.45*Math.abs(x)**4*(1-v),.5-.425*v]
  }
  new S.Model('eave').grid(16,5,(u,v)=>[roof(u,v)])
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
            s.put('eave',0,-25,0,width,17,width,0x223263,ROOF,0,PI,0,j)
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
      s.rod([0,top,0],[0,top-42,0],2.4,gold,GOLD,'tip')
      for(let j=0;j<7;j++)s.disc(0,top-8-j*3,0,6-j*.69,1.54,gold,GOLD,PI/2)
      s.flare(0,top-41,0,10,0xff9944,.94)
    },0,.25+seed*.136,0,size)
  }
  function pilgrimage(s,w){
    const {t,change:q}=w
    s.at(175,211,2307,()=>{
      for(let i=0;i<78;i++){
        const x=i*5-201,h=17+hash(i)*26+13*cos(x*.062)
        s.rod([x,23,0],[x,-h,0],9,tint(0x080d2a,0x241948,hash(i+1)),LEAF,'tip')
      }
      for(let i=-2;i<=2;i++){
        const x=i*84
        s.cut(x,-15,-28,6,69,6,red,WOOD)
        s.cut(x,-49,-28,11,5,9,gold,GOLD)
        s.dot(x,-53,-28,2.4,fire,LAMP)
        s.glow(x,-53,-33,15,fire,.6)
        if(i===2)continue
        const point=k=>[x+k*7,-35-11*sin(PI*k/12),-24]
        for(let k=0;k<12;k++){
          const p=point(k),b=point(k+1)
          s.rod(p,b,2,red,WOOD)
          s.rod([p[0],p[1]-6,-24],[b[0],b[1]-6,-24],.82,gold,GOLD)
          s.box(p[0],p[1]-3,-25,1,7,1.6,red)
          s.rod([p[0],p[1]+2,-24],[p[0],-21,-24],1.35,deep,WOOD)
        }
      }
      for(let i=0;i<18;i++){
        const x=mod(67*i+t*14,336)-168,y=-44-11*sin(mod(x,84)*PI/84)+sin(i+t*6)
        s.ball(x,y,-31,2.1,2.9,2,i%2?fire:0xffdf88,LAMP)
        s.glow(x,y,-35,12,fire,.86)
      }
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
        if(i%3===0)S.lantern(s,t+i,x,y-12,-32,4)
      }
      for(let [x,y,r] of [[-284,39,28],[79,39,22],[98,43,9],[206,26,35],[249,20,9],[308,11,43]]){
        S.waterfall(s,t,x,y,-39,r,96-y,tint(0x40a2e9,0xb554c8,.28*q),x*.1)
      }
      for(let i=0;i<20;i++)s.light(i*47-421,86+9*sin(i+t*.44),-105,81,19,0x3094ea,.42,0,8,i)
    })
    S.water(s,w,223,0x112457,498)
  }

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
          for(let i=0;i<6;i++)s.box(0,-36-i*2.8,0,29,1.9,29,gold,GOLD)
        },0,0,-d*.053)
        s.rod([d*115,-64,0],[d*115,-31,50],4,red,WOOD)
      }
      s.cut(0,-87,0,308,18,21,red,WOOD)
      s.cut(0,-53,0,291,11,14,red,WOOD)
      s.cut(0,-54,0,292,1.93,15,0xeb6536,WOOD)
      s.cut(0,-68,0,14,39,22,red,WOOD)
      s.cut(0,-70,-14,28,38,5,gold,GOLD)
      s.cut(0,-70,-17,25,35,2,ink)
      s.ring(0,-70,-20,8.4,1.05,gold,GOLD)
      for(let i=0;i<6;i++){
        const a=tau*i/6
        s.ball(4.1*cos(a),-70+4.1*sin(a),-20,3.34,1.72,1,ivory,GOLD,a)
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
      const points=[]
      for(let j=0;j<=28;j++){
        const x=7*j-98,y=-53+21*sin(j*PI/28)
        points.push([x,y,-8])
        if(j%4===2){
          const a=.18*sin(w.t*2.+j)
          s.group(x,y,-9,()=>{
            for(let k=0;k<4;k++)s.box(k%2?4:0,3*k+4,-.5*k,6,3,.42,0xfffaf0,0,.12)
            s.rod([0,0,-1],[0,5,-1],1.9,gold,GOLD)
          },a*.55,0,a)
        }
      }
      s.line(points,1.44,gold,WOOD)
      for(let d of [-1,1]){
        s.rod([d*144,-51,0],[d*144,-21,0],.91,gold,GOLD)
        S.lantern(s,w.t+d,d*144,-13,0,8.5,0xff3f28)
      }
    },1,0,.02,0,.6,.6)
  }
  function blossom(s,w,d){
    const sway=Math.sin(w.t*.72)*1.16
    s.at(320+d*339,27,223,()=>{
      let start=[-28,141,12]
      for(let i=0;i<7;i++){
        const x=i*21,y=35-12*i+9*cos(i*1.26)+i*sway*.34
        const end=[x,y,11*sin(i*.9)]
        s.rod(start,end,12-i*1.58,0x32132f,WOOD,'bell')
        start=end
        for(let side of [-1,1]){
          const a=side===1?1.83:-.55
          const tx=x+37*cos(a)+2*sway,ty=y+27*sin(a),tz=-8-5*sin(i*2)
          s.rod(end,[tx,ty,tz],4.1-i*.49,0x43172f,WOOD,'taper')
          for(let j=0;j<5;j++){
            const k=hash(i*15+j+d*45)
            const bx=tx+31*cos(j*2.43+i)+sway,by=ty+15*sin(j*2.43+i)+sway
            s.rod([tx,ty,tz],[bx,by,tz-5],1.5,0x251732,WOOD,'taper')
            s.put('bush',bx,by,tz-5,13+11*k,6+13*k,12,tint(0x751548,0xfa6096,k),LEAF,0,i,k,i+j)
            for(let n=0;n<6;n++){
              const v=n*1.19+i
              s.light(bx+13*cos(v),by+7*sin(v),tz-17,4.6,1.98,n%3?0xff80a7:0xffbbc6,.74,v,5,i+n)
            }
          }
        }
      }
      S.lantern(s,w.t+d,57,81,-11,10)
      s.rod([57,26,-11],[57,68,-11],.81,gold,GOLD)
    },1,0,d>0?PI:0,0)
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
        const next=Math.sign(end-start),turn=smooth(1,.46,wait)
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
  loft('plume',[[-37,-9,.01,.01],[-32,-5,2.13,2],[-25,-2,5.6,4],[-18,-1,7,5],[-10,0,6,4],[-4,0,4,3],[0,0,1.1,1.1]],15)
  function fox(s,w){
    const {x,y,stretch:h,curl,u,yaw,phase}=foxPath(w.t)
    if(phase==='away')return
    const t=w.t,fur=0xffebff,cold=0x91b7f1,iris=0x0e1232
    s.plane(()=>{
      s.light(x,-54,124,32*(1-.44*h),3,0x100f25,.95-h*.56,0,12)
      s.group(x,y,135,()=>{
        // Front feet separate from the hips while the shoulders reach.
        const bob=abs(sin(t*2.1))*.81-4*curl
        const lift=-17-bob,tilt=h*(u-.5)*1.59,reach=14+6*h
        s.group(0,lift,0,()=>{
          for(let i=0;i<3;i++){
            const a=.22+.52*i+.14*sin(t*3.3+i*.86)-h*.22
            s.group(-13,-2,(i-1)*4,()=>{
              s.put('plume',0,0,0,1,1,1,i===2?0xece0ff:fur,METAL)
              s.put('plume',-16,-2,0,.59,.85,.84,ice,GEM)
              s.glow(-25,-1,-4,13,i===1?0xcc86ff:0x50baff,.54)
            },.23*sin(t*4+i),.51*(i-1)+.23*sin(t*2.51+i),a,1+.11*sin(i*3))
          }
          s.ball(-1,0,0,19+h*5,9.3-.8*h,8.4,fur,METAL)
          s.ball(-12,.8,0,8.8,9.2,9,0xedd3ff)
          s.ball(11,-3,0,10,11,10,0xffeffe)
          for(let i=0;i<3;i++)s.rod([10,-10+4*i,-4],[7,-13+7*i,-8],3.5,fur,0,'tip')
          s.group(16,-12+.8*sin(t*3.2),0,()=>{
            s.ball(0,0,0,10.5,9.4,9.65,fur,METAL)
            for(let d of [-1,1]){
              s.rod([-4,-3,d*5],[-7-2*sin(t*4+d),-18,d*7],5.3,fur,0,'tip')
              s.rod([-3,-6,d*6],[-6,-15,d*7],3.28,0xcc2a50,0,'tip')
              s.rod([-2,2,d*7],[-11,3,d*8],4.2,fur,0,'tip')
              s.ball(4,-.32,8.22*d,2.46,.48+1.08*smooth(.03,.18,abs(sin(1.1*t))),.96,iris,0,-.21)
              s.ball(3.7,-2.03,8.1*d,3.62,.66,.78,red,0,-.33)
              s.ball(6.7,2,6.75*d,1.8,.56,1.4,red,0,.33)
              s.dot(4.73,-.73,d*9.08,.61,ice,LAMP)
            }
            s.ball(8,2,0,6.4,3.41,4.9,0xffeeec)
            s.dot(14.2,1.07,0,1.9,ink)
            s.ring(-3,7,0,7.93,1.6,red,WOOD,1.3)
            s.dot(4,10,-5,2.29,gold,GOLD)
          },0,.38+.28*cos(t*.91),-.1+.13*sin(t*1.32))
        },0,0,tilt)
        for(let d of [-1,1])for(let side of [-1,1]){
          const sx=d*(12+4*h),sy=lift+1+tilt*sx
          const foot=[d*(reach+9*h)+side*2,-1.8-(6+4*side)*h,side*5]
          const knee=[sx+(d<0?4:-1)+d*h*5,sy*.52-2+2*curl,side*6]
          s.rod([sx,sy,side*5],knee,d<0?5.29:3.44,fur,0,'bell')
          s.rod(knee,foot,3.37,side===1?cold:fur,0,'bell')
          s.ball(foot[0]+1,...foot.slice(1),3.73,2,2.4,fur)
        }
        s.glow(1,-19,12,70,0x549dff,.32)
        s.illuminate(-11,-25,-17,112,0x75efff,.52+.12*cos(t*2),.38)
      },0,yaw,0,1.09,1.09,1.09)
    })
  }

  loft('carp',[[-81,1,.1,.1],[-77,.8,6,4],[-67,-1,8,5],[-51,-3,14,8],[-28,-6,21,14],
    [-2,-4,27,18],[24,-2,25,16],[48,.4,20,14],[67,4,12,11],[75,5,6,6],[76,6,.1,.1]],24)
  function koi(s,t,livery){
    const bright=livery===0?0xff6415:livery===1?0xf34456:0x1796df
    const phase=t*5.6,tail=31*.677*sin(phase-2.28)
    s.bone(3,phase,()=>s.put('carp',0,0,0,1,1,1,livery===1?0xf26b45:0xffcb83,SCALE))
    for(let d of [-1,1]){
      const gill=sin(phase+d*.1)
      s.group(-74,1,tail,()=>{
        s.put('plume',-6,-d*6,0,1.4,1.5,.72,bright,SCALE,0,0,d*.29)
        s.put('plume',-4,-d,0,1,.84,.85,0xffae36,GEM,0,0,d*.14)
      },0,.42*cos(phase-2.31))
      s.ball(46,1,11*d,14,15,4.7,bright,SCALE)
      s.ball(54,-3,14*d,6.2,5.3,2.63,ivory,GOLD)
      s.dot(54.5,-3,16.3*d,3.76,ink)
      s.dot(55,-4,19.1*d,1.38,ivory,LAMP)
      s.ball(20,3,15*d,13,16,3,bright,SCALE,.53)
      s.ball(-23,-4,d*13+5*gill,12,13,4.2,bright,SCALE,-.5)
      s.put('plume',17,7,13*d,1.27,1.16,1.2,bright,SCALE,.52*d,.64*d,-.89+.34*gill)
      s.line([[70,9,4*d],[72,18,d*12],[55,26,d*15],[41,24+4*gill,d*21]],1.22,gold,GOLD)
    }
    s.put('fin',-11,-30,0,69,29,6,bright,SCALE,0,PI,-.04)
    s.light(0,0,-22,134,64,bright,.38)
    s.glow(14,1,15,97,0xffc345,.53)
    s.illuminate(11,7,-18,151,0xff983b,.87,.36)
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
      const drift=hash(i*22+69),x=32+drift*566+(.5-drift)*a*6+16*sin(.77*t+i)
      const y=233-19.5*(a-.53*(1-Math.exp(-a/.53)))
      if(y< -62)continue
      const c=tint(i%3?0xff5624:0xffae32,i%3?0xf4769b:ice,reveal)
      s.at(x,y,713+hash(i+5)*443,()=>{
        s.radiance(smooth(0,1.1,a),()=>S.lantern(s,t+i,0,0,0,2.6+3*seed,c))
      },1,0,0,0,.83,.39)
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
    },1,0,0,0,.83,.39)
  }
  function spirits(s,w){
    const {ending:e,t}=w
    for(const [i,[delay,d,size]] of [[0,1,.87],[1.12,1,.39],[1.83,1,.26],[4.46,-1,.77],[5.58,-1,.37],[6.22,-1,.27]].entries()){
      if(e<delay)continue
      const v=i%3,sec=mod(e-delay,14.2)-.9,duration=6.4-.29*v,u=sec/duration
      const half=244-33*v,h=151-v*25,shine=v===2?ice:0xffb23e
      const x=a=>320+d*(2*a-1)*half
      const y=a=>223-4*a*(1-a)*(h+8*sin(8*a+i))
      // The same curve drives the bank, luminous wake and the two
      // splashes. Submerged portions are hidden by the actual lake.
      breach(s,t,x(0),482,size,sec,shine)
      breach(s,t,x(1),482,size,sec-duration,shine)
      if(u<-.14||u>1.26)continue
      if(u<1.15){
        const slope=(y(u+.01)-y(u-.01))/(.04*half)
        const z=620-(285-32*v)*sin(PI*u)
        const glow=smooth(-.11,.11,u)*smooth(1.11,.86,u)
        s.at(x(u),y(u),z,()=>{
          s.radiance(glow,()=>s.group(0,0,0,()=>koi(s,t+i,v),.22*sin(t*2+i),0,0,d,1,1))
        },size,0,0,Math.atan(slope)*d,.83,.39)
      }
      for(let j=0;j<17;j++){
        const m=hash(j+51),a=u-j*.01-.105*size
        if(a<=0||a>=1)continue
        const fade=(1-j/18)*smooth(0,.09,a)*smooth(1,.91,a)
        s.at(x(a),y(a)+11*sin(9*m+t*4),476,()=>{
          s.light(0,0,0,31*size,.9+4*size*m,shine,.8*fade,Math.atan(2.5*(a-.5))*d)
          s.dot(8*cos(j),9*sin(j),0,1.52*fade,gold,LAMP)
        },1,0,0,0,.83,.39)
      }
    }
  }
  function dragon(s,w){
    const {egg:e,t}=w
    if(e<0||e>11.6)return
    // The pearl leads the head by 61 units. Start the entire procession
    // beyond the left wall, including the pearl's projected light.
    const path=u=>[-111+111*u-118*smooth(1.56,0,u),100+42*sin(u*1.57+.4)-13*sin(3*u),17*cos(u*1.17)]
    const [x,y]=path(e)
    s.at(x,y,355,()=>{
      for(let j=0;j<=30;j++){
        const [px,py,z]=path(e-j*.093),a=px-x,b=py-y
        const r=11*(1-j*j/991)
        const p=path(e-(j+1)*.093),next=[p[0]-x,p[1]-y,p[2]]
        s.rod([a,b,z],next,r,0x24a998,SCALE,'drum')
        s.ball(a,b,z,r*1.21,r,r,tint(0x097c76,0x44bbd9,.47+.29*cos(j*1.33)),SCALE)
        s.rod([a,b+r*.63,z-.33*r],[next[0],next[1]+r*.63,next[2]-.33*r],r*.54,0xffb62a,GOLD)
        s.rod([a,b-r*.75,z],[a-r*.88,b-r*1.99,z],r*.44,red,0,'tip')
        s.dot(a,b,z-r,r*.29,0x37ffff,LAMP)
        if(j===4||j===13){
          s.line([[a,b,z],[a+6,b+17,z-22],[a+25,b+19+6*cos(t*4),z-34]],3.4,0x42cfaf,SCALE)
          for(let i=-1;i<=1;i++)s.rod([a+25,b+19+6*cos(t*4),z-34],[a+29+i*4,b+28+6*cos(t*4),z-34],2.3,gold,GOLD,'tip')
        }
      }
      s.group(0,0,path(e)[2],()=>{
        s.ball(0,0,0,19,15,15,0x18b8a7,SCALE)
        s.ball(17,4,0,15,8,11,0xd9efba)
        s.ball(15,12+cos(t*5)*2,0,14,3.9,8,red)
        s.ball(16,15+cos(t*5)*2,0,16,2.9,9,gold)
        for(let d of [-1,1]){
          s.rod([17,9,d*9],[20,15,d*9],2.58,ivory,0,'tip')
          s.rod([4,-8,d*8],[-16,-34,d*13],4,gold,GOLD,'tip')
          s.rod([-6,-20,d*10],[-26,-23,d*16],2.6,gold,GOLD,'tip')
          s.rod([-5,-4,d*9],[-36,-12,d*13],6.4,fire,0,'tip')
          s.ball(8,-4,13*d,6,5.4,4,ivory,0,-.44)
          s.dot(11,-4,16*d,3,ink)
          s.dot(11,-5,18*d,1.1,ice,LAMP)
          s.rod([15,-4,d*12],[-9,-17,d*14],3.21,red,0,'bell')
          s.dot(27,1,6*d,2.28,ink)
          const path=[]
          for(let j=0;j<=13;j++)path.push([26-4*j+19*sin(j*.43),4+d*(7+17*sin(j*.27+t*2)),d*(8+j*1.62)])
          s.line(path,1.17,gold,GOLD)
        }
        s.glow(-15,0,-20,59,0x45dedd,.37)
        s.dot(61,2,0,9,0xffda55,GEM)
        s.flare(61,2,-11,29,0xff933c,.94)
        s.illuminate(57,0,-34,187,0xff773c,1.17,.67)
      },0,.08,-.12+.39*cos(e*1.57))
    })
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
    if(b)spirits(s,w)
    s.radiance(smooth(0,.5,w.egg),()=>dragon(s,w))
    fox(s,w)
    for(let i=0;i<(low?22:86);i++){
      const r=hash(i),a=t*(1.74+2.34*r)+i*41
      const y=mod(hash(i*87)*402+t*(24+18*r),416)-49
      const x=mod(758*hash(i*19)+t*39+23*sin(i+t*1.27),789)-75
      s.at(x,y,115+921*hash(i*13),()=>s.light(0,0,0,1+3*r,.29+r*1.65*abs(cos(a)),i%3?0xffaac7:0xff4a69,.94,a,5,i))
    }
  }
  S.foxPath=foxPath
})(globalThis.Riot.Sets)
