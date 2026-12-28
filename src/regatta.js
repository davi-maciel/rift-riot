// Midnight Masque • the public regatta and its floating marble ballroom.
// Positive Y points down. Every boat is seated on the same projected water
// line, including when the camera pulls back to follow a super jump.
'use strict'
;((S)=>{
  const {MAT,hash,Model,mod,mix,smooth,glide,tint,shade,tau,form,lathe,sweep,relief}=S
  const {PI,sin,cos,sqrt,abs,min,max,floor}=Math
  const {MARBLE,GILT,MURANO,GEM,LAMP,GOLD,METAL,WOOD,ROOF,BRICK,LACQUER,PRISM,GLASS,VELVET}=MAT
  const ink=0x100f29,indigo=0x34214f,navy=0x181e5b,ruby=0xad1747,carmine=0x5a143c
  const mint=0x53ffe0,sea=0x08777e,gold=0xe9a746,light=0xffde8e,bronze=0x94532a,ivory=0xf9dbc2
  const colors={ink,indigo,navy,ruby,carmine,mint,sea,gold,light,bronze,ivory}
  S.skies[6]=`
    vec3 sky6(vec2 p){
      vec2 uv=p+vec2(cam.x*.061,-cam.y*.086);
      vec3 c=palette(sat(p.y/232.),rgb(0x130839),rgb(0x384fba),rgb(0xf08598));
      vec2 a=uv*vec2(.006,.021)+vec2(.036*time,0.);
      float mist=fbm(a+.41*noise2(a*.81)-.52);
      float dust=fbm(a*1.38-vec2(.002*time,.2)+mist);
      c+=vec3(.13,.054,.16)*dust;
      c=mix(c,vec3(.17,.079,.42),smoothstep(.51,.79,mist)*.72);
      c+=vec3(.64,.19,.31)*bell((mist-.54)*39.)*smoothstep(51.,200.,p.y)*.45;
      c+=milky(uv)*1.5*(1.-smoothstep(.28,.77,mist));
      vec2 d=p-source.xy;
      float r=length(d);
      c+=vec3(.097,.41,.59)*bell(r*.018);
      c+=vec3(.29,.69,1.)*(.31*bell((r-39.)*3.)+.12*bell((r-51.)*5.));
      c=moon(p,source.xy,34.,vec3(.89,.94,1.07),c);
      c+=vec3(.12,.18,.22)*(1.-smoothstep(32.,34.,r));
      c+=vec3(.24,.57,.74)*bell(d.y*.74)*bell(r*.018);
      // Luminous silk ribbons crossing the night sky. The tiny distant
      // roofline drifts more slowly than even the far campanile.
      float ribbon=p.y-44.-.08*uv.x+21.*sin(.009*uv.x+.39*time)-11.*dust;
      c+=vec3(.11,.29,.49)*bell(ribbon*.063)*(.37+.6*dust);
      float x=uv.x+time*3.51;
      float block=floor(x*.038);
      float roof=188.+11.*sin(block*17.)+8.*sin(block*7.)+abs(fract(x*.038)-.5)*12.;
      float behind=smoothstep(-.6,.1,p.y-roof);
      vec3 town=vec3(.108,.082,.274)+.13*mist;
      vec2 pane=vec2(x/7.,p.y/9.);
      town+=vec3(.74,.32,.13)*step(.5,n2(floor(pane)+.5))*(1.-step(.20,length(fract(pane)-.5)));
      return mix(c,town,behind*.71);
    }
  `
  // A pointed Venetian opening, made from a nested rim and a glazed panel.
  // Tessellating the reveal separately keeps its surrounding stone intact.
  function arched(name,spring,tip){
    const m=new Model(name),upper=[]
    m.grid(16,1,(u,v)=>{
      const x=u*2-1,h=-spring-sqrt(max(0,1-x*x))*(1-spring-tip*abs(x))
      if(!v)upper.push([x,h])
      return [[x,h*(1-v),0],[0,0,-1],u,v]
    },true)
    m.outline=upper.concat([[1,0],[-1,0]])
    // Extrude each opening into the wall. The face keeps its separate
    // glazing coordinates, so light cannot leak around the arch.
    for(let j=0;j<m.outline.length;j++){
      const p=m.outline[j],q=m.outline[(j+1)%m.outline.length]
      m.face([[...p,0],[...q,0],[...q,1],[...p,1]])
    }
  }
  arched('ogeeLight',.61,.29)
  arched('operaLight',.44,.01)
  lathe('bellTower',[[-2,15],[2,15],[4,16],[6,16],[9,12],[50,1.26],[53,.46]],12)
  lathe('lagoonDome',[[0,42],[2,42],[5,41],[10,41],[19,38],[27,32],[34,22],[39,13],[42,7],[47,5]],32)
  lathe('galaColumn',[[0,7],[3,7],[4.5,6],[6,5.6],[9,4.3],[12,4.2],[63,3.6],[68,3.6],[69,4.6],
    [71,4.8],[73,6],[75,7],[78,7]],12)
  lathe('galaLamp',[[-12,.4],[-9,4],[-7,6],[-4,7],[2,7],[5,6],[9,3],[11,1]],8)
  lathe('flutedVase',[[0,5],[2,5],[3,3],[6,3],[8,6.5],[11,7.5],[16,5.4],[19,4],[21,5]],12)
  relief('marbleLeaf',[[0,-1],[.52,-.43],[.56,-.06],[.38,.33],[0,.58],[-.38,.33],[-.56,-.06],[-.52,-.43]],.19,.18)
  relief('galaTile',[[-1,-.71],[-.71,-1],[.71,-1],[1,-.71],[1,.71],[.71,1],[-.71,1],[-1,.71]],.019,.2)
  const hull=[
    [-93,-21,.31,.4],[-85,-13,2.4,2],[-74,-7,4.7,6.1],[-45,-3,7.4,12.2],[-17,-2.7,8,14.1],
    [17,-2.5,7.6,14.6],[53,-4,6.4,11.9],[77,-9,4.1,6],[91,-18,2.6,2],[96,-27,.5,.48]
  ]
  form('gondola',hull,16,.79,3)
  sweep('gondolaLip',hull.map(([x,y,r,w])=>[x,y-.48*r,-w*.92,.85]),7,3)
  sweep('ferro',[[76,-8,-3,1.5],[88,-12,-2,2.28],[95,-19,0,1.7],[97,-32,0,2.8],[102,-37,0,1.4],[107,-37,0,.22]],9,3)
  form('oarBlade',[[-19,0,.35,.42],[-11,0,2,3],[10,0,1.91,3.2],[20,0,1,1.1]],10,.7,2)
  sweep('featherStem',[[0,0,0,.7],[-3,-9,0,.59],[-10,-17,-1,.51],[-22,-20,-4,.3]],7,3)
  form('harlequinPlume',[[-24,-19,.16,.1],[-17,-19,3.9,1],[-9,-16,3.1,1.3],[-5,-13,.3,.2]],10,1,3)
  relief('maskWing',[[0,4],[1,-1],[4,-3],[11,-5],[9,1],[4,4]],.16,.17)
  relief('churchGable',[[-1,0],[-1,-.07],[0,-1],[1,-.07],[1,0]],.025,.18)
  relief('regattaStar',Array.from({length:16},(_,i)=>{
    const a=i*PI/8,r=i%2?.43:i%4===0?1:.72
    return [r*sin(a),-r*cos(a)]
  }),.08,.21,1,true)
  relief('festaFlag',[[-1,-1],[1,-1],[.82,.71],[.53,.56],[0,1],[-.53,.56],[-.82,.71]],.13,.07,1,true)
  const cord=new Model('festaLine')
  const sag=u=>4*u*(1-u)*90
  cord.grid(64,1,(u,v)=>[[396*u,sag(u)+1.06*v,0]],true)
  cord.outline=Array.from({length:65},(_,i)=>[396*i/64,sag(i/64),0])
  cord.outline.push(...cord.outline.slice().reverse().map(([x,y,z])=>[x,y+1.06,z]))
  function lamp(s,x,y,z,k=1,accent=light,t=0){
    s.group(x,y,z,()=>{
      s.put('galaLamp',0,0,0,1,1,1,accent,LAMP,PI/2,0,0,1+.17*sin(3*t+x))
      for(const d of [-1,1]){
        s.disc(0,d*8,0,4.8,2,gold,GILT,PI/2)
        s.rod([4*d,-8,-2],[6*d,0,-4],.42,bronze,GOLD)
        s.rod([6*d,0,-4],[4*d,8,-2],.42,bronze,GOLD)
      }
      s.dot(0,11,0,1.96,gold,GILT)
      s.glow(0,0,-8,29,accent,.47+.068*sin(3*t+x))
      s.flare(0,0,-7,10,ivory,.73)
    },0,0,0,k)
  }
  function glass(s,x,y,z,w,h,pigment,id=0,arch='ogeeLight',frame=bronze){
    s.put(arch,x,y,z,w+1.9,h+2.4,1.35,frame,GILT)
    s.put(arch,x,y,z-.57,w,h,.69,pigment,pigment===ink?WOOD:MURANO,0,0,0,id+18)
  }
  function cap(s,x,y,z,k=1,c=sea){
    s.group(x,y,z,()=>{
      s.disc(0,0,0,37,21,ivory,MARBLE,PI/2)
      s.disc(0,13,0,39,8,indigo,MARBLE,PI/2)
      for(let i=0;i<9;i++){
        const a=(i-4)*.35
        s.box(36*sin(a),-.9,-37*cos(a),6,12,1,light,LAMP,0,-a)
      }
      s.put('lagoonDome',0,-9,0,1,1,1,c,ROOF,PI/2)
      for(let i=-3;i<=3;i++){
        const a=i*.44
        s.line([[41,-17],[38,-28],[32,-36],[22,-43],[13,-48],[6,-52]].map(([r,Y])=>[r*sin(a),Y,-r*cos(a)]),.91,gold,GILT)
      }
      s.disc(0,-10,0,43,2.3,gold,GILT,PI/2)
      s.put('bellTower',0,-55,0,.44,.44,.38,indigo,METAL,PI/2)
      s.dot(0,-75,0,3,gold,GILT)
    },0,0,0,k)
  }
  // The top floors use grouped lancets. Alternate palazzi have a copper
  // cupola, a clock tower or a canal gate with a stepped stone balcony.
  function palace(s,w,number,detail){
    const id=mod(number,6),col=[0x916386,0x985659,0x6b5a89,0xaf6d76,0x785888,0xa56a63][id]
    const h=[89,119,76,131,94,110][id],trim=detail?0xffc88d:0x947aac
    const sanctuary=detail&&id%3===2
    const count=detail?id%2===0?7:5:6
    s.box(0,-h/2+4,31,141,h+12,62,col,BRICK)
    s.cut(0,-h-1,21,147,6,61,trim,MARBLE)
    s.cut(0,-h-7,26,143,10,61,id%2?indigo:carmine,ROOF)
    for(const y of [-6,-h*.393,-h*.854]){
      s.cut(0,y,-3,145,3,9,trim,MARBLE)
      if(detail)s.box(0,y+2,-5,143,1.2,5,gold,GILT)
    }
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*(detail?count===7?19:25:22)
      for(let k=0;k<2;k++){
        if(k&&sanctuary&&abs(x)<31)continue
        const n=j+19*number+k*55
        const lit=hash(n)>.24,color=hash(n+77)>.88?0xfe759a:hash(n+51)>.34?0xf7a363:0xffce86
        const y=k?-h*.423:-7,r=k?h*.355:h*.285
        glass(s,x,y,-1,detail?count===7?5.86:8.57:7.53,r,lit?color:ink,n,detail&&id!==4?'ogeeLight':'operaLight',trim)
        if(detail&&k&&lit)s.glow(x,y-r*.5,-8,20,0xff7a4c,.28)
      }
      if(detail){
        s.put('galaColumn',x-(count===7?9.5:12.5),-6,-5,.4,.4,(h*.393-6)/78,trim,MARBLE,PI/2)
        s.put('lozenge',x,-h*.917,-1.23,5,7,2,trim,GILT)
      }
    }
    if(detail){
      // Layered terracotta roof and deep eaves. Each family of palazzi
      // carries a different parapet, balcony and pattern of lights.
      s.cut(0,-h-10,1,146,21,5,id%3===0?0x412863:0x792e4c,ROOF,0,0,-.98)
      s.cut(0,-h-13,9,149,2,3,trim,MARBLE)
      for(const d of [-1,1]){
        s.put('galaColumn',d*65,-7,-2,.84,.84,(h-8)/78,trim,MARBLE,PI/2)
        s.cut(d*65,-h-6,-3,12,16,14,trim,MARBLE)
        s.ball(d*65,-h-16,-3,4,5,4,bronze,GILT)
      }
      if(sanctuary){
        s.put('churchGable',0,-h*.79,-10,48,54,10,ivory,MARBLE)
        s.put('churchGable',0,-h*.79-2,-16,40,44,2,carmine,LACQUER)
        s.cut(0,-h*.608,-7,61,h*.464,12,0x95627b,BRICK)
        const y=-h*.641-9
        s.disc(0,y,-18,21,4,indigo,WOOD)
        for(const r of [20.7,17.8,7])s.ring(0,y,-21,r,1,gold,GILT)
        for(let j=0;j<12;j++){
          const a=j*tau/12
          s.put('marbleLeaf',12*sin(a),y-12*cos(a),-21,4.3,6.94,2,j%2?0xff6287:0xffc578,LAMP,0,0,a)
        }
        s.put('regattaStar',0,y,-21,6.83,6.83,1,mint,LAMP)
        s.glow(0,y,-23,39,0xff8076,.36)
        s.rod([0,-h*.79-71,-10],[0,-h*.79-48,-10],1.18,gold,GILT)
        s.put('regattaStar',0,-h*.79-65,-10,8,12,3,gold,GILT)
        s.flare(0,-h*.79-65,-14,12,gold,.77)
      }
    }
    if(id===1||id===4)cap(s,id===1?4:-22,-h-22,23,id===1?.88:.74,id===1?sea:0x384789)
    else if(id===0||id===3){
      const k=number%2?1:-1
      s.group(k*30,-h,22,()=>{
        s.cut(0,-38,0,29,89,33,col,BRICK)
        s.cut(0,-66,0,33,22,36,ivory,MARBLE)
        for(const i of [-1,0,1])glass(s,i*9,-59,-19,2.7,15,0xffac5b,i,'operaLight')
        s.cut(0,-79,0,36,4,39,trim,MARBLE)
        s.put('bellTower',0,-81,0,1.27,1.27,.87,sea,ROOF,PI/2)
        s.dot(0,-126,0,1.93,light,LAMP)
        s.flare(0,-126,-1,17,gold,.97)
      },0,.14,0,.84)
    }else{
      for(let j=-1;j<=1;j++){
        s.cut(j*36,-h-14,14,8,13,9,indigo,BRICK)
        s.cut(j*36,-h-21,14,10,2,11,trim,MARBLE)
      }
    }
    if(detail){
      const y=-h*.39
      for(const j of [-1,1]){
        s.cut(36*j,y,-9,45,3,19,trim,MARBLE)
        s.box(36*j,y-9,-17,45,1.9,3,indigo,WOOD)
        for(let k=-3;k<=3;k++)s.put('bar',36*j+6*k,y-5,-17,1,1,8,trim,GILT,PI/2)
        s.put('festaFlag',57*j,-h*.624,-10,7.7,h*.245,1.3,id%2?ruby:navy,VELVET)
        s.put('regattaStar',57*j,-h*.56,-11,6.1,9,1.3,light,GILT)
        s.cut(57*j,-h*.873,-10,19,1.92,2.7,gold,GILT)
      }
    }
  }
  function ferryman(s,t,hero){
    const cycle=mod(t*.54,1),push=glide(0,.49,cycle,.21),back=glide(.55,1,cycle,.27)
    const row=push-back,lean=.14-.31*row
    const coat=hero?ruby:0x362653
    for(let j of [-1,1]){
      s.rod([j*5,0,0],[j*2,-19,0],2.32,ink,WOOD)
      s.cut(j*6,-1,0,8,3.2,6,ink,LACQUER)
    }
    s.group(0,-18,0,()=>{
      s.ball(0,-9,0,6.1,14,6.2,coat,WOOD)
      s.ball(0,-6,-1,6,3,6,bronze,GILT)
      s.group(1,-24,0,()=>{
        s.ball(0,0,0,5.9,7,5.1,ink,LACQUER)
        s.put('oval',1,.33,-2,5.3,6,4.44,ivory,MARBLE)
        for(const d of [-1,1]){
          s.put('maskWing',1,.1,-6.4,.71*d,.71,1.3,gold,GILT)
          s.ball(1+2.2*d,.46,-7.2,1.75,.8,.54,ink,LACQUER,-d*.27)
        }
        s.put('lozenge',1,-.2,-7.7,2.2,4.1,1.1,mint,GEM)
        s.disc(0,-5,0,9,1.6,hero?ink:bronze,WOOD,PI/2)
        s.disc(0,-8,0,5.4,6,hero?navy:gold,LACQUER,PI/2)
        s.disc(0,-6,0,5.58,1.7,ruby,LACQUER,PI/2)
        if(hero)s.group(1,-7,-3,()=>{
          s.put('featherStem',0,0,0,1,1,1,gold,GILT)
          s.put('harlequinPlume',0,0,-2,1,1,1,mint,GEM)
        },0,0,.09*sin(t*3.6))
      },0,-.22,-lean*.8)
    },0,0,lean)
    // Both wrists follow the oar, including the return stroke. Dip the
    // blade on the pull and feather it above the wake on recovery.
    const a=.38+.91*(1-row),h=6.5*smooth(.48,.62,cycle)*smooth(1,.86,cycle)
    const pivot=[9,-21-h,-10],shaft=d=>[pivot[0]-sin(a)*d,pivot[1]+cos(a)*d,pivot[2]-.25*d]
    for(const j of [-1,1]){
      const hand=shaft(j*7),elbow=[j*5+6*lean,-24+j*3,-6]
      s.line([[4*lean,-32,0],elbow,hand],2.2,coat)
      s.ball(...hand,2.1,2.1,2.1,ivory)
    }
    s.rod(shaft(-14),shaft(40),1.12,bronze,GILT)
    s.put('oarBlade',...shaft(38),.39,.62,.78,hero?gold:ivory,WOOD,.11,.2,a+PI/2)
  }
  function prow(s,t,hero=false){
    s.put('gondola',0,0,0,1,1,1,hero?navy:ink,LACQUER)
    for(const d of [-1,1]){
      s.put('gondolaLip',0,0,0,1,1,d,gold,GILT)
      s.put('gondolaLip',0,5.2,0,.913,.68,.981*d,hero?mint:ruby,hero?LAMP:LACQUER)
    }
    s.put('ferro',0,0,0,1,1,1,gold,GILT)
    for(let i=0;i<5;i++)s.cut(98-i*.64,-31+2.45*i,-1,8,1,1.3,light,GILT,-.11)
    s.cut(15,-9,1,38,9,15,hero?ruby:carmine,WOOD)
    s.cut(1,-16,2,7,18,15,bronze,GOLD,-.26)
    for(const d of [-1,1]){
      s.put('lozenge',36+d*8,-6,-13,6,7,1.6,light,GILT)
      s.put('bar',56*d,-17,0,.91,.91,25,gold,GOLD,PI/2)
      lamp(s,56*d,-29,0,.55,d>0?light:hero?mint:0xff7062,t)
    }
    s.group(-38,-9,0,()=>ferryman(s,t,hero))
    if(hero){
      for(const d of [-1,1]){
        s.group(21,-2,d*12,()=>{
          const beat=sin(t*3.14)
          for(let i=0;i<7;i++){
            const a=-.29+i*.173+.19*beat
            s.group(i*3,0,0,()=>{
              const l=2.6-i*.12
              s.put('marbleLeaf',0,-12*l,0,14,24*l,3,i%2?ivory:gold,GILT)
              s.put('marbleLeaf',0,-13*l,-1.7*d,9,19*l,2,i%2?sea:mint,i%2?GEM:PRISM)
              s.rod([0,0,-1.9*d],[0,-30*l,-1.9*d],.9,gold,GILT)
            },0,0,-a)
          }
        },d*(.55+.39*sin(t*3.14)),.32*d)
      }
    }
  }

  // One long arcade glides past the camera. The soffit and its stone face
  // meet along the same curve, with the mouldings set forward of that seam.
  const archY=x=>-97-117*sqrt(max(0,1-x*x))
  function archShape(name,section,reverse=false){
    const g=new Model(name),outline=[]
    g.grid(44,1,(u,v)=>{
      const [y,z]=section(archY(2*u-1),v)
      const p=[(2*u-1)*158,y,z]
      outline.push(p);return [p]
    },reverse)
    g.outline=outline.slice(0,45).concat(outline.slice(45).reverse())
  }
  archShape('bridgeSpandrel',(y,v)=>[v?y:-256,-13],true)
  archShape('bridgeVault',(y,v)=>[y,-13+28*v],true)
  archShape('bridgeRibbon',(y,v)=>[y-10*v,-14])
  const cuedX=(w,k)=>320+2016*(.5-glide(0,1,w.leg,.29))+k*337
  function bridge(s,w){
    if(w.leg<=0||w.leg>=1)return
    const {t}=w
    for(let i=-1;i<=1;i++){
      const x=cuedX(w,i)
      if(x<-371||x>1016)continue
      s.at(x,267,241,()=>{
        s.put('bridgeSpandrel',0,0,0,1,1,1,indigo,MARBLE)
        s.put('bridgeVault',0,0,0,1,1,1,0x423776,BRICK)
        s.put('bridgeRibbon',0,-2,0,1,1,1,gold,GILT)
        s.put('bridgeRibbon',0,-3,-.5,1,.995,1,carmine,LACQUER)
        s.cut(0,-248,0,337,22,44,indigo,MARBLE)
        for(let j=-10;j<=10;j++){
          const a=PI*j/21,dx=151*sin(a),dy=-97-116*cos(a)
          s.cut(dx,dy,-12,1.4,5,2.9,gold,GILT,a)
        }
        for(const y of [-258,-241])s.cut(0,y,-12,337,3,28,gold,GILT)
        for(const j of [-1,1]){
          // A single pier serves both neighbouring arches.
          if(i===-1||j===1){
            s.cut(168.5*j,-139,1,23,326,27,navy,MARBLE)
            s.put('galaColumn',168.5*j,23,-13,1.66,1.66,3.16,indigo,MARBLE,PI/2)
            for(const q of [-218,-204,-176,-35,-19]){
              s.disc(168.5*j,q,-13,10,4.4,gold,GILT,PI/2)
            }
            s.cut(j*168.5,-227,-13,29,14,25,bronze,GILT)
            s.put('lozenge',j*168.5,-200,-26,14,41,3.5,light,GILT)
            s.put('lozenge',j*168.5,-200,-28,9,28,3,mint,GEM)
          }
          s.ring(j*115,-203,-15,16,1.8,bronze,GILT)
          s.disc(j*115,-203,-15,13,1.5,sea,LACQUER)
          for(let k=0;k<8;k++){
            const a=k*tau/8
            s.put('lozenge',j*115+6*sin(a),-203-6*cos(a),-16,4,10,.9,light,GILT,0,0,a)
          }
        }
        s.cut(0,-226,0,18,34,33,bronze,GILT)
        s.group(0,-211,-2,()=>{
          s.rod([0,0,0],[0,21,0],1.1,bronze,GILT)
          lamp(s,0,34,0,1.24,i?light:mint,t)
          s.illuminate(0,34,0,181,i?0xff882c:0x3de5ff,.82,.61)
        },0,0,.09*sin(t*2.6+i))
      },1,0,0,0,.76,.84)
    }
  }
  function boatState(t,i,start=t){
    // A sculler passing the barge and a much slower boat that it overtakes.
    // Advance slightly faster on each power stroke, coast on the return.
    const u=t+i*3.54,cycle=mod(.54*u,1)
    const push=glide(0,.49,cycle,.21)-cycle
    const vel=i?-32:52
    const x=mod((i?763:112)+vel*start,1220)-208+vel*(t-start)+(i?-4:7)*push
    const heel=push*.033+.016*cos(3.7*u)
    return {x,y:(i?213:228)+.53*cos(3.7*u)+1.43*push,z:i?426:335,dir:i?-1:1,size:i?.395:.62,heel,u}
  }
  // Lock the last visible group of houses, boats and posts when the
  // bridge starts, then travel past them. Wrapping the street while it
  // is leaving would put new houses on top of the theatre entrance.
  function canalState(w){
    const t=w.age*w.motion,run=glide(0,.94,w.leg,.29)
    return {run,t,start:min(t,globalThis.Riot.shifts[6][0]*w.motion)}
  }
  function canopy(s,w,i){
    const n=22
    s.put('festaLine',0,-312,0,1,1,1,ink,WOOD)
    s.put('festaLine',0,-308,0,1,.96,1,bronze,GILT)
    for(let j=1;j<n;j++){
      const u=j/n,x=396*u,y=-311+sag(u),phase=j+23*i
      const sway=.08*sin(w.t*1.69-j*.29)+.04*cos(w.t*3.47+phase)
      const flag=j%4===1,large=j===n/2
      if(flag||large){
        s.group(x,y,0,()=>{
          s.rod([0,0,0],[0,6,0],.77,bronze,GILT)
          if(large){
            lamp(s,0,17,0,1,light,w.t)
            s.rod([0,27,0],[0,34,0],.62,gold,GILT)
            s.put('regattaStar',0,37,0,4.9,8.4,1.97,gold,GILT)
          }else{
            const color=j%8===1?ruby:sea
            s.put('festaFlag',0,16,0,7,11.9,1,color,VELVET)
            s.cut(0,4,0,17,1.34,1.92,gold,GILT)
            s.put('regattaStar',0,14,-.81,5.6,8,1.72,light,GILT)
          }
        },.05,.31*cos(w.t*.78+j),sway*1.7)
      }else{
        const pulse=.83+.17*sin(3.38*w.t+phase)
        s.dot(x,y,0,1.97,j%3===1?mint:light,LAMP,pulse)
        s.glow(x,y,-2,8.8,j%3===1?0x3ceccf:0xff862c,.81*pulse)
      }
    }
  }
  function canal(s,w){
    const {low}=w,{t,run,start}=canalState(w)
    if(!low&&run<.91)salute(s,w,run)
    for(let layer=0;layer<2;layer++){
      const span=layer?140:89,par=layer?.74:.4
      const speed=layer?29:9.5,slide=159+t*speed+run*(layer?1180:1134)
      const last=Math.ceil((159+start*speed+861)/span)
      for(let j=floor((slide-200)/span);j<=last;j++){
        const x=j*span-slide
        if(x<-197||x>854)continue
        if(layer){
          if(mod(j,14)%5===0||mod(j,14)%5===1)continue
          palaceAt(x,793,1,mod(j,14))
        }else palaceAt(x,1240,.62,mod(j,14)+3)
      }
      function palaceAt(x,z,size,j){
        s.at(x,layer?207:199,z,()=>palace(s,w,j,layer),size,0,.085*sin(j*18.9),0,par,.43)
      }
    }
    // Mooring poles. Their reflection breaks over the water as they recede.
    const slide=73*t+run*1159
    const last=Math.ceil((963+73*start)/396)
    for(let i=floor((slide-673)/396);i<=last;i++){
      const x=i*396+108-slide
      if(x< -587||x>858)continue
      s.at(x,251,202,()=>{
        if(i<last)canopy(s,w,i)
        if(x< -179)return
        s.rod([0,-72,0],[0,-316,0],1.67,ink,LACQUER)
        for(const y of [-112,-179,-267])s.disc(0,y,0,2.6,5,bronze,GILT,PI/2)
        for(let j=0;j<2;j++){
          const h=j?61:83,dx=23*j
          s.put('bar',dx,-h*.47,j*2,4.1,4.1,h,navy,LACQUER,PI/2)
          for(let k=0;k<4;k++)s.disc(dx,-h+10+k*13,j*2,4.4,4,gold,GILT,PI/2)
          s.disc(dx,-h,j*2,5,4,gold,GILT,PI/2)
          if(!j)lamp(s,dx,-h-9,-2,.78,0xff9955,t)
          else s.put('bellTower',dx,-h,j*2,.35,.35,.24,ruby,WOOD,PI/2)
          s.light(dx,0,-1,23,1.32,ivory,.61)
        }
        s.line([[0,-49,0],[6,-41,1],[16,-40,2],[23,-48,2]],.74,ink,WOOD)
      },1,0,0,0,.91,.51)
    }
    for(let i=0;i<2;i++){
      const {x,y,z,dir,size,heel,u}=boatState(t,i,start)
      const away=run*(i?1031:1585)
      if(x-away< -220)continue
      s.at(x-away,y,z,()=>s.group(0,0,0,()=>{
        s.group(0,0,0,()=>prow(s,u),0,0,heel)
        for(let j=0;j<(low?4:21);j++){
          const a=mod(hash(j+18)+.88*u,1)
          s.light(58-158*hash(j+113)-a*64,5+a*7,-8-a*26,19*a+4,.48+hash(j),j%4?0x72ddff:light,.85*(1-a))
        }
      },0,0,0,dir,1,1),size,0,0,0,.64,.48)
    }
  }
  // Fireworks over the chimneys, behind the bell towers. The initial
  // rush slows quickly, then gravity pulls each trailing spark down.
  function salute(s,w,run){
    for(let k=0;k<2;k++){
      const t=w.t+.3+k*2.52,i=floor(t/5.9),u=mod(t,5.9)
      if(u>2.48)continue
      const id=i*27+k*158
      const x=(k?459:77)+105*hash(id)-run*472,y=38+hash(id+31)*33
      const color=[light,0xff77b8,0x39ffe4,0xff7551][mod(i+k,4)]
      s.at(x,y,1857,()=>{
        if(u<.73){
          const a=u/.73
          s.light(0,139*(1-a)**2,0,1,16-14*a,light,1)
          s.flare(0,131*(1-a)**2,0,9,light,.97)
          return
        }
        const v=u-.73
        s.glow(0,0,0,47,color,.56*smooth(.57,0,v))
        for(let j=0;j<47;j++){
          const a=j*2.4,r=hash(j+51)+hash(id+j)*.42,h=23+24*r
          const life=1-smooth(.48,.91+.51*r,v)
          if(!life)continue
          const R=h*(1-Math.exp(-2.9*v)),dx=sin(a),dy=cos(a)
          const px=R*dx+v*6,py=R*dy+24*v*v
          const trail=1+5*Math.exp(-3*v)+v*v*2.8
          s.light(px,py,0,.84,trail,color,1.26*life,Math.atan2(-dx,dy+v*v*2.2))
          s.light(px,py,0,3,3,ivory,life*(.38+.21*sin(27*v+j)))
        }
      },1,0,0,0,.35,.22)
    }
  }
  function visitState(t){
    const enter=glide(0,4.07,t,.33),salute=smooth(3.42,6.27,t),leave=glide(5.84,11.4,t,.34)
    const dip=smooth(.41,3.91,t)-smooth(4.32,6.75,t)
    return {x:-246+523*enter+107*salute+540*leave,
      y:133-79*(1-enter)+46*dip-81*leave+2.1*sin(t*3.14),
      z:223-87*dip+53*leave,roll:.18*(1-enter)-.17*leave+.025*cos(t*3.14),
      yaw:.59*(1-enter)-.16-.16*leave}
  }
  function guest(s,w){
    const t=w.egg
    if(t<0||t>11.5)return
    const {x,y,z,roll,yaw}=visitState(t)
    s.at(x,y,z,()=>{
      prow(s,t,true)
      s.flare(101,-36,-4,22,mint,.9)
      s.illuminate(14,2,0,161,0x4dffec,.54,.42)
    },1,0,yaw,roll,.65,.59)
    for(let i=0;i<(w.low?7:38);i++){
      const u=mod(hash(i+114)+t*.76,1),a=visitState(t-u*1.14)
      s.at(a.x-55-u*29,a.y-6+u*(u*42+30*hash(i)),a.z+3,()=>{
        s.light(0,0,0,2.9+3*u,1.7,i%2?light:mint,(1-u)*1.82,.35)
      },1,0,0,0,.65,.59)
    }
  }
  function deck(s,w){
    const {t,reveal:b}=w,deck=tint(0x483961,0x1e4167,b)
    const edge=tint(0xffca69,mint,b)
    s.box(0,31,0,1632,62,298,deck,MARBLE)
    // An octagonal terrazzo field with reflected porcelain lozenges,
    // a double brass rim and a compass rose around the camera center.
    for(let i=-9;i<=9;i++){
      for(let j=-1;j<=1;j++){
        const x=i*77,z=j*77
        s.put('galaTile',x,-.26,z,38.1,38.1,.88,(i+j)%2?0x2a284c:0x423552,MARBLE,PI/2)
        if(j===1)continue
        s.put('lozenge',x+38.5,-.58,z+38.5,43.2,43.2,.45,gold,GILT,PI/2)
        s.put('lozenge',x+38.5,-.86,z+38.5,34,34,.37,sea,LACQUER,PI/2)
      }
    }
    s.disc(0,-.81,0,91,1.09,navy,MARBLE,PI/2)
    for(const r of [90,83,63,22])s.ring(0,-1.36,0,r,r===83?1.65:.81,light,GILT,PI/2)
    for(let j=0;j<24;j++){
      const a=tau*j/24,d=j%2===0
      s.put('lozenge',41*sin(a),-1.61,41*cos(a),d?16:8,d?72:35,.49,d?gold:sea,d?GILT:GEM,PI/2,a)
      if(d)s.put('lozenge',46*sin(a),-1.93,46*cos(a),8,45,.47,ink,LACQUER,PI/2,a)
    }
    s.disc(0,-1.95,0,13,.57,edge,GEM,PI/2)
    for(const d of [-1,1]){
      s.cut(0,-.41,d*126,1644,4,32,ink,LACQUER)
      for(const k of [111,119,142])s.box(0,-2.06,k*d,1648,1.3,1.9,gold,GILT)
      for(let i=-12;i<=12;i++){
        const x=i*58
        s.put('lozenge',x,-2.58,130*d,48,18,.61,bronze,GILT,PI/2)
        s.put('lozenge',x,-2.88,130*d,36,11,.39,i%3===0?edge:sea,i%3===0?LAMP:LACQUER,PI/2,0,0,.72)
        s.dot(x+29,-2.53,130*d,1.65,light,GOLD)
      }
    }
    const z=-149
    for(const y of [3,8,32,46])s.cut(0,y,z-1,1655,y===8?5:2,6,y===3?light:bronze,GILT)
    for(let j=-8;j<=8;j++){
      const x=j*88
      s.cut(x,21,z,84,19,3,indigo,LACQUER)
      for(const d of [-1,1]){
        s.put('marbleLeaf',x+d*17,22,z-2,10,27,3,gold,GILT,0,0,d*1.5)
        s.put('marbleLeaf',x+d*17,22,z-3,6.3,21,2.4,sea,GEM,0,0,d*1.5)
      }
      s.put('lozenge',x,21,z-3,12,19,4,gold,GILT)
      s.put('lozenge',x,21,z-5,8,11,3,edge,GEM)
    }
    for(let i=-4;i<=4;i++){
      s.group(177*i,-2,132,()=>{
        s.cut(0,0,0,42,7,26,navy,LACQUER)
        s.cut(0,-3,0,38,3,28,gold,GILT)
        s.put('flutedVase',0,-4,0,1.1,1.1,.87,sea,GEM,PI/2)
        lamp(s,0,-29,0,.93,edge,t+i)
        if(abs(i)===1)s.illuminate(0,-29,0,131,edge,.39,.18)
      })
    }
  }
  S.galaDeck=deck
  S.regatta={canal,bridge,guest,lamp,glass,colors,boatState,visitState,canalState,cuedX}
})(globalThis.Riot.Sets)
