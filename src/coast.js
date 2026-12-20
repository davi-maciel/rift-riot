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
  S.lathe('lanternRoof',[[0,1],[.12,1],[.14,.82],[.28,.82],[.58,.71],[.81,.51],[.98,.18],[1,.04]],14)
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
    const top=type===1?h*1.078:h*.956
    s.box(0,-top-2.3,0,2,7,2,steel,METAL)
    if(type===0&&h>31){
      s.put('lanternRoof',0,-top,0,w*.29,w*.29,h*.17,0xb8753b,MAT.ALLOY,PI/2)
      s.ring(0,-top-h*.042,0,w*.24,.65,shade(gold,.52+.48*lit),LAMP,PI/2)
    }
    if(type===2){
      for(const d of [-1,1]){
        s.cut(w*d*.23,-top-2.5,0,w*.23,5.1,w*.24,0x433253,GRATE)
        s.cut(w*d*.27,-h*.43,-w*.413,1.51,h*.8,2,body,METAL)
      }
      if(h>47)for(let k=0;k<3;k++)s.cut(0,-h*(.87-.055*k),-w*.383,.71*w,1.33,1.4,shade(cream,.44+.54*lit),LAMP)
    }
    if(h>44){
      const color=type?0xffbb44:0x15c8f2
      for(const d of [-1,1]){
        s.cut(d*w*.442,-h*.42,-w*.392,w*.093,h*.83,2,steel,METAL)
        s.box(d*w*.433,-h*.42,-w*.419,.75,h*.77,1,shade(color,.33+lit*.67),LAMP)
      }
      const peak=top+12+(type?0:.17*h)
      s.rod([0,-top,0],[0,-peak,0],1.14,main,METAL,'taper')
      s.dot(0,-peak,0,1.3,0xff3942,LAMP)
      s.glow(0,-peak,-1,6,0xff3243,.55+.39*sin(t*3.71+id))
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
      s.put('lanternRoof',0,-155,0,10,8,15,0xd07637,MAT.ALLOY,PI/2)
      s.rod([0,-162,0],[0,-190,0],4.13,gold,METAL,'tip')
      for(let i=0;i<3;i++)s.disc(0,-166-i*4,0,5.61-i*1.17,2,gold,GOLD,PI/2)
      s.flare(0,-189,-4,12,cream,.86)
      s.group(0,-119,-16,()=>{
        s.disc(0,0,1,13,6,0x0a1f3b,METAL)
        s.ring(0,0,-2,12.1,1.68,gold,GOLD)
        s.ring(0,0,-3,10.8,.54,shade(cream,.49+.51*q),LAMP)
        for(let i=0;i<12;i++){
          const a=tau*i/12
          s.box(cos(a)*9.1,sin(a)*9.1,-3,2.44,i%3?1:1.71,1,cream,LAMP,a)
          s.put('lozenge',14.3*cos(a),14.3*sin(a),0,4.2,2.38,3.3,gold,GOLD,0,0,a)
        }
        for(let j of [0,1]){
          const a=t*.31/(j?12:1)+(j?PI:.16),r=j?5.81:9.11
          s.rod([0,0,-3-j],[r*cos(a),r*sin(a),-3-j],j?1.16:.74,j?aqua:cream,LAMP,'bell')
        }
        s.dot(0,0,-5,1.34,gold,GOLD)
        for(let d of [-1,1]){
          s.line([[d*10,16,1],[d*12,32,1],[0,42,-2]],.94,gold,GOLD)
          s.cut(6*d,29,0,1.44,13,1.2,shade(aqua,.58+.46*q),LAMP)
        }
      })
    },.92,0,.17)
    s.at(320,205,1280,()=>{
      s.box(0,2,0,1270,34,28,0x291842,CABIN)
      s.box(0,-15,-15,1280,2,6,steel,METAL)
      for(let j=-43;j<44;j++){
        const x=j*10
        s.cut(x,-19,-12,4,7+6*hash(j),8,dark)
        s.dot(x,-23,-13,1.6,j%3?cream:aqua,LAMP)
        if(j%3===1)s.flare(x,-22,-16,9,cream,.7*q)
        if(j%7===0){
          const y=-26-5*hash(j+98)
          s.cut(x,y+5,-3,22,12,15,0x3c2a4b,CABIN)
          s.cut(x,y-1,-3,25,2,17,0x7c4c51,METAL)
          s.rod([x,y,0],[x,y-10,0],1.08,steel,METAL)
          s.put('bell',x,y-11,0,3.41,3.41,5,0xb66a38,MAT.ALLOY,PI/2)
        }
        if(j%19===0){
          s.rod([x,-14,-1],[x,-40,-1],1.3,steel,METAL)
          s.rod([x-4,-34,-2],[x+21,-42,-2],1.03,gold,METAL)
          s.rod([x,-40,-3],[x+14,-40,-3],.49,steel)
          s.rod([x+17,-40,-3],[x+17,-29,-3],.49,steel)
          s.cut(x+17,-28,-3,4.31,3.41,4.91,verm,METAL)
          s.dot(x,-40,-3,1.16,0xf33231,LAMP)
        }
      }
    })
  }
  function bridge(s,w){
    const {t,change:q}=w
    s.at(155,166,1520,()=>{
      const frame=tint(0x842435,0x40335a,q)
      s.box(0,4,0,1278,6,18,frame,METAL)
      for(let d of [-1,1]){
        for(let i=0;i<28;i++){
          const x=mod(i*36+t*(45+8*hash(i+6))*d+hash(i+13)*73,1008)-504
          const y=-2.22,z=5*d,c=i%4===0?0xff9b1b:tint(frame,0x4185b1,hash(i))
          s.cut(x,y,z,8,2.7,4,c,LACQUER)
          s.cut(x,y-1.66,z,4.71,1.91,3.52,i%3?dark:0x789cb0,GLASS)
          // The bridge roadway starts at y=1. Match the tire radius
          // to both lanes even when seen above the foreground rail.
          for(const axle of [-2.47,2.47])s.put('bar',x+axle,-.23,z,1.23,1.23,4.37,dark)
          s.dot(x+3.7*d,y,z-2,.84,cream,LAMP)
          s.dot(x-3.7*d,y,z-2,.74,verm,LAMP)
          if(i%3===0)s.glow(x+3.7*d,y,z-3,5,0xffc789,q*.41)
        }
      }
      for(let i=0;i<3;i++)s.box(0,i*5,-9,1240,1.4,1.9,i===0?0xff9953:0x3e2647,i===0?LAMP:METAL)
      for(let i=-50;i<52;i++){
        s.rod([i*12,0,-9],[i*12+6,10,-9],.74,dark)
        s.rod([i*12+6,10,-9],[i*12+12,0,-9],.74,dark)
        if(!(i%2))s.glow(i*12,-1,-11,8,0xff9554,.34+.46*q)
      }
      for(let j=-2;j<=2;j++){
        const x=118+236*j
        s.cut(x,27,0,17,43,23,0x4f304b)
        for(let i=0;i<3;i++)s.cut(x,34+i*5,0,21+6*i,6,26+5*i,0x64364b,METAL)
        s.cut(x,9,0,26,6,38,steel,ALLOY)
        for(let d of [-1,1])s.rod([x,24,0],[x+d*18,8,0],2.18,frame,METAL)
        for(const d of [-1,1]){
          const z=13*d
          s.rod([x,10,z],[x,-87,z],5.43,frame,METAL,'bell')
          s.rod([x+3,5,z],[x+2,-85,z],.77,0xffb446,GOLD)
          s.cut(x,-86,z,8,5,8,gold,GOLD)
          s.cut(x,-81,z,11,3,11,steel,METAL)
          for(let j of [-63,-38,-13]){
            s.cut(x,j,z,12,3,12,frame,ALLOY)
            s.cut(x,j+1.21,z,12.6,.82,12.6,shade(gold,.52+.48*q),GOLD)
          }
          s.dot(x,-90,z,2.52,0xff5232,LAMP)
          s.glow(x,-90,z-3,15,0xff4624,.5+.33*cos(t*4))
        }
        for(const y of [-16,-42,-67]){
          s.box(x,y,0,6,4,27,frame)
          s.rod([x,y,-12],[x,y-17,12],1.5,frame,METAL)
        }
        if(j===2)continue
        const curve=Math.cosh(1.15)-1
        const at=(i,z=-13)=>[x+236*i/24,-9-77*(Math.cosh((i/12-1)*1.15)-1)/curve,z]
        for(let i=0;i<24;i++){
          const a=at(i)
          s.rod(a,at(i+1),1.31,frame,METAL)
          s.rod(at(i,13),at(i+1,13),.91,frame,METAL)
          s.rod([a[0],a[1],-13],[a[0],0,-13],.45,dark)
          s.rod(at(i,13),[a[0],0,13],.37,dark)
          if(i%3===0)s.box(a[0],a[1]+1,-13,2.8,3.1,3.6,steel,METAL)
          s.dot(a[0],a[1]-1,-15,1.1,cream,LAMP)
          if(i%3===1)s.glow(a[0],a[1],-17,8,0xffad41,.36+.45*q)
        }
      }
    },.92,0,-.083)
  }


  const {ALLOY,LACQUER,STREAM,SALOON}=MAT
  // One continuous outer skin for the nose, with a flush windshield
  // following the very same elliptical sections as the coachwork.
  const bullet=S.spline([[-127,0,14,11],[-125,-1,16.5,14],[-119,-1,18,16],[-100,-1,18,16],
    [48,-1,18,16],[64,-.8,17.8,16],[75,-.4,17.5,15.9],[83,.6,16.6,15.6],
    [99,3,14,14.9],[114,6.36,10.1,13.53],[125,8.21,7.2,10.4],[129,9.28,4.8,6.2],[131,10,.073,.042]],3,true)
  loft('carriage',bullet,20,.56)
  loft('dayCoach',[[-127,-1,14,12],[-124,-1,17,15],[-119,-1,18,16],[119,-1,18,16],[124,-1,17,15],[127,-1,14,12]],16,.56)
  const windshield=new S.Model('trainGlass')
  windshield.grid(18,6,(u,v)=>{
    const x=mix(70-6*v,108+4*v,u),a=3.27+.94*v+.13*u
    return [S.section(bullet,x,a,.56,.52)]
  })
  windshield.outline=[[70,-17,-6],[108,-8,-9],[112,1,-14],[64,-10,-15]]
  S.lathe('tread',[[-3,1],[-3,3],[-1,3.3],[-1,5.1],[-2,5.3],[-2,6.3],[-1.5,6.8],[1.8,6.8],
    [1.8,7.34],[2.5,7.34],[2.5,1]],20)
  S.relief('cabLight',[[-.5,-.5],[.29,-.44],[.5,.12],[.34,.48],[-.31,.43]],.13,.2)
  S.relief('driverWindow',[[-.5,-.26],[.31,-.49],[.5,-.22],[.5,.38],[-.39,.5],[-.5,.3]])
  function cab(s,w,size,front,light,trim){
    for(let d of [-1,1])s.put('trainGlass',0,0,0,1,1,d,0x163250,GLASS)
    const marker=front?light:0xff2636
    const a=S.section(bullet,72,4.18,.56,.72),b=S.section(bullet,65,4.234,.56,.72)
    s.rod([70,-17.2,-7],b,1.1,trim,ALLOY)
    s.line([a,S.section(bullet,89,4.22,.56,.81),S.section(bullet,107,4.29,.56,.73)],1.05,trim,GOLD)
    s.put('driverWindow',60,-3,-15,18,11,3,dark,ALLOY)
    s.put('driverWindow',60,-3,-16.6,15,8,2,0x1e6585,GLASS)
    s.cut(76,3.9,-15.4,11,2.7,1.5,trim,GOLD)
    s.cut(71,5.7,-15.8,15,1.17,1.5,trim,GOLD)
    s.put('cabLight',115,5,-12.71,19,6,4,dark,METAL,0,-.35,-.12)
    s.put('cabLight',115,5,-14.2,15,4,2,marker,LAMP,0,-.35,-.12)
    s.rod([64,14,-13],[111,13,-12],1.11,steel,ALLOY)
    s.cut(105,14.4,0,30,4.1,18,0x28253b,METAL)
    s.flare(118,5,-16,front?19:10,marker,front?.85:.59)
    if(front){
      if(size>.6)s.illuminate(117,7,-27,244,light,w.low?.61:1.12,.72)
      s.light(144,5,-13,52,3.5,light,.48)
    }
  }
  function bogie(s,x,angle,trim,near){
    s.cut(x,17,0,48,8,33,0x251e37,METAL)
    for(let offset of [-14,14]){
      const k=x+offset
      s.rod([k,19,-13],[k,19,13],2.9,steel,METAL)
      for(let d of [-1,1]){
        if(!near&&d>0)continue
        s.put('tread',k,19,d*14.8,1,1,-d,0x272735,ALLOY)
      }
      s.disc(k,19,-17.4,4.22,1.7,steel,METAL)
      s.cut(k,19,-18.3,7,1.2,.7,trim,METAL,angle)
      s.disc(k,19,-18.8,1.77,1.23,0xaf6a3e,ALLOY)
      if(near){
        s.cut(k,15,-18.2,8,2.1,.8,0x736678,METAL)
        s.rod([k-6,14,-17.9],[k-6,20,-17.9],1.64,0x6f695f,ALLOY)
        for(let j=0;j<3;j++)s.rod([k-6,15+j*2,-17.9],[k-6,16+j*2,-17.9],1.92,trim,METAL)
      }
    }
    s.cut(x,17,-19.1,21,4.52,1.7,0x736678,ALLOY)
    s.box(x,17,-20,15,.85,.9,dark)
  }
  function saloon(s,w,i,end,body,trim,light,size,facing){
    const shift=end?-25:0,span=end?195:244
    s.cut(shift,16.8,0,span,6,22,dark,GRATE)
    s.box(shift,9,-16.3,span,.91,1.4,cream,LAMP)
    s.box(shift,-11,-16.1,span,1.22,1,trim,GOLD)
    s.cut(shift,14.74,-13.8,span,2.31,3.71,dark,METAL)
    for(let j=-5;j<=(end?2:5);j++){
      const x=j*20,seed=i*71+j*7
      if(j===-4||j===2){
        s.cut(x,.6,-15.2,17.5,30,3.8,0x251832,METAL)
        for(let d of [-1,1]){
          s.cut(x+d*4,1,-16.9,7.41,27.9,1.4,body,LACQUER)
          s.cut(x+d*4,-3.5,-17.8,5.6,13.6,1,light,SALOON)
          s.box(x+d*4,8,-17.9,7.11,1.55,1,trim,GOLD)
          if(size>.6)s.rod([x+d*1.7,4,-18],[x+d*1.7,7,-18],.45,cream,METAL)
        }
        s.box(x,-13,-17.1,4,1.77,1,cream,LAMP)
        s.cut(x,14,-17.6,17,1.25,2,steel,ALLOY)
      }else{
        const warm=hash(seed)
        s.cut(x,-3,-16.21,18.5,14,2,dark,METAL)
        s.cut(x,-3,-17.47,16.4,11.32,1,shade(light,.74+warm*.34),SALOON,0,0,0,seed)
        s.box(x,-7,-18.08,16.4,.83,.64,cream,LAMP)
        if(hash(i*17+j)>.2){
          const p=x+warm*6-3.5,y=-2.7+hash(j+4)*1.72
          s.ball(p,y,-18.3,2.18,2.59,1.1,0x241931)
          s.ball(p+.38,1,-18.1,3.67,1.98,.74,0x291b38)
          if(size>.6){
            if(warm>.68)s.cut(p+.47,y-1.71,-18.5,6,1.35,1.32,dark)
            if(warm<.28)s.ball(p-1.5,y+.54,-18.7,1.9,2.92,.96,dark)
          }
        }
        if(size>.6)s.box(x,3,-18.6,17,1.68,.93,0x210e27)
      }
    }
    if(size>.6){
      s.group(-114,0,0,()=>{
        s.cut(0,-2,-15.64,11.86,12.38,1.78,0x191f44,METAL)
        s.text('RR',0,1,-16.9,6,trim,GOLD)
        s.text('0'+(i+1),0,-6,-16.4,4.3,cream,LAMP)
      },0,0,0,facing,1,1)
      s.cut(0,-14,-14,37,4.67,3.66,steel,GRATE)
      s.light(shift,-5,-24,94,15,light,.16)
    }
  }
  function pantograph(s){
    s.cut(0,-19,0,69,4,18,steel,GRATE)
    for(let i of [-1,1]){
      s.cut(i*25,-21.3,0,14,1.22,17,0x736678,ALLOY)
      s.rod([i*9,-20,0],[i*9,-23,0],1.46,0x513749,METAL)
    }
    s.rod([-11,-23,0],[10,-23,0],.94,gold,ALLOY)
    for(let x of [-9,1])s.disc(x,-23,0,1.47,8.67,steel,ALLOY)
    s.disc(15,-29,0,1.13,7.83,gold,ALLOY)
    for(let z of [-3,3]){
      s.line([[-9,-23,z],[15,-29,z],[1,-35,z]],1.06,dark,METAL)
      s.rod([1,-23,z],[15,-29,z],.67,0xaf6a3e,GOLD)
      s.dot(15,-29,z,1.44,gold,ALLOY)
    }
    s.box(0,-35.5,0,9,1.35,16,gold,GOLD)
  }
  function train(s,w,x,y,z,count=5,size=1,blue=false,dir=1){
    const body=blue?0x194ca7:0xc02422,trim=blue?0x80c9ff:0xfab131,light=blue?0x5aefff:0xffb854
    for(let i=0;i<count;i++){
      const u=x-dir*(i+.5)*260*size
      if(u< -398||u>1038)continue
      const end=i===0||i===count-1,facing=i===count-1?-dir:dir
      s.at(u,y,z,()=>s.group(0,0,0,()=>{
        // Wheel centres follow the rail. Only the suspended car body
        // moves relative to the bogies. The pickup shoe stays on the wire.
        const bounce=.37*sin(x*.091+i)
        s.group(0,bounce,0,()=>{
          s.put(end?'carriage':'dayCoach',0,0,0,1,1,1,body,STREAM,0,0,0,blue?-size:size)
          if(end)cab(s,w,size,i===0,light,trim)
          saloon(s,w,i,end,body,trim,light,size,facing)
        })
        for(let d of [-1,1]){
          bogie(s,d*(end&&d===1?65:79),x*facing/(size*6.8),trim,size>.6)
          if(!end||d===-1){
            s.cut(128*d,-.6,0,5,29,24,0x1e1729,GRATE)
            s.cut(127*d,14,0,11,4,8,0x312938,ALLOY)
            s.rod([d*127,-13,-12],[d*127,11,-12],1.12,steel,METAL)
          }
        }
        if(i%2===1)pantograph(s)
      },0,0,0,facing,1,1),size)
    }
  }
  S.train=train
  S.lathe('railSocket',[[-6,4.8],[-5,5.8],[-3,6.1],[-3,7.4],[0,7.4],[2,6.4],[3,6.3]],16)
  S.relief('signalCase',[[-.5,-.42],[-.29,-.5],[.28,-.5],[.5,-.42],[.5,.42],[.27,.5],[-.31,.5],[-.5,.4]])
  function signal(s,w,d,v){
    const red=smooth(.97,1.21,v)*smooth(11.21,10.97,v)
    s.rod([0,39,0],[0,-176,0],5.6,0x2f2840,METAL,'drum')
    s.rod([0,-128,0],[-d*34,-167,0],2.38,steel,METAL)
    s.cut(-21*d,-166,0,63,5,11,dark,METAL)
    s.cut(0,13,0,18,42,16,steel,ALLOY)
    s.cut(0,14,-8,12,30,2,0xf3a321,STRIPE)
    s.rod([0,-173,0],[0,-27,0],.93,gold,GOLD)
    for(let y of [-173,-114,-65,-12]){
      s.disc(0,y,0,7.1,4,0x994629,ALLOY,PI/2)
      s.disc(0,y-1.79,0,7.4,.91,gold,GOLD,PI/2)
    }
    s.rod([0,-127,0],[-d*15,-131,0],2.49,steel,ALLOY)
    s.rod([0,-114,0],[-d*15,-111,0],2.49,steel,ALLOY)
    s.group(-16*d,-121,0,()=>{
      s.put('signalCase',0,0,0,22,46,14,0x34243b,ALLOY)
      s.put('signalCase',0,0,-6.6,18.5,43,3,dark,METAL)
      for(let i=0;i<2;i++){
        const lit=i?red:1-red
        const c=i===0?0x34ff97:0xff292b,y=-10+20*i
        s.put('railSocket',0,y,-10,1,1,1,steel,ALLOY)
        s.disc(0,y,-14,6,2,0x161227,METAL)
        s.ball(0,y,-15.3,5.4,5.4,2.44,tint(0x12092c,c,lit),LAMP)
        s.ring(0,y,-15.9,5.73,.68,0x171221,METAL)
        s.rod([0,y-8,-10],[0,y-8.9,-19],2.6,steel,METAL,'bell')
        s.cut(0,y-8,-15,13,2,12,dark,ALLOY,-.04*d)
        if(lit)s.flare(0,y,-19,21,c,.69*lit)
      }
      for(let j of [-1,1])s.dot(8.6*j,0,-8.1,1.27,gold,GOLD)
    },0,.18*d)
    for(let y of [-162,-157]){
      s.rod([-d*42,y,0],[-d*25,y,0],1.72,cream,LAMP)
      for(let j of [42,25])s.disc(-d*j,y,0,2.4,3,steel,METAL,0,PI/2)
    }
    s.glow(-d*33,-157,-8,29,0xffad61,.29+.43*w.change)
  }
  function viaduct(s,w){
    const {t}=w
    const rail=223+.9*(19+6.8)
    s.at(320,rail,293,()=>{
      for(let d of [-1,1]){
        s.box(0,1,13.3*d,1380,2,2.97,0xba8b6e,METAL)
        s.box(0,2.6,13.3*d,1380,1.6,4,steel,METAL)
      }
      s.box(0,6,2,1420,5,33,dark,METAL)
      s.rod([-624,-55.8,0],[624,-55.8,0],.42,0x4f3d44,ALLOY)
      for(let d of [-1,1]){
        const x=318*d
        s.cut(x,3.5,18,17,6,22,steel,ALLOY)
        s.rod([x,5,8],[x,14,24],2.68,0x524867,METAL)
        s.rod([x,17,24],[x,-78,24],2.27,steel,ALLOY)
        s.rod([x,-64,24],[x,-64,-8],1.81,steel,METAL)
        s.rod([x,-76,24],[x,-64,-4],.88,steel,METAL)
        s.rod([x,-66,0],[x,-56,0],.97,steel,METAL)
        for(let j=0;j<3;j++)s.disc(x,-62+j*1.87,0,1.91,1.21,cream,ALLOY,PI/2)
      }
      s.box(0,13,-7,1380,2.1,3,0x241734,METAL)
      for(let i=-18;i<=18;i++){
        const x=i*28
        for(let j=0;j<2;j++){
          s.cut(x+j*14,4,0,6,2.9,36,0x513840,WOOD)
          s.dot(x+j*14,4,-18,1.1,0xa09278,ALLOY)
        }
        s.rod([x-14,6,-8],[x,13,-8],1.3,steel,METAL)
        s.rod([x+14,6,-8],[x,13,-8],1.3,steel,METAL)
        s.cut(x,4,-9,6,8,5,0x51404c,METAL)
        if(i%5===0){
          s.cut(x,28,1,14,31,15,dark)
          for(let d of [-1,1])s.rod([x,32,0],[x+24*d,12,0],2.44,steel,ALLOY)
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
      s.at(320+321*d,237,215,()=>signal(s,w,d,v))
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
        // Spread the shells through a volume. A trail samples the same
        // ballistic path a few frames earlier, including the falling tail.
        const n=ko?48:62,willow=i===2
        for(let j=0;j<n;j++){
          const v=2*(j+.5)/n-1,b=j*2.39996+i*.76
          const k=hash(i*311+j+15),r=willow?58+20*k:44+21*k
          const ring=i===1&&j%2===0
          const x=ring?cos(tau*j/n):Math.sqrt(1-v*v)*cos(b),z=ring?.56*sin(tau*j/n):Math.sqrt(1-v*v)*sin(b)
          const y=ring?.69*sin(tau*j/n)-.2*x:v
          const gravity=(willow?32:15)+6*k,speed=willow?2.71:4.02
          const d=r*(1-Math.exp(-a*speed)),xx=d*x,yy=d*y+a*a*gravity,zz=d*z
          const w=smooth(0,.102,a)*fade*(.71+.29*sin(j*31+14*t))
          const color=ko?tint(c,0xff9c34,k):k>.78?cream:c
          s.light(xx,yy,zz,1.24,1.24,cream,w*2.04)
          s.light(xx,yy,zz,6,6,color,w*.89)
          let prev=0,py=0
          for(let h=1;h<=(willow?5:3);h++){
            const u=max(0,a-h*(.052+.014*k))
            const d0=r*(1-Math.exp(-u*speed))
            const dx=x*d0-xx,dy=d0*y+u*u*gravity-yy
            s.light(xx+.5*(prev+dx),yy+.5*(py+dy),z*d0,1.8+.77*Math.hypot(dx-prev,dy-py),
              willow?1.19:.86,color,w*(1-h*.153),Math.atan2(dy-py,dx-prev))
            prev=dx;py=dy
          }
        }
      })
    }
    for(let i=0;i<4;i++){
      const elapsed=travel-i*1.22
      if(elapsed>=0)launch(i,mod(elapsed,4.88)-.6,false)
      if(afterKO<3.7)launch(i,afterKO-.43*i-.46,true)
    }
  }


  const ivory=0xffefc7,brass=0xda823a,navy=0x1c1c35
  const packet=S.spline([[-112,-15,.1,.1],[-108,-12,9,14],[-95,-9,13,19],
    [-66,-8,14,20],[66,-8,14,20],[90,-11,13,17],[105,-16,10,10],[116,-23,4,2],[119,-26,.09,.09]],3,true)
  loft('packet',packet,20,.54)
  S.lathe('packetStack',[[0,9],[4,9],[6,6.5],[33,6.5],[44,8.5],[47,8.5],[48,7.5],
    [48,6.55],[44,6.55],[26,4]],18)
  S.lathe('brassBell',[[0,.54],[.8,1],[2,.74],[8,.87],[13,1.26],[15,1.91],[17,3.56],
    [17.4,4.5],[18,4.51],[18,3.86],[17,3.1],[15,1.51],[12,.84]],18)
  S.sweep('cornetSlide',[[4,0,0,.61],[11,0,0,.63],[12,1.51,0,.71],[11,3,0,.71],
    [5,3,0,.66],[4,1.6,0,.64],[6,.12,0,.61]],7,2)
  S.sweep('wheelCover',Array.from({length:15},(_,i)=>{
    const a=PI*(i/14+.99)
    return [33*cos(a),33*sin(a),0,2.73]
  }),8,2)
  function wheel(s,t){
    const x=-80,y=-22
    s.group(x,y,-32,()=>{
      s.disc(0,0,9,30,2.2,navy,METAL)
      for(let j=0;j<14;j++){
        const a=t*2.39+j*tau/14,c=cos(a),d=sin(a)
        s.group(0,0,0,()=>{
          s.rod([3,0,-5],[28,0,-5],1.21,0xbb3d24,LACQUER)
          s.rod([20,0,-5],[26,10,-5],.78,brass,ALLOY)
          s.cut(27,0,0,7.87,2.35,16,0xd98446,WOOD)
          s.disc(24,0,-6.5,1.6,2.1,gold,GOLD)
        },0,0,a)
        // Each paddle sheds a fan of water just after leaving the lake.
        if(c<0&&d>.19&&d<.92){
          const a=(.92-d)/.73
          s.light(29*c-6*a,27*d+8*a*a,-11,2+a,4+a*7,0xe2f4ff,.74*sin(PI*a),-.72)
        }
      }
      for(let r of [10,22,29])s.ring(0,0,-7,r,r===22?1.2:1.62,r===22?verm:gold,r===22?LACQUER:GOLD)
      s.put('wheelCover',0,0,-1,1,1,3,verm,METAL)
      s.put('wheelCover',0,0,-8,1,1.01,.46,0xf48442,ALLOY)
      s.put('wheelCover',0,0,-9,1.04,1.04,.36,0xffdb98,LAMP)
      s.disc(0,0,-8,8,6,verm,LACQUER)
      s.ring(0,0,-12,6.5,.8,gold,GOLD)
      s.put('lozenge',0,0,-11,9,12,3,cream,LAMP,0,0,t*2.39)
      const pin=[6.5*cos(t*2.39),6.5*sin(t*2.39),-14]
      s.rod(pin,[40+pin[0],-2,-14],1.47,brass,ALLOY)
      s.disc(...pin,2.08,4,ivory,GOLD)
      s.cut(43,-2,-11,22,6,7,navy,METAL)
    })
  }
  function piano(s,t,keys){
    s.cut(0,-1,-8.62,23.5,6,8.4,navy,LACQUER)
    s.cut(0,-.41,-13,24,1,1.22,gold,GOLD)
    for(let j=-6;j<=6;j++){
      const x=1.57*j,k=keys.reduce((h,p)=>max(h,(1-smooth(.75,2.13,abs(p[0]-x)))*smooth(-7.36,-6.67,p[1])),0)
      s.cut(x,-4.3+.72*k,-10,1.52,1.27,6.7,ivory,METAL,-.04*k)
      if(j%3!==0)s.box(x-.69,-5+.32*k,-9,.74,.96,4,navy)
    }
    for(let d of [-1,1])s.cut(11*d,-3,-9,1.57,4,9,verm,LACQUER)
  }
  function topHat(s){
    s.disc(0,-6,0,6,1.3,navy,METAL,PI/2)
    s.disc(0,-8.5,0,4.24,5.3,navy,LEATHER,PI/2)
    s.disc(0,-7,0,4.47,1.11,verm,ALLOY,PI/2)
    s.ring(0,-11,0,4.21,.31,brass,ALLOY,PI/2)
  }
  function brassBand(s,t){
    // The little ensemble plays at 126 BPM. Derive contacts from the
    // beat before posing paws and the objects they are holding.
    const beat=t*126/60*PI
    s.cut(24,-26,-32,131,7,44,0x971c32,METAL)
    s.cut(24,-29,-32,134,3,46,0x8c5347,WOOD)
    s.cut(24,-26,-54,129,1.5,1.7,gold,GOLD)
    // Keep the velvet screen in front of the rail lights on the cabin.
    s.cut(24,-50,-24,119,44,6,0x26132b,LEATHER)
    for(let d of [-1,1]){
      for(let j=0;j<4;j++)s.put('pod',24+d*(57-4*j),-50,-27,4,22,3,
        j%2?0x961739:0xd9224a,LEATHER,0,0,-d*.042*j)
      s.line([[24+d*40,-69,-29],[24+d*44,-62,-30],[24+d*52,-59,-31],
        [24+d*59,-60,-29]],.67,gold,GOLD)
      s.rod([24+d*52,-59,-31],[24+d*52,-55,-31],1.44,gold,GOLD,'tip')
      s.rod([24+d*62,-23,-36],[24+d*62,-76,-36],1.66,gold,GOLD)
      s.dot(24+d*62,-76,-36,2.74,cream,LAMP)
    }
    s.cut(24,-65,-28,51,15,7.38,navy,LACQUER)
    s.text('JAZZ',24,-63.3,-32,11,0xffcd58,LAMP)
    for(let i=0;i<23;i++){
      const y=-75+4*sin(i*PI/22),x=i*5.63-38,k=.54+.4*sin(t*5-i*.78)
      s.dot(x,y,-36,1.58,i%2?cream:0xff5297,LAMP)
      s.glow(x,y,-39,6.3,i%2?gold:0xff335b,k*.6)
      if(i<22)s.rod([x,y,-36],[x+5.63,-75+4*sin((i+1)*PI/22),-36],.47,brass,ALLOY)
    }
    s.illuminate(32,-57,-72,137,0xffae5c,1.41,.22)
    for(let i=0;i<3;i++){
      const b=beat+i*2.1
      s.group(-7+i*29,-33,-38,()=>{
        const pose={suit:[0x235098,0xb62432,0x633388][i],turn:i===2?-.72:.13*sin(b)}
        if(i===0){
          pose.hands=[-1,1].map(d=>[5.71*d+2*sin(b+d),-7.68+1.02*cos(b*2+d*1.4),-10.56])
          piano(s,t,pose.hands)
        }else if(i===2){
          const tilt=.22*sin(b)-.21
          const mouth=S.catMouth(t+i,pose.turn)
          const instrument=S.transform([],0,S.origin,...mouth,1,1,1,0,.21,tilt)
          s.group(...mouth,()=>{
            s.put('brassBell',0,0,0,1,1,1,0xffaa23,GOLD,0,PI/2)
            s.put('cornetSlide',0,0,-.56,1,1,1,gold,GOLD)
            for(let j=0;j<3;j++){
              const x=7+j*1.63,y=-1.95+.43*sin(t*16+j)
              s.rod([x,2.4,0],[x,y,0],.48,cream,ALLOY)
              s.disc(x,y,0,.73,.36,ivory,METAL,PI/2)
            }
            s.disc(15.91,0,0,1.68,.41,0x643024,METAL,0,PI/2)
            s.ring(17.98,0,0,4.2,.58,gold,GOLD,0,PI/2)
          },0,.21,tilt)
          pose.hands=[S.point(instrument,4.63,2.61,.72),S.point(instrument,9.65,.36,-1.61)]
        }else{
          pose.hat=topHat
          const p=[9,-6.1+4.74*Math.sin(b),-6.41]
          s.rod(p,[12+2*cos(b),p[1]-13,-7.8],.68,cream,LAMP)
          pose.hands=[[-8,-6-3.9*sin(b),-4],p]
        }
        S.cat(s,t+i,[0xff9f26,0xffce9d,0xe87226][i],i!==1,pose)
        for(let d of [-1,1])s.ball(3*d,1.29,-1,2.76,1.34,2.31,ivory)
      },0,0,.071*sin(b),1.12)
    }
  }

  function cabins(s,steamer){
    for(let i=0;i<(steamer?3:2);i++){
      const x=steamer?-i*13:-i*24,y=-35-i*24,r=87-i*18
      s.cut(x,y,0,r*2,21,31,steamer?0xd45536:0xbed0e4,LACQUER)
      s.cut(x,y,0,r*2-5,15,33,dark,CABIN)
      s.cut(x,y-11,0,r*2+13,4,46,steamer?verm:0x376da0,METAL)
      s.box(x,y-11,-23,r*2+10,1.46,1,cream,LAMP)
      for(let j=-r+3;j<=r;j+=11){
        s.box(x+j,y,-20,1.57,22,2.34,cream,GOLD)
        s.dot(x+j,y-8,-24,1.44,cream,LAMP)
        s.cut(x+j,y-7.43,-20,4,3.42,3.75,brass,GOLD)
      }
      for(let h of [4,7])s.rod([x-r,y+h,-21],[x+r,y+h,-21],.69,0xfac780,GOLD)
      if(!steamer||i===2){
        for(let j=-r+5;j<r;j+=22)s.rod([x+j,y-11,-19],[x+j,y-18,-19],.59,cream,METAL)
        s.rod([x-r,y-18,-19],[x+r,y-18,-19],.63,cream,METAL)
      }
    }
  }
  function boat(s,t,steamer){
    s.put('packet',0,0,0,1,1,1,steamer?0x622037:0x214c85,MAT.HULL,0,0,0,21)
    s.cut(-2,-21,0,212,4,41,steamer?0xc75832:ivory,LACQUER)
    s.box(0,-22,-20,207,1.26,2,gold,GOLD)
    s.line([[-106,-18,-14],[-97,-18,-18],[-82,-18,-20],[71,-18,-20],[94,-18,-17],[119,-25,0]],1.33,cream,GOLD)
    for(let i=-8;i<=8;i++){
      const x=i*11
      s.disc(x,-10,-19,2.9,2.7,brass,GOLD)
      s.disc(x,-10,-20.64,1.86,1.3,i%3?cream:aqua,LAMP)
    }
    cabins(s,steamer)
    if(!steamer){
      s.put('packetStack',-48,-70,0,1,1,.53,verm,LACQUER,PI/2)
      s.disc(-48,-91,0,9.1,4.72,navy,METAL,PI/2)
      s.cut(9,-78,0,47,16,26,ivory,LACQUER)
      s.cut(10,-79,0,46,9,28,0x194160,GLASS)
      for(let i=-1;i<=1;i++)s.box(10+i*12,-79,-14,1.65,11,2,cream,GOLD)
      s.cut(10,-87,0,56,3.71,31,verm,LACQUER)
      s.ring(61,-31,-21,6,2.31,0xef4428,METAL)
      S.smoke(s,t,-48,-94,0,.57,0xffbc95)
      S.flag(s,t,4,-88,0,0xe52825)
    }else{
      for(let j=0;j<2;j++){
        const x=-61+j*30
        s.put('packetStack',x,-95,0,1,1,1.088,0x302036,ALLOY,PI/2)
        for(let y of [-103,-119,-131,-139,-145])s.disc(x,y,0,y>-135?7.2:8.95,2,gold,GOLD,PI/2)
        S.smoke(s,t,x,-146,0,.81,0xaba1d1,.89,j)
      }
      S.flag(s,t,12,-94,0,verm,1.6)
      S.flag(s,t+1,100,-22,0,0xf1702a,1.16)
      wheel(s,t)
      brassBand(s,t)
    }
    for(let i=0;i<25;i++){
      const a=mod(hash(i)+t*.99,1)
      s.light(103-213*hash(i+85)-40*a,-6*a*(1-a)*hash(i+6)-6,-41,2+7*a,.9,0xbde8ff,.52*sin(a*PI))
    }
    S.foam(s,t,-95,-3,-41,.36)
    S.foam(s,t,99,-3,-24,.29)
  }

  S.form('skyCab',[[-23,-3,.1,.1],[-18,-1,4.6,4.7],[-11,0,7.3,7.2],[12,0,7.3,7],
    [19,-1,6,5],[22,-3,.2,.2]],13,.68,2)
  S.relief('marquee',[[-.5,-.28],[-.43,-.5],[.43,-.5],[.5,-.28],[.5,.28],[.43,.5],[-.43,.5],[-.5,.28]],.09)
  function airship(s,t,hero,score){
    const red=hero?0xcd2f4b:0x6a3674
    S.airbag(s,t,red,hero?0xf4772f:0xedab67,30,true)
    for(let d of [-1,1]){
      s.rod([1+d*15,33,-4],[d*26,18,-12],1.13,brass,ALLOY)
      s.rod([9*d,35,5],[28*d,18,8],.91,navy,METAL)
      s.rod([d*34,9,-23],[d*34,9,-33],1.54,steel,METAL)
      s.rod([d*34,-9,-23],[d*34,-9,-33],1.54,steel,METAL)
    }
    s.put('skyCab',1,35,0,1,1,1,red,LACQUER)
    s.cut(1,30,0,42,2.4,16,gold,GOLD)
    for(let i=-2;i<=2;i++){
      s.cut(1+i*6,34,-6.71,4.37,6.9,1.1,navy,METAL)
      s.cut(1+i*6,34,-7.4,3.29,5,1,i%2?aqua:cream,SALOON)
    }
    s.cut(1,41,0,30,2.52,12,brass,GOLD)
    s.cut(1,43,0,16,2.4,5,steel,GRATE)
    s.put('marquee',3,0,-30,96,39,6,brass,ALLOY)
    s.put('marquee',3,0,-33,91,35,4,0x11192e,GLASS)
    const label=hero?score+' HITS':'RIOT'
    s.text(label,3,0,-36,min(14,92/label.length),cream,LAMP)
    for(let d of [-1,1]){
      for(let i=-4;i<=4;i++){
        s.dot(3+9*i,d*14,-35.8,1.22,i%2?gold:aqua,LAMP)
        const flash=Math.max(0,cos(i*.79-t*4*d))**6
        if(flash>.24)s.glow(3+9*i,d*14,-37,4.6,cream,.76*flash)
      }
      s.put('lozenge',3+d*41,0,-35.7,4,7,2,0xff7738,LAMP)
    }
    s.disc(-64,0,0,5,11,red,LACQUER,0,PI/2)
    s.disc(-71,0,0,2.52,8,steel,ALLOY,0,PI/2)
    S.fan(s,t*14,-75,0,0,15,gold,4,0,1.48)
    s.dot(68,0,0,3.14,cream,LAMP)
    if(hero){
      const wave=.06*sin(t*2.9)
      s.group(-34,-25,-8,()=>{
        s.put('pod',0,1,1,14,5,11,red,LACQUER)
        s.group(0,0,-1,()=>S.cat(s,t),0,0,wave,1.7)
        s.disc(0,0,0,13,6,brass,ALLOY,PI/2)
        s.ring(0,-3,0,12.7,1.17,gold,GOLD,PI/2)
        s.put('lozenge',0,-.6,-13,6,7,2,cream,LAMP)
      })
      s.illuminate(-36,-36,-58,126,0xffb061,1.07,.23)
    }
    s.flare(65,0,-11,16,cream,.66)
  }
  // A civilian racing monoplane, with a banked tail, engine cooling
  // slots, a coaming and polished metal fairings at the wing roots.
  S.form('comet',[[-42,-1,.1,.1],[-36,-1,2.08,2.2],[-16,-.74,4.22,4.5],
    [9,0,6.61,6.41],[25,.21,6.69,6.54],[32,0,5.76,5.79],[34,0,.1,.1]],15,1,2)
  S.foil('cometWing',[[0,1,10,1.27],[31,-4.1,7,1.17,-2.1],[39,-6,5.23,.9,-2.8],[43,-6.5,2.1,.59,-3.25],[44,-6.8,.02,.02,-3.37]],false,10,2)
  function plane(s,w){
    s.put('comet',0,0,0,1,1,1,ivory,LACQUER)
    s.put('comet',0,0,0,.94,.37,1.044,verm,LACQUER)
    s.put('stabilizer',-31,-1,0,.51,-.59,.41,verm,MAT.WING)
    s.ball(7,-5,0,12,6.37,5.13,0x183050,GLASS)
    s.ring(7,-5,0,6,.72,brass,GOLD,0,PI/2)
    for(let d of [-1,1]){
      s.put('cometWing',11,1,d*2,1,1,d,verm,MAT.WING)
      s.put('cometWing',-34,-1,d,.51,.37,d*.31,ivory,MAT.WING)
      s.dot(4,-2.4,45*d,1.41,d<0?0xff343e:0x28f4c2,LAMP)
      s.glow(4,-2.4,45*d,5,d<0?0xff343e:0x28f4c2,.83)
    }
    for(let j=0;j<4;j++)s.cut(20+j*2,-1,-6.2,1.2,3.6,1,dark,GRATE,.29)
    s.disc(32,0,0,6.5,7,verm,LACQUER,0,PI/2)
    s.disc(35.5,0,0,6.72,2,brass,GOLD,0,PI/2)
    S.fan(s,w.t*23,38,0,0,14,steel,3,0,-1.57)
    s.light(-99,0,0,68,1.8,0xffedba,.29)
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
      s.at(x,y,1044,()=>S.gull(s,t,i),.76,.36*sin(i*4+t),.72*cos(i*2+t*.64),.18*cos(i+t))
    }
    s.at(mod(262+t*44,918)-113,202+1.16*sin(t*3),839,()=>boat(s,t,false),.43,0,.063,.017*sin(t*3))
    if(b>0)s.at(-218+mod(e,24)*71,203+sin(t*2)*1.4,661,()=>boat(s,t,true),.96,0,.015,.012*sin(t*2))
    // The bonus blimp has its own flight path, leaving regular traffic
    // untouched when six hits land during the sunset.
    const regular=mod(w.travel*32,1114)-162,guest=-181+egg*94
    // Leave room for the captain when a bonus flight catches up with
    // the scheduled one. Ease both paths back before either clock wraps.
    const apart=smooth(.2,2.6,egg)*smooth(11.7,9.1,egg)*smooth(213,103,abs(regular-guest+36))
      *smooth(-3,2,w.travel)
    if(w.travel>=0){
      s.at(regular,56+8*sin(t*1.7)-25*apart,1003,()=>airship(s,t,false,0),.65,.06*sin(t),.21*cos(t*.63),.046*sin(t*1.24))
    }
    if(egg>=0&&egg<11.7)s.at(guest,112+8*sin(t*1.7)+21*apart,382,
      ()=>airship(s,t,true,w.scene.best),1.08,.06*sin(t),.21*cos(t*.63),.046*sin(t*1.24))
    viaduct(s,w)
  }
})(globalThis.Riot.Sets)
