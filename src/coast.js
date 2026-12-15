// Pacific Coast. The bay, suspension spans and railway sit at separate
// distances. Boats pass beyond the railway and above the reflected city.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft,prism}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,LEATHER,CITY,CABIN,GRATE,DECK,STRIPE}=MAT
  const steel=0x485073,dark=0x1b152e,verm=0xa0182c,gold=0xffb33c,cream=0xffe7a1,aqua=0x4dddff
  S.skies[0]=`
    vec3 sky0(vec2 p){
      float night=ramp(.12,.95,progress),h=p.y/190.;
      float dusk=sin(progress*PI);
      vec3 c=palette(h,rgb(0x4d226d),rgb(0xea525d),rgb(0xffb246));
      c=mix(c,palette(h,rgb(0x05032f),rgb(0x24287b),rgb(0x9e3b8c)),night);
      c+=dusk*vec3(.18,.036,.054)*bell((h-.51)*6.);
      c+=night*milky(p)*1.29;
      vec2 d=p-source.xy;
      vec3 sunColor=mix(vec3(1.,.53,.095),vec3(1.,.18,.044),progress);
      float size=54.+progress*12.;
      vec3 day=disk(c,p,source.xy,size,sunColor);
      day+=vec3(1.,.39,.02)*bell(length(d)/137.)*.46;
      float moonlight=1.-smoothstep(18.,19.,distance(p,source.zw));
      moonlight*=smoothstep(19.5,20.3,distance(p,source.zw-vec2(6.,4.)));
      c=mix(day,c,night);
      c+=vec3(.69,.8,1.)*(moonlight+.48*night*bell(distance(p,source.zw)/21.))*night;
      vec3 low=mix(rgb(0x6a205a),rgb(0x140c53),night);
      vec3 high=mix(rgb(0xffc259),rgb(0x9357d7),night);
      vec2 uv=p+vec2(cam.x*.073-p.y*.11,-cam.y*.065);
      vec2 q=uv-vec2(0.,28.*sin(uv.x*.012+time*.041));
      float v=smoothstep(.27,.69,abs(uv.x-226.)/328.+abs(h-.6)*.8);
      c=clouds(c,q-vec2(0.,12.),110.,.91,.88*v,low,high);
      float coast=ramp(158.,312.,abs(uv.x-236.));
      vec3 bank=billows(c,uv,152.-84.*coast,113.,.061,low,high*1.28,7.);
      c=mix(c,bank,.73*coast);
      vec2 k=vec2((uv.x+time*8.)*.011,(uv.y+.13*uv.x)*.158);
      float e=fbm(k+.47*noise2(k*.52))*.8+.2*n2(k*.42);
      float cloud=smoothstep(.57,.79,e);
      c=mix(c,mix(low,high,smoothstep(.52,.7,e)),cloud*.83);
      c+=high*bell((e-.64)*46.)*.15*v;
      c=mountains(c,p,mix(rgb(0x923447),rgb(0x34256b),night),low,183.,58.,41.,.09);
      c=mountains(c,p,mix(rgb(0x5b2d58),rgb(0x17285e),night),low,193.,41.,23.,.13);
      return c;
    }
  `
  function tower(s,h,w,t,id,lit){
    const body=tint(0x44254d,0x183253,lit)
    const type=id%3
    const main=shade(body,.57+.49*hash(id+87))
    s.cut(0,-h*.45,0,w,h*.9,w*.78,main,CITY,0,0,0,id)
    for(let i=0;i<(type===1?3:1);i++){
      const l=1-i*.25
      s.cut(0,-h*(.87+.061*i),0,.82*w*l,.17*h,w*.61*l,body,CITY,0,0,0,id+i*13)
      const edge=smooth(.19,.71,lit-.2*hash(id))
      s.box(0,-h*(.956+.061*i),0,.83*w*l,1.32,w*.65*l,tint(0xfb8a47,0x3397f7,edge),METAL)
    }
    s.box(0,-h*.98,0,2,13,2,steel,METAL)
    if(h>44){
      const color=type?0xffbb44:0x15c8f2
      for(const d of [-1,1]){
        s.cut(d*w*.442,-h*.42,-w*.392,w*.093,h*.83,2,steel,METAL)
        s.box(d*w*.433,-h*.42,-w*.419,.75,h*.77,1,shade(color,.33+lit*.67),LAMP)
      }
      s.rod([0,-h,0],[0,-h-14,0],.74,main,METAL)
      s.dot(0,-h-14,0,1.3,0xff3942,LAMP)
      s.glow(0,-h-14,-1,6,0xff3243,.55+.39*sin(t*3.71+id))
    }
  }
  function skyline(s,w){
    const {t,change:q}=w
    for(let band=0;band<2;band++)for(let i=0;i<28;i++){
      const id=i+band*35,x=-78+31*i+hash(id)*17
      const span=1-smooth(15,154,abs(x-430))
      const h=(12+hash(id+67)*43)*(1+span*1.53)*(1-.59*band)
      const width=21+hash(id+91)*34
      s.at(x,211,2490-band*780+hash(id+22)*510,()=>tower(s,h,width,t,id,q),1,0,.38*(hash(id)-.45))
    }
    s.at(444,204,1680,()=>{
      // Stepped crown, orbital clock and tapering copper spire.
      for(let i=0;i<5;i++){
        const y=-30-i*27,h=57-i*4,r=52-i*8
        s.cut(0,y,0,r,h,r*.73,0x14204c,CITY,0,0,0,33*i)
        s.cut(0,y-h*.45,0,r+3,2.5,r*.78,0xdd9b44,GOLD)
        for(const d of [-1,1]){
          s.cut(d*r*.43,y,-r*.33,4,h,8,0x686495,METAL)
          s.box(d*r*.43,y,-r*.34-4,2,h,1,shade(aqua,.5+.55*q),LAMP)
          s.cut(d*r*.43,y-h*.5,-r*.33,4,9,5,0xeb9e54,GOLD)
        }
      }
      s.rod([0,-150,0],[0,-190,0],5.3,gold,METAL,'tip')
      s.flare(0,-189,-4,12,cream,.86)
      s.disc(0,-119,-13,12,5,0x0a1f3b,METAL)
      s.ring(0,-119,-16,10.8,1.45,cream,GOLD)
      for(let i=0;i<12;i++)s.dot(cos(i*tau/12)*8.5,-119+sin(i*tau/12)*8.5,-16,1,cream,LAMP)
      s.rod([0,-119,-16],[8*cos(t*.31),-119+8*sin(t*.31),-16],.74,cream,LAMP)
      s.rod([0,-119,-16],[-5,-121,-16],1,aqua,LAMP)
    },.92,0,.17)
    s.at(320,205,1280,()=>{
      s.box(0,2,0,1270,34,28,0x291842,CABIN)
      s.box(0,-15,-15,1280,2,6,steel,METAL)
      for(let j=-43;j<44;j++){
        const x=j*10
        s.cut(x,-19,-12,4,7+6*hash(j),8,dark)
        s.dot(x,-23,-13,1.6,j%3?cream:aqua,LAMP)
        if(j%3===1)s.flare(x,-22,-16,9,cream,.7*q)
      }
    })
  }
  function bridge(s,w){
    const {t,change:q}=w
    s.at(155,166,1520,()=>{
      const frame=tint(0x842435,0x40335a,q)
      s.box(0,4,0,1278,6,18,frame,METAL)
      for(let i=0;i<3;i++)s.box(0,i*5,-9,1240,1.4,1.9,i===0?0xff9953:0x3e2647,i===0?LAMP:METAL)
      for(let i=-50;i<52;i++){
        s.rod([i*12,0,-9],[i*12+6,10,-9],.74,dark)
        s.rod([i*12+6,10,-9],[i*12+12,0,-9],.74,dark)
        if(!(i%2))s.glow(i*12,-1,-11,8,0xff9554,.34+.46*q)
      }
      for(let j=-2;j<=2;j++){
        const x=118+236*j
        s.cut(x,27,0,17,43,23,0x4f304b)
        for(const d of [-1,1]){
          const z=13*d
          s.rod([x,10,z],[x,-87,z],5.43,frame,METAL,'bell')
          s.rod([x+3,5,z],[x+2,-85,z],.77,0xffb446,GOLD)
          s.cut(x,-86,z,8,5,8,gold,GOLD)
          s.dot(x,-90,z,2.52,0xff5232,LAMP)
          s.glow(x,-90,z-3,15,0xff4624,.5+.33*cos(t*4))
        }
        for(const y of [-16,-42,-67]){
          s.box(x,y,0,6,4,27,frame)
          s.rod([x,y,-12],[x,y-17,12],1.5,frame,METAL)
        }
        if(j===2)continue
        const at=i=>[x+236*i/24,-9-77*(i/12-1)**2,-13]
        for(let i=0;i<24;i++){
          const a=at(i)
          s.rod(a,at(i+1),1.31,frame,METAL)
          s.rod([a[0],a[1],-13],[a[0],0,-13],.45,dark)
          s.dot(a[0],a[1]-1,-15,1.1,cream,LAMP)
          if(i%3===1)s.glow(a[0],a[1],-17,8,0xffad41,.36+.45*q)
        }
      }
    },.92,0,-.083)
  }

  // Nose, glazing and undercarriage have separate profiles. Individual axles
  // turn according to distance traveled, including when the train reverses.
  loft('carriage',[[-127,0,14,10],[-123,-1,17,15],[-117,-1,18,16],[66,-1,18,16],
    [81,0,17,15],[96,3,14,14],[111,7,10,12],[125,10,6,8],[131,11,2,.6]],22,.57)
  function train(s,w,x,y,z,count=5,size=1,blue=false,dir=1){
    const {t}=w
    const body=blue?0x19478f:0xb21622,trim=blue?0xa4d4ff:0xf99c27,light=blue?0x5aefff:0xffb854
    for(let i=0;i<count;i++){
      const u=x-dir*(i+.5)*260*size
      if(u< -398||u>988)continue
      const end=i===0||i===count-1,facing=i===count-1?-dir:dir
      s.at(u,y+sin(t*19+i)*.36,z,()=>s.group(0,0,0,()=>{
        const shift=end?-17:0,span=end?207:253
        if(end){
          s.put('carriage',0,0,0,1,1,1,body,METAL)
          s.put('carriage',0,-.41,0,1.001,.77,1.034,trim,GOLD)
          s.put('carriage',0,-1,0,1.006,.58,1.048,body,METAL)
          s.put('wing',91,-5,-14,29,13,4,0x23415e,GLASS,0,0,.35)
          s.line([[69,-14,-13],[86,-12,-13],[111,4,-12]],1.52,trim,METAL)
          s.cut(111,7,-11,13,3,3,light,LAMP,-.16)
          s.flare(118,7,-14,24,light,1.1)
          if(i===0&&size>.6)s.illuminate(117,7,-27,261,light,(w.low?.68:1.4)*smooth(-398,-231,u),.72)
          s.light(140,7,-13,62,4,light,.67)
        }else{
          s.cut(0,0,0,257,36,32,body,METAL)
          s.cut(0,-13,0,254,10,30,trim,GOLD)
          s.box(0,0,0,246,20,33,body,METAL)
        }
        s.cut(shift,17,0,span+5,8,24,dark,GRATE)
        s.box(shift,12,-16,span+2,2.8,2,trim,GOLD)
        s.box(shift,9,-16,span+4,.71,1.7,cream,LAMP)
        s.box(shift,-11,-16,span,1.29,2,trim,GOLD)
        for(let j=-5;j<=(end?2:5);j++){
          const pos=j*20
          if(j===-4||j===2){
            s.cut(pos,1,-16,17,30,2,0x301833,METAL)
            for(const d of [-1,1]){
              s.cut(pos+d*4,1,-17,7.6,28,2,body,METAL)
              s.cut(pos+d*4,-4,-18,5,13,1,light,LAMP)
              s.box(pos+d*4,6,-18,6,1.5,2,gold,GOLD)
            }
          }else{
            s.cut(pos,-3,-16.8,19,14,2,dark,METAL)
            s.cut(pos,-3,-18,16.4,11.5,1,light,LAMP,0,0,0,.94+hash(i*9+j)*.55)
            s.box(pos,-6,-19,16.4,1,1,cream,LAMP)
            if(hash(i*7+j)>.24){
              const a=hash(i*31+j*7)*8-4
              s.dot(pos+a,-1.8,-19.4,2.1,0x31152a)
              s.ball(pos+a,2,-19.5,3.4,2.3,1,0x3a1731)
            }
          }
        }
        for(const d of [-1,1]){
          const p=d*73
          s.cut(p,17,0,50,9,33,0x261f37,METAL)
          for(const offset of [-14,14]){
            const k=p+offset
            s.disc(k,19,-17,6.7,5,dark)
            s.disc(k,19,-20,4.7,1.8,steel,METAL)
            s.cut(k,19,-21,7,1,1,trim,METAL,t*13)
          }
          s.box(p,17,-21,29,2.6,1,0x616277,METAL)
        }
        if(i%2===1){
          s.cut(0,-19,0,71,4,16,steel,GRATE)
          s.line([[-9,-21,0],[16,-29,0],[1,-36,0]],1.08,dark,METAL)
          s.box(0,-36,0,15,2,8,gold,GOLD)
        }
        s.light(shift,-5,-24,124,19,light,.25)
      },0,0,0,facing,1,1),size)
    }
  }
  S.train=train
  function viaduct(s,w){
    const {t,change:q}=w
    s.at(320,246,310,()=>{
      s.box(0,4,2,1420,7,21,dark,METAL)
      s.box(0,-.77,-9,1380,1.65,4,0xba8b6e,METAL)
      s.box(0,13,-7,1380,2.1,3,0x241734,METAL)
      for(let i=-18;i<=18;i++){
        const x=i*28
        s.rod([x-14,6,-8],[x,13,-8],1.3,steel,METAL)
        s.rod([x+14,6,-8],[x,13,-8],1.3,steel,METAL)
        s.cut(x,4,-9,6,8,5,0x51404c,METAL)
        if(i%5===0){
          s.cut(x,28,1,14,31,15,dark)
          s.cut(x,16,1,29,9,17,steel,METAL)
          s.box(x,15,-10,19,2,5,0xf9c159,LAMP)
          s.glow(x,14,-15,14,0xff8630,.43)
        }
      }
    })
    const service=Math.floor((t+1.3)/17.2),v=mod(t+1.3,17.2)
    const x=(v-3)*268
    // Each service keeps its livery all the way across the viaduct.
    train(s,w,x,223,293,6,.9,service%2===1)
    // Trackside signal gantries on the near line provide lateral motion
    // at the walls while the horizon stays tied to player tracking.
    for(let d of [-1,1]){
      s.at(320+321*d,237,215,()=>{
        s.rod([0,23,0],[0,-176,0],5.6,0x2f2840,METAL,'drum')
        s.rod([0,-128,0],[-d*34,-167,0],2.38,steel,METAL)
        s.cut(-21*d,-166,0,63,5,11,dark,METAL)
        for(let y of [-173,-114,-65,-12])s.disc(0,y,0,7,4,gold,GOLD,PI/2)
        s.cut(-16*d,-121,0,21,43,13,dark,METAL)
        for(let i=0;i<2;i++){
          const red=smooth(.97,1.21,v)*smooth(11.21,10.97,v)
          const lit=i?red:1-red
          const c=i===0?0x34ff97:0xff292b,y=-131+20*i
          s.disc(-16*d,y,-7,7,4,0x161227,METAL)
          s.disc(-16*d,y,-10,5,2,tint(0x150829,c,lit),LAMP)
          if(lit)s.flare(-16*d,y,-12,23,c,.82*lit)
        }
        for(let y of [-162,-157])s.rod([-d*42,y,0],[-d*25,y,0],1.72,cream,LAMP)
        s.glow(-d*33,-157,-8,29,0xffad61,.29+.43*q)
      })
    }
  }
  function fireworks(s,w){
    const {t,afterKO,low,travel}=w
    if(low||travel<0&&afterKO>3.7)return
    // Keep evening launches on their own clock. A knockout adds a short
    // salute without rewinding every shell that is already in the sky.
    function launch(i,a,ko){
      if(a<-.6||a>1.9)return
      const x=[83,367,559,235][i],y=[93,123,80,115][i]+18*sin(i*7)
      const c=[0xff43be,0x57fffc,0xffc421,0x9672ff][i]
      s.at(x+(ko?46:0),y-(ko?26:0),ko?1390:1792,()=>{
        if(a<.06){
          const v=max(0,-a)/.6,rise=v*(.61+.39*v)
          const lit=smooth(-.6,-.49,a)*smooth(.06,-.07,a)
          s.flare(13*rise,(211-y)*rise,0,12,c,.92*lit)
          for(let k=1;k<10;k++){
            const u=rise+.028*k
            s.light(13*u,(211-y)*u,0,1.31,4,cream,lit*(1-k*.1))
          }
        }
        const flash=smooth(-.12,.043,a),fade=smooth(1.86,.56,a)
        s.illuminate(0,0,-20,337,c,1.31*flash*smooth(.91,.055,a),.84)
        s.glow(0,0,0,62,c,flash*(1.17*smooth(.46,.037,a)+.16*fade))
        if(a<0)return
        for(let j=0;j<52;j++){
          const b=tau*j/52+hash(i+j+15)*.087,l=31+hash(i+j)*39
          const r=l*(1-Math.exp(-a*2.74))
          const xx=r*cos(b),yy=r*sin(b)+a*a*19
          const v=smooth(0,.095,a)*fade*(.67+.33*sin(j*31+14*t))
          s.light(xx,yy,-1,1.8,1.8,cream,v*1.81)
          s.light(xx,yy,-1,7,7,c,v)
          for(let k=1;k<4;k++)s.light(xx*(1-.049*k),yy*(1-.049*k)-a*a*1.7*k,-1,4,.85,c,v*(1-k*.2),b)
        }
      })
    }
    for(let i=0;i<4;i++){
      const elapsed=travel-i*1.22
      if(elapsed>=0)launch(i,mod(elapsed,4.88)-.6,false)
      if(afterKO<3.7)launch(i,afterKO-.43*i-.46,true)
    }
  }

  function boat(s,t,steamer){
    s.put('prow',0,-7,0,211,29,34,0x3c1443,METAL)
    s.put('prow',0,-14,0,222,17,36,verm,METAL)
    s.cut(0,-21,0,232,4,39,cream,GOLD)
    s.box(0,-17,-20,214,1.4,1.4,gold,LAMP)
    for(let i=-8;i<=8;i++)s.dot(i*11,-9,-18,2.35,i%3?cream:aqua,LAMP)
    for(let i=0;i<(steamer?3:2);i++){
      const x=steamer?-i*13:-i*26,y=-35-i*24,r=87-i*18
      s.cut(x,y,0,r*2,21,31,steamer?0xd45536:0xbed0e4,METAL)
      s.cut(x,y,0,r*2-5,15,33,dark,CABIN)
      s.cut(x,y-11,0,r*2+13,4,46,0xdf5733,METAL)
      s.box(x,y-11,-23,r*2+10,1.8,1,cream,LAMP)
      for(let j=-r+3;j<=r;j+=11){
        s.box(x+j,y,-20,1.75,22,2.34,cream,GOLD)
        s.dot(x+j,y-8,-24,1.6,cream,LAMP)
      }
    }
    if(!steamer){
      s.cut(-36,-76,0,15,18,13,verm)
      s.cut(-36,-86,0,19,6,14,dark)
      S.smoke(s,t,-36,-86,0,.86,0xffbc95)
      S.flag(s,t,4,-72,0,0xe52825)
    }else{
      for(let j=0;j<2;j++){
        const x=-61+j*30
        s.rod([x,-94,0],[x,-146,0],6.5,dark,METAL,'drum')
        for(let y of [-131,-139,-145])s.disc(x,y,0,9,3,gold,GOLD,PI/2)
        S.smoke(s,t,x,-146,0,.81,0xaba1d1,.89,j)
      }
      S.flag(s,t,12,-94,0,verm,1.6)
      S.flag(s,t+1,100,-24,0,0xf1702a,1.6)
      s.ball(-83,-25,-27,32,31,7,dark,METAL)
      for(let i=0;i<12;i++){
        const a=t*2.39+i*tau/12,c=cos(a),d=sin(a)
        s.rod([-83,-23,-35],[-83+29*c,-23+29*d,-35],1.85,verm,METAL)
        s.cut(-83+29*c,-23+29*d,-35,3.7,11,14,0xf68a34,GOLD,a)
      }
      s.ring(-83,-23,-36,23,1.72,cream,LAMP)
      s.disc(-83,-23,-36,8,5,verm,GOLD)
      s.dot(-83,-23,-40,4,gold,LAMP)
      // A small stage with a piano, a brass section and our conductor.
      s.cut(24,-27,-25,126,8,31,0x971c32)
      s.cut(24,-49,-21,111,39,5,0x361037,LEATHER)
      s.text('JAZZ',24,-61,-29,12,0xffca5d,LAMP)
      for(const d of [-1,1])s.rod([24+d*56,-22,-34],[24+d*56,-72,-34],1.6,gold,GOLD)
      for(let i=0;i<21;i++){
        const y=-73+5*sin(i*PI*.05),x=i*5.6-32,k=.56+.42*sin(t*5-i*.78)
        s.dot(x,y,-32,1.85,i%2?cream:0xff5297,LAMP)
        s.glow(x,y,-34,9,i%2?gold:0xff335b,k)
      }
      s.illuminate(16,-57,-67,133,0xff9644,.95,.22)
      for(let i=0;i<3;i++){
        const a=t*126/60*PI+i,x=-4+i*28
        s.group(x,-33-2*abs(sin(a)),-34,()=>{
          S.cat(s,t+i,[0xffaf23,0xffd3ba,0xeb7d31][i],true)
          if(i===0){
            s.cut(0,-1,-6,24,5,9,dark)
            for(let j=0;j<11;j++)s.box(-10+2*j,-3+cos(t*11+j),-10,1.67,2,6,cream)
          }else if(i===2)s.rod([1,-10,-5],[17,-10+sin(a)*6,-10],1.9,gold,GOLD,'bell')
          else s.rod([8,-6,-5],[12,-20+cos(a)*6,-6],.87,cream,LAMP)
        },0,.21*sin(a),.12*sin(a))
      }
    }
    for(let i=0;i<25;i++){
      const a=mod(hash(i)+t*.99,1)
      s.light(103-213*hash(i+85)-40*a,-6*a*(1-a)*hash(i+6)-6,-41,2+7*a,.9,0xbde8ff,.52)
    }
    S.foam(s,t,-95,-3,-41,.36)
    S.foam(s,t,103,-3,-24,.22)
  }
  function airship(s,t,hero,score){
    s.ball(0,0,0,69,30,29,0xda7338,METAL)
    s.ball(0,0,0,64,26,30,0x762832,METAL)
    for(let i=-2;i<=2;i++){
      const x=i*23,r=29*Math.sqrt(1-x*x/4624)
      s.ring(x,0,0,r,1.43,gold,GOLD,0,PI/2)
    }
    for(let d of [-1,1]){
      s.put('fin',-56,-17*d,0,27,35,4,0xbb2757,METAL,0,0,d<0?PI:0)
      s.cut(-54,d*21,-3,8,4,3,cream,GOLD)
    }
    s.cut(5,1,-28,91,36,7,gold,GOLD)
    s.cut(5,1,-32,87,32,6,0x103362)
    s.text(hero?score+' HITS':'RIOT',5,1,-36,14,cream,LAMP)
    for(const d of [-1,1])for(let i=-3;i<=3;i++)s.dot(5+12*i,d*14,-36,1,i%2?gold:aqua,LAMP)
    s.cut(1,30,0,33,14,14,0x4f334b,CABIN)
    s.cut(0,37,0,33,3,14,gold,GOLD)
    for(let i of [-1,1])s.rod([13*i,28,0],[29*i,14,0],1.62,dark)
    s.rod([-50,0,0],[-75,0,0],3.4,gold,METAL)
    S.fan(s,t*14,-75,0,0,15,0x8c5c37,4,0,1.06)
    if(hero)s.group(-41,-18,-12,()=>S.cat(s,t),0,0,.06*sin(t*2.9),1.8)
    s.illuminate(-36,-36,-58,142,0xffb061,1.04,.22)
    s.flare(60,0,-17,13,cream,.7)
  }
  function plane(s,w){
    s.ball(0,0,0,42,6,6,0xf9d688,METAL)
    s.put('fin',-31,-6,0,18,17,2,verm)
    s.ball(-2,0,0,39,2.8,6.17,verm)
    s.ball(18,-5,0,9,4,4,0x08354c,GLASS)
    s.rod([-15,-7,-36],[13,0,-1],2.5,gold,GOLD)
    s.rod([-15,-7,36],[13,0,1],2.5,gold,GOLD)
    s.rod([36,0,0],[43,0,0],3,dark)
    S.fan(s,w.t*21,42,0,0,12,steel,3,0,1.25)
    s.light(-105,0,0,79,2,0xffedba,.33)
  }
  S.scenes[0]=(s,w)=>{
    const {t,change:q,air,pan,egg,reveal:b,ending:e}=w
    const day=1-smooth(.16,.92,q)
    const sun=[184-.081*pan,123+q*113+air*.084+Math.min(12,w.age*.81)]
    w.lighting(tint(0x639cfa,0xffb15a,day),tint(0x525cab,0x9672ab,day),tint(0x722665,0xf35642,day),
      tint(0x282178,0xd66356,day),.00024,[-.71,-.68,.41],sun,.76,0,[177-.074*pan,53+air*.08])
    skyline(s,w);bridge(s,w)
    S.water(s,w,200,tint(0x613249,0x141b48,q),469)
    fireworks(s,w)
    const climb=S.glide(.17,.76,w.leg)
    if(climb<1)s.at(mod(564+t*72,1330)-125,125-38*sin(t*.31)-218*climb,1551,
      ()=>plane(s,w),1-.24*climb,.49*sin(t*1.85),0,-.12*cos(t*.31)-.45*sin(PI*climb))
    for(let i=0;i<7;i++){
      const x=mod(t*28+hash(i+181)*898,898)-125,y=95+sin(i)*12+i*4
      s.at(x,y,1044,()=>{
        const d=sin(t*8+i)*3.76
        s.line([[-5,d,0],[0,0,0],[5,d,0]],.63,tint(dark,0xffcdc3,smooth(.42,.71,q)))
      })
    }
    s.at(mod(262+t*44,918)-113,202+1.16*sin(t*3),839,()=>boat(s,t,false),.43,0,.063,.017*sin(t*3))
    if(b>0)s.at(-218+mod(e,24)*71,203+sin(t*2)*1.4,661,()=>boat(s,t,true),.96,0,.015,.012*sin(t*2))
    // The bonus blimp has its own flight path, leaving regular traffic
    // untouched when six hits land during the sunset.
    if(w.travel>=0){
      const x=mod(w.travel*32,1114)-162
      s.at(x,65+8*sin(t*1.7),1003,()=>airship(s,t,false,0),.65,.06*sin(t),.21*cos(t*.63),.046*sin(t*1.24))
    }
    if(egg>=0&&egg<11.7)s.at(-181+egg*94,99+8*sin(t*1.7),382,
      ()=>airship(s,t,true,w.scene.best),1.08,.06*sin(t),.21*cos(t*.63),.046*sin(t*1.24))
    viaduct(s,w)
  }
})(globalThis.Riot.Sets)
