'use strict'
;((R)=>{
  const ink='#080821',cream='#fff7dd',gold='#ffce29',aqua='#49edff',pink='#ff4862'
  const teams=[aqua,pink]
  const {fighters,clamp,stages}=R
  const tau=2*Math.PI
  const floatHeight=[5,6,8,9,8,6,5,4,4]
  const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453123;return v-Math.floor(v)}
  const mix=(a,b,t)=>a+(b-a)*t
  const fade=(v)=>clamp(v,0,1)
  class Paint{
    constructor(c,images){
      this.c=c;this.img=images
      this.zones=[];this.lowFX=false
    }
    begin(tick){
      this.now=tick;this.zones.length=0
      const c=this.c
      c.setTransform(2,0,0,2,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
      c.imageSmoothingEnabled=true;c.lineJoin='round'
      this.rect(0,0,640,360,ink)
    }
    zone(x,y,w,h,action,index){this.zones.push({x,y,w,h,action,index})}
    rect(x,y,w,h,col){const c=this.c;c.fillStyle=col;c.fillRect(x,y,w,h)}
    circle(x,y,r,col,stroke=0,ratio=1,angle=0){
      if(r<=0)return
      const c=this.c
      c.beginPath();c.ellipse(x,y,r,r*ratio,angle,0,tau)
      if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}
    }
    poly(points,color,line=0){
      const c=this.c;c.beginPath();c.moveTo(points[0],points[1])
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
      if(!line){c.closePath();c.fillStyle=color;c.fill()}
      else{c.strokeStyle=color;c.lineWidth=line;c.stroke()}
    }
    bar(x,y,w,h,col,s=6){this.poly([x+s,y,x+w+s,y,x+w,y+h,x,y+h],col)}
    grad(x,y,x2,y2,...colors){
      const g=this.c.createLinearGradient(x,y,x2,y2)
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
      return g
    }
    glow(x,y,r,color){
      const c=this.c,g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
      this.rect(x-r,y-r,r*2,r*2,g)
    }
    // Font metrics are fixed in game coordinates at a 2x backing resolution.
    text(str,x,y,size,color='#fff',align='left',font='Block',slant=0,stroke=0,max=1000){
      const c=this.c;c.save()
      c.translate(x,y);if(slant)c.transform(1,0,-slant,1,0,0)
      c.font=size+'px '+font+', sans-serif';c.textAlign=align;c.textBaseline='middle'
      if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(str,0,0,max)}
      c.fillStyle=color;c.fillText(str,0,0,max);c.restore()
    }
    big(str,x,y,size,col=cream,align='left',stroke=0,max=1000){
      this.text(String(str).toUpperCase(),x,y,size,col,align,'ImpactFace',.17,stroke,max)
    }
    label(str,x,y,size=10,col=cream,align='left',max=1000){
      this.text(String(str).toUpperCase(),x,y,size,col,align,'Tech',0,0,max)
    }
    face(id,x,y,w,h=w,flip=false,zoom=1){
      const c=this.c,img=this.img['face'+id]
      c.save();c.translate(x+(flip?w:0),y);if(flip)c.scale(-1,1)
      const sw=img.width/zoom,sh=sw*h/w
      c.drawImage(img,(img.width-sw)/2,(img.height-sh)*.428,sw,sh,0,0,w,h)
      c.restore()
    }
    sprite(id,pose,x,y,dir=1,scale=1,alpha=1,tint=null){
      const c=this.c
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale*dir,scale)
      c.globalAlpha*=alpha;c.imageSmoothingEnabled=false
      const idle=pose>=R.idleFirst
      const img=this.img[(tint||'')+(idle?'stance':'sprite')+id]
      if(idle){
        const k=pose-R.idleFirst
        const hover=id===6?floatHeight[k]:0
        c.drawImage(img,k%3*184,Math.floor(k/3)*164,184,164,-92,-158-hover,184,164)
      }else c.drawImage(img,pose%8*256,Math.floor(pose/8)*192,256,192,-110,-181,256,192)
      c.restore()
    }
    // Brief accents on the last row of each stance. Keep the effects small
    // and attached to the artwork so they can't read as incoming attacks.
    gesture(id,frame,side,x,y,dir,scale){
      if(this.lowFX)return
      const u=R.idleAccent(id,frame,side)
      if(!u)return
      const c=this.c,a=u*tau,k=Math.sin(a*.5)
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*scale,scale)
      c.globalAlpha*=k
      const shine=(sx,sy,size,col)=>{
        this.glow(sx,sy,size*1.7,col+'ae')
        this.poly([sx-size,sy,sx-1,sy-1,sx,sy-size,sx+1,sy-1,sx+size,sy,sx+1,sy+1,sx,sy+size,sx-1,sy+1],cream)
      }
      if(id===0){
        this.glow(36,-101,14,'#ff5917c9')
        for(let i=0;i<4;i++){
          const t=(u+i*.27)%1
          this.rect(Math.round(36+Math.sin(i*3+t*6)*5),Math.round(-99-t*20),1.6,3.4-2*t,i%2?'#ffd54f':'#ff8730')
        }
      }else if(id===1){
        for(let i=0;i<3;i++)shine(-42-12*i-u*13,-63+Math.sin(a+i*3)*5,2+2*k,aqua)
      }else if(id===2){
        this.glow(20,-85,13,'#37eaffb0')
        for(let i=0;i<5;i++){
          const t=fade((u-i*.09)*1.5)
          if(t===0||t===1)continue
          c.globalAlpha=.37*Math.sin(Math.PI*t)
          this.circle(-29-t*25+4*Math.sin(i*9),-113-26*t,3+t*6,'#d7faff',0,.66)
        }
      }else if(id===3)shine(17,-103,6*k,gold)
      else if(id===4){
        shine(73,-91,7*k,'#a4d5ff')
        if(u>.3)shine(78,-80,5*Math.sin((u-.3)*Math.PI/.7),'#a4d5ff')
      }else if(id===5){
        c.translate(42+15*u,-140+21*u);c.rotate(a*1.3)
        this.poly([-5,0,0,-2,4,-1,3,1,-1,2],pink)
        this.poly([-5,0,0,-2,4,-1],cream)
      }else if(id===6){
        c.translate(29,-120-floatHeight[R.idlePose(id,frame,side)-R.idleFirst])
        this.glow(0,0,15,'#f945ffae')
        this.circle(0,0,9*k,'#ff8ef8',1,.37,-a*.5)
        shine(5*Math.cos(a),3*Math.sin(a),4*k,'#f98fff')
      }else{
        for(let i=0;i<5;i++){
          const h=Math.round(2+Math.abs(Math.sin(2*a+i))*(10-2*Math.abs(i-2)))
          this.rect(-43+4*i,-123-h,2,h,i%2?'#baff22':'#16fcd2')
        }
      }
      c.restore()
    }
    backdrop(g){
      if(!this.world)this.world=new R.World(this)
      return this.world.draw(g)
    }
    speedLines(t,x,y,color,n=44){
      for(let i=0;i<n;i++){
        const a=tau*hash(i),dx=Math.cos(a),dy=Math.sin(a)
        const r=(hash(i+194)*470+t*14)%470+68
        this.poly([x+dx*r,y+dy*r,x+dx*(r+94)-dy*2,y+dy*(r+94)+dx*2,
          x+dx*(r+178),y+dy*(r+178)],color)
      }
    }
    spark(x,y,r,color,phase=0,points=12){
      const p=[]
      for(let i=0;i<points*2;i++){
        const a=i*Math.PI/points+phase,l=r*(i%2?.22:.56+hash(i)*.78)
        p.push(x+Math.cos(a)*l,y+Math.sin(a)*l)
      }
      this.poly(p,color)
    }
    cel(row,frame,x,y,w,h=w,opacity=1,flip=1){
      const c=this.c,img=this.img['fx'+Math.floor(row/4)]
      const col=Math.floor(frame)%4
      const sx=row===3?[0,259,554,938,1254]:row<4?[0,309,610,937,1254]:[0,314,625,942,1254]
      const unit=144,scale=img.width/1254
      c.save();c.translate(x,y);c.scale(flip,1)
      c.globalAlpha*=opacity;c.imageSmoothingEnabled=false
      c.drawImage(img,sx[col]*scale+1,(row%4)*unit+1,(sx[col+1]-sx[col])*scale-2,unit-2,-w/2,-h/2,w,h)
      c.restore()
    }
    effect(e){
      const c=this.c,{age,life,size,seed,x,y,kind,color,dir}=e
      const t=age/life,alpha=1-t
      c.save();c.translate(x,-y);c.scale(dir*size,size)
      c.globalAlpha=fade(alpha*1.6)
      if(kind==='hit'||kind==='burst'){
        this.glow(0,0,63*alpha,color+'a3')
        this.cel(0,Math.min(3,t*4.65),0,0,94)
        if(t<.25)this.spark(0,0,24*alpha,'white',seed,8)
        for(let i=0;i<17;i++){
          const a=hash(i+seed)*tau,dx=Math.cos(a),dy=Math.sin(a),r=(18+t*66)*(.3+hash(i)*.8)
          const d=26*alpha*hash(seed+20+i),b=1.8*alpha
          this.poly([dx*r,dy*r,dx*(r-d)+dy*b,dy*(r-d)-dx*b,dx*(r+4),dy*(r+4),dx*(r-d)-dy*b,dy*(r-d)+dx*b],i%2?color:'#fffbc1')
        }
      }else if(kind==='guard'){
        this.glow(0,0,53*alpha,'#a7ffffbb')
        this.cel(1,t*4,-9,0,84,94,1,-1)
      }else if(kind==='ring'){
        this.circle(0,0,8+39*t,color,4*alpha,.84,-.3)
      }else if(kind==='trail'){
        this.circle(0,0,14*alpha,color+'90',0,.67)
      }else if(kind==='charge'){
        this.circle(0,0,40*alpha,color,2)
        this.spark(0,0,22*alpha,'#fff')
      }else{
        this.cel(3,t*4,20*t,-16,86,45,.71)
      }
      c.restore()
    }
    arc(x,y,r,angle,len,col,thick=10){
      const points=[]
      for(let i=0;i<=17;i++){
        const a=angle+i*len/17
        points.push(x+Math.cos(a)*r,y+Math.sin(a)*r)
      }
      for(let i=17;i>=0;i--){
        const a=angle+i*len/17,l=r-thick*Math.sin(i*Math.PI/17)
        points.push(x+Math.cos(a)*l,y+Math.sin(a)*l)
      }
      this.poly(points,col)
    }
    zap(x,y,bx,by,t,col,thickness=2){
      const points=[x,y]
      for(let i=1;i<12;i++){
        const off=hash(i+Math.floor(t/2)*47)-.5
        points.push(mix(x,bx,i/12)+off*19,mix(y,by,i/12)+off*23)
      }
      points.push(bx,by)
      this.poly(points,col,thickness*2.5);this.poly(points,'#fff',thickness)
    }
    shot(s){
      const c=this.c,{age:t,w:r,dir,m}=s,{color,accent}=s.f.def
      c.save();c.translate(s.x,-s.y);c.scale(dir,1)
      this.glow(0,0,r*2.5,color+'b5')
      if(m.style==='fire'||m.style==='bolt'){
        this.cel(m.style==='fire'?4:7,t/2,-18,0,90,73)
      }else if(m.style==='plasma'){
        for(let i=0;i<11;i++){
          const dy=(hash(i)-.5)*r*1.85
          this.poly([4,dy-6,-r*(1.5+hash(i+t)*3),dy*.66,7,dy+6],i%2?color:accent)
        }
        this.circle(0,0,r,color);this.circle(1,0,r*.79,accent)
        this.circle(2,0,r*.57,'#fff')
      }else if(m.style==='void'){
        this.cel(6,t/3,0,0,75)
      }else if(m.style==='petal'){
        for(let i=0;i<5;i++){
          const a=tau*i/5+t*.18
          this.circle(Math.cos(a)*r*.6,Math.sin(a)*r*.6,r*.67,i%2?color:accent,0,.53,a)
        }
        this.circle(0,0,7,'#fff')
      }else if(m.style==='claw')this.cel(9,t/3,0,0,79)
      else if(m.style==='ring')this.cel(11,t/2,0,0,72)
      else{
        for(let i=0;i<3;i++)this.circle(-i*7,0,r*(1+.18*i),[color,accent,'white'][i],3+i,.62,t*.27)
        this.spark(0,0,r,'#fff',t*.34,6)
      }
      c.restore()
    }
    moveFX(f,g){
      const a=f.action
      if(!a)return
      const {m}=a,t=a.t-m.start,c=this.c,{color,accent}=f.def
      if(!R.active(a))return
      c.save();c.translate(f.x,-f.y);c.scale(f.dir,1)
      const u=t/m.active
      if(m.type==='beam'||m.type==='team'){
        const boost=m.type==='team'
        const y=boost?-90:-75
        c.translate(67,y)
        const sw=(boost?78:46)*Math.min(1,(t+2)*.26,(m.active-t)*.22)
        this.glow(16,0,sw*2.9,color+'ed')
        for(let j=0;j<4;j++){
          const w=sw*(1-j*.21)*(1+Math.sin(g.tick*.26+j)*.08)
          let col=[color+'6e',color,accent,'#fff'][j]
          this.poly([0,-w*.72,248,-w,760,-w*1.3,760,w*1.3,248,w,0,w*.72],col)
          this.circle(10,0,w*.83,col)
        }
        for(let i=0;i<16;i++){
          const x=(hash(i)*750+t*24)%740
          const y=(i%2?1:-1)*sw*(.5+hash(i*9)*.74)
          const col=boost?g.teams[f.side].units[i%3].def.color:i%3?accent:'#fff'
          this.poly([x,y,x+104,y-3,x+136,y+1],col)
        }
        for(let i=0;i<6;i++){
          const x=(t*13+i*99)%588
          this.circle(x,0,sw*(1.06+x/960),i%2?'#fff9ccbd':accent+'bf',2,.29,Math.PI/2)
        }
        if(boost||m.style==='bolt'){
          for(let j=-1;j<=1;j+=2)this.zap(0,j*sw*.78,512,j*sw,g.tick+10*j,boost?teams[f.side]:accent)
        }
        this.spark(6,0,sw*1.17,'#fff',g.tick*.31,16)
      }else if(m.type==='storm'||m.pillar){
        const x=m.target?(a.target-f.x)*f.dir:0
        c.translate(x,f.y)
        const r=m.type?95:m.target?57:m.reach,high=m.type?340:m.high
        const strength=fade((1-u)*5)
        this.circle(0,0,r,accent,3,.19)
        this.circle(0,0,r*.86,color,4,.17)
        if(m.style==='ice'){
          this.cel(5,Math.min(3,t/3),0,-73,155,166,strength)
        }else if(m.style==='stone'){
          for(let i=-4;i<=4;i++){
            const ix=i*r/5,h=high*(.31+hash(i+4)*.76)*fade(t/5+.38)*strength
            this.poly([ix-25,0,ix+ix*.29,-h,ix+25,0],color)
            this.poly([ix-4,0,ix+ix*.29,-h,ix+15,0],m.style==='stone'?'#fff085':'#e2feff')
            this.poly([ix-14,0,ix+ix*.29,-h,ix+3,0],m.style==='stone'?'#e6561a':accent)
          }
        }else{
          this.rect(-r,-high,r*2,high,this.grad(0,-high,0,0,color+'00',color+'c6'))
          this.glow(0,-high*.36,r*1.4,color+'9a')
          for(let i=0;i<8;i++){
            const h=high*((hash(i)+t*.04)%1)
            this.circle(0,-h,r*(.5+.5*h/high),i%3?accent:'#fff',2*strength,.17,.14*Math.sin(t+i))
          }
          if(m.style==='void')this.cel(6,t/3,0,-high*.49,r*2.19,r*2.1,strength)
          if(m.style==='petal')this.cel(10,t/3,0,-135,202,286,strength*.87)
          if(m.style==='claw')this.cel(9,t/4,32,-76,180,159,strength)
          for(let i=0;i<28;i++){
            const x=(hash(i)-.5)*2*r,y=-high*((hash(i+12)+t*.047)%1)
            if(m.style==='petal')this.circle(x,y,7,i%2?color:accent,0,.46,t*.24+i)
            else this.spark(x,y,6,'#fff',i,4)
          }
          if(m.type)this.zap(-24,0,38,-340,g.tick,accent,3)
        }
      }else if(!m.projectile){
        const high=m.rise||m.launch,y=m.guard==='low'?-19:high?-78:-74
        if(m.rank>=3&&!m.throw&&!m.style){
          this.arc(20,y,high?84:72,high?.97:-1.49+u*1.5,high?-3.4:2.35,
            m.rank>=5?color+'cf':'#fff5b499',m.rank===6?23:13)
          this.arc(20,y,high?82:70,high?.8:-1.32+u*1.5,high?-2.9:2,'#fffcdc',4)
        }
        if(m.rank>=5&&m.style){
          this.glow(69,y,46,color+'ab')
          if(m.style==='bolt')this.zap(-28,-63,92,y,g.tick,color)
          if(m.style==='claw')this.cel(9,t/2,60,y,111)
          if(m.style==='ice')this.cel(9,t/2,55,y,110,89,.83,-1)
          if(m.style==='fire')this.cel(8,t/3,47,y,126,high?173:118)
          if(m.style==='ring')this.cel(11,t/2,14,y,186,145,.82)
          if(m.style==='plasma')this.cel(2,t/2,54,y,91)
          if(m.style==='void')this.cel(6,t/3,64,y,86)
          if(m.style==='petal')this.cel(10,t/3,44,y,113,143,.85)
          if(m.counter)this.circle(24,-71,65,accent,3,.62,Math.PI/2)
          for(let i=0;i<4;i++){
            const dy=hash(i+t)*44-22,x=70-hash(i+t*13)*128
            this.poly([x,y+dy,65,y+dy*.77,76,y+dy*.77+7],i%2?color+'ce':accent+'b2')
          }
        }
      }
      c.restore()
    }
    actor(f,g){
      const c=this.c,{scale,color}=f.def,k=R.pose(f,g)
      const alpha=f.role==='exit'?f.exit/16:f.role==='assist'?.93:1
      for(let i=f.shadow.length-1;i>=0;i--){
        const s=f.shadow[i]
        this.sprite(f.id,s.pose,s.x,-s.y,s.dir,scale,.3-i*.065,'echo')
      }
      if(f.action?.m.cost===3){
        for(let j=1;j<=2;j++){
          const ally=g.teams[f.side].units[j]
          this.sprite(ally.id,k,f.x-f.dir*(j===2?94:64),-f.y-(j===2?50:0),f.dir,ally.def.scale,.84)
        }
      }
      if(f.inv&&f.inv>2&&g.tick%4<2)this.sprite(f.id,k,f.x,-f.y-1,f.dir,scale*1.025,.76,'white')
      this.sprite(f.id,k,f.x,-f.y,f.dir,scale,alpha,f.side&&f.id===g.point(0).id?'alt':null)
      if(k>=R.idleFirst)this.gesture(f.id,R.idleTime(g),f.side,f.x,-f.y,f.dir,scale)
      if(f.flash>0)this.sprite(f.id,k,f.x,-f.y,f.dir,scale,Math.min(.61,f.flash*.12),'white')
      if(f.role==='assist'){
        const x=f.x,y=-f.y-f.def.height-10
        this.bar(x-18,y-6,35,12,ink,4)
        this.label('ASSIST',x,y,8,teams[f.side],'center')
      }
      this.moveFX(f,g)
      if(this.debug){
        for(const [box,col] of [[R.hurtbox(f),'#23ff92'],[R.attackbox(f),'#ff382a']]){
          if(!box)continue
          const {x,y,w,h}=box
          this.rect(x-w,-y-h,w*2,h*2,col+'33')
          c.lineWidth=1;c.strokeStyle=col;c.strokeRect(x-w,-y-h,w*2,h*2)
        }
      }
    }
    health(f,x,y,w,h){
      const hp=f.hp/f.def.hp
      this.bar(x,y,w,h,'#351637',h*.39)
      this.bar(x,y,w*f.red/f.def.hp,h,'#b02554',h*.39)
      this.bar(x,y,w*f.trail/f.def.hp,h,'#ff964a',h*.39)
      if(hp>0)this.bar(x,y,w*hp,h,
        hp>.3?this.grad(0,y,0,y+h,'#f1ff91','#a6f33a','#3bd35d'):this.grad(0,y,0,y+h,'#ffe552','#ff8643','#e02f39'),h*.39)
      this.bar(x+2,y+.2,w*hp,1,'#ffffff8c',.4)
    }
    sideHUD(g,t,tag){
      const c=this.c,side=t.side,f=t.units[0],col=teams[side]
      const x=v=>side?640-v:v
      c.save()
      if(side){c.translate(640,0);c.scale(-1,1)}
      this.poly([9,11,74,11,79,15,282,15,290,25,278,43,74,43,65,60,19,60],ink)
      this.bar(60,22,215,19,cream,8)
      this.bar(60,23.4,214,16,ink,7)
      this.health(f,62,25,210,12.8)
      for(let i=0;i<3;i++)this.bar(251+i*8,16,6,4,col,2)
      this.poly([12,13,70,13,64,57,19,57],col)
      c.save();this.poly([14,15,67,15,62,55,20,55],ink);c.clip()
      this.face(f.id,14,15,54,40,false,1.1);c.restore()
      for(let i=1;i<=2;i++){
        const u=t.units[i],l=69+(i-1)*102
        this.bar(l,43,97,20,'#090822eb',5)
        c.save()
        if(!u.hp)c.globalAlpha=.23
        this.face(u.id,l+4,44,20,17)
        this.health(u,l+26,55,66,5)
        if(u.cool>0)this.rect(l+4,44,20,17*clamp(u.cool/165,0,1),'#0d092cb3')
        c.restore()
      }
      const power=t.meter,lv=Math.floor(power),pct=lv>=5?1:power-lv
      this.bar(13,327,156,20,ink,7)
      this.bar(28,330,137,13,cream,5)
      this.bar(29,331,135,11,'#191750',4)
      if(pct>0)this.bar(30,332,133*pct,9,this.grad(0,332,0,341,'white',col,side?'#dd143e':'#3380ff'),3)
      for(let i=1;i<16;i++)this.bar(30+i*8.32,331,1,11,ink+'80',4)
      for(let i=0;i<5;i++)this.bar(48+i*11,323,9,4,lv>i?gold:'#181630',2)
      c.restore()
      const align=side?'right':'left'
      this.big(f.def.name,x(75),14.3,15.8,cream,align,3)
      this.text(tag,x(237),15,9,col,side?'left':'right','Tech',0,2.5)
      for(let i=1;i<=2;i++){
        const u=t.units[i],l=69+(i-1)*102
        this.label(u.hp?u.def.name:'K.O.',x(l+28),49.2,8.5,u.hp?cream:'#d68086',align)
        this.label(this.assistLabels?.[side]?.[5+i]||'A'+i,x(l+92),49.2,7.7,u.hp>0&&!u.cool&&!t.assistLock?col:'#847c96',side?'left':'right')
      }
      this.big(lv,x(26),333,30,lv>=3?gold:cream,'center',4)
      this.label(lv===5?'MAX':'HYPER',x(170),337,8.5,cream,align)
      const combo=t.comboTime&&t.recent>=2
      if(combo){
        const power=t.comboTime>63?1+(t.comboTime-63)*.033:1
        c.save();c.translate(x(72),100);c.rotate(-.095);c.scale(power,power)
        c.globalAlpha=fade(t.comboTime/14)
        this.big(t.recent,-3,0,38,gold,'right',4)
        this.big('HITS',1,6,20,'#fff','left',3)
        c.restore()
      }
      if(t.callTime>0){
        c.save();c.globalAlpha=fade(t.callTime/9)
        this.big(t.call,x(18),combo?128:85,15,col,align,3,158)
        c.restore()
      }
    }
    hud(g,labels){
      this.rect(0,0,640,72,this.grad(0,0,0,72,'#09071a9f','#100d2600'))
      this.sideHUD(g,g.teams[0],labels[0]);this.sideHUD(g,g.teams[1],labels[1])
      this.poly([284,12,356,12,347,42,320,54,293,42],ink)
      this.bar(293,10,53,2,gold,1)
      if(g.training)this.text('∞',320,25,38,cream,'center','Arial',.07)
      else this.big(String(Math.ceil(g.clock/60)).padStart(2,'0'),320,27,28,g.clock<600?pink:cream,'center',2)
      this.label(g.training?'LAB':'TIME',320,46,7.8,gold,'center')
    }
    shout(word,sub,t,col=gold){
      const c=this.c
      c.save();c.translate(320,175);c.rotate(-.08)
      const zoom=1+Math.max(0,9-t)*.1
      c.scale(zoom,zoom);c.globalAlpha=fade(t/4)
      this.poly([-235,-15,230,-32,144,-12,212,15,-222,24,-141,5],ink+'e6')
      this.bar(-135,27,257,4,pink,4)
      this.big(word,0,3,62,ink,'center',8,357)
      this.big(word,0,-3,62,this.grad(0,-24,0,24,cream,col),'center',5,357)
      if(sub){this.bar(-80,34,160,17,ink,6);this.label(sub,2,43,11,cream,'center')}
      c.restore()
    }
    cutin(g){
      const c=this.c,{id,left,m,side}=g.cinema,f=fighters[id],team=m.cost===3
      const elapsed=(team?57:36)-left
      c.save()
      c.globalAlpha=fade((elapsed+1)/4)*fade(left/5)
      this.rect(0,0,640,360,'#06051dbe')
      this.speedLines(g.tick,310,160,f.color+'8b')
      c.save()
      c.translate((side?-1:1)*-220*(1-fade(elapsed/6))**2,0)
      this.poly([0,88,640,43,640,233,0,280],cream);c.clip()
      this.rect(0,0,640,360,this.grad(0,0,640,0,ink,f.color,ink))
      this.speedLines(g.tick,320,155,'#ffffff77',92)
      const ids=team?g.teams[side].units.map(u=>u.id):[id]
      ids.forEach((id,i)=>{
        const w=team?246:418
        const l=(team?i*220-12:side?235:-16)+(side?-1:1)*elapsed*.34
        c.save();this.poly([l+44,0,l+w+50,0,l+w-44,360,l-50,360],ink);c.clip()
        this.face(id,l-18,team?39:id===2?35:-18,w+44,w+44,!!side)
        c.restore()
      })
      c.restore()
      this.big(m.name,side?34:606,222,43,cream,side?'left':'right',6,480)
      this.big(team?'TEAM HYPER  /  LV 3':f.name+'  /  LV 1',side?38:602,188,17,gold,side?'left':'right',3)
      c.restore()
    }
    fight(g,labels=['1P','CPU']){
      const c=this.c,t=g.tick,cam=g.camera
      const floor=this.backdrop(g)
      const superActive=g.cast().some(f=>f.action?.m.cost&&R.active(f.action))
      if(superActive){
        this.rect(0,0,640,360,'#100735ad')
        this.speedLines(t,320,178,'#9fcaff65')
      }
      c.save()
      c.translate(floor.x,floor.y)
      c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,0)
      const cast=g.cast().sort((a,b)=>(a.role==='point')-(b.role==='point')||!!a.action-!!b.action)
      for(const f of cast){
        const k=R.pose(f,g)
        if(g.stage===2||g.stage===0){
          c.save();c.scale(1,-.5)
          this.sprite(f.id,k,f.x,-f.y,f.dir,f.def.scale,g.stage===2?.34:.16,f.side&&f.id===g.point(0).id?'alt':null)
          c.restore()
        }
        const w=(f.down?80:56)*f.def.scale-f.y*.084
        this.circle(f.x,0,w,'#06001969',0,.149)
        this.circle(f.x,0,w*.68,'#07041f9c',0,.15)
      }
      for(const f of cast)this.actor(f,g)
      for(const s of g.shots)this.shot(s)
      for(const e of g.fx)this.effect(e)
      c.restore()
      this.world.front()
      if(g.light&&!this.lowFX)this.rect(0,0,640,360,'rgba(255,251,214,'+g.light*.06+')')
      this.hud(g,labels)
      if(g.intro){
        const ready=g.intro>35
        this.shout(ready?'Ready?':'Fight!',ready?stages[g.stage].name:'',ready?102-g.intro:35-g.intro,ready?aqua:gold)
      }
      if(g.ko>0&&(g.winner===null||g.ko>44))this.shout(!g.clock?'Time up!':g.winner===null?'Down!':'K.O.!','', (g.winner===null?72:142)-g.ko,pink)
      if(g.cinema)this.cutin(g)
    }
  }
  Object.assign(R,{Paint,ink,cream,gold,aqua,pink,teams,hash,fade})
})(globalThis.Riot)
