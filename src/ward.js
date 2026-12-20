// Sector 09. A rain-slick shopping street lit by bent neon tube, arcades,
// the elevated line and the changing colors of a police pursuit.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft,prism}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,LEATHER,ROOF,CITY,CABIN,BRICK,DECK,GRATE,SIGN,SCREEN,GEM}=MAT
  const ink=0x0b0b28,wall=0x18214b,iron=0x3b426e,dark=0x130c31,red=0xf12645,
    pink=0xff126e,blue=0x3165ff,aqua=0x19faff,lemon=0xffc354,ice=0xa4f6ff
  S.skies[2]=`
    vec3 sky2(vec2 p){
      vec2 q=p+vec2(.073*cam.x,-.06*cam.y);
      float depth=abs(p.x-321.)*.004;
      float k=bell((q.y-226.)*.008)*bell(depth*2.);
      vec3 c=palette(p.y/246.,rgb(0x070822),rgb(0x092552),rgb(0x057998));
      c+=vec3(.17,.58,.67)*k*fbm(q*.019+time*.06);
      float bolt=(1.-reduced)*pow(max(0.,sin(time*.68+3.)),46.)*bell((age-14.)*.11);
      c+=stormBolt(p,274.,bolt);
      c+=vec3(.21,.11,.56)*pow(sat(.5+.5*sin(q.x*.024+q.y*.0012+time*.13)),7.)*.42;
      return c*(1.-.69*illumination.z);
    }
  `
  function blocks(s,w){
    const {t}=w
    for(let side of [-1,1]){
      for(let i=0;i<16;i++){
        const d=i%3,x=320+side*(31+hash(i*34+side)*272-d*4),h=93+hash(i*17+side)*238
        const w=33+hash(i*75+side)*56,k=hash(i*47)
        const c=[aqua,blue,pink][d]
        s.at(x,233,2880-599*d+hash(i+side)*470,()=>{
          s.cut(0,-h*.5,0,w,h,w*.74,tint(0x110f34,0x174070,k),CITY,0,0,0,i*11+side)
          s.box(0,-h*.55,-w*.378,w*.71,h*.87,2,ink,CITY,0,0,0,71+i)
          s.cut(0,-h-4,0,w*.72,17,w*.56,iron,METAL)
          s.box(0,-h-11,0,w*.79,3,w*.61,c,SIGN)
          s.rod([0,-h-12,0],[0,-h-47,0],2.11,wall,METAL,'taper')
          s.dot(0,-h-47,0,1.77,red,SIGN)
          s.glow(0,-h-47,-3,7,red,.53+.27*sin(4*t+i))
          s.cut(w*.2,-h-15,0,9,14,8,iron,GRATE)
          if(i%3===0){
            s.disc(-w*.19,-h-14,0,6.47,9.3,ink,METAL,PI/2)
            s.disc(-w*.19,-h-18.5,0,7.49,1.41,lemon,METAL,PI/2)
          }
          for(let a=0;a<2;a++){
            s.cut(0,-h-29+6*a,0,13-5*a,1.81,1.88,iron,METAL)
            s.dot(-5.68+2*a,-h-29+6*a,0,.91,c,SIGN)
          }
          for(let a of [-1,1]){
            s.box(a*w*.478,-h*.51,-w*.36,2.3,h*.94,3,iron,METAL)
            s.box(a*w*.471,-h*.51,-w*.36-2,.8,h*.94,2,shade(c,.77),SIGN)
          }
          if(i%4===0){
            for(let j=0;j<7;j++){
              const y=-11-j*h*.133,z=-w*.388
              s.rod([-.4*w,y,z],[.4*w,y-h*.13,z],1.16,c,SIGN)
              s.rod([.4*w,y,z],[-.4*w,y-h*.13,z],1.16,c,SIGN)
            }
          }else{
            for(let a=0;a<5;a++){
              const y=-h*(.12+a*.19)
              s.box(0,y,0,w+2,1,w*.78,c,SIGN)
              s.light(0,y,-w*.4,w,7,c,.34)
            }
          }
        },1,0,side*.31)
      }
    }
    for(let i=0;i<9;i++){
      const x=230+i*24,h=41+hash(i)*119,z=3300+hash(i*27)*910
      s.at(x,186,z,()=>{
        s.box(0,-h*.5,0,26,h,12,wall,CITY,0,0,0,i)
        s.box(0,-h*.42,-6.47,1.23,h*.77,1.2,aqua,SIGN)
        s.box(0,-h+3,0,28,2.12,14,blue,SIGN)
        s.rod([0,-h,0],[0,-h-12,0],.91,iron,METAL)
      })
    }
    s.at(320,154+25.8*.46,1158,()=>{
      s.rod([-500,-28.52,0],[500,-28.52,0],.37,iron,METAL)
      for(let d of [-1,1])s.box(0,.66,d*6.81,1284,1.32,1.52,0xaa95aa,METAL)
      s.box(0,4.8,0,1288,7.6,34,wall,METAL)
      s.box(0,8,-18,1250,3,2,ink,GRATE)
      s.box(0,1,-19,1266,1.43,3,aqua,SIGN)
      for(let i=-22;i<=22;i++){
        const x=i*23
        s.box(x,6,-19,16,1.5,2,pink,SIGN)
        s.cut(x,3,-20,3,12,4,iron,METAL)
        if(i%5===3||i%5===-3){
          s.cut(x,40,0,12,78,24,wall,DECK)
          for(let d of [-1,1])s.rod([x,31,-9],[x+26*d,7,-9],3.4,iron,METAL)
          s.cut(x,16,-3,23,5,34,iron,METAL)
          s.rod([x,5,16],[x,-42,16],1.94,iron,METAL)
          s.rod([x,-36,16],[x,-36,-6],1.16,iron,METAL)
          s.rod([x,-36,0],[x,-29,0],1.19,wall,METAL)
        }
      }
    })
    S.train(s,w,mod(t*172+338,1720)-123,154,1158,5,.46,true)
  }
  // Tube paths in sign units, fitted into the brackets on each storefront.
  const kana={
    'ゲ':[[[-6,-7],[-7,-3],[-10,2]],[[-7,-3],[7,-3]],[[2,-3],[1,3],[-2,7],[-5,9]],[[4,-9],[6,-6]],[[8,-10],[10,-7]]],
    'ー':[[[0,-7],[0,7]]],
    'ム':[[[-1,-8],[-4,1],[-8,7],[7,5]],[[3,-1],[9,8]]],
    'ラ':[[[-6,-7],[6,-7]],[[-8,-2],[7,-2],[5,3],[1,7],[-4,9]]],
    'メ':[[[6,-8],[3,0],[-1,5],[-8,9]],[[-5,-4],[2,1],[7,6]]],
    'ン':[[[-7,-6],[-1,-2]],[[-7,7],[-1,6],[5,2],[9,-5]]],
    'カ':[[[-8,-4],[7,-4],[6,7],[2,7]],[[-1,-9],[-2,1],[-7,8]]],
    'オ':[[[-8,-4],[8,-4]],[[2,-9],[2,8],[-2,8]],[[1,-4],[-3,2],[-8,5]]],
    'ケ':[[[-5,-7],[-6,-3],[-9,2]],[[-6,-3],[8,-3]],[[3,-3],[2,3],[-1,7],[-5,9]]]
  }
  // Several strokes meet at the same elbow. Only fit one connector
  // there, even where a vertical tube branches into a horizontal one.
  const connectors=Object.fromEntries(Object.entries(kana).map(([symbol,paths])=>
    [symbol,[...new Map(paths.flat().map(p=>[p.join(','),p])).values()]]))
  function vertical(s,t,x,y,z,name,c,size=1){
    s.group(x,y,z,()=>{
      const h=26*name.length+15
      s.cut(0,0,0,39,h,11,ink,METAL)
      s.cut(0,0,-6.3,35,h-4,4,shade(c,.27),SIGN)
      for(const d of [-1,1]){
        s.box(d*16,0,-9,1.4,h-6,1,c,SIGN)
        s.box(0,d*(h*.5-3),-9,33,1.4,1,c,SIGN)
        for(let j=0;j<10;j++)s.dot(d*18,-h*.425+.093*j*h,-6,1.14,mod(j+(d>0?t:-t)*7,5)<2?lemon:c,SIGN)
      }
      for(let i=0;i<name.length;i++){
        const cy=(i-.5*(name.length-1))*26,cap=tint(c,0xffffff,.55)
        for(const arr of kana[name[i]])s.line(arr.map(([x,y])=>[x,y+cy,-10]),1.25,cap,SIGN)
        for(const [x,y] of connectors[name[i]])s.dot(x,y+cy,-10,1.22,cap,SIGN)
        s.glow(0,cy,-13,44,c,.47)
      }
      s.light(0,0,-13,46,h*.86,c,.48)
    },0,.07,0,size)
  }
  S.lathe('neonBack',[[-5,1],[-5,42],[-4,45],[-7,47],[-6,50],[-3,52],[3,52],[6,49],[6,1]],40)
  function neonBack(s,t,c){
    s.put('neonBack',0,0,0,1,1,1,0x14122f,MAT.LACQUER)
    s.disc(0,0,-6.36,42.7,3.77,0x171330,MAT.LACQUER)
    s.ring(0,0,-8,47,2.11,c,SIGN)
    s.ring(0,0,-7,43,.79,shade(c,.66),SIGN)
    for(let j=0;j<20;j++){
      const a=tau*j/20
      s.dot(50*cos(a),50*sin(a),-6,1.27,j%2?shade(c,.59):aqua,SIGN)
      if(j%5===1)s.cut(49*cos(a),49*sin(a),-2,7,7,14,iron,METAL,a)
    }
    for(let d of [-1,1])s.cut(21*d,0,7,4,102,6,ink,METAL)
  }
  function mascot(s,t){
    const line=(points,c=pink,r=1.74)=>{
      const arr=points.map(([x,y])=>[x,y,-9])
      s.line(arr,r,c,SIGN)
      const loop=arr[0][0]===arr.at(-1)[0]&&arr[0][1]===arr.at(-1)[1]
      for(let i=loop?1:0;i<arr.length;i++)s.dot(...arr[i],r,c,SIGN)
    }
    neonBack(s,t,0xb712cf)
    line([[-31,-9],[-32,-33],[-13,-23],[0,-26],[15,-22],[30,-33],[28,-9],[33,2],[29,18],[20,26],[0,29],[-18,25],[-30,16],[-34,4],[-31,-9]])
    for(let d of [-1,1]){
      const wink=d>0?smooth(.15,.029,abs(mod(t,3.41)-1.71)):0
      line([[19*d,0],[15*d,-5+5*wink],[11*d,-4+4*wink],[8*d,0]],ice,1.94)
      line([[25*d,-16],[25*d,-24],[19*d,-19]],0xff7b79,1.21)
      for(let j=-1;j<=1;j++)line([[21*d,8+j*4],[40*d,8+j*8]],0xff5c94,1.2)
    }
    line([[-9,10],[-5,14],[0,10],[6,14],[10,11]],lemon)
    line([[-3,6],[3,6],[0,9],[-3,6]],pink)
    // A beckoning paw on a small hinge outside the circle.
    s.disc(31,28,-11,6,9,iron,METAL)
    s.ring(31,28,-15,4.7,1,lemon,GOLD)
    s.group(31,28,-15,()=>{
      s.cut(0,-10,0,16,30,7,0x351849)
      s.disc(0,-22,0,11,7,0x190d34,METAL)
      s.ring(0,-22,-5,9,1.86,pink,SIGN)
      s.dot(0,-21,-6,3.5,0xff83aa,SIGN)
      for(let i=-1;i<=1;i++)s.dot(i*4,-26+abs(i),-6,1.54,0xff71c3,SIGN)
      for(let d of [-1,1])s.box(d*8,-4,-6,2,25,2,pink,SIGN)
    },0,0,.51+.38*sin(t*4.14))
    s.cut(0,30,-10,22,3,3,0xce1657,SIGN)
    s.disc(0,34,-11,4,2,lemon,SIGN)
    s.box(0,35,-12.4,6,1.3,1,dark,METAL)
    s.glow(0,0,-16,124,pink,.41)
    s.glow(29,-14,-16,49,pink,.27+.14*sin(t*4))
  }
  function noodle(s,t){
    s.cut(0,0,0,126,58,10.91,0x321133,METAL)
    for(let d of [-1,1])s.box(0,25*d,-6,121,1.83,3,lemon,SIGN)
    s.text('NOODLE',18,0,-6,13.4,pink,SIGN)
    s.put('prow',-38,6,-6,33,12,3,red,SIGN)
    s.cut(-38,13,-8,15,3,3,lemon,SIGN)
    s.line([[-54,1,-8],[-22,1,-8]],1.16,ice,SIGN)
    for(let i=0;i<3;i++){
      const x=-46+i*8,a=sin(t*4+i)*1.9
      s.line([[x,-1,-7],[x+a,-5,-7],[x+3,-9,-7],[x-1+a,-14,-7],[x,-17,-7]],1.24,lemon,SIGN)
    }
    s.glow(-20,0,-9,88,pink,.46)
  }

  // The street level is occupied even in the blackout. Only practical
  // lamps follow the staggered outage, so the counter and stools stay put.
  S.lathe('ramen',[[-3,.02],[-3,3.8],[-2.1,3.88],[-1.9,3.13],[.05,5.55],[2.9,7.21],
    [3.2,7.06],[3.27,6.77],[1.8,6],[.5,5.1],[-.74,3.72],[-1.39,1]],14)
  S.relief('arcadeCab',[[-.49,.5],[-.49,-.44],[-.4,-.5],[.4,-.5],[.49,-.44],[.49,.5]],.1,.09)
  S.sweep('chefCurl',[[3.77,-2,0,1.9],[6.1,-1,0,1.43],[7.76,.3,-.07,1.13],
    [10,.67,.38,.88],[11.19,-.24,.56,.61],[10.93,-1.64,.23,.37],[10.12,-1.8,.1,.11]],9,3)
  // A kitchen small enough to sit on the counter. Both sets of chopsticks
  // lift actual strands out of the soup. The ends share the holding arm's
  // pose so they follow the tips even as the chef looks the other way.
  function noodleChef(s,t){
    const coral=0xff3d2b,apron=0xffefc4
    const beat=t*2.42,turn=.47*sin(beat)
    s.group(0,-37.16,-43,()=>{
      for(const d of [-1,1])for(let j=-1;j<=1;j++){
        s.put('chefCurl',0,0,0,d*(j===0?1.07:.89),1,1,coral,MAT.LACQUER,0,j*.66)
      }
      s.put('pod',0,-1.69,0,5.81,3.04,4.69,coral,MAT.LACQUER)
      s.group(0,-7-.32*cos(beat*2),0,()=>{
        s.ball(0,0,0,7.82,7.59,6.8,coral,MAT.LACQUER)
        s.disc(0,-3.72,0,7.52,2.64,apron,LEATHER,PI/2)
        s.ball(0,-3.66,-7.46,.99,1.17,.46,red)
        s.rod([5.7,-3.73,1.8],[10,-6.5,2],1.55,apron,MAT.SILK,'tip')
        s.rod([5.7,-3.73,1.8],[11,-3.48+sin(beat),2],1.52,apron,MAT.SILK,'tip')
        const open=1-.91*smooth(.13,.012,abs(mod(t,3.77)-3))
        for(const d of [-1,1]){
          s.ball(d*3.39,-.26,-5.91,1.36,1.99*open,1.1,ink)
          s.dot(d*3.32,-.72*open,-6.87,.45*open,apron,LAMP)
          s.ball(d*4.7,1.43,-5,1.12,.68,.67,pink,MAT.LACQUER)
        }
        s.disc(0,1.9,-6.32,1.87,2.7,0xd23420,MAT.LACQUER)
        s.ring(0,1.9,-7.51,1.85,.61,0xff8437,MAT.LACQUER)
        s.disc(0,1.9,-7.77,1.29,.92,ink)
      },.041,turn,.092*cos(beat))
    })
    for(const d of [-1,1]){
      const arm=d===1?'Right':'Left',up=smooth(-.92,.89,sin(beat)*d)
      const y=-42.74-8.97*up,x=23.1+1.61*cos(beat)
      s.tube('cook'+arm,[[3.6*d,-40,-43,2],[9*d,-39.3,-43,1.36],
        [12*d,y+3,-43,1.08],[(x-7)*d,y-.88,-43,.95],[(x-5.3)*d,y-.91,-44,.81],
        [(x-5)*d,y-1.57,-45,.46],[(x-6)*d,y-2.16,-45,.34]],coral,MAT.LACQUER,9,3)
      for(const m of [-1,1]){
        s.rod([(x-8.26)*d,y-2.14,-44+.87*m],[d*(x+1.13),y+.16,-44+.31*m],.43,0xe78334,MAT.LACQUER)
        const tip=d*x+.61*m,z=-44+.24*m
        s.tube('soba'+arm+(m+1),[[tip,y,-44+.22*m,.32],[tip+.18*m,y+.34*(-40-y),z,.34],
          [tip+.88*m,y+.7*(-40-y),z+.34,.34],[24*d+.91*m,-39.4,z,.3]],0xffcb68,SIGN,6,3)
      }
    }
  }
  function ramenBar(s,t,k){
    s.cut(0,-17.71,-41,128,33,16,ink,METAL)
    s.cut(0,-33.71,-42,131,4,24,0x874539,WOOD)
    s.cut(0,-34,-54,127,1.12,1.72,lemon,SIGN)
    if(k===2)noodleChef(s,t)
    for(let i=-9;i<=9;i++)s.cut(i*6.48,-17,-49,4.61,27.4,1.93,i%2?0x95232e:0x672434,WOOD)
    s.cut(0,-29.98,-49.2,124,2,1.68,iron,METAL)
    s.cut(0,-9.12,-49.2,124,2,1.68,lemon,METAL)
    for(let j=-2;j<=2;j++){
      if(k===2&&j===0){
        s.put('lozenge',0,-24,-50.31,17,13,2,0xd42434,MAT.LACQUER)
        s.text('09',0,-24,-51.34,4.7,lemon,SIGN)
      }else if(k!==2&&(j+k)%3===0){
        s.group(j*24,-36,-44,()=>{
          s.cut(0,-.67,0,14.24,2,9,red,MAT.LACQUER)
          s.disc(2.94,-4.76,0,3.15,7.72,iron,METAL,PI/2)
          for(let i=-2;i<=2;i++)s.rod([2.94+i*.86,-7.1,0],[2.94+i*1.52,-13+1.61*cos(8*i+j),0],.49,0xffd282,WOOD)
          s.disc(-3.1,-4.21,0,2.65,5.83,dark,MAT.LACQUER,PI/2)
          s.disc(-3.1,-4.21,0,2.76,2.79,0xffac43,MAT.PAPER,PI/2)
          s.disc(-3.1,-7.58,0,1.98,1.34,red,METAL,PI/2)
        })
      }else s.group(j*24,-38.45,-44,()=>{
        s.put('ramen',0,0,0,1,1,1,0xfad4a1,MAT.LACQUER,PI/2)
        s.disc(0,-1.94,0,6.36,1.73,0xd67428,WOOD,PI/2)
        s.ring(0,-1.22,0,6.41,.63,red,METAL,PI/2)
        s.ball(1,-3.18,0,3,.73,2.43,0xfceeff)
        s.ball(1,-3.79,-.6,1.41,.67,1.45,lemon,GOLD)
        if(k!==2||abs(j)!==1)for(let d of [-1,1])s.rod([2+d,-1,0],[7+d*1.8,-13,0],.51,0xffc984,WOOD)
        if(j%2===0)S.smoke(s,t,0,-4,0,.31,0xffd8ed,.14,j+k*4,7)
      })
      s.group(j*24,0,-64,()=>{
        s.disc(0,-19,0,7.7,4.81,red,MAT.LACQUER,PI/2)
        s.disc(0,-16.7,0,7.79,1.52,iron,METAL,PI/2)
        s.rod([0,-16,0],[0,0,0],1.89,iron,METAL)
        s.rod([-5.68,-7,0],[5.68,-7,0],.72,iron,METAL)
        s.rod([0,-7,-5.68],[0,-7,5.68],.72,iron,METAL)
        s.ring(0,-7,0,5.71,.71,iron,METAL,PI/2)
        s.disc(0,.3,0,6.1,3,iron,METAL,PI/2)
      })
    }
    for(let d of [-1,1]){
      s.cut(54*d,-41,-43,9,12,5,0x7a1432,WOOD)
      for(let i=-1;i<=1;i++)s.box(54*d,-41+i*3,-46,6,1,1,lemon)
    }
  }
  // Profile of the cabinet from the instruction card over the sloped
  // bezel to the cantilevered controls, coin box and recessed kickplate.
  const shell=new S.Model('candyShell')
  const cuts=[
    [-49,8.2,-6,5.8],[-48.4,9.7,-8,7],[-46.1,10.6,-8.9,8],
    [-41.1,10.72,-8,8.4],[-37,10.87,-7.71,8.6],[-25.8,11.1,-9.55,8.6],
    [-24,11.4,-11,8.3],[-22.3,11.51,-16.7,8.2],[-20.5,11.2,-16.4,8.2],
    [-19,10,-14,8],[-17.2,9.68,-8.7,8],[-15,9.58,-8,8],[-3,9.43,-8,8],[-2,9.2,-7.7,7.7]
  ]
  function ring([y,r,f,z]){
    const k=1.5
    return [[-r+k,y,f],[r-k,y,f],[r-.37,y,f+.36],[r,y,f+k],
      [r,y,z-k],[r-.37,y,z-.37],[r-k,y,z],[-r+k,y,z],[-r+.37,y,z-.37],
      [-r,y,z-k],[-r,y,f+k],[-r+.37,y,f+.36]]
  }
  const rows=cuts.map(ring)
  shell.grid(12,rows.length-1,(u,v,i,j)=>[rows[j][i%12]],true)
  shell.face(rows[0],[0,-1,0]);shell.face(rows.at(-1),[0,1,0])
  shell.outline=cuts.map(([y,r,f])=>[-r,y,f]).concat(cuts.slice().reverse().map(([y,r,f])=>[r,y,f]))
  const crt=new S.Model('arcadeCRT')
  crt.grid(10,8,(u,v)=>{
    const x=u*2-1,y=v*2-1
    return [[.5*x*(1-.069*y**6),.5*y*(1-.091*x**6),-.71+.37*x*x+.34*y*y]]
  },true)
  crt.outline=[[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]]
  // The regular at the amber machine. Resolve the controls first so
  // both wrists follow their actual targets during the rocking motion.
  function gamer(s,t,stick,button,look){
    const sw=1.28*sin(2*t)*(1-.71*look),nod=sin(6.33*t+.47),shell=0xff8621,band=0x2545c5
    s.cut(0,-2.48,-19,13,3.88,25,iron,METAL)
    s.cut(0,-8.23,-15,14,2.51,6,ink,GRATE)
    s.cut(0,-6.23,-15,7,4,4,iron,METAL)
    s.disc(0,-8.13,-25.71,1.83,11,iron,METAL,PI/2)
    s.disc(0,-13.28,-25.71,6.48,3,band,MAT.LACQUER,PI/2)
    s.disc(0,-13.86,-25.71,6.64,.8,aqua,SIGN,PI/2)
    for(const d of [-1,1]){
      const knee=[d*4.37,-15.66,-16.91]
      s.rod([d*3,-16.33,-24],knee,2.12,ink,MAT.RUBBER)
      s.dot(...knee,2.47,shell,MAT.LACQUER)
      s.rod(knee,[d*4.61,-10.84,-16.64],1.47,ice,METAL)
      s.cut(d*4.61,-10.57,-16.13,4.18,2.71,6.03,band,MAT.LACQUER)
      const root=[sw*.6+d*4.3,-22.99,-24],elbow=[d*7.3,-21.21+nod*.34,-21]
      const palm=d<0?stick:button
      s.rod(root,elbow,1.8,shell,MAT.LACQUER)
      s.dot(...root,1.97,shell,MAT.LACQUER)
      s.dot(...elbow,1.99,ink,METAL)
      s.rod(elbow,palm,1.29,ice,METAL)
      s.ball(...palm,1.71,1.21,1.83,lemon,MAT.LACQUER)
    }
    s.group(sw*.55,-19.74,-25,()=>{
      s.put('pod',0,0,0,5.02,5.55,3.88,band,MAT.LACQUER)
      s.ring(0,-4,0,3.36,.91,ink,METAL,PI/2)
      s.cut(0,-.46,-3.31,7.8,6.6,1.57,ink,METAL)
      s.line([[1.54,-2.87,-4.11],[-1.19,-.13,-4.11],[1.1,-.13,-4.11],[-.99,1.91,-4.11]],.6,lemon,SIGN)
    },.083,0,.072*sw)
    // This little robot runs on batteries. When the power cuts out,
    // pause, look over its shoulder at the fight, then resume play.
    s.group(sw,-29.56-.42*nod-1.24*look,-24.71,()=>{
      s.disc(0,5,0,2.64,4,iron,METAL,PI/2)
      s.put('pod',0,0,0,6.44,5.7,5.42,shell,MAT.LACQUER)
      s.cut(0,0,-5.12,7.19,3.66,1.47,ink,METAL)
      for(let j=0;j<3;j++)s.box(1.75*(j-1),.08,-5.86,1,1.83,.4,j>1+nod?iron:aqua,SIGN)
      s.put('pod',0,.37,4.5,5.74,3.91,2.93,ink,MAT.RUBBER)
      s.ring(0,-.22,0,6.49,.82,band,MAT.LACQUER)
      for(const d of [-1,1]){
        s.put('oval',2.41*d,.15,7.03,1.08,1.92+.32*d,.69,aqua,LAMP,0,0,0,3.1)
        s.disc(6.36*d,.34,0,3.93,3.18,band,MAT.LACQUER,0,PI/2)
        s.disc(6.42*d,.34,0,3.23,2.07,ice,METAL,0,PI/2)
        s.ring(7.42*d,.34,0,2.64,.43,aqua,SIGN,0,PI/2)
      }
      s.rod([3.7,-4.26,.2],[5.3,-10,.2],.51,iron,METAL)
      s.dot(5.3,-10,.2,1.42,lemon,SIGN)
    },-.11+.21*look,.16*sw-(PI-.28)*look,.11*sw-.063*nod-.22*look)
  }
  function coinRow(s,t,k,age){
    for(let i=-2;i<=2;i++){
      const id=(3*k+2+i+k)%12,game=id%3,c=[pink,aqua,lemon][game]
      const paint=id%2?0x454e85:0x8890aa
      s.group(25*i,0,-41,()=>{
        s.put('candyShell',0,0,0,1,1,1,paint,MAT.LACQUER)
        s.cut(0,-2,-1,21,3,18,ink,METAL)
        s.cut(0,-3.18,-9.27,18,.89,1.74,c,SIGN)
        s.group(0,-32.96,-8.77,()=>{
          s.put('arcadeCab',0,0,0,20.83,16.9,3.34,ink,MAT.LACQUER)
          s.put('arcadeCab',0,0,-1.12,18.51,14.72,1.9,shade(c,.4),METAL)
          s.put('arcadeCRT',0,0,-2.29,16.71,13.16,1.64,shade(c,.78),MAT.ARCADE,0,0,0,id)
        },-.138)
        // Backlit crest, speaker grilles and color-coded side rails.
        s.cut(0,-44.46,-8.72,19.77,5,1.7,ink,METAL)
        s.cut(0,-44.53,-9.62,10.9,3.7,1.15,shade(c,.67),SIGN)
        s.put('lozenge',0,-44.5,-10.18,4.83,4.94,1.03,ice,SIGN)
        for(let d of [-1,1]){
          s.cut(7.61*d,-44.53,-9.51,3.55,2.66,1.21,iron,GRATE)
          s.cut(10.38*d,-33.86,-8.91,1.17,19.86,2.42,c,SIGN,0,0,-.118)
          s.cut(9.16*d,-10.41,-7.53,1.39,14.31,1.85,shade(c,.73),METAL)
        }
        s.cut(0,-11,-8.41,12,10.8,1.36,ink,METAL)
        s.cut(-2,-11,-9,6,7.76,1,iron,GRATE)
        s.cut(3.1,-12.83,-9.25,2.61,3.3,1.36,c,SIGN)
        s.box(3.1,-12.79,-9.91,.85,2.54,.73,ink)
        s.cut(3.1,-8.68,-9.12,3.2,2.19,1.6,iron,METAL)
        // The shaft and the ball share one pivot. A spring returns
        // the buttons into their chrome collars after a press.
        s.cut(0,-22.65,-13.61,21.6,2.49,7.54,ink,MAT.LACQUER)
        s.cut(0,-22.55,-17.35,18.83,.92,1,c,SIGN)
        const plays=k===2&&i===1
        const look=plays?smooth(14.19,15,age)*smooth(17.67,16.71,age):0
        const tilt=plays?.48*sin(2*t)*(1-look):0,press=plays?smooth(-.44,.77,sin(10.25*t))*(1-look):0
        const stick=[-5.61+3.11*sin(tilt),-24-3.11*cos(tilt),-14.34]
        s.disc(-5.61,-23.89,-14.34,2.23,1.13,iron,METAL,PI/2)
        s.rod([-5.61,-24,-14.34],stick,.57,ice,METAL)
        s.dot(...stick,1.49,red,MAT.LACQUER)
        for(let d=0;d<3;d++){
          const x=1.46+2.59*d,z=-14.56+.69*sin(.5*PI*d)
          s.disc(x,-23.97,z,1.25,.71,iron,METAL,PI/2)
          s.disc(x,-24.42+(d===1?.65*press:0),z,.99,1.16,[pink,lemon,aqua][d],SIGN,PI/2)
        }
        if(plays)gamer(s,t,stick,[4.05,-25.84+.65*press,-13.87],look)
      })
    }
  }
  function market(s,w,d,k){
    const {t,params}=w,shop=d<0,id=k+(shop?0:4)
    const power=1-params.illumination[2]*.92
    const color=shop?(k%2?aqua:pink):(k%2?pink:aqua)
    const x=320+d*[97,158,243,398][k],z=[1450,880,538,327][k],size=[.52,.72,.96,1.12][k]
    // The pavement is a level step above the street. Keep its sockets
    // in world space so the front feet still land on an airborne pan.
    s.at(x,atRoad(w,z)-1.68*size,z,()=>{
      s.cut(0,-144,37,148,351,86,wall,BRICK)
      for(let edge of [-1,1])s.rod([68*edge,-302,-28],[68*edge,-79,-28],1.36,iron,METAL)
      s.cut(0,-181,-11,136,167,13,dark,CITY,0,0,0,id)
      for(let j=0;j<5;j++){
        const y=-94-j*39
        s.cut(0,y,-18,145,5,14,iron,METAL)
        s.box(0,y+2,-26,141,.82,1,shade(color,.67),SIGN)
        for(let d of [-1,1]){
          s.cut(62*d,y-20,-19,15,37,19,ink,GRATE)
          s.box(d*63,y-20,-29,2,31,1,color,SIGN)
        }
        if(j>0){
          s.cut(-39*d,y-9,-29,29,15,12,iron,METAL)
          s.disc(-39*d,y-9,-37,6.5,2,ink,GRATE)
          S.fan(s,t*5,-39*d,y-9,-38,5.4,0x7d91c3,5)
          s.ring(-39*d,y-9,-39,6.69,.79,iron,METAL)
          s.cut(-49*d,y-9,-36,5.7,11,2,ink,GRATE)
          s.rod([-28*d,y-9,-33],[-28*d,y+7,-33],.87,iron,METAL)
        }
      }
      s.cut(0,-41,-16,135,84,20,ink,METAL)
      s.layer(2,()=>{
        s.cut(0,2.54,-42,142,6.42,72,0x544776,MAT.SLATE)
        for(let j=-3;j<=3;j++)s.cut(20*j,1.22,-78,19.74,3.42,5.6,0x69688b,METAL)
      })
      for(let i=-2;i<=2;i++){
        s.cut(i*25,-42,-27,22,58,3,shop?0x8a251c:0x103487,SCREEN)
        for(let j=0;j<4;j++)s.box(i*25,-23-13*j,-29,22,1.61,1,ink)
        s.box(i*25,-44,-30,1.56,56,1,ink)
        s.cut(i*25,-19,-31,23,36,5,dark,GRATE)
        s.box(i*25,-36,-34,22,1.44,2,shop?lemon:color,SIGN)
      }
      s.cut(0,-81,-31,144,11,41,ink,DECK)
      for(let i=-6;i<=6;i++){
        const hem=shop&&k===2?6.4*smooth(5,2,abs(i)):0
        s.box(i*11,-79,-42,10.66,2.39,38,i%2?dark:(shop?red:0x442091),0,0,0,.47)
        s.cut(i*11,-63-hem*.5,-59,11,17-hem,3,i%2?ink:(shop?red:0x422463),LEATHER)
        if(i%2)s.dot(i*11,-63-hem*.5,-61,2.94,shop?lemon:ice,SIGN)
        s.ball(i*11,-55.3-hem,-59,5.52,3.67,1.52,i%2?ink:(shop?red:0x422463),LEATHER)
      }
      s.box(0,-73,-61,144,2.29,2,shop?pink:aqua,SIGN)
      s.light(0,-66,-63,121,22,color,.36)
      // Bolt both kinds of light box back to the building. The circular
      // signs have a second support behind their upper half.
      for(const side of [-1,1]){
        const y=shop?k===2?-145:k===1?-137:-124:-108
        s.cut(side*32,y,-24,8,9,39,iron,METAL)
        if(k===2)s.rod([side*21,-195,-36],[side*21,-215,-6],3.43,iron,METAL)
      }
      if(shop){
        ramenBar(s,t,k)
        if(k===2)s.illuminate(4,-54,-64,68,0xffbf77,1.38*power,.12)
        if(k===2)s.group(-5,-145,-41,()=>mascot(s,t),0,-.23*d,0,.96)
        else if(k===1)s.group(-5,-137,-42,()=>noodle(s,t))
        else{
          s.cut(0,-124,-38,108,41,11,ink,METAL)
          s.text('OPEN',0,-124,-44,25,pink,SIGN)
        }
        for(let side of [-1,1]){
          s.cut(side*61,-41,-49,4,86,5,dark)
          s.rod([side*53,-77,-54],[side*53,-58,-54],.8,iron,METAL)
          s.put('paper',side*53,-49,-54,5.88,7,5.88,shade(red,power),MAT.PAPER)
          for(let d of [-1,1])s.disc(side*53,-49+d*8,-54,4.1,1.71,ink,MAT.ALLOY,PI/2)
          s.glow(side*53,-49,-65,18,red,.61)
        }
      }else{
        coinRow(s,t,k,w.age)
        s.cut(0,-108,-42,149,39,20,ink,METAL)
        s.cut(0,-108,-54,143,35,6,0x5b073f,SCREEN)
        s.text(k===1?'WARD 09':k===2?'ARCADE':'CLUB',0,-108,-58,k===1?20:23,pink,SIGN)
        s.light(0,-108,-59,125,38,pink,.45)
        for(let i=-8;i<=8;i++)for(let j of [-1,1]){
          s.dot(8.36*i,-108+j*15,-58,1.3,mod(i+j*t*9,4)<2?aqua:lemon,SIGN)
        }
        if(k===2){
          s.group(0,-174,-42,()=>{
            neonBack(s,t,pink)
            s.ring(0,0,-9,39,1,aqua,SIGN)
            for(let j=0;j<12;j++){
              const a=j*tau/12+t*.31
              s.cut(34*cos(a),34*sin(a),-9,4.8,2.38,1.7,j%3?blue:aqua,SIGN,a)
            }
            s.text('09',0,0,-11,35,aqua,SIGN)
            s.glow(0,0,-11,87,blue,.6)
          })
        }
      }
      const dx=-d*73
      s.cut(dx,-194,-42,8,146,12,ink,METAL)
      for(const i of [128,225]){
        s.box(dx,-i,-53,11,6,25,iron)
        s.cut(dx+6*d,-i,-24,16,7,43,iron,METAL)
      }
      if(k!==3)vertical(s,t,dx,-143,-59,[['ゲーム','ラーメン','カラオケ'],['カラオケ','ゲーム','ラーメン']][shop?0:1][k],color,k===2?1:.79)
    },size,0,d*(.47+.063*k))
  }
  function atRoad(w,z){
    return S.axis+(304-S.axis+w.g.camera.y-.83*w.air)/(1+z/S.focal)
  }
  function wires(s,w){
    const {t}=w
    s.at(321,0,420,()=>{
      for(let d of [-1,1]){
        s.rod([260*d,-57,4],[260*d,18,4],2.51,iron,METAL)
        s.rod([260*d,3,4],[283*d,-17,4],1.71,iron,METAL)
        s.cut(260*d,-41,6,57,5,8,ink,METAL)
        s.disc(260*d,12,4,3.71,5,iron,METAL,PI/2)
      }
      for(let j=0;j<5;j++){
        const dest=i=>[i*26-260,-39+12*j+sin(i*PI*.05)*(72+8*j+sin(t*2.+j)*1.1),j*5]
        s.line(Array.from({length:21},(_,i)=>dest(i)),j===2?1.31:.66,ink)
        for(let d of [-1,1])s.rod([260*d,-39+12*j,4],[260*d,-39+12*j,j*5+1],1.91,iron,METAL)
        if(j===4)for(let i=4;i<17;i+=2){
          const [x,y,z]=dest(i)
          s.box(x,y+4,z,1,9,1,ink)
          s.disc(x,y+7,z,2.14,3,ink,METAL,PI/2)
          s.dot(x,y+9,z,1.8,pink,SIGN)
          s.flare(x,y+9,z-4,13,pink,.63)
        }
      }
    })
  }

  // A tiny live broadcast. The same joint chain reaches to the hand or
  // boot target, so an extension never separates a glove from its elbow.
  function puppet(s,t,f,x,y,a,dir,col){
    const id=f?.id??(dir>0?0:4),second=f?Number.parseInt(f.def.accent.slice(1),16):lemon
    const color=f?.flash?0xfffdbe:col,stun=f?.stun?1:0,air=f?f.y>0:y<19
    const kick=a&&(a.m?/k$/.test(a.m.id):dir<0),guard=!!f?.block,down=!!f?.down
    const action=a?.m?smooth(0,a.m.start,a.t)*smooth(a.m.start+a.m.active+5,a.m.start+a.m.active,a.t):Number(!!a)
    const beat=sin(5*t+.04*x),lean=stun?-3:guard?-1:2.1*action+.41*beat
    const sink=(f?.crouch?6:0)+.65*beat+stun
    const sea=shade(col,.38),heavy=id===2
    s.group(x,y,0,()=>{
      const limb=(from,to,joint,c,d,thickness)=>{
        s.rod(from,joint,thickness,c,SCREEN,'bell')
        s.dot(...joint,thickness*.81,sea,SCREEN)
        s.rod(to,joint,thickness,d,SCREEN,'bell')
      }
      for(let d of [-1,1]){
        const lift=kick&&d===1?action:0
        const foot=[d*(7+lift*12),-2-lift*14-(air&&d===-1?5:0),-d]
        const knee=[d*(5+lift*6)+1.6,-7+sink*.38-9*lift-(air?3:0),-d]
        limb([0,-11+sink,-d],foot,knee,sea,color,heavy?3.13:2.16)
        s.put('pod',foot[0]+1,foot[1],-d,3.68,1.9,2.28,second,SCREEN)
      }
      s.group(lean,sink,0,()=>{
        s.put('pod',0,-12,0,5.1,2.61,3.81,sea,SCREEN)
        s.put('pod',0,-16,0,heavy?7.3:5.22,6.1,4.3,color,SCREEN)
        s.put('lozenge',0,-15,-4,4.6,6.4,2,second,SCREEN)
        s.put('pod',1,-23,0,5.17,5.21,4.27,color,SCREEN)
        s.put('pod',3,-23,-2,4.41,2.85,3.37,ink,SCREEN)
        s.cut(4,-23,-5,4.67,1.36,1,ice,LAMP)
        if(id===0){
          s.put('prow',5,-21,-3,7,3,3,color,SCREEN)
          for(let i=0;i<3;i++)s.rod([-1,-26+3*i,0],[-10,-31+4*i+beat,0],3,i===1?red:second,SCREEN,'tip')
        }else if(id===1){
          for(let j=0;j<2;j++)s.put('wing',-9,-17+7*j,4,17,7,2,second,SCREEN,0,.53*sin(t*7),.51-j)
          s.line([[-2,-25,1],[-8,-29,1],[-13,-25+beat,1],[-15,-16+3*beat,1]],1.87,color,SCREEN)
        }else if(id===2){
          for(let d of [-1,1])s.cut(d*6,-18,0,8,8,7,color,SCREEN)
          s.ring(0,-15,-4,3.2,.93,second,SIGN)
          s.dot(0,-15,-5,1.71,ice,LAMP)
        }else if(id===3){
          for(let j=0;j<4;j++)s.ball(j*2.6-7,-26+2*cos(j),1,4.4,4.3,3.1,color,SCREEN)
          s.ring(-5,-17,4,10.3,1,second,SCREEN)
          s.ring(-3,-21,-4,2.14,.71,lemon,LAMP)
        }else if(id===4){
          for(let d of [-1,1])s.dot(d*4,-27,0,2.6,color,SCREEN)
          s.put('oval',4,-20,-4,4.1,2.31,1.6,second,SCREEN)
          s.line([[-4,-12,1],[-13,-9,1],[-18,-13+beat*3,1]],1.73,color,SCREEN)
          for(let j=0;j<3;j++)s.cut(-4,-15-j*3,-4,4,1.3,1,ink,SCREEN,.41)
        }else if(id===5){
          for(let d of [-1,1]){
            s.rod([-2,-25,0],[-6+d*4,-31,1],3,second,SCREEN,'tip')
            s.put('diamond',-8+d*5,-13+3*beat,-1,5,9,1,second,SCREEN,0,0,.43*d)
          }
          s.ball(-6,-19,2,5,10,3,ink)
        }else if(id===6){
          s.rod([0,-21,1],[-5,-33,1],7,color,SCREEN,'tip')
          s.put('wing',-8,-11,2,16,15,2,color,SCREEN,0,0,-.75+.14*beat)
          s.ring(3,-23,-4,4.1,.67,second,SCREEN)
        }else{
          for(let d of [-1,1]){
            s.dot(d*4,-26,0,3.49,color,SCREEN)
            s.dot(d*4+1,-26,-2.26,1.81,lemon,LAMP)
          }
          s.line([[-1,-18,1],[-8,-16,1],[-12,-20+beat,1],[-19,-18,1]],1.51,second,SCREEN)
        }
        for(let d of [1,-1]){
          const hit=d===1&&!kick?action:0
          const hand=[(guard?7:d>0?8:-4)+hit*11,-18+beat+d-hit*1.9-(guard?4:0),d>0?-2:-6]
          const elbow=[6*d+hit*5,-12+beat-6*hit,hand[2]]
          limb([d*3,-17,-2],hand,elbow,second,color,heavy?3.04:1.99)
          s.dot(...hand,heavy?3.83:2.64,second,SCREEN)
        }
        if(action>.27)s.light(19,kick?-16:-20,-4,13,8,lemon,.84*action,0,4)
      })
    },0,0,down?-1.41:-.23*stun,dir*.86,.86,.86)
  }
  function broadcast(s,w){
    const {t,late,scene,g,low}=w
    const down=S.glide(0,1.94,late,.29),brake=max(0,late-1.52)
    const damp=smooth(0,.39,brake)*Math.exp(-1.83*brake)*(low?.18:1)
    // The shadow reaches the road well before the sign enters the shot.
    // Begin the hoist beyond the lamp's footprint and brake out of view.
    const y=-84-248*smooth(.91,-.28,late)**2+197*down
      +11*damp*sin(5.48*brake)+down*2*sin(t*1.7)
    const on=smooth(.88,1.25,late),picture=smooth(1.21,1.93,late)
    s.at(320,y,253,()=>{
      for(let d of [-1,1]){
        s.rod([d*96,-211,0],[d*64,-47,0],2.68,ink,METAL)
        s.rod([d*96,-211,-2],[d*64,-47,-2],.83,pink,LAMP)
        s.rod([d*81,-197,0],[d*61,-48,0],.97,iron,METAL)
        s.cut(d*64,-48,0,18,11,13,iron,MAT.ALLOY)
        s.cut(d*64,-51,0,12,11,11,ink,METAL,-d*.16)
        s.disc(d*64,-51,-5,4.73,4,iron,MAT.ALLOY)
        s.ring(d*64,-51,-7,3,.81,aqua,SIGN)
        s.cut(d*94,0,0,8,64,14,iron,METAL)
        s.cut(d*94,0,-8,5,51,3,ink,GRATE)
        for(let j of [-1,1]){
          s.dot(d*94,30*j,-8,1.44,lemon,LAMP)
          s.cut(d*84,j*39,0,17,8,20,ink,METAL,-.52*d*j)
        }
      }
      s.cut(0,0,0,191,94,16,ink,METAL)
      s.cut(0,0,-8,181,88,5,tint(0x462044,pink,on),SIGN)
      s.cut(0,0,-11.5,177,84,3.7,0x070726)
      s.box(0,0,-14,164,73,3,0x36236b,SCREEN)
      s.box(0,28,-16,164,17,1.3,0x170e47,SCREEN)
      for(let i=-6;i<=6;i++)s.rod([11*i,20,-17],[14*i,36,-17],.33,pink,SCREEN)
      for(let i=0;i<3;i++)s.box(0,20+i*6,-17,163,.74,1,blue,SCREEN)
      s.cut(0,-31,-16.13,164,12,3.41,ink)
      s.dot(-72,-31,-18,2.31,tint(0x5b1639,red,.5+.5*cos(t*4)),LAMP)
      s.text('LIVE',-53,-31,-18,7.3,ice)
      s.text(scene.best?(scene.best===1?'1 HIT':scene.best+' HITS'):'WARD TV',71,-31,-18,7.3,aqua,LAMP,1)
      for(let j of [0,1]){
        const f=g.teams?g.point(j):null,d=j===0?-1:1
        const life=f?max(0,f.hp/f.def.hp):.83+.14*sin(t*1.85+j*3)
        s.box(40*d,-23,-16.47,71,1.47,2.81,ink)
        if(life>.002)s.box((75-life*35)*d,-23,-18,70*life,1.41,.81,j?pink:aqua,LAMP)
      }
      s.light(-36,0,-17,74,36,aqua,.24*picture)
      s.light(49,0,-17,68,36,pink,.26*picture)
      s.illuminate(0,0,-42,221,0x8477ff,.5*picture,.37)
      if(g.teams){
        const left=g.point(0),right=g.point(1)
        const focus=(left.x+right.x)*.5,zoom=min(.29,105/max(1,abs(left.x-right.x)))
        for(const f of g.cast()){
          const x=(f.x-focus)*zoom,y=21-min(f.y*.111,14)
          if(abs(x)>61)continue
          const col=Number.parseInt(f.def.color.slice(1),16)
          s.group(0,0,-23,()=>puppet(s,t,f,x,y,f.action,f.dir,col))
        }
        for(const shot of g.shots)if(abs((shot.x-focus)*zoom)<75){
          const x=(shot.x-focus)*zoom,y=21-min(shot.y*.11,41)
          s.put('oval',x,y,-31,4.7,1.97,1.77,lemon,LAMP)
          s.glow(x,y,-32,11,lemon,1.)
        }
      }else{
        for(let d of [-1,1]){
          const u=mod(t+.67*d,2.6)
          s.group(0,0,-23,()=>puppet(s,t,null,-d*(27+15*cos(t*2.2)),21-(u<.9?14*sin(u*PI/.9):0),u>1.81,d,d>0?aqua:pink))
        }
      }
      // A narrow line of light opens out to reveal the live picture.
      // Behind it the miniature fighters keep their real poses and timing.
      if(picture<1){
        const h=34.5*(1-picture)
        for(let d of [-1,1]){
          s.box(0,d*(34.5-h*.5),-43,159,h,.61,0x0a0921)
          s.light(0,d*34.5*picture,-45,93,2.5,ice,.88*on*(1-picture))
        }
      }
      const line=mod(t*27,69)-34
      s.light(0,line,-28,88,3,ice,.21*picture*smooth(34,26,abs(line)))
      for(let j=-1;j<=1;j++){
        s.cut(j*63,45,0,24,8,17,iron,METAL)
        s.cut(j*63,45,-9,19,5.7,2.2,ink,GRATE)
        s.cut(j*63,45,-11,15,1.44,2.34,pink,SIGN)
        s.flare(64*j,45,-14,13,pink,.71*smooth(.83,.99,late-.17*(1+j)))
      }
    },1,0,.05*sin(t*.74),.045*damp*cos(4.77*brake),.83,.83*down)
  }
  function traffic(s,w){
    const {travel,t,low}=w
    const taxi=866-mod(t*94+412,1208)
    s.at(taxi,125+12*sin(t*1.64),427,()=>s.group(0,0,0,()=>S.taxi(s,t),0,0,0,-1,1,1),.55,.074*cos(t),0,-.054*cos(t))
    function drive(x,j=0){
      if(x<=-362||x>=1012)return
      const z=266+71*j,size=.91-j*.15
      const light=smooth(-362,-138,x)*smooth(1012,803,x)
      s.at(x,atRoad(w,z)-22.6*size,z,()=>{
        s.radiance(light,()=>S.car(s,t,j,x,size))
      },size,0,.049*cos(t))
    }
    // No car changes routes mid-pass. The two civilian runs have time
    // to exit before the siren, even on the fastest combat clock.
    drive(218+316*t)
    if(!low)drive(1040+(w.age-Riot.crossing[2])*264)
    if(travel<0)return
    const start=mod(travel/w.motion*(low?149:315),2410)-366
    drive(start)
    drive(start-267,1)
  }
  S.scenes[2]=(s,w)=>{
    const {t,age,low,reveal,egg}=w
    const alarm=smooth(14,18.5,age)
    const level=low?.61:.924+.036*cos(6*t)+.014*cos(12*t)
    const outage=smooth(13,14.45,age)*smooth(17.61,15.93,age)*level
    const flicker=alarm*(.5+.5*cos(t*3.6))*(low?.42:1)
    const lamp=tint(0x6089ff,0xff2759,flicker)
    w.lighting(shade(lamp,1-outage*.73),shade(0x3c4aa6,1-outage*.87),0x46155e,
      shade(0x024887,1-outage*.76),.0004,[-.54,-.73,-.58],[321,213],.98,outage)
    w.params.illumination[1]=level
    blocks(s,w);wires(s,w)
    for(let d of [-1,1])for(let i=0;i<4;i++)market(s,w,d,i)
    s.plane(()=>{
      s.box(0,2,1800,5136,4,3320,0x101429,MAT.TILE)
      for(let d of [-1,1]){
        s.box(213*d,-.42,1632,12,1.06,2721,0x928391,GRATE)
        for(let j=0;j<33;j++){
          const x=213*d,z=601+73*j
          s.cut(x-108*d,-.12,z,116,.57,20,0x7c8295,0)
          s.cut(x,-12,z,6,24,6,iron,METAL)
          s.box(x,-21,z,7,2.15,7,d>0?aqua:pink,SIGN)
          s.light(x,-22,z-3,17,11,d>0?aqua:pink,.71)
        }
      }
      for(let j=0;j<2;j++)s.box(0,-.22,261+j*9,1680,.7,2.6,0xdb8e34)
      for(let i=-10;i<=10;i++)s.box(i*99,-.22,392,54,.7,6,0x9eaac1)
      for(let i=0;i<(low?9:42);i++){
        const k=mod(t*2.24+hash(i),1),x=hash(i+331)*1129-571
        s.light(x,-2,527*hash(i*73)-85,k*14,3*k,ice,.55*(1-k),0,6)
      }
    })
    traffic(s,w)
    if(alarm>.01){
      for(let d of [-1,1]){
        const end=320+202*sin(t*1.54+d*1.58),x=320+d*207
        const a=Math.atan((x-end)/324)
        s.at((end+x)*.5,137,328,()=>s.light(0,0,0,78,178/Math.cos(a),d<0?blue:pink,alarm*.67,a,2))
      }
    }
    if(egg>=0&&egg<9.4){
      const x=egg*108-130-53*smooth(1.19,0,egg)
      s.at(x,atRoad(w,192)-14.47*1.22,192,
        ()=>s.radiance(smooth(0,.53,egg)*smooth(9.4,8.62,egg),()=>S.courier(s,t,x)),1.22,0,.12)
    }
    if(reveal>0)broadcast(s,w)
    for(let i=0;i<(low?84:412);i++){
      const u=hash(i),x=mod(hash(i*33)*921-t*(94+61*u),892)-128,y=mod(hash(i*48)*377+t*(336+216*u),377)-20
      s.at(x,y,113+988*hash(i+63),()=>s.light(0,0,0,.43+.4*u,6+13*u,i%3?ice:0xff99be,.22+.27*u,.28))
    }
  }
})(globalThis.Riot.Sets)
