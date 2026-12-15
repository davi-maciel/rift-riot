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
          s.rod([0,-h-12,0],[0,-h-47,0],1.15,wall)
          s.dot(0,-h-47,0,1.77,red,SIGN)
          for(let a of [-1,1]){
            s.box(a*w*.478,-h*.51,-w*.36,2.3,h*.94,3,iron,METAL)
            s.box(a*w*.471,-h*.51,-w*.39,.8,h*.94,2,shade(c,.77),SIGN)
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
        s.box(0,-h*.42,-7,1.23,h*.77,1,aqua,SIGN)
      })
    }
    s.at(320,165,1150,()=>{
      s.box(0,4,0,1288,9,34,wall,METAL)
      s.box(0,8,-18,1250,3,2,ink,GRATE)
      s.box(0,1,-19,1266,1.43,3,aqua,SIGN)
      for(let i=-22;i<=22;i++){
        const x=i*23
        s.box(x,6,-19,16,1.5,2,pink,SIGN)
        s.cut(x,3,-20,3,12,4,iron,METAL)
        if(i%5===3||i%5===-3){
          s.cut(x,39,0,12,79,24,wall,DECK)
          for(let d of [-1,1])s.rod([x,31,-9],[x+26*d,7,-9],3.4,iron,METAL)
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
        const cy=(i-.5*(name.length-1))*26
        for(let arr of kana[name[i]]){
          const path=arr.map(([x,y])=>[x,y+cy,-10])
          s.line(path,1.25,tint(c,0xffffff,.55),SIGN)
          for(let p of path)s.dot(...p,1.22,tint(c,0xffffff,.55),SIGN)
        }
        s.glow(0,cy,-13,44,c,.47)
      }
      s.light(0,0,-13,46,h*.86,c,.48)
    },0,.07,0,size)
  }
  function mascot(s,t){
    const line=(points,c=pink,r=1.74)=>s.line(points.map(([x,y])=>[x,y,-7]),r,c,SIGN,'drum')
    s.cut(0,0,0,109,104,10,0x230b40,DECK)
    s.ring(0,0,-6,47,2.3,0xb712cf,SIGN)
    s.ring(0,0,-6,42,.87,0x7f219c,SIGN)
    line([[-31,-9],[-32,-33],[-13,-23],[0,-26],[15,-22],[30,-33],[28,-9],[33,2],[29,18],[20,26],[0,29],[-18,25],[-30,16],[-34,4],[-31,-9]])
    for(let d of [-1,1]){
      line([[19*d,0],[15*d,-5],[11*d,-4],[8*d,0]],ice,1.94)
      for(let j=-1;j<=1;j++)line([[21*d,8+j*4],[40*d,8+j*8]],0xff5c94,1.2)
    }
    line([[-9,10],[-5,14],[0,10],[6,14],[10,11]],lemon)
    line([[-3,6],[3,6],[0,9],[-3,6]],pink)
    // A beckoning paw on a small hinge outside the circle.
    s.group(31,28,-7,()=>{
      s.cut(0,-10,0,16,30,7,0x351849)
      s.ring(0,-22,-5,9,1.86,pink,SIGN)
      s.dot(0,-21,-6,3.5,0xff83aa,SIGN)
      for(let i=-1;i<=1;i++)s.dot(i*4,-26+abs(i),-6,1.54,0xff71c3,SIGN)
      for(let d of [-1,1])s.box(d*8,-4,-6,2,25,2,pink,SIGN)
    },0,0,.51+.38*sin(t*4.14))
    s.glow(0,0,-16,124,pink,.41)
    s.glow(29,-14,-16,49,pink,.27+.14*sin(t*4))
  }
  function noodle(s,t){
    s.cut(0,0,0,126,58,9,0x321133,METAL)
    for(let d of [-1,1])s.box(0,25*d,-6,121,1.83,3,lemon,SIGN)
    s.text('NOODLE',18,0,-6,13.4,pink,SIGN)
    s.put('prow',-38,6,-6,33,12,3,red,SIGN)
    for(let i=0;i<3;i++)s.line([[-46+i*8,-4,-7],[-43+i*8,-9,-7],[-47+i*8,-17,-7]],1.14,lemon,SIGN)
    s.glow(-20,0,-9,88,pink,.46)
  }

  function market(s,w,d,k){
    const {t,params}=w,shop=d<0,id=k+(shop?0:4)
    const power=1-params.illumination[2]*.92
    const color=shop?(k%2?aqua:pink):(k%2?pink:aqua)
    const x=320+d*[97,158,243,398][k],z=[1450,880,538,327][k],size=[.52,.72,.96,1.12][k]
    s.at(x,atRoad(w,z)+6, z,()=>{
      s.cut(0,-144,37,148,351,86,wall,BRICK)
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
          S.fan(s,t*5,-39*d,y-9,-38,5.4,0x56648a,5)
        }
      }
      s.cut(0,-41,-16,135,84,20,ink,METAL)
      for(let i=-2;i<=2;i++){
        s.cut(i*25,-42,-27,22,58,3,shop?0x8a251c:0x103487,SCREEN)
        for(let j=0;j<4;j++)s.box(i*25,-23-13*j,-29,22,1.61,1,ink)
        s.box(i*25,-44,-30,1.56,56,1,ink)
        s.cut(i*25,-19,-31,23,36,5,dark,GRATE)
        s.box(i*25,-36,-34,22,1.44,2,shop?lemon:color,SIGN)
      }
      s.cut(0,-81,-31,144,11,41,ink,DECK)
      for(let i=-6;i<=6;i++){
        s.box(i*11,-79,-42,10.66,2.39,38,i%2?dark:(shop?red:0x442091),0,0,0,.47)
        s.cut(i*11,-63,-59,11,17,3,i%2?ink:(shop?red:0x422463),LEATHER)
        if(i%2)s.dot(i*11,-63,-61,2.94,shop?lemon:ice,SIGN)
      }
      s.box(0,-73,-61,144,2.29,2,shop?pink:aqua,SIGN)
      s.light(0,-66,-63,121,22,color,.36)
      if(shop){
        for(let j=-2;j<=2;j++){
          s.group(j*24,-37,-39,()=>{
            s.put('prow',0,0,0,14,6,8,0xffa448,METAL)
            s.rod([4,-1,0],[9,-15,0],.77,0xf6c997,WOOD)
            if(j%2===0)S.smoke(s,t,0,-3,0,.43,0xfdb1b7,.19,j,7)
          })
          s.cut(j*24,-12,-57,16,4,14,red)
          s.rod([j*24,-10,-57],[j*24,5,-57],1.83,iron,METAL)
        }
        if(k===2)s.group(-5,-145,-41,()=>mascot(s,t),0,-.23*d,0,.96)
        else if(k===1)s.group(-5,-137,-42,()=>noodle(s,t))
        else s.text('OPEN',0,-124,-44,25,pink,SIGN)
        for(let side of [-1,1]){
          s.cut(side*61,-41,-49,4,86,5,dark)
          s.disc(side*53,-49,-54,6,17,shade(red,power),SIGN,PI/2)
          s.glow(side*53,-49,-65,18,red,.61)
        }
      }else{
        for(let i=-2;i<=2;i++){
          const col=i%2===0?aqua:pink
          s.cut(i*26,-21,-40,20,44,16,ink,METAL)
          s.cut(i*26,-33,-49,15,12,2,shade(col,.53),SCREEN,0,0,.26)
          s.cut(i*26,-23,-51,21,4,11,iron,METAL)
          s.box(i*26,-41,-50,17,2,2,col,SIGN)
          s.dot(i*26-4,-26,-54,1.97,red,SIGN)
          for(let d of [-1,1])s.box(i*26+d*9,-12,-47,1.5,21,2,col,SIGN)
        }
        s.cut(0,-108,-42,149,39,20,ink,METAL)
        s.cut(0,-108,-53,143,35,4,0x5b073f,SCREEN)
        s.text(k===1?'WARD 09':k===2?'ARCADE':'CLUB',0,-108,-58,k===1?20:23,pink,SIGN)
        s.light(0,-108,-59,125,38,pink,.45)
        for(let i=-8;i<=8;i++)for(let j of [-1,1]){
          s.dot(8.36*i,-108+j*15,-58,1.3,mod(i+j*t*9,4)<2?aqua:lemon,SIGN)
        }
        if(k===2){
          s.group(0,-158,-46,()=>{
            s.ring(0,0,0,43,2,pink,SIGN)
            s.ring(0,0,0,39,1,aqua,SIGN)
            s.text('09',0,0,-8,35,aqua,SIGN)
            s.glow(0,0,-11,87,blue,.6)
          })
        }
      }
      const dx=-d*73
      s.cut(dx,-194,-42,8,146,12,ink,METAL)
      for(const i of [128,225])s.box(dx,-i,-53,11,6,25,iron)
      if(k!==3)vertical(s,t,dx,-143,-59,[['ゲーム','ラーメン','カラオケ'],['カラオケ','ゲーム','ラーメン']][shop?0:1][k],color,k===2?1:.79)
    },size,0,d*(.47+.063*k))
  }
  function atRoad(w,z){
    return S.axis+(304-S.axis+w.g.camera.y-.83*w.air)/(1+z/S.focal)
  }
  function wires(s,w){
    const {t}=w
    s.at(321,0,420,()=>{
      for(let j=0;j<5;j++){
        const dest=i=>[i*26-260,-39+12*j+sin(i*PI*.05)*(72+8*j)+sin(t*2.+j)*1.1,j*5]
        s.line(Array.from({length:21},(_,i)=>dest(i)),j===2?1.31:.66,ink)
        if(j===4)for(let i=4;i<17;i+=2){
          const [x,y,z]=dest(i)
          s.box(x,y+4,z,1,9,1,ink)
          s.dot(x,y+9,z,1.8,pink,SIGN)
          s.flare(x,y+9,z-4,13,pink,.63)
        }
      }
    })
  }
  loft('speeder',[[-83,-1,.53,3],[-81,0,8,15],[-63,0,12,20],[-39,-2,14,22],[16,-2,13,22],
    [51,0,11,21],[78,3,7,15],[83,4,2,.5]],22,.62)
  loft('canopy',[[-58,0,.01,.1],[-43,-2,7,15],[-26,-6,10,18],[3,-7,11,17],[17,-6,9,16],[41,0,1,.51]],20,.74)
  function wheels(s,t,x,y,z,r,col,phase){
    s.disc(x,y,z,r,6,ink,LEATHER)
    s.ring(x,y,z-3,r*.92,r*.105,0x282844,METAL)
    s.disc(x,y,z-4,r*.72,2,iron,GRATE)
    s.ring(x,y,z-6,r*.68,.96,col,LAMP)
    for(let i=0;i<6;i++){
      const a=t*18+i*tau/6+phase
      s.rod([x,y,z-6],[x+r*.69*cos(a),y+r*.69*sin(a),z-6],r*.06,0x749bbb,METAL)
    }
    s.dot(x,y,z-6,r*.26,dark,METAL)
    s.dot(x,y,z-8,r*.12,col,LAMP)
  }
  function car(s,t,kind){
    const cab=kind===0,patrol=kind===2
    const color=cab?lemon:patrol?0xb6c4ed:0x4f185c,accent=cab?aqua:patrol?blue:pink
    s.put('speeder',0,0,0,1,1,1,color,METAL)
    s.put('speeder',0,3,0,1.01,.56,1.013,ink,METAL)
    s.put('canopy',1,-11,0,1,1,1,0x164283,GLASS)
    s.put('canopy',1,-13,0,.91,.98,.71,color,METAL)
    s.line([[-53,-11,-14],[-20,-27,-15],[8,-27,-15],[42,-11,-13]],1.85,accent,METAL)
    s.rod([3,-26,-16],[12,-11,-18],1.67,ink,METAL)
    s.rod([-24,-26,-14],[-26,-13,-17],2.24,color,METAL)
    s.cut(-13,9,-21,87,5,5,ink,METAL)
    s.box(-8,11,-23,119,1.63,5,accent,LAMP)
    if(!cab){
      s.illuminate(93,-4,-31,239,ice,.93,.64)
      s.illuminate(-14,15,-41,177,accent,.78,.47)
    }
    for(let d of [-1,1]){
      s.cut(7,-3,22*d,74,2,2,accent,LAMP,-.1)
      s.cut(-4,-4,22*d,67,2,2,aqua,LAMP,.16)
      s.cut(67,-3,17*d,19,4,5,ice,LAMP,.115)
      s.cut(-74,-2,17*d,12,4,6,red,LAMP)
      s.flare(73,-2,20*d,27,ice,1.15)
      s.light(-124,-3,20*d,71,2.7,red,.92)
      for(let j of [-1,1]){
        if(!cab)wheels(s,t,j*51,7,d*21,15.6,accent,j*13)
        else{
          s.disc(j*51,7,d*21,12,9,dark,METAL)
          s.ring(j*51,7,d*26,10,1.46,aqua,LAMP)
          S.fan(s,t*12,j*51,7,d*27,9,0xbe92d9,6)
          s.light(j*51,22,d*24,15,27,aqua,.81,0,2)
        }
      }
    }
    if(cab){
      s.cut(-9,-31,0,35,12,11,ink)
      s.text('TAXI',-9,-31,-7,8.61,lemon,LAMP)
    }else if(patrol){
      s.cut(-9,-30,0,33,5,12,ink,METAL)
      for(let j of [-1,1]){
        const c=j===1?blue:red,k=sin(t*7.21)*j*.45+.56
        s.cut(-9+j*9,-34,0,13,6,12,shade(c,k),LAMP)
        s.flare(-9+j*9,-34,-7,46,c,k)
        if(!s.w.low)s.illuminate(-9+j*9,-34,-29,246,c,k*1.09,.5)
      }
      s.text('09',-7,-3,-26,12,ice)
    }else{
      s.rod([-63,-14,0],[-71,-22,0],3,iron,METAL)
      s.cut(-71,-22,0,21,4,51,accent,METAL)
    }
    s.light(0,18,-18,113,8,accent,.67)
  }

  function courier(s,t){
    for(let d of [-1,1]){
      wheels(s,t,32*d,0,-2,14.47,0xffd435,0)
      s.rod([32*d,0,-7],[0,-11,0],2.46,iron,METAL)
    }
    s.cut(-8,-10,0,54,16,17,0x069477,METAL)
    s.cut(21,-17,0,14,26,18,0x39cdf1,METAL,-.47)
    s.cut(-14,-21,0,34,5,16,ink)
    s.cut(-32,-27,0,23,21,16,0xff6535,METAL)
    s.box(-32,-30,-9,21,4,1,lemon,LAMP)
    s.cut(26,-26,-1,14,8,11,ice,LAMP)
    s.flare(32,-26,-7,31,aqua,.82)
    s.illuminate(33,-24,-18,153,aqua,.93,.61)
    s.glow(-45,-23,-9,13,red,.89)
    s.rod([-5,-21,-4],[10,-39,-4],10,0x4635aa,LEATHER,'drum')
    s.ball(11,-45,0,13,12,12,lemon,METAL)
    s.ball(16,-44,-5,10,7.4,9,ink,GLASS)
    s.line([[9,-33,-7],[13,-27,-11],[25,-28,-9]],3.89,0x0a568a,METAL)
    s.line([[-6,-19,-9],[9,-12,-11],[1,0,-12]],4.6,ink,LEATHER)
    s.group(-34,-37+cos(t*10),0,()=>S.cat(s,t,0xffe8b7,false),0,.29,.053*sin(t*7),1.44)
    s.light(-97,-18,-3,69,2.43,lemon,.79)
  }
  // A live 3D puppet show tied to the actors. It follows tags, direction,
  // hits, jumps and projectiles without capturing the game into a texture.
  function puppet(s,t,f,x,y,a,dir,col){
    s.group(x,y,0,()=>{
      const arm=a?10:2.8+sin(t*4),color=f?.flash?0xfffdbe:col,id=f?.id??(dir>0?0:4)
      const wobble=sin(5*t+.4*x)
      s.put('pod',0,-15,0,id===2?7.6:5.1,7,3.74,color,SCREEN)
      s.cut(0,-22,0,9,8,7,ink)
      s.cut(0,-23,-2,10,3,4,color,SCREEN)
      // Tiny silhouette cues remain readable even after a tag or assist.
      if(id===0){
        s.cut(4,-21,-1,8,4,6,color,SCREEN)
        for(let i=0;i<3;i++)s.rod([-2,-25+i*2,0],[-10,-30+4*i+wobble,0],3,lemon,SCREEN,'tip')
      }else if(id===1){
        s.line([[-2,-25,0],[-8,-29,0],[-14,-25+wobble,0],[-16,-16+3*wobble,1]],3,color,SCREEN)
      }else if(id===2){
        for(const d of [-1,1])s.cut(d*6,-16,d,7,7,6,color,SCREEN)
        s.dot(0,-14,-4,2.4,aqua,SCREEN)
      }else if(id===3){
        s.ball(-4,-26,1,7.3,6.8,4,color,SCREEN)
        s.ring(-5,-17,4,10.3,1,lemon,SCREEN)
      }else if(id===4){
        for(const d of [-1,1])s.dot(d*4,-26,1,2.6,color,SCREEN)
        s.line([[-4,-12,1],[-13,-9,1],[-18,-13+wobble*3,1]],2.5,color,SCREEN)
      }else if(id===5){
        for(const d of [-1,1])s.rod([-2,-25,0],[-6+d*4,-31,1],3.6,pink,SCREEN,'tip')
        s.ball(-6,-19,2,5,10,3,ink)
      }else if(id===6){
        s.rod([0,-21,1],[-5,-33,1],7,color,SCREEN,'tip')
        s.rod([0,-17,4],[-8,-1,3],5.7,color,SCREEN)
      }else{
        for(const d of [-1,1]){
          s.dot(d*4,-26,0,3,color,SCREEN)
          s.dot(d*4+1,-26,-2,1.32,lemon,LAMP)
        }
      }
      s.rod([4,-17,0],[6+arm,-18+sin(t*7.2),0],2.08,color,SCREEN)
      s.dot(6+arm,-18,-1,2.93,ice,LAMP)
      s.rod([-3,-16,-3],[-6,-10,-5],1.99,color,SCREEN)
      for(let d of [-1,1]){
        const bend=d*7+sin(t*3.6)
        s.line([[1,-12,0],[bend*.82,-6,0],[bend,0,0]],2.24,color,SCREEN)
      }
      if(a)s.light(15,-17,0,12,7,lemon,.81,0,4)
    },0,0,f?.stun?.28:0,dir,1,1)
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
        s.rod([d*96,-211,0],[d*64,-36,0],2.68,ink,METAL)
        s.rod([d*96,-211,-2],[d*64,-36,-2],.83,pink,LAMP)
      }
      s.cut(0,0,0,191,94,16,ink,METAL)
      s.cut(0,0,-8,181,88,5,tint(0x462044,pink,on),SIGN)
      s.cut(0,0,-12,177,84,2,0x070726)
      s.box(0,0,-14,164,73,3,0x36236b,SCREEN)
      s.box(0,28,-16,164,17,1.3,0x170e47,SCREEN)
      for(let i=-6;i<=6;i++)s.rod([11*i,20,-17],[14*i,36,-17],.33,pink,SCREEN)
      for(let i=0;i<3;i++)s.box(0,20+i*6,-17,163,.74,1,blue,SCREEN)
      s.cut(0,-31,-16,164,12,2,ink)
      s.dot(-72,-31,-18,2.31,tint(0x5b1639,red,.5+.5*cos(t*4)),LAMP)
      s.text('LIVE',-53,-31,-18,7.3,ice)
      s.text(scene.best?scene.best+' HITS':'WARD TV',71,-31,-18,7.3,aqua,LAMP,1)
      s.light(-36,0,-17,74,36,aqua,.24*picture)
      s.light(49,0,-17,68,36,pink,.26*picture)
      s.illuminate(0,0,-42,221,0x8477ff,.5*picture,.37)
      if(g.teams){
        const left=g.point(0),right=g.point(1)
        const focus=(left.x+right.x)*.5,zoom=min(.29,105/max(1,abs(left.x-right.x)))
        for(const f of g.cast()){
          const x=(f.x-focus)*zoom,y=21-min(f.y*.111,22)
          if(abs(x)>69)continue
          const col=Number.parseInt(f.def.color.slice(1),16)
          s.group(0,0,-23,()=>puppet(s,t,f,x,y,f.action,f.dir,col))
        }
        for(const shot of g.shots)if(abs((shot.x-focus)*zoom)<75)s.glow((shot.x-focus)*zoom,21-shot.y*.11,-24,11,lemon,1.)
      }else{
        for(let d of [-1,1]){
          const u=mod(t+.67*d,2.6)
          s.group(0,0,-23,()=>puppet(s,t,null,-d*(27+15*cos(t*2.2)),21-(u<.9?16*sin(u*PI/.9):0),u>1.81,d,d>0?aqua:pink))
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
      for(let j=-1;j<=1;j++)s.flare(64*j,43,-14,13,pink,.71*smooth(.83,.99,late-.17*(1+j)))
    },1,0,.05*sin(t*.74),.045*damp*cos(4.77*brake),.83,.83*down)
  }
  function traffic(s,w){
    const {travel,t,low}=w
    const taxi=866-mod(t*94+412,1208)
    s.at(taxi,135+12*sin(t*1.64),752,()=>car(s,t,0),.55,.14*cos(t),PI,-.054*cos(t))
    function drive(x,j=0){
      if(x<=-362||x>=1012)return
      const z=260+61*j,size=.91-j*.15
      const light=smooth(-362,-138,x)*smooth(1012,803,x)
      s.at(x,atRoad(w,z)-23*size,z,()=>{
        s.radiance(light,()=>car(s,t,j?2:1))
      },size,0,.061*cos(t),.008*sin(t*9))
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
        s.box(213*d,-.56,1632,12,.86,2721,0x928391,GRATE)
        for(let j=0;j<33;j++){
          const x=213*d,z=601+73*j
          s.cut(x-108*d,-.12,z,116,.57,20,0x7c8295,0)
          s.cut(x,-12,z,6,24,6,iron,METAL)
          s.box(x,-21,z,7,2.15,7,d>0?aqua:pink,SIGN)
          s.light(x,-22,z-3,17,11,d>0?aqua:pink,.71)
        }
      }
      for(let j=0;j<2;j++)s.box(0,-1,261+j*9,1680,1,2.6,0xdb8e34)
      for(let i=-10;i<=10;i++)s.box(i*99,-.85,392,54,.62,6,0x9eaac1)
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
      s.at(x,atRoad(w,205)-17.7-1.4*abs(sin(egg*8)),205,
        ()=>s.radiance(smooth(0,.53,egg)*smooth(9.4,8.62,egg),()=>courier(s,t)),1.22,0,.15,.027*sin(t*7))
    }
    if(reveal>0)broadcast(s,w)
    for(let i=0;i<(low?84:412);i++){
      const u=hash(i),x=mod(hash(i*33)*921-t*(94+61*u),892)-128,y=mod(hash(i*48)*377+t*(336+216*u),377)-20
      s.at(x,y,113+988*hash(i+63),()=>s.light(0,0,0,.43+.4*u,6+13*u,i%3?ice:0xff99be,.22+.27*u,.28))
    }
  }
})(globalThis.Riot.Sets)
