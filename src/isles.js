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
  // Curved leaves with a central vein, serrated margins and a folded tip.
  new S.Model('frond').grid(12,2,(u,v,i)=>{
    const a=(v-.5)*2,k=sin(u*PI)**.69
    return [[u,-.45*sin(u*PI)+.29*u*u+abs(a)*.106,a*k*(i%3===0?.72:1)]]
  },true)
  function palm(s,t,x,y,z,size,seed,n=8){
    s.group(x,y,z,()=>{
      for(let i=0;i<n;i++){
        const a=i*2.4+seed,w=hash(i*32+seed),r=22+22*w
        const c=tint(0x095c29,0x85cd29,hash(i+seed+34))
        s.put('frond',0,0,0,r,22+11*w,3+w*7,c,LEAF,.46*sin(a),a,-.36+w*.71+.091*sin(t*1.43+i+seed),i)
      }
    },0,0,0,size)
  }
  function vine(s,t,a,len,k,seed=0){
    let prev=a
    for(let j=1;j<=10;j++){
      const u=j*.1
      const p=[a[0]+9*sin(j*.82+seed)*u+7*u*u*sin(t*1.1+seed),a[1]+len*u,a[2]-u*6]
      s.rod(prev,p,1.67*k,0x29491c,WOOD)
      const d=j%2?1:-1
      s.ball(p[0]+d*4*k,p[1],p[2]-1,6*k,2.78*k,1.6*k,j%2?0x58a825:0x85ba19,LEAF,d*.74+.18*cos(j+t))
      if(j%5===2)s.dot(p[0],p[1]+2,p[2]-3,2.1*k,j===2?red:0xffac23)
      prev=p
    }
  }
  S.palm=palm;S.vine=vine
  function island(s,w,x,y,z,r,id){
    const {t}=w
    s.at(x,y+3*sin(t*.77+id),z,()=>{
      for(let j=-2;j<=2;j++){
        const k=hash(j+id),x=19*j
        s.put('rock',x,9,0,21,29+k*19,19,tint(0x15363c,0x4f6850,k),ROCK,.1,.31,j*.21,id)
        s.put('bush',x,-16,0,27,15,28,0x489331,LEAF)
        s.rod([x,12,0],[x-4,36+23*k,0],15,0x355646,ROCK,'tip')
      }
      s.rod([1,-14,0],[11,-53,2],3,0x795224,WOOD,'bell')
      palm(s,t,11,-51,2,.97,44)
      if(id%2===0){
        s.cut(-13,-42,4,18,41,19,stone,BRICK)
        s.cut(-13,-59,4,23,5,23,bronze,GOLD)
        s.put('diamond',-13,-44,-6,7,13,3,emerald,GEM)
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
      s.at(320,y,2130-i*431,()=>{
        for(let j=0;j<12;j++){
          const x=j*79-452,r=hash(31*j+7*i)
          const yy=27*sin(x*.016+i*4.8)+22*r+17*Number(abs(x)<67)
          s.put('rock',x,yy+61,0,72,80,52,tint(0x0e5858,0x527458,r),ROCK,.11*r,0,.13,i)
          for(let a=-1;a<=1;a++){
            const k=hash(18*j+i+a*71),l=18+23*k
            s.put('bush',x+a*27,yy-7-12*k,-19,29+12*k,l*.59,27,tint(0x0b3c2e,0x649221,k),LEAF,0,0,.2*a,i*7+j)
            if(k>.45)palm(s,t,x+a*26,yy-27,-31,.43+k*.44,j,5)
          }
          if(j%3===1)S.waterfall(s,t,x+23,yy-11,-54,19,133,0x8dcddd,i+j)
        }
      })
    }
    for(let d of [-1,1])s.at(320+347*d,129,850,()=>s.group(0,0,0,()=>{
      for(let i=0;i<9;i++){
        const xx=i*28,h=i*15+11*hash(i)-94
        s.put('rock',xx,91+h,0,47,101,48,tint(0x203c3d,0x64754c,hash(i)),ROCK,.16,0,.07,i)
        s.put('bush',xx,h,-19,35,19,31,tint(0x024629,0x497c26,hash(i+61)),LEAF,0,i)
        palm(s,t,xx,h-6,-29,.74,i,6)
        if(i%3===1)vine(s,t,[xx,h+6,-36],63,.87,i*3)
        if(i===2||i===3||i===5||i===7){
          const k=i===3||i===2?48:18
          S.waterfall(s,t,xx,h-6,-55,k,106-h,0x449fee,i)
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
      s.rod([-90,-51,0],[104,2,0],14,0x2f211d,WOOD,'taper')
      for(let i=0;i<5;i++){
        palm(s,t,i*28,1+9*sin(i),0,1.48-i*.12,i*22+3)
        if(i<3)vine(s,t,[i*42,8,-7],102-i*36,1.21-i*.14,i*17)
      }
    },1,0,d===1?PI:0)
  }

  prism('chin',[[-.51,-.5],[.51,-.5],[.44,.12],[.21,.5],[-.23,.5],[-.44,.17]],.86)
  prism('brow',[[-.51,.01],[-.45,-.5],[.34,-.38],[.53,.05],[.46,.36],[-.36,.45]],.89)
  function ear(s,w,d){
    s.group(d*68,3,-5,()=>{
      const k=smooth(12.7,15.31,w.age)
      const spin=max(0,w.travel)
      s.disc(0,0,0,43,20,stone,ROCK)
      s.disc(0,0,-12,37,11,deep,ROCK)
      s.ring(0,0,-18,35,4.4,gold,GOLD)
      s.ring(0,0,-18,30,1.4,bronze,METAL)
      s.ring(0,0,-19,21,2,stone,ROCK)
      s.disc(0,0,-22,17,5,jade,GEM)
      s.ring(0,0,-23,14,1.7,gold,GOLD)
      s.dot(0,0,-24,9,tint(0x063554,emerald,k),GEM)
      s.glow(0,0,-36,47,emerald,.53*k)
      for(let j=0;j<14;j++){
        const a=tau*j/14+.57*k+.36*(spin+Math.exp(-spin)-1)
        s.cut(25*cos(a),25*sin(a),-22,6,4,3,j%2?gold:stone,GOLD,a)
      }
      s.rod([0,31,0],[0,78,0],12,stone,ROCK,'bell')
      s.cut(0,65,-10,14,30,6,bronze,GOLD)
      s.put('diamond',0,64,-14,11,24,3,emerald,GEM)
      vine(s,w.t,[0,-32,-18],66,1.11,4+d)
    },0,-d*1.44)
  }
  function face(s,w){
    const {t,age,ending:e}=w
    const awake=smooth(15.7,18.38,age),crown=smooth(13.94,15.66,age)
    const blink=1-smooth(.02,.154,abs(mod(w.travel-7.84,5.7)-.19))
    const power=awake*(1-blink*smooth(18,19,age)),shine=tint(0x112f38,0x35ffd9,power)
    const focus=smooth(.1,1.92,e),lift=smooth(2.54,5.42,e)
    const look=mix(.36+.48*sin(t*.93)+.16*cos(t*1.8),.87-.11*lift,focus)*power
    const gaze=(2.23-3.21*lift)*focus*power
    s.put('pod',0,-5,0,75,96,63,stone,ROCK)
    s.put('pod',0,-26,-26,74,68,51,stone,ROCK,0,0,0,128)
    s.put('chin',0,62,-30,119,88,76,0x706354,ROCK)
    s.cut(0,51,-65,81,24,18,stone,ROCK)
    s.cut(0,68,-74,64,16,20,pale,ROCK)
    s.cut(0,60,-85,64,5.35,3,deep,ROCK)
    s.cut(0,63,-87,22,5.35,4,bronze,GOLD)
    s.cut(0,41,-81,45,12,16,0xa48a6c,ROCK)
    s.put('keystone',0,7,-81,23,67,33,pale,ROCK,-.22,0,PI)
    s.cut(0,29,-90,34,13,22,stone,ROCK)
    s.put('diamond',0,18,-103,8,19,4,gold,GOLD)
    for(let d of [-1,1]){
      s.cut(11*d,34,-99,8,5,4,deep,ROCK)
      s.put('brow',d*37,19,-57,48,41,35,stone,ROCK,0,-d*.36,.33*d,d*61)
      s.cut(d*49,46,-44,16,52,31,bronze,GOLD,-d*.25,-d*.42)
      s.rod([d*48,19,-65],[d*44,61,-59],2,gold,GOLD)
      for(let j=0;j<3;j++)s.put('diamond',d*(51-j*2),26+j*12,-65,8.6,13,6,stone,ROCK)
      s.group(d*34,-5,-70,()=>{
        s.put('pod',0,0,0,23,13,5,deep,ROCK)
        const open=2.4+6*power
        s.ball(0,0,-5,19,open,5,shine,GEM)
        s.ball(look*8,gaze,-9,6,open*.83,3.1,tint(0x35462d,0xd7fffe,power),GEM)
        s.put('brow',0,-7-open,-6,51,20,19,stone,ROCK,.13,0,0,d*7+4)
        s.put('brow',0,6+open,-4,47,13,16,stone,ROCK,.12,0,.1*d,d*3+2)
        s.cut(0,-open-.9,-14,42,1.9,3,bronze,GOLD)
        s.flare(look*5,gaze,-17,43,0x1dffe0,power*.56)
        s.illuminate(look*8,gaze,-21,107,0x15ffdc,.91*power,.66)
        s.light(0,gaze,-19,81,3.31,0x60ffec,power*.41)
      },0,-d*.26,-d*.14)
      ear(s,w,d)
    }
    // Crown blocks, lapidary border and the compass at the brow.
    s.put('pod',0,-56,-29,84,31,56,0x968772,ROCK,0,0,0,77)
    s.put('pod',0,-40,-29,86,4.8,58,bronze,GOLD)
    s.put('pod',0,-65,-26,87,5,61,gold,GOLD)
    for(let i=-6;i<=6;i++){
      const a=i*.21
      const light=smooth(14.67,15.74,age-.18*abs(i))
      s.put('diamond',78*sin(a),-52,-29-58*cos(a),16,16,6,i%2===0?tint(deep,jade,light):bronze,i%2===0?GEM:GOLD,0,-a)
      if(i%2===0)s.glow(78*sin(a),-52,-33-58*cos(a),14,emerald,light*.49)
    }
    s.put('diamond',0,-55,-88,48,69,16,bronze,GOLD)
    s.put('diamond',0,-55,-97,33,50,11,deep,ROCK)
    s.put('diamond',0,-55,-101,22,36,8,tint(deep,emerald,crown),GEM)
    s.glow(0,-55,-106,46,emerald,crown*(.66+.11*sin(t*2.04)))
    for(let j=0;j<10;j++){
      const x=j*14-63,r=hash(j+45)
      s.put('bush',x,-85+6*sin(j*31),-33+26*cos(j*2),22,14+9*r,21,tint(0x135128,0x66ac28,r),LEAF)
      if(j%2===0)palm(s,t,x,-90,-33,1.1+r,j*43)
      if(j<3)vine(s,t,[x-6,-81,-77],67+64*r,.96,j)
    }
    for(let j=0;j<5;j++)palm(s,t,-73,35*j-64,-36,1.13-j*.05,j*18)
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
  function giant(s,w){
    const {t,age,ending:e}=w
    const rise=S.glide(12.48,21.47,age,.36),lift=sin(rise*PI)
    const turn=smooth(.5,2.84,e),watch=turn-smooth(2.84,5.45,e)
    const a=.51*(1-rise)+.046*sin(t*.8)*rise-.04*turn
    const y=202-69*rise+rise*3.7*sin(t*1.09)
    s.at(188+14*rise,y,761,()=>{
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
  function offering(s,w){
    const {t,ending:e}=w
    const raise=S.glide(.21,3.81,e,.35),float=S.glide(3.14,5.52,e,.41)
    const pulse=smooth(2.42,3.61,e),pour=smooth(1.94,2.61,e)*smooth(4.57,3.69,e)
    const x=437+7*sin(t*.7),y=390-216*raise+sin(t*1.1)*3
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
        S.foam(s,t,-62,-3,0,1.06+1.24*pour)
        s.radiance(pour,()=>S.foam(s,t+.6,45,-2,0,2.37))
      })
    },1,0,0,0,.83,.39)
    s.at(x,y,575,()=>{
      s.put('pod',-52,55,0,37,75,39,stone,ROCK,.088,.11,.54)
      s.put('pod',-18,9,0,72,28,41,0x85795d,ROCK,.1,.19,-.17)
      s.put('pod',-23,16,-22,60,18,24,bronze,GOLD,.11,.16,-.17)
      s.put('pod',-29,14,-34,53,12,17,0x82674b,ROCK,.08,.17,-.17)
      for(let i=0;i<4;i++){
        const a=i-1.5,h=sin(t*.78+i),open=smooth(2.37,4.45,e-i*.16)
        s.group(57-i*3,-3,i*22-31,()=>{
          function knuckle(j){
            s.cut(0,0,0,29,19,19,i===1?stone:pale,ROCK,0,0,0,14*i+j)
            s.cut(9,0,0,5,20,20,bronze,GOLD)
            s.cut(-12,0,0,2,17,17,deep,ROCK)
            if(j<2){
              s.group(24,0,0,()=>knuckle(j+1),0,0,-(.089+.33*(1-open))*(1-j*.24))
            }else{
              s.put('pod',13,-5,0,12,9,9,pale,ROCK,0,0,-.57)
              s.put('diamond',13,-13,0,12,15,3,jade,GEM,PI/2)
              drips(s,t,37+i,13,1,-2,pour)
            }
          }
          knuckle(0)
        },0,a*(.21+.067*open),-.41-.11*i+.057*h-.43*(1-open))
      }
      s.group(-69,-8,-25,()=>{
        s.cut(-11,-13,0,31,42,31,stone,ROCK,-.42)
        s.cut(-17,-37,0,33,6,31,bronze,GOLD,-.28)
        s.put('pod',-19,-53,0,14,15,14,pale,ROCK)
        drips(s,t,74,-24,-45,-12,pour)
      },0,0,-.21+.47*smooth(2.69,4.13,e))
      s.ring(-19,9,-53,17,4,gold,GOLD)
      s.disc(-19,9,-51,14,8,jade,GEM)
      s.glow(-19,9,-58,24,emerald,.83*pulse)
    },.94,.21,.06,.19*(1-raise)+.036*cos(t*.7),.83,.45)
    // A solid jewel rides up in the palm. Its rings unlock in sequence
    // before it levitates, and the beam covers only the actual gap.
    s.at(x,y-31-73*float+float*sin(t*2)*3.6,541,()=>{
      s.light(0,21+36*float,0,44,12+36*float,0x5fffcf,.63*float,PI,2)
      s.glow(0,0,20,89,0x0affbe,.62*pulse)
      s.illuminate(0,0,-16,202,emerald,pulse*(1.67+.21*sin(2.7*t)),.93)
      for(let j=0;j<3;j++){
        const open=smooth(2.87,4.92,e-.26*j)
        s.group(0,0,0,()=>{
          const r=mix(23+4*j,32+13*j,open)
          s.ring(0,0,0,r,1.66,j===0?tint(jade,emerald,pulse):gold,j===0?LAMP:GOLD)
          for(let i=0;i<4;i++){
            const a=tau*i/4
            s.put('diamond',r*cos(a),r*sin(a),0,10,15,4,gold,GOLD,0,0,a+PI*.5)
            s.flare(r*cos(a),r*sin(a),-3,11,0xf9ffc7,.93*open)
          }
        },mix(1.42,.68+j*.46+sin(t+j)*.47,open),.57*sin(t*1.39+j)*open,
        j*.71+(1-j*.73)*max(0,e-3-.26*j)*open)
      }
      s.put('jewel',0,0,0,17,33,21,tint(0x064c56,0x06d29e,pulse),GEM,.19,t*1.53,-.11)
      s.flare(1,-11,-22,22,0xbaffde,pulse*(.88+.27*cos(t*2)))
    },1,0,0,0,.83,.45)
  }

  function parrot(s,t,id){
    const c=id===0?0xe92d12:id===1?0xffae18:0x10b495
    s.ball(0,0,0,15,7,6,c)
    s.ball(11,-6,0,8,8,7,c)
    s.ball(17,-5,0,4,4,5,deep)
    for(let d of [-1,1]){
      s.ball(14,-6,d*4.8,4,4,2,0xffefd5)
      s.dot(14,-7,d*6.9,1.73,0x151832)
      s.group(3,-4,d*3,()=>{
        for(let i=0;i<8;i++){
          const k=t*.5+i
          s.ball(-i*2,0,d*(13-i*.29),5,2.1,19-i*.42,i<3?blue:i<6?gold:c,0,-.51*d+.05*sin(k),0)
          s.ball(-i*1.83,-1,d*(6-i*.16),5,2.83,9,i<3?gold:c,0,-.24*d)
        }
      },d*(.29+.91*sin(t*7.43+id)),d*.091)
      s.ball(-19,4,d*2,18,2.47,2.61,blue,-.13)
      s.ball(-21,5,d,21,1.54,1.53,c,-.18)
    }
    s.rod([17,-7,0],[22,1,0],4.3,0xfad09c,0,'tip')
  }
  function mechanic(s,w){
    const {egg:e}=w
    if(e<0||e>5.9)return
    // The overhead trolley carries the swing in from the left so its
    // shadow gets to the deck before the mechanic comes into view.
    const approach=smooth(.88,0,e)+smooth(5.02,5.9,e)
    const a=1.34*cos(e*tau/5.9)+.33*approach
    s.at(320-166*approach,-229,219,()=>s.group(0,0,0,()=>{
      s.rod([0,0,0],[0,382,0],2.5,0x5b4121,WOOD)
      for(let i=0;i<17;i++){
        const d=i%2===0?-1:1
        s.ball(5*d,193+i*10,0,9,3.74,4.13,0x67a223,LEAF,.72*d)
      }
      s.group(0,377,0,()=>{
        s.put('pod',0,0,0,11,12,7,0xc75f20,LEATHER)
        s.ball(0,-17,0,13,12,11,0xffbf21,METAL)
        s.put('pod',1,-16,-6,11,6.8,7,0x042536,GLASS)
        s.cut(1,-16,-13,14,1.61,1.74,emerald,LAMP)
        s.rod([-7,0,0],[-11,-21,-4],5,0xaf4726,0,'bell')
        s.rod([-11,-21,-4],[0,-30,0],4.5,0xdbaf51,METAL,'bell')
        s.dot(0,-30,0,5,0x263941)
        s.rod([7,0,0],[18,4,-7],4,0xad3322)
        const angle=.32+.82*sin(e*5)
        s.group(18,4,-7,()=>{
          s.rod([0,7,0],[0,-23,0],2.35,0xb7bdbd,METAL)
          s.cut(0,-23,0,13,6,4,0x9fc6d8,METAL)
          for(let i of [-1,1])s.cut(6*i,-28,0,4,9,5,0xd4d7da,METAL,.23*i)
          s.dot(0,0,-1,4.9,deep)
          s.flare(5,-29,-4,11,0xffffcc,.7+.3*sin(e*11))
        },0,0,angle)
        for(let d of [-1,1]){
          s.rod([4*d,6,0],[10*d,18+d*4,0],5,0x125c76)
          s.rod([10*d,18+d*4,0],[15*d,28-d*3,-2],4.2,deep)
          s.cut(15*d,27-d*3,-2,11,9,11,gold,METAL)
        }
      },0,.18,-.31*a)
    },0,0,a))
  }
  S.scenes[3]=(s,w)=>{
    const {t}=w
    w.lighting(0xffdebb,0x6a7bb0,0x2d566a,0x408cbd,.00035,[.89,-.74,-.34],[414-w.pan*.092,49+w.air*.14],.22)
    landscape(s,w);giant(s,w)
    if(w.reveal>0)offering(s,w)
    for(let i=0;i<3;i++){
      const x=mod(137+t*77-i*81,1194)-127
      s.at(x,91+28*sin(t*1.37+i)+i*22,304+i*113,()=>parrot(s,t+i*.81,i),.62+i*.194,0,.043*cos(t+i),.23*cos(t*1.37+i))
    }
    mechanic(s,w)
    for(let j=0;j<43;j++){
      const a=mod(hash(j+7)+t*(.048+.077*hash(j)),1),x=mod(hash(j+27)*850+t*44,873)-117
      s.at(x,355*a,121+hash(j)*511,()=>s.light(0,0,0,3.1,1.88,0xdbff36,.58,sin(t*4+j),5,j))
    }
  }
})(globalThis.Riot.Sets)
