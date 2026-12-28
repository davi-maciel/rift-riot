// Ward 09 motor pool. Different passenger cells, stance and running gear
// on the chase vehicles, and a pair of independently driven lift fans.
'use strict'
;((S)=>{
  const {MAT,mod,smooth,tau,shade}=S
  const {sin,cos,PI,abs,max}=Math
  const {METAL,GOLD,LAMP,LEATHER,GRATE,LACQUER,RUBBER,ALLOY,WINDSCREEN}=MAT
  const ink=0x090d21,black=0x100d24,steel=0x57698e,silver=0xa5c5cf,red=0xff2449,blue=0x2662ff
  const magenta=0xff1678,lemon=0xffb425,aqua=0x12e7fe,ice=0xc4fbff,amber=0xff7229
  S.lathe('radial',[[-.23,.66],[-.251,.81],[-.21,.921],[-.15,.984],[-.089,1],[.12,1],
    [.19,.968],[.242,.88],[.25,.67],[.13,.61],[-.23,.66]],26)
  S.lathe('rimLip',[[-.17,.21],[-.06,.49],[-.17,.57],[-.29,.63],[-.29,.71],[-.22,.74],[.08,.69],[.1,.12]],22)
  S.relief('spoke',[[.08,-.067],[.62,.012],[.66,.14],[.2,.089]],.2,.26)
  function wheel(s,x,y,z,r,angle,col,bike=false){
    s.group(x,y,z,()=>{
      s.put('radial',0,0,0,1,1,1,0x211d31,RUBBER,0,0,angle)
      s.put('rimLip',0,0,0,1,1,1,0x495275,ALLOY)
      s.disc(0,0,-.1,.53,.12,0x18142e,GRATE)
      s.group(0,0,-.24,()=>{
        const n=bike?5:7
        for(let i=0;i<n;i++){
          const a=tau*i/n
          s.put('spoke',0,0,0,1,1,.057,silver,ALLOY,0,0,a)
          if(!bike)s.put('spoke',0,0,0,.98,-.72,.062,steel,METAL,0,0,a+.36)
        }
        s.disc(0,0,-.06,.24,.14,ink,METAL)
        s.put('lozenge',0,0,-.151,.27,.35,.06,col,LAMP)
      },0,0,angle)
      s.ring(0,0,-.31,.683,.041,col,LAMP)
      s.ring(0,0,-.254,.826,.013,steel,METAL)
      s.cut(.38,-.02,-.18,.173,.39,.086,amber,ALLOY)
    },0,0,0,r)
  }
  S.form('fastback',[[-85,-4,.1,.1],[-82,-3,7,17],[-76,-2,11,20],[-55,-3,13,22],
    [-27,0,12.7,22],[18,1,11,21.8],[50,0,12,22],[73,3.3,8.6,19],[84,5,6,14],[88,6,.1,1]],18,.63,2)
  S.form('interceptor',[[-88,-2,.1,7],[-86,-2,11,18],[-76,-1,13,20],[-47,-1,14,21],
    [31,-1,13,22],[65,0,12,21],[79,0,10.2,19],[82,1,9.7,17],[83,1,1,.1]],18,.48,2)
  S.form('liftCab',[[-72,-4,.1,.1],[-67,-6,14,16],[-52,-7,18,22],[28,-5,18,23],
    [49,-3,15,22],[67,-.4,11,17],[73,1,6,11],[74,1,.2,.3]],18,.52,2)
  S.form('coupeGlass',[[-58,0,.41,.5],[-50,-1,3,9],[-29,-5,9,16],[-16,-7,11,17],
    [5,-7,10,17],[21,-4,7.9,15],[42,.3,.21,.4]],18,.69,2)
  S.form('saloonGlass',[[-55,-2,.11,.1],[-42,-7,8,14],[-27,-10,10.7,17],[3,-10,10.7,17],
    [17,-8,8,16],[37,0,.16,.16]],18,.49,2)
  S.form('taxiGlass',[[-57,-1,.1,.1],[-55,-8,12,16],[-40,-12,15,18],[0,-13,15.75,18],
    [23,-9,12.4,17],[48,0,.2,.1]],18,.53,2)
  S.relief('tailLight',[[-.5,-.22],[.5,-.5],[.36,.5],[-.5,.41]])
  S.relief('bumper',[[-.5,-.48],[.48,-.5],[.43,.35],[.3,.5],[-.41,.38]])
  const arch=Array.from({length:13},(_,i)=>{
    const a=PI*(.88+i/9.68)
    return [17.44*cos(a),17.44*sin(a),0,1.5]
  })
  S.sweep('fender',arch,8,2)
  S.sweep('wheelWell',arch.map(([x,y,z])=>[x*.89,y*.89,z,3.31]),7,2)
  S.foil('splitter',[[-27,-2,.03,.11],[-24,-2,5.21,1.28],[0,0,6.8,1.38],[24,-2,5.21,1.28],[27,-2,.03,.11]],false,9,2)

  function glazing(s,kind,paint){
    const cab=kind===0,patrol=kind===2
    const roof=cab?-41:patrol?-32:-28
    const y=cab?-14:-10
    s.put(['taxiGlass','coupeGlass','saloonGlass'][kind],0,y,0,1,1,1,0x103570,WINDSCREEN)
    const a=cab?-41:patrol?-29:-22,b=cab?9:patrol?9:4
    s.put('pod',(a+b)/2,roof,0,(b-a)/2+4,2.46,14.9,cab?lemon:paint,LACQUER)
    for(let d of [-1,1]){
      const z=16*d
      s.line([[cab?-58:-53,y,z],[a,roof,z*.77],[b,roof,z*.78],[cab?50:39,y+.3,z*.91]],1.59,paint,LACQUER)
      for(let x of cab?[-36,2]:patrol?[-17,6]:[-27]){
        s.rod([x,roof,z*.81],[x+(x<0?-1:6),y+1,z*1.16],1.42,ink,METAL)
      }
      s.line([[cab?-58:-62,y-.4,z],[0,y-1,z*1.18],[41,y,z]],.84,silver,ALLOY)
      s.rod([23,y+1,18*d],[18,y-5,25*d],1.23,black,METAL)
      s.put('pod',16,y-5,d*26,4.74,2.25,2.97,paint,LACQUER)
      s.box(17,y-5,d*28,4.83,.83,1.28,ice,LAMP)
    }
  }
  function bodywork(s,t,patrol,paint,c,brake){
    s.put(patrol?'interceptor':'fastback',0,0,0,1,1,1,paint,LACQUER)
    glazing(s,patrol?2:1,paint)
    s.cut(0,10,0,121,7,38,black,METAL)
    for(let d of [-1,1]){
      const z=22*d
      s.group(0,0,z,()=>{
        for(let k of [-1,1]){
          const x=k*53
          s.put('wheelWell',x,7,1.9*d,1,1,.92,ink,METAL)
          s.put('fender',x,7,2.54*d,1,1,1,patrol?0x264775:0x912e65,LACQUER)
        }
        s.put('bumper',0,8,0,74,11,6,ink,METAL)
        s.cut(-1,11,2.8*d,74,1.81,2,c,LAMP)
        s.rod([27,-9,-1.2*d],[18,9,1*d],.69,ink,METAL)
        if(patrol){
          s.cut(-4,-.97,.12*d,67,13,1.31,0x0f255b,LACQUER)
          s.cut(0,-5,d,68,.97,1,blue,LAMP)
          s.cut(-6,6,d,65,2,1,silver,ALLOY)
          s.put('lozenge',-20,0,1.1*d,11,14,2,0xffae21,GOLD)
          s.put('lozenge',-20,0,2*d,6,9,1,0x273d73,METAL)
          if(d<0)s.text('09',2,.34,-3,11.7,ice,LAMP)
        }else{
          s.put('wing',-7,1,.2*d,67,15,1,0x152452,LACQUER)
          s.line([[-36,5,1*d],[14,1,1.5*d],[38,-5,1*d]],1.18,c,LAMP)
          s.line([[-36,-5.5,1*d],[-11,-.54,1.62*d],[30,5.52,1*d]],.68,aqua,LAMP)
          for(let j=0;j<3;j++)s.cut(-32+j*3,3,2*d,1.52,9,3,ink,GRATE,.41)
        }
        s.cut(-12,-7,0,8.31,1.41,2,silver,ALLOY)
      })
      const y=patrol?-4:1
      s.group(73,y,17.8*d,()=>{
        s.put('tailLight',0,0,0,18,7,4,black,ALLOY)
        for(let j=0;j<2;j++)s.put('tailLight',j*3-.3,2*j-1,2.01*d,13-j*4,1.6,2,ice,LAMP)
        s.flare(3,0,3*d,16,ice,.67)
      },0,.48*d,patrol?0:.2)
      s.put('tailLight',-75,-4,19*d,13,5,4,black,METAL,0,-.37*d)
      for(let j=0;j<3;j++)s.cut(-79+j*3,-4,21*d,1.74,3.77,3,shade(red,.65+max(0,brake)),LAMP,.28)
      s.light(-113,-4,21*d,46,1.77,red,.63)
      s.disc(-81,8,11*d,3,9,steel,ALLOY,0,PI/2)
      s.disc(-85.74,8,11*d,2.03,.64,ink,METAL,0,PI/2)
    }
    s.cut(82,6,0,6,8,31,ink,GRATE)
    s.put('splitter',80,12,0,1,.94,.96,black,ALLOY)
    s.cut(-76,8,0,15,6,43,black,GRATE)
    s.light(93,7,-16,29,6,ice,.31)
    s.illuminate(93,-4,-31,142,ice,.69,.5)
    s.illuminate(-14,15,-41,123,c,.67,.43)
    if(patrol){
      for(let d of [-1,1]){
        s.cut(84,-1,d*11,4,19,4,steel,ALLOY)
        s.rod([-60,-13,d*11],[-66,-38,d*11],.77,ink,METAL,'taper')
      }
      s.cut(-9,-35,0,37,4,13,ink,METAL)
      for(let j of [-1,1]){
        const col=j===1?blue:red,k=sin(t*7.21)*j*.45+.56
        s.cut(-9+j*9,-39,0,14,5,12,shade(col,k),LAMP)
        for(let n of [-1,0,1])s.cut(-9+j*9+n*5,-39,-6,1.07,5,1,ink,METAL)
        s.flare(-9+j*9,-39,-7,23,col,k*.86)
        if(!s.w.low)s.illuminate(-9+j*9,-39,-29,206,col,k,.48)
      }
    }else{
      for(let d of [-1,1]){
        s.rod([-63,-14,14*d],[-71,-22,15*d],1.71,steel,METAL)
        s.put('wing',-71,-22,d*25,15,9,2,paint,LACQUER)
      }
      s.put('splitter',-71,-22,0,1,1,1,c,LACQUER,0,0,.13)
      s.cut(-77,-23,0,2,1,48,c,LAMP)
    }
  }
  function car(s,t,patrol,size,{x,shock,brake}){
    const paint=patrol?0x9abbd9:0x812061,c=patrol?blue:magenta
    const angle=x/(15.6*size)
    for(let d of [-1,1])for(let j of [-1,1]){
      s.group(j*53,7,21.7*d,()=>wheel(s,0,0,0,15.6,angle,c),0,0,0,1,1,-d)
    }
    s.group(0,-.68*shock,0,()=>bodywork(s,t,patrol,paint,c,brake),0,0,.019*brake+.004*shock)
    s.light(0,18,-18,87,6,c,.52)
    for(let j of [-1,1])for(let i=0;i<7;i++){
      const u=mod(x*.011+i*.227,1)
      s.light(j*53-12-33*u,20-11*u*(1-u)*2,-23,7*u,.87+u,ice,.39*sin(u*PI),.26-.71*u)
    }
  }

  function taxi(s,t,{power,trim}){
    s.put('liftCab',0,0,0,1,1,1,lemon,LACQUER)
    glazing(s,0,lemon)
    s.cut(-12,-51,0,39,14,12,black,ALLOY)
    s.cut(-12,-43,0,27,6,9,ink,METAL)
    s.cut(-12,-51,-6,36,12,2,ink,METAL)
    s.group(-12,-51,-7.5,()=>s.text('TAXI',0,0,0,8.76,lemon,LAMP),0,0,0,-1,1,1)
    s.cut(-12,-58,0,32,1.4,11,lemon,LAMP)
    s.cut(-3,-1,-21,93,11,4,ink,LACQUER)
    for(let j=0;j<13;j++)s.box(-24+j*4,j%2?-3:1,-23.33,4,4,1,lemon,METAL)
    s.cut(-4,7,-22,81,1.81,2,aqua,LAMP)
    s.rod([-9,-15,-20],[-10,6,-24],.92,ink,METAL)
    for(let j of [-1,1]){
      s.rod([j*46,3,-13],[j*46,3,-26],7,steel,ALLOY)
      s.group(j*46,4,-26,()=>{
        s.put('rimLip',0,0,0,21,21,24,ink,METAL)
        s.ring(0,0,-4,14,2.54,lemon,LACQUER)
        s.ring(0,0,-6.71,12,.94,aqua,LAMP)
        S.fan(s,(t*12+power)*j,0,0,-6,10.6,0xb095e3,6)
        s.dot(0,0,-7,2.9,steel,ALLOY)
        s.cut(0,15,0,13,4,12,ink,GRATE)
        s.cut(0,17,0,11,2,9,aqua,LAMP)
        s.light(0,29+4*power,-3,11,16+6*power,aqua,.92+.23*power,trim,2)
        s.glow(0,21,-6,13,aqua,.61)
      },.12*j*power,0,trim)
      s.cut(67,-3,j*15,11,6,4,ice,LAMP,.07,.52*j)
      s.cut(-66,-6,j*15,7,12,4,red,LAMP)
    }
    s.flare(70,-3,-19,18,ice,.87)
    s.light(-98,-6,-18,48,2,red,.68)
  }

  S.form('scoot',[[-40,-1,.19,.1],[-37,-2,4.38,5.6],[-23,-3,6.32,9],
    [-6,1,9.1,9.3],[12,3,6.1,7.82],[19,6,1,.5]],14,.63,2)
  S.form('forkFairing',[[-15,2,.5,.1],[-11,0,6,6.1],[-6,0,7,7],[4,1,8.3,8.1],
    [10,0,6.1,7],[15,0,2,2.6]],16,.71,2)
  S.form('courierJacket',[[-14,0,4,4],[-10,0,7,8],[-5,0,8.4,9],[1,0,7.4,7.2],[9,0,6,6],[13,0,5,6]],14,.79,2)
  S.form('visor',[[-8,-1,.26,.19],[-4,0,5,7.4],[4,0,7.4,10.98],[10,0,5.57,9.82],
    [14,1,3.6,4.12],[14.3,1,.26,.31]],16,.72,2)
  S.sweep('exhaust',[[-3,0,-5,1.51],[-11,4,-7,1.37],[-17,3,-9,1.42],[-28,-1,-10,1.98]],8,2)
  S.sweep('scarf',[[0,0,0,2.4],[-7,-2,.7,1.8],[-11,-6,1,2.3],[-21,-11,3,2.24],[-29,-9,4,1.18],[-37,-12,1,.12]],9,3)
  function rider(s,t,h,{check,wind}){
    const purple=0x513eab,cloth=0x201832
    s.group(3,-31+h,0,()=>{
      s.put('courierJacket',0,0,0,1,1,1,purple,LEATHER,0,0,PI/2+.57)
      s.put('pod',-7,8,0,7.1,4,6.46,cloth,LEATHER,0,0,.13)
      s.put('pod',-6,6,-.1,6.7,2.12,7.1,amber,LACQUER,0,0,.26)
      s.rod([6,-12,0],[7,-8,0],5,cloth,LEATHER)
      s.ball(5,-9,0,8.4,3.76,8.17,red,LEATHER,.54)
      s.ball(-.64,-9.4,1,3.8,3.66,3.86,red,LEATHER)
      s.bone(11,t,()=>s.put('scarf',-.7,-9.3,1,.59+.15*wind,.74,.66,red,LEATHER,0,0,-.14*wind))
      s.group(9,-17,0,()=>{
        s.put('sphere',0,0,0,12.3,12.17,11.6,lemon,LACQUER)
        s.put('orb',0,0,-.1,12.47,12.34,2.07,ink,METAL)
        s.put('visor',0,0,0,1,1.14,1.064,ink,METAL)
        s.put('visor',.69,.42,0,1,.97,1.06,0x0c1c37,WINDSCREEN)
        s.put('pod',8,6,0,5.7,3.11,8.37,lemon,LACQUER,0,0,-.4)
        for(let i=-1;i<=1;i++)s.cut(12.5,5+i*1.1,-2.7,2,1.13,5,ink,GRATE,-.18)
        for(let d of [-1,1]){
          s.disc(-4,0,d*11.2,4.38,2.6,ink,METAL)
          s.disc(-4,0,d*12.6,3.41,2.2,amber,ALLOY)
          s.ring(-4,0,d*13.6,2.51,.64,ice,LAMP)
          s.put('lozenge',-4,0,d*13.82,3.14,3.89,1.1,ink,METAL)
          s.put('wing',-10,-4,d*7,8.7,3.61,1.82,lemon,LACQUER,0,-d*.31,.33)
        }
      },0,-.2+.49*check,-.073+.058*check+.042*wind)
      for(let d of [-1,1]){
        const knee=[7,18,d*10.9],heel=[1,30-h,d*11.8]
        s.rod([-7,10,d*4],knee,5.12,cloth,LEATHER,'bell')
        s.dot(...knee,4.12,black,METAL)
        s.rod(knee,heel,4,cloth,LEATHER,'bell')
        s.put('pod',1,28-h,d*12,4.11,5,3.71,0x582334,LEATHER,0,0,.44)
        s.put('pod',4,32-h,d*12,6.7,2.93,4.21,black,METAL)
        s.cut(4,33.5-h,d*12,13,1.54,9,amber,ALLOY)
        s.cut(4,35-h,d*9,9,1.3,11,steel,METAL)
        const elbow=[9,3,d*11],grip=[18,3,d*12]
        s.rod([3,-5,7*d],elbow,4.52,purple,LEATHER,'bell')
        s.put('lozenge',4,-4,d*11,5,7,2,lemon,LACQUER,0,0,-.56)
        s.put('lozenge',4,-4,d*12,2.52,4.11,1,aqua,LAMP,0,0,-.56)
        s.dot(...elbow,3.51,ink,METAL)
        s.rod(elbow,grip,3.36,0x6949b2,LEATHER,'bell')
        s.rod([14,3,d*11.5],[16,3,d*11.69],3,lemon,METAL)
        s.ball(...grip,3.26,3.17,3.29,black,LEATHER)
      }
    })
  }
  function basket(s,t,{check,shock}){
    s.put('pod',-33,-28,0,12.3,10.71,10.56,0xdc4021,LACQUER)
    s.cut(-33,-26,-10.7,22,10,2,0x912c24,LEATHER)
    for(let d of [-1,1]){
      s.cut(-33+d*7,-27,-12,2.42,18,1.43,black,LEATHER)
      s.cut(-33+d*7,-29,-13.13,3.37,3.53,1.21,silver,ALLOY)
    }
    s.cut(-33,-36,0,27,5,23,amber,LACQUER)
    s.cut(-33,-36,-11.7,23,1.67,1.2,lemon,LAMP)
    s.put('lozenge',-33,-26,-12,9,10,2,ice,LAMP)
    s.put('lozenge',-33,-26,-13,4.84,6,2,red,METAL)
    s.group(-33,-37,0,()=>{
      S.cat(s,t,0xffe4c1,false,{turn:-.23+.29*check,hands:[[-6,-1.2,-8],[6,-1.2,-8]]})
      s.ring(0,-5,0,5.23,1.34,aqua,LACQUER,PI/2)
    },0,0,-.054*shock,1.23)
  }
  function courier(s,t,pose){
    const {x,shock,wind}=pose,teal=0x0cb2a6,h=-.77*shock+.41*wind
    for(let d of [-1,1]){
      wheel(s,d*32,0,0,14.47,x/(1.22*14.47),lemon,true)
      s.put('fender',32*d,0,-1,.93,.93,2.74,teal,LACQUER)
      s.rod([32*d,0,-5.7],d<0?[-5,-6,-6]:[21,-28+h,-5.7],2.18,silver,ALLOY)
      s.disc(32*d,0,-6.11,3.21,2.64,black,METAL)
      s.disc(32*d,0,-7.61,1.84,1.69,lemon,GOLD)
      s.rod([21,-28+h,0],[21,-28+h,d*14],1.44,black,METAL)
      s.rod([21,-27+h,10*d],[18,-38+h,11*d],.87,silver,ALLOY)
      s.put('oval',18,-39+h,d*11,3.61,2.65,1.2,ink,LACQUER)
      s.light(32*d-25,12,-4,18,1.6,ice,.37)
    }
    s.group(0,h,0,()=>{
      s.put('scoot',0,-12,0,1,1,1,teal,LACQUER)
      s.put('forkFairing',21,-15,0,1,1,1,0x0de5cb,LACQUER,0,0,-.46-PI/2)
      s.put('pod',-12,-20,0,18,3.88,9,0x391432,LEATHER)
      s.put('pod',-24,-13,-7,11.24,5.8,4,0x167698,ALLOY)
      s.put('exhaust',0,0,0,1,1,1,steel,METAL)
      s.rod([-22,2,-11],[-42,-5,-11],3.16,steel,ALLOY,'drum')
      s.rod([-42,-5,-11],[-44,-5.6,-11],2.95,black,METAL)
      for(let x=-1;x<=1;x++)s.cut(-24+x*3,-13,-11,1.4,6,2,ice,METAL,.36)
      s.cut(-40,-18,0,9,4,14,red,LAMP)
      s.cut(-29,-19,0,34,3,21,ink,ALLOY)
      s.put('oval',24,-25,0,8.4,7.7,7.5,teal,LACQUER)
      s.disc(30,-25,0,6.1,5,ink,ALLOY,0,PI/2)
      s.disc(32,-25,0,5,3,ice,LAMP,0,PI/2)
      s.ball(33,-25,0,2,4.7,4.7,ice,LAMP)
      s.flare(33,-25,-5,14,aqua,.63)
      s.illuminate(33,-24,-18,96,aqua,.69,.43)
      s.glow(-44,-17,-9,11,red,.8)
      basket(s,t,pose)
    })
    rider(s,t,h,pose)
    s.light(-77,-17,-3,44,1.31,red,.56)
  }
  Object.assign(S,{car,taxi,courier})
})(globalThis.Riot.Sets)
