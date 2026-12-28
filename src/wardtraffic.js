// Ward TV motor pool. A cel is drawn at the cabinet's native pixel pitch.
// Keep moving parts on that grid, then project the whole vehicle once.
'use strict'
;((R)=>{
  const {round,floor,min,max,abs,cos,sin,PI}=Math
  const ink='#090c28',night='#191443',steel='#4f598c',chrome='#8ca9dd',ice='#bdedff',
    white='#fffced',cyan='#33ffff',sea='#118ab9',blue='#2464ef',purple='#5d2c87',
    pink='#ff2686',rose='#ff87bb',red='#ff3540',wine='#91204c',orange='#ff7929',gold='#ffcb38'
  const cells=new Map()
  // Reuse both the finished drawings and the small transparent animation
  // buffers. Names and dimensions are fixed, independent of time and camera.
  function cel(name,w,h,draw){
    let b=cells.get(name)
    if(!b){
      b=new R.telecast.Bitmap(w,h)
      b.c.translate(w/2,h/2)
      cells.set(name,b)
      if(draw)draw(b)
    }else if(!draw)b.c.clearRect(-w/2,-h/2,w,h)
    return b
  }
  function stamp(b,s,x=0,y=0){
    b.layer(s,x-s.canvas.width/2,y-s.canvas.height/2)
  }
  function project(b,s,position,k=1,lean=0){
    const {x,y,scale}=position,{width,height}=s.canvas
    const w=round(width*2*scale*k),h=round(height*2*scale*k)
    b.c.save()
    b.c.translate(round(x),round(y))
    if(lean)b.c.rotate(lean)
    b.c.drawImage(s.canvas,-round(w/2),-round(h/2),w,h)
    b.c.restore()
  }
  function pixels(b,x,y,colors,rows){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]!=='.')b.dot(x+i,y+j,colors[row[i]])
    })
  }
  function beam(b,x,y,dir,col,span){
    b.box(x-3,y-1,7,3,col+'42')
    b.box(x-1,y-2,3,5,col+'50')
    b.box(dir>0?x:x-span,y,span,1,col+'52')
    b.box(dir>0?x:x-span/2,y,span/2,1,col+'87')
    b.box(x-1,y,3,1,white)
  }

  // Five coaches. Each one is 260 x .46 world units along the rail, or
  // 59.8 pixels here. Lay out the consist together so rounding never opens
  // a seam between two bellows. The left cab is the rear marker.
  function coach(b,i){
    const end=i===0||i===4
    const edge=end?14:28
    b.box(-30,-4,60,8,ink)
    b.box(-29,-4,edge+29,7,'#5d86cd')
    b.box(-28,-4,edge+28,1,ice)
    b.box(-29,-3,edge+29,1,'#a4baff')
    b.box(-29,-2,edge+29,4,'#212757')
    b.box(-29,1,edge+29,1,'#3d68d2')
    b.box(-29,2,edge+29,1,chrome)
    b.box(-28,3,edge+28,1,purple)
    b.box(-27,3,edge+26,1,pink)
    b.box(-29,-3,1,6,steel)
    b.box(-27,-5,17,1,steel)
    b.box(-24,-5,8,1,chrome)
    for(let j=-5;j<=(end?2:5);j++){
      const x=round(j*4.6),seed=(37*j+13*i+205)%7
      if(j===-4||j===2){
        b.box(x-2,-3,5,7,ink)
        b.box(x-1,-3,3,6,chrome)
        b.box(x-1,-2,3,2,cyan)
        b.box(x,-2,1,6,night)
        b.dot(x,-3,white)
      }else{
        b.box(x-1,-2,3,3,seed===2?'#318fb8':'#40d6ed')
        b.box(x-1,-2,3,1,seed===4?white:ice)
        if(seed>1){
          b.dot(x+(seed%2),-1,night)
          b.box(x,0,2,1,night)
        }
      }
    }
    if(end){
      // Raked windscreen glazing, two-piece splitter and tapered nose.
      b.c.clearRect(14,-5,16,10)
      b.poly(ink,12,-5,17,-5,29,0,30,3,27,4,12,4)
      b.poly(chrome,12,-4,17,-4,28,1,28,3,12,3)
      b.box(12,-2,4,2,night)
      b.box(13,-2,2,2,sea)
      b.poly(ink,16,-4,18,-4,26,0,24,1,18,-1)
      b.line(18,-3,23,-1,sea)
      b.line(20,-2,21,-2,cyan)
      b.box(12,1,9,1,blue)
      b.box(16,2,8,1,ice)
      b.box(25,1,4,2,i?red:cyan)
    }else b.box(28,-3,1,6,steel)
    for(const x of [-18,end?15:18]){
      b.box(x-5,4,11,1,steel)
      for(const d of [-3,3]){
        b.box(x+d-1,4,3,2,ink)
        b.dot(x+d,4,chrome)
      }
    }
    if(i%2){
      b.box(-7,-5,14,1,night)
      b.line(-3,-5,4,-7,ink)
      b.line(4,-7,0,-8,ink)
      b.box(-2,-8,5,1,orange)
      b.dot(4,-7,rose)
    }
  }
  function rail(b,street){
    const {metro,t,low}=street
    const pos=street.project(metro.x-299,154,1158)
    if(abs(pos.x-160)>160+330*pos.scale)return
    const s=cel('rail',336,20)
    for(let i=0;i<5;i++){
      const x=(2-i)*60
      const body=cel('coach'+i,60,16,image=>coach(image,i))
      s.c.save()
      s.c.translate(x,0)
      if(i===4)s.c.scale(-1,1)
      stamp(s,body)
      // Reflections of fixed signs race backwards across the glass.
      const dx=round((34-(metro.x*.5+x+155)%34)%34)-28
      for(let j=dx;j<12;j+=34)s.line(j,-3,j-2,1,'#fff7ff83')
      if(!low&&i%2&&(floor(t*19)+i*7)%47===0){
        s.line(-4,-9,1,-7,cyan);s.dot(-2,-8,white)
      }
      s.c.restore()
    }
    beam(s,147,1,1,cyan,19);s.box(-151,1,6,1,red)
    project(b,s,pos)
  }

  function cab(b){
    b.poly(ink,-21,1,-20,-4,-12,-7,-5,-12,10,-12,16,-8,20,-4,20,3,13,5,-16,5)
    b.poly('#c56127',-20,0,-19,-3,-10,-7,-4,-11,10,-11,16,-7,19,-4,19,2,14,4,-17,4)
    b.poly(gold,-20,0,-18,-4,-11,-6,-4,-11,9,-11,14,-8,18,-5,18,0)
    b.poly(ink,-12,-5,-4,-10,10,-10,14,-7,14,-5)
    b.poly('#243873',-9,-5,-4,-9,9,-9,13,-7,13,-5)
    b.line(-9,-6,-4,-9,cyan);b.line(-7,-6,-3,-9,sea)
    b.box(1,-9,2,4,ink);b.box(9,-9,1,4,ink)
    b.line(5,-6,7,-9,'#7b70c6')
    b.box(-6,-6,3,1,white)
    b.box(-3,-11,12,1,'#ffe987')
    b.box(-14,-5,27,1,'#ffed9c')
    b.box(-10,-2,21,3,ink)
    for(let j=-8;j<9;j+=2)b.box(j,-2+((j+8)/2%2),2,1,gold)
    b.box(2,-5,1,8,'#94462c');b.box(4,-4,3,1,ink)
    b.box(-10,2,20,1,cyan);b.box(-10,3,20,1,sea)
    b.box(-19,-2,3,2,white);b.box(18,-3,2,3,red)
    b.box(-3,-14,10,3,ink)
  }
  function air(b,street){
    const {taxi:pose,t,low}=street
    const {x,y,z,size,pitch,power,trim}=pose,pos=street.project(x,y,z)
    if(abs(pos.x-160)>160+95*pos.scale)return
    const s=cel('air',90,52)
    stamp(s,cel('cab',46,38,cab))
    for(const j of [-1,1]){
      const u=j*13,h=low?4:round(6+power*3+sin(t*25+j))
      // Vector both nozzles in the same direction. The fans counterrotate.
      for(let i=0;i<h;i++){
        const d=round(trim*i),w=i<h/3?3:i<h*.72?2:1
        s.box(u-w+d,7+i,2*w+1,1,i===0?white:i<3?cyan:'#36f1ff72')
        s.dot(u+d,7+i,ice)
      }
      s.oval(u,1,5,5,ink);s.oval(u,1,4,4,cyan);s.oval(u,1,3,3,night)
      s.box(u-2,-4,5,1,gold);s.dot(u+3,-2,white)
      for(let i=0;i<6;i++){
        const a=(t*12+power)*j+PI*i/3
        s.line(u,1,u+2.55*cos(a),1+2.55*sin(a),i%2?sea:chrome)
      }
      s.dot(u,1,white);s.box(u-2,6,5,1,steel)
    }
    beam(s,-19,-1,-1,cyan,13)
    s.box(19,-2,14,1,'#ff386885')
    const tilt=round(pitch*28)/28,k=size/.55
    project(b,s,pos,k,tilt)
    // Track the pivot on the roof but keep the matrix of bulbs level.
    // At three pixels per letter a rotated sign loses whole strokes.
    const sx=round(pos.x)+round((2*cos(tilt)+12*sin(tilt))*2*pos.scale*k)
    const sy=round(pos.y)+round((2*sin(tilt)-12*cos(tilt))*2*pos.scale*k)
    b.box(sx-9,sy-6,19,7,ink)
    b.box(sx-8,sy-7,17,1,gold)
    b.text('TAXI',sx-7,sy-5,'#ffdf58')
  }

  // Wheel angle follows distance, including during braking and the
  // reduced-motion chase. Keep the caliper fixed behind the spokes.
  function wheel(b,x,r,angle,rim,count=7){
    b.oval(x,-r+1,r,r-1,ink)
    b.oval(x,-r,r-1,r-1,rim)
    b.oval(x,-r,r-2,r-2,night)
    b.box(x+2,-r-2,2,3,orange)
    for(let i=0;i<count;i++){
      const a=angle+i*2*PI/count,c=cos(a),s=sin(a)
      b.line(x+c,-r+s,x+(r-2.3)*c,-r+(r-2.3)*s,i%2?steel:chrome)
      if(s<-.2)b.dot(x+(r-2.3)*c,-r+(r-2.3)*s,ice)
    }
    b.oval(x,-r,1,1,ink);b.dot(x,-r,rim)
    b.box(x-1,-2*r+1,3,1,ice)
    b.dot(x-r+2,-r+2,rose)
  }
  function fenders(b,x,r,paint,edge){
    for(const d of [-x,x]){
      b.oval(d,-r,r+2,r+2,paint)
      b.oval(d,-r,r+1,r+1,ink)
      b.c.clearRect(d-r-2,-r+2,2*r+5,r+1)
      b.box(d-3,-r*2-2,7,1,edge)
      b.line(d+5,-r*2-1,d+7,-r*2+1,edge)
      b.line(d-7,-r*2+2,d-5,-r*2,rose)
    }
  }
  function fastback(b){
    // Short deck, aerofoil on twin struts, wraparound glass and a low
    // pop-up lamp. The two ribbons cross behind the side intakes.
    b.poly(ink,-40,-14,-35,-17,-27,-18,-11,-24,2,-24,21,-16,31,-15,40,-9,40,-4,-38,-4)
    b.poly('#751941',-39,-14,-34,-16,-28,-17,-10,-23,2,-23,20,-15,31,-14,39,-9,39,-5,-37,-5)
    b.poly('#be2a75',-37,-14,-29,-17,-9,-23,3,-23,20,-16,31,-14,38,-10,28,-10,-24,-9)
    b.line(-34,-16,-27,-17,rose);b.line(-27,-17,-10,-23,'#ffa8c9')
    b.box(-11,-23,14,1,ice)
    b.poly(ink,-23,-15,-11,-22,4,-22,20,-15)
    b.poly('#2b3e84',-21,-15,-10,-21,3,-21,16,-15)
    b.poly('#4c50a7',-17,-15,-10,-21,-2,-21,5,-15)
    b.line(-12,-16,-9,-21,ink);b.line(-5,-16,-2,-21,chrome)
    b.line(4,-21,16,-16,cyan);b.line(7,-20,15,-17,ice)
    b.box(-23,-15,42,1,chrome)
    b.box(6,-17,5,2,pink);b.box(7,-17,4,1,ice)
    b.line(17,-15,30,-14,ice);b.line(31,-14,37,-11,rose)
    b.box(-11,-14,4,1,night);b.box(-9,-14,3,1,ice)
    b.poly(ink,-20,-10,-17,-13,11,-12,18,-14,12,-6,-14,-6)
    b.poly('#413471',-15,-11,9,-11,16,-13,6,-8,-6,-7)
    b.line(-15,-8,6,-10,pink);b.line(5,-10,16,-13,rose)
    b.line(-16,-13,12,-8,cyan)
    for(let i=0;i<3;i++)b.line(-15+i*2,-12,-16+i*2,-9,ink)
    b.box(-17,-6,34,2,ink);b.box(-16,-6,32,1,pink)
    b.box(-8,-6,11,1,rose)
    b.box(-38,-13,9,4,ink)
    b.box(-39,-7,7,2,steel);b.box(-39,-6,5,1,night)
    b.line(-28,-16,-33,-21,ink);b.line(-27,-16,-32,-21,chrome)
    b.box(-40,-22,14,3,ink);b.box(-39,-22,12,1,rose);b.box(-37,-21,9,1,pink)
    b.box(31,-11,7,4,ink);b.line(31,-10,37,-9,cyan);b.box(33,-9,4,1,white)
    b.box(34,-6,7,1,chrome)
    fenders(b,24,7,'#b33787',rose)
  }
  function interceptor(b){
    b.poly(ink,-34,-13,-31,-15,-20,-16,-11,-22,4,-22,16,-15,29,-14,33,-12,33,-4,-33,-4)
    b.poly('#7486c8',-33,-12,-31,-14,-19,-15,-10,-21,4,-21,15,-14,29,-13,32,-11,32,-5,-32,-5)
    b.poly('#d5d8ff',-32,-9,-32,-13,-20,-15,-12,-21,4,-21,15,-15,30,-13,32,-10,25,-8,-29,-8)
    b.line(-27,-14,-32,-24,ink);b.dot(-32,-24,pink)
    b.line(-31,-14,-20,-15,rose);b.line(-19,-15,-10,-21,ice)
    b.box(-12,-21,16,1,white)
    b.poly('#191b52',-19,-14,-10,-20,4,-20,14,-14)
    b.poly('#3d5199',-15,-14,-10,-19,3,-19,9,-14)
    b.line(-8,-19,-9,-14,ink);b.line(2,-19,4,-14,ink)
    b.line(-6,-15,-4,-19,'#a575d0');b.line(4,-20,12,-15,cyan)
    b.box(-16,-14,33,1,white)
    b.box(5,-16,5,2,ink);b.box(6,-16,4,1,ice)
    b.box(-16,-13,32,8,'#1b2865')
    b.box(-15,-13,30,1,blue);b.box(-16,-6,32,1,chrome)
    b.line(10,-12,8,-6,steel)
    b.poly(gold,-11,-9,-8,-12,-5,-9,-8,-6)
    b.dot(-8,-9,blue);b.dot(-8,-11,white)
    b.text('09',-3,-12,ice)
    b.box(-13,-5,26,1,blue)
    b.box(-32,-12,6,3,wine);b.box(-33,-6,6,1,chrome)
    b.box(26,-12,6,3,ink);b.box(26,-11,5,1,white)
    b.box(27,-10,4,1,cyan);b.box(27,-6,5,1,steel)
    b.box(31,-13,2,9,ink);b.box(31,-12,1,7,chrome)
    b.box(-11,-24,15,3,ink);b.box(-10,-22,14,1,steel)
    fenders(b,20,6,'#4567ad',ice)
  }
  // Rain breaks the lights into staggered horizontal ripples. Anchor
  // the pattern to the pavement, so it passes underneath the car.
  function slick(b,x,y,span,color,phase){
    for(let i=0;i<5;i++){
      const u=(i*53+phase)&15
      const w=max(1,round(span*(1-i*.16)))
      b.box(x-w/2+(u-7)*.4,y+i*2,w,1,color+(i<2?'73':'40'))
      b.box(x+u-5,y+i*2+1,2+i%3,1,color+'59')
    }
  }
  function splash(b,x,travel,a){
    for(let i=0;i<5;i++){
      const u=(travel*.011+i*.227+42)%1
      b.box(x-4-15*u,-1-a*4*u*(1-u),1+3*u,1,'#99e5ff85')
    }
  }
  function car(b,street,{pose,index}){
    const {x,z,shock,brake,yaw}=pose
    if(x<=-362||x>=1012)return
    const pos=street.project(x,street.road(z),z)
    if(abs(pos.x-160)>160+130*pos.scale)return
    const cop=!!index,r=cop?6:7,d=cop?20:24,axle=cop?31:36
    const s=cel('road',132,60)
    const color=cop?blue:pink,k=floor(x*.25)
    const glow=sin(street.t*7.21)
    s.oval(0,0,axle+3,2,'#100e2dc9')
    slick(s,0,0,2*d,color,k)
    slick(s,-axle,0,10,red,k+1);slick(s,axle,1,15,cyan,k+4)
    if(cop&&!street.low)slick(s,-6,2,18,glow>0?blue:red,k+7)
    const h=-round(shock*.83)
    s.c.save()
    s.c.translate(0,h)
    stamp(s,cop?cel('police',72,54,interceptor):cel('coupe',86,54,fastback))
    const glint=round((x*.47+218)%55+19*yaw)-24
    if(glint>=-11&&glint<4){
      s.line(glint,-15,glint+3,-19,'#f2eaffad')
      s.line(glint+2,-15,glint+5,-19,'#9cd8ff80')
    }
    const stop=brake>.08
    for(let i=0;i<3;i++)s.box(-axle-1+i*2,cop?-11:-12,1,2,stop?rose:red)
    s.box(-axle-(stop?22:12),-11,stop?22:12,1,stop?'#ff306dc2':'#ff3d716e')
    if(cop)for(const j of [-1,1]){
      const u=-4+j*4,lit=glow*j>.03,c=j<0?red:blue
      s.box(u-3,-24,7,2,lit?c:j<0?wine:purple)
      s.box(u-2,-24,5,1,lit?white:c)
      s.dot(u,-23,ink)
      if(lit&&!street.low){
        s.box(u-8,-24,17,1,c+'ad')
        s.box(u-1,-25,3,3,white)
        s.box(u-4,-21,10,2,c+'83')
      }
    }
    beam(s,axle,cop?-11:-9,1,cyan,23)
    s.c.restore()
    const angle=x/(15.6*(cop?.76:.91))
    for(const j of [-d,d]){
      wheel(s,j,r,angle,color)
      if(!street.low)splash(s,j,x+j,3)
    }
    project(b,s,pos)
  }

  // The courier's passenger peeks over the two brass buckles. Its paws
  // stay on the rim while its head bobs and turns with the rider.
  function parcel(b){
    pixels(b,-29,-34,{k:ink,w:white,r:red,b:'#a12c34',s:steel,a:orange,y:gold,p:wine},[
      '.kkkkkkkkkkkkkkkkk.',
      'kyyyyyyyyyyyyyyyywk',
      'kaaakaaaaaaaaakaaak',
      '.krrkrrrrwrrrrkrrk.',
      '.kkywkkbbwbkkkywkk.',
      '.kksykkbwbwbkksykk.',
      '.kbbkbbwbbbwbbkbbk.',
      '.kbbkbwbbbbbwbbkbk.',
      '.kbbkbbwbbbwbbkbbk.',
      '.kppkpppwpwpppkppk.',
      '.kppkppppwppppkppk.',
      '.kppkpppppppppkppk.',
      '..kkkkkkkkkkkkkkk..'
    ])
  }
  function passenger(b){
    pixels(b,-7,-6,{k:ink,w:white,p:'#f87783',f:'#ffd4a5',a:'#e89764',s:'#e7a1a0'},[
      '.kk.........kk.',
      '.kwkk.....kkwk.',
      '.kwpwkkkkkwpwk.',
      '.kwppwwfwwppwk.',
      '.kwwwwwfwwwwwk.',
      'kfwwwwwfwwwwffk',
      'kffwwwwwwwwfffk',
      'kfpwwwwwwwwwpfk',
      '.kfwwwspswwwfk.',
      '..kaawwwwwaak..',
      '...kkfffffkk...',
      '.....kkkkk.....'
    ])
  }
  function kitten(b,t,check){
    const x=-20,y=-39+round(sin(t*2.6)*.56)
    b.box(x-5,-36,11,3,sea);b.box(x-4,-35,8,2,cyan)
    stamp(b,cel('cat',18,14,passenger),x,y)
    const look=check>.5?0:1,closed=abs(t%3.48-2)<.10
    for(const d of [-1,1]){
      const u=x+d*3+look
      b.box(u-1,y,2,closed?1:2,ink)
      if(!closed)b.dot(u-1,y,white)
      b.box(x+d*5-1,y+2,2,1,rose)
      b.box(x+d*6-2,-34,5,3,ink)
      b.box(x+d*6-1,-34,3,2,white)
      b.dot(x+d*6,-33,'#edb285')
    }
    b.dot(x+look,y+2,wine)
    b.dot(x+look-1,y+3,night);b.dot(x+look+1,y+3,night)
  }
  function helmet(b){
    pixels(b,-10,-9,{k:ink,m:night,s:steel,b:'#205092',g:gold,o:orange,w:white,c:cyan,h:'#ffe980'},[
      '......kkkkkkk........',
      '....kkhwwwhhgkk......',
      '...khwwwhhhhgggk.....',
      '..khwwhhhgggggggk....',
      '..khwhggggggggoook...',
      '.khhgggggggkkkkkkkk..',
      'kggggggggkkbbcccccck.',
      '.kkogkkkkkbcbbsbbbssk',
      '...kkccckkbbmmmmbbbbk',
      '...kokckckmmkkkkmmmk.',
      '...kokckkckkkkkkkkkk.',
      '...kokccckkkkoogggok.',
      '....kookkkkkogggggok.',
      '.....kookkkkgooookk..',
      '......kkookkkookk....',
      '........kkkkkkk......'
    ])
  }
  function jacket(b){
    b.poly(ink,-9,-19,-7,-29,0,-36,8,-35,11,-29,16,-29,16,-23,6,-23,7,-17,-5,-16)
    b.poly('#4b2b89',-8,-22,-6,-28,1,-35,6,-34,5,-30,9,-24,2,-21)
    b.line(-7,-27,0,-34,'#bd75f4')
    b.line(-7,-25,0,-32,'#8751ce')
    b.line(-7,-23,-1,-21,orange)
    b.poly('#7c4bc5',1,-31,5,-33,10,-26,15,-27,15,-24,7,-24)
    b.box(3,-32,3,3,gold);b.dot(4,-31,cyan)
    b.box(8,-27,2,3,ink)
    b.box(11,-27,2,4,gold);b.box(13,-28,4,5,ink)
    b.box(13,-27,3,1,chrome)
    b.poly(ink,-7,-22,-1,-22,8,-19,9,-16,5,-10,8,-8,7,-5,-2,-5,-3,-10,2,-15,-7,-17)
    b.poly('#353162',-6,-21,-2,-21,7,-18,6,-15,1,-16,-5,-18)
    b.line(-4,-21,4,-19,'#856797')
    b.box(4,-18,3,3,steel)
    b.line(4,-14,0,-8,'#575483');b.box(0,-10,4,3,'#772951')
    b.box(-1,-7,7,1,orange)
  }
  function scoot(b){
    for(const j of [-20,20]){
      b.oval(j,-9,10,10,ink)
      b.oval(j,-9,10,9,sea)
      b.c.clearRect(j-11,-9,23,11)
      b.box(j-3,-19,7,1,cyan)
    }
    b.poly(ink,-26,-21,-19,-23,-1,-22,7,-15,14,-18,21,-16,15,-6,2,-5,-21,-12)
    b.poly('#14c8b5',-24,-20,-2,-20,7,-13,13,-15,14,-9,-4,-9,-20,-16)
    b.poly('#117998',-23,-18,-5,-18,2,-14,0,-11,-18,-12)
    b.box(-28,-23,25,3,ink);b.box(-26,-20,5,2,red)
    b.box(-21,-19,15,1,cyan)
    for(let i=0;i<3;i++)b.line(-16+3*i,-17,-17+3*i,-14,ice)
    b.poly(ink,7,-27,15,-30,21,-21,20,-17,16,-12,15,-7,11,-7,8,-13)
    b.poly('#15e3cf',8,-26,15,-29,19,-21,15,-13,14,-8,12,-9,9,-15)
    b.line(9,-22,12,-12,sea)
    b.oval(16,-24,5,5,ink);b.oval(16,-24,4,4,sea)
    b.box(17,-27,3,7,cyan);b.box(18,-27,2,6,white)
    b.line(14,-30,12,-34,chrome)
    b.box(11,-35,4,2,ink);b.dot(12,-35,ice)
    stamp(b,cel('parcel',64,72,parcel))
  }
  function courier(b,street){
    const {bike,t,low}=street
    if(!bike)return
    const {x,z,wind,shock,check}=bike,pos=street.project(x,street.road(z),z)
    if(abs(pos.x-160)>160+110*pos.scale)return
    const s=cel('ride',112,102)
    const h=round(-shock*.77+wind*.41)
    s.oval(-1,0,29,2,'#100b35b5')
    slick(s,-21,0,13,red,floor(x/4));slick(s,20,0,16,cyan,floor(x/4))
    s.c.save();s.c.translate(0,h)
    stamp(s,cel('teal',66,72,scoot))
    kitten(s,t,check)
    stamp(s,cel('jacket',40,76,jacket))
    // A free end blows past the collar. The helmet's moving visor and
    // cheek light turn towards the player for the courier's double take.
    for(let i=0;i<13+wind*4;i++){
      const v=-34-.36*i+sin(i*.46-t*13)*i*.093
      s.box(4-i,v,1,3-i*.09,i%5===0?rose:red)
    }
    s.box(0,-35,10,3,wine);s.box(2,-34,7,1,red)
    const u=round(check*2)
    stamp(s,cel('helmet',24,22,helmet),7-u,-38)
    s.line(10-u*2,-39,11-u*2,-41,white)
    s.dot(12-u*2,-40,cyan)
    beam(s,19,-24,1,cyan,15)
    s.box(-46,-20,23,1,'#ff477499')
    s.c.restore()
    for(const j of [-20,20]){
      wheel(s,j,9,x/(1.22*14.47),gold,5)
      const end=j<0?-3:15,y=j<0?-11:-20+h
      s.line(j,-9,end,y,chrome);s.line(j,-8,end,y+1,steel)
      s.dot(j,-9,gold)
      if(!low)splash(s,j,x+j,3)
    }
    s.line(-26,-12,-12,-7,ink);s.line(-26,-13,-12,-8,steel)
    s.line(-26,-14,-12,-9,chrome);s.box(-27,-14,2,4,ink)
    project(b,s,pos)
  }
  R.wardTraffic=(bitmap,street,layer)=>{
    if(layer==='rail')rail(bitmap,street)
    if(layer==='air')air(bitmap,street)
    if(layer==='road'){
      // Police use the farther lane. Do not reorder the scene state.
      for(const entry of street.cars)if(entry.index)car(bitmap,street,entry)
      for(const entry of street.cars)if(!entry.index)car(bitmap,street,entry)
      courier(bitmap,street)
    }
  }
})(globalThis.Riot)
