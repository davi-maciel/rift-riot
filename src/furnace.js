// Furnace Rush. The line runs through the mills, a wall of meshing
// cogs and a caldera before the final press closes over white-hot steel.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,ROCK,LAVA,GEM,COIL,STRIPE,GRATE,DECK,CABIN}=MAT
  const iron=0x46405b,steel=0x787182,black=0x19142d,bronze=0x97512c,gold=0xe89a35
  const lava=0xff3904,spark=0xffbb37,red=0xa92823,ice=0x25f1ff,cream=0xffeda3
  S.skies[6]=`
    vec3 sky6(vec2 p){
      float q=progress,b=finale;
      vec2 peak=source.xy;
      vec2 uv=p+vec2(.087*cam.x,-.12*cam.y);
      vec3 c=palette(p.y/241.,rgb(0x1a082d),rgb(0xb32239),rgb(0xff852d));
      vec2 v=uv*.01+vec2(time*.055,-time*.083);
      vec2 d=p-peak;
      vec2 curl=noise2(v)*1.61+noise2(v*3.2)*.51;
      float plume=fbm(v*2.6+curl);
      float ash=fbm(v*9.2+1.63*curl-vec2(time*.094,0.));
      c=mix(c,vec3(.057,.008,.083),smoothstep(.31,.84,plume+.22*ash));
      c+=vec3(.74,.16,.055)*bell((plume+.11*ash-.59)*14.)*.34;
      c+=vec3(1.,.38,.08)*bell((p.y-148.)*.035)*(.18+.52*ash);
      c=mountains(c,uv,rgb(0x73203a),rgb(0x94203d),163.,138.,62.,.08);
      c=mountains(c,uv,rgb(0x561730),rgb(0xb65d46),188.,109.,117.,.14);
      if(q>.25){
        vec3 millSky=c;
        float x=abs(d.x);
        float lava=.86+.18*sin(time*3.4);
        float cone=12.+pow(max(0.,x-36.)*.009,.71)*74.;
        float y=d.y-cone;
        float cap=ridge(d.x,9.)*24.;
        float r=length(d);
        vec2 flow=vec2(d.x/max(37.,d.y+14.),d.y*.004);
        float cloud=fbm(v*4.3+1.1*curl+vec2(0.,time*.83));
        float energy=bell(d.x/(39.+abs(d.y)*.73))*(1.-smoothstep(20.,71.,d.y));
        float plume=(.29+1.46*cloud*cloud)*energy;
        c+=vec3(1.13,.21,.032)*plume+vec3(.74,.22,.041)*bell(r*.023)*lava;
        c+=vec3(.87,.33,.13)*bell(d.x*.079)*bell(r*.019)*smoothstep(.46,.78,cloud);
        float angle=atan(d.x,d.y+9.);
        vec2 river=vec2(angle*28.,d.y*.048);
        float cracks=fbm(river*vec2(.46,.76)+vec2(3.31,0.))-.53;
        float outcrop=fbm(river*vec2(2.6,1.9)+4.7*cracks);
        float bed=abs(f3(river*.78+cracks*2.9)-.47);
        float stream=bell(bed*43.)*smoothstep(.19,.65,outcrop);
        float motion=fbm(river+vec2(0.,-time*1.1));
        vec3 mountain=palette(outcrop,rgb(0x130e23),rgb(0x30142a),rgb(0x9c2633));
        mountain+=vec3(.66,.081,.013)*bell((cracks+.027)*21.);
        mountain+=vec3(1.27,.42,.056)*stream*(.6+motion);
        mountain+=vec3(.91,.42,.08)*smoothstep(.68,.99,stream);
        mountain+=vec3(.86,.15,.034)*bell((y+cap)*.15);
        mountain+=vec3(1.,.23,.042)*bell(r*.022);
        c=mix(c,mountain,ramp(-.4,.4,y+cap));
        c+=vec3(1.,.46,.062)*bell((d.y+2.)*.28)*bell(d.x*.021);
        c=mix(millSky,c,smoothstep(.25,.62,q));
      }
      c=mountains(c,uv,rgb(0x281127),rgb(0x852432),224.,135.,8.14,.21);
      return c;
    }
  `
  function sparks(s,t,n,r,g,col,seed=0,dir=0){
    if(t<0||t>1.68)return
    const intensity=smooth(1.64,.39,t)
    for(let j=0;j<n;j++){
      const a=hash(j*4+seed),u=hash(j*23+seed+3)
      const dx=r*(dir?dir*(.43+.68*a):2*a-1),dy=r*(.29+u)
      const x=t*dx,y=-t*dy+g*t*t
      const angle=Math.atan2(2*t*g-dy,dx)
      s.light(x,y,-1,3+4*u,1.46,col,intensity,angle)
      s.light(x,y,-1,9+4*u,9+4*u,lava,intensity*.61)
    }
  }
  function gear(s,t,x,y,z,r,n,c,angle){
    s.group(x,y,z,()=>{
      s.ring(0,0,0,r*.82,r*.124,c,METAL)
      s.ring(0,0,-r*.11,r*.82,r*.029,black,METAL)
      s.ring(0,0,-r*.14,r*.88,r*.017,gold,GOLD)
      for(let i=0;i<n;i++){
        const a=i*tau/n
        const h=2.94*r/n
        s.group(0,0,0,()=>{
          s.put('keystone',0,.942*r,0,h,h*.74,.21*r,c,METAL)
          s.cut(0,.965*r,-.105*r,h*.64,h*.5,.04*r,bronze,METAL)
          if(i%2===0)s.disc(0,.79*r,-.14*r,1.71,2.47,iron,METAL)
        },0,0,a)
      }
      const spokes=n>15?8:6
      for(let i=0;i<spokes;i++){
        const a=i*tau/spokes
        s.group(0,0,0,()=>{
          s.cut(r*.47,0,0,r*.65,r*.133,r*.161,c,METAL)
          s.cut(r*.47,0,-r*.083,r*.49,r*.047,r*.07,bronze,METAL)
          s.disc(r*.67,0,-r*.11,r*.043,3,gold,GOLD)
        },0,0,a)
      }
      s.disc(0,0,0,r*.28,r*.34,iron,METAL)
      s.disc(0,0,-.16*r,r*.219,r*.14,c,METAL)
      s.ring(0,0,-.23*r,r*.18,r*.03,gold,GOLD)
      s.disc(0,0,-.22*r,r*.12,r*.24,black,METAL)
      s.cut(0,0,-.33*r,r*.15,r*.15,r*.04,steel,METAL)
    },0,0,angle)
  }
  function girder(s,t,x,y,z,width=31){
    s.group(x,y,z,()=>{
      s.cut(0,0,0,width,466,21,black,DECK)
      for(let d of [-1,1]){
        s.cut(width*.47*d,0,-9,4.5,464,11,iron,METAL)
        s.box(width*.44*d,0,-15,.94,464,2,bronze,GOLD)
      }
      for(let j=-4;j<=4;j++){
        const y=j*54
        s.cut(0,y,-10,width+7,13,12,iron,METAL)
        s.box(0,y,-16,width-7,5,1,j%3===0?gold:0x27243c,j%3===0?STRIPE:GRATE)
        for(let d of [-1,1])s.disc(width*.41*d,y,-16,2.48,3,bronze,METAL)
        if(j%3===0){
          s.box(0,y-12,-14,9,3,2,lava,LAMP)
          s.glow(0,y-13,-18,17,lava,.56+.26*sin(t*4))
        }
      }
    })
  }
  function stack(s,t,x,y,z,r,j){
    s.group(x,y,z,()=>{
      s.rod([0,0,0],[0,-161,0],17,0x492334,MAT.BRICK,'bell')
      for(let i=0;i<11;i++){
        const y=-16*i
        s.disc(0,y,0,17-i*.61,i%2===1?7:4,i%2===1?bronze:iron,METAL,PI/2)
      }
      s.disc(0,-143,0,12,4,lava,LAMP,PI/2)
      s.glow(0,-146,-13,18,lava,.6)
      S.smoke(s,t,-4,-151,0,1.44,0x4f213c,1,j,19)
    },0,0,0,r)
  }
  function steelworks(s,w){
    const {t,change:q}=w
    s.at(320,208,1889,()=>{
      for(let i=0;i<13;i++){
        const x=mod(87*i-t*8,1003)-481,h=17+53*hash(i*22)
        s.cut(x,-h/2,0,87,h,44,0x281632,MAT.BRICK)
        for(let j=-2;j<=2;j++){
          s.cut(x+14*j,-h*.63,-23,11,11,3,black,GRATE)
          s.box(x+14*j,-h*.63,-25,8,6,2,hash(i+j)>.56?lava:bronze,LAMP)
        }
        s.put('prow',x,-h,0,84,25,47,iron,GRATE,0,0,PI)
        stack(s,t,x,-h,0,.3+hash(i*29)*.82,i)
      }
    })
    s.at(320,156,1090,()=>{
      s.box(0,0,0,1200,14,32,iron,METAL)
      s.box(0,0,-17,1200,4,2,black,GRATE)
      for(let i=-20;i<=20;i++){
        s.rod([i*27,-3,-19],[i*27+14,8,-19],1.27,bronze,METAL)
        s.rod([i*27+14,8,-19],[i*27+27,-3,-19],1.27,bronze,METAL)
        if(i%4===0){
          s.rod([i*27,0,0],[i*27,111,0],7,black,METAL)
          s.line([[i*27-33,0,0],[i*27,28,0],[i*27+33,0,0]],3,iron,METAL)
          s.flare(i*27,1,-21,14,lava,.86)
        }
      }
    })
    S.train(s,w,mod(381+t*71,1346)-191,141,1091,4,.33)
    for(let j=0;j<3;j++){
      const x=mod(727+j*118-29*t,1248)-191
      s.at(x,217,815+j*11,()=>{
        s.put('pod',0,-36,0,51,68,49,0x5d3736,MAT.ENGINE)
        s.disc(0,-91,0,51,18,black,GRATE,PI/2)
        s.rod([0,-97,0],[0,-167,0],47,0x6a3e39,DECK,'bell')
        for(let i=0;i<5;i++){
          const y=-11-i*26
          s.ring(0,y,0,51,3.46,iron,METAL,PI/2)
          s.ring(0,y-6,0,52,1.46,lava,LAMP,PI/2)
        }
        stack(s,t,0,-148,0,.54,j)
        for(let i=0;i<7;i++){
          const a=i*.46-1.38
          s.rod([57*sin(a),-103,-57*cos(a)],[57*sin(a),0,-57*cos(a)],3.54,iron,METAL)
          s.rod([56*sin(a),-103,-56*cos(a)],[56*sin(a),0,-56*cos(a)],2.1,steel,METAL)
        }
        s.cut(0,-73,-55,41,22,11,black,METAL)
        s.box(0,-73,-61,28,11,3,0xff8105,LAMP)
        s.put('fall',0,-71,-62,26,109,47,0xff4d02,MAT.CASCADE)
        s.glow(0,-61,-76,58,lava,1.22)
        s.light(0,-31,-89,29,59,spark,.74)
      })
    }
    // Bucket chains follow the carriage but the crucible swings freely.
    for(let i=0;i<3;i++){
      const x=mod(95+i*427-t*90,1281)-114
      if(x< -113||x>770)continue
      s.at(x,-17,547,()=>{
        s.group(0,0,0,()=>{
          for(let d of [-1,1]){
            s.rod([d*9,0,0],[d*33,119,0],2.13,black,METAL)
            for(let j=0;j<8;j++)s.ring((11+3*j)*d,14*j+8,0,3,.92,bronze,METAL,0,.26*j)
          }
          s.put('prow',0,133,0,67,41,34,iron,DECK)
          s.cut(0,117,0,73,7,39,bronze,METAL)
          s.cut(0,114,0,64,4,36,lava,LAMP)
          s.box(0,137,-18,49,8,2,gold,STRIPE)
          s.light(0,94,0,31,27,lava,.86,0,7,t)
          s.glow(0,114,-24,44,lava,.78+.22*sin(t*7))
          s.text('0'+(i+1),0,126,-18,7.41,cream)
        },0,0,.31*sin(t*1.56+i*1.22))
      })
    }
  }

  function tunnel(s,w){
    const {t,leg}=w
    if(leg<=0||leg>=1)return
    // One rigid hall attached to the track, not two separate wipes. The
    // axles and pistons now travel with their brackets for the entire shot.
    const move=1320*(1-2*S.glide(0,1,leg,.17))
    s.at(320+move,142,339,()=>{
      s.box(0,0,76,1530,618,53,0x381a29,DECK)
      for(let j=-4;j<=4;j++){
        const x=j*184
        s.box(x,0,37,148,525,18,black,GRATE)
        for(let i=-2;i<=2;i++){
          s.cut(x,82*i,29,197,6,18,iron,METAL)
          s.cut(x,82*i+6,18,178,4,13,lava,LAMP)
          s.light(x,82*i+6,9,115,18,lava,.67)
        }
      }
      for(let i=-4;i<=4;i++){
        const x=i*183
        if(x+move>609||x+move< -786)continue
        s.rod([x,-320,9],[x,271,9],11,bronze,METAL,'drum')
        s.disc(x,83*sin(t*3.3+i),5,19,112,steel,METAL,PI/2)
        if(i<4)for(let j=-1;j<=1;j++){
          const y=j*147,r=j?54:89
          gear(s,t,x+91.5,y,-10,r,j?12:20,j?0xae5f2e:0xc97b37,j?-t*2.45+.34:t*1.47)
        }
        girder(s,t,x,-1,-29,29)
      }
      for(let d of [-1,1]){
        girder(s,t,d*711,0,-53,71)
        s.box(0,167*d,-66,1383,18,28,steel,METAL)
        s.box(0,167*d,-82,1379,9,2,gold,STRIPE)
      }
    })
  }
  function eruption(s,w){
    const {low,t,reveal:b}=w
    const [x,y]=w.params.source
    s.at(x,y,1959,()=>{
      for(let i=0;i<(low?2:4);i++){
        sparks(s,mod(t*1.21+i*.387,1.61),29,114,133,spark,i)
      }
      s.glow(0,-8,-3,106,lava,.53+.17*sin(t*7))
      s.illuminate(0,-12,-51,419,lava,.85+.16*sin(t*4),.61)
      for(let i=-3;i<=3;i++){
        s.light(i*8,-21,0,24,45+15*sin(t*5+i),lava,.49,0,7,i)
        s.flare(i*10,1,0,13,cream,.47+.18*sin(t*7.8+i))
      }
    },1,0,0,0,0,0)
    for(let i=0;i<10;i++){
      const k=hash(i*4+7),x=mod(137*i-t*(46+42*k),1295)-175
      if(x< -122||x>761)continue
      s.at(x,237+7*sin(i+t*2),536+165*k,()=>{
        s.put('rock',0,0,0,43,26+44*hash(i*279),24,0x38212b,ROCK,0,0,k,i)
        s.put('pebble',23,8,-6,34,28,20,0x231329,ROCK,.55,i,t*.13)
        s.light(0,-4,-41,54,25,lava,.59)
        sparks(s,mod(t+i,5.6),17,84,89,spark,i)
      },.47+.88*k)
    }
  }
  function forge(s,w){
    const {late,ending:e,t,reveal:b,low}=w
    const dt=late-globalThis.Riot.encoreSound[6]/60
    const u=mod(dt*(low?.45:1),3.74)
    const open=dt<0?1-smooth(-.51,0,dt)**2:smooth(.18,1.41,u)*(1-smooth(3.22,3.74,u)**2)
    const bottom=212-145*open
    const enter=1-smooth(0,1.84,e)
    s.at(320,0,736,()=>{
      s.box(0,0,43,1097,726,57,0x18234b,DECK)
      for(let i=-6;i<=6;i++){
        const x=99*i
        s.cut(x,104,4,73,396,23,0x192550,GRATE)
        for(let j=0;j<13;j++){
          s.cut(x,26*j,0,78,6,21,0x343558,METAL)
          s.box(x,26*j,-11,67,1,2,j>6?red:0x2f74ff,LAMP)
        }
        s.rod([x-44,0,-12],[x-44,250,-12],5,steel,METAL)
        s.rod([x-34,0,-12],[x-34,250,-12],3,bronze,GOLD)
        s.light(x,82,-32,63,184,0x4275ff,.47,.21,11)
      }
      for(let d of [-1,1]){
        const x=208*d
        gear(s,t,x,163,-48,81,20,bronze,d*t*1.23)
        gear(s,t,x+38*d,33,-44,53,13,gold,-d*t*1.89)
        s.rod([x-7*d,-93,-65],[x-7*d,321,-65],13,0x888b9d,METAL,'drum')
        s.rod([x+11*d,-93,-65],[x+11*d,321,-65],6,gold,GOLD,'drum')
        for(let j=-2;j<=8;j++){
          s.disc(x,31*j,-65,24,13,iron,METAL,PI*.5)
          s.disc(x,31*j-5,-65,24,4,gold,GOLD,PI*.5)
          s.cut(x,31*j,-89,25,4,4,0xff964e,LAMP)
        }
      }
      s.box(0,-13,-45,933,36,64,steel,METAL)
      s.box(0,1,-79,924,7,4,gold,STRIPE)
    },1,0,0,0,.51,.74)
    s.at(320,0,537,()=>{
      s.group(0,bottom-130*enter,0,()=>{
        s.disc(0,-187,0,38,218,steel,METAL,PI/2)
        s.disc(0,-108,0,47,33,bronze,GOLD,PI/2)
        s.ring(0,-98,0,47,5,gold,GOLD,PI/2)
        for(let d of [-1,1]){
          s.rod([43*d,-116,0],[78*d,-70,0],4,bronze,METAL)
          s.rod([62*d,-70,0],[62*d,-161,0],6,steel,METAL,'drum')
          s.rod([62*d,-73,0],[62*d,-122,0],9,iron,METAL,'drum')
          s.flare(62*d,-121,-9,25,spark,.81+.17*sin(t*7.2))
          s.cut(90*d,-38,0,29,57,52,bronze,METAL)
          s.cut(90*d,-38,-27,20,47,8,black,GRATE)
          for(let j=0;j<5;j++)s.box(90*d,-25-7*j,-32,14,2.1,3,j<4*open?spark:red,LAMP)
        }
        s.cut(0,-63,0,144,51,61,iron,DECK)
        s.cut(0,-64,-31,128,19,6,black,METAL)
        s.text('WORLD FORGE',0,-64,-36,9,cream)
        s.cut(0,-37,0,172,32,79,steel,METAL)
        s.cut(0,-38,-43,152,22,9,gold,STRIPE)
        s.cut(0,-15,0,209,22,84,iron,METAL)
        s.cut(0,-6,0,197,11,85,bronze,GOLD)
        s.box(0,-1,-44,193,3,4,spark,LAMP)
      })
      s.group(0,211+120*enter,0,()=>{
        s.cut(0,41,0,313,77,89,iron,DECK)
        s.cut(0,7,0,274,13,83,bronze,METAL)
        s.box(0,5,-37,231,11,19,lava,LAMP)
        s.box(0,1,-44,222,5,8,cream,LAMP)
        s.light(0,0,-49,221,39,lava,.97)
        const smash=w.params.illumination[0]
        s.illuminate(0,-13,-55,321,0xff761c,(.69+1.67*smash)*smooth(1.39,2.31,e),.6)
        for(let d of [-1,1]){
          s.cut(133*d,25,-47,29,24,9,black,GRATE)
          s.disc(132*d,22,-54,7,7,gold,GOLD)
          if(dt>=0&&u<1.68)s.group(92*d,0,-51,()=>sparks(s,u,low?9:31,178,182,spark,d,d))
          s.flare(69*d,0,-53,94,cream,1.14*smash)
          s.illuminate(69*d,-17,-67,223,0xffec9b,.86*smash,.62)
        }
      })
    },1,0,0,0,.46,.67)
  }
  function transition(s,w){
    const e=w.ending
    const seal=S.glide(0,1.28,e,.23)-S.glide(1.46,3.01,e,.23)
    if(seal<=0)return
    // The overlapping lips stay locked across the cut, including when a
    // super jump pans the camera to the wall. The stripes cool in sequence.
    for(let d of [-1,1]){
      const x=320+d*(705-459*seal)
      s.at(x,141,289,()=>{
        s.box(0,0,0,526,721,41,0x292343,DECK)
        for(let j=-3;j<=3;j++){
          const x=j*75,level=smooth(.82+j*d*.083,1.91+j*d*.083,e)
          const lamp=tint(lava,ice,level)
          girder(s,w.t,x,0,-46,44)
          for(let a of [-1,1]){
            s.box(x,27*a,-67,76,4,9,lamp,LAMP)
            s.light(x,27*a,-73,59,9,lamp,.72)
            s.box(x,78*a,-61,17,29,7,black,GRATE)
            for(let k=-1;k<=1;k++)s.box(x,78*a+6*k,-65,13,2,3,lamp,LAMP)
          }
        }
        s.box(0,0,-64,524,47,11,gold,STRIPE)
        s.cut(-237*d,0,-73,19,620,23,steel,METAL)
        const edge=tint(0xff6202,ice,smooth(1.15,1.61,e))
        s.box(-237*d,0,-87,4,586,3,edge,LAMP)
        s.illuminate(-235*d,43,-88,269,edge,.43*seal,.4)
        for(let j=-2;j<=2;j++)s.glow(-237*d,j*63,-92,43,edge,.74*seal)
      },1,0,0,0,.48,.61)
    }
  }

  function firebird(s,w){
    const t=w.egg
    if(t<0||t>11.5)return
    const x=t*92-167,y=116+36*cos(t*1.47)
    if(x< -160||x>911)return
    s.at(x,y,217,()=>{
      const angle=t*4.76
      for(let i=0;i<36;i++){
        const u=mod(hash(i)+t*.91,1)
        const xx=-55-u*135,yy=9+34*(cos((t-u)*1.47)-cos(t*1.47))+(hash(i+200)-.5)*33-31*u*u
        s.light(xx,yy,-19,6,2.3,spark,.93*(1-u),.26)
        s.glow(xx,yy,-17,18,lava,.61*(1-u))
      }
      s.ball(0,0,0,34,14,11,0xb3391d,METAL)
      s.ball(14,-1,0,21,13,13,gold,GOLD,-.11)
      s.rod([21,-2,0],[38,-19,0],9,bronze,GOLD,'bell')
      s.ball(41,-16,0,11,9,9,0xbd3115,METAL)
      s.rod([46,-16,0],[64,-9,0],6,gold,GOLD,'tip')
      s.dot(45,-18,-7,3.4,cream,LAMP)
      s.flare(46,-17,-8,13,lava,.87)
      for(let i=0;i<4;i++){
        s.rod([34,-21,i],[14,-28-i*3,i],3,spark,GOLD,'tip')
        const a=sin(angle-i*.35)
        s.rod([-18,0,0],[-71-i*7,11*a+i*4,-3*i],6-i*.54,i%2?red:gold,METAL,'tip')
        s.flare(-68-i*7,11*a+i*4,-3*i,19,lava,.68)
      }
      for(let d of [-1,1]){
        const a=sin(angle+d*.21)
        s.group(6,-4,d*9,()=>{
          s.rod([0,0,0],[-14,0,d*37],7.2,gold,GOLD,'bell')
          s.disc(0,0,0,10,12,bronze,METAL)
          s.disc(0,0,-7,7,5,gold,GOLD)
          s.dot(0,0,-12,3,lava,LAMP)
          s.group(-9,0,d*29,()=>{
            for(let i=0;i<9;i++){
              const end=[-67+7*i,-9+a*14,d*(7*i+3)]
              s.rod([1-i,0,4*d],end,5.24,i%2?gold:0xff7624,GOLD,'tip')
              s.rod([end[0]+7,end[1]+1,end[2]-6*d],end,2.9,spark,LAMP,'tip')
              s.glow(...end,13,lava,.46)
            }
            s.rod([0,0,0],[-7,-5,d*63],4.9,bronze,GOLD,'bell')
          },d*.39*cos(angle),0,0)
        },d*(.31+1.21*a),0,.07)
      }
    },1,.25,0,-.2*sin(t*1.47))
  }
  function welder(s,w){
    const {t}=w,x=mod(237+t*76,1155)-174
    if(x< -121||x>736)return
    s.at(x,137+sin(t*2.6)*12,228,()=>{
      s.cut(0,0,0,42,19,16,steel,METAL)
      s.cut(0,0,-9,31,8,4,black)
      s.box(0,0,-12,21,3,3,ice,LAMP)
      s.flare(0,0,-15,16,ice,.71)
      for(let d of [-1,1]){
        s.cut(d*26,2,0,17,26,23,bronze,METAL)
        s.disc(d*26,4,0,13,8,black,GRATE,PI/2)
        s.disc(d*26,-6,0,12,6,gold,STRIPE,PI/2)
        S.fan(s,15*t,d*26,-11,0,17,steel,4,PI/2)
        s.light(d*26,23,0,9,14,lava,.89,PI,7,d)
        s.rod([d*12,6,0],[d*7,35,0],1.43,black,METAL)
      }
      s.group(0,47,0,()=>{
        s.put('pod',0,0,0,10,14,8,0x134384)
        s.cut(0,-11,0,23,19,22,gold,METAL)
        s.cut(0,-9,-11,19,11,4,black)
        s.box(0,-9,-13,15,4,1,ice,LAMP)
        for(let d of [-1,1]){
          s.rod([d*6,7,0],[d*9,19,0],4,black,METAL)
          s.cut(d*9,19,0,10,8,10,bronze,METAL)
          s.rod([d*7,0,0],[d*17,6,0],4.31,bronze,GOLD)
        }
        s.rod([16,4,0],[24,1,0],2.6,black,METAL)
        s.flare(26,1,-3,9,ice,.67+.39*cos(t*41))
      },0,.07,.21*sin(t*2.63))
    },.89,.17,.09,.062*cos(t*2.6))
  }
  S.scenes[6]=(s,w)=>{
    const {t,low,age,pan,air,change:q,reveal:b}=w
    const forgeTime=w.ending>=1.36,cool=smooth(.44,2.29,w.ending)
    const vent=[357-pan*.12+18*sin(.39*t),79+air*.13]
    w.lighting(tint(0xff793a,0x809dff,cool),tint(0x8b536c,0x746dac,cool),0xff4305,
      tint(0xc73928,0x151342,cool),mix(.00021,.00039,cool),[-.61,-.46,-.54],vent,.39)
    // Preheat the steel as the jaws come together. Impact and sound keep
    // their exact tick, while the reflected energy lingers after contact.
    const dt=w.late-globalThis.Riot.encoreSound[6]/60
    const contact=dt<0?dt:mod(dt*(low?.45:1)+.29,3.74)-.29
    w.params.illumination[0]=(low?.24:1)*smooth(-.22,.015,contact)*smooth(.77,.038,contact)
    if(forgeTime)forge(s,w)
    else{
      S.water(s,w,227,0xff671d,469,LAVA)
      if(q<.48)steelworks(s,w)
      else s.radiance(smooth(.48,.67,q)*(1-smooth(.71,1.31,w.ending)),()=>eruption(s,w))
      tunnel(s,w)
      if(w.leg<.4){
        const ramp=S.glide(.04,.37,w.leg)
        for(let i=0;i<4;i++){
          const x=mod(363*i+441-t*210,1452)-191
          if(x< -151||x>821)continue
          s.at(x,260+120*ramp,249,()=>{
            s.cut(0,1,0,147,24,32,iron,DECK)
            s.cut(0,-10,0,97,12,28,gold,STRIPE)
            s.line([[-52,-9,0],[0,-43,0],[52,-9,0]],6,black,METAL)
            gear(s,t,-13,-36,-9,34,13,bronze,t*3.85)
            s.flare(37,-18,-11,18,lava,.81)
          },1,0,0,-.16*sin(ramp*PI))
        }
      }
    }
    if(w.late>0)transition(s,w)
    welder(s,w)
    if(w.egg>=0&&w.egg<11.5)s.radiance(smooth(11.5,10.97,w.egg),()=>firebird(s,w))
    for(let i=0;i<(low?34:120);i++){
      const k=hash(i+75),a=mod(hash(i+765)+t*(.24+.32*k),1)
      const x=mod(hash(i+31)*874-t*69,894)-146+13*sin(a*5+i)
      s.at(x,314-a*(174+hash(i+555)*236),182+386*k,()=>{
        s.light(0,0,0,1.13+2*k,.78,i%3?0xff8731:0xfff38d,1.42*(1-a),.93)
        s.glow(0,0,0,7.2*k+2,lava,.57*(1-a))
      })
    }
    s.at(320,264,171,()=>{
      for(let i=-8;i<=8;i++){
        const x=i*73-mod(t*344,73)
        s.cut(x,0,0,72,7,8,black,METAL)
        s.box(x,0,-6,48,2,2,0xf46019,LAMP)
        s.light(x,0,-9,41,5,lava,.48)
      }
    })
  }
})(globalThis.Riot.Sets)
