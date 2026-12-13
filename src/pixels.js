// The fighting plane is a 640 x 360 bitmap. A pixel is one texel before
// camera projection. Palette ramps and integer scanlines replace gradients,
// blur, strokes and antialiased paths on energy and contact effects.
'use strict'
;((R)=>{
  const {Paint,hash,clamp,fade,active}=R
  const {sin,cos,round,abs,max,min,floor,ceil,PI,sqrt}=Math,tau=PI*2
  const white='#fffde1',gold='#ffc52b',ink='#21113c'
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
      switch(m.style){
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
      c.save();c.translate(round(x),round(y));c.scale(dir,1)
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
        const h=-72+3*sin(a)
        bolt(c,28*s,h*s,(34+20*k)*s,(h-9*k)*s,frame,p,2)
        shine(34+20*k,h-9*k,5)
      }
      c.restore()
    },
    // Zuri and Akari are humans who project their own guardian. The idle
    // emblem stays small. The guardian mirrors the strike during a cast.
    emblem(id,t,x,y,dir,s){
      if(id!==3&&id!==5)return
      const c=this.c
      c.save();c.translate(round(x),round(y));c.scale(s*dir,s)
      if(id===3){
        const h=-108+round(2*sin(t*.11))
        oval(c,-8,h,43,36,'#712575',3)
        oval(c,-8,h,42,35,gold,2)
        oval(c,-8,h,37,30,'#ffb931',1)
        for(let i=0;i<12;i++){
          const a=i*PI/6+t*.014,u=cos(a),v=sin(a),r=abs(sin(t*.07+i*1.5))*7
          line(c,-8+44*u,h+37*v,-8+(48+r)*u,h+(41+r)*v,2,i%3?gold:white)
        }
      }else{
        for(let i=0;i<3;i++){
          const a=t*.048+i*tau/3
          paper(c,-47+24*cos(a),-119+31*sin(a),i===1?12:8,t*.4+i*3,cos(a)>0?1:-1)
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
        }else if(k>=R.idleFirst)this.emblem(id,t,x,-y,dir,def.scale)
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
      if(a.m.type==='spin'){
        this.crest(3,age/3+2,x,-y-85,197,88,dir,.86)
        this.cel(11,age/2,x,-y-58,224,76)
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
    nova(t,h,team){
      const c=this.c,p=palettes[0],n=team?26:41
      // A narrow core expands into a turbulent flame front. Animate the
      // near and far edges independently, then let the dragon breathe over it.
      const u=fade((t+2)/5)*fade((R.moves.nova.active-t+3)/7)
      const jaw=team?90:105
      for(let i=0;i<24;i++){
        const x=jaw+23+(i*41+t*12)%658,side=i%2?-1:1
        this.cel(4,(t+i)/2,x,h+side*(n-4+sin(i*7+t*.3)*8)*u,125,65*u)
      }
      for(let i=0;i<220;i++){
        const x=jaw+i*3,l=sin(t*.49-i*.26),v=sin(i*.14-t*.74),a=i-floor(t*4)
        const core=round(u*(n*.22+v*3+4*hash(floor(a/6))))
        const dy=round(3*sin(i*.19-t*.62)+3*sin(t*.28-i*.07))
        for(const side of [-1,1]){
          const wave=7*sin(.21*i+side-t*.67)+9*sin(.07*i+.6*side-t*.29)
          const ch=hash(floor(a/(side===1?5:8)))
          const tip=round(u*(n+wave+ch*10)*(.59+.41*fade(i/11)))
          const mantle=round(u*(n*.52+l*4+v*5+ch*14))
          dot(c,x,h,3,side*tip,p[2])
          dot(c,x,h,3,side*mantle,p[3])
          dot(c,x,h+dy,3,side*(core+3+round(ch*5)),p[4])
        }
        dot(c,x,h+dy-core,3,2*core,p[5])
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
      const w=team?94:128
      this.crest(0,t/3,jaw-w*.18,h-w*.11,w,w)
      glints(c,t,jaw-13,h,n*1.52,p,9)
    },
    signature(f,a,t,p){
      const c=this.c,m=a.m,x=round((a.target-f.x)*f.dir),group=!!a.group
      const reach=round(91+sin(t*.5)*18)
      c.save()
      if(m.target)c.translate(0,round(f.y))
      if(group&&m.drive)c.globalAlpha*=.9
      switch(m.type){
        case 'beam':this.nova(t,-79,group);break
        case 'blitz':{
          const l=t%8
          this.cel(9,l/2,58,-71,158,173,1,l<4?1:-1)
          const size=group?81:114
          this.crest(1,(t+5)/3,-43,-size*.41,size,size,-1)
          this.crest(1,t/3,28,-size*.31,size*.67,size*.76)
          for(let i=0;i<6;i++){
            const u=(t*1.2+i*2.7)%15,v=hash(i+35)
            dot(c,18-138*v-u,-u*(10-5*v),2+i%4,5+i%3,p[2+i%4])
          }
          for(let i=0;i<4;i++)line(c,55,-51-24*i,-94-64*hash(i),-26-24*i,2,p[2+i])
          break
        }
        case 'flurry':{
          for(let i=0;i<3;i++){
            const z=(t+i*3)%8,dx=18+round(89*sin(z*PI/8)),h=-42-34*i
            const w=(group?69:83)+z*1.4
            this.crest(2,z*.5,dx-w*.32,h,w,w*.79)
            for(let q=0;q<3;q++)dot(c,dx-102+q*8,h-12+q*11,18+q*7,1,p[3+q])
            if(z>=3&&z<=5)this.cel(0,z-3,dx+14,h,60)
          }
          break
        }
        case 'spin':
          this.crest(3,t/3,0,-42,group?198:257,group?94:125)
          for(let i=0;i<8;i++){
            const a=t*.27+i*PI/4,x=cos(a)*104,y=-56+sin(a)*36
            dot(c,x,y,4,5+19*abs(sin(t*.33+i)),p[i%3+3])
          }
          break
        case 'pounce':{
          const h=-59+f.y*.64
          this.crest(4,t/3,89,h-17,group?131:168)
          this.cel(9,t/2,90,h+20,149,137,1,t%8<4?1:-1)
          for(let i=0;i<3;i++){
            const x=reach-i*23,y=h-75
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
          bolt(c,46,-116-f.y,x,-165,t,p,4)
          break
      }
      c.restore()
    },
    moveFX(f,g){
      const a=f.action
      if(!a||a.t<=0)return
      const c=this.c,{m}=a,t=a.t-m.start,p=palettes[f.id]
      if(t>=m.active)return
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
        flare(c,60,-72,10-t,p[4]);glints(c,t,59,-70,19,p,3)
      }else if(m.throw){
        this.cel(m.id==='maul'?9:0,t,45,-75,81)
      }else if(m.rank<5&&m.id!==f.def.command){
        if(m.rank>=3){
          const low=m.high<64,kick=m.id.endsWith('k')
          this.cel([8,9,2,11,9,10,6,7][f.id],t/2,58,low?-22:m.launch?-104:-77,kick||m.launch?91:73,low?45:m.launch?125:68,.89)
        }
      }else if(m.id==='quake'){
        for(let i=-5;i<=5;i++){
          const u=fade((t+2-abs(i)*1.1)/5)*fade((m.active-t)/6)
          if(!u)continue
          const dx=i*36
          shard(c,dx,0,17,u*(41+hash(i+11)*30),i*3,p)
          dot(c,dx-12,-u*(65+hash(i)*20),7,6,p[3])
        }
        oval(c,0,0,193,8,p[3],2)
      }else if(m.id==='geyser'){
        const u=t<5?t*.4:t<16?2:3
        this.crest(1,u,x,-83,132,202)
        glints(c,t,x,-82,79,p,10)
      }else if(m.id==='rift'||m.id==='abyss'){
        const dx=m.target?x:0
        this.cel(6,t/3,dx,-92,174,219)
        oval(c,dx,-4,59,7,p[3],2)
        for(let i=-1;i<=1;i++)bolt(c,dx+i*35,-12,dx+i*26,-173,t+i,p,4)
      }else if(m.id==='ward'){
        if(a.reversal)this.cel(10,t/3,109,-74,174,158)
        else{
          oval(c,43,-73,16,66,p[3],3)
          for(let i=0;i<5;i++)paper(c,43+20*cos(t*.12+i*1.26),-76+59*sin(t*.12+i*1.26),8,t+i)
        }
      }else if(m.id==='roar'){
        for(let i=0;i<3;i++){
          const d=30+((t+i*6)%16)*6
          oval(c,0,-78,d,d*.75,p[i+2],2)
        }
        this.cel(9,t/3,45,-81,122)
      }else{
        const low=m.high<64,h=low?-24:m.rise?-101:m.id==='flip'?-19:-76
        const w=m.rise?147:m.rank===3?111:137
        const row=[8,9,2,11,9,10,6,7][f.id]
        this.cel(row,t/3,m.id==='spin'?14:56,h,m.id==='spin'?204:w,low?51:m.rise?176:117)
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
