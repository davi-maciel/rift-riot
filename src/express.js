// Cloud Express. Nearby suspension stays race past the carriage while
// the floating docks, their windmills and the sky move independently.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,glide,mix,mod,tau,tint,shade,loft}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,ROCK,LEAF,ROOF,CITY,CABIN,BRICK,GRATE,LEATHER,GEM}=MAT
  const oak=0x65212a,bronze=0x9c5530,gold=0xffaf37,navy=0x142041,red=0xd0282a
  const cream=0xffffbe,stone=0xb7a391,mint=0x11c8b3,aqua=0x6affff
  S.skies[4]=`
    void behind(inout vec4 nearCloud,vec4 farCloud){
      nearCloud+=vec4(farCloud.rgb,1.)*((1.-nearCloud.a)*farCloud.a);
    }
    vec3 sky4(vec2 p){
      float q=progress,b=finale;
      float fog=sin(q*PI);fog*=fog;
      float h=p.y/216.;
      vec2 uv=p+vec2(cam.x*.084,-cam.y*.097);
      vec3 low=mix(rgb(0x7cb8f6),rgb(0xfd7659),q);
      vec3 high=mix(rgb(0x0b45bd),rgb(0x4b105c),q);
      vec3 c=palette(h,high,mix(rgb(0x137fe5),rgb(0xe34275),q),low);
      c=mix(c,palette(h,rgb(0x030827),rgb(0x0e1a58),rgb(0x1a3e88)),b);
      if(b>0.)c+=milky(uv)*b;
      // The western sun sets behind the bank. The moon clears a different
      // gap on the other side, without moving the sun across the station.
      float dusk=smoothstep(.01,.64,b),night=smoothstep(.39,.97,b);
      if(dusk<1.)c=mix(disk(c,uv,source.xy,mix(18.,41.,q),
        mix(rgb(0xfffaac),rgb(0xff9737),q)),c,dusk);
      if(night>0.){
        vec3 halo=c+vec3(.093,.34,.81)*bell(distance(uv,source.zw)/36.);
        c=mix(c,moon(uv,source.zw,23.,vec3(.4,.72,1.1),halo),night);
      }
      vec3 shade=mix(mix(rgb(0x3464b4),rgb(0x781958),q),rgb(0x081447),b);
      vec3 lit=mix(mix(vec3(1.19,1.25,1.28),vec3(1.34,.75,.35),q),rgb(0x4e6dce),b);
      float edge=abs(uv.x-320.)*.0033;
      float top=183.-74.*edge-69.*b;
      // Work from the carriage back to the horizon. A solid cloud hides
      // every layer behind it, while the thin edges still sample all depths.
      vec4 bank=vec4(0.);
      behind(bank,cloudLayer(uv,271.,113.,.55,shade,lit,77.));
      if(bank.a<1.)behind(bank,cloudLayer(uv,220.-62.*edge,86.,.29,shade*.81,lit,39.));
      if(bank.a<1.)behind(bank,cloudLayer(uv,top,119.,.137,shade,lit,9.));
      c=bank.rgb+c*(1.-bank.a);
      if(fog>.0001){
        bank=vec4(0.);
        for(int i=3;i>=0;i--){
          float j=float(i);
          behind(bank,cloudLayer(uv,-57.+j*86.,117.+11.*j,.54+j*.19,
             mix(rgb(0x596bbb),rgb(0xb04386),j*.23),vec3(1.16,1.12,1.15),j*7.+2.));
          if(bank.a>=1.)break;
        }
        c=mix(c,bank.rgb+vec3(.42,.57,.92)*(1.-bank.a),fog);
      }
      if(illumination.x>0.){
        float flash=illumination.x;
        float x=illumination.y;
        c+=stormBolt(p,x,flash);
        c+=stormBolt(vec2(p.x-26.-.3*p.y,p.y*.84),x,flash*.45);
        c+=vec3(.22,.32,.54)*flash*bell((p.x-x)*.009);
      }
      return c;
    }
  `
  S.lathe('skyDome',[[-.06,.93],[0,1.22],[.12,1.19],[.16,1.04],[.3,1.08],[.59,1.01],
    [.84,.91],[1.06,.69],[1.29,.44],[1.48,.17],[1.66,.096],[1.7,.06]],24)
  S.lathe('spireCap',[[-.08,.7],[0,1.4],[.16,1.26],[.32,1.01],[.97,.71],[1.94,.21],[2.31,.09],[2.56,.03]],16)
  S.lathe('stoneMill',[[0,1.06],[4,1.04],[7,.97],[39,.84],[58,.74],[79,.68]],20)
  S.lathe('axle',[[-5,.18],[-3,.73],[0,1],[1.6,.88],[4,.69],[6,.11]],16)
  function mill(s,t,x,y,z,r,spin=0){
    s.group(x,y,z,()=>{
      s.put('stoneMill',0,0,0,24,24,1,0xd7bd96,BRICK,PI/2)
      s.put('spireCap',0,-75,0,17.4,17.4,14.1,red,MAT.COPPER,PI/2)
      s.rod([0,-108,0],[0,-119,0],1.08,bronze,GOLD)
      s.dot(0,-117,0,2.63,gold,GOLD)
      for(const y of [-12,-50,-55]){
        const r=23.7+y*.087
        s.ring(0,y,0,r,1.14,bronze,MAT.ALLOY,PI/2)
      }
      for(const d of [-1,1]){
        s.group(12*d,-34,-15,()=>{
          s.cut(0,0,0,7.13,13,3.4,oak,WOOD)
          s.cut(0,0,-2,5,9,1.31,cream,LAMP)
          s.box(0,0,-3,1,10,1,bronze,GOLD)
        },0,-.63*d)
      }
      s.ring(0,-75,0,18,2.8,gold,GOLD,PI/2)
      s.cut(0,-10,-22,13,20,6,oak,WOOD)
      s.disc(0,-19,-22,6.5,6,oak,WOOD)
      for(const d of [-1,1])s.rod([d*6,-20,-25],[d*6,0,-25],.72,bronze,GOLD)
      s.dot(3,-11,-25,1.11,gold,GOLD)
      s.disc(0,-35,-21,5.71,3,navy,GLASS)
      s.disc(0,-35,-23,4.76,2,cream,LAMP)
      s.ring(0,-35,-24,5.82,1.31,bronze,GOLD)
      for(let i=0;i<2;i++)s.box(0,-35,-24.28,11.8,.87,.86,navy,WOOD,i*PI/2)
      for(let i=0;i<4;i++){
        s.group(0,-68,-26,()=>{
          s.rod([0,0,0],[63,0,0],1.94,oak,WOOD)
          s.group(14,0,0,()=>{
            s.cut(23.7,7,.21,46,13,1.14,0xffebb4,LEATHER)
            s.rod([0,14,0],[49,14,0],1.12,bronze,GOLD)
            s.rod([0,7,-.5],[49,7,-.5],.64,bronze,GOLD)
            for(let j=0;j<7;j++)s.rod([j*8,0,-1],[j*8,14,-1],.72,oak,WOOD)
            s.cut(44,7,-1.1,5,12,1.11,red,LEATHER)
            s.put('diamond',30,7,-1.31,12,8,1,red,METAL)
          },.43)
          s.cut(8,0,0,5,5.8,5,bronze,MAT.ALLOY)
        },0,0,i*PI/2+t*1.43+spin)
      }
      s.disc(0,-68,-25,6,22,bronze,GOLD)
      s.put('axle',0,-68,-37,6.7,6.7,1,bronze,MAT.ALLOY,0,0,t*1.43+spin)
      s.ring(0,-68,-38,5.8,.88,gold,GOLD)
      s.put('bar',0,-68,-42,3,3,3,navy,METAL,0,0,t*1.43+spin)
    },0,-.21,0,r)
  }
  function platform(s,t,width=130){
    const n=Math.round(width/20)
    for(let i=0;i<=n;i++){
      const u=i/n,x=width*(u-.5),v=sin(PI*u),k=hash(i*38)
      const a=(38+28*k)*(.44+.56*v)
      s.put('rock',x,5,0,25,a*.65,26,0x684844,ROCK,.26,k,-.19*i,i)
      s.put('rock',x*.91,a*.51,0,16.44,a*.48,22,0x7e5447,ROCK,.17,k,-.083*i,i)
      if(i%2===1){
        s.put('pebble',x*.91,a*.83,-4,9+k*8,a*.27,12,0x6f514d,ROCK,0,i,k)
        S.vine(s,t,[x,-2,-26],a*(.71+.26*k),.67,i)
      }
      s.put('bush',x,-10,0,24,14,26,tint(0x226741,0x96cb29,k),LEAF)
      if(k<.49)s.put('bush',x,-12,-21,14,9,13,0x198150,LEAF)
    }
    s.cut(0,-12,0,width+12,9,62,0x956449,BRICK)
    s.cut(0,-14,0,width+16,1.5,64,gold,GOLD)
    for(let d of [-1,1]){
      s.disc(d*width*.32,17,-16,13,29,bronze,GOLD)
      s.ring(d*width*.32,17,-32,11,2.41,navy)
      s.ring(d*width*.32,17,-34,25.31,1.84,bronze,MAT.ALLOY)
      for(let k=0;k<4;k++){
        const a=k*PI/2
        s.rod([d*width*.32,17,-26],[d*width*.32+24*cos(a),17+24*sin(a),-33],1.44,navy,METAL)
        s.dot(d*width*.32+25.31*cos(a),17+25.31*sin(a),-35,1.57,cream,LAMP)
      }
      S.fan(s,7.23*t,d*width*.32,17,-33,24,bronze,4)
    }
  }
  function spire(s,t,h,r,ivory,roof,rounded,id){
    if(rounded){
      s.disc(0,-h*.49,0,r,h,ivory,CITY,PI/2,0,id)
      for(let j=0;j<4;j++){
        const a=-.52+j*.39,x=r*sin(a),z=-r*cos(a)
        s.rod([x,0,z],[x,-h,z],r*.12,ivory,METAL)
      }
    }else{
      s.cut(0,-h*.5,0,r*1.97,h,r*1.72,ivory,BRICK)
      s.cut(0,-h*.6,-r*.87,r*1.29,h*.54,r*.23,navy,CABIN)
      for(let d of [-1,1])s.box(d*r*.78,-h*.5,-r*.88,r*.11,h-1,4,bronze,GOLD)
    }
    for(let y of [-h,-h+8,-h*.32]){
      s.disc(0,y,0,r*1.17,3.37,bronze,GOLD,PI/2)
      s.disc(0,y-1.8,0,r*1.24,1.3,cream,GOLD,PI/2)
    }
    const top=-h-r*(rounded?1.62:2.53)
    s.put(rounded?'skyDome':'spireCap',0,-h,0,r,r,r,roof,MAT.COPPER,PI/2)
    s.ring(0,-h-.1*r,0,r*(rounded?1.19:1.32),1.16,gold,GOLD,PI/2)
    if(h>77){
      s.ring(0,-h+10.14,0,r*1.1,1.13,cream,LAMP,PI/2)
      s.put('diamond',0,-h+7,-r*1.13,r*.62,11,3,gold,MAT.ALLOY)
      s.dot(0,-h+7,-r*1.13-1,1.67,aqua,LAMP)
    }
    s.rod([0,-h,0],[0,top-11,0],.98,gold,GOLD)
    s.dot(0,top-6,0,2.41,gold,GOLD)
    if(h>87)S.flag(s,t+id,0,top-8,0,roof,.54)
    s.glow(0,top-5,-3,11,cream,.54)
  }
  S.form('skyRailCar',[[-27,0,4,3],[-26,0,7.2,7],[-20,0,7.9,7.6],[18,0,7.9,7.6],
    [23,0,7.3,7.4],[26,.74,6.3,6.6],[27,2,4.3,5]],14,.45,2)
  function localTrain(s,w,run){
    const doors=smooth(.975,1,w.leg)*(1-smooth(.0,.18,w.ending))
    for(let i=0;i<3;i++){
      const x=-56*i
      s.put('skyRailCar',x,0,0,1,1,1,red,METAL)
      s.cut(x,-2,-6,52,7,5,navy,GLASS)
      s.box(x,4,-7.5,51,1.6,2,gold,GOLD)
      s.cut(x,-8,0,50,3,14,bronze,GOLD)
      s.cut(x,-10,0,36,1.51,9,navy,GRATE)
      for(let j=-3;j<=3;j++){
        if(!j)continue
        s.cut(x+7*j,-2,-8.41,4.83,4.9,1,j===1?gold:cream,LAMP)
        s.box(x+7*j,-3,-9.1,5,.52,.5,bronze,METAL)
      }
      s.box(x,0,-8.3,8,12,1.13,0xffb56b,LAMP)
      for(const d of [-1,1]){
        s.cut(x+d*(2+doors*3.31),0,-9.45,3.92,12,1.04,red,METAL)
        s.cut(x+d*(2+doors*3.31),-2,-10.21,2.62,5,1.13,navy,GLASS)
        const cx=x+15*d
        s.disc(cx,8,-4,3.2,5,navy,METAL)
        s.ring(cx,8,-7,2.4,.56,gold,GOLD)
        s.dot(cx,8,-7,1.07,gold,GOLD)
        const a=run/3.2
        s.rod([cx-2*cos(a),8-2*sin(a),-7.7],[cx+2*cos(a),8+2*sin(a),-7.7],.46,bronze,GOLD)
        s.dot(cx+1.5*cos(a),8+1.5*sin(a),-8.02,.5,cream)
      }
      if(i<2)s.cut(x-28,4,0,6,3,5,navy,METAL)
      s.line([[x-6,-9,0],[x+2,-14,0],[x-5,-19,0],[x-13,-14,0],[x-6,-9,0]],.74,bronze,GOLD)
      s.box(x-5,-19,0,12,1.2,3,navy)
    }
    for(const d of [-1,1]){
      const head=smooth(.02,.39,w.ending),x=d>0?27:-139
      s.cut(x,2,-2,5,6,9,bronze,GOLD)
      s.flare(x,0,-8,18,cream,.16+.79*(d>0?1-head:head))
    }
  }
  // Continuous masonry along the arch above the open span. The trim
  // follows its intrados, sharing one endpoint with the next arch.
  const arch=new S.Model('skyArch')
  arch.grid(18,3,(u,v)=>{
    const a=u*PI
    return [[39*cos(a),mix(-6,33-36*sin(a),v),-5]]
  })
  arch.outline=[[39,-6],[-39,-6],[-39,33],[-26,5],[0,-3],[26,5],[39,33]]
  function viaduct(s,port){
    for(let i=0;i<8;i++){
      const x=i*82-742
      s.box(x,-7,0,84,6,14,bronze,GOLD)
      s.box(x,-5,-8,83,1.45,2,gold,LAMP)
      s.put('skyArch',x,0,0,1,1,1,0xb9784a,BRICK)
      s.rod([x+41,-9,0],[x+41,78,0],7,0x89594b,BRICK,'bell')
      for(const y of [1,27,32])s.cut(x+41,y,-2,14,3.64,13,bronze,GOLD)
      s.put('diamond',x+41,14,-8,7.67,15,2,cream,LAMP)
      for(let j=0;j<9;j++){
        const a=j*PI/9,c=a+PI/9
        s.rod([x+39*cos(a),33-36*sin(a),-5],[x+39*cos(c),33-36*sin(c),-5],2.69,bronze,GOLD)
      }
      if(port){
        s.rod([x-41,-40,-1],[x+41,-40,-1],.51,navy,METAL)
        s.rod([x+41,-10,4],[x+41,-46,4],1.18,bronze,GOLD)
        s.rod([x+41,-43,4],[x+41,-40,-2],.87,bronze,GOLD)
        s.rod([x-41,-45,4],[x+41,-45,4],.48,bronze,METAL)
        s.dot(x+41,-46,4,1.43,cream,LAMP)
      }
    }
  }
  function terminal(s,w){
    const {t,leg,ending}=w
    const stop=S.glide(.51,.999,leg,.32),depart=S.glide(.09,3.87,ending,.3)
    // A three-car local brakes on the same viaduct we pass under. The
    // last carriage clears the station again as the storm moves in.
    const run=-597+449*(stop-depart)
    s.group(run,-21,-1,()=>localTrain(s,w,run))
    // Sunburst above a ribbed glass train shed. The outer petals deploy
    // as the local arrives and fold away as it leaves.
    for(let j=0;j<21;j++){
      const a=j*PI/21,b=(j+1)*PI/21
      const x=96*cos(a),next=96*cos(b)
      const h=58+63*sin(a),top=58+63*sin(b)
      s.cut((x+next)*.5,-.5*(22+h),-28,x-next+.5,h-22,49,
        j%3===1?0x528690:0x234473,GLASS)
      s.rod([x,-h,-54],[x,-17,-54],1.48,bronze,GOLD)
      s.rod([x,-h,-56],[next,-top,-56],3.12,gold,GOLD)
      s.rod([x,-h+6,-56],[next,-top+6,-56],.97,cream,LAMP)
      if(j%2){
        s.rod([x,-h+9,-56],[.67*x,-61,-57],1.17,bronze,GOLD)
        s.dot(x,-h-2,-56,1.84,cream,LAMP)
      }
    }
    for(const d of [-1,1]){
      s.group(d*109,-11,-17,()=>spire(s,t,98+11*d,13,stone,red,false,23+d))
      s.group(d*139,-11,-7,()=>spire(s,t,64,13,stone,0x4a609b,true,7*d))
      s.rod([d*92,-32,-52],[d*153,-32,-52],4.2,gold,GOLD)
    }
    s.group(0,-83,-67,()=>{
      s.disc(0,0,0,34,12,bronze,GOLD)
      s.disc(0,0,-8,30,7,navy,METAL)
      s.ring(0,0,-12,27,1.47,cream,LAMP)
      s.ring(0,0,-14,16,.72,bronze,GOLD)
      s.ring(0,0,-11,32,1.74,gold,GOLD)
      for(let i=0;i<12;i++){
        const a=tau*i/12+t*.18
        s.put('diamond',11*cos(a),11*sin(a),-13,3,6,2,i%3?bronze:gold,GOLD,0,0,a)
      }
      for(let i=0;i<24;i++){
        const a=tau*i/24,r=46+7*(i%2)
        const k=smooth(.69,.967,leg-.023*(i%2))*(1-smooth(.21,2.04,ending))
        const axis=a+.31*k
        const outer=37+(r-37)*k
        s.rod([30*cos(axis),30*sin(axis),-9],[outer*cos(axis),outer*sin(axis),-9],
          i%2?5:3,gold,GOLD,'tip')
        s.cut(23*cos(a),23*sin(a),-13,i%2?2:4.7,1.7,2,cream,GOLD,a)
        if(i%2)s.glow(outer*cos(axis),outer*sin(axis),-14,12,0xffbe33,k*.78)
      }
      for(const [a,r] of [[-1.74+t*.0425,14],[.41+t*.51,21]]){
        s.rod([-5*cos(a),-5*sin(a),-16],[r*cos(a),r*sin(a),-16],1.46,cream,LAMP)
        s.put('diamond',r*cos(a),r*sin(a),-16,6,3.4,2,cream,LAMP,0,0,a)
      }
      s.dot(0,0,-18,4,gold,GOLD)
      s.flare(0,0,-22,27,0xffba2b,.27+.27*(stop-depart))
    })
  }
  // Derivative of glide: a soft acceleration ramp, constant cruise, then
  // braking. A body can lead its climb without a frame of stored history.
  function speed(a,b,t,r=.36){
    const dt=(b-a)*r
    return smooth(a,a+dt,t)*smooth(b,b-dt,t)/((b-a)*(1-r))
  }
  const bank=(a,b,t,r=.36)=>speed(a,b,t,r)*(b-a)*(1-r)
  function city(s,w,port,distance){
    const {t,change:q,reveal:b}=w
    const berth=glide(0,25,t,.31),drift=glide(31,51,t,.31)
    const town=(port?497+1664:547)-distance-40*berth+29*drift
    // The viaduct stretches 783 units west of the clock. Its far end
    // enters long before the dome. Allow for both parallax extremes.
    if(town< -383||town>1516)return
    const roof=port?0xc13445:0x0b9d89
    s.at(town,179+38*sin(q*PI)**2+98*b+6*(drift-berth),1692,()=>{
      platform(s,t,363)
      for(let j=0;j<17;j++){
        const x=(j-8)*19,h=port?22+hash(j*43)*48+abs(j-8)*5:18+hash(j*29)*124-abs(j-8)
        s.group(x,-14+min(3,hash(j)*9),38+hash(j)*14,
          ()=>spire(s,t,h,10.4+8*hash(j),j%2?stone:0xecd6ab,j%3?roof:0xcf5534,!!(j%3),j))
      }
      s.cut(3,-39,0,236,57,68,port?0x9f5346:stone,BRICK)
      s.cut(3,-57,-4,246,12,72,bronze,GOLD)
      s.cut(3,-45,-37,219,22,22,navy,CABIN)
      for(let j=-6;j<=6;j++){
        const x=j*17
        s.rod([x,-16,-48],[x,-57,-48],2.34,cream,METAL)
        s.ring(x+8,-43,-48,7.81,1.64,gold,GOLD)
      }
      for(let d of [-1,1]){
        if(!port)s.group(119*d,-11,-13,()=>spire(s,t,87,19,stone,roof,true,7*d))
        // Twin sluices below the colonnade. The running channel joins a
        // dark bore and rolls out over a brass sill between two corbels.
        const sluice=106*d
        s.cut(sluice,-15,-38,24,18,18,stone,BRICK)
        s.cut(sluice,-8,-41,20,6.6,19,bronze,GOLD)
        s.disc(sluice,-15,-46,7.54,4,navy,METAL)
        s.ring(sluice,-15,-48,8.31,1.62,gold,GOLD)
        s.disc(sluice,-13.9,-47.6,5.64,2.13,0x3d7995,GLASS)
        s.box(sluice,-13,-48,10.8,3.1,3.7,0x5ea7ce,MAT.CASCADE)
        s.box(sluice,-11.63,-47,12,1.22,8,0x539ed1,MAT.CASCADE)
        for(const k of [-1,1]){
          s.cut(sluice+k*8,-11,-47,4,8,12,cream,METAL)
          s.cut(sluice+k*8,-14,-47,5,2,13,gold,GOLD)
        }
        S.waterfall(s,t,sluice,-12,-51,12,217,0x8ae6fa,7*d)
      }
      if(port)terminal(s,w)
      else s.group(0,-10,-44,()=>{
        spire(s,t,103,27,0xb48963,roof,true,37)
        s.disc(0,-86,-22,23,15,bronze,GOLD)
        s.disc(0,-86,-29,19,6,0x132445,METAL)
        s.ring(0,-86,-32,17,1.3,cream,LAMP)
        for(let i=0;i<12;i++){
          const a=tau*i/12
          s.cut(14*cos(a),-86+14*sin(a),-32,4,1.2,2,gold,GOLD,a)
        }
        for(let a of [-1.81+t*.07,t*.47])s.rod([0,-86,-33],[13*cos(a),-86+13*sin(a),-33],1.24,cream,LAMP)
        s.flare(0,-86,-34,29,0xffda32,.39)
      })
      viaduct(s,port)
    },.91,0,-.135)
  }

  // The mail boat trims out over the station, holds level, then crosses
  // the updraft. The three smaller ships have their own altitude lanes.
  function airshipPath(t,id=-1,leg=0,reveal=0){
    if(id<0){
      const u=mod(452+37*t,1186),rise=glide(.09,.63,leg)
      const trim=glide(302,535,u,.37),lift=glide(618,857,u,.4)
      return {
        x:u-214+23*(lift-trim),y:94+37*trim-49*lift-317*rise,
        z:967+157*trim-236*lift,scale:.94-.045*trim+.088*lift,
        yaw:.18-.36*trim+.17*lift,roll:.06-.091*bank(517,844,u),
        pitch:.107*bank(247,509,u)-.15*bank(591,871,u)-.17*bank(.09,.63,leg),
        prop:13*t+9*lift-8*trim
      }
    }
    const a=glide(.4,.92,leg),u=mod(t*(28+id*5)+id*270,1010)
    const trim=glide(165+52*id,573+47*id,u),veer=glide(669,829,u)
    const dy=[-35,18,42][id],yaw=.23-.33*trim+.28*veer
    return {
      x:u-164+(id-1)*28*trim,y:97+id*19+dy*trim-24*veer+302*(1-a)-312*reveal,
      z:1370-id*185-92*trim,scale:(.26+id*.11)*(.66+.34*a),
      yaw,roll:yaw*.53,pitch:.002*dy*bank(165,611,u)-.115*bank(634,817,u),prop:t*(14+id)+4*veer
    }
  }
  function airship(s,t,prop){
    S.airbag(s,t,red,0xffd99e,25)
    for(const d of [-1,1]){
      s.rod([46*d,16,0],[22*d,34,-3],.71,gold,METAL)
      s.rod([30*d,18,-9],[14*d,33,-3],.78,oak,METAL)
      s.rod([26*d,19,-9],[4*d,33,-3],.72,bronze,METAL)
      s.dot(23*d,36,-6,1.8,cream,LAMP)
    }
    s.cut(0,31,0,48,11,11,navy,CABIN)
    s.put('prow',0,38,0,43,7,12,oak,WOOD)
    s.box(0,37,-6,47,1.73,1,gold,GOLD)
    s.disc(-27,34,0,4,12,bronze,METAL,0,PI/2)
    S.fan(s,prop,-34,34,0,13,gold,4,0,1.48)
    s.disc(0,0,-24,15,4,bronze,GOLD)
    s.disc(0,0,-26,12,4,red)
    s.text('RR',0,0,-29,10,cream)
    s.ring(0,0,-28,13.31,.86,gold,GOLD)
    for(let k=-3;k<=3;k++)s.cut(6*k,32,-6,1,9,2,bronze,GOLD)
    s.put('oval',65,0,-1,3,2.2,2.3,cream,LAMP)
    s.flare(67,-1,-3,11,cream,.76)
  }
  S.form('aceHull',[[-64,0,.1,.1],[-56,0,3,3],[-31,-1,5,5],[0,-1,9,9],[30,0,11,11],[46,0,10,10],[48,0,.2,.2]],20)
  S.foil('aceWing',[[0,0,15,2.53],[22,-.48,15.3,2.4],[42,-1,15.3,1.91],
    [51,-1,14.6,1.69],[56,-1,12.9,1.42],[61,-2,7,.83],[62.6,-4,.09,.12]],false,16)
  S.foil('gullWing',[[0,0,1.8,.69],[2,-.36,1.91,.61,-.67],[5,-.54,1.34,.39,-1.14],[8,-1.76,.81,.2,-.65],[10,-3,.04,.04,.21]],false,6,1)
  function gullPath(t,i,leg=0){
    const u=mod(t+7.53,18.64),off=i*.113+hash(23+i)*.32,p=u-off
    const thermal=glide(4.24,7.36,p,.38),dive=glide(8.5,10.12,p,.39),recover=glide(10.25,12.97,p,.41)
    // Two birds peel away from the flock. They tuck on the way down
    // and trade speed for height with a burst of strokes to catch up.
    const drop=i===2?87:i===4?59:12+hash(i+18)*13
    const tucked=dive-recover,beat=bank(3.78,7.04,p)+bank(9.96,13.53,p)
    const stroke=sin(t*(7.32+.53*hash(i))+i*.85)
    return {
      x:-82+56*u-11*i+drop*.54*(dive-recover*.67),
      y:105+14*(i%2?1:-1)*off-48*thermal+drop*tucked-252*glide(.09,.63,leg)+beat*stroke,
      z:1290+i*31-233*tucked,
      pitch:Math.atan2(-48*speed(4.24,7.36,p)+drop*(speed(8.5,10.12,p)-speed(10.25,12.97,p)),61),
      roll:.31+.48*thermal-.91*tucked,yaw:-.25+.37*tucked,
      beat:beat*stroke-.12*(1-beat),fold:tucked*(i===2||i===4?1:.25)
    }
  }
  function gull(s,t,i,flight){
    s.put('oval',0,0,0,4.3,1.46,1.37,cream)
    s.dot(2.44,-.87,0,1.47,cream)
    s.rod([3,-.81,0],[5.22,-.66,0],.71,gold,0,'tip')
    s.put('wing',-3.72,.17,0,2.74,.71,2.74,0xe5dfcc)
    const beat=flight?.beat??sin(t*(6.32+.36*hash(i))+i*.85),fold=flight?.fold||0
    for(const d of [-1,1]){
      s.put('gullWing',0,0,.35*d,1,1,d,0xfff8e3,0,d*(.15+.76*beat),-(.23+.71*fold)*d,.13)
    }
  }
  S.gull=gull
  // The rolled rim surrounds the backrest and hooks into the fuselage.
  // The windscreen and its frame share one arched upper edge.
  S.lathe('coaming',[[-.84,.79],[-.24,.98],[.55,1],[.89,.96],[1,.87],
    [.78,.82],[.3,.79],[.11,.62],[-.6,.05]],32)
  const windshieldArch=u=>{
    const a=PI*(u-.5),h=cos(a)
    return [-2.55-.59*h,-9-7.6*h,6.45*sin(a)]
  }
  const windshield=new S.Model('aceGlass')
  windshield.grid(20,5,(u,v)=>{
    const [x,y,z]=windshieldArch(u)
    return [[mix(2.6-.09*z*z,x,v),mix(-7.17,y,v),z*(1+.09*sin(v*PI))]]
  })
  windshield.outline=[[-2.3,-8],[2.4,-7.4],[-3.1,-16.6]]
  S.sweep('glassRail',Array.from({length:13},(_,i)=>[...windshieldArch(i/12),.57]),8,2)
  S.form('flyerSilk',[[-26,-4.2,.12,.21],[-23,-5.2,1.94,.39],[-16,-6.41,2.21,.41],
    [-11,-5.6,1.72,.44],[-5,-1.5,2.3,.6],[0,0,1.41,.89]],8,1,2)
  function aviator(s){
    s.ball(0,-2.88,.41,7.11,3.68,5.71,0x6b3221,LEATHER)
    s.rod([-2,-.64,-5.8],[2,-.64,-5.8],.49,gold,GOLD)
    for(const d of [-1,1]){
      s.disc(d*6.59,-.69,0,2.92,2.19,navy,LEATHER,0,PI/2)
      s.disc(d*7.61,-.69,0,2.04,.47,bronze,MAT.ALLOY,0,PI/2)
      s.rod([d*6.91,-.8,-1.48],[d*5,-.77,-5.25],.89,oak,LEATHER)
      s.ring(d*3.12,-.71,-5.42,2.51,.66,navy,LEATHER,0,-d*.34)
      s.ring(d*3.12,-.71,-5.63,2.36,.36,gold,GOLD,0,-d*.34)
      s.ball(d*3.59,-2.04,-5.76,.92,.25,.36,cream,LAMP,.48*d)
    }
  }
  function biplane(s,t){
    s.put('aceHull',0,0,0,1,1,1,red,MAT.HULL,0,0,0,9)
    s.put('aceHull',0,0,0,.976,.19,1.05,cream,GOLD)
    s.put('stabilizer',-48,-1,0,.86,-.87,.78,red,MAT.WING)
    s.put('aceWing',-48,1,0,.62,.53,.34,red,MAT.WING)
    s.put('aceWing',-48,1,0,.62,.53,-.34,red,MAT.WING)
    s.put('coaming',-10.73,-7.48,0,10.48,7.31,2.76,0x50262b,LEATHER,PI/2)
    s.put('aceGlass',0,0,0,1,1,1,0x428cc6,GLASS)
    s.put('glassRail',0,0,0,1,1,1,bronze,MAT.ALLOY)
    s.put('pod',-18.48,-8.46,0,2.53,4.31,5.48,0x872522,LEATHER,0,0,-.26)
    s.group(-10.96,-6.91,0,()=>S.cat(s,t,0xe89f36,false,{
      hat:aviator,suit:navy,turn:.19*cos(1.74*t),hands:[[-4,-5.54,-6],[2.1,-6.4,-6.36]]
    }),0,-1.03,0,.93)
    s.put('oval',-14.8,-13,.04,3.39,2.36,3.87,cream,LEATHER)
    s.bone(11,t,()=>s.put('flyerSilk',-16,-13.19,0,1,1,1,cream,MAT.SAIL))
    s.disc(43,0,0,11.6,8,navy,METAL,0,PI/2)
    for(let i=0;i<10;i++){
      const a=i*tau/10
      s.rod([42,7*cos(a),7*sin(a)],[42,12.49*cos(a),12.49*sin(a)],2.4,0x946751,MAT.ALLOY)
    }
    for(const x of [37.6,46])s.ring(x,0,0,11.4,1.14,gold,MAT.ALLOY,0,PI/2)
    s.rod([46,0,0],[53,0,0],3.21,oak,METAL,'drum')
    S.fan(s,t*26,51,0,0,24,oak,3,0,PI/2)
    s.put('orb',53,0,0,5,4.86,4.86,red,METAL)
    for(const d of [-1,1]){
      s.group(0,0,0,()=>{
        s.disc(-53,-12,1.2,5.72,1.26,navy,METAL)
        s.disc(-53,-12,1.96,4.2,.74,cream,0)
        s.disc(-53,-12,2.34,2.38,.63,red,0)
        for(const y of [-16,11]){
          s.put('aceWing',16,y,0,1,1,1,y>0?red:0xe94121,MAT.WING)
          s.disc(17,y-1.63,47,5.83,1.17,navy,0,PI/2)
          s.disc(17,y-2.24,47,3.46,1.16,cream,0,PI/2)
          s.disc(17,y-2.91,47,1.89,1.12,red,0,PI/2)
          s.dot(15,y,61.13,1.22,d<0?0xff3c25:0x12ffa7,LAMP)
        }
        for(const j of [-1,1]){
          s.rod([16+9*j,-16,41],[16+8*j,11,41],1.04,navy,METAL)
          s.rod([14+7*j,-5,6],[14+8*j,-16,16],.91,bronze,METAL)
          s.rod([16+8*j,-15,41],[16-8*j,11,41],.37,cream,METAL)
          s.rod([12+9*j,9,4],[11,21,13],1.38,oak,METAL)
        }
        s.disc(11,21,13,5.67,4.67,navy)
        s.disc(11,21,15.43,3.88,.91,bronze,GOLD)
        s.ring(11,21,15.9,3.1,.71,cream,METAL)
        s.dot(11,21,16.12,1.69,navy,METAL)
        s.rod([23,2,8],[18,5,12],2,navy,METAL)
        s.rod([18,5,12],[7,5,12],2,navy,METAL)
      },0,0,0,1,1,d)
    }
  }
  // A diving entry, a positive-g loop that carries down the line, then a
  // separate victory roll. Match the tangents and airspeed at the bottom
  // on both sides of the loop, including in the trailing smoke ribbon.
  function acePath(e){
    const start=2.44,end=5,r=54,omega=tau/(end-start),drift=61/(end-start)
    const speedIn=drift+r*omega
    let x,y,vx,vy
    if(e<start){
      x=172+(e-start)*speedIn;y=97+101*glide(.36,2.41,e,.36)
      vx=speedIn;vy=101*speed(.36,2.41,e)
    }else if(e<end){
      const time=e-start,a=time*omega
      x=172+time*drift+r*sin(a);y=198-r*(1-cos(a))
      vx=drift+r*omega*cos(a);vy=-r*omega*sin(a)
    }else{
      const after=e-end,u=min(1,after)
      x=233+79*after+(speedIn-79)*(u-u*u*u*(1-u*.5))
      y=198-88*glide(5,6.65,e,.44)-36*glide(6.8,9.07,e,.4)+71*glide(9.29,11.53,e,.39)
      vx=mix(speedIn,79,smooth(0,1,u))
      vy=-88*speed(5,6.65,e,.44)-36*speed(6.8,9.07,e,.4)+71*speed(9.29,11.53,e,.39)
    }
    const roll=.36*bank(.6,start,e)-.41*bank(start,end,e)+.23*bank(end,6.37,e)+
      tau*glide(6.86,8.98,e,.31)-.47*bank(9.16,10.78,e)
    return {x,y,roll,yaw:.09+.088*bank(end,6.43,e),pitch:Math.atan2(vy,vx)}
  }
  function ace(s,w){
    const {egg:e,t}=w
    if(e<0||e>11.9)return
    const {x,y,roll,yaw,pitch}=acePath(e)
    for(let j=0;j<57;j+=w.low?2:1){
      const k=j/57,a=acePath(e-j*.052)
      s.at(a.x,a.y,181,()=>{
        const size=(w.low?15:10)+13*k
        const smoke=tint(0xff5034,0xffecbc,smooth(.1,.82,k))
        s.light(-32-6*k,2+sin(j*2)*1.47-9*k*k,7,size,size*.81,smoke,
          .98*smooth(1,.18,k)*smooth(11.9,10.37,e),0,3,j*47)
      },.89,a.roll,a.yaw,a.pitch)
    }
    s.at(x,y,181,()=>{
      biplane(s,t)
      s.flare(53,0,0,15,cream,.64)
      s.illuminate(49,1,-17,138,0xffb84c,1.07*smooth(0,.52,e),.31)
    },.89,roll,yaw,pitch)
  }
  // The yard is the top edge of the sail. Wind pressure changes the
  // curvature below that edge while the mounting points stay fixed.
  const sail=new S.Model('squareRig')
  sail.grid(16,9,(u,v)=>{
    const x=u-.5,y=v-.5+.071*v*sin(PI*u)
    return [[x*(1-.11*sin(PI*v)),y,-.36*sin(v*PI)*(.7+.3*sin(PI*u))]]
  })
  sail.outline=[[-.5,-.5],[.5,-.5],[.43,.08],[.5,.5],[0,.57],[-.5,.5],[-.43,.02]]
  const jib=new S.Model('jib')
  jib.grid(9,12,(u,v)=>{
    return [[v*u,v,-.23*sin(PI*u)*sin(v*PI)]]
  },false,false,'start')
  jib.outline=[[0,0],[1,1],[0,1]]
  const chine=[[-91,-15,1.1,1],[-84,-6,12,16],[-69,-2,17,19],[-47,-1,17,21],
    [21,0,17,21],[57,-3,14,19],[80,-11,10,11],[97,-21,.21,.21]]
  S.form('clipper',chine,26,.61)
  S.sweep('clipperTrim',[[-88,-14,-12,1.3],[-75,-15,-17,2.41],[-39,-12,-18,1.8],
    [22,-11,-19,1.8],[62,-14,-17,1.9],[83,-19,-10,1.7],[98,-22,0,.28]],9,3)
  S.sweep('keel',[[-71,9,-15,1],[-54,11,-18,1.36],[-4,12,-18,1.6],
    [40,11,-18,1.4],[67,6,-14,1.28],[88,-11,-6,.32]],8,3)
  S.lathe('aerojet',[[-12,9],[-8,13],[-3,12],[0,9],[4,9],[7,12],[9,13],[9,10],[3,9],[1,1]],20)
  function ship(s,t,id,{trim,thrust,pitch,wind}){
    const finish=id%2?0x9b382b:0x3a477d,rope=0xc6ac7d
    s.put('clipper',0,0,0,1,1,1,finish,MAT.HULL,0,0,0,14)
    s.put('clipperTrim',0,0,0,1,1,1,gold,MAT.ALLOY)
    s.put('keel',0,0,0,1,1,1,bronze,MAT.ALLOY)
    s.cut(0,-16,0,155,4,33,oak,WOOD)
    for(let j=-6;j<=6;j++){
      const x=11.4*j,z=-21+2.37*smooth(4,6,abs(j)),y=-2-j*j*.068
      s.disc(x,y,z,3.99,2,navy,GLASS)
      s.ring(x,y,z-1,3.71,.73,gold,MAT.ALLOY)
      s.disc(x,y,z-1.4,2.42,.93,j%3===0?aqua:cream,LAMP,0,0,1.04+.24*sin(t*1.34+j*17))
      s.rod([x,-14,z+2],[x,-23,z+2],.62,bronze,GOLD)
    }
    s.rod([-70,-23,-18],[72,-23,-18],.82,bronze,GOLD)
    s.put('prow',-56,-24,0,46,20,31,finish,METAL)
    s.cut(-56,-36,0,51,4,35,bronze,GOLD)
    s.cut(-56,-33,-17,48,1.38,3,cream,LAMP)
    for(let j=0;j<5;j++)s.cut(-74+j*9,-27,-15,5.86,7,3,0xffcc75,LAMP)
    s.rod([-72,-34,0],[-72,-63,0],1.24,bronze,METAL)
    s.dot(-72,-64,0,2.19,red,LAMP)
    for(const d of [-1,1]){
      const x=29*d
      s.rod([x,-15,0],[x,-99+7*d,0],2.88,gold,GOLD,'bell')
      s.line([[x-27,-17,-9],[x,-94,0],[x+27,-17,-9]],.51,rope)
      s.rod([x,-88,1],[x+d*61,-22,0],.71,rope)
      for(let i=0;i<3;i++){
        const w=44-6*i,y=-42-i*20
        const c=id%2?i%2?0xb12456:0x962874:i%2?0x0c92b9:0x2357ab
        s.rod([x-w*.53,y,-3],[x+w*.53,y,-3],1.22,bronze,GOLD)
        s.bone(10,t+d*3+i*.39+wind,()=>s.put('squareRig',x,y+9,-3,w,18,21+6*abs(wind),c,MAT.SAIL))
        for(let j of [-1,1])s.dot(x+w*.53*j,y,-3,1.28,cream,LAMP)
      }
      s.put('jib',x+19*d,-72,2,d*37,48,18,id%2?0xb62865:0x226bbb,MAT.SAIL)
      s.line([[x+19*d,-72,2],[x+55*d,-24,2],[x+19*d,-24,2]],.81,bronze,GOLD)
      S.flag(s,t+d,x,-88+6*d,0,red,.75)
      // Swivelling, ribbed nozzles gimbal into the wind. The rim and
      // exhaust light are evaluated inside the same gimbal transform.
      const a=.052*cos(t*1.72)+trim+wind*(.071*d)
      s.group(x,16,0,()=>{
        s.put('aerojet',0,0,0,1,1,1,navy,METAL,PI/2)
        for(const y of [-6,-3,5,8])s.ring(0,y,0,y<0?12:11,1.13,y===5?aqua:bronze,y===5?LAMP:GOLD,PI/2)
        s.disc(0,9,0,10,2,aqua,LAMP,PI/2)
        s.light(0,26+4*thrust,0,16,26+9*thrust,aqua,.65+.21*sin(t*7)+.33*thrust,PI+a+pitch,7)
        s.flare(0,9,-13,22,aqua,.61+.25*thrust)
        s.illuminate(0,11,-19,106,aqua,.93,.73)
      },0,0,a)
    }
    s.rod([77,-10,0],[114,-29,0],1.93,gold,GOLD)
    s.line([[86,-11,0],[97,-10,0],[111,-28,0]],1.4,bronze,GOLD)
    s.dot(114,-29,0,3,cream,LAMP)
    s.flare(114,-29,-4,13,0xfaaf61,.66)
    s.rod([-70,-1,0],[-95,-1,0],3.2,bronze,GOLD,'drum')
    S.fan(s,t*13,-94,-1,0,18,gold,4,0,1.42)
  }
  function clipperPath(e,id=0,late=e,low=false){
    const start=.22*id,end=2.97+.42*id,rise=glide(start,end,e,.35)
    const run=mod(e*(82-id*14)+id*353+126,1484)
    const tack=glide(275+id*97,611+id*111,run,.41),returning=glide(733,1049,run,.41)
    // Each ship catches the same squall a little later. The lead ship
    // banks into it, the escort drops under it, the high ship tacks out.
    const gustAt=late-globalThis.Riot.encoreSound[4]/60-.18-.34*id
    const gust=mod(gustAt,5.67),side=Math.floor(gustAt/5.67)%2?-1:1
    const wind=gustAt<0?0:side*(low?.24:1)*(bank(0,1.53,gust,.41)-.43*bank(1.21,3.02,gust,.47))
    const climb=bank(start,end,e),heel=bank(293+id*97,682+id*111,run)
    const x=run-288+23*tack-18*returning+11*wind
    const y=[157,134,164][id]+[-24,53,-63][id]*(tack-returning)-wind*(id===1?-12:8)+292*(1-rise)
    return {
      x,y,z:559+517*id,scale:[.99,.61,.38][id]*(.81+.19*rise),
      roll:.14*heel-.23*wind,yaw:.08-.18*heel+.13*wind,
      pitch:-.16*climb+(id===1?.094:-.063)*heel-.05*wind,
      trim:.14+.12*heel-.11*wind,thrust:climb+.63*abs(wind),wind
    }
  }
  function clipper(s,w,id){
    const a=clipperPath(w.ending,id,w.late,w.low)
    if(a.x< -240||a.x>880||a.y>512)return
    s.at(a.x,a.y,a.z,()=>ship(s,w.t,id,a),a.scale,a.roll,a.yaw,a.pitch)
  }
  // The whale strokes before the dive, coasts at depth, surfaces to blow
  // and sweeps up over the storm. The calf takes a shorter, later dive
  // and needs more tail beats to draw alongside on the far side.
  function whalePath(travel,calf=false,late=0,finale=0){
    const u=mod(travel,20.98),p=u-(calf?.71:0)
    const start=calf?.47:0,end=calf?4.62:4.26,rise=glide(start,end,late,.35)
    const first=glide(.14,3.6,u),push=glide(3.4,7.44,u),crest=glide(9.4,14.7,u)
    const gap=calf?238+16*push-32*crest:0
    // Lose horizontal speed while surfacing so the blow happens in
    // frame even as the camera tracks toward the opposite corner.
    const slow=glide(7.52,12.98,u,.36)-glide(13.4,18.7,u,.35)
    const x=-320+56*u+89*first+95*push+47*crest+77*glide(15.3,19.82,u)-gap-113*slow
    const dive=glide(2.52,7.84,p,.41),climb=glide(8.13,12.76,p,.39)
    const plunge=calf?59:90,lift=calf?92:78
    const y=(calf?143:88)+plunge*dive-lift*climb+58*glide(13.82,17.64,p)
    const vx=56+95*speed(3.4,7.44,u,.23)+47*speed(9.4,14.7,u,.23)-
      113*speed(7.52,12.98,u,.36)+113*speed(13.4,18.7,u,.35)
    const ahead=p+.34
    const vy=plunge*speed(2.52,7.84,ahead,.41)-lift*speed(8.13,12.76,ahead,.39)+
      58*speed(13.82,17.64,ahead,.23)
    const roll=bank(1.84,7.33,p)-.71*bank(8.06,12.81,p)
    const beats=1.08*glide(.46,3.51,p)+1.27*glide(3.72,6.69,p)+
      2.1*glide(7.23,12.41,p)+.87*glide(13.6,16.91,p)
    const cycles=(calf?.207:.137)*p+(calf?1.39:1)*beats+(calf?.25:.61)+(calf?1.2:.77)*rise
    return {
      x:x+(calf?201:224)*rise,y:y-(calf?438:418)*rise,
      z:(calf?761:466)+(calf?-86:125)*dive-88*climb,
      scale:calf?.58+.041*dive:1.06+.12*finale-.092*dive+.088*climb,
      pitch:Math.atan2(vy,vx+9)*(1-.75*rise)-.48*bank(start,end,late),
      roll:.28+(calf?-.19:.26)*roll+.17*rise,
      yaw:(calf?-.16:.14)*roll,cycles,breath:p-11.56
    }
  }
  S.expressPaths={ace:acePath,ship:airshipPath,gull:gullPath,whale:whalePath,clipper:clipperPath}
  function trestle(s,w){
    const {t}=w
    s.at(320,248,192,()=>{
      for(let j=-8;j<=8;j++){
        const x=64*j-mod(t*312,64)
        s.cut(x,7,0,63,9,12,oak,WOOD)
        s.box(x,1,-7,57,1.8,2,gold,GOLD)
        s.line([[x-32,3,-7],[x,23,-7],[x+32,3,-7]],1.97,bronze,GOLD)
        s.cut(x,4,-6,8,9,6,bronze,GOLD)
        // Adjacent bays share one end plate.
        if(j===-8)s.cut(x-32,4,-6,6,11,5,navy,METAL)
        s.cut(x+32,4,-6,6,11,5,navy,METAL)
        for(const d of [-1,1])s.put('bar',x+4*d,5,-9.1,1.21,1.21,2,gold,MAT.ALLOY)
      }
    })
    // Slender bridge supports, with their own overhead catenary. At no point
    // are they in front of the characters, even at the widest zoom.
    const crossing=mod(t,16.6)
    if(crossing>10.1)return
    for(let i=0;i<4;i++){
      const x=840+i*521-crossing*264
      if(x< -656||x>836)continue
      s.at(x,243,294,()=>{
        s.cut(0,-111,0,9,306,9,oak,METAL)
        s.cut(0,-116,-5,3,217,2,bronze,GOLD)
        for(let y=-221;y<=0;y+=36){
          s.cut(0,y,0,13,5,15,bronze,METAL)
          for(const d of [-1,1])s.put('bar',d*4,y,-8,1.08,1.08,1.18,gold,MAT.ALLOY)
        }
        s.rod([-16,-251,0],[17,-251,0],2.47,gold,GOLD)
        s.cut(0,-16,0,16,32,16,oak,WOOD)
        s.cut(0,-16,-8,7,19,2,navy,METAL)
        s.put('diamond',0,-16,-9,6,13,2,cream,LAMP)
        for(const d of [-1,1]){
          s.rod([0,-229,0],[d*15,-250,0],1.27,gold,MAT.ALLOY)
          s.rod([0,-32,0],[d*31,2,0],2.16,bronze,METAL)
          s.ring(d*14,-254,0,3.3,1.13,bronze,GOLD)
        }
        if(i!==3){
          const p=k=>[k*26.05,-255+187*sin(PI*k/20),0]
          for(let j=0;j<20;j++){
            s.rod(p(j),p(j+1),1.37,bronze,GOLD)
            if(j%2){
              const [x,y]=p(j)
              s.rod([x,y,0],[x,14,0],.56,navy,METAL)
              s.ring(x,y,0,1.91,.91,bronze,GOLD)
              s.rod([x,y+1,0],[x,y+8,0],1.07,bronze,METAL)
              s.rod([x,-14,0],[x,6,0],1.12,bronze,METAL)
            }
          }
        }
      })
    }
  }
  S.scenes[4]=(s,w)=>{
    const {t,leg,change:q,reveal:b,travel,finale,low,late}=w
    const distance=1664*S.glide(.01,.99,leg)
    const mist=sin(q*PI)**2
    w.lighting(tint(tint(0xffdf94,0xff914f,q),0x597de8,b),
      tint(tint(0x7498df,0xc5899b,q),0x383674,b),tint(0x9c566a,0x152e6e,b),
      tint(tint(tint(0x69c2fc,0xde6084,q),0xdbd3ff,mist),0x132570,b),.00027+.00112*mist,
      [.74,-.61,-.41],[145-26*b,66+51*q+112*b],.33,0,[415+7*(1-b),51+73*(1-b)])
    // A single stroke drives the bolt, cloud flash, prop lighting and
    // reflected glow. Pick its side once per discharge, not per frame.
    const strike=late-globalThis.Riot.encoreSound[4]/60+.29
    const u=mod(strike,5.67)
    w.params.illumination[0]=low||strike<0?0:smooth(0,.29,u)*smooth(1.18,.29,u)*(.85+.15*cos((u-.29)*17))
    w.params.illumination[1]=Math.floor(strike/5.67)%2?84:525
    city(s,w,false,distance)
    city(s,w,true,distance)
    for(let i=0;i<2;i++){
      const x=i?mod(1002-57*t-distance*.93,1411)-220:mod(395-23*t-distance*.69,1231)-220
      if(x< -204||x>864)continue
      // The docks occupy different tiers of the same bank of clouds.
      // Keep their generators and buildings together on the updraft.
      const lift=glide(779,380,x)-.7*glide(279,-126,x)
      s.at(x,(i?194:121)-(i?23:11)*lift+76*mist+302*b,i?723:1403,()=>{
        platform(s,t,110)
        mill(s,t,-13,-16,0,1.09,t*.41)
        s.cut(42,-25,0,35,23,30,stone,BRICK)
        s.cut(42,-38,0,46,6,36,red,ROOF)
        S.flag(s,t,41,-38,0,red,.72)
      },i?.93:.54,0,-.12+.074*lift,.019*bank(414,773,x))
    }
    if(leg<.66){
      const a=airshipPath(t,-1,leg)
      s.at(a.x,a.y,a.z,()=>airship(s,t,a.prop),a.scale,a.roll,a.yaw,a.pitch)
      for(let i=0;i<7;i++){
        const g=gullPath(t,i,leg)
        s.at(g.x,g.y,g.z,()=>gull(s,t,i,g),.84,g.roll,g.yaw,g.pitch)
      }
    }
    if(leg>.4&&b<1)for(let i=0;i<3;i++){
      const a=airshipPath(t,i,leg,b)
      s.at(a.x,a.y,a.z,()=>airship(s,t+i,a.prop),a.scale,a.roll,a.yaw,a.pitch)
    }
    if(travel>=0&&late<4.67){
      for(const calf of [false,true])S.swimmer(s,w,
        lag=>whalePath(travel-lag,calf,late-lag/w.motion,finale),false,calf)
    }
    if(b>0){
      for(let i=0;i<3;i++)clipper(s,w,i)
      for(let i=0;i<(w.low?12:116);i++){
        const x=mod(hash(i)*812-t*278,817)-96,y=mod(hash(i+93)*389+t*204,389)-29
        s.at(x,y,113+i*4,()=>s.light(0,0,0,16,.83,0xa9dafa,.69*b,-.64))
      }
    }
    // Foreground wisps pass behind the trestle and in front of the docks.
    if(mist>.001)for(let j=0;j<(low?3:6);j++){
      const x=mod(226*j+591-distance*.74-t*38,1360)-360
      const shear=(hash(j+171)-.5)*75*glide(779,-85,x)
      s.at(x,52+46*(j%4)+shear,431+j*47,()=>{
        s.light(0,0,0,283,123,j%2?0xdae9ff:0xffdeef,.82*mist,0,3,51*j)
      })
    }
    for(let i=0;i<14;i++){
      const x=mod(i*147-t*(32+hash(i)*44),1201)-275
      const y=249+22*(hash(i+124)-.5)+34*(hash(i+19)-.5)*glide(793,-103,x)
      s.at(x,y,346+hash(i)*395,()=>{
        s.light(0,0,0,148,69,tint(tint(0xe5fbff,0xffb3c4,q),0x596aba,b),.82,0,3,i*7)
      })
    }
    ace(s,w)
    trestle(s,w)
  }
})(globalThis.Riot.Sets)
