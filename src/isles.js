// The Lost Isles. Stone, vines and flowers share the guardian's transforms.
// The eye sockets, fingertips and rotating offering have independent pivots.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft,prism}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,ROCK,LEAF,GEM,LEATHER,BRICK}=MAT
  const bronze=0x7f4021,gold=0xec8a20,deep=0x122939,stone=0x8f8478,pale=0xb69c81
  const emerald=0x1fffbc,jade=0x087858,blue=0x0070c6,red=0xe52815
  S.skies[3]=`
    vec3 sky3(vec2 p){
      vec2 uv=p+vec2(cam.x*.051,-cam.y*.074);
      vec3 c=palette(uv.y/226.,rgb(0x1246b1),rgb(0x12a7ee),rgb(0xb6f8e6));
      c+=halo(p-source.xy,vec3(.87,.74,.37),46.);
      c=billows(c,uv,74.,104.,.078,rgb(0x3678bc),vec3(1.18,1.16,1.21),33.);
      c=billows(c,uv,122.,68.,.126,rgb(0x669dd7),vec3(1.25,1.19,1.11),71.);
      c=mountains(c,p,rgb(0x2a9499),rgb(0x86ccd2),148.,122.,38.,.17);
      c=mountains(c,p,rgb(0x146171),rgb(0x107b80),191.,98.,59.,.22);
      c+=vec3(.26,.68,.76)*bell((p.y-189.)*.046)*(.64+.74*fbm(uv*.045+time*.061));
      return c;
    }
  `

  // Paired cuts split the edge of each leaf without splitting the central
  // rib. Keep a light silhouette mesh for the farther two layers of jungle.
  for(const n of [10,24]){
    const leaf=new S.Model(n===10?'palmLeaf':'frond')
    leaf.grid(n,n===10?2:4,(u,v,i)=>{
      const a=(v-.5)*2,k=sin(u*PI)**.69,cut=n===24&&i%3===2?.58+.16*hash(i):1
      const span=a*k*(1-(1-cut)*abs(a)**4)
      return [[u,-.46*sin(u*PI)+.32*u*u+abs(span)*(.18+.026*cos(u*31)),span]]
    },true)
    leaf.outline=S.spline([[0,0,0],[.3,-.34,-.63],[.55,-.34,-.93],[.88,.06,-.46],[1,.32,0],
      [.79,-.023,.66],[.47,-.34,1],[.21,-.26,.56]],2)
  }
  const spear=new S.Model('heliconia')
  spear.grid(7,4,(u,v)=>{
    const x=.46*(v-.5)
    return [[x*sin(u*PI)**.52,-u,.34*u*u+.14*abs(x)]]
  })
  function flower(s,x,y,z,r,spin){
    s.group(x,y,z,()=>{
      for(let j=0;j<7;j++)s.put('heliconia',0,0,0,1,.8+.2*cos(j*2),1,j%2?0xff9923:0xed2627,
        MAT.FROND,.31,2.4*j,.29*sin(1.8*j),j)
      s.put('oval',0,-.36,0,.21,.36,.21,0xffb023,GOLD)
    },0,spin,0,r)
  }
  function palm(s,t,x,y,z,size,seed,n=8){
    s.group(x,y,z,()=>{
      for(let i=0;i<n;i++){
        const a=i*2.4+seed,w=hash(i*32+seed),r=22+22*w
        const c=tint(0x095228,0x91c629,hash(i+seed+34))
        s.put(size>.88?'frond':'palmLeaf',0,0,0,r,22+11*w,4+w*6,c,MAT.FROND,.46*sin(a),a,
          -.36+w*.71+.091*sin(t*1.43+i+seed),i)
      }
      if(size>=1&&seed%3===0)flower(s,0,0,-2,13,seed)
    },0,0,0,size)
  }
  function vine(s,t,a,len,k,seed=0){
    let prev=a
    for(let j=1;j<=10;j++){
      const u=j*.1
      const p=[a[0]+8*sin(j*.82+seed)*u+7*u*u*sin(t*1.1+seed),a[1]+len*u,a[2]-u*6]
      s.rod(prev,p,(1.53-.74*u)*k,0x29491c,WOOD)
      const d=j%2?1:-1,r=k*(1.2-.43*u),ay=.31*sin(j*47)
      s.put('palmLeaf',...p,12*r*d,7*r,4.82*r,j%2?0x489722:0x85ba19,MAT.FROND,1+ay,ay,d*(.61+.18*cos(j+t)),j)
      if(j%5===2){
        s.dot(p[0],p[1]+1,p[2]-1,2.1*k,j===2?red:0xffac23)
        s.dot(p[0]+2.1*k,p[1]+2.74*k,p[2]-2,1.7*k,0xff6418)
      }
      prev=p
    }
  }
  S.palm=palm;S.vine=vine
  // Weathered shelf with a thick moss cap and rock strata falling away
  // into a taper. Split hanging roots follow the shelf's slight bob.
  const karst=new S.Model('karst')
  const layers=[[-1,.012],[-.8,.75],[-.54,1],[-.49,.91],[-.39,.99],[-.05,.89],[.14,.82],[.24,.67],[.59,.46],[.88,.19],[1,.004]]
  karst.grid(13,layers.length-1,(u,v,i,j)=>{
    const a=tau*u,[y,r]=layers[j],b=r*(.92+.16*sin(a*5)+.087*cos(a*3+j*.74))
    return [[b*cos(a)+v*.19,y+b*.061*cos(3*a+j*.24),b*sin(a)]]
  },false,true)
  S.sweep('orchidRoot',[[0,0,0,1.3],[2,7,0,1.12],[-2,11,-2,.96],[-3,16,-2,.81],[1,24,-1,.5],[1,33,-3,.06]],6,2)
  function island(s,w,x,y,z,r,id){
    const {t}=w
    s.at(x,y+3*sin(t*.77+id),z,()=>{
      for(let j=-2;j<=2;j++){
        const k=hash(j+id),x=19*j,h=32+k*24
        s.put('karst',x,h*.67-14,0,24,h,24,tint(0x0b353f,0x53644a,k),ROCK,.1,.31,j*.14,id)
        s.put('bush',x,-14,0,27,14,28,0x43842d,LEAF)
        s.put('orchidRoot',x,-9,-24,1.8,1.1+k,.81,0x375929,WOOD,0,3*j,.11*cos(t*1.6+j))
        if(j%2===0)vine(s,t,[x,-12,-24],36+k*21,.79,id+j)
        palm(s,t,x,-23,-9,.39+.22*k,id+j+11,5)
      }
      s.line([[1,-14,0],[9,-33,-1],[11,-53,2]],3,0x7a4f22,WOOD,'bell')
      palm(s,t,11,-51,2,.97,44)
      if(id%2===0){
        for(let j=0;j<4;j++)s.cut(-13,-29-j*9,4,21-j*1.52,8.87,19,j%2?pale:stone,BASALT)
        s.cut(-13,-61,4,23,5,23,bronze,ALLOY)
        s.put('lozenge',-13,-44,-6,13,23,5,gold,GOLD)
        s.put('lozenge',-13,-44,-8.5,8,16,3,teal,PRISM)
        s.put('bush',-13,-64,2,14,4,11,0x71a131,LEAF)
      }
      S.waterfall(s,t,-21,-14,-26,13,242,0x91dbe0,id)
      for(let i=0;i<3;i++)s.put('bush',i*24-24,-15,-26,12,6+7*hash(id*137+i),13,0x64ab38,LEAF)
    },r)
  }
  function landscape(s,w){
    const {t,pan}=w
    for(let [i,[x,y,r]] of [[91,67,.63],[262,66,.41],[383,81,.54],[539,46,.33],[707,86,.66]].entries())island(s,w,x,y,2245+i*281,r,i)
    for(let i=0;i<3;i++){
      const y=198-22*i
      s.at(320,y,2410-i*387,()=>{
        for(let j=0;j<12;j++){
          const x=j*79-452,r=hash(31*j+7*i)
          const yy=27*sin(x*.016+i*4.8)+22*r+17*Number(abs(x)<67)
          s.put('rock',x,yy+61,0,72,80,52,tint(0x0e5858,0x527458,r),ROCK,.11*r,0,.13,i)
          for(let a=-1;a<=1;a++){
            const k=hash(18*j+i+a*71),l=18+23*k
            s.put('bush',x+a*27,yy-7-12*k,-19,29+12*k,l*.59,27,tint(0x0b3c2e,0x649221,k),LEAF,0,0,.2*a,i*7+j)
            if(k>.45)palm(s,t,x+a*26,yy-27,-31,.43+k*.44,j,5)
          }
          if(j%3===1){
            s.put('rock',x+22,yy+7,-35,21,19,19,0x365346,ROCK,.23,.1)
            s.cut(x+23,yy-10,-43,20,3,22,0x6abed7,MAT.CASCADE)
            for(const d of [-1,1])s.put('bush',x+23+d*13,yy-11,-47,8,7,11,0x457f33,LEAF)
            S.waterfall(s,t,x+23,yy-11,-54,19,133,0x8dcddd,i+j,218)
          }
        }
      })
    }
    for(let d of [-1,1])s.at(320+347*d,129,1270,()=>s.group(0,0,0,()=>{
      for(let i=0;i<9;i++){
        const xx=i*28,h=i*15+11*hash(i+d*51)-94
        s.put('karst',xx,102+h,5,43,108,41,tint(0x173c3c,0x64754c,hash(i)),ROCK,.16,0,.07,i)
        for(let j=0;j<3;j++){
          const k=hash(j*13+i)
          s.put('rock',xx+17*k,h+18+47*j,-31,24+11*k,14+11*k,26,0x375045,ROCK,0,k,.13,i+j)
          s.put('bush',xx+17*k,h+5+47*j,-48,23,7+5*k,14,tint(0x165238,0x63a11e,k),LEAF)
          if(k>.42)s.put('orchidRoot',xx+17*k,h+7+47*j,-54,1.4,1+k,.86,0x335522,WOOD,0,i,.063*cos(t*1.71+i))
        }
        s.put('bush',xx,h,-19,35,19,31,tint(0x024629,0x497c26,hash(i+61)),LEAF,0,i)
        palm(s,t,xx,h-6,-29,.88,i+13*d,7)
        if(i%3===1)vine(s,t,[xx,h+4,-58],63,.93,i*3+d)
        const bend=d<0?6:5
        if(i===2||i===3||i===bend||i===7){
          const k=i===3||i===2?42:16+hash(i+d)*9
          // The spring seat shares an edge with the leading row of the
          // cascade. Irregular rubble and fans break up either bank.
          s.cut(xx,h+3,-46,k+5,16,39,0x384b39,ROCK)
          s.cut(xx,h-6,-48,k,1.53,39,0x58c9df,MAT.CASCADE,0,0,0,i)
          for(let a of [-1,1]){
            const x=xx+a*(k/2+5)
            s.put('rock',x,h-2,-58,10,9+hash(i+a)*6,13,0x4b5342,ROCK,.61,a*.2)
            s.put('bush',x,h-8,-59,10,5,12,0x709721,LEAF)
            if(i%2===1)palm(s,t,x,h-9,-49,.53,3*i+a,5)
          }
          S.waterfall(s,t,xx,h-6.5,-66,k,112-h,0x439bd9,i,218)
        }
      }
      for(let j=0;j<14;j++){
        const x=hash(j+14)*268
        s.light(x,87+sin(j+t)*7,-96,67,49,0xc9ffff,.47,0,9,j+2)
      }
    },0,0,0,-d,1,1))
    S.water(s,w,218,0x098589,375)
    s.at(740,335,432,()=>s.light(0,0,0,328,328,0xfff6ee,.83,0,13))
    for(let d of [-1,1])s.at(320+d*347,-12,183,()=>{
      s.put('orchidRoot',11,-1,0,4,2.8,4,0x4a2c12,WOOD,0,0,.17)
      s.rod([-90,-51,0],[104,2,0],14,0x2f211d,WOOD,'taper')
      for(let i=0;i<5;i++){
        palm(s,t,i*28,1+9*sin(i),0,1.48-i*.12,i*22+3)
        if(i<3)vine(s,t,[i*42,8,-7],102-i*36,1.21-i*.14,i*17)
      }
    },1,0,d===1?PI:0)
  }


  const {BASALT,INLAY,PRISM,ALLOY}=MAT
  // Every plate has the same stepped edge as the floor medallion. The
  // cheek scutes tuck behind the pivoting eyebrows and the headdress.
  S.relief('jawStone',[[-.5,-.5],[.5,-.5],[.42,.16],[.23,.48],[0,.54],[-.23,.48],[-.42,.16]],.14,.11,.91)
  S.relief('archStone',[[-.53,-.19],[-.36,-.4],[.29,-.55],[.51,-.31],[.46,.27],[-.29,.51],[-.48,.42]],.21,.18)
  S.relief('cheekStone',[[-.51,-.28],[.45,-.52],[.5,-.12],[.23,.41],[-.25,.52],[-.5,.19]],.15,.21)
  S.relief('noseStone',[[-.28,-.51],[.28,-.51],[.5,.36],[.24,.5],[-.24,.5],[-.5,.36]],.32,.25)
  S.relief('labrum',[[-.5,-.31],[-.14,-.5],[.14,-.5],[.5,-.31],[.44,.41],[0,.52],[-.44,.41]],.18,.18)
  S.relief('bracelet',[[-.4,-.35],[-.29,-.5],[.31,-.5],[.49,-.22],[.49,.27],[.26,.48],[-.42,.48],[-.5,.15]],.18,.21)
  S.lathe('sunFlange',[[-20,15],[-20,21],[-14,22],[-13,29],[-16,30],[-16,34],[-12,35],[-12,41],
    [-9,44],[2,44],[8,41],[9,18],[6,12]],32)
  S.lathe('rainCrown',[[-20,69],[-20,81],[-18,85],[-16,85],[-12,83],[-11,80],[9,81],[11,84],
    [14,88],[18,88],[20,84],[20,66]],48)
  S.lathe('stoneIris',[[-4,.11],[-4.1,.49],[-2,.79],[-.5,.94],[0,1],[1,.96],[4,.6],[5,.01]],26)
  const malachite=0x09796b,teal=0x02d4ac,sand=0xdaba80,ochre=0x975227
  function ear(s,w,d){
    s.group(d*66,2,-7,()=>{
      const k=smooth(12.7,15.31,w.age),spin=max(0,w.travel)
      s.put('sunFlange',0,0,0,1,1,1,stone,BASALT)
      s.disc(0,0,-11,35,7,deep,METAL)
      s.ring(0,0,-14,40,2.27,ochre,ALLOY)
      s.ring(0,0,-16,33,1.42,gold,GOLD)
      s.ring(0,0,-21,19,2.29,gold,GOLD)
      s.disc(0,0,-18,17,6,deep,BASALT)
      s.put('jewel',0,0,-21,13,13,7,tint(deep,teal,k),PRISM)
      s.glow(0,0,-31,33,emerald,.34*k)
      for(let j=0;j<16;j++){
        const a=tau*j/16+.57*k+.36*(spin+Math.exp(-spin)-1)
        s.put('lozenge',26*cos(a),26*sin(a),-15.7,9,9,5,j%2?gold:tint(bronze,teal,k),j%2?GOLD:INLAY,0,0,a,j)
        const b=tau*j/16
        s.cut(37*cos(b),37*sin(b),-12.8,6,2.4,2,bronze,GOLD,b)
      }
      s.group(0,37,-5,()=>{
        s.ring(0,4,0,8,2.7,gold,GOLD)
        s.put('noseStone',0,24,0,23,42,16,stone,BASALT,0,0,PI)
        s.put('lozenge',0,24,-8,15,32,5,bronze,GOLD)
        s.put('lozenge',0,24,-10.7,9,23,2.3,jade,INLAY)
        s.ring(0,44,0,4.57,1.7,gold,GOLD)
      },0,0,.11*sin(w.t*1.27+d)+d*.55*(1-smooth(12.48,21.47,w.age)))
      vine(s,w.t,[5,-36,-13],56,1.12,4+d)
    },0,-d*1.44)
  }
  function brow(s,w,d,power,look,gaze){
    // Both lids and the brass lower rim follow a single aperture. Place
    // the pupil on the convex lens so it stays seated in a sideways look.
    const open=.47+7.93*power
    s.group(d*34,-5,-74,()=>{
      s.put('pod',0,0,1,25,15,5,0x081e23,BASALT)
      s.put('orb',0,0,-3,21,open,5,tint(0x051d21,0x15ccc2,power),INLAY)
      s.group(look*8,gaze,-7.14+.39*look*look,()=>{
        s.put('stoneIris',0,0,0,6,open*.97,.59,tint(0x22352c,0x89ffdc,power),LAMP)
        s.put('lozenge',0,0,-2.59,4.7,open*1.48,1.34,deep,PRISM)
        s.light(2,-open*.51,-3.5,1.8,1.7,0xfcffcc,power)
      })
      for(let i of [-1,1]){
        s.group(0,i*(open+(i<0?8:6)),-6,()=>{
          s.put('archStone',0,0,0,53,i<0?22:17,23,i<0?0xae9870:0x85765d,BASALT,.03,0,0,d*4+2)
          s.cut(-1,-i*6,-11.4,39,1.9,2,0xb66c2f,ALLOY,-.12)
          if(i<0){
            s.put('lozenge',-14,-1,-12,11,9,3,malachite,INLAY)
            for(let j=0;j<3;j++)s.cut(5+j*6,-1-j*.49,-11.67,2,7,2,gold,GOLD,.37)
          }
        },0,0,0,1,1,1)
      }
      s.flare(look*6,gaze,-17,25,emerald,power*.32)
      s.illuminate(look*8,gaze,-21,68,0x14ffca,.57*power,.48)
      s.light(0,gaze,-19,51,1.91,0x60ffec,power*.21)
    },0,-d*.26,-d*.06,d,1,1)
  }
  function crown(s,w){
    const {age,t}=w,lit=smooth(13.94,15.66,age)
    s.group(0,-56,-23,()=>{
      s.put('rainCrown',0,0,0,1,.78,1,0x908264,BASALT,PI/2)
      for(const [y,r] of [[-18,87],[-12,83],[10,81],[16,84]]){
        s.group(0,y,0,()=>s.ring(0,0,0,r,y===10?1.24:2.27,y===16?bronze:gold,GOLD,PI/2),0,0,0,1,1,.78)
      }
      // A running frieze of inset eyes with folding gold borders.
      for(let i=-7;i<=7;i++){
        const a=i*.201,light=smooth(14.67,15.74,age-.13*abs(i))
        s.group(82*sin(a),-1,-64*cos(a),()=>{
          s.put('lozenge',0,0,.2,17,21,5,i%2?malachite:ochre,i%2?INLAY:GOLD)
          s.put('lozenge',0,0,-2.51,10,14,2.4,i%2?gold:tint(deep,teal,light),i%2?GOLD:INLAY)
          if(!(i%2))s.glow(0,0,-6,11,emerald,light*.32)
        },0,-a)
      }
      s.put('lozenge',0,0,-65,56,75,15,stone,BASALT)
      s.put('lozenge',0,0,-74,49,65,9,ochre,ALLOY)
      s.put('lozenge',0,0,-79,39,55,6,deep,BASALT)
      s.put('jewel',0,0,-82,14,22,10,tint(0x17363b,teal,lit),PRISM,0,.25)
      for(let d of [-1,1])s.dot(19*d,0,-78,2.3,sand,GOLD)
      s.glow(0,0,-93,38,emerald,lit*(.37+.09*sin(t*2.04)))
    })
  }
  function face(s,w){
    const {t,age,ending:e}=w
    const awake=smooth(15.7,18.38,age),blink=1-smooth(.02,.154,abs(mod(w.travel-7.84,5.7)-.19))
    const power=awake*(1-blink*smooth(18,19,age))
    const focus=smooth(.1,1.92,e),lift=smooth(2.54,5.42,e)
    const look=mix(.36+.48*sin(t*.93)+.16*cos(t*1.8),.87-.11*lift,focus)*power
    const gaze=(2.23-3.21*lift)*focus*power
    s.put('pod',0,-6,0,76,95,65,stone,BASALT)
    s.put('pod',0,-23,-23,74,63,51,stone,BASALT,0,0,0,128)
    s.put('jawStone',0,56,-36,125,91,76,0x887458,BASALT)
    s.put('jawStone',0,51,-57,88,74,46,bronze,ALLOY)
    s.put('jawStone',0,49,-61,79,69,45,stone,BASALT)
    s.put('labrum',0,52,-81,68,14,13,deep,BASALT)
    s.put('labrum',0,61,-84,56,14,16,pale,BASALT)
    s.put('labrum',0,43,-84,65,14,18,0xbe9a70,BASALT)
    s.put('lozenge',0,76,-82,23,28,9,bronze,GOLD)
    s.put('lozenge',0,76,-87,15,19,4,malachite,INLAY)
    s.put('noseStone',0,5,-84,23,60,31,0xb39c70,BASALT,-.23)
    s.put('archStone',0,29,-91,37,14,21,stone,BASALT)
    s.put('lozenge',0,11,-102,11,28,6,bronze,GOLD,-.23)
    s.put('lozenge',0,11,-105,6,17,2.8,gold,GOLD,-.23)
    for(let d of [-1,1]){
      s.cut(11*d,33,-100,8,5,5,deep,BASALT,-.17*d)
      s.group(41*d,26,-66,()=>{
        s.put('cheekStone',0,2,1,44,42,29,stone,BASALT)
        s.put('cheekStone',0,1,-13,35,36,7,ochre,ALLOY)
        s.put('cheekStone',0,.7,-16,30,31,6,malachite,INLAY)
        s.put('lozenge',1,-1,-19,12,19,3,gold,GOLD,0,0,.51)
        s.put('noseStone',6,24,6,19,64,23,stone,BASALT,.34,0,.27)
        for(let j=0;j<3;j++)s.put('lozenge',6-j*2,22+j*10,-8+j*2,10,13,6,j===1?malachite:gold,j===1?INLAY:GOLD)
      },0,-d*.43,0,d,1,1)
      brow(s,w,d,power,d*look,gaze)
      ear(s,w,d)
    }
    crown(s,w)
    for(let j=0;j<10;j++){
      const x=j*14-63,r=hash(j+45)
      s.put('bush',x,-85+6*sin(j*31),-33+26*cos(j*2),22,14+9*r,21,tint(0x135128,0x66ac28,r),LEAF)
      if(j%2===0)palm(s,t,x,-90,-33,1.1+r,j*43)
      if(j<3)vine(s,t,[x-8,-81,-68],j===2?39:67+53*r,.92,j)
    }
    for(let j=0;j<3;j++)palm(s,t,-69,24*j-64,-32,1.06-j*.07,j*18)
  }
  // Take the attachment point in world coordinates, then let the water
  // fall vertically even as its parent turns. The lake hides the runoff.
  function drips(s,t,id,x,y,z,wet){
    if(wet<=0||s.w.low)return
    const [px,py,pz]=S.point(s.m,x,y,z),k=1+pz/S.focal
    s.at(320+(px-320)/k,S.axis+(py-S.axis)/k,pz,()=>{
      for(let j=0;j<6;j++){
        const a=mod(t*1.34+hash(51*j+id),1)
        const dx=hash(id*37+j)*12-6
        s.light(dx+1.6*sin(t+j),a*a*122,0,1.68,3+a*6,0xcbffff,
          wet*smooth(0,.16,a)*smooth(1,.78,a)*.8)
      }
    },1,0,0,0,0,0)
  }
  S.lathe('guardianNeck',[[-51,76],[-33,69],[-17,56],[0,48],[29,51],[40,58],[51,52]],24)
  function shoulders(s,w){
    // The neck continues below water even at maximum pitch. The left
    // pauldron surfaces first, followed by the collar and its broad rim.
    s.put('guardianNeck',0,87,1,1.21,1.13,1,0x796c4f,BASALT,PI/2)
    for(let j=0;j<3;j++)s.ring(0,75+j*11,1,60+j,3.7,j===1?malachite:ochre,j===1?INLAY:ALLOY,PI/2)
    for(let d of [-1,1]){
      s.group(60*d,103,5,()=>{
        s.put('pod',0,0,0,61,32,54,stone,BASALT)
        s.put('pod',0,-12,0,55,21,48,bronze,ALLOY)
        s.put('pod',0,-14,0,53,21,46,0x786948,BASALT)
        for(let j=-2;j<=2;j++)s.put('lozenge',j*14,-12,-46+1.17*j*j,12,19,5,j%2?gold:malachite,j%2?GOLD:INLAY,0,-.19*j)
        s.put('bush',12,-33,0,24,7,26,0x345627,LEAF)
        palm(s,w.t,9,-36,-21,.61,12,5)
      },0,0,d*.13,d,1,1)
    }
  }
  function giant(s,w){
    const {t,age,ending:e}=w
    const rise=S.glide(12.48,21.47,age,.36),lift=sin(rise*PI)
    const turn=smooth(.5,2.84,e),watch=turn-smooth(2.84,5.45,e)
    const a=.51*(1-rise)+.046*sin(t*.8)*rise-.04*turn
    const y=202-69*rise+rise*3.7*sin(t*1.09)
    s.at(188+14*rise,y,761,()=>{
      shoulders(s,w)
      face(s,w)
      for(const d of [-1,1])drips(s,t,67+d,d*52,47,-87,lift)
    },.91,-.07+.09*rise+.16*watch-.07*turn,-.89+.34*rise+.09*sin(t*.68)-.21*turn,a)
    s.at(193,218,454,()=>{
      for(let d of [-1,1])S.foam(s,t+d,82*d,-4,0,1+lift)
      for(let j=0;j<29;j++){
        const r=hash(j),k=hash(j+43),u=mod(hash(j+111)+t*(.41+.32*k),1)
        const x=(176*r-88)*(1+.62*u)+7*sin(6*u+j)
        s.light(x,-3-(23+37*k)*lift*u*(2-u),-3,19+9*r,9+11*k,0xc2f8ff,
          lift*.44*sin(PI*u),0,8,j)
        if(!w.low)s.light(x,-3-(28+41*k)*lift*4*u*(1-u),-5,
          1+r,2+3*k,0xc4ffff,lift*.81*sin(PI*u),(.5-r)*cos(PI*u))
      }
    },1,0,0,0,.83,.39)
  }

  // The four fingers share a hierarchy but have different rests, ranges
  // and lengths. The next pivot is always the end of the previous bone.
  S.form('fingerBone',[[-3,0,6,6],[0,0,9,9],[6,0,10,10],[14,0,9.4,9.2],[21,0,8,8],[24,0,5.4,5.3]],12,.47,2)
  S.form('stoneNail',[[-3,0,6,6],[0,0,8,8.3],[8,.3,9,9.2],[15,0,7.5,7.3],[21,-1,4.3,4],[23,-1,.1,.1]],12,.62,2)
  S.lathe('handCuff',[[.58,.79],[.58,.93],[.47,1],[.36,1],[.34,.91],[-.32,.91],[-.41,1],[-.58,1],[-.58,.79]],20)
  function finger(s,w,i,open,pour){
    const a=i-1.5,k=1-.17*(i===0)-.045*(i===3),h=sin(w.t*.78+i)
    function bone(j){
      s.put('orb',0,0,0,9.3,9.45,9.2,0x453c32,ALLOY)
      s.put(j===2?'stoneNail':'fingerBone',0,0,0,1,1,1,i===1?stone:pale,BASALT,0,0,0,14*i+j)
      s.rod([0,0,-10.1],[0,0,10.1],5.5,ochre,ALLOY,'drum')
      s.disc(0,0,-10.18,3.1,.97,gold,GOLD)
      s.disc(0,0,-10.68,1.68,.88,deep,METAL)
      if(j<2){
        s.put('handCuff',12,0,0,10.6,10.6,7,bronze,GOLD,0,PI/2)
        s.put('lozenge',12,0,-10,6,7,1.8,malachite,INLAY)
        s.group(22,0,0,()=>bone(j+1),0,-.042*a,-(.14+.2*(1-open))*(1-j*.22))
      }else{
        s.put('lozenge',10,-8,0,17,13,3.8,bronze,GOLD,PI/2,0,.1)
        s.put('lozenge',10,-9.87,0,11,8,2.1,malachite,INLAY,PI/2,0,.1)
        drips(s,w.t,37+i,17,4,-1,pour)
      }
    }
    s.group(44.6-5.8*a*a,-2+i*.32,21*a,()=>{
      s.put('bracelet',-8,2,0,37,26,21,0x957a59,BASALT)
      bone(0)
    },0,a*(.26+.09*open),-.31-(.067+.059*open)*i+.047*h-.051*(1-open),k,1,1)
  }
  // A flared forearm goes all the way through the surface. The joint
  // above the bracer stays visible even when the camera follows a jump.
  S.form('stoneForearm',[[-46,0,11,13],[-42,0,25,26],[-34,0,31,33],[-21,0,33,35],
    [-12,0,34,36],[9,0,34,35],[14,0,37,39],[32,0,39,41],[98,0,48,50]],16,.79,2)
  function wrist(s,w,pulse,pour){
    s.group(-69,45,2,()=>{
      s.put('stoneForearm',0,0,0,1,1,1,stone,BASALT,0,0,PI/2,11)
      s.put('handCuff',0,-9,0,40,42,26,bronze,ALLOY,PI/2)
      for(let j of [-1,1]){
        s.ring(0,-9+j*14,0,39.54,1.46,gold,GOLD,PI/2)
        s.ring(0,-9+j*10,0,38.61,1.89,deep,METAL,PI/2)
      }
      for(let j=-4;j<=4;j++){
        const a=j*.41
        s.group(36.4*sin(a),-9,-38.3*cos(a),()=>{
          s.put('lozenge',0,0,0,17,20,5,gold,GOLD)
          s.put('lozenge',0,0,-2.33,12,15,2.9,malachite,INLAY)
          if(j%2===0)s.put('jewel',0,0,-3.63,2.76,4.16,2.3,tint(jade,teal,pulse),PRISM)
        },0,-a)
      }
      drips(s,w.t,53,-19,1,-36,pour)
    },.088,.11,.58)
    s.put('pod',-15,9,0,71,28,46,0x87785a,BASALT,.1,.14,-.13)
    s.put('pod',-17,19,-20,61,18,26,bronze,ALLOY,.09,.2,-.18)
    s.put('pod',-15,15,-32,53,15,17,0x80654b,BASALT,.08,.13,-.17)
    s.group(-16,10,-49,()=>{
      s.put('sunFlange',0,0,0,.48,.48,.67,bronze,ALLOY)
      s.disc(0,0,-9,15,6,deep,METAL)
      s.ring(0,0,-12,12,1.6,gold,GOLD)
      s.put('jewel',0,0,-13,10,10,4,tint(jade,teal,pulse),PRISM)
      for(let j=0;j<8;j++)s.dot(17*cos(j*PI/4),17*sin(j*PI/4),-10,1.41,sand,GOLD)
      s.glow(0,0,-19,24,emerald,.6*pulse)
    },-.24,.09,-.2)
    for(let j of [-2,-1,1,2]){
      s.put('lozenge',-17+17*j,11-j*2,-48+1.1*j*j,11,12,5,gold,GOLD,-.17,-.121*j,-.22)
    }
    s.group(-64,-1,-28,()=>{
      s.put('bracelet',-6,-11,0,33,41,31,stone,BASALT,0,0,-.41)
      s.put('lozenge',-7,-14,-15,16,26,6,bronze,ALLOY,0,0,-.41)
      s.group(-13,-30,0,()=>{
        s.put('oval',0,0,0,12.2,12,12,deep,METAL)
        s.put('handCuff',0,-2,0,16.2,15.21,11,gold,GOLD,PI/2)
        s.put('stoneNail',0,-6,0,1.31,1.53,1.44,pale,BASALT,0,0,-PI/2)
        s.put('lozenge',1,-18,-11,14,19,4,bronze,ALLOY)
        s.put('lozenge',1,-18,-13,9,13,2,malachite,INLAY)
        drips(s,w.t,74,-3,-26,-9,pour)
      },0,.08,.63*smooth(2.29,3.61,w.ending)+.19)
    },.14,.24,-.52+.53*smooth(2.69,4.13,w.ending))
  }
  S.lathe('gemSocket',[[-4,6],[-4,13],[-2,17],[1,20],[4,20],[5,15],[3,12],[2,6]],22)
  function offering(s,w){
    const {t,ending:e}=w
    const raise=S.glide(.21,3.81,e,.35),float=S.glide(3.14,5.52,e,.41)
    const pulse=smooth(2.42,3.61,e),pour=smooth(1.94,2.61,e)*smooth(4.57,3.69,e)
    const x=437+7*sin(t*.7),y=390-228*raise+sin(t*1.1)*3
    // Concentric waves precede the hand. Each impact has its own
    // travelling front, followed by a smaller wake around the wrist.
    s.at(x,218,361,()=>{
      for(let i=0;i<5;i++){
        const a=(e-.57*i)/2.9
        if(a<=0||a>=1)continue
        const r=14+148*a
        s.light(i<3?0:-19,1+i,0,r,r*.093,0xbffff4,.63*sin(a*PI),0,6)
      }
      const foam=smooth(1.41,2.36,e)
      if(foam>0)s.radiance(foam,()=>{
        S.foam(s,t,-87,-3,0,.95+1.24*pour)
        s.radiance(pour,()=>S.foam(s,t+.6,45,-2,0,2.37))
      })
    },1,0,0,0,.83,.39)
    s.at(x,y,575,()=>{
      wrist(s,w,pulse,pour)
      for(let i=0;i<4;i++)finger(s,w,i,smooth(2.37,4.45,e-i*.16),pour)
      s.put('gemSocket',0,-17,0,1,1,1,bronze,GOLD,PI/2)
      s.disc(0,-18,0,14,2,malachite,INLAY,PI/2)
      s.ring(0,-20,0,11,1.53,tint(deep,teal,pulse),LAMP,PI/2)
      // Carry the cut stone and all three closed rings on the socket.
      // Extend the same coordinate frame through the levitation arc.
      const gap=float*(39-2.6*sin(t*2))
      s.group(4*float,-52-gap,0,()=>{
        s.light(-2*float,32+gap*.5,0,27,1+gap*.51,0x5fffcf,.53*float,PI+.085,2)
        s.glow(0,0,20,78,0x0affbe,.34*pulse)
        s.illuminate(0,0,-16,146,emerald,pulse*(.98+.21*sin(2.7*t)),.79)
        for(let j=0;j<3;j++){
          // Delay the tilt until the crystal clears the palm. Expanding
          // the rings by one amount keeps their stone settings apart.
          const open=smooth(3.88,5.44,e-.18*j)
          s.group(0,0,0,()=>{
            const r=29.5+10*j+8.4*float
            s.ring(0,0,0,r,1.78,j===0?tint(jade,teal,pulse):ochre,j===0?INLAY:ALLOY)
            s.ring(0,0,0,r-2.1,.62,gold,GOLD)
            for(let k=0;k<20;k++){
              if(k%5===0)continue
              const a=tau*k/20
              s.cut(r*cos(a),r*sin(a),0,5.4,2.26,2.14,k%2?gold:malachite,k%2?GOLD:INLAY,a)
            }
            for(let i=0;i<4;i++){
              const a=tau*i/4
              s.put('lozenge',r*cos(a),r*sin(a),0,14,8.36,6,gold,GOLD,0,0,a+PI*.5)
              s.put('jewel',r*cos(a),r*sin(a),-3,3.1,3.1,3.1,malachite,PRISM)
              s.flare(r*cos(a),r*sin(a),-4,9,0xf9ffc7,.59*open)
            }
          },mix(1.57,.82+j*.46+sin(t+j)*.47,open),.57*sin(t*1.39+j)*open,
          j*.6*open+(1-j*.73)*max(0,e-3-.26*j)*open)
        }
        s.put('jewel',0,0,0,18,29,21,tint(0x064c56,0x03b59c,pulse),PRISM,.05*float,t*1.53,-.04*float)
        for(let d of [-1,1]){
          s.put('jewel',0,d*23,0,8.8,9.5,8.8,ochre,ALLOY,.05*float,t*1.53,-.04*float)
          s.ring(0,d*22,0,8,1.04,gold,GOLD,PI/2)
        }
        s.flare(1,-11,-22,22,0xbaffde,pulse*(.88+.27*cos(t*2)))
      })
    },.94,.21,.06,.19*(1-raise)+.036*cos(t*.7),.83,.45)
  }


  S.form('macaw',[[-17,1.6,.1,.1],[-11,1,3.6,4],[-4,.17,5.8,6.1],[4,-.63,7.4,7],
    [10,-1.7,6,5],[14,-2.1,2.2,2.3],[14.6,-2.5,.1,.1]],14,1,2)
  S.foil('macawBill',[[-4,0,1.2,.98],[-2,1.8,4.2,3.5],[1,2,4.7,4.2],
    [3.3,3.2,2.6,2.73],[6,3.34,1.4,1.3],[8,1.97,.16,.1]],true,10,2)
  S.foil('macawWing',[[0,-2,6.3,3.1],[5,-3,9.3,2.5],[12,-1,10,1.9,-1.2],[18,.6,7.3,1.6,-1.3],[20,2,2.4,.58,-1.3]],false,10,2)
  S.foil('flightFeather',[[0,.1,.079,.047],[.18,.14,.78,.57],[.48,.1,1,.69],[.84,-.14,.62,.38],[1,-.48,.01,.01]],false,8,2)
  function parrot(s,t,id){
    const [plumage,breast,cap,quill,bar]=[
      [0xeb2817,0xff5e16,0xbe1013,0x104ac2,0xffc210],[0x087abb,0xffae0e,0x109770,0x182986,0x03c9cd],
      [0x0aae70,0xc4e615,0xf83219,0x063e94,0x08c8c9]][id]
    const cycle=t*(6.61+id*.23)+id,wing=sin(cycle),bend=sin(cycle-.84)
    s.put('macaw',0,0,0,1,1,1,plumage,MAT.LEATHER)
    s.ball(4,1.44,0,9,5.41,6.76,breast,MAT.LEATHER,-.23)
    s.group(10,-6,0,()=>{
      s.ball(.4,0,0,7.7,7.37,6.64,id===1?breast:plumage,MAT.LEATHER)
      s.ball(1,-4,0,6.4,3.81,5.8,cap,MAT.LEATHER)
      s.ball(6.64,2.11,0,3.6,3.1,4.51,deep)
      s.put('macawBill',5,-1,0,1,1,1,id===0?0xffcb89:0x141524,MAT.ENAMEL)
      for(let d of [-1,1]){
        s.ball(3,-.49,4.69*d,4.4,4.37,2.2,0xffeed1)
        for(let j=0;j<3;j++)s.ball(j*.57,-1+j*1.21,6.43*d,1.23,.32,.47,deep,0,.58)
        s.dot(3.33,-1.59,6.5*d,2,gold,GOLD)
        s.dot(3.67,-1.58,7.3*d,1.51,0x090419)
        s.dot(4,-2.13,8.55*d,.46,0xfff6da,LAMP)
        s.dot(7.45,-2.6,3.84*d,.45,deep)
      }
    },0,-.12-.14*sin(t*1.67),.091*cos(cycle))
    for(let d of [-1,1]){
      s.group(2.38,-3,d*3,()=>s.group(0,0,0,()=>{
        s.put('macawWing',0,0,0,1,1,1,plumage,MAT.LEATHER)
        s.group(.21,-1.11,13,()=>{
          for(let i=0;i<8;i++){
            const k=i/7
            s.put('flightFeather',6.76-15*k,0,-2,3.5,.94,24-9*k,quill,MAT.PLUME,-.05,.14-.74*k,.11*k)
            s.put('flightFeather',6.76-15*k,-.56,-3,3.38,1.56,14-4*k,bar,MAT.PLUME,0,.14-.67*k,.17)
            s.put('flightFeather',6.76-15*k,-1.02,-6,3.66,1.43,11-3*k,plumage,MAT.PLUME,0,.14-.48*k)
          }
        },.45*(bend-wing)+.16,-.22-.16*wing)
      },.19+.96*wing,.03,-.075),0,0,0,1,1,d)
      s.rod([-3,2,d*2],[-10,4,d*3],1.32,0x58413f,LEATHER,'taper')
      s.rod([-10,4,d*3],[-8,5.1,d*3],.67,deep)
      for(let i=0;i<3;i++){
        s.put('flightFeather',-9,1+i*.85,d*(1+i),2.6,1.22,37-7*i,i===1?quill:plumage,MAT.PLUME,
          -.14+sin(cycle-.9)*.054,-PI/2-d*(.03+.078*i),.06)
      }
    }
  }

  // One hand stays at the suspension point. The weight of the pack lags
  // behind it and the free hand holds a spanner by the forged handle.
  S.form('pithHelmet',[[-12,0,.11,.11],[-11,0,6,6],[-8,0,10,10],[-3,0,12.7,11.8],
    [-1,0,13,12.7],[0,.3,14.5,15],[2,.2,14.6,15.3],[2.5,0,11,11]],16,.85,2)
  S.relief('bootSole',[[-.49,.5],[-.5,-.21],[-.32,-.5],[.04,-.44],[.48,.09],[.49,.49]],.15,.23)
  S.relief('wrenchEnd',[[-.5,.1],[-.46,-.5],[-.18,-.32],[.02,.42],[-.28,.5]],.25,.27)
  function technician(s,t,a){
    const orange=0xeb5a0e,silver=0xadc6ce,pipe=0x12454e
    s.put('pod',0,-3,1,10.5,12,8,orange,LEATHER)
    s.cut(-3,-3,8,19,18,12,0x594126,LEATHER)
    s.rod([-14,-10,10],[9,-10,10],3.86,0x578576,LEATHER,'drum')
    s.put('pod',0,4,0,11.4,3.2,8.24,deep,LEATHER)
    s.cut(0,4,-8,6,5,2,gold,ALLOY)
    s.cut(0,4,-9.2,3.6,2.9,1,deep,METAL)
    for(let d of [-1,1]){
      s.rod([d*8,-11,-4],[d*4,5,-7],1.73,0x6e4126,LEATHER)
      s.cut(d*6,-4,-7,4,2.31,2,silver,ALLOY)
      s.put('pod',9*d,5,-4,3.77,4.4,3.67,0x9b5828,LEATHER)
    }
    s.group(0,-17,0,()=>{
      s.put('pod',0,0,0,11,11.8,10.5,0x0e202b,METAL)
      s.put('pod',0,0,-4,11.5,7.8,8.4,0x748f99,ALLOY)
      s.put('pod',0,0,-5.5,10.4,6.6,8,0x092538,GLASS)
      s.put('pithHelmet',0,-6,0,1,1,1,0xf8940e,ALLOY,0,0,PI/2)
      s.ring(0,-9,0,12.71,.97,deep,METAL,PI/2)
      s.disc(0,-10,-12.6,3.8,3.4,deep,ALLOY)
      s.disc(0,-10,-14.5,2.54,1.3,0xfff9a7,LAMP)
      s.glow(0,-10,-16,9,0xffb72c,.65)
      for(let d of [-1,1]){
        s.disc(12.1*d,0,0,5.5,2.4,pipe,ALLOY,0,PI/2)
        s.disc(13*d,0,0,4.5,1.6,0xffba2c,ALLOY,0,PI/2)
        s.ball(4*d,-.67,-13.3,1.34,.36+2.83*smooth(.15,.31,abs(t-4)),.94,emerald,LAMP)
      }
    },-.09,.18*sin(t*4)-.2,-.13*a)
    // The fingers wrap from behind the hanging vine.
    s.rod([-8,-7,0],[-17,-19,-2],5,orange,LEATHER,'bell')
    s.dot(-17,-19,-2,3.9,pipe,ALLOY)
    s.rod([-17,-19,-2],[-11,-35,0],4.2,0xff921f,ALLOY,'bell')
    s.ball(-11,-36,0,5.92,6,4.6,deep,LEATHER)
    for(let j=-1;j<=1;j++)s.ball(-10.72,-36+j*2.57,-3.14,4.93,1.51,2,0x6b441e,LEATHER)
    const swing=.57+.3*cos(t*6)
    s.group(9,-8,0,()=>{
      s.rod([-1,0,0],[12,8,-3],4.97,orange,LEATHER,'bell')
      s.ball(11.3,8,-3,3.97,3.59,3.82,deep)
      s.rod([12,8,-3],[19,-1,-8],4.62,0xffb71e,ALLOY,'bell')
      s.group(19,-1,-8,()=>{
        s.ball(0,0,1,5.61,5.6,4.93,deep,LEATHER)
        s.rod([0,8,0],[0,-23,0],2.57,silver,ALLOY,'drum')
        s.rod([0,-7,0],[0,-19,0],1.92,pipe,ALLOY)
        s.ring(0,10,0,3.34,1.65,silver,ALLOY)
        s.put('labrum',0,-23,0,14,7,5,silver,ALLOY)
        for(let d of [-1,1])s.put('wrenchEnd',d*3.5,-27,0,-d*9,11,6,silver,ALLOY)
        s.flare(7,-30,-4,11,0xffffcc,.55+.43*sin(t*11))
        for(let j=-1;j<=1;j++)s.ball(0,j*2.51,-3.51,4.45,1.44,2.19,0x855725,LEATHER)
      },0,0,.31+.39*cos(t*4.5))
    },0,0,-swing)
    for(let d of [-1,1]){
      const k=.53*sin(3.3*t)*d
      s.group(d*5.1,6,1,()=>{
        s.rod([0,-2,0],[0,12,-1],5.4,pipe,LEATHER,'bell')
        s.put('pod',0,11,-3,4.3,4.2,4.7,0x365a61,ALLOY)
        s.group(0,11,0,()=>{
          s.rod([0,0,0],[0,12,1],4.3,deep,LEATHER)
          s.put('bootSole',1.8,12,-1,14,10,11,0x934821,LEATHER)
          s.cut(2,16.34,-1,14.5,2.86,11.3,deep,METAL)
          s.cut(0,9,-6.1,6.7,2.6,2,gold,GOLD)
        },0,0,-.23+.42*cos(3.3*t)*d)
      },.14*d,.12*d,-d*.31+k)
    }
  }
  function mechanic(s,w){
    const {egg:e}=w
    if(e<0||e>5.9)return
    const approach=smooth(.88,0,e)+smooth(5.02,5.9,e)
    const a=1.34*cos(e*tau/5.9)+.33*approach
    // The low sun can throw a shadow of the vine onto the water before
    // it enters the frame. Clear the light's view during the high return.
    const away=smooth(.4,0,e)+smooth(5.5,5.9,e)
    s.at(320-166*approach,-229-244*away,214,()=>s.group(0,0,0,()=>{
      s.rod([0,0,0],[0,361,0],2.71,0x754421,MAT.CABLE,'drum')
      for(let y=0;y<2;y++)s.rod([0,327+24*y,0],[0,337+24*y,0],3.36,0x635024,WOOD,'bell')
      for(let i=0;i<17;i++){
        const d=i%2===0?-1:1
        s.put('frond',0,144+i*11,0,d*(13+hash(i)*6),9,5.3,0x67a223,MAT.FROND,-1,0,d*(.42+.21*cos(e*4+i)))
      }
      s.group(0,344,0,()=>s.group(11,36,0,()=>technician(s,e,a)),0,.18,-.48*a+.17*sin(e*3.17))
    },0,0,a))
  }
  S.scenes[3]=(s,w)=>{
    const {t}=w
    w.lighting(0xffdebb,0x6a7bb0,0x2d566a,0x408cbd,.00035,[.89,-.74,-.34],[414-w.pan*.092,49+w.air*.14],.22)
    landscape(s,w);giant(s,w)
    if(w.reveal>0)offering(s,w)
    for(let i=0;i<3;i++){
      const x=mod(137+t*77-i*81,1194)-127
      // Keep the entire flock in front of the guardian, even on a bank.
      // Split around the offering in projection as the hand comes up.
      const around=smooth(219,401,x)*smooth(656,475,x)*w.reveal
      const y=mix(78+27*sin(t*1.37+i)+i*24,i===0?32:139+i*17,around)
      s.at(x,y,175-i*33,()=>parrot(s,t+i*.81,i),.72+i*.18,.09*sin(t+i),.13*cos(t+i),.21*cos(t*1.37+i))
    }
    mechanic(s,w)
    for(let j=0;j<43;j++){
      const a=mod(hash(j+7)+t*(.048+.077*hash(j)),1),x=mod(hash(j+27)*850+t*44,873)-117
      s.at(x,355*a,121+hash(j)*511,()=>s.light(0,0,0,3.1,1.88,0xdbff36,.58,sin(t*4+j),5,j))
    }
  }
})(globalThis.Riot.Sets)
