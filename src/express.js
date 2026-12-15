// Cloud Express. Nearby suspension stays race past the carriage while
// the floating docks, their windmills and the sky move independently.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft}=S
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
  function mill(s,t,x,y,z,r,spin=0){
    s.group(x,y,z,()=>{
      s.rod([0,0,0],[0,-80,0],24,stone,BRICK,'bell')
      s.rod([0,-76,0],[0,-107,0],23,red,ROOF,'tip')
      s.ring(0,-75,0,18,2.8,gold,GOLD,PI/2)
      s.cut(-2,-11,-21,14,23,9,oak,WOOD)
      s.cut(0,-35,-17,8,9,6,cream,LAMP)
      s.ring(0,-34,-20,6,1,bronze,GOLD)
      for(let i=0;i<4;i++){
        s.group(0,-68,-26,()=>{
          s.rod([0,0,0],[63,0,0],1.94,oak,WOOD)
          s.cut(38,7,0,46,14,1.71,cream,LEATHER,0,0,.48)
          s.rod([15,14,3],[63,14,3],.83,bronze,GOLD)
          for(let j=0;j<6;j++)s.rod([15+j*9,0,0],[15+j*9,14,3],.91,oak,WOOD)
          s.cut(55,7,-2,6,14,2,red,LEATHER,0,0,.48)
        },0,0,i*PI/2+t*1.43+spin)
      }
      s.disc(0,-68,-25,6,22,bronze,GOLD)
      s.ball(0,-68,-39,6,6,6,gold,GOLD)
    },0,-.21,0,r)
  }
  function platform(s,t,width=130){
    const n=Math.round(width/20)
    for(let i=0;i<=n;i++){
      const u=i/n,x=width*(u-.5),v=sin(PI*u),k=hash(i*38)
      const a=(38+28*k)*(.44+.56*v)
      s.put('rock',x,5,0,25,a*.65,26,0x684844,ROCK,.26,k,-.19*i,i)
      s.rod([x,22,0],[x+(width*.5-x)*.075,a+11,0],17,0x8b6960,ROCK,'tip')
      s.put('bush',x,-10,0,24,14,26,tint(0x226741,0x96cb29,k),LEAF)
      if(k<.49)s.put('bush',x,-12,-21,14,9,13,0x198150,LEAF)
    }
    s.cut(0,-12,0,width+12,9,62,0x956449,BRICK)
    s.cut(0,-14,0,width+16,1.5,64,gold,GOLD)
    for(let d of [-1,1]){
      s.disc(d*width*.32,17,-16,13,29,bronze,GOLD)
      s.ring(d*width*.32,17,-32,11,2.41,navy)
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
    if(rounded)s.ball(0,-h,0,r*1.13,r*1.42,r*1.13,roof,METAL)
    else s.rod([0,-h,0],[0,top,0],r*1.35,roof,ROOF,'tip')
    s.rod([0,-h,0],[0,top-11,0],.98,gold,GOLD)
    s.dot(0,top-6,0,2.41,gold,GOLD)
    if(h>87)S.flag(s,t+id,0,top-8,0,roof,.54)
    s.glow(0,top-5,-3,11,cream,.54)
  }
  function terminal(s,w){
    const {t,leg,ending}=w
    const stop=S.glide(.51,.999,leg,.32),depart=S.glide(.09,3.87,ending,.3)
    // A three-car local brakes on the same viaduct we pass under. The
    // last carriage clears the station again as the storm moves in.
    const run=-597+449*(stop-depart)
    s.group(run,-21,-1,()=>{
      for(let i=0;i<3;i++){
        const x=-56*i
        s.cut(x,0,0,54,15,12,red,METAL)
        s.cut(x,-2,-5,53,7,5,navy,GLASS)
        s.box(x,4,-7,53,1.6,2,gold,GOLD)
        s.cut(x,-7,0,55,4,15,bronze,GOLD)
        for(let j=-3;j<=3;j++)s.cut(x+7*j,-2,-8,4.8,4.8,1,j===1?gold:cream,LAMP)
        for(const d of [-1,1]){
          s.disc(x+15*d,8,-4,3.2,5,navy,METAL)
          s.ring(x+15*d,8,-7,2.29,.56,gold,GOLD)
        }
        s.line([[x-5,-9,0],[x+3,-14,0],[x-7,-19,0]],.86,bronze,GOLD)
        s.box(x-7,-19,0,12,1.2,3,navy)
      }
      for(const d of [-1,1]){
        const head=smooth(.02,.39,ending),x=d>0?27:-139
        s.cut(x,2,-2,5,6,9,bronze,GOLD)
        s.flare(x,0,-8,18,cream,.16+.79*(d>0?1-head:head))
      }
    })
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
      for(let a of [-1.74+t*.071,.41+t*.51])s.rod([0,0,-16],[18*cos(a),18*sin(a),-16],1.67,cream,LAMP)
      s.dot(0,0,-18,4,gold,GOLD)
      s.flare(0,0,-22,33,0xffba2b,.31+.38*(stop-depart))
    })
  }
  function city(s,w,port,distance){
    const {t,change:q,reveal:b}=w
    const town=(port?497+1664:547)-distance-40*sin(t*.067)
    // The viaduct stretches 783 units west of the clock. Its far end
    // enters long before the dome. Allow for both parallax extremes.
    if(town< -383||town>1516)return
    const roof=port?0xc13445:0x0b9d89
    s.at(town,179+38*sin(q*PI)**2+98*b+5*sin(.46*t),1692,()=>{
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
        S.waterfall(s,t,106*d,-12,-51,12,217,0x8ae6fa,7*d)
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
      for(let i=0;i<8;i++){
        const x=i*82-742
        s.box(x,-7,0,84,6,14,bronze,GOLD)
        s.box(x,-5,-8,83,1.45,2,gold,LAMP)
        s.rod([x+41,-9,0],[x+41,78,0],7,0x89594b,BRICK,'bell')
        for(let j=0;j<9;j++){
          const a=j*PI/9,c=a+PI/9
          s.rod([x+39*cos(a),32-36*sin(a),0],[x+39*cos(c),32-36*sin(c),0],3.1,bronze,GOLD)
        }
      }
    },.91,0,-.135)
  }

  function airship(s,t){
    for(let j=0;j<12;j++){
      const a=j*tau/12
      s.ball(0,9*cos(a),9*sin(a),65,16,16,j%4===1?0xcd2b1b:0xffd4a0,LEATHER)
    }
    for(let i=-2;i<=2;i++){
      const x=i*23,r=25*Math.sqrt(1-x*x/4356)
      s.ring(x,0,0,r,1.3,gold,GOLD,0,PI/2)
      if(abs(i)===2)s.ring(x+3*Math.sign(i),0,0,r-.6,1.53,red,GOLD,0,PI/2)
    }
    s.ball(58,0,0,13,15,15,red,METAL)
    s.disc(70,0,0,5,4,gold,GOLD,0,PI/2)
    for(let d of [-1,1]){
      s.put('wing',-54,16*d,0,31,33,4,red,METAL,0,0,d<0?.48:2.82)
      s.rod([-31*d,13,0],[-13*d,33,0],.83,oak,METAL)
      s.rod([-41*d,15,0],[-21*d,34,0],.89,oak,METAL)
    }
    s.cut(0,31,0,48,11,11,navy,CABIN)
    s.put('prow',0,38,0,43,7,12,oak,WOOD)
    s.box(0,37,-6,47,1.73,1,gold,GOLD)
    s.disc(-27,34,0,4,12,bronze,METAL,0,PI/2)
    S.fan(s,t*14,-34,34,0,13,gold,4,0,1.48)
    s.disc(0,0,-24,15,4,bronze,GOLD)
    s.disc(0,0,-26,12,4,red)
    s.text('RR',0,0,-29,10,cream)
  }
  loft('aceHull',[[-64,0,.1,.1],[-56,0,3,3],[-31,-1,5,5],[0,-1,9,9],[30,0,11,11],[46,0,10,10],[48,0,.2,.2]],20)
  function ace(s,w){
    const {egg:e,t}=w
    if(e<0||e>11.9)return
    const path=u=>[u*80-129-53*smooth(1.4,0,u),103+29*sin(u*2.2)]
    const [x,y]=path(e)
    for(let j=0;j<29;j++){
      const [u,v]=path(e-j*.075-.63)
      s.at(u,v,375,()=>{
        s.light(0,sin(j*2)*3,0,8+j*.52,7+j*.38,0xffefd5,.74*(1-j/29)*smooth(11.9,10.37,e),0,3,j*47)
      })
    }
    s.at(x,y,303,()=>{
      s.put('aceHull',0,0,0,1,1,1,red,METAL)
      s.put('aceHull',0,0,0,1,.27,1.08,cream,GOLD)
      s.put('fin',-49,-11,0,27,26,2.72,red,METAL)
      s.put('fin',-51,-11,0,19,17,3,gold,GOLD)
      s.disc(43,0,0,11,8,navy,METAL,0,PI/2)
      S.fan(s,t*26,51,0,0,24,oak,3,0,1.36)
      s.group(-8,-9,0,()=>S.cat(s,t,0xe2a655),0,.81,0,.83)
      for(let d of [-1,1]){
        s.ball(14,d*14,0,14,1.92,60,d===1?red:gold,METAL)
        for(let j of [-1,1])s.rod([14+j*8,-13,d*44],[14+j*8,15,d*44],1.4,navy)
        s.rod([20,3,4*d],[11,17,13*d],1.34,oak)
        s.disc(11,20,13*d,5.1,4,navy)
      }
      s.flare(53,0,0,15,cream,.64)
      s.illuminate(49,1,-17,138,0xffb84c,1.07*smooth(0,.52,e),.31)
    },.89,.43*sin(2*e)+tau*smooth(3.2,5.13,e),.11,.41*cos(e*2.2))
  }
  function clipper(s,w,id){
    const {t,ending:e}=w
    const rise=S.glide(.22*id,2.97+.42*id,e,.35)
    const x=mod(e*(82-id*14)+id*353+126,1484)-288
    const y=138+27*sin(id*3.4+t*.5)+28*id+272*(1-rise)
    if(x< -224||x>864||y>444)return
    s.at(x,y,559+517*id,()=>{
      s.put('prow',0,-1,0,161,31,37,oak,WOOD)
      s.put('prow',4,-6,0,178,19,42,0x463653,CABIN)
      s.cut(0,-16,0,173,4,42,gold,GOLD)
      s.cut(-51,-26,0,41,20,32,0x331e35,CABIN)
      s.cut(-55,-36,0,51,4,35,bronze,GOLD)
      for(let d of [-1,1]){
        const x=29*d
        s.rod([x,-15,0],[x,-99+7*d,0],2.43,gold,GOLD)
        s.line([[-76,-11,0],[x,-94,0],[76,-15,0]],.57,cream)
        for(let i=0;i<3;i++){
          const w=42-6*i,y=-32-i*20
          s.rod([x-w*.5,y-9,0],[x+w*.5,y-9,0],1.1,bronze,GOLD)
          s.bone(4,t+d*3,()=>{
            s.put('cloth',x,y,0,w,18,29,i%2?0x0ecdeb:0x1e77d1,GEM)
            s.put('cloth',x,y+5,-.6,w,2,29,cream,LAMP)
          })
        }
        S.flag(s,t+d,x,-88+6*d,0,red,.75)
        s.cut(x,12,0,26,14,22,navy,METAL)
        s.cut(x,19,0,21,6,21,aqua,LAMP)
        s.light(x,36,0,19,24,aqua,.91,PI,7)
        s.flare(x,17,-13,23,aqua,.84)
        s.illuminate(x,21,-19,106,aqua,.99,.73)
      }
      s.rod([78,-5,0],[114,-29,0],1.93,gold,GOLD)
      s.dot(114,-29,0,3,cream,LAMP)
      S.fan(s,t*13,-89,0,0,18,gold,4,0,1.42)
    },[.99,.61,.38][id]*(.81+.19*rise),.16*sin(t*.93+id),.08,.061*cos(.52*t+id)-.14*sin(PI*rise))
  }
  function trestle(s,w){
    const {t}=w
    s.at(320,248,192,()=>{
      for(let j=-8;j<=8;j++){
        const x=64*j-mod(t*312,64)
        s.cut(x,7,0,63,9,12,oak,WOOD)
        s.box(x,1,-7,57,1.8,2,gold,GOLD)
        s.line([[x-32,3,-7],[x,23,-7],[x+32,3,-7]],1.97,bronze,GOLD)
        s.cut(x,4,-6,8,9,6,bronze,GOLD)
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
        for(let y=-221;y<=0;y+=36)s.cut(0,y,0,13,5,15,bronze,METAL)
        s.rod([-16,-251,0],[17,-251,0],2.47,gold,GOLD)
        if(i!==3){
          const p=k=>[k*26.05,-255+187*sin(PI*k/20),0]
          for(let j=0;j<20;j++){
            s.rod(p(j),p(j+1),1.37,bronze,GOLD)
            if(j%2)s.rod(p(j),[p(j)[0],14,0],.56,navy,METAL)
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
      s.at(x,(i?189:116)+10*sin(t*.75+i)+76*mist+302*b,i?723:1403,()=>{
        platform(s,t,110)
        mill(s,t,-13,-16,0,1.09,t*.41)
        s.cut(42,-25,0,35,23,30,stone,BRICK)
        s.cut(42,-38,0,46,6,36,red,ROOF)
        S.flag(s,t,41,-38,0,red,.72)
      },i?.93:.54,0,-.12,.021*sin(t*.86))
    }
    if(leg<.66){
      const rise=S.glide(.09,.63,leg)
      s.at(mod(452+t*37,1186)-214,131+14*cos(t*.87)-289*rise,990,()=>airship(s,t),.94,.06,.22*sin(t),.07*sin(.73*t)-.12*sin(rise*PI))
      for(let i=0;i<7;i++){
        s.at(mod(421+t*56,939)-82-11*i,73+21*sin(t*.74)+8*sin(i)-176*rise,1341,()=>{
          const a=sin(t*7.45+i*.53)*3.64
          s.line([[-6,a,0],[0,0,0],[6,a,0]],1,cream)
        })
      }
    }
    if(leg>.4&&b<1){
      const arrive=S.glide(.4,.92,leg)
      for(let i=0;i<3;i++)s.at(mod(t*(28+i*5)+i*270,1010)-164,94+sin(t*.9+i)*9+i*25+266*(1-arrive)-253*b,1370-i*185,
        ()=>airship(s,t+i),(.26+i*.11)*(.66+.34*arrive),0,.21,.04*sin(t+i))
    }
    if(travel>=0&&late<4.67){
      // The pod surfaces on the approach and banks up over the storm.
      // Keep the two bodies on different paths with the calf trailing.
      const swim=mod(travel,20.98),x=swim*62-306+110*smooth(0,6,swim)
      const rise=S.glide(0,4.26,late,.35),follow=S.glide(.47,4.62,late,.33)
      const angle=-.23*sin(.61*swim)+.051*sin(t*2.4)-.51*sin(rise*PI)
      S.swimmer(s,w,x+224*rise,145+29*cos(.61*swim)-332*rise,466,1.04+.14*finale,false,t*.385,angle)
      S.swimmer(s,w,x-143-12*cos(t*.71)+201*follow,171+33*cos(.61*swim-.83)-357*follow,691,.59,false,
        t*.57+.21,-.24*sin(.61*swim-.83)-.56*sin(follow*PI),true)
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
      s.at(x,52+46*(j%4)+19*sin(j+t),431+j*47,()=>{
        s.light(0,0,0,283,123,j%2?0xdae9ff:0xffdeef,.82*mist,0,3,51*j)
      })
    }
    for(let i=0;i<14;i++){
      const x=mod(i*147-t*(32+hash(i)*44),1201)-275
      const y=256+23*cos(t*.84+i)
      s.at(x,y,346+hash(i)*395,()=>{
        s.light(0,0,0,148,69,tint(tint(0xe5fbff,0xffb3c4,q),0x596aba,b),.82,0,3,i*7)
      })
    }
    ace(s,w)
    trestle(s,w)
  }
})(globalThis.Riot.Sets)
