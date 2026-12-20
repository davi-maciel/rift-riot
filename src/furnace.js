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

  const {FOUNDRY,BILLET,PINION,CLINKER,ALLOY}=MAT
  // Involute flank at a 20 degree pressure angle. One unit is the pitch
  // radius. The short root relief and backlash clear the mating tips.
  function hob(teeth){
    const g=new S.Model('pinion'+teeth),alpha=PI/9,base=cos(alpha),depth=1-2.48/teeth
    const inner=depth-.15,tip=1+2/teeth,points=[]
    const involute=a=>Math.tan(a)-a
    const angle=r=>.473*PI/teeth+involute(alpha)-involute(Math.acos(base/r))
    for(let j=0;j<teeth;j++){
      const a=j*tau/teeth,k=angle(base)
      points.push([a-PI/teeth,depth],[a-k-.016,depth+.004])
      for(let i=0;i<=4;i++){const r=mix(base,tip,i/4);points.push([a-angle(r),r])}
      for(let i=4;i>=0;i--){const r=mix(base,tip,i/4);points.push([a+angle(r),r])}
      points.push([a+k+.016,depth+.004])
    }
    const vertex=(i,r,z)=>[r*cos(points[i][0]),r*sin(points[i][0]),z]
    g.outline=points.map((p,i)=>vertex(i,p[1],0))
    g.aperture=inner
    const ring=[[0,-.094,inner],[.13,-.116,inner+.024],[.51,-.116,-.013],[1,-.093,0],
      [1,.103,0],[.12,.103,inner],[0,-.094,inner]]
    for(let i=0;i<points.length;i++){
      const h=(i+1)%points.length
      for(let j=1;j<ring.length;j++){
        const p=(i,j)=>{
          const [u,z,r]=ring[j]
          return [vertex(i,r<=0?points[i][1]+r:r,z),u]
        }
        const [a,b,c,d]=[p(i,j-1),p(h,j-1),p(h,j),p(i,j)]
        const sub=(x,y)=>x[0].map((k,n)=>k-y[0][n])
        const normal=S.norm(S.cross(sub(b,a),sub(d,a)))
        const v=g.vert(a[0],normal,0,a[1])
        g.vert(b[0],normal,1,b[1]);g.vert(c[0],normal,1,c[1]);g.vert(d[0],normal,0,d[1])
        g.tri(v,v+1,v+2);g.tri(v,v+2,v+3)
      }
    }
  }
  for(let n of [12,13,20])hob(n)
  S.relief('webSpoke',[[.12,-.12],[.76,-.061],[.76,.061],[.12,.12]],.14,.19)
  S.lathe('driveHub',[[-.29,.09],[-.28,.18],[-.22,.2],[-.2,.28],[-.17,.32],
    [-.14,.32],[-.11,.27],[.12,.27],[.14,.35],[.19,.35],[.19,.06]],20)
  // Tooth against gap along the line of centres, then equal and
  // opposite travel at the two pitch circles.
  const mate=(a,n,m,theta)=>theta+PI-PI/m+(theta-a)*n/m
  S.gearMate=mate
  function gear(s,t,x,y,z,r,n,c,angle){
    // The bearing and its mounting stay stationary behind the shaft.
    s.group(x,y,z,()=>{
      s.disc(0,0,.21,.41,.16,black,FOUNDRY)
      s.put('pinion'+n,0,0,0,1,1,1,c,PINION,0,0,angle)
      s.ring(0,0,-.109,.81-2.41/n,.028,steel,FOUNDRY)
      s.ring(0,0,-.124,.91-2.41/n,.015,gold,GOLD)
      const count=n>15?8:6
      for(let i=0;i<count;i++){
        s.group(0,0,0,()=>{
          s.put('webSpoke',0,0,0,1,.94,.153,c,FOUNDRY)
          s.put('webSpoke',.087,0,-.082,.78,.39,.039,black,FOUNDRY)
          s.cut(.41,0,-.101,.24,.027,.013,bronze,ALLOY)
          s.put('bar',.869-2.41/n,0,-.125,.038,.038,.043,gold,ALLOY)
          s.put('bar',.869-2.41/n,0,-.149,.021,.021,.015,black,METAL)
          s.put('bar',.23,0,-.205,.037,.037,.039,bronze,ALLOY)
        },0,0,angle+i*tau/count)
      }
      s.put('driveHub',0,0,0,1,1,1,iron,FOUNDRY)
      s.ring(0,0,-.24,.189,.024,gold,GOLD)
      s.disc(0,0,-.281,.143,.14,black,METAL)
      s.put('bar',0,0,-.36,.098,.098,.04,steel,FOUNDRY,0,0,angle)
      s.cut(.055*cos(angle),.055*sin(angle),-.38,.09,.038,.021,gold,ALLOY,angle)
    },0,0,0,r)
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
          s.cut(0,y-12,-12,14,6.5,6,black,FOUNDRY)
          s.box(0,y-12,-15,9,3,2,lava,LAMP)
          s.glow(0,y-13,-18,17,lava,.56+.26*sin(t*4))
        }
      }
    })
  }

  S.lathe('flue',[[0,17],[7,19],[11,19],[13,16.7],[115,11.24],[142,10.3],[153,11.1],[158,12.3],[162,12.2],[162,8],[133,8]],18)
  S.lathe('bosh',[[-38,51],[0,49],[6,50],[9,46],[73,51],[90,49],[106,46],[114,44],[163,29],
    [170,27],[174,14],[174,.1]],30)
  S.sweep('returnPipe',[[0,0,0,3.6],[0,-67,0,3.56],[-2,-79,0,3.7],[-12,-84,0,3.72],[-25,-84,0,3.72]],10,3)
  S.sweep('link',Array.from({length:13},(_,i)=>{
    const a=tau*i/12
    return [2.64*cos(a),6.32*sin(a),0,1.12]
  }),6,1)
  S.lathe('crucible',[[-23,.01],[-23,19],[-21,21],[-18,22],[5,28],[16,30],
    [17,33],[21,33],[22,32],[22,28],[19,27],[-13,18],[-15,1]],26)
  S.relief('slagSpout',[[-.5,-.46],[.5,-.46],[.32,.5],[-.31,.5]],.21,.19)
  function stack(s,t,x,y,z,r,j){
    s.group(x,y,z,()=>{
      s.put('flue',0,0,0,1,1,1,0x683439,MAT.BRICK,PI/2)
      for(let i=0;i<10;i++){
        const y=-15*i-9,h=17.8-i*.78
        s.disc(0,y,0,h,i%2===1?8:4,i%2===1?bronze:iron,FOUNDRY,PI/2)
        if(i%2===0)s.ring(0,y,0,h+.06,1,bronze,ALLOY,PI/2)
      }
      s.disc(0,-149,0,10.67,3,lava,LAMP,PI/2)
      s.ring(0,-161,0,11.8,1.66,iron,FOUNDRY,PI/2)
      s.glow(0,-160,-13,21,lava,.51+.18*sin(t*3.7+j))
      s.glow(0,-147,-13,16,lava,.52)
      if(j%2===0){
        for(let d of [-1,1])s.rod([d*3,-11,-18],[d*3,-136,-12],.72,steel,METAL)
        for(let i=0;i<15;i++)s.box(0,-14-8*i,-18+i*.39,7,1,1.26,bronze,ALLOY)
      }
      S.smoke(s,t,0,-159,0,1.43,0x4f213c,1,j,17)
    },0,0,0,r)
  }
  function furnace(s,t,j){
    s.put('bosh',0,0,0,1,1,1,0x56434a,FOUNDRY,PI/2,0,0,j)
    for(let i=0;i<5;i++){
      const y=-10-i*23
      s.ring(0,y,0,49.2,3.21,iron,FOUNDRY,PI/2)
      s.ring(0,y-6,0,50.1,1.21,i%2?bronze:lava,i%2?ALLOY:LAMP,PI/2)
    }
    stack(s,t,0,-163,0,.5,j)
    for(let i=0;i<9;i++){
      const a=i*PI/8-PI/2
      s.group(53*sin(a),0,-53*cos(a),()=>{
        s.cut(0,-51,0,5.86,121,5,black,FOUNDRY)
        s.cut(0,-57,-2.6,2.17,111,2,steel,ALLOY)
        for(let k=0;k<3;k++)s.cut(0,-23-k*35,-1,7.4,5.16,7.43,bronze,METAL)
        s.rod([0,-109,0],[0,-117,13],2.13,iron,ALLOY)
        s.rod([0,-117,13],[0,-163,26],1.63,steel,FOUNDRY)
        s.rod([0,-113,-4],[0,-129,-4],1.13,bronze,ALLOY)
      },0,-a)
    }
    for(let r of [45,56]){
      s.ring(0,-112,0,r,r===56?3.62:4.14,iron,FOUNDRY,PI/2)
      s.ring(0,-116,0,r,1.33,lava,LAMP,PI/2)
    }
    for(let y of [-122,-129])s.ring(0,y,0,57,1.31,0xdf7a2e,ALLOY,PI/2)
    for(let d of [-1,1]){
      s.put('returnPipe',59*d,-57,0,d,1,1,bronze,FOUNDRY)
      s.disc(59*d,-58,0,5.14,9,steel,ALLOY,PI/2)
      s.rod([22*d,-90,-46],[30*d,-33,-46],2.26,gold,ALLOY)
      s.rod([15*d,-88,-42],[20*d,-73,-53],2.23,iron,METAL)
      s.cut(18*d,-69,-58,6,26,14,bronze,FOUNDRY)
      s.cut(18*d,-66,-65,4,12,3,black,GRATE)
      s.dot(18*d,-75,-65,1.61,spark,LAMP)
    }
    s.cut(0,-73,-50,43,22,14,black,METAL)
    s.cut(0,-72,-59,30,13,8,0xff8105,BILLET)
    s.put('slagSpout',0,-64,-63,35,7,32,bronze,FOUNDRY,.089)
    s.cut(0,-69,-70,25,4,18,0xff9904,BILLET,.03)
    s.put('fall',0,-69,-79,24,101,31,0xff4d02,MAT.CASCADE,0,0,0,j)
    for(let i=0;i<3;i++){
      const x=8*i-8
      s.put('fall',x,-69,-79,4.47,115,33,i===1?0xffb909:0xff7806,MAT.CASCADE,0,0,0,3*j+i)
    }
    s.glow(0,-62,-83,48,lava,.94)
    s.light(0,-33,-99,27,51,spark,.76)
    s.group(0,5,-103,()=>sparks(s,mod(t*1.58+j,1.55),17,44,66,spark,41*j))
  }

  function ladle(s,t,i){
    const lean=.23*sin(t*1.56+i*1.22)
    s.cut(0,0,0,44,12,17,iron,FOUNDRY)
    for(let d of [-1,1]){
      s.disc(12*d,-4,-9,7.6,4.72,black,METAL)
      s.disc(12*d,-4,-13,4.35,3,steel,ALLOY)
      s.rod([0,2,-4],[d*10,5,-4],1.82,bronze,METAL)
    }
    s.group(0,6,0,()=>{
      for(let d of [-1,1]){
        const x=d*25,length=Math.hypot(x,118)
        s.group(8*d,0,0,()=>{
          for(let j=0;j<12;j++)s.put('link',0,(j+.5)*length/12,0,1,1,1,j%2?bronze:steel,
            FOUNDRY,0,PI*.5*(j%2)+.22)
        },0,0,-Math.atan2(x,118))
        s.ring(d*33,118,0,4.11,1.03,gold,ALLOY)
        s.cut(d*31,125,0,8,13,9,iron,FOUNDRY)
        s.disc(d*31,127,0,5,18,bronze,ALLOY,0,PI/2)
      }
      s.group(0,127,0,()=>{
        s.put('crucible',0,0,0,1,1,1,0x544352,FOUNDRY,PI/2)
        for(let y of [-21,-16,9,19])s.ring(0,y,0,y<0?32.8:27-y*.27,1.52,bronze,ALLOY,PI/2)
        // The bath settles towards horizontal with a little phase lag.
        s.put('drum',0,-17,0,26.4,26.4,4.2,0xff6706,BILLET,PI/2,0,-.126*sin(t*1.56+i-.25))
        s.cut(0,-2,-28,36,16,5,black,ALLOY)
        s.cut(0,9,-27,37,6,6,gold,STRIPE)
        s.text('0'+(i+1),0,-3,-31,10.14,cream)
        for(let d of [-1,1])s.dot(15*d,-2,-31,1.48,bronze,GOLD)
        s.light(0,-35,0,25,29,lava,.84,0,7,t)
        s.glow(0,-19,-26,36,lava,.66+.17*sin(t*7))
        for(let j=0;j<8;j++){
          const u=mod(hash(j)+t*(.68+.67*hash(j+77)),1)
          s.light(38*(hash(j+13)-.5)+4*sin(u*5),-20-u*37,-21,1.14,2.13,cream,.94*sin(u*PI))
        }
      })
    },0,0,lean)
  }
  function steelworks(s,w){
    const {t}=w
    s.at(320,208,1889,()=>{
      for(let i=0;i<13;i++){
        const x=mod(87*i-t*8,1131)-563,h=33+49*hash(i*22)
        s.cut(x,-h/2,0,87,h,44,0x281632,MAT.BRICK)
        for(let j=-2;j<=2;j++){
          s.cut(x+14*j,-h*.63,-23,11,14,3,black,GRATE)
          s.box(x+14*j,-h*.63,-25,8,9,2,hash(i+j)>.56?lava:bronze,LAMP)
          s.box(x+14*j,-h*.63,-26,9,1.23,1.3,iron,METAL)
          s.cut(x+14*j,-h*.3,-24,11,h*.34,4,iron,CABIN)
        }
        for(let d of [-1,1]){
          s.cut(x+d*21,-h-3,0,47,6,51,iron,GRATE,.28*d)
          s.cut(x+d*41,-h*.43,-21,7,h*.95,14,steel,FOUNDRY)
        }
        stack(s,t,x,-h,0,.34+hash(i*29)*.72,i)
      }
    })
    s.at(320,141+25.8*.33,1091,()=>{
      s.box(0,7,0,1200,12,32,iron,METAL)
      for(let d of [-1,1])s.box(0,.56,4.884*d,1200,1.12,1.13,steel,ALLOY)
      s.rod([-532,-20.46,0],[532,-20.46,0],.46,black,METAL)
      s.box(0,7,-17,1200,5,2,black,GRATE)
      for(let i=-20;i<=20;i++){
        s.rod([i*27,2,-19],[i*27+14,13,-19],1.27,bronze,METAL)
        s.rod([i*27+14,13,-19],[i*27+27,2,-19],1.27,bronze,METAL)
        if(i%4===0){
          s.rod([i*27,1,0],[i*27,111,0],7,black,METAL)
          s.rod([i*27,7,12],[i*27,-28,12],1.42,steel,ALLOY)
          s.rod([i*27,-25,12],[i*27,-25,-6],1.08,steel,ALLOY)
          s.rod([i*27,-25,0],[i*27,-20,0],.94,black,METAL)
          s.line([[i*27-33,6,0],[i*27,28,0],[i*27+33,6,0]],3,iron,METAL)
          s.flare(i*27,2,-21,14,lava,.86)
        }
      }
    })
    S.train(s,w,mod(381+t*71,1346)-191,141,1091,4,.33)
    for(let j=0;j<3;j++){
      const x=mod(727+j*136-29*t,1248)-191
      if(x< -157||x>817)continue
      s.at(x,217,815+j*11,()=>furnace(s,t,j))
    }
    s.at(320,-25,547,()=>{
      s.cut(0,0,0,1147,11,19,black,DECK)
      s.cut(0,1,-11,1134,5,5,gold,STRIPE)
    })
    for(let i=0;i<3;i++){
      const x=mod(95+i*427-t*90,1281)-114
      if(x< -113||x>770)continue
      s.at(x,-17,547,()=>ladle(s,t,i),1,.15)
    }
  }
  function compressor(s,t,x,i){
    const draw=57*sin(t*2.94+i*PI*.5)
    s.group(x,0,-53,()=>{
      s.disc(0,0,0,4.5,362,0xaaa4b1,ALLOY,PI/2)
      for(const d of [-1,1]){
        s.rod([6*d,-151,-2],[6*d,151,-2],1.33,bronze,GOLD)
        s.disc(0,132*d,0,10.6,68,iron,FOUNDRY,PI/2)
        for(const h of [100,110,135,147]){
          s.disc(0,h*d,0,12.2,4.3,h===110?gold:steel,ALLOY,PI/2)
        }
        s.cut(0,122*d,-10,11,16,4,black,GRATE)
        s.box(0,122*d,-13,3,11,2,draw*d>26?cream:lava,LAMP)
        s.cut(0,96*d,9,28,12,32,black,METAL)
        s.cut(0,94*d,-9,27,8,4,gold,STRIPE)
        s.put('bar',9*d,95,-12,2.7,2.7,4,bronze,GOLD)
      }
      s.disc(0,draw,0,12.3,48,0x8e3f25,FOUNDRY,PI/2)
      for(const h of [-21,-13,13,21])s.disc(0,draw+h,0,13.2,3.92,steel,ALLOY,PI/2)
      s.cut(0,draw,-12,18,18,8,black,METAL)
      s.disc(0,draw,-16,6,4.7,bronze,ALLOY)
      s.put('bar',0,draw,-19,3,3,3,steel,METAL)
    })
  }
  function tunnel(s,w){
    const {t,leg}=w
    if(leg<=0||leg>=1)return
    // One rigid hall attached to the track, not two separate wipes. The
    // axles and pistons now travel with their brackets for the entire shot.
    const move=1320*(1-2*S.glide(0,1,leg,.17))
    s.at(320+move,142,339,()=>{
      s.box(0,0,76,1644,618,53,0x381a29,DECK)
      for(let j=-4;j<=4;j++){
        const x=j*184
        s.box(x,0,37,148,525,18,black,GRATE)
        for(let i=-2;i<=2;i++){
          s.cut(x,82*i,29,197,6,18,iron,METAL)
          s.cut(x,82*i+4.6,18,178,4,13,lava,LAMP)
          s.light(x,82*i+4.6,9,115,18,lava,.67)
        }
      }
      for(let i=-4;i<=4;i++){
        const x=i*183
        if(x+move>609||x+move< -786)continue
        if(!w.low)for(const d of [-1,1]){
          s.disc(x+34*d,88*d,23,30,8,black,METAL)
          S.fan(s,5*t*d,x+34*d,88*d,12,29,0x6a6185,7)
          s.ring(x+34*d,88*d,12,31,2.8,bronze,FOUNDRY)
        }
        if(i<4)for(let j=-1;j<=1;j++){
          const n=j?12:20,r=91.5*n/20
          const center=i%2?mate(t*1.47,20,20,0):t*1.47
          const a=j?mate(center,20,12,j*PI/2):center
          gear(s,t,x+91.5,j*(91.5+r),-10,r,n,j?0xc96d30:0xb66431,a)
        }
        girder(s,t,x,-1,-29,29)
        if(abs(i)<4)compressor(s,t,x,i)
      }
      for(let d of [-1,1]){
        // Tie the last row of beams back into a return wall. Perspective
        // exposes the end bay long before its front lintel crosses camera.
        s.group(0,0,0,()=>{
          s.cut(823,0,29,25,526,53,iron,FOUNDRY)
          s.cut(818,0,2,17,509,11,bronze,ALLOY)
          s.box(819,0,-5,4,504,5,spark,LAMP)
          s.cut(759,0,4,9,510,22,black,METAL)
          for(let j=-3;j<=2;j++){
            const y=j*82+5
            s.rod([756,y,0],[811,y+79,0],4.31,steel,FOUNDRY)
            s.rod([811,y,0],[756,y+79,0],4.31,bronze,ALLOY)
            s.disc(783.5,y+39.5,-3,9,7,black,METAL)
            s.put('bar',783.5,y+39.5,-8,4.1,4.1,4,gold,ALLOY)
            s.cut(819,y,-6,32,18,11,black,FOUNDRY)
            s.cut(819,y,-12,26,9,4,gold,STRIPE)
          }
        },0,0,0,d,1,1)
        girder(s,t,d*711,0,-53,71)
        s.box(0,167*d,-66,1383,18,28,steel,METAL)
        s.box(0,167*d,-82,1379,9,2,gold,STRIPE)
        for(let j=-3;j<=3;j++){
          s.cut(j*183,167*d,-82,38,24,11,iron,FOUNDRY)
          for(const k of [-1,1])s.put('bar',j*183+k*11,167*d,-88,4,4,5,steel,ALLOY)
        }
      }
    })
  }
  const cone=new S.Model('stratovolcano')
  cone.grid(184,49,(u,v)=>{
    const a=u*tau
    const path=a*17+.83*sin(13*v+a*5)+.47*sin(4*v+a*7)
    const ridge=abs(sin(path)),k=hash(Math.round(u*184)%184+Math.round(v*49)*187)
    const r=31+283*v**1.41+6*cos(5*a+.8*v*v)+4*sin(a*11+8*v*v)
    const h=5+177*v+7*cos(a*4+v*2)-5.9*sin(13*a)-ridge*(4+v*12)+1+2*k+2.57*sin(a*32+v*29)
    return [[r*cos(a),h,(r*.33+5)*sin(a)],null,u,v]
  },true)
  S.crease(cone,PI*.375)
  cone.outline=[[-318,168],[-130,84],[-36,0],[28,0],[131,88],[308,168]]
  function eruption(s,w){
    const {low,t,reveal:b}=w
    const [x,y]=w.params.source
    s.at(x,y,1959,()=>{
      s.put('stratovolcano',0,0,0,1,1,1,black,MAT.MAGMA)
      s.put('oval',0,5,0,33,9,16,lava,BILLET)
      s.group(0,0,0,()=>s.ring(0,0,0,32,2.73,spark,BILLET,PI/2),0,0,0,1,1,.43)
      for(let j=0;j<(low?8:24);j++){
        const k=hash(j*7+47),f=mod(t*(.27+.23*k)+hash(j*93),1)
        const angle=j*2.4+sin(j),r=f*(112+k*94),rise=f*(252+121*k)
        const size=.81+3.17*hash(41*j+74)
        const x=cos(angle)*r,y=4-rise+f*f*472,z=sin(angle)*r*.51-11
        s.put('pebble',x,y,z,size,1.29*size,size,black,CLINKER,f*9,j+f*16,f*21,j)
        s.glow(x,y,z-3,9+size,lava,sin(f*PI)*.86)
        s.light(x,y,z-4,3.25*size,.85,spark,.69*sin(f*PI),Math.atan2(944*f-252-121*k,cos(angle)*(112+k*94)))
      }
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
        s.put('pebble',23,8,-6,34,28,20,0x231329,CLINKER,.55,i,t*.13,87+i)
        for(let j=-1;j<=1;j++){
          s.put('rock',j*32,-5-12*hash(j+i),-13+j*3,18,29+12*k,13,0x332134,
            j===1?ROCK:CLINKER,.15,j+i,.37*j,73+j+i)
        }
        s.light(0,-4,-41,54,25,lava,.59)
        sparks(s,mod(t+i,5.6),17,84,89,spark,i)
      },.47+.88*k)
    }
  }

  // A twin-start power screw. Each nut rides on the travelling crosshead.
  // Advance the helix by exactly one lead per turn, reversing the handedness
  // on the far side so the two guide assemblies share one stroke.
  const lead=68,thread=new S.Model('leadScrew')
  const land=[[-8,13.7],[-4.3,21.5],[-3.4,22.5],[3.4,22.5],[4.3,21.5],[8,13.7]]
  thread.grid(168,land.length-1,(u,v,i,j)=>{
    const a=tau*u*7,[dy,r]=land[j]
    return [[cos(a)*r,dy+lead*(u*7-2.34),sin(a)*r],null,u,v]
  },true)
  // A winding strip for the software path. Retain the helix, including
  // its depth, so turning the screw cannot broaden into a flat plate.
  thread.outline=[-1,1].flatMap(sign=>Array.from({length:169},(_,i)=>{
    const u=(sign<0?i:168-i)/24
    return [22*cos(tau*u),lead*(u-2.34)+sign*5,22*sin(tau*u)]
  }))
  S.lathe('screwNut',[[-29,20],[-28,29],[-24,31],[-20,31],[-18,26.3],[18,26.3],
    [21,31],[25,31],[29,30],[29,21]],24)
  S.lathe('pressSeal',[[-11,37],[-11,42],[-7,48],[-4,48],[-2,47],[0,49],
    [12,49],[15,48],[21,42],[21,36]],28)
  S.relief('linkage',[[0,-22],[35,-20],[87,-10],[92,-4],[92,9],[24,18],[0,18]],.13,.2)
  S.relief('hammerDie',[[-.5,-.5],[.5,-.5],[.5,-.21],[.46,.5],[-.46,.5],[-.5,-.21]],.07,.1)
  S.relief('hotSteel',[[-.49,-.5],[.49,-.5],[.5,-.23],[.5,.36],[.48,.5],[-.48,.5],[-.5,.36],[-.5,-.23]],.14,.07)
  S.relief('anvil',[[-.5,-.5],[.5,-.5],[.5,-.11],[.37,.45],[-.37,.45],[-.5,-.11]],.081,.11)
  function jack(s,d,y,open){
    const x=d*191,turn=tau*y/lead
    s.group(x,0,-4,()=>{
      s.disc(0,110,0,14.51,510,steel,METAL,PI/2)
      for(let j=0;j<2;j++){
        s.put('leadScrew',0,0,0,1,1,d,0xc88243,FOUNDRY,0,d*(turn+j*PI))
      }
      s.put('screwNut',0,y,0,1,1,1,iron,FOUNDRY,PI/2)
      s.cut(0,y,-18,45,39,24,0x385175,DECK)
      s.cut(0,y,-30,32,33,7,gold,STRIPE)
      s.disc(0,y,-34,15,9,black,FOUNDRY)
      s.ring(0,y,-39,12.8,1.42,steel,ALLOY)
      s.disc(0,y,-39,8.4,5,0x606381,ALLOY)
      s.put('bar',0,y,-42,5,5,4,bronze,GOLD)
      for(let j of [-1,1]){
        s.ring(0,y+23*j,0,31,1.13,gold,GOLD,PI/2)
        s.ring(0,y+17*j,0,26.5,1.53,j===1?spark:ice,LAMP,PI/2,0,0,.52)
        s.put('bar',j*17,y+14,-31,2.71,2.71,5,steel,METAL)
        s.put('bar',j*17,y-14,-31,2.71,2.71,5,steel,METAL)
      }
      s.cut(0,260,0,67,64,68,iron,FOUNDRY)
      s.disc(0,227,0,34,14,black,METAL,PI/2)
      s.ring(0,221,0,30,3.4,bronze,GOLD,PI/2)
      s.cut(0,248,-34,53,31,6,steel,ALLOY)
      s.box(0,246,-38,39,16,3,black,GRATE)
      s.box(0,245,-40,25,2,2,ice,LAMP,0,0,0,.43+.51*open)
    })
    s.group(84*d,y,0,()=>{
      s.put('linkage',0,0,0,1,1,31,0x524257,FOUNDRY)
      s.put('linkage',8,-1,-16,.81,.66,5,bronze,ALLOY)
      s.put('linkage',14,-1,-19,.68,.38,4,black,METAL)
      s.cut(43,0,-21,47,3.6,2,ice,LAMP,0,0,0,.29+.43*open)
      for(let k of [26,65,82])s.put('bar',k,-.97,-22,3,3,3,steel,METAL)
    },0,0,0,d,1,1)
  }
  function press(s,w,y,open){
    const {t}=w
    s.cut(0,-54,0,521,53,109,0x2f324e,DECK)
    s.box(0,-35,-53,509,8,7,gold,STRIPE)
    s.disc(0,-53,0,56,74,iron,FOUNDRY,PI/2)
    s.ring(0,-15,0,48,6,bronze,GOLD,PI/2)
    s.group(0,y,0,()=>{
      s.disc(0,-239,0,35,328,0xbcc1d0,ALLOY,PI/2)
      for(let j=0;j<3;j++){
        s.ring(0,-143-j*22,0,35,1.14,black,METAL,PI/2)
      }
      s.put('pressSeal',0,-105,0,1,1,1,0x745046,FOUNDRY,PI/2)
      s.ring(0,-113,0,48,2.61,gold,GOLD,PI/2)
      s.ring(0,-101,0,48,1.83,spark,LAMP,PI/2)
      for(let d of [-1,1]){
        s.rod([43*d,-116,0],[78*d,-70,0],5.1,bronze,METAL,'bell')
        s.disc(62*d,-202,0,5.57,264,0xadbed6,ALLOY,PI/2)
        s.disc(62*d,-98,0,9.5,49,iron,FOUNDRY,PI/2)
        for(const h of [-79,-112,-119])s.ring(62*d,h,0,9.5,1.3,h===-112?steel:gold,GOLD,PI/2)
        s.flare(62*d,-121,-9,22,spark,.6+.14*sin(t*7.2))
        s.cut(91*d,-54,0,32,62,49,bronze,FOUNDRY)
        s.cut(91*d,-55,-26,23,43,9,black,GRATE)
        for(let j=0;j<5;j++)s.box(91*d,-41-7*j,-31,15,2.45,3,j<4.7*open?spark:red,LAMP)
        for(let k of [-28,-80])s.put('bar',91*d,k,-25,4.2,4.2,7,steel,ALLOY)
      }
      s.cut(0,-61,0,159,54,61,iron,DECK)
      s.cut(0,-68,-31,144,25,6,bronze,FOUNDRY)
      s.cut(0,-68,-34,123,22,4,black,GRATE)
      s.text('WORLD FORGE',0,-68,-37,11,cream)
      s.cut(0,-37,0,172,33,79,0x55546c,ALLOY)
      s.cut(0,-38,-43,152,22,9,gold,STRIPE)
      for(let d of [-1,1]){
        for(let i of [30,48])s.put('bar',80*d,-i,-40,2.5,2.5,4,black,METAL)
        s.disc(65*d,-68,-35,4.1,4,steel,ALLOY)
        s.put('bar',65*d,-68,-38,2.58,2.58,4,black,METAL)
      }
      s.put('hammerDie',0,-11,0,213,22,89,0x52384c,FOUNDRY)
      s.cut(0,-14,-44,191,9,5,bronze,GOLD)
      s.box(0,-4,-44,181,2.1,3,spark,LAMP,0,0,0,.63)
      for(let j=-5;j<=5;j++)s.put('bar',17*j,-14,-47,2.18,2.18,3,black,METAL)
    })
    for(let d of [-1,1])jack(s,d,y-57,open)
  }
  function forge(s,w){
    const {late,ending:e,t,low}=w
    const dt=late-globalThis.Riot.encoreSound[6]/60
    const u=mod(dt*(low?.45:1),3.74)
    const open=dt<0?1-smooth(-.51,0,dt)**2:smooth(.18,1.41,u)*(1-smooth(3.22,3.74,u)**2)
    const enter=1-smooth(0,1.84,e),bottom=203-138*open
    const force=w.params.illumination[0]
    // The bar sits on the anvil. It yields under the die only after
    // contact. New stock advances on the return stroke.
    const advance=dt<0?1:smooth(1.14,2.97,u)
    const gauge=min(8+138*open,8+5*advance)
    s.at(320,0,786,()=>{
      s.box(0,0,43,1097,726,57,0x18234b,DECK)
      for(let i=-6;i<=6;i++){
        const x=99*i
        s.cut(x,104,6,73,396,23,0x192550,GRATE)
        for(let j=-2;j<13;j++){
          s.cut(x,26*j,0,78,6,21,0x343558,METAL)
          s.box(x,26*j,-11,67,1,2,j>6?red:0x2f74ff,LAMP)
        }
        s.rod([x-44,-151,-12],[x-44,320,-12],5,steel,METAL)
        s.rod([x-34,-151,-12],[x-34,320,-12],3,bronze,GOLD)
        for(let y of [-52,260])s.cut(x-39,y,-4,22,9,28,black,FOUNDRY)
        if(abs(i)%2===1)for(let j=0;j<4;j++){
          s.cut(x-39,j*78,-16,18,9,9,iron,FOUNDRY)
          s.put('bar',x-39,j*78,-21,2.71,2.71,4,gold,ALLOY)
        }
        s.light(x,82,-32,63,184,0x4275ff,.47,.21,11)
      }
      for(let d of [-1,1]){
        const x=208*d
        const pitch=Math.hypot(38,130)/33,turn=d*t*1.23
        // Anchor the stationary end of each drive in the backing plate.
        s.disc(x,163,-1,21,48,black,FOUNDRY)
        s.disc(x+38*d,33,-4,14,51,black,FOUNDRY)
        gear(s,t,x,163,-39,20*pitch,20,bronze,turn)
        gear(s,t,x+38*d,33,-39,13*pitch,13,gold,mate(turn,20,13,Math.atan2(-130,38*d)))
        for(let j=0;j<2;j++){
          const h=j*144+57
          s.disc(348*d,h,-12,57,18,black,GRATE)
          S.fan(s,-t*d*(1+j*2),348*d,h,-25,45,0x415079,7)
          s.ring(348*d,h,-26,49,3,bronze,ALLOY)
          s.ring(348*d,h,-28,54,2,steel,FOUNDRY)
        }
      }
    },1,0,0,0,.51,.74)
    s.at(320,0,537,()=>{
      press(s,w,bottom-130*enter,open)
      s.group(0,211+120*enter,0,()=>{
        s.cut(0,62,0,319,70,112,iron,DECK)
        s.put('anvil',0,18,0,304,36,94,0x4a4059,FOUNDRY)
        s.cut(0,7,-46,268,11,7,bronze,METAL)
        s.put('hotSteel',0,-gauge*.5,0,230,gauge,86,0xff5212,BILLET,0,0,0,advance*7)
        s.light(0,-5,-49,202,35,lava,.68+.31*force)
        s.illuminate(0,-13,-55,321,0xff761c,(.69+1.67*force)*smooth(1.39,2.31,e),.6)
        s.cut(0,24,-47,147,14,4,black,GRATE)
        for(let j=-6;j<=6;j++){
          s.cut(j*10,23,-50,6,9,4,steel,FOUNDRY,.48)
          s.box(j*10+2,22,-52,1,7,2,0xff5823,LAMP,.48,0,0,.27+.41*force)
        }
        for(let d of [-1,1]){
          s.cut(131*d,24,-49,32,36,9,black,FOUNDRY)
          s.disc(131*d,22,-54,13,7,steel,ALLOY)
          s.ring(131*d,22,-59,10,2,bronze,GOLD)
          s.put('bar',131*d,22,-59,7,7,8,black,METAL,0,0,advance*tau)
          for(let j=0;j<2;j++){
            const x=d*(123+19*j)
            s.disc(x,8,0,8.4,94,steel,ALLOY)
            s.disc(x,8,-48,6.8,6,iron,FOUNDRY)
            s.cut(x,8,-52,9,1.6,3,gold,GOLD,-advance*tau*2)
          }
          for(let j=0;j<4;j++)s.put('bar',d*(81+j*9),21,-44,2.9,2.9,11,gold,ALLOY)
          if(dt>=0&&u<1.68)s.group(93*d,-7,-51,()=>sparks(s,u,low?9:31,178,182,spark,d,d))
          s.flare(71*d,-6,-53,74,cream,.97*force)
          s.illuminate(71*d,-17,-67,223,0xffec9b,.81*force,.62)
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
          s.cut(x,0,-28,31,472,29,black,DECK)
          girder(s,w.t,x,0,-46,44)
          for(let a of [-1,1]){
            s.cut(x,27*a,-61,76,8,12,black,FOUNDRY)
            s.box(x,27*a,-67,76,4,5,lamp,LAMP)
            s.light(x,27*a,-73,59,9,lamp,.72)
            s.box(x,78*a,-59,17,29,12,black,GRATE)
            for(let k=-1;k<=1;k++)s.box(x,78*a+6*k,-65,13,2,3,lamp,LAMP)
          }
        }
        s.box(0,0,-64,524,47,11,gold,STRIPE)
        s.cut(-237*d,0,-70,19,620,30,steel,METAL)
        const edge=tint(0xff6202,ice,smooth(1.15,1.61,e))
        s.box(-237*d,0,-85,4,586,3,edge,LAMP)
        s.illuminate(-235*d,43,-88,269,edge,.43*seal,.4)
        for(let j=-3;j<=3;j++){
          const y=j*63,lock=smooth(.87,1,seal)
          s.glow(-237*d,y,-92,43,edge,.74*seal)
          s.cut(-216*d,y,-65,19,21,26,iron,METAL)
          s.cut(-216*d,y,-78,27,25,15,black,FOUNDRY)
          s.cut(-231*d,y,-87,39,10,9,black,METAL)
          s.disc(-216*d,y,-86.7,9,8,0x7a6975,ALLOY)
          s.cut(-216*d,y,-91,13,3,3,gold,GOLD,d*lock*PI/2)
          const reach=(j%2?-d:d)>0?231.7+11*lock:220.7
          s.cut(-reach*d,y,-94,24,7,6,bronze,FOUNDRY)
          s.box(-(reach+6)*d,y,-98,8,3,2,edge,LAMP)
        }
      },1,0,0,0,.48,.61)
    }
  }


  // The phoenix turns into the upstroke. The wrist finishes its arc
  // after the shoulder and the outside feathers fan on the downstroke.
  S.form('firebird',[[-37,1,.14,.14],[-28,1,6,6],[-16,.8,10,11],[0,1,14.7,13],
    [11,0,14,12],[22,-4,11,9.5],[29,-11,8,7],[34,-17,7.8,7.3],[39,-18,4,5],[42,-18,.1,.11]],22)
  S.foil('sunwing',[[0,0,12,5.1],[9,-2,15.7,5.2,-1],[22,.5,16,4.33,-2],[30,2,12,3.45,-1],
    [37,1,6,2],[40,2,.1,.1]],false,12,2)
  S.foil('sickle',[[0,.01,.15,.13],[.18,.01,.81,.62],[.61,-.17,1,.87],
    [.82,-.38,.72,.54],[.96,-.83,.23,.21],[1,-1.25,.02,.01]],false,9,2)
  S.form('auricBill',[[0,0,3.23,5.4],[3,-.61,4.31,5.71],[7,0,3.31,4.28],
    [10,1.37,2.63,2.85],[13,4,1.64,1.61],[14,7,.14,.15]],14,.71)
  const carmine=0xae1824,wine=0x421123,amber=0xffb528
  function fanWing(s,t,beat,d){
    const swing=sin(beat),wrist=sin(beat-.84),flare=sin(beat-1.23)
    s.group(6,-4,6*d,()=>s.group(0,0,0,()=>{
      s.put('sunwing',0,0,0,1,1,1,carmine,FOUNDRY)
      // Secondaries, then flexible flight feathers anchored in the wrist.
      for(let i=0;i<7;i++){
        const a=i/6
        s.put('sickle',-5,1.64,2.5+i*3.64,6.72,1.92,29+9*a,i%2?0xd8341c:carmine,
          MAT.PLUMAGE,-.11+.18*flare,-1.57+.38*a,-.17,i)
        s.put('sickle',5,-2.77,1+i*4.21,5.51,2.29,23+3*a,i%2?bronze:gold,
          MAT.PLUMAGE,-.09,-1.4+.24*a,-.16,i)
      }
      s.group(2,-1,29,()=>{
        for(let i=0;i<10;i++){
          const u=i/9,span=55+7*sin(u*PI)-18*u*u
          const angle=-.23-(1.15+.071*flare)*u
          s.put('sickle',9-19*u,0,-4+7*u,6.91,2.15,span,i%2?0x661545:0x981742,
            MAT.PLUMAGE,.11*flare+.041*i,angle,.22*sin(beat*.52+i),20+i)
          s.put('sickle',10-18*u,-1,-6+7*u,5.87,2.63,span*.72,i%2?0xff9f23:0xffd441,
            MAT.PLUMAGE,.12+.061*flare+.037*i,angle,-.06,i)
          s.put('sickle',10-17*u,2.1,-7+7*u,5.3,1.93,span*.65,i%2?0xff9021:0xf23a13,
            MAT.PLUMAGE,-.02+.05*flare+.042*i,angle,.09,i+1)
        }
        s.put('sickle',9,0,-8,5.5,3.74,36,0xffc430,MAT.PLUMAGE,.18,-.1)
      },.56*(wrist-swing)+.13,-.081+.13*wrist)
      s.rod([10,0,0],[14,-1,27],2.94,amber,GOLD,'bell')
      s.disc(11,-1,26,4.44,5,gold,ALLOY,PI/2)
      s.put('jewel',11,-3,26,2.88,2,3,ice,MAT.PRISM)
    },.37+1.02*swing,.083*flare,-.11),0,0,0,1,1,d)
    s.group(6,-4,13*d,()=>{
      s.put('oval',0,0,0,10,8.5,4.3,bronze,ALLOY)
      s.ring(0,0,-3.4,6.8,.97,gold,GOLD)
      s.put('jewel',0,0,-4.1,5.34,5.34,2.3,0x005193,MAT.PRISM)
      s.put('lozenge',0,0,-6.5,4.72,7.2,1.37,ice,LAMP,0,0,.5*beat)
      s.glow(0,0,-8,10,ice,.42)
    },0,0,0,1,1,-d)
  }
  function ribbons(s,t){
    for(let j=-2;j<=2;j++){
      const l=115-19*abs(j)
      const controls=Array.from({length:8},(_,i)=>{
        const u=i/7,b=t*4.01-.58*i+j*.53
        const r=1.91+1.54*(1-u)+3.18*Math.exp(-((u-.77)**2)*113)
        return [-22-l*u,1+11*j*u+(.51+13*u)*sin(b)-11*u*u,j*3+4*u*cos(b),i===7?.12:r]
      })
      const plume=s.tube('trainFeather'+(j+2),controls,j%2?0xff7719:carmine,MAT.PLUMAGE,9,3,j+52)
      plume.attach(s,.803,0,r=>{
        s.put('lozenge',0,0,0,22,r*1.71,3.1,wine,METAL)
        s.put('lozenge',0,0,-1.14,16,r*1.16,2.11,0xffb729,GOLD)
        s.put('jewel',0,0,-2.54,5.1,1.8,1,j%2?cream:ice,LAMP)
      },.94)
      const tip=controls[7]
      s.flare(tip[0],tip[1],tip[2],10,amber,.47)
    }
  }
  function phoenixHead(s,t){
    s.group(38,-18,0,()=>{
      s.put('orb',1,0,0,13,10.2,9.4,0x981238,MAT.LACQUER,-.18)
      s.put('auricBill',9,-.3,0,1,1,1,amber,GOLD)
      s.put('oval',12,3.3,0,7.82,1.75,4.3,wine,METAL,0,0,.11)
      s.put('oval',12,4.46,0,6.51,1.87,4.19,gold,GOLD,0,0,.23+.13*cos(t*4))
      for(let i=0;i<5;i++){
        s.put('sickle',-3,-4.5,2*i-4,3.32,2.4,25+7*sin(i+.5),i%2?0xffca28:0xcb152a,MAT.PLUMAGE,
          0,-1.55+.09*i,.33+.46*sin(i*.84)+.081*sin(t*4+i),40+i)
      }
      for(let d of [-1,1]){
        s.group(0,0,d*7.81,()=>{
          s.put('oval',3,-1,0,8,4.3,1.93,wine,METAL,0,0,.27)
          s.ball(4,-2,-1.42,4.12,3.02,1.54,cream,LAMP,.29)
          s.dot(5,-1.92,-2.31,1.89,black,METAL)
          s.dot(5.83,-2.63,-4.03,.68,ice,LAMP)
          s.put('sickle',10,-2,-1,2.11,2.23,19,gold,MAT.PLUMAGE,0,-PI/2,.34)
          s.put('sickle',8,3,-1,2.24,1.83,16,0x241632,MAT.LACQUER,0,-PI/2,-.29)
          s.put('sickle',7,3.51,-1.72,1.43,1.91,13,0xffdc5a,GOLD,0,-PI/2,-.29)
          s.flare(4,-2,-5,8,0xff991d,.39)
        },0,0,0,1,1,-d)
      }
    },0,-.09,-.064+.087*sin(3*t))
  }
  // The foot trails the thigh. Flex the hock once per beat, with the
  // far leg tucked a little higher. The claws curl under each toe pad.
  function talons(s,a,d){
    const fold=.5+.5*cos(a-.73+.33*d)
    const hock=[-6-3*fold,17-1.47*fold,7.2*d]
    s.rod([1,7,6*d],hock,3.91,wine,METAL,'bell')
    s.group(...hock,()=>{
      const heel=[-7,5.3,0]
      s.dot(0,0,0,2.54,bronze,ALLOY)
      s.rod([0,0,0],heel,2.04,bronze,ALLOY,'bell')
      s.rod([-3,2.27,0],[-5,3.79,0],2.01,amber,GOLD,'drum')
      s.ball(...heel,2.83,1.87,2.21,wine,METAL,-.34)
      for(let j=-1;j<=1;j++){
        const bend=[-12.36-j*1.37,6.19-1.71*j,2.03*j]
        const root=[-6.57,5.41-.69*j,j]
        s.rod(root,bend,1.31,bronze,ALLOY,'bell')
        s.dot(...bend,1.14,amber,GOLD)
        s.rod(bend,[bend[0]+1.36-.44*j,bend[1]+3.37,bend[2]],1.04,0x44152b,METAL,'tip')
      }
    },0,-.13*d,.04+.29*fold+.12*d)
  }
  function firebird(s,w){
    const t=w.egg
    if(t<0||t>11.5)return
    const x=t*92-167,y=116+36*cos(t*1.47)
    if(x< -160||x>970)return
    const a=t*4.76
    s.at(x,y,37,()=>{
      for(let i=0;i<41;i++){
        const u=mod(hash(i)+t*.91,1)
        const xx=-83-u*109,yy=9+34*(cos((t-u)*1.47)-cos(t*1.47))+(hash(i+200)-.5)*37-31*u*u
        const f=.83*smooth(0,.13,u)*(1-u)
        s.light(xx,yy,-19,5,1.44,spark,f,.26)
        s.glow(xx,yy,-17,14,lava,.68*f)
      }
      ribbons(s,t)
      s.put('firebird',0,0,0,1,1,1,0xa31c2a,MAT.LACQUER)
      s.put('firebird',0,4,0,.97,.88,.91,amber,ALLOY)
      for(let d of [-1,1]){
        for(let i=0;i<4;i++){
          s.put('sickle',19+i*4,-1-i*4,(10-i)*d,4.37,2.14,22-i*1.94,i%2?bronze:0xe55021,
            MAT.PLUMAGE,0,-PI/2,-.53,i)
        }
        talons(s,a,d)
        fanWing(s,t,a,d)
      }
      phoenixHead(s,t)
      s.glow(-24,0,11,51,lava,.42)
    },.96,.21+.07*cos(a),-.14,-.16*sin(t*1.47))
  }

  // Two pairs of ducted fans; the trailing pair ride slightly higher.
  // The pilot, harness and workpiece all swing from the same swivel.
  S.lathe('duct',[[-9.6,9.7],[-9.2,11.3],[-8.4,12.2],[-5,12.6],[2,11.6],[4,10.41],
    [6,8.27],[8,8.52],[9.1,8.4],[9.1,6.54],[2,6.22],[-3,9.58],[-9.6,9.7]],18)
  S.form('crawler',[[-24,-1,.3,.3],[-20,-1,5.7,8],[-10,0,7.1,12],[5,.3,8.1,12],
    [16,0,7.5,9.9],[22,-.4,3,4],[23,0,.3,.3]],12,.72,2)
  S.form('welderMask',[[-12,-.5,2,4],[-11,-.4,7.5,7],[-7.5,-.9,10.8,10.1],
    [0,-.9,11.7,11.2],[7.5,-.9,10.8,10.1],[11,-.4,7.5,7],[12,-.5,2,4]],16,.72,2)
  S.relief('visorRim',[[-.54,-.24],[-.44,-.5],[.44,-.5],[.54,-.24],[.47,.34],[.27,.5],[-.27,.5],[-.47,.34]],.13)
  function drone(s,w){
    const {t}=w
    s.put('crawler',0,0,0,1,1,1,0x425b76,FOUNDRY)
    s.put('crawler',-1,-3,0,1,.84,1.016,bronze,ALLOY)
    s.cut(0,-3,-11,29,8,5,black,METAL)
    for(let j=-2;j<=2;j++)s.box(j*4.9,-3,-14,3.8,2.97,1,ice,LAMP,0,0,0,.57+.32*sin(t*9+j))
    s.cut(0,-9,0,17,4,9,steel,METAL)
    s.ball(0,-11,0,5.2,3.1,4.9,red,GLASS)
    s.glow(0,-13,-1,11,red,1.1*smooth(.39,.81,sin(t*7)))
    for(let d of [-1,1]){
      s.disc(d*13,3,-8,3.48,7,steel,METAL)
      s.disc(d*13,3,-11.7,2.13,2,cream,LAMP)
      for(let k of [-1,1]){
        const y=k===1?-6:1
        s.rod([d*12,-3,k*3],[d*28,y,14*k],3.6,black,FOUNDRY,'drum')
        s.rod([d*13,-4,k*3],[d*27,y-1,14*k],2.1,steel,ALLOY)
        s.group(d*30,y,k*14,()=>{
          s.put('duct',0,0,0,1,1,1,k===1?0x566586:0xcf6530,MAT.LACQUER)
          s.ring(0,0,-7,12.24,1.01,gold,GOLD)
          s.ring(0,0,5,9.5,1.2,steel,ALLOY)
          s.ring(0,0,8.2,8.37,.66,ice,LAMP)
          S.fan(s,d*k*t*28,0,0,-6.1,9.3,steel,5)
          s.disc(0,0,8.1,6.8,1.2,ice,LAMP)
          for(let i=0;i<5;i++){
            const a=i*tau/5
            s.cut(11.8*cos(a),11.8*sin(a),-1,2.6,4,8,black,METAL,a)
          }
          s.flare(0,0,9,8,ice,.58)
          s.light(0,0,16,6.9,13,ice,.57+.11*sin(9*t+d),.025,7,d)
        },-PI/2+.093*sin(t*2+k),0,-.04*d)
      }
    }
    s.disc(0,7,0,7.6,16,iron,FOUNDRY)
    s.disc(0,8,-9,5.86,3,black,METAL)
    s.put('bar',0,8,-11,3.61,3.61,3,gold,ALLOY)
  }
  function pilot(s,t){
    s.cut(0,-1,8,20,24,11,bronze,FOUNDRY)
    s.cut(0,3,4,27,6,16,0x42587c,FOUNDRY)
    s.ball(0,0,0,10,13,8,0x23599a,MAT.LEATHER)
    s.put('visorRim',0,1,-6,16,14,6,0xd06e28,MAT.LACQUER)
    s.cut(0,4,-9,7,4,3,black,GRATE)
    s.box(0,4,-10.4,4,1,1,cream,LAMP)
    for(const d of [-1,1]){
      s.group(d*4,8,1,()=>{
        const swing=sin(t*4+d*1.4)
        s.rod([0,-1,0],[d*4,6,-1],4.18,black,METAL,'bell')
        s.disc(d*4,6,-1,3.5,7,bronze,FOUNDRY)
        s.put('bar',d*4,6,-5,2.2,2.2,3,steel,METAL)
        s.group(d*4,6,-1,()=>{
          s.rod([0,1,0],[d,8,-1],2.6,steel,ALLOY,'drum')
          s.cut(1,9,-1,8,7,8,bronze,MAT.LEATHER)
          s.cut(2,11,-3,9,5,10,0xcd7423,FOUNDRY)
          s.cut(2,13,-3,10,2,11,black,MAT.RUBBER)
          s.cut(2,10,-8,6,1.42,2,steel,ALLOY)
        },-.24+.17*swing,0,.14+.35*sin(t*4+d*1.4-.7))
      },.12,0,.14+.33*sin(t*4+d*1.4))
    }
    s.group(0,-13,-2,()=>{
      s.put('welderMask',0,0,0,1,1,1,0xff9e0f,MAT.LACQUER)
      s.put('welderMask',0,-2,.2,.19,.91,1.011,bronze,FOUNDRY)
      s.put('visorRim',0,-1,-9,22,15,6,0x523243,FOUNDRY)
      s.put('visorRim',0,-1,-12,19.9,11.7,3,black,MAT.WINDSCREEN)
      s.cut(0,-.6,-13.7,14,5,1.34,0x095476,GLASS)
      for(const d of [-1,1]){
        s.disc(d*11,-1,0,5.21,5,black,METAL,0,PI/2)
        s.disc(d*13,-1,0,3.39,3,steel,ALLOY,0,PI/2)
        s.cut(d*3.4,0,-14.6,3.14,3.5,1.1,ice,LAMP,-.16*d)
        s.dot(d*8,-4,-13.5,.95,gold,GOLD)
      }
      s.light(0,.1,-15,12,4,ice,.73)
      for(let i=-2;i<=2;i++)s.box(2*i,6,-11,1,2,2,black,GRATE)
    },-.19-.1*sin(t*4),.13*cos(3.73*t),.06*cos(t*6))
  }
  function weld(s,t){
    // Carry the plate in the left pincer and trace the seam with the
    // other hand. The arc and its entire spark spray start at the tip.
    const y=14+1.63*sin(t*3.2),z=-16.6,b=2+4*sin(t*4.1),end=[b,y-3.35,z-1.37]
    for(let d of [-1,1]){
      const elbow=[16*d,3+sin(t*4+d),-4]
      const wrist=d<0?[-12,y,z]:[15.1,y-10,z]
      s.disc(10*d,-3,-2,4.72,7,0xdd6d19,MAT.LACQUER)
      s.rod([d*10,-3,-2],elbow,3.83,bronze,FOUNDRY,'drum')
      s.rod(elbow,wrist,3.43,steel,ALLOY,'drum')
      s.dot(...elbow,3.9,black,METAL)
      s.disc(...wrist,3.95,7,0x254383,FOUNDRY)
      s.put('bar',wrist[0],wrist[1],z-4,2.55,2.55,2,gold,GOLD)
    }
    s.cut(0,y,z,19,5,8,steel,FOUNDRY)
    for(const d of [-1,1]){
      s.rod([-13,y,z],[-10,y+3.73*d,z],1.67,black,METAL)
      s.cut(-7.91,y+3.4*d,z,6,2.17,5,bronze,ALLOY)
    }
    const grip=[11.41,y-10,z],nozzle=[b+3.16,y-5.68,z-.69]
    s.rod([17,y-12,z],grip,2.3,black,METAL,'drum')
    s.rod(grip,nozzle,2.27,bronze,ALLOY,'bell')
    s.rod(nozzle,end,1.17,steel,METAL,'bell')
    const bright=.76+.11*sin(t*37)+.11*cos(t*76)
    s.dot(...end,1.11,cream,LAMP)
    s.flare(b,y-3.35,z-3.6,9,ice,bright*1.37)
    s.glow(b,y-3,z-4,16,0x289afa,bright*.68)
    for(let j=0;j<15;j++){
      const u=mod(t*(2.3+1.46*hash(j))+hash(j+41),1),a=hash(8*j+91)*2.74+.1
      const dx=24*cos(a),dy=-19*sin(a)+u*33
      const x=b+dx*u,h=y-3.35+dy*u
      s.light(x,h,z-4.7,2.13,.56,j%3?cream:ice,(1-u)*1.57,Math.atan2(dy+33*u,dx))
    }
  }
  function welder(s,w){
    const {t}=w,x=mod(237+t*76,1155)-174
    if(x< -121||x>736)return
    s.at(x,117+sin(t*2.6)*12,104,()=>{
      drone(s,w)
      s.group(0,8,0,()=>{
        for(let d of [-1,1]){
          s.rod([6*d,0,3],[11*d,32,9],1.81,black,METAL,'drum')
          s.rod([8*d,2,3],[13*d,32,9],.76,steel,ALLOY)
          s.disc(11*d,32,9,3.3,6,bronze,FOUNDRY)
          s.cut(9.3*d,21,7,6,6,6,0xf8a621,STRIPE)
        }
        s.group(0,38,0,()=>{
          pilot(s,t)
          weld(s,t)
        })
      },0,.11,.16+.185*sin(t*2.6-.76))
    },.99,.21,.126,.032*cos(t*2.6))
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
            for(const d of [-1,1]){
              s.rod([-11+40*d,-9,6],[-11,-42,6],6.17,black,FOUNDRY)
              s.rod([-11+38*d,-11,1],[-11,-42,1],1.46,steel,ALLOY)
              s.cut(55*d,-4,-9,19,25,16,iron,FOUNDRY)
              s.disc(55*d,-9,-19,6.49,5,bronze,GOLD)
              s.put('bar',55*d,-9,-23,3.6,3.6,5,steel,METAL)
              s.box(55*d,0,-18,12,3,3,lava,LAMP)
            }
            s.disc(-11,-42,-1,11,21,iron,FOUNDRY)
            gear(s,t,-11,-42,-13,34,13,bronze,t*3.85)
            s.cut(37,-17,0,13,12,15,iron,FOUNDRY)
            s.ball(37,-24,0,5.7,5,6,lava,GLASS)
            s.flare(37,-24,-7,18,lava,.81)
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
      s.box(0,0,3,1110,5,4,iron,FOUNDRY)
      for(let i=-8;i<=8;i++){
        const x=i*73-mod(t*344,73)
        s.cut(x,0,0,72,7,8,black,METAL)
        s.box(x,0,-4.5,48,2,2,0xf46019,LAMP)
        s.light(x,0,-9,41,5,lava,.48)
      }
    })
  }
})(globalThis.Riot.Sets)
