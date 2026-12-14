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
    }
    s.cut(0,-4,141,1700,7,14,rail,METAL)
    for(const y of [-15,-29,-44])s.rod([-770,y,140],[770,y,140],y===-44?2.7:1.25,rail,METAL)
    s.box(0,-45.75,138.8,1660,.55,1.6,0xffdf9a,GOLD)
    for(let i=-8;i<=8;i++){
      const x=89*i
      s.cut(x,-22,141,5,46,8,0x27243e,METAL)
      s.cut(x,-6,140,11,12,11,0x484659,METAL)
      s.cut(x,-43,139,8,9,9,iron,METAL)
      if(i%2!==0){
        s.disc(x,-43,134,5.5,2,bronze,GOLD)
        s.ring(x,-43,132.7,3.8,.87,black)
        s.dot(x,-43,132.7,2.8,0xffda90,LAMP)
        s.flare(x,-43,128,24,0xffa542,.23+q*.68)
      }
    }
  }
  function shrine(s,w){
    s.box(0,.8,-7,1580,5,323,0x543348,PLANK)
    for(let i=-11;i<=11;i++){
      const x=i*66
      for(const z of [-116,-111,98])s.cut(x,-1.85,z,65,.7,3,bronze,GOLD)
      s.box(x,-2.1,121,65,1,26,0x421834,WOOD)
      s.box(x,-2.8,119,44,.4,6,0x29162c,GRATE)
      for(let d of [-1,1])s.dot(x+28*d,-2.9,120,1.35,brass,GOLD)
    }
    for(const z of [138,143]){
      for(const y of [-14,-33,-49])s.cut(0,y,z,1710,y===-49?6:4,7,0xba222e,WOOD)
    }
    s.cut(0,-52.2,140,1680,1.9,12,0x2c1837,WOOD)
    s.cut(0,-50.9,133.5,1680,.7,1,brass,GOLD)
    for(let i=-8;i<=8;i++){
      const x=i*92+46
      for(let j=-1;j<=1;j++)s.box(x+j*23,-23,141,3,44,5,0x98212d,WOOD)
      s.cut(x,-29,139,11,60,12,0x97142a,WOOD)
      s.cut(x,-5,139,16,10,16,0x261837,METAL)
      s.cut(x,-53.5,139,16,5,16,0x411833,METAL)
      s.disc(x,-58,139,6.1,5,bronze,0,PI/2)
      s.ball(x,-63,139,5,5.5,5,0xffbf53,GOLD)
      s.rod([x,-66,139],[x,-72,139],3.25,brass,GOLD,'tip')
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
      }
    }
  }
  function temple(s,w){
    for(let j=-3;j<=3;j++)for(let i=-6;i<=6;i++){
      const x=109*i+(j%2)*44,z=j*51,id=i+17*j
      const color=tint(0x46523a,0xbeb168,hash(id)*.65+.19)
      s.cut(x,6,z,108.8,13.2,51,color,ROCK,0,0,0,id)
      if(j===2||j===-2){
        s.cut(x,-.5,z,107,1.45,9,0x775626,GOLD)
        s.cut(x,-1.32,z,100,1.11,5,0x274636,ROCK)
        for(let k=-3;k<=3;k++)s.put('diamond',x+13*k,-1.9,z,7,5,.8,0xe6aa41,GOLD,PI/2)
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
    }
    for(const r of [64,80]){
      s.ring(0,-.85,0,r,1.21,0xb68e39,GOLD,PI/2)
      s.ring(0,-1.08,0,r+3,.85,0x16483b,METAL,PI/2)
    }
    for(let i=0;i<22;i++){
      const a=i*tau/22
      s.put('diamond',73*cos(a),-1.22,73*sin(a),13,10,1,0xe5b14d,GOLD,PI/2,-a)
    }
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
      }
      if(!(i%2))continue
      s.cut(x,-26,137,13,54,16,0x562738,WOOD)
      s.cut(x,-31,128,9,35,4,gold,GOLD)
      s.put('diamond',x,-33,125,6,18,3,0x2bffd8,GEM)
      for(const y of [-11,-49])s.cut(x,y,137,19,5,20,brass,GOLD)
      s.disc(x,-57,137,7.6,14,0x682639,METAL,PI/2)
      s.ball(x,-68,137,10,11,10,brass,GOLD)
      s.ring(x,-68,137,13,.96,0xffec9a,GOLD,.4,Math.cos(w.t+i),w.t+i)
      s.glow(x,-70,122,21,0xffce4b,.35+.11*sin(i+w.t))
    }
    for(const d of [-1,1]){
      s.cut(0,-.55,d*94,1720,2,28,0x5d2230,WOOD)
      for(const z of [79,85,105,110])s.box(0,-2,d*z,1750,1.2,2.8,gold,GOLD)
    }
    for(let i=-4;i<=4;i++){
      for(const x of [-7,0,7])s.box(i*207+x,-1,0,2,2.7,149,gold,GOLD)
    }
  }
  function traveling(s,w){
    const d=w.s,l=d===5,f=d===6,o=d===7,t=w.t
    const top=covers[d],lip=borders[d]
    s.box(0,6,-4,1664,12,288,top,DECK)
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
        if(!f){
          s.cut(x,-4,z,74,1.1,2.83,lip,LAMP)
          s.light(x,-6,z-4,52,3,lip,.36+.18*sin(2.61*t+k*42))
          for(let n of [-1,1]){
            s.box(x+n*46,-4,z,8,2,21,0x777487,METAL)
            s.dot(x+n*46,-5,z,1.58,0xd7c593,METAL)
          }
        }
        if(f||l){
          s.box(x,-.5,side*53,42,2,17,0x171836,GRATE)
          for(let j=-4;j<=4;j++)s.box(x+j*4,-1.61,side*53,1,1.1,13,lip,LAMP,0,0,0,.87)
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
      s.cut(x,8,front-18,77,12,3,black,GRATE)
      for(const y of [5,11])s.box(x,y,front-19.5,65,1.6,1.4,lip,LAMP,0,0,0,.82)
      for(let side of [-1,1])s.disc(x+side*46,8,front-19,3.5,3.5,bronze,GOLD)
      if(i%2===0||d===4)continue
      const r=o?1:f?.8:1.16
      s.group(x,-4,136,()=>{
        s.cut(0,-1,0,40,9,20,top,METAL)
        s.cut(0,-6,0,26,9,16,iron,METAL)
        s.cut(0,-11,0,18,5,15,black,METAL)
        for(let j=-1;j<=1;j++)s.box(j*5,-11,-8,3.24,3.2,2,lip,LAMP)
        s.flare(0,-11,-12,20,lip,.66)
        s.light(0,-30,4,23,30,lip,.14+.06*sin(t+i),PI,2)
      },0,0,0,r)
    }
    if(o){
      for(const r of [71,75,96,103])s.ring(0,-.2,0,r,.85,r>72?0x99acc1:0x49cfff,r===71?LAMP:METAL,PI/2)
      for(let i=0;i<16;i++){
        const a=i*tau/16
        s.box(86*cos(a),-.48,86*sin(a),12,.8,i%4?1.8:5,0x9aa8ca,METAL,0,-a)
      }
    }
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
