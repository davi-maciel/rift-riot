// Geometry in the players' coordinate system. Receding seams, sleepers
// and fittings share the same zoom and movement as the contact shadows.
'use strict'
;((S)=>{
  const {MAT,tint,shade,hash,mod,tau,mix,smooth}=S
  const {METAL,GOLD,LAMP,WOOD,TILE,ROCK,GRATE,STRIPE,DECK,PLANK,GEM,GLASS}=MAT
  const {cos,sin,PI,abs,min,max}=Math
  const bronze=0xba7534,brass=0xffc451,black=0x131127,iron=0x484563
  const covers=[0x52506a,0x403050,0x213259,0x737766,0x16616b,0x244569,0x493440,0x3d4266]
  const borders=[0xffbb48,0x89222d,0xf05892,0x8d814e,0xe4a956,0x23d4ef,0xe7832e,0x5994db]
  function skyline(s,w){
    const q=w.change,rail=tint(0x60516a,0x213154,q)
    s.box(0,.5,-3,1660,5,330,tint(0x875c62,0x333967,q),TILE)
    for(const z of [127,101,-102,-112,-132]){
      s.box(0,-2.06,z,1600,.3,z===101?7:2,z===101?0xf9b844:bronze,z===101?STRIPE:GOLD)
    }
    for(let i=-12;i<=12;i++){
      const x=50*i
      s.box(x,-2.12,-82,29,.35,4,0xcfaf92)
      s.cut(x,-2.4,84,39,1.1,5,0x413041,GRATE)
      s.box(x,-2.6,113,47,1.4,7,0xdf9b39,GOLD)
      for(let j=-4;j<=4;j++)s.dot(x+j*4.4,-3.35,113,1,0xfbbf3e)
      // The near inspection row is visible in jump and wall cameras.
      s.cut(x,-2.61,-119,39,.89,7.12,rail,GRATE)
      for(let d of [-1,1]){
        s.cut(x+d*21.5,-2.63,-119,2.6,1.1,11.2,bronze,MAT.ALLOY)
        s.put('bar',x+d*21.5,-3.2,-119,.85,.85,.89,brass,GOLD,PI/2)
      }
      s.box(x,6,-166,49,12,8,rail,METAL)
      s.box(x,4,-170.5,39,4.72,2,black,GRATE)
      s.box(x,4,-171.4,26,1.1,1.31,brass,LAMP)
    }
    s.cut(0,-4,141,1700,7,14,rail,METAL)
    for(const y of [-15,-29,-44])s.rod([-770,y,140],[770,y,140],y===-44?2.7:1.25,rail,METAL)
    s.box(0,-45.75,138.8,1660,.55,1.6,0xffdf9a,GOLD)
    for(let i=-8;i<=8;i++){
      const x=89*i
      s.cut(x,-22,141,5,46,8,0x27243e,METAL)
      s.cut(x,-6,140,11,12,11,0x484659,METAL)
      s.cut(x,-43,139,8,9,9,iron,METAL)
      s.disc(x,-12,141,4.82,3.15,bronze,GOLD,PI/2)
      s.cut(x,-2.7,141,19,5,17,0x352c43,MAT.ALLOY)
      for(let d of [-1,1]){
        s.put('bar',x+6*d,-5.6,136,1.37,1.37,2.44,brass,GOLD,PI/2)
        s.rod([x,-16,141],[x+d*14,-5,141],1.39,rail,METAL)
        s.disc(x,-22+7*d,141,3.63,3.81,bronze,METAL,PI/2)
      }
      if(i%2!==0){
        s.disc(x,-43,134,5.5,2,bronze,GOLD)
        s.ring(x,-43,132.7,3.8,.87,black)
        s.ring(x,-43,133,4.85,.68,brass,GOLD)
        s.dot(x,-43,132.7,2.8,0xffda90,LAMP)
        s.flare(x,-43,128,24,0xffa542,.23+q*.68)
      }
    }
  }
  S.lathe('giboshi',[[0,4.31],[1,6.23],[3,5.37],[4,3.96],[6,4.82],[7,5.34],
    [9,5.23],[11,4.1],[13.5,1.54],[17,.13]],14)
  // Flared caps over the rail span. The western cap has extra depth for
  // the turning step. The red uprights remain in their original sockets.
  S.relief('perch',[[-.5,-.32],[-.32,-.5],[.32,-.5],[.5,-.32],
    [.5,.32],[.32,.5],[-.32,.5],[-.5,.32]],.06,.21,.92)
  function perch(s,x){
    const depth=x<0?51:23
    for(let d of [-1,1]){
      s.rod([x,-48,139],[x+21*d,-51,139],2.17,0x872135,WOOD)
      s.cut(x+17*d,-48,138,9,5.6,14,0x872136,WOOD)
      s.put('diamond',x+17*d,-48,130,4.8,3.8,1.8,brass,GOLD)
    }
    s.put('perch',x,-50.41,139,50,depth*.87,3.42,0x78142c,WOOD,-PI/2)
    s.put('perch',x,-51.89,139,53,depth,.97,brass,GOLD,-PI/2)
    s.put('perch',x,-52.69,139,54,depth+1,1.12,0x2f1935,MAT.ALLOY,-PI/2)
    for(let d of [-1,1])s.put('diamond',x+23*d,-53.27,139,3.62,6.6,.37,brass,GOLD,PI/2)
  }
  function shrine(s,w){
    s.box(0,.8,-7,1580,5,323,0x543348,PLANK)
    for(let i=-11;i<=11;i++){
      const x=i*66
      for(const z of [-116,-111,98])s.cut(x,-1.85,z,65,.7,3,bronze,GOLD)
      s.box(x,-2.1,121,65,1,26,0x421834,WOOD)
      for(const d of [-1,1]){
        const z=d*89
        s.cut(x,-1.94,z,65,.88,11,0x361629,WOOD)
        for(let j=-2;j<=2;j++)s.put('diamond',x+j*12,-2.56,z,10,6,.66,0xab6443,MAT.ALLOY,PI/2)
      }
      s.box(x,-2.8,119,44,.4,6,0x29162c,GRATE)
      for(let d of [-1,1])s.dot(x+28*d,-2.9,120,1.35,brass,GOLD)
    }
    for(const z of [138,143]){
      for(const y of [-14,-33,-49])s.cut(0,y,z,1710,y===-49?6:4,7,0xba222e,WOOD)
    }
    s.cut(0,-52.2,140,1680,1.9,12,0x2c1837,WOOD)
    s.cut(0,-50.9,133.5,1680,.7,1,brass,GOLD)
    for(const x of [-92,92,184])perch(s,x)
    for(let i=-8;i<=8;i++){
      const x=i*92+46
      for(let j=-1;j<=1;j++)s.box(x+j*23,-23,141,3,44,5,0x98212d,WOOD)
      s.cut(x,-29,139,11,60,12,0x97142a,WOOD)
      s.cut(x,-5,139,16,10,16,0x261837,METAL)
      s.cut(x,-53.5,139,16,5,16,0x411833,METAL)
      s.put('giboshi',x,-56,139,1,1,1,0xffbf53,MAT.ALLOY,PI/2)
      for(let y of [-14,-48])s.cut(x,y,139,13.6,3.1,14,0x522039,METAL)
      for(let k of [-1,1]){
        s.rod([x+k*7,-13,137],[x+k*17,-32,137],1.38,0x861527,WOOD)
        s.put('diamond',x+k*21,-24,137,5.13,11,2.52,bronze,MAT.ALLOY)
      }
      s.disc(x,-36,132.5,3.56,1.75,brass,GOLD)
      s.dot(x,-36,131,1.7,0xff7936,LAMP)
      s.glow(x,-65,127,14,0xff762d,.36+.2*sin(w.t*3+i))
    }
  }
  function street(s,w){
    const night=1-w.params.illumination[2]*.91
    s.box(0,2,0,1700,5,350,0x22203a,TILE)
    for(const z of [143,119,-108,-130]){
      s.cut(0,-.64,z,1700,1.1,7,0x262035,GRATE)
      s.box(0,-1.3,z-4,1700,.3,1.6,0x93849d,METAL)
    }
    for(let i=-9;i<=9;i++){
      const x=76*i
      s.cut(x,-3,161,74,7,25,0x484058,ROCK)
      for(let j of [-1,1]){
        s.put('bar',x+j*32,-6.37,162,1.62,1.62,1.41,iron,METAL,PI/2)
        s.cut(x+j*31,-1.32,114,9,1.24,7,iron,METAL)
        s.cut(x+j*31,-2.06,114,6,1.2,3,shade(0xffdd7d,night),LAMP)
      }
      s.box(x,-.61,87,48,.3,2.8,0xb6a192)
      s.box(x,-.65,-92,68,.4,4,0xd19b38)
      s.box(x,-.69,-80,68,.5,1.5,0xd19b38)
      const red=i%4===0||i%4===1
      for(const z of [101,-117]){
        const col=red?0xff1763:0x1edaeb
        s.cut(x,-1.01,z,34,.94,3,shade(col,.92*night),LAMP)
        s.light(x,-2.6,z-8,41,5,col,night*.62)
      }
      s.box(x,-6.2,162,55,1,5,0x231d34,GRATE)
      if(i%3){
        for(let j=-3;j<=3;j++)s.box(x+j*7,-.9,134,3.5,.87,11,0xab6093,0,0,.29)
      }else{
        s.disc(x,-.8,13,20,.98,0x2e2b39,GRATE,PI/2)
        s.ring(x,-1.25,13,19.3,1,0x6a4d56,METAL,PI/2)
        s.ring(x,-1.42,13,14.7,.76,iron,METAL,PI/2)
        for(let k=0;k<8;k++){
          const a=k*tau/8
          s.put('bar',x+17*cos(a),-1.27,13+17*sin(a),1.16,1.16,.98,bronze,MAT.ALLOY,PI/2)
        }
        s.put('lozenge',x,-1.59,13,21,25,1.03,iron,DECK,PI/2)
        s.put('lozenge',x,-1.92,13,13,17,1.04,black,GRATE,PI/2)
        for(let d of [-1,1])s.cut(x+2*d,-2.47,13,1.25,.8,7,iron,METAL,0,.29)
      }
      s.cut(x,7,-175,74,15,4,iron,METAL)
      s.cut(x,5,-177,68,4.5,2,black,GRATE)
      s.cut(x,6,-178,42,1.45,2,shade(red?0xff1763:0x1edaeb,night),LAMP)
    }
  }
  function temple(s,w){
    const awaken=smooth(15.6,19.1,w.age)
    s.box(0,17,0,1580,24,362,0x2a2f22,ROCK)
    for(let j=-3;j<=3;j++)for(let i=-6;i<=6;i++){
      const x=109*i+(j%2)*44,z=j*51,id=i+17*j
      const color=tint(0x46523a,0xbeb168,hash(id)*.65+.19)
      s.cut(x,6,z,108.8,13.2,51,color,ROCK,0,0,0,id)
      if(j===2||j===-2){
        s.cut(x,-.5,z,107,1.45,9,0x775626,GOLD)
        s.cut(x,-1.32,z,100,1.11,5,0x274636,ROCK)
        for(let k=-3;k<=3;k++)s.put('diamond',x+13*k,-1.9,z,7,5,.8,0xe6aa41,GOLD,PI/2)
        for(let d of [-1,1])s.cut(x,-1,z+8*d,106,.65,1.3,0xa97631,MAT.ALLOY)
      }
      if(j===3){
        for(let k=-3;k<=3;k++){
          const r=hash(id*72+k*29)
          s.put('bush',x+14*k,-1,z+1,12+r*7,1+r*5,16+r*4,tint(0x14522d,0x72ab23,r),MAT.LEAF)
          for(let a=0;a<3;a++){
            const h=6+9*hash(id*41+k*5+a)
            s.rod([x+14*k,1,z],[x+14*k+7*cos(id+k+a*2)+2*sin(w.t*1.32+id),-h,z+h*.5],1.6,0x638820,MAT.LEAF,'tip')
          }
        }
      }
      if(j===-3){
        s.cut(x,9,z-25,107,17,5,0x82734c,MAT.BASALT)
        s.cut(x,8,z-28,101,12,2,0x143736,METAL)
        for(let k=-3;k<=3;k++)s.put('lozenge',x+k*14,8,z-30,12,10,2,k%2?brass:0x18806c,k%2?GOLD:MAT.INLAY)
      }
    }
    for(const r of [27,58,64,80]){
      s.ring(0,-.85,0,r,1.21,0xb68e39,GOLD,PI/2)
      s.ring(0,-1.08,0,r+3,.85,0x16483b,METAL,PI/2)
    }
    for(let i=0;i<24;i++){
      const a=i*tau/24,major=i%3===0
      s.put('lozenge',73*cos(a),-1.22,73*sin(a),13,major?16:10,1.64,0xe5b14d,GOLD,PI/2,-a)
      if(major)s.put('diamond',73*cos(a),-2.13,73*sin(a),8,9,.47,0x18725a,MAT.INLAY,PI/2,-a)
      s.put('lozenge',44*cos(a),-1.26,44*sin(a),i%2?14:23,9,1.56,i%2?0x806337:0x13463f,i%2?GOLD:MAT.INLAY,PI/2,-a)
      const pulse=awaken*(.74+.26*sin(w.t*1.82+a))
      if(i%2===0)s.put('diamond',44*cos(a),-2.12,44*sin(a),14,4,.46,tint(0x0d3a33,0x3dd19c,pulse),MAT.INLAY,PI/2,-a)
    }
    s.disc(0,-1.29,0,26,.94,0x453e30,MAT.BASALT,PI/2)
    s.put('lozenge',0,-1.98,0,35,53,1.52,bronze,GOLD,PI/2)
    s.put('lozenge',0,-2.28,0,23,39,1.74,tint(0x134638,0x26a787,awaken),MAT.INLAY,PI/2)
    s.put('lozenge',0,-2.96,0,11,24,1.46,brass,GOLD,PI/2)
  }
  function express(s,w){
    const gold=0xc69144
    s.cut(0,-7,141,1680,16,13,0x401827,WOOD)
    for(const y of [-15,-27,-43])s.rod([-800,y,140],[800,y,140],y===-43?2.4:1.13,gold,GOLD)
    for(let i=-7;i<=7;i++){
      const x=i*128
      for(const d of [-1,1]){
        s.rod([x,-42,140],[x+d*32,-16,140],1.5,bronze,GOLD)
        s.rod([x+d*32,-16,140],[x+d*64,-42,140],1.5,bronze,GOLD)
        s.ring(x+d*32,-29,140,8.2,1,brass,GOLD)
        for(const sign of [-1,1])s.put('diamond',x+d*32+sign*7.7,-29,139,2.8,8.31,2,gold,GOLD)
      }
      if(!(i%2))continue
      s.cut(x,-26,137,13,54,16,0x562738,WOOD)
      s.cut(x,-31,128,9,35,4,gold,GOLD)
      s.put('diamond',x,-33,125,6,18,3,0x2bffd8,GEM)
      for(const y of [-11,-49])s.cut(x,y,137,19,5,20,brass,GOLD)
      s.disc(x,-57,137,7.6,14,0x682639,METAL,PI/2)
      s.put('orb',x,-68,137,9.46,10.17,9.46,brass,MAT.ALLOY)
      s.ring(x,-68,137,12.81,1.24,0xffec9a,GOLD,.4,Math.cos(w.t+i),w.t+i)
      s.ring(x,-68,137,10.42,.68,bronze,GOLD,-.85,.12)
      s.disc(x,-55,137,10.35,3.71,bronze,GOLD,PI/2)
      s.put('jewel',x,-79,137,2.8,4.31,2.81,0x61e8ff,GEM)
      s.glow(x,-70,122,21,0xffce4b,.35+.11*sin(i+w.t))
    }
    for(const d of [-1,1]){
      s.cut(0,-.55,d*94,1720,2,28,0x5d2230,WOOD)
      for(const z of [79,85,105,110])s.box(0,-2,d*z,1750,1.2,2.8,gold,GOLD)
      for(let j=-6;j<=6;j++){
        const x=j*102
        s.put('diamond',x,-2.1,95*d,56,15,1,bronze,MAT.ALLOY,PI/2)
        s.put('diamond',x,-2.7,95*d,32,11,1,0x349d92,METAL,PI/2)
        for(const k of [-1,1])s.box(x+k*36,-2.29,d*95,27,1,1.6,gold,GOLD)
      }
    }
    for(let i=-4;i<=4;i++){
      for(const x of [-7,0,7])s.box(i*207+x,-1,0,2,2.7,149,gold,GOLD)
    }
  }
  // Flush fittings occupy the plate thickness. Even the joint covers
  // leave the contact plane and the fighters' foot shadows unobstructed.
  function pressureDeck(s,w){
    const steel=0x446681,blue=0x41e2ec
    s.disc(0,-.32,0,46,.75,0x243451,METAL,PI/2)
    s.disc(0,-.73,0,38,.45,0x294666,DECK,PI/2)
    for(const r of [35,39,44])s.ring(0,-1,0,r,r===39?1.42:.93,r===35?blue:steel,r===35?LAMP:METAL,PI/2,0,0,.52)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      s.put('bar',41*cos(a),-1.24,41*sin(a),1.58,1.58,1.7,0xb99d6a,MAT.ALLOY,PI/2)
      s.cut(30*cos(a),-1.1,30*sin(a),7,.7,j%3===0?3.6:1.5,steel,METAL,0,-a)
    }
    s.put('diamond',0,-1.13,0,20,43,.71,steel,METAL,PI/2)
    s.put('diamond',0,-1.63,0,12,31,.71,0x1d3255,METAL,PI/2)
    s.put('diamond',0,-2.03,0,6,19,.37,blue,LAMP,PI/2,0,0,.64)
    for(let i=-5;i<=5;i++){
      const x=108*i+54
      for(let d of [-1,1]){
        s.cut(x,-1.17,59*d,30,1.91,12,steel,METAL)
        s.cut(x,-1.63,59*d,21,1.94,6,black,GRATE)
        for(let k of [-1,1])s.put('bar',x+12*k,-2.04,59*d,1.11,1.11,1.33,bronze,GOLD,PI/2)
        if(i%2===0)s.box(x,-2.63,59*d,14,.4,1.5,blue,LAMP,0,0,0,.61+.17*sin(w.t*2+i))
      }
    }
  }
  function heatShield(s,w){
    // Segmented heat shields leave expansion gaps either side of the
    // central tread. Use inset wedge locks so the surface stays walkable.
    const steel=0x83727c
    for(let i=-6;i<=6;i++){
      const x=108*i
      s.cut(x,-.51,0,105.7,1.54,73,0x5b4552,DECK)
      for(const d of [-1,1]){
        const h=.39+.19*sin(w.t*2.91+d+i*7)+.33*w.params.illumination[0]
        s.cut(x,-1.11,d*35,101,1.56,3.2,0x633f38,MAT.FOUNDRY)
        s.box(x,-1.91,d*35,64,.59,.93,0xff7631,LAMP,0,0,0,h)
        s.cut(x,-1.34,d*53,49,1.47,22,steel,MAT.FOUNDRY)
        s.cut(x+49*d,-1.08,0,9,1.5,35,0x392a38,MAT.METAL)
        for(const k of [-1,1]){
          s.put('bar',x+47*d,-1.86,k*11,2.22,2.22,1.5,bronze,MAT.ALLOY,PI/2)
          s.cut(x+31*k,-1.13,d*53,12,1.9,20,iron,MAT.METAL,0,-k*.34)
          s.put('bar',x+31*k,-2.06,d*53,2.49,2.49,2.1,steel,MAT.ALLOY,PI/2)
        }
        s.light(x,-4,d*53,31,6,0xff5c12,h*.7)
      }
    }
  }

  S.lathe('padBezel',[[-.11,71],[.53,71],[1.2,72],[1.41,75],[1.14,76],[.43,76.6],[.19,76.6]],96).aperture=71
  S.relief('padWing',[[0,0],[41,-17],[22,2],[3,10]],.074,.23)
  S.relief('flushLock',[[-15,-3],[-10,-7],[8,-7],[14,-4],[14,4],[8,7],[-10,7],[-15,3]],.17,.21)
  function orbitalDeck(s,w){
    const warp=w.warp(),b=w.reveal,steel=0x7c90b1
    const signal=tint(0x42b3ff,0xff8543,b)
    s.put('padBezel',0,0,0,1,1,1,steel,MAT.TITANIUM,PI/2)
    s.put('padBezel',0,0,0,1.32,1.32,1,iron,MAT.TITANIUM,PI/2)
    for(const r of [69,77,96,103])s.ring(0,-.68,0,r,.86,r===69?signal:steel,r===69?LAMP:METAL,PI/2)
    for(let i=0;i<24;i++){
      const a=i*tau/24
      s.group(0,0,0,()=>{
        const main=i%3===0
        s.cut(86,-.77,0,13,1.4,main?8.9:1.93,main?iron:steel,MAT.CERAMIC)
        if(main){
          s.cut(87,-1.21,0,9.33,1.11,4.3,black,GRATE)
          s.cut(86,-1.93,0,7.42,.81,1.93,signal,LAMP,0,0,0,.51+warp*.84+.25*cos(w.t*4-i))
          s.put('bar',98,-1.6,0,2.23,2.23,1.67,brass,GOLD,PI/2)
        }
        s.put('bar',73,-1.21,0,1.37,1.37,1.01,black,METAL,PI/2)
      },0,-a)
    }
    // Etched runway mark in the polished inlay. Low contrast keeps
    // the midline readable through two silhouettes and a combat shadow.
    for(let d of [-1,1]){
      s.put('padWing',9*d,-.51,-9,.98*d,.9,.72,0x7589a7,MAT.TITANIUM,PI/2)
      s.put('padWing',10*d,-.6,3,.63*d,.62,.66,0x52698f,MAT.TITANIUM,PI/2)
      s.put('padWing',9*d,-.59,14,.39*d,.55,.41,brass,GOLD,PI/2)
      for(let i=1;i<=5;i++){
        const x=d*(66+i*99)
        s.box(x,-.59,0,1.52,.84,127,0x26304c,METAL)
        s.box(x+2,-.61,0,1.41,.89,127,steel,METAL)
        for(let k of [-1,1]){
          s.put('flushLock',x,-1,49*k,1,1,1.61,iron,MAT.TITANIUM,PI/2)
          s.put('flushLock',x,-1.81,49*k,.78,.67,1.26,black,GRATE,PI/2)
          s.box(x,-2.31,49*k,8,1.01,1.92,signal,LAMP,0,0,0,.77+warp)
          s.cut(x-49*d,-.77,61*k,42,1.61,7,iron,METAL)
          s.box(x-49*d,-1.62,61*k,34,.84,1.84,signal,LAMP,0,0,0,.51+.31*cos(w.t*4+i*.67)+warp)
          for(let h of [-1,1])s.put('bar',x+10*h,-2.1,49*k,1.46,1.46,1.13,steel,MAT.TITANIUM,PI/2)
        }
      }
    }
    s.put('lozenge',0,-.58,0,21,68,.81,0x3f5279,DECK,PI/2)
    s.put('lozenge',0,-1.13,2,14,47,.61,steel,METAL,PI/2)
  }
  function traveling(s,w){
    const d=w.s,l=d===5,f=d===6,o=d===7,t=w.t
    const top=covers[d],lip=borders[d]
    s.box(0,6,-4,1664,12,288,top,DECK)
    if(l)pressureDeck(s,w)
    if(f)heatShield(s,w)
    for(const side of [-1,1]){
      const z=side>0?115:-106
      s.cut(0,1,z,1676,7,63,black,METAL)
      s.cut(0,-1.9,z+12*side,1676,5,9,iron,METAL)
      for(const k of [-28,24,29]){
        s.box(0,-2.78,z+k*side,1660,1.2,2,k<0?lip:0x8f8e9b,METAL)
      }
      for(let i=-6;i<=6;i++){
        const x=i*108,k=hash(i+32)
        s.cut(x,-3,z,105,2.6,17,0x211d34,GRATE)
        s.cut(x,-3,z-17*side,104,2.1,9,f?0xd57114:0x524760,f?STRIPE:METAL)
        if(f){
          for(let k of [-1,1]){
            s.cut(x+38*k,-4.86,z,9,3,21,iron,MAT.FOUNDRY)
            s.put('bar',x+38*k,-6.51,z,2.49,2.49,2.71,bronze,MAT.ALLOY,PI/2)
            s.box(x+21*k,-4.42,z,19,1.14,2.89,0xff6523,LAMP)
          }
        }else{
          s.cut(x,-4,z,74,1.1,2.83,lip,LAMP)
          s.light(x,-6,z-4,52,3,lip,.36+.18*sin(2.61*t+k*42))
          for(let n of [-1,1]){
            s.box(x+n*46,-4,z,8,2,21,0x777487,METAL)
            s.dot(x+n*46,-5,z,1.58,0xd7c593,METAL)
          }
        }
        if(f||l){
          const h=f?-1.52:-.5
          s.box(x,h,side*53,42,2,17,0x171836,GRATE)
          for(let j=-4;j<=4;j++)s.box(x+j*4,h-1.11,side*53,1,1.1,13,lip,LAMP,0,0,0,.87)
        }
      }
    }
    // A lower lip remains in view when both fighters jump at the far wall.
    const front=-105
    s.cut(0,29,front,1750,57,26,0x18162e,METAL)
    s.cut(0,22,front-15,1750,6,9,top,METAL)
    for(let i=-6;i<=6;i++){
      const x=i*111
      s.cut(x,9,front-14,106,18,8,iron,METAL)
      s.cut(x,24,front-19,83,4.2,6,black,GRATE)
      for(let k of [-1,1]){
        s.cut(x+k*49,18,front-18,9,27,5,top,METAL,.17*k)
        s.put('bar',x+k*46,23,front-22,2,2,3,0xa4a6bd,METAL)
      }
      s.cut(x,8,front-18,77,12,3,black,GRATE)
      for(const y of [5,11])s.box(x,y,front-19.5,65,1.6,1.4,lip,LAMP,0,0,0,.82)
      for(let side of [-1,1])s.disc(x+side*46,8,front-19,3.5,3.5,bronze,GOLD)
      if(i%2===0||d===4)continue
      const r=o?1:f?.8:1.16
      s.group(x,-4,136,()=>{
        s.cut(0,-1,0,40,9,20,top,METAL)
        s.cut(0,-6,0,26,9,16,iron,METAL)
        s.cut(0,-11,0,18,5,15,black,METAL)
        if(l){
          s.put('subBrace',0,-8,-4,10,10,3,iron,METAL,PI/2)
          s.put('oval',0,-15,-3,7.3,3.61,6.73,lip,GLASS)
        }
        if(o){
          s.cut(0,-7,-6,32,6,7,0x8fa3d3,MAT.CERAMIC)
          s.disc(0,-10,-3,8.5,6,iron,MAT.TITANIUM,PI/2)
          s.ring(0,-13,-3,8.5,.89,0x51cbff,LAMP,PI/2)
          s.ball(0,-12,-3,7.83,4.71,7.76,0x568ccc,MAT.LENS)
          for(let d of [-1,1]){
            s.box(9*d,-7,-9.8,9,1.9,1.7,lip,LAMP)
            s.cut(17*d,-1,0,4.33,8,14,bronze,GOLD)
          }
        }
        if(f){
          s.cut(0,-4,-10,21,5,4,brass,STRIPE)
          s.cut(0,-14,-2,18,2,12,0x68546a,MAT.FOUNDRY)
          s.cut(0,-15,-1,11,3,8,black,GRATE)
        }
        for(const d of [-1,1]){
          s.cut(14*d,-5,0,4,12,16,iron,METAL,.24*d)
          s.dot(13*d,-5,-8,1.31,brass,MAT.ALLOY)
        }
        for(let j=-1;j<=1;j++)s.box(j*5,-11,-8,3.24,3.2,2,lip,LAMP)
        s.flare(0,-11,-12,20,lip,.66)
        s.light(0,-30,4,23,30,lip,.14+.06*sin(t+i),PI,2)
      },0,0,0,r)
    }
    if(o)orbitalDeck(s,w)
  }
  S.buildDeck=(s,w)=>{
    s.plane(()=>{
      if(w.s<4)s.box(0,44,-144,1550,74,29,0x28233d,METAL)
      if(w.s<=3)[skyline,shrine,street,temple][w.s](s,w)
      else{
        traveling(s,w)
        if(w.s===4)express(s,w)
      }
    })
  }
})(globalThis.Riot.Sets)
