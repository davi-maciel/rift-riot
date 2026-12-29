// The fighting plane is a 640 x 360 bitmap. A pixel is one texel before
// camera projection. Palette ramps and integer scanlines replace gradients,
// blur, strokes and antialiased paths on energy and contact effects.
'use strict'
;((R)=>{
  const {Paint,hash,clamp,fade,active}=R
  const {sin,cos,round,abs,max,min,floor,ceil,PI,sqrt}=Math,tau=PI*2
  const white='#fffde1',gold='#ffc52b',ink='#21113c'
  const accents=[[43,-99],[-42,-63],[20,-85],[17,-103],[73,-91],[42,-140],[29,-120],[28,-72]]
  const palettes=[
    ['#731638','#d5231d','#ff5b12','#ffb01d','#fff38a',white],
    ['#172079','#244ce9','#178ffc','#25f2ff','#acffff',white],
    ['#57283b','#b64c12','#ff9116','#ffe373','#6ceaff',white],
    ['#471376','#922ccd','#e869ff','#ffb043','#fff68e',white],
    ['#12215a','#3048b8','#4089ff','#7edfff','#ceffff',white],
    ['#721341','#d81952','#ff4578','#ff968c','#ffe6b1',white],
    ['#200846','#55117f','#9515d2','#fc29ce','#f498ff',white],
    ['#0b6458','#10b471','#86e327','#d3fe20','#fbff99',white]
  ]
  // Compact integer primitives. Horizontal runs make even a long trail
  // inexpensive and the step at the perimeter stays visible on a 2x display.
  function dot(c,x,y,w,h,color){
    c.fillStyle=color
    c.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(c,x,y,xx,yy,n,col){
    x=round(x);y=round(y);xx=round(xx);yy=round(yy);n=max(1,round(n))
    const dx=xx-x,dy=yy-y,l=max(abs(dx),abs(dy)),s=n>>1
    c.fillStyle=col
    if(!l){c.fillRect(x-s,y-s,n,n);return}
    const hor=abs(dx)>=abs(dy),rows=abs(hor?dy:dx),a=hor?x:y,b=hor?y:x
    const along=hor?dx:dy,side=Math.sign(hor?dy:dx)
    for(let r=0;r<=rows;r++){
      const lo=a+(rows?round(along*max(0,r-.5)/rows):0)
      const hi=a+(rows?round(along*min(rows,r+.5)/rows):along)
      const start=min(lo,hi)-s,size=abs(hi-lo)+n
      if(hor)c.fillRect(start,b+r*side-s,size,n)
      else c.fillRect(b+r*side-s,start,n,size)
    }
  }
  function oval(c,x,y,w,h,col,border=0){
    w=round(w);h=round(h);x=round(x);y=round(y)
    if(w<1||h<1)return
    c.fillStyle=col
    for(let i=-h;i<=h;i++){
      const dx=round(w*sqrt(max(0,1-(i/(h+.25))**2)))
      const inner=border&&abs(i)<h-border?round((w-border)*sqrt(1-(i/(h-border))**2)):0
      if(inner<1)c.fillRect(x-dx,y+i,dx*2+1,1)
      else{c.fillRect(x-dx,y+i,dx-inner+1,1);c.fillRect(x+inner,y+i,dx-inner+1,1)}
    }
  }
  function flare(c,x,y,r,col){
    const k=round(r)
    if(k<1)return
    dot(c,x-k,y,2*k+1,1,col);dot(c,x,y-k,1,2*k+1,col)
    if(k>=4){dot(c,x-1,y-1,3,3,col);dot(c,x,y,1,1,white)}
  }
  function shard(c,x,y,w,h,slant,p){
    // Faceted crystal, with a one-pixel white rim down its sunlit face.
    const n=round(h),b=max(2,round(w))
    for(let i=0;i<n;i++){
      const t=i/n,r=round(b*min(.68+t*.8,(1-t)*1.83))
      const center=round(x+slant*t),Y=round(y)-i
      dot(c,center-r-1,Y,r*2+3,1,p[0])
      dot(c,center-r,Y,r*2+1,1,p[t<.3?1:2])
      dot(c,center-r+(r>>2),Y,r,1,p[t<.48?3:4])
      if(t>.48)dot(c,center-r,Y,2,1,p[5])
      if(t<.6&&i%6<2)dot(c,center+1,Y,r>>1,1,p[3])
    }
  }
  function bolt(c,x,y,bx,by,t,p,n=5){
    const dx=bx-x,dy=by-y,d=max(1,Math.hypot(dx,dy)),count=ceil(d/16)+1
    const knots=[[x,y]]
    for(let i=1;i<count;i++){
      const u=i/count,jitter=(hash(i*31+floor(t*.5)*23)-.5)*min(36,d*.37)
      knots.push([x+dx*u+dy/d*jitter,y+dy*u-dx/d*jitter])
    }
    knots.push([bx,by])
    for(const [size,color] of [[n+3,p[0]],[n+1,p[2]],[n-1,p[3]],[max(1,n-4),p[5]]]){
      for(let i=1;i<knots.length;i++)line(c,...knots[i-1],...knots[i],size,color)
    }
  }
  function paper(c,x,y,w,t,dir=1){
    const flap=sin(t*.47),p=palettes[5]
    c.save();c.translate(round(x),round(y));c.scale(dir,1)
    for(let i=0;i<w;i++){
      const u=i/w
      const a=round(u*w*.46),h=round(w*(1-u)*flap)
      dot(c,-w+i,-a,1,a+1,p[2])
      dot(c,1-i,-h,1,h+1,p[4])
      if(i<w*.8)dot(c,1-i,-h,1,1,p[5])
      dot(c,i,-a,1,2,i<w*.78?p[5]:p[3])
    }
    if(w>5)dot(c,round(w*.8),-round(w*.42),2,1,p[1])
    c.restore()
  }
  function glints(c,t,x,y,r,p,n=8){
    for(let i=0;i<n;i++){
      const a=i*2.4+t*.031,u=(t*.057+hash(i+7))%1,d=r*(.66+.42*u)
      flare(c,x+d*cos(a),y+d*sin(a),1+sin(u*PI)*3,p[i%2+3])
    }
  }
  // A taper on both ends keeps a swipe separate from a complete ring.
  // Stamp the three bands in turn so the dark edge is always continuous.
  function swipe(c,x,y,w,h,a,sweep,size,p){
    const n=ceil(abs(sweep)*10)
    for(const [k,weight] of [[0,1.24],[2,1],[4,.5]]){
      let xx=x+w*cos(a),yy=y+h*sin(a)
      for(let i=1;i<=n;i++){
        const u=i/n,b=a+sweep*u,X=x+w*cos(b),Y=y+h*sin(b)
        line(c,xx,yy,X,Y,size*weight*sin(PI*(u-.5/n)),p[k])
        xx=X;yy=Y
      }
    }
  }
  function afterimage(c,t,q,p,ice){
    if(ice){
      // Fragments spread in the direction the mantis was facing, falling
      // back to the floor as the new silhouette appears on the far side.
      for(let i=0;i<11;i++){
        const dx=hash(i+8)-.34,dy=hash(i+17)
        const x=(51+t*92)*dx,y=49-85*dy+t*(83*t-53*dy)
        const h=(14+dy*30)*q
        shard(c,x,y,2+q*4,h,h*.56,p)
        flare(c,x,y-h,2*q,p[5])
      }
    }else{
      const w=32*q*q,h=70*min(1,1.7*q)
      oval(c,0,0,w+2,h+2,p[0]);oval(c,0,0,w,h,p[1])
      oval(c,0,0,w*.78,h*.94,'#0d0826')
      for(let i=0;i<21;i++){
        const a=i*2.4+t*3,r=.65*hash(i+3)
        flare(c,w*r*cos(a),h*r*sin(a),i%4?1:2,p[2+i%3])
      }
      for(let i=0;i<3;i++){
        const a=t*4+i*tau/3
        swipe(c,0,0,w+7,h+4,a,1.63,4,p)
        flare(c,(w+7)*cos(a),(h+4)*sin(a),4*q,p[5])
      }
    }
  }
  function pupil(c,x,y,k,t,p){
    // Pointed lids close in from the corners. A little white glint travels
    // across the iris as the pupil contracts with the second impact.
    const r=round(39*k),h=round(16*k)
    for(let i=-r;i<=r;i++){
      const a=i/r,b=round(h*(1-a*a)),v=round(h*.26*a)
      dot(c,x+i,y-b-v-6,1,b*2+10,p[0])
      dot(c,x+i,y-b-v-3,1,b*2+5,p[2])
      dot(c,x+i,y-b-v-1,1,b*2+2,p[0])
      dot(c,x+i,y-b-v+1,1,b*2-1,abs(a)<.48?p[5]:p[4])
    }
    for(let i=-2;i<=2;i++){
      const dx=i*r*.33,ey=y-h*(1-(dx/r)**2)-2-i*2
      line(c,x+dx,ey,x+dx+i*6*k,ey-k*(14-abs(i)*2),4,p[0])
      line(c,x+dx,ey,x+dx+i*5*k,ey-k*(11-abs(i)*2),2,p[3])
    }
    oval(c,x,y,h,h,p[0]);oval(c,x,y,h-2,h-2,p[2])
    oval(c,x,y+3,h-5,h-5,p[3]);oval(c,x,y+5,h-8,h-7,p[4])
    oval(c,x,y,(4+2*sin(t*.61))*k,h-2,ink)
    flare(c,x+6*k,y-6*k,6*k,white)
    glints(c,t,x,y,r*.95,p,5)
  }
  R.pixel={palettes,dot,line,oval,flare,bolt,shard,paper,swipe,glints}
  Object.assign(Paint.prototype,{
    cel(row,t,x,y,w,h=w,opacity=1,flip=1){
      const c=this.c,k=(floor(t)%4+4)%4
      c.save();c.translate(round(x),round(y));c.scale(flip,1)
      c.imageSmoothingEnabled=false;c.globalAlpha*=opacity
      c.drawImage(this.img.effects,k*88,row*88,88,88,-round(w/2),-round(h/2),round(w),round(h))
      c.restore()
    },
    crest(id,t,x,y,w,h=w,flip=1,opacity=1){
      const c=this.c,k=(floor(t)%4+4)%4
      c.save();c.translate(round(x),round(y));c.scale(flip,1)
      c.globalAlpha*=opacity;c.imageSmoothingEnabled=false
      c.drawImage(this.img.signatures,k*144,id*144,144,144,-round(w/2),-round(h/2),round(w),round(h))
      c.restore()
    },
    streaks(t,x,y,col){
      const c=this.c
      for(let i=0;i<(this.lowFX?9:32);i++){
        const a=hash(i)*tau,r=(t*9+hash(i+12)*347)%347+102
        const dx=cos(a),dy=sin(a),v=r+44+hash(i+3)*64
        line(c,x+dx*r,y+dy*r,x+dx*v,y+dy*v,i%5?1:2,col)
      }
    },
    effect(e){
      const c=this.c,{age,life,size,seed,x,y,kind,color,dir}=e
      const t=age/life,q=1-t
      c.save();c.translate(round(x),round(-y));c.scale(dir,1)
      if(kind==='hit'||kind==='burst'||kind==='scorch'){
        const big=kind==='burst',r=(big?84:58)*size
        if(t<.28)oval(c,0,0,12*q*size,12*q*size,white)
        if(kind==='scorch'){
          const dy=(seed%3-1)*18
          this.cel(4,t*4,21+29*t,dy,99*size,52*size)
          for(let i=0;i<3;i++)dot(c,19+t*55,dy+9*i-11,21*q,2,palettes[0][i+2])
        }
        this.cel(0,min(3,t*4.5),0,0,r*1.43)
        for(let i=0;i<(this.lowFX?4:big?17:10);i++){
          const angle=hash(i+seed)*tau,u=cos(angle),v=sin(angle)
          const d=(.25+sqrt(t)*.9)*r*(.43+hash(i+10)*.63),length=18*q*hash(i+seed)*size
          line(c,u*d,v*d,u*(d-length),v*(d-length),q*2,i%3?color:white)
          if(i%3===1)flare(c,u*d,v*d,q*3,white)
        }
      }else if(kind==='release'){
        if(age>=6){
          this.cel(0,(age-6)/3,0,0,86,75)
          oval(c,0,0,10+(age-6)*4,10+(age-6)*4,color,2)
        }
      }else if(kind==='phase'||kind==='frost'){
        afterimage(c,t,q,palettes[kind==='frost'?1:6],kind==='frost')
      }else if(kind==='guard'){
        this.cel(1,t*4,-8,0,80*size,93*size,1,-1)
        if(age<6)oval(c,-5,0,11+age,16+age*3,'#cfffff',2)
      }else if(kind==='ring'){
        if(t<.8)oval(c,0,0,(8+34*t)*size,(7+32*t)*size,color,ceil(2*q))
      }else if(kind==='trail'){
        for(let i=0;i<4;i++){
          const f=hash(i+seed)
          dot(c,-age*(.4+f),20*size*(f-.5)-t*5,1+q*(3+5*f),1+q*2,i===1?white:color)
        }
      }else if(kind==='charge'){
        for(let i=0;i<6;i++){
          const a=seed+i*tau/6+age*.07
          flare(c,48*q*cos(a),48*q*sin(a),2+3*t,i%2?color:white)
        }
      }else if(kind==='lift'){
        for(let i=0;i<11;i++){
          const x=(i-5)*8,u=hash(i)
          const h=(1-(1-t)**2)*(92+82*u)
          line(c,x,-h,x,-h*q,2*q,i%3?color:white)
        }
        if(t<.7)oval(c,0,0,66*t,13*t,white,ceil(q*3))
      }else this.cel(3,t*4,16*t,-13,86*size,44*size,.9)
      c.restore()
    },
    shot(s){
      const c=this.c,{m,dir,age:t,w:r}=s,p=palettes[s.f.id]
      c.save();c.translate(round(s.x),-round(s.y));c.scale(dir,1)
      if(!this.extendedShot?.(s,p))switch(m.style){
        case 'fire':
          this.cel(4,t/2,-18,0,96,77)
          for(let i=0;i<4;i++)flare(c,-18-(t*3+i*14)%49,sin(t*.27+i)*15,2,p[i+1])
          break
        case 'disc':
          oval(c,0,0,22,12,p[1]);oval(c,0,0,20,9,p[3])
          oval(c,0,0,16,6,p[0]);oval(c,0,0,15,5,p[4],2)
          for(let i=0;i<4;i++){
            const a=i*1.57+t*.28,x=cos(a)*18,y=sin(a)*8
            line(c,x,y,x+10*sin(a),y-6*cos(a),3,p[5])
          }
          glints(c,t,0,0,20,p,4)
          break
        case 'plasma':
          for(let i=0;i<11;i++){
            const h=(i-5)*4
            dot(c,-35-hash(i+floor(t/3))*40,h,74,3,p[i%3?2:3])
          }
          for(let j=0;j<4;j++)oval(c,0,0,r-j*4,r-j*4,p[[0,2,3,4][j]])
          oval(c,1,0,9,10,p[5])
          for(let i=0;i<5;i++){
            const a=t*.18+i*tau/5
            dot(c,22*cos(a)-2,22*sin(a)-2,5,5,p[0])
          }
          break
        case 'ring':
          this.cel(11,t*.64,0,0,78)
          oval(c,0,0,14,14,p[4],1)
          for(let i=0;i<7;i++){
            const h=1+round(5*abs(sin(t*.26+i)))
            dot(c,-10+3*i,-h,2,2*h,p[3+i%3])
          }
          break
        case 'claw':this.cel(9,t/3,0,0,85);break
        case 'petal':
          this.cel(10,t/2,-6,0,57,42)
          this.crest(5,t/3,2,0,42)
          break
        case 'void':
          oval(c,0,0,21,21,p[0])
          this.cel(6,t/3,0,0,77)
          glints(c,t,0,0,28,p,4)
          break
        case 'bolt':this.cel(7,t/2,-18,0,80,52);flare(c,6,1,10,p[5]);break
      }
      c.restore()
    },
    // Short accents on the second breath. Use the same stepped shades and
    // pixel coordinates as the active effect, even on the selection screen.
    gesture(id,frame,side,x,y,dir,s){
      if(this.lowFX)return
      const u=R.idleAccent(id,frame,side)
      if(!u)return
      const c=this.c,p=palettes[id],a=u*tau,k=sin(a*.5)
      // The ember travels on the palm, steam stays on the engine and
      // the electric arc follows the fingers through every accent.
      const origin=accents[id],pos=R.idleMark?.(id,frame,side)||origin
      c.save()
      c.translate(round(x+dir*s*(pos[0]-origin[0])),round(y+s*(pos[1]-origin[1])))
      c.scale(dir,1)
      const shine=(sx,sy,r)=>{
        flare(c,sx*s,sy*s,round(r*k*s)+1,p[3])
        flare(c,sx*s,sy*s,round(r*k*s*.58),white)
      }
      if(id===0){
        shine(43,-99,6)
        for(let i=0;i<4;i++){
          const t=(u+i*.27)%1
          dot(c,(43+sin(i*3+t*6)*5)*s,(-99-t*20)*s,2,4-3*t,p[i%3+2])
        }
      }else if(id===1){
        for(let i=0;i<3;i++)shine(-42-12*i-u*13,-63+sin(a+i*3)*5,6-i)
      }else if(id===2){
        shine(20,-85,7)
        for(let i=0;i<5;i++){
          const t=fade((u-i*.09)*1.5)
          if(!t||t===1)continue
          oval(c,(-29-t*25+4*sin(i*9))*s,(-113-26*t)*s,3+t*5,2+t*4,t>.6?'#5891be':'#bfecfa',2)
        }
      }else if(id===3)shine(17,-103,8)
      else if(id===4){
        shine(73,-91,8)
        if(u>.3)shine(78,-80,5)
      }else if(id===5)paper(c,(42+15*u)*s,(-140+21*u)*s,round(9*s),u*12,u<.5?1:-1)
      else if(id===6){
        const h=-120-5*k
        oval(c,29*s,h*s,11*k*s,5*k*s,p[3],1)
        shine(29+7*cos(a),h+3*sin(a),6)
      }else{
        const h=-72+3*sin(a),end=28+(pos[0]<0?-1:1)*(6+20*k)
        bolt(c,28*s,h*s,end*s,(h-9*k)*s,frame,p,2)
        shine(end,h-9*k,5)
      }
      c.restore()
    },
    // Zuri and Akari are humans who project their own guardian. The idle
    // emblem stays small. The guardian mirrors the strike during a cast.
    emblem(id,t,x,y,dir,s){
      if(id!==3&&id!==5)return
      const c=this.c
      // A fractional canvas scale would antialias the tiny horizontal
      // runs differently when the action plane is clipped for Split.
      c.save();c.translate(round(x),round(y));c.scale(dir,1)
      if(id===3){
        const h=round((-108+round(2*sin(t*.11)))*s)
        oval(c,-8,h,43*s,36*s,'#712575',3)
        oval(c,-8,h,42*s,35*s,gold,2)
        oval(c,-8,h,37*s,30*s,'#ffb931',1)
        for(let i=0;i<12;i++){
          const a=i*PI/6+t*.014,u=cos(a),v=sin(a),r=abs(sin(t*.07+i*1.5))*7
          line(c,-8+44*s*u,h+37*s*v,-8+(48+r)*s*u,h+(41+r)*s*v,2,i%3?gold:white)
        }
      }else{
        for(let i=0;i<3;i++){
          const a=t*.048+i*tau/3
          paper(c,(-47+24*cos(a))*s,(-119+31*sin(a))*s,(i===1?12:8)*s,t*.4+i*3,cos(a)>0?1:-1)
        }
      }
      c.restore()
    },
    aura(f,g,k){
      const c=this.c,{x,y,dir,id,def,action:a}=f,t=g.frame,p=palettes[id]
      if(f.ice>0)this.cel(5,t*.38,x,-y-57,166,159,.93)
      if(!f.flight&&!f.down&&!f.stun&&!f.fall&&f.hp>0&&(id===3||id===5)){
        if(a?.m.rank>=5&&a.t>=0&&a.t<a.m.start+a.m.active+5){
          const u=fade((a.t+1)/6)*fade((a.m.start+a.m.active+5-a.t)/6)
          const pose=k<16?k:a.m.rise?10:a.m.projectile?15:a.m.cost?floor(t/5)%2?15:9:a.m.id==='spin'?11:8
          c.save();c.globalAlpha=(a.group?.62:.89)*u;c.imageSmoothingEnabled=false
          c.translate(round(x-dir*(35+12*u)),round(-y-18-12*u))
          c.scale(dir,1)
          const w=a.m.cost?296:242
          c.drawImage(this.img['spirit'+id],pose%8*256,(pose>>3)*192,256,192,-round(w*.43),-round(w*.707),w,round(w*.75))
          c.restore()
        }else if((k>=R.idleFirst&&k<65)||(k>=113&&k<129)||k>=R.restFirst)this.emblem(id,t,x,-y,dir,def.scale)
      }
      if(f.walk&&def.glide){
        if(id===1){
          for(let i=0;i<4;i++)dot(c,x-dir*(32+(t*4+23*i)%66),-y-4-i*3,6+i,2,p[i%2+3])
        }else oval(c,x,-y-2,39,5,p[3],1)
      }
      if(f.superJump&&f.vy>3&&!f.action){
        const h=clamp(f.y*.55,4,68)
        for(let i=0;i<7;i++){
          const sx=x+(i-3)*13,u=(t*.14+i*.28)%1
          line(c,sx,-y+u*h,sx-f.vx,-y+u*h+14+hash(i)*19,i%2+1,p[2+i%4])
        }
      }
      if(!a||a.t<0||!a.m.cost||!active(a))return
      const age=a.t-a.m.start,tx=a.target
      c.save();c.globalAlpha=a.group?.71:1
      if(a.m.type==='blitz'||a.m.type==='pounce')R.strikeTrails?.(this,f,age,p)
      if(a.m.type==='spin'){
        this.crest(3,age/3+2,x,-y-85,197,88,dir,.86)
        this.cel(11,age/2,x,-y-58,224,76)
        R.tempoRing?.(this,f,age,false)
      }
      if(a.m.type==='pounce'&&!a.group){
        // Launch the spirit above the pounce. The defender's reaction stays
        // visible between this layer and the claw marks in the foreground.
        const u=age/(a.m.active-1),arc=sin(PI*u)
        this.crest(4,age/3,x+dir*(62+85*u),-102-46*arc-.43*y,171,171,dir)
      }
      if(a.m.type==='vortex'){
        const cy=-112,r=round(95*min(1,(age+4)/8,(a.m.active-age)/6))
        oval(c,tx,cy,r,r,p[1])
        oval(c,tx,cy,r-3,r-3,'#0d0826')
        this.crest(6,age/3,tx,cy,2.64*r,2.54*r,dir)
        for(let i=0;i<3;i++){
          const rr=round((i+1)*r*.53-age*2%42)
          if(rr>0)oval(c,tx,cy,rr,rr*.55,p[i+1],1)
        }
        glints(c,t,tx,cy,r*1.28,p,26)
      }
      if(a.m.type==='thunder'){
        const h=-188+round(4*sin(t*.16)),u=fade((age+6)/9)*fade((a.m.active-age+4)/9)
        this.crest(7,age/3,tx,h,208*u,130*u,dir)
        for(let i=0;i<8;i++){
          const a=age*.061+i*.72
          dot(c,tx+116*cos(a),h+28+21*sin(a),2,3+i%3,p[i%4+2])
        }
      }
      if(a.m.type==='flock')for(let i=0;i<14;i++){
        const u=(age*.047+i*.141)%1
        paper(c,tx+dir*(u*236-118),-216+u*196+sin(i*6.7)*24,9+i%6,t+i*3,dir)
      }
      c.restore()
    },
    nova(t,h,team,hand){
      const c=this.c,p=palettes[0],n=team?26:41
      // A narrow core expands into a turbulent flame front. Animate the
      // near and far edges independently, then let the dragon breathe over it.
      const u=fade((t+2)/5)*fade((R.moves.nova.active-t+3)/7)
      const jaw=team?90:105
      // Follow the hands at the throat. Beyond the first twenty columns
      // the beam stays in its lane through each of the recoil drawings.
      const first=hand?round((hand[0]+(team?25:34)-jaw)/3):0
      const dy0=hand?round((hand[1]+83)*.6):0
      for(let i=0;i<24;i++){
        const x=jaw+23+(i*41+t*12)%658,side=i%2?-1:1
        this.cel(4,(t+i)/2,x,h+side*(n-4+sin(i*7+t*.3)*8)*u,125,65*u)
      }
      for(let i=first;i<220;i++){
        const cy=h+round(dy0*fade(1-(i-first)/20))
        const x=jaw+i*3,l=sin(t*.49-i*.26),v=sin(i*.14-t*.74),a=i-floor(t*4)
        const core=round(u*(n*.22+v*3+4*hash(floor(a/6))))
        const dy=round(3*sin(i*.19-t*.62)+3*sin(t*.28-i*.07))
        for(const side of [-1,1]){
          const wave=7*sin(.21*i+side-t*.67)+9*sin(.07*i+.6*side-t*.29)
          const ch=hash(floor(a/(side===1?5:8)))
          const tip=round(u*(n+wave+ch*10)*(.59+.41*fade(i/11)))
          const mantle=round(u*(n*.52+l*4+v*5+ch*14))
          dot(c,x,cy,3,side*tip,p[2])
          dot(c,x,cy,3,side*mantle,p[3])
          dot(c,x,cy+dy,3,side*(core+3+round(ch*5)),p[4])
        }
        dot(c,x,cy+dy-core,3,2*core,p[5])
      }
      for(let i=0;i<36;i++){
        const x=jaw+25+(41*i+t*21)%601,side=i%2?-1:1
        const y=h+side*(n*(.21+hash(i)*1.3)+6*sin(t*.31+i))
        dot(c,x,y,9+hash(i+37)*40,i%3+1,i%3?white:p[3])
        if(i%3===1)flare(c,x+32,y,4,p[4])
      }
      for(let i=0;i<10;i++){
        const side=i%2?1:-1,x=jaw+64+(i*83+t*17)%615
        const y=h+side*u*(n+9*sin(i*5+t*.36))
        this.cel(4,(t+i)/3,x,y,138,55*u)
      }
      const w=team?94:128,throat=jaw+first*3
      this.crest(0,t/3,throat-w*.18,h+dy0-w*.11,w,w)
      glints(c,t,throat-13,h+dy0,n*1.52,p,9)
    },
    signature(f,a,t,p){
      const c=this.c,m=a.m,x=round((a.target-f.x)*f.dir),group=!!a.group
      const hand=R.signatureMark?.(f)
      c.save()
      if(m.target)c.translate(0,round(f.y))
      if(group&&m.drive)c.globalAlpha*=.9
      switch(m.type){
        case 'beam':this.nova(t,-79,group,hand);break
        case 'blitz':{
          const l=t%8
          if(!hand)this.cel(9,l/2,58,-71,158,173,1,l<4?1:-1)
          const size=group?81:114
          this.crest(1,(t+5)/3,-43,-size*.41,size,size,-1)
          this.crest(1,t/3,28,-size*.31,size*.67,size*.76)
          for(let i=0;i<6;i++){
            const u=(t*1.2+i*2.7)%15,v=hash(i+35)
            dot(c,18-138*v-u,-u*(10-5*v),2+i%4,5+i%3,p[2+i%4])
          }
          if(!hand)for(let i=0;i<4;i++)line(c,55,-51-24*i,-94-64*hash(i),-26-24*i,2,p[2+i])
          break
        }
        case 'flurry':{
          for(let i=0;i<3;i++){
            const z=(t+i*3)%8,dx=18+round(89*sin(z*PI/8)),h=-42-34*i
            const w=(group?69:83)+z*1.4
            this.crest(2,z*.5,dx-w*.32,h,w,w*.79)
            for(let q=0;q<3;q++)dot(c,dx-102+q*8,h-12+q*11,18+q*7,1,p[3+q])
            if(z>=3&&z<=5){
              const fist=hand&&t%m.interval<3&&!(t%8===5&&i===2)
              this.cel(0,z-3,fist?hand[0]:dx+14,fist?hand[1]:h,60)
            }
          }
          break
        }
        case 'spin':
          if(R.tempoRing)R.tempoRing(this,f,t,true)
          else this.crest(3,t/3,0,-42,group?198:257,group?94:125)
          for(let i=0;i<8;i++){
            const a=t*.27+i*PI/4,x=cos(a)*104,y=-56+sin(a)*36
            dot(c,x,y,4,5+19*abs(sin(t*.33+i)),p[i%3+3])
          }
          break
        case 'pounce':{
          const h=-59+f.y*.64
          if(group)this.crest(4,t/3,89,h-17,131)
          const strike=hand?min(h+20,hand[1]+58):h+20
          this.cel(9,t/2,hand?max(95,hand[0]):90,strike,149,137,1,t%8<4?1:-1)
          if(!hand)for(let i=0;i<3;i++){
            const x=round(91+sin(t*.5)*18)-i*23,y=h-75
            line(c,x,y,x-58,h+60,4,p[1]);line(c,x,y,x-58,h+60,2,p[4])
          }
          if(t>23)this.cel(5,t/3,73,f.y-56,196,156)
          break
        }
        case 'flock':
          this.cel(10,t/3,x,-104,206,265)
          for(let i=0;i<3;i++){
            const v=(i*.333+t*.033)%1
            this.crest(5,t/3+2*i,x-92+v*190,-195+v*167+sin(t*.27+3*i)*29,i===1?74:56)
          }
          for(let i=0;i<7;i++){
            const a=i*2.4+t*.16
            paper(c,x+cos(a)*63,-104+sin(a)*95,16+i%4,t+i*3,sin(a)>0?-1:1)
          }
          break
        case 'vortex':
          for(let i=0;i<4;i++){
            const a=t*.1+i*PI*.5
            line(c,x+118*cos(a),-113+105*sin(a),x+72*cos(a+.18),-113+61*sin(a+.18),2,p[i+2])
          }
          oval(c,x,-109,87,17,p[4],2);oval(c,x,-111,104,22,p[3],1)
          break
        case 'thunder':
          for(let i=-1;i<=1;i++){
            const sx=x+round(i*63+sin(i+t*.27)*14)
            bolt(c,sx,-171,x+i*50,0,t+i*5,p,i?4:8)
            if(i&&(t+i)%6<4)bolt(c,sx,-143,sx+i*35,-64-12*sin(t+i),t+i*7,p,2)
            this.cel(7,(t+i)/2,x+i*50,-6,73,52,1,i<0?-1:1)
          }
          const [sx,sy]=hand||[46,-116]
          bolt(c,sx,sy-round(f.y),x,-165,t,p,4)
          break
      }
      c.restore()
    },
    // Local coordinates follow the attacking fighter. Keep the contact point
    // clear of the thickest part of a trail, particularly on rapid moves.
    skillFX(f,t,p,x,g){
      const c=this.c,a=f.action,{m}=a,u=(t+1)/m.active
      switch(m.id){
        case 'burn':{
          const h=-74+13*sin(t*.53)
          for(let i=0;i<11;i++){
            const d=(i*19+t*8)%112
            dot(c,9-d,h-19+hash(i)*37,6+hash(i+39)*17,1+i%3,p[2+i%3])
          }
          this.cel(4,t/2,36,h,136,69)
          break
        }
        case 'rise':
          this.cel(8,t/3,47,-92,131,180)
          for(let i=0;i<3;i++){
            const y=-24-54*i-22*u
            swipe(c,4,y,55-i*8,19,PI*u+i*2,3.5,7,p)
            flare(c,6+56*cos(t*.32+i*2),y-15,5,p[5])
          }
          break
        case 'recoil':
          for(let i=0;i<2;i++)swipe(c,18,-64,75-i*14,68-i*14,2.6+u*4.6+i*.91,3.06,10-i*4,p)
          this.cel(4,t/2,53,-84+61*u,85,50)
          break
        case 'glide':
          for(let i=0;i<6;i++){
            const dx=49-(i*28+t*5)%160
            shard(c,dx,0,7,14+hash(i)*24,-19,p)
          }
          this.cel(5,t/3,65,-17,98,63)
          dot(c,-64,-2,146,2,p[4])
          break
        case 'geyser':
          this.crest(1,t<5?t*.4:t<16?2:3,x,-83,132,202)
          glints(c,t,x,-82,79,p,10)
          break
        case 'blink':{
          const dir=t%10<5?1:-1
          for(let i=0;i<3;i++){
            const sx=14+i*24,h=-83+dir*(i*15-17),d=dir*(52-i*4)
            for(let j=0;j<8;j++){
              const m=1-j*.25
              const dx=sx-29*m,dy=h+d*m,b=2+sin(j*.46)*5
              line(c,dx,dy,dx+7,dy-d*.25,b+2,p[0])
              line(c,dx,dy,dx+7,dy-d*.25,b,p[2+j%2])
              line(c,dx,dy,dx+7,dy-d*.25,b*.51,p[4])
              if(j%3===2)shard(c,dx+8,dy,2,11,3,p)
            }
            flare(c,sx+18,h-dir*31,8,p[5])
          }
          glints(c,t,51,-68,63,p)
          break
        }
        case 'armor':
          for(let i=0;i<3;i++){
            const d=(t*7+i*32)%96
            this.cel(3,(d/24),-50-d*.76,-84-d*.27,55+d*.32,27+d*.3,.94,-1)
          }
          for(let i=0;i<4;i++){
            const dx=57+(i*12+t*4)%47
            oval(c,dx,-104,11,19+i*2,p[i%2?0:3],3)
            oval(c,dx,-104,9,17+i*2,p[i%2?4:5],1)
          }
          break
        case 'quake':
          for(let i=-5;i<=5;i++){
            const k=fade((t+2-abs(i)*1.1)/5)*fade((m.active-t)/6)
            if(!k)continue
            const dx=i*36
            shard(c,dx,0,17,k*(41+hash(i+11)*30),i*3,p)
            dot(c,dx-12,-k*(65+hash(i)*20),7,6,p[3])
          }
          oval(c,0,0,193,8,p[3],2)
          break
        case 'press':{
          const x=f.grip?.x??(a.toss?46:65),y=(f.grip?.y??(a.toss?-32:0))-60
          const d=25+17*(f.grip?1-f.grip.progress:u)
          // Two articulated fingers follow the rival across the shoulder.
          for(const side of [-1,1]){
            const dy=y+side*d
            for(const [n,col] of [[12,p[0]],[9,p[1]],[6,p[2]],[2,p[3]]]){
              line(c,43,-91,x-9,dy,n,col)
              line(c,x-9,dy,x+16,dy,n,col)
              line(c,x+16,dy,x+28,dy-12*side,n,col)
            }
            for(const dx of [x-9,x+16]){
              oval(c,dx,dy,8,8,p[0]);oval(c,dx,dy,6,6,'#8991b6')
              oval(c,dx,dy,4,4,ink);oval(c,dx,dy,3,3,p[4])
              dot(c,dx-2,dy-2,3,2,white)
            }
            flare(c,x+28,dy-12*side,6,p[5])
          }
          break
        }
        case 'spin':
          this.cel(11,t/3,8,-63,203,87)
          for(let i=0;i<12;i++){
            const angle=t*.34+i*PI/6,s=sin(angle),dx=94*cos(angle)
            const h=4+abs(sin(i*3+t*.36))*14
            dot(c,dx,-62+s*25-h,4,h*2,p[2+i%3])
          }
          break
        case 'wheel':
          for(let i=0;i<5;i++){
            const b=t*.29+i*tau/5
            swipe(c,17,-82,65,84,b,1,9,p)
            flare(c,17+68*cos(b),-82+86*sin(b),7,p[4])
          }
          this.cel(11,t/2,47,-91,68,88)
          break
        case 'flip':
          swipe(c,2,-67,85,94,-1.87+.62*u,2.18,11,p)
          for(let i=0;i<3;i++)oval(c,78,-71+83*u-i*13,23+i*6,6+i*2,p[4-i],2)
          break
        case 'fang':
          this.cel(9,t/2,62,-64,127,131,1,t%10<5?1:-1)
          for(let i=0;i<3;i++)swipe(c,2,-71,93-i*12,59-i*5,-1.55+(t%5)*.22,1.83,4,p)
          break
        case 'roar':
          for(let i=0;i<3;i++){
            const d=30+((t+i*6)%16)*6
            oval(c,0,-78,d,d*.75,p[i+2],2)
          }
          for(let i=-4;i<=4;i++){
            const dx=i*26,h=27+10*cos(t*.57-i)
            shard(c,dx,0,7,h,i*5,p)
            flare(c,dx+i*4,-h-7-t%6,3,white)
          }
          this.cel(5,t/3,-3,-9,168,61)
          break
        case 'maul':
          for(const side of [-1,1]){
            for(let i=0;i<3;i++){
              const xx=(f.grip?.x??(a.toss?46:65))+side*16
              const h=(f.grip?.y??(a.toss?-32:0))-67
              swipe(c,xx,h+i*9,36,51,side*1.1+u+(f.grip?.progress||0)*2,2.4,6,p)
            }
          }
          break
        case 'fan':{
          const a=-1.48+.71*sin(.62*t)
          for(let i=0;i<7;i++){
            const dx=cos(a+.37*i),dy=sin(a+.37*i)
            line(c,32,-63,32+52*dx,-63+52*dy,3,p[0])
            line(c,32,-63,32+52*dx,-63+52*dy,1,p[4])
            line(c,32+38*dx,-63+38*dy,32+74*dx,-63+74*dy,9,p[i%2?2:1])
            paper(c,32+71*dx,-63+71*dy,14,t+i)
          }
          break
        }
        case 'bloom':
          this.cel(10,t/3,47,-79,99,161)
          for(let i=0;i<5;i++){
            const a=i*2.52+t*.15
            paper(c,9+49*cos(a),22-(i*33+t*5)%184,12+(i%2)*6,t+i*2,sin(a)>0?1:-1)
          }
          break
        case 'ward':
          if(a.reversal)this.cel(10,t/3,109,-74,174,158)
          else{
            oval(c,43,-73,16,66,p[3],3)
            for(let i=0;i<5;i++)paper(c,43+20*cos(t*.12+i*1.26),-76+59*sin(t*.12+i*1.26),8,t+i)
          }
          break
        case 'rift':{
          // A watchful eye opens above the marked spot. Split the lightning
          // around the body so the opponent's silhouette survives the strike.
          const k=fade((t+3)/5)*fade((m.active-t)/6),y=-184*k
          oval(c,x,-4,54,8,p[0]);oval(c,x,-4,54,8,p[3],2)
          for(const s of [-1,1])bolt(c,x+s*39,-9,x+s*21,y+4,t+s*2,p,4)
          pupil(c,x,y,k,t,p)
          break
        }
        case 'abyss':
          for(let i=0;i<4;i++){
            const a=i*PI*.5+t*.23,r=98-12*sin(i*4+t*.29)
            const dx=r*cos(a),dy=-97+r*sin(a)
            swipe(c,0,-97,r,r,a-1.48,1.34,6,p)
            this.crest(6,t/3+i,dx,dy,44)
            flare(c,dx+6,dy-6,5,p[5])
          }
          this.cel(6,t/3,27,-62,60)
          break
        case 'warp':
          for(const side of [-1,1]){
            const xx=18+side*41
            swipe(c,xx,-71,39,80,t*.27,4.68,7,p)
            swipe(c,xx,-71,42,93,t*.27+PI,1.74,3,p)
          }
          break
        case 'spark':
          for(let i=0;i<7;i++){
            const dx=-126+(i*33+t*10)%105,h=-89+i*9
            dot(c,dx,h,19+(i*29)%34,i%2?2:3,p[i%3+2])
          }
          bolt(c,-61,-52,59,-76,t,p)
          this.cel(7,t/2,63,-71,84,62)
          break
        case 'storm':
          for(const s of [-1,1]){
            const xx=8+s*49
            bolt(c,xx,11,xx+31,-141,t+s*4,p,s<0?3:6)
            flare(c,xx+31,-141,9,p[5])
          }
          this.cel(7,t/2,52,-128,95,77)
          break
        case 'zip':
          for(let i=0;i<3;i++){
            const h=-62+i*11
            line(c,-62,h-45,64,h+14,5,p[0])
            line(c,-62,h-45,64,h+14,3,p[2+i])
          }
          bolt(c,57,-59,93,-20,t,p,4)
          swipe(c,34,-73,61,71,-1.31+u,2.15,7,p)
          break
        default:this.extendedSkill?.(f,t,p,x,g)
      }
    },
    moveFX(f,g){
      const a=f.action
      if(!a||a.t<=0)return
      const c=this.c,{m}=a,t=a.t-m.start,p=palettes[f.id]
      // A volley can continue in recovery. Each shot has its own release
      // drawing, timed from the same interval as Match.fire().
      const end=m.projectile?((m.volley||1)-1)*m.interval+5:m.active
      if(t>=end)return
      const x=round((a.target-f.x)*f.dir)
      c.save();c.translate(round(f.x),round(-f.y));c.scale(f.dir,1)
      if(t<0){
        if(m.rank>=5&&!m.throw){
          const y=m.pillar?-14:-82
          if(m.target)oval(c,x,0,44,6,p[3],1)
          glints(c,a.t,28,y,37-a.t*2,p,6)
          if(m.cost)flare(c,27,-76,14+t,p[5])
        }
      }else if(m.cost)this.signature(f,a,t,p)
      else if(m.snap)this.cel(0,t/2,74,-70,95)
      else if(m.projectile){
        if(this.releaseFX)this.releaseFX(f,g)
        else if(t<m.active){flare(c,60,-72,10-t,p[4]);glints(c,t,59,-70,19,p,3)}
      }else if(m.style)this.skillFX(f,t,p,x,g)
      else if(m.throw){
        this.cel(0,t,45,-75,81)
      }else if(m.id==='cmd6'){
        // Gravitation. The fingers close on the pull. The threads are
        // taut at full reach, then collapse toward the caught opponent.
        const open=t<4,palm=open?96:80,knuckle=open?-124:-123
        const box=R.attackbox(f),limit=(box.x-f.x)*f.dir+box.w
        const prey=g.foe(f)
        const tip=a.hit?clamp((prey.x-f.x)*f.dir,43,limit):limit
        const high=a.hit?clamp(f.y-prey.y-prey.def.height*.47,-112,-26):-68
        const radius=round((open?14:10)+3*sin(1.25*t))
        for(let k=-1;k<=1;k++){
          const sx=palm-(k?3:0),sy=knuckle+k*(open?9:4)
          const ex=tip-(k?3:0),ey=high+radius*k
          const bend=(1-abs(t-3)/4)*k*11
          const mx=round((sx+ex)*.5+bend),my=round((sy+ey)*.5+k*4)
          line(c,sx,sy,mx,my,2,p[1])
          line(c,mx,my,ex,ey,2,p[1])
          line(c,sx,sy-1,mx,my-1,1,p[k?3:4])
          line(c,mx,my-1,ex,ey-1,1,p[k?3:4])
          flare(c,ex,ey,k?3:5,p[4])
        }
        oval(c,tip-3,high,5+round(t*.7),radius,p[3],2)
        flare(c,palm,knuckle,open?6:4,p[5])
      }else if(m.rank<5&&m.id!==f.def.command){
        if(m.rank>=3){
          const low=m.high<64,kick=m.id.endsWith('k')
          this.cel([8,9,2,11,9,10,6,7][f.id],t/2,58,low?-22:m.launch?-104:-77,kick||m.launch?91:73,low?45:m.launch?125:68,.89)
        }
      }else{
        const low=m.high<64,h=low?-24:-76
        const w=m.rank===3?111:137
        const row=[8,9,2,11,9,10,6,7][f.id]
        this.cel(row,t/3,56,h,w,low?51:117)
        if(f.id===7)bolt(c,-28,-24,86,h,t,p,4)
        if(f.id===1)for(let i=0;i<4;i++)shard(c,-47+i*22,0,7,15+((i+t)%5)*5,-11,p)
        if(f.id===5)for(let i=0;i<3;i++)paper(c,55+18*i,h+35*sin(t*.25+i*2),12,t+i)
        if(f.id===2)this.crest(2,t/3,77,h,91)
        if(f.id===0)this.cel(4,t/2,37,h,89,57)
      }
      c.restore()
    }
  })
})(globalThis.Riot)
