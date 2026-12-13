// The four original arenas. Coordinates for landmark stencils are in the
// 872 x 436 reference grid used by World.map, before parallax and zoom.
'use strict'
;((R)=>{
  const {hash,fade,smooth,mod,tau,World,tiles}=R
  const {cos,sin,abs,min,max,PI}=Math
  const strip=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h]
  const dock=[
    [0,245,43,246,52,250,59,257,61,275,64,291,89,291,90,336,0,336],
    [752,315,788,315,788,278,817,278,817,247,834,247,835,232,845,232,847,204,852,204,855,125,860,154,860,246,872,246,872,337,752,337],
    ...[296,312,328].map(y=>strip(86,y,708,3.5)),
    ...[140,213,278,340,402,469,533,598,665,732].map(x=>strip(x-2.6,295,5.3,41))
  ]
  const torii=[
    [30,52,62,61,130,70,206,75,262,75,315,71,360,65,398,57,431,44,417,68,408,70,402,88,394,88,387,111,340,114,171,114,71,111,64,90,55,90,48,69,41,69],
    [116,110,146,110,143,119,134,322,99,322,114,121],
    [310,110,344,110,341,120,358,322,321,322,315,121],
    strip(69,137,317,17),strip(216,108,25,30),
    strip(101,131,57,7),strip(300,131,55,7)
  ]
  const shrineFence=[
    strip(0,318.6,872,6.6),strip(0,332.5,872,5.5),strip(0,347,872,7),
    ...[20,101,187,298,391,561,671,766,854].flatMap(x=>[
      strip(x-7,310,14,44),[x-8,311,x-5,304,x,300,x+5,304,x+8,311],
      strip(x-10,312.5,20,5)
    ]),
    ...[126,160,225,259,333,368,426,462,494,530,597,630,702,737].map(x=>strip(x-3,324,6,26)),
    [0,181,10,203,42,214,19,222,0,211],[0,239,19,259,7,268,27,282,24,301,52,285,45,314,0,324],
    [23,246,51,232,55,231,57,222,62,217,67,222,69,231,78,239,100,248,98,255,82,256,82,280,94,288,84,295,97,348,104,355,22,355,28,337,40,295,32,287,44,281,44,256,27,255],
    [768,354,781,345,788,295,782,287,795,281,795,257,777,255,772,247,801,235,807,221,813,217,819,227,824,235,851,248,849,255,833,257,833,282,845,287,838,294,849,344,855,355],
    [872,112,851,155,842,166,856,178,824,178,838,193,824,201,847,209,863,196,851,219,872,220],
    [872,221,852,237,862,249,832,268,849,269,832,283,861,303,853,327,872,330]
  ]
  const maple=[
    [0,0,215,0,203,10,225,26,207,24,210,34,187,31,185,52,177,38,170,47,160,25,141,49,141,36,129,46,107,43,111,62,90,48,80,56,68,41,51,50,33,34,42,49,29,53,44,80,18,67,38,94,55,81,54,103,68,114,38,108,60,129,77,139,61,144,59,159,37,137,17,138,20,129,0,138],
    [685,0,716,5,702,17,735,12,729,27,750,16,751,26,782,10,791,24,817,21,810,34,799,33,784,53,765,41,775,62,756,75,733,73,744,85,719,84,706,76,699,103,722,99,710,118,759,103,766,118,796,94,812,105,813,88,837,83,841,66,872,54,872,0]
  ]
  const storefront=[
    [0,0,392,0,389,16,378,25,389,60,370,62,352,103,352,235,339,244,321,236,321,253,304,260,306,336,0,339],
    [872,0,599,0,589,41,593,58,590,104,567,129,562,193,581,213,569,215,564,288,601,276,638,265,634,308,625,311,625,340,872,340]
  ]
  const jungle=[
    [0,0,295,0,308,16,285,9,287,27,265,19,249,23,241,44,230,25,207,34,192,25,205,62,181,40,158,33,151,58,132,25,115,77,105,83,105,130,101,156,86,222,122,260,110,277,147,321,107,333,0,336],
    [872,0,779,0,735,17,758,15,730,42,747,37,735,59,773,27,776,62,807,23,785,60,817,43,805,95,844,40,859,118,865,201,827,181,821,199,842,202,841,231,810,229,778,261,811,245,794,270,767,296,752,306,704,326,663,332,872,333]
  ]
  Object.assign(World.prototype,{
    weather(near){
      const {s,c,p,t}=this
      c.save()
      const count=[33,48,129,40][s]
      for(let i=0;i<count;i++){
        if((i%5===0)!==near)continue
        const d=near?1.57:.56,vel=(near?1.35:1)*(.5+hash(i))
        const x0=hash(i+444)*878-this.pan*d,y0=hash(i+274)*422
        if(s===2){
          const x=mod(x0-t*93*vel,880)-120,y=mod(y0+t*493*vel,422)-32
          p.poly([x,y,x-2*vel,y+10.4*vel],near?'#e7ffff72':'#84ebff4a',near?.84:.59)
          if(i%4===0){
            const a=mod((t+hash(i))*2,1)
            c.globalAlpha=1-a;p.circle(x0%640,277+y0%78,a*7,'#b9f6ffb0',.85,.22);c.globalAlpha=1
          }
        }else if(s===1||s===3){
          const x=mod(x0+t*44*vel,878)-105+sin(t*2.6+i)*14,y=mod(y0+t*31*vel,438)-36
          c.save();c.translate(x,y);c.rotate(t*3.4+i*23);c.scale(vel,vel*(.34+.66*abs(cos(t*2+i))))
          if(s===1)p.poly([-3,-1,-2,-2,-1,-1,0,-3,1,-1,3,-2,2,1,1,2,-2,2],i%2?'#ed2641':'#ff8347')
          else p.poly([-3,0,-1,-1.4,3,0,0,1.7],i%2?'#ceef53':'#4ecc55')
          c.restore()
        }else{
          c.globalAlpha=.5+.42*sin(i*81+t*3)
          p.circle(mod(x0+t*vel*19,770)-50,350-mod(y0+t*31*vel,310),vel*.85,'#ffeca8')
        }
      }
      c.restore()
    },
    train(x,y,w,count,blue=false,dir=1){
      const {c,p}=this,h=w*(blue?.142:.165)
      const front=blue?'rapid':'liner',middle=blue?'rapidCar':'coach'
      c.save()
      for(let i=0;i<count;i++){
        const u=x-dir*(i+.5)*w
        if(u< -w||u>640+w)continue
        const v=y-h*.5+sin(this.t*26+i)*.37
        this.tile(i===0||i===count-1?front:middle,u,v,w,0,1,i===count-1?-dir:dir)
        if(w>150){
          p.glow(u,v-h*.09,h*.69,blue?'#23dfff31':'#ff9d4135')
          p.rect(u-w*.45,v-h*.61,w*.82,.9,blue?'#9dffff55':'#fff49d48')
        }
      }
      c.globalAlpha=.67
      this.glint(x-dir*w*.046,y-h*.38,h*.84,blue?'#40edff':'#ffee83')
      c.restore()
    },
    sunset(){
      const {p,c,t,change:q,egg,scene,afterKO,air}=this
      const f=this.landMap(377),m=this.map(936,.16,min(-1,-9+air*.19),386,-7)
      const coast=(key,a)=>{
        if(!a)return
        this.plate(key,m,a)
        this.surface(this.img[key],m,254,291,f.Y(338),a)
      }
      const night=smooth(.14,.9,q)
      if(night<1)coast('stage0',1)
      if(night)coast('twilight',night)
      // The brightest part of the crossing is an orange-to-purple dusk.
      if(q>0&&q<1){
        c.save();c.globalAlpha=sin(q*PI)*.56
        p.rect(0,0,640,f.Y(338),p.grad(0,0,0,273,'#320858','#f75563','#360770'));c.restore()
      }
      p.glow(m.X(294),m.Y(167),95,night<.5?'#fff27838':'#8727ff1c')
      this.ripples(m.Y(257),f.Y(336),89,night>.6?'#f6f6ff':'#fff4ac',6)
      for(let i=0;i<6;i++){
        const x=mod(t*28+hash(i+181)*898,898)-125-this.pan*.12,y=m.Y(119)+sin(i)*12+i*4
        const a=sin(t*8+i)*2.75
        p.poly([x-4,y-a,x,y,x+4,y-a],night>.55?'#ffe398':'#4b2c64',1)
      }
      const bx=mod(182+t*46-this.pan*.23,850)-110,by=m.Y(272)+1.5*sin(t*3)
      for(let i=0;i<28;i++){
        const k=hash(i),v=mod(t*1.4+k,1)
        p.rect(bx-21-k*85,by+sin(i*8+v*4)*k*3,3+6*v,1,'#fff5c390')
      }
      this.tile('ferry',bx,by+5,72,.019*sin(t*3),.23,1,.5,.91,-1)
      this.tile('ferry',bx,by,72,.019*sin(t*3),1,1,.5,.91)
      if(q<.6){
        const px=mod(564+t*72,1330)-125,py=125-38*sin(t*.31)
        this.tile('plane',px,py,79,-.12*cos(t*.31),1-smooth(.29,.57,q))
      }
      if(q>.56||afterKO<3.4){
        const time=afterKO<3.4?afterKO:t
        for(let i=0;i<4;i++){
          const a=mod(time+1.1*i,4.4)
          const x=[83,373,559,235][i]-this.pan*.21,y=[93,123,80,115][i]+21*sin(i*7)
          const col=['#ff80d7','#7dfff6','#ffce52','#a389ff'][i]
          this.burst(x,y,a,43+18*hash(i),col,34,21)
          if(a>4.03)p.rect(x,y+(4.4-a)*320,1.5,8,col)
        }
      }
      if(this.late)this.swing(by)
      // The best combo is typeset directly on the airship's little LED screen.
      const hero=egg<11
      const x=hero?-102+egg*81:mod(t*23+131,1100)-204,y=96+8*sin(t*1.7)
      if(hero||night>.2){
        const w=hero?143:104
        this.tile('billboard',x,y,w)
        const center=x+w*.079
        p.text(hero?scene.best+' HITS':'RIOT',center,y-.021*w,w*.094,'#fffdc8','center','ImpactFace',0,1.85,.39*w)
        if(hero){
          this.tile('lucky',x-w*.34,y-w*.21,w*.24,-.1+sin(t*3)*.12)
          this.burst(x-62,y,mod(egg,1.75),36,'#fff28b',15,27)
        }
      }
      const ty=f.Y(318)
      p.rect(0,ty-2,640,6,'#150f2f')
      p.rect(0,ty-2,640,1,night>.5?'#afbaff':'#ffc47d')
      p.rect(0,ty+1,640,1,'#6a4758')
      for(let j=0;j<22;j++){
        const bx=mod(j*43-this.pan*.58,946)-42
        p.rect(bx,ty-1,5,6,'#584152')
        p.rect(bx+1,ty,1,2,'#21142f')
        if(j%3===1)p.poly([bx-24,ty+3,bx+2,ty+12,bx+26,ty+3],'#230f32',2.5)
      }
      const track=mod(t+1.3,17.2)
      this.train((track-3.2)*351-this.pan*.57,f.Y(318),368,6,night>.73)
      const paint=(key,a)=>{
        if(a<=0)return
        c.save();c.globalAlpha=a
        c.drawImage(this.mask(key+'Dock',key,dock),f.x,f.y,f.w,f.h)
        this.land(key,f,336)
        c.restore()
      }
      if(night<1)paint('stage0',1)
      paint('twilight',night)
      for(let i=0;i<6;i++){
        const xx=f.X(140+i*130)
        this.glint(xx,f.Y(296),10+scene.pulse*5,night>.7?'#6dbbff':'#ffe878',.52+.38*cos(t*3+i))
      }
      this.weather(false)
    },
    // The dragon follows a two-frequency spline. The spine is a chain of
    // short overlapping pieces, each tangent to the path at its own joint.
    serpent(u){
      const {t,p,c}=this
      const head=-105+u*113
      const path=x=>120+sin(x*.016-t*2.2)*29+sin(x*.028-t*.63)*12+this.air*.21
      const angle=x=>Math.atan2(path(x+2)-path(x-2),4)
      const [id,sx,sy,w,h]=tiles.scale
      const tex=this.img[id]
      this.tile('fin',head-291,path(head-291),80,angle(head-291))
      for(let i=33;i>=1;i--){
        const x=head-8*i,dh=28-12*(i/33)**3
        c.save();c.translate(x,path(x));c.rotate(angle(x))
        c.drawImage(tex,sx+55+(i%4)*31,sy,46,h,-7,-dh*.55,16,dh)
        c.restore()
      }
      this.tile('dragon',head,path(head),78,angle(head)*.74)
      p.glow(head+27,path(head),13,'#ffed697d')
      for(let i=0;i<15;i++){
        const k=mod(hash(i+62)+t*1.7,1),x=head-258-90*k
        p.rect(x,path(x)-8+hash(i+17)*21,1.6,1.4,'#ffd457')
      }
    },
    eclipse(m){
      const {t,c,p,change:q,age}=this
      if(q===0)return
      const x=m.X(220.5),y=m.Y(109.5),r=m.w*93/872
      const cover=q*(1-.91*smooth(32,46,age)*(1-smooth(51,69,age)))
      const total=smooth(.52,1,cover)
      c.save()
      c.globalAlpha=.46*total
      p.rect(0,0,640,302,p.grad(0,0,0,294,'#400030','#be1953','#56104b00'))
      c.globalAlpha=total
      p.glow(x,y,r*1.84,'#ff5624df')
      p.circle(x,y,r+2,'#ffad4f9c',2.3)
      // Sweep a curved penumbra across the craters. Multiply retains the
      // detail of the surface while the warm rim still silhouettes the gate.
      c.beginPath();c.arc(x,y,r+.4,0,tau);c.clip()
      const center=x+(1-cover)*2.85*r
      const g=c.createRadialGradient(center,y-9,.06*r,center,y,1.54*r)
      g.addColorStop(0,'#5d1035');g.addColorStop(.47,'#c31f33')
      g.addColorStop(.68,'#ff5229');g.addColorStop(.78,'#ffb852')
      g.addColorStop(.93,'#fff1a2');g.addColorStop(1,'#ffffff')
      c.globalAlpha=1;c.globalCompositeOperation='multiply'
      p.rect(x-r-1,y-r-1,2*r+2,2*r+2,g)
      c.restore()
      c.save();c.globalAlpha=total
      p.circle(x,y,r,'#ffefb2',1.5)
      for(let i=0;i<3;i++){
        const a=t*.41+i*tau/3
        this.glint(x+r*cos(a),y+r*sin(a),18,'#ffcb65',.89)
      }
      c.restore()
    },
    moon(){
      const {c,p,age,t,egg,change:q,finale}=this
      const f=this.landMap(390),m=this.vista('ridge',21*sin(.082*t),-4,.2,814)
      this.eclipse(m)
      this.falls(m,[[.684,.487,.021,.16,-.009],[.53,.539,.017,.16,-.006],[.896,.409,.019,.131,-.006],[.253,.59,.011,.081]])
      for(let i=0;i<42;i++){
        const x=hash(i+85)*740-42,y=hash(i+48)*101
        if(i%7===0)this.glint(x,y,5,'#c6f5ff',sin(t*1.9+i))
        else p.rect(x,y,.85,.85,'#ffffff76')
      }
      if(this.late)this.spirits()
      // A procession of orange paper lanterns rises between the falls.
      for(let i=0;i<44;i++){
        const light=i<7?1:smooth((i-7)/42,(i-1)/42,q)
        if(!light)continue
        const d=.24+.69*hash(i+23),u=mod(hash(i+313)+t*(.018+d*.043),1)
        const x=hash(i+3)*825-95+25*sin(i+t*.43)-this.pan*d*.41,y=307-u*365
        const w=5+d*d*20,a=(.48+d*.5)*smooth(0,.12,u)*light
        this.tile('lantern',x,y,w,.17*sin(2*t+i),a)
        p.glow(x,y,w*1.45*light,'#ff6c2757')
      }
      if(finale>.1){
        const r=mod(t,7)
        for(let i=0;i<3;i++){
          const a=r-i*.28
          if(a>0&&a<1.7){
            const x=644-a*339-i*38,y=a*84-19
            p.poly([x,y,x+68,y-18], '#d1faffb1',1);this.glint(x,y,8,'#b1e9ff')
          }
        }
      }
      if(egg>.45&&egg<11.5)this.serpent(egg-.45)
      const w=911+(this.z-1)*160,h=367+(this.z-1)*52
      const gate=this.map(w,.54,f.Y(320)-318*h/436,h,9)
      c.drawImage(this.mask('torii','stage1',torii),gate.x,gate.y,gate.w,gate.h)
      if(age>16){
        const a=mod(this.travel-1,21),x=559-this.pan*.72
        if(a<14){
          this.tile('fox',x,f.Y(320),54+.7*sin(t*3),0,smooth(0,1,a)*smooth(14,13,a),-1,.5,1)
          for(let i=0;i<3;i++){
            const xx=x+cos(t*1.3+i*2)*42,y=f.Y(281)+sin(t*1.7+i*2)*14
            p.glow(xx,y,10,'#50f7ffd2');p.circle(xx,y,2,'#f7ffff')
          }
        }
      }
      c.drawImage(this.mask('fence','stage1',shrineFence),f.x,f.y,f.w,f.h)
      this.land('stage1',f,352)
      if(q){
        c.save()
        c.globalAlpha=.29*q
        p.rect(0,f.Y(353),640,120,p.grad(15,0,590,0,'#ff433a90','#ff256330','#b0140c00'))
        c.restore()
      }
      for(const x of [63,813]){
        const pulse=1+sin(t*8+x)*.13+sin(t*23)*.05
        p.glow(f.X(x),f.Y(270),42*pulse,'#ff8436a5')
        p.glow(f.X(x),f.Y(270),19*pulse,'#ffe643d1')
      }
      const limbs=this.map(888,.75,-3+sin(t*1.6)*2,430)
      c.drawImage(this.mask('maples','stage1',maple),limbs.x,limbs.y,limbs.w,limbs.h)
      this.weather(false)
    },
    neon(){
      const {p,c,age,t,egg,finale,pan}=this
      const f=this.landMap(382),m=this.vista('blocks',0,-19,.2,814)
      const sw=918+(this.z-1)*158,h=385+35*(this.z-1)
      const row=this.map(sw,.76,f.Y(338)-338*h/436,h)
      const alarm=smooth(14,18.5,age)
      const outage=smooth(13,14.5,age)*smooth(17.6,15.9,age)
      const dip=this.low?.37:.75
      const stutter=.65+.32*cos(6*t)+.18*cos(12*t)
      // A distant elevated line and live street traffic run in opposite directions.
      const viaduct=m.Y(231)
      p.rect(0,viaduct,640,4,'#172462')
      p.rect(0,viaduct,640,.8,'#35ffff')
      for(let i=0;i<40;i++)p.rect(mod(i*18-t*76,718)-32,viaduct+1.2,7,1.3,'#ee6fff')
      this.train(mod(t*191+310,1730)-75-pan*.34,viaduct,154,5,true)
      const tx=694-mod(t*91+405,1050)-pan*.43
      this.tile('taxi',tx,139+12*sin(t*2),68,-.04*cos(t),.95,-1)
      for(let j=0;j<3;j++){
        const points=[]
        for(let i=0;i<=20;i++){
          const x=row.X(354+i*14)
          points.push(x,row.Y(35+32*j+sin(i*.157)*33+sin(t*3+j)*1.36))
        }
        p.poly(points,'#0c1037',1.35)
        if(j===2)for(let i=3;i<17;i+=2){
          const x=points[i*2],y=points[i*2+1]
          p.rect(x,y,1,6,'#070e31');this.glint(x,y+7,6,'#ff5182',.8-.6*outage)
        }
      }
      c.drawImage(this.mask('shops','stage2',storefront),row.x,row.y,row.w,row.h)
      const color=sin(t*3.4)>0?'#2c68ff':'#ff194e'
      // Dim the shop fronts before drawing the moving vehicles and beams.
      c.save();c.globalAlpha=fade(dip*outage*(.83+.17*stutter)+this.pulse*.21)
      p.rect(0,0,640,369,'#060622')
      c.restore()
      for(const [x,y,col] of [[153,112,'#ff339e'],[665,107,'#ff275c'],[774,74,'#00dbff'],[335,178,'#00f5ff'],[285,87,'#ff4ab7']]){
        c.save();c.globalAlpha=fade((1-.87*outage)*(.59+.19*sin(t*5+x))+.34*this.pulse)
        p.glow(row.X(x),row.Y(y),75,col+'98')
        c.restore()
      }
      // Red bulbs chase around the theater marquee, dishes steam at both stalls.
      for(let i=0;i<12;i++){
        const y=row.Y(38+i*12.5)
        for(const x of [645,692]){
          if(mod(i+(x===645?1:-1)*Math.floor(t*10),5)<2)p.rect(row.X(x),y,2.3,2.3,'#fff7c0')
        }
      }
      for(const x of [134,793]){
        for(let i=0;i<9;i++){
          const a=mod(t*.71+i*.11,1),xx=row.X(x)+sin(a*6)*4+hash(i)*8
          p.circle(xx,row.Y(285)-a*38,1.6+4*a,'#fff4e335',0,1.45)
        }
      }
      if(alarm>.01){
        c.save();c.globalAlpha=alarm*(this.low?.44:.92)
        p.rect(0,0,640,332,p.grad(0,0,630,105,'#1e09ac76','#34064554','#e1004370'))
        for(let i=0;i<5;i++){
          const x=mod(900-97*t+i*209-pan*.76,1045)-125
          const col=i%2?'#ff0b665f':'#086aff70'
          p.glow(x,140+64*sin(t+i),131,col)
        }
        c.restore()
        for(let i=0;i<2;i++){
          const ox=90+i*482,oy=-25
          this.cone(ox,oy,12,320+210*sin(t*1.5+i*PI),301,67,i?'#ff1789':'#2cd6ff',alarm*.58)
        }
      }
      if(this.late)this.broadcast()
      this.land('stage2',f,337.6)
      this.ripples(f.Y(343),f.Y(425),54,'#c2ffff',-14)
      const street=(id,x,y,w)=>{
        const ratio=tiles[id][4]/tiles[id][3]
        this.tile(id,x,y+2,w,0,.25,1,.5,1,-.65)
        this.tile(id,x,y,w,0,1,1,.5,1)
        this.glint(x+w*.43,y-w*ratio*.32,w*.19,'#ccffff',.8)
        for(let i=0;i<7;i++){
          const k=mod(i*.2+t*3.4,1)
          p.rect(x-(.39+k*.52)*w,y-sin(k*PI)*7,5+5*k,1.3,'#73f8ff99')
        }
      }
      const car=(this.travel<0?mod(t*316+510,3790)-292:mod(this.travel*315,2410)-465)-pan*.73
      c.save();c.globalAlpha=1-outage*.72
      street('coupe',car,f.Y(338),176)
      if(!this.low&&car> -130&&car<842){
        p.rect(car-256,f.Y(323),193,1.5,'#ff3276b4')
        p.rect(car-162,f.Y(333),114,1.8,'#3fd3ffc5')
      }
      c.restore()
      if(egg<9.3){
        const rider=egg*108-130,dy=f.Y(344)-abs(sin(egg*7))*1.4
        street('courier',rider,dy,76)
        this.tile('lucky',rider-23,dy-53+2*sin(egg*6),22,.17*cos(egg*3))
      }
      const cycle=mod(t,11)
      const patrol=(px,py,k)=>{
        if(k<=0||px< -90||px>731)return
        this.cone(px,py+20,3,px+78*cos(t*2),f.Y(357),53,'#ace8ff',k*.88)
        this.tile('patrol',px,py,68,.12*cos(t*1.7),k)
        this.glint(px+12*sin(t*6),py-14,23,color,k)
        if(alarm>.7)p.glow(px,f.Y(355),73,color+'7e')
      }
      patrol(320+369*sin(t*.69+.2)-pan*.46,113+23*sin(t*1.6)+9*sin(t*2.71),
        (1-alarm*.38)*smooth(6.8,5.2,cycle)*smooth(0,.52,cycle))
      patrol(car-148,161+11*cos(t*3)+7*sin(t*5),alarm)
      this.weather(false)
    },
    titan(){
      const {p,c,t,pan,change:q,finale,egg}=this
      const f=this.landMap(358),m=this.vista('ravine',18*sin(t*.093),-20,.16,811)
      this.falls(m,[
        [.085,.46,.016,.173,.009],[.245,.48,.014,.144,-.005],[.33,.495,.017,.14,.014],
        [.53,.469,.029,.087,-.009],[.618,.434,.018,.131,-.015],[.73,.366,.035,.18,-.018],
        [.796,.284,.018,.21,-.014],[.85,.257,.083,.31,-.032]
      ])
      const shore=m.v(.685)
      this.surface(this.img.ravine,m,300,385,f.Y(332))
      const wake=sin(q*PI)
      const size=313+28*q+54*(this.z-1)
      // Pivot the whole articulated neck out of the water. The water plane
      // clips it, and receives a separate, compressed reflection.
      const x=130-pan*.48+63*q,y=shore+122-68*q+sin(t*1.85)*1.7*q
      const rot=-.042+.391*q+sin(t*.8)*.026*q
      const dot=(u,v)=>{
        const a=(u-.5)*size,b=(v-.91)*size
        return [x+cos(rot)*a-sin(rot)*b,y+sin(rot)*a+cos(rot)*b]
      }
      const [eyeX,eyeY]=dot(.604,.369),[earX,earY]=dot(.3,.55)
      c.save();c.beginPath();c.rect(0,shore,640,f.Y(332)-shore);c.clip()
      c.translate(0,shore*1.57);c.scale(1,-.57)
      this.tile('titanHead',x,y,size,rot,.24,1,.5,.91)
      c.restore()
      c.save();c.beginPath();c.rect(0,-5,640,shore+5);c.clip()
      this.tile('titanHead',x,y,size,rot,1,1,.5,.91)
      if(q>.1){
        c.save();c.globalAlpha=q*.89
        for(let j=0;j<3;j++){
          p.circle(earX,earY,(j*7+12)*size/330,'#f5cb60',.9,.82,rot)
        }
        for(let j=0;j<7;j++){
          const a=t*2+j*tau/7
          p.circle(earX+cos(a)*17,earY+sin(a)*13.3,1.62,'#fff592')
        }
        c.restore()
      }
      const blink=mod(t,7.3)
      const awake=fade(.91-smooth(.09,.0,abs(blink-.18))*.92)
      const eye=finale>.52?'#80ffef':'#ffb532'
      if(awake<.6)p.circle(eyeX,eyeY,14,'#614323',0,.45,rot-.18)
      else{
        p.glow(eyeX,eyeY,16+14*q+9*this.pulse,eye+'cf')
        p.circle(eyeX+q*(pan*.025+sin(t)*2),eyeY+2*q,3.45,'#441927')
        if(q>.6){
          const ray=fade(2.5*q-1.5)*(.38+.11*sin(t*3))
          this.cone(eyeX,eyeY,3,573-this.pan*.64+sin(t*1.07)*198,311,67,eye,ray*(1-this.reveal))
          this.glint(eyeX,eyeY,24+4*sin(t*5),eye,q)
        }
      }
      if(wake>.025){
        for(let i=0;i<58;i++){
          const a=mod(hash(i)*6+t*1.2,1),u=x+(hash(i+742)-.5)*size*.77
          const yy=shore-(1-a*a)*(33+hash(i+235)*50)*wake
          p.rect(u,yy,1.5,2+a*6,'#d6ffffba')
        }
      }
      c.restore()
      for(let i=0;i<47;i++){
        const k=hash(i+44),u=x+(k-.46)*245,v=mod(hash(i)+t*1.08,1)
        const h=3+20*wake
        p.circle(u,shore+1-4*v*(1-v)*h*hash(i+465),1+hash(i+69)*4,'#e1ffff9a',0,.38+.41*wake)
      }
      if(this.late)this.offering(shore,eyeX,eyeY)
      this.ripples(shore,f.Y(330),65,'#daffff')
      for(let i=0;i<4;i++){
        const k=t*(61+i*2)+i*55
        const xx=mod(k+252,1130)-126-pan*.33
        const v=Math.floor((t*7+i*1.3)%2)
        this.tile(v?'parrotUp':'parrotDown',xx,115+24*sin(t*1.48+i)+i*6,28+8*i,.09*cos(t*2+i),1,1,.5,v?.59:.55)
      }
      const forest=this.map(864,.63,f.Y(332)-333*.95,436*.95)
      c.drawImage(this.mask('jungle','stage3',jungle),forest.x,forest.y,forest.w,forest.h)
      this.land('stage3',f,330)
      if(egg<11.5){
        const enter=smooth(0,2,egg)*smooth(11.4,9.8,egg)
        const xx=655-(147-84*this.reveal)*enter,yy=96+24*sin(egg*2.5)-111*(1-enter)
        p.poly([607-pan*.67,-24,xx+15,yy-14],'#162b22',3)
        p.poly([607-pan*.67,-24,xx+15,yy-14],'#8aa049',1)
        this.tile('mechanic',xx,yy,59,.24*sin(egg*2.6))
        this.glint(xx+19,yy-25,12,'#fffbc1',abs(sin(egg*5)))
      }
      this.weather(false)
    }
  })
})(globalThis.Riot)
