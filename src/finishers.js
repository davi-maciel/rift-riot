// The back plane for solo hypers. Every distance below is in combat
// pixels. Never sample wall time, including on the Neon Ward replay.
'use strict'
;((R)=>{
  const {Paint,clamp,hash}=R
  const {palettes,dot,line,oval,flare,bolt,shard,paper,swipe,glints}=R.pixel
  const {sin,cos,abs,round,floor,max,min,PI}=Math,turn=2*PI
  const sat=v=>clamp(v,0,1),wrap=(n,d)=>((n%d)+d)%d
  const ink='#160f36',white='#fffce7'
  // Paint just part of a cel for telescoping machinery and the opening
  // petals. Source and destination rectangles share a single pixel grid.
  function stamp(p,id,x,y,w,h=w,dir=1,k=1,top=0,bottom=128){
    const c=p.c
    w=round(w);h=round(h)
    if(w<1||h<1||!p.img.hypers||k<=0)return
    const y0=round(h*(top/128-.5)),y1=round(h*(bottom/128-.5))
    c.save();c.translate(round(x),round(y));c.scale(dir,1)
    c.globalAlpha*=sat(k);c.imageSmoothingEnabled=false
    c.drawImage(p.img.hypers,(id%4)*128,(id>>2)*128+top,128,bottom-top,-round(w/2),y0,w,y1-y0)
    c.restore()
  }
  // Broken rings on the floor, with foreshortening toward the horizon.
  function seal(c,x,y,r,t,p){
    oval(c,x,y,r,r*.14,p[1],2)
    oval(c,x,y,r-4,r*.14-1,p[4],1)
    for(let i=0;i<8;i++){
      const a=t*.057+i*PI/4
      line(c,x+(r-10)*cos(a),y+(r-10)*.14*sin(a),x+(r+3)*cos(a),y+(r+3)*.14*sin(a),2,p[3])
    }
  }
  function spray(c,x,y,t,p,speed,gravity,span,n=19){
    for(let i=0;i<n;i++){
      const age=wrap(t+hash(i+64)*span,span),vx=(hash(i+18)-.5)*speed*1.5,vy=-(.3+hash(i+15))*speed
      const v=age*(vy+gravity*age),dx=x+vx*age
      if(v>0)continue
      line(c,dx,y+v,dx-vx*.8,y+v-(vy+gravity*age*2)*.8,1+(i%3),p[2+i%4])
    }
  }
  function weather(c,t,x,p,snow,n){
    for(let i=0;i<n;i++){
      const q=wrap(t*(snow?3:6)+hash(i+31)*507,507)
      const xx=x+hash(i+18)*920-460+(snow?-q*.35+17*sin(.06*q+i):q*.14)
      const yy=snow?q-500:-q
      if(i%6===0)flare(c,xx,yy,2+i%4,p[4])
      else line(c,xx,yy,xx+(snow?2:-1),yy+(snow?-3:8),i%2+1,p[2+i%4])
    }
  }
  function rays(c,x,y,t,p,n){
    for(let i=0;i<n;i++){
      const a=turn*i/n+t*.009,l=50+wrap(t*9+i*55,200)
      const dx=cos(a),dy=sin(a)
      line(c,x+l*dx,y+l*dy,x+(l+50)*dx,y+(l+50)*dy,i%3===0?3:1,p[1+i%4])
    }
  }
  function titan(c,x,y,r,t,p){
    for(let i=0;i<17;i++){
      const a=(i+t*.034)*turn/17,d=r+i%2*8
      line(c,x+(r-9)*cos(a),y+(r-9)*sin(a),x+(d+8)*cos(a),y+(d+8)*sin(a),17,p[1])
      line(c,x+r*cos(a),y+r*sin(a),x+(d+8)*cos(a),y+(d+8)*sin(a),3,p[3])
    }
    for(let i=0;i<4;i++)oval(c,x,y,r-i*5,r-i*5,p[[0,2,3,1][i]],i===1?6:2)
  }
  function concert(paint,x,y,w,t,p,dir){
    const c=paint.c
    stamp(paint,6,x,y,w,w*1.16,dir)
    for(let j=0;j<2;j++){
      const r=w*.144+3*sin(t*.68+j)
      oval(c,x,y+w*(j?.223:-.254),r,r,p[j+3],2)
      oval(c,x,y+w*(j?.223:-.254),r*.32,r*.32,p[4],1)
      flare(c,x+r*.5,y+w*(j?.223:-.254)-r*.9,3+sin(t*.68+j)*3,p[5])
    }
  }
  function arcs(c,x,y,r,t,p,n){
    for(let i=0;i<n;i++){
      const a=i*turn/n+floor(t/3)*.34,l=r*(.8+.34*hash(i+floor(t/4)))
      bolt(c,x,y,x+l*cos(a),y+l*sin(a),t+17*i,p,i%3?3:5)
    }
  }
  // A pleat in Akari's paper serpent. The broad facet flips into shadow
  // as its neighbour tips toward the light. Draw columns on the pixel grid.
  function fold(c,x,y,r,tilt,dir,base,lift){
    const d=round(r),gold='#ffd15e'
    c.save();c.translate(round(x),round(y));c.scale(dir,1)
    for(let i=0;i<d;i++){
      const u=i/d,h=sin(PI*u)
      const ridge=round(d*(u-.45)*tilt*.63)
      const x0=i-d,k=sat((base+x0)/42),v=lift*(1-k)
      const top=round(v+k*(ridge-(d-i)*(.72+.25*tilt)))
      const hem=round(v+k*(ridge+(d-i)*(.66-.31*tilt)))
      const mid=round(v+k*(ridge+(1-u)*tilt*d*.31))
      dot(c,x0,top-1,1,hem-top+3,'#690e36')
      dot(c,x0,top,1,mid-top+1,tilt<-.13?'#ffd08a':u<.3?'#ffeec6':'#fff5e2')
      dot(c,x0,mid,1,hem-mid+1,tilt>.4?'#ff7040':u<.36?'#94143b':'#db2045')
      if(h>.04){
        dot(c,x0,mid,1,2,gold)
        dot(c,x0,hem-1,1,2,'#ff9438')
        dot(c,x0,top,1,1,white)
      }
    }
    c.restore()
  }
  Paint.prototype.hyperArt=function(f,g){
    const a=f.action
    if(!a?.m.cost||a.group||a.t<=0||g.cinema)return
    const m=a.m,t=a.t-m.start
    if(t>=m.active+9)return
    const c=this.c,p=palettes[f.id],dir=f.dir,start=sat(a.t/m.start)
    const n=max(0,t),rise=sat((t+4)/9),age=round(a.slam??a.t)
    const x=round(f.x),y=-round(f.y),X=round(a.target??x),cx=round(g.camera?.x??x)
    const bow=sat((m.active+9-t)/9),fine=!this.lowFX
    const body=(id,X,Y,W,H=W,D=1,k=1)=>stamp(this,id,X,Y,W,H,D,k)
    c.save()
    c.globalAlpha*=min(1,start*1.45)*bow
    switch(m.type){
      case 'beam':{
        const ox=x-64*dir,oy=y-84
        const d=70+89*start+6*sin(age*.5)
        if(fine)rays(c,ox,oy,age,p,24)
        for(let i=0;i<4;i++)oval(c,ox,oy,d-i*7,d-i*7,p[1+i],3)
        for(let i=0;i<9;i++){
          const b=i*turn/9+age*.06
          this.cel(4,age/2+i,ox+d*cos(b),oy+d*sin(b),94,76,.88,dir)
        }
        this.crest(0,age/3,x+dir*(95+rise*74),y-118,332*start,252*start,dir,.87)
        weather(c,age,cx,p,false,fine?58:16)
        break
      }
      case 'blitz':{
        weather(c,age,cx,p,true,fine?90:14)
        for(let i=-5;i<=5;i++){
          const u=sat((age-abs(i)*2)/9)
          if(u<=0)continue
          const dx=x+(i*81-83)*dir,h=(100+hash(i+15)*171)*u
          this.crest(1,n>m.active-7?3:min(2,floor(u*3)),dx,2-h*.5,137,h,dir,.57)
          if(i%2===0)glints(c,age,dx,-h*.63,75,p,5)
        }
        break
      }
      case 'flurry':{
        titan(c,x-86*dir,y-115,118,age,p)
        for(let i=-1;i<=1;i++){
          const d=34+floor(25*sin(n*PI/4+i*1.75))
          this.crest(2,n/2+i,x+dir*(d-65),y-132+i*65,260+d,159,dir,.9)
        }
        if(fine)spray(c,x,y-22,age,p,10,.35,35,43)
        break
      }
      case 'spin':{
        const beat=sin(n*PI/4)
        for(const s of [-1,1])concert(this,x+s*(187-beat*6),y-119,182+7*beat,n,p,s)
        this.crest(3,age/3,x,y-99,400+20*beat,352,dir,.87)
        if(fine)rays(c,x,y-73,n,p,20)
        break
      }
      case 'pounce':{
        const l=x-dir*113
        oval(c,l,-171,98,98,'#8ebdffd2');oval(c,l,-171,96,96,p[4])
        for(let i=0;i<6;i++)oval(c,l+58*cos(i*2.4),-171+65*sin(i*2.4),19-i,13-i,'#b5e8ff')
        this.crest(4,n/3,l,y-85,330,286,dir,.88)
        if(fine)weather(c,age,cx,p,true,39)
        break
      }
      case 'flock':{
        for(let j=0;j<3;j++){
          const k=wrap(n*7+j*187,555),dx=X+(k-296)*dir
          this.crest(5,n/4+j,dx,-165-j*38+58*cos(k*.012+j),154+j*29,133+j*31,dir,.88)
        }
        if(fine)for(let i=0;i<42;i++){
          const u=wrap(i*79+age*8,880)
          paper(c,cx+(u-440)*dir,-16-hash(i)*258+sin(u*.021+i)*50,5+i%8,age*.3+i,dir)
        }
        break
      }
      case 'vortex':{
        const r=159*start+7*sin(n*.41)
        oval(c,X,-155,r,r,'#12071be6')
        oval(c,X,-155,r+4,r+4,p[3],3)
        this.crest(6,age/2,X,-155,2.5*r,2.5*r,dir,.92)
        if(fine)for(let i=0;i<51;i++){
          const d=390-wrap(i*37+n*6,355),a=i*2.45+1.2-1.75*d/400
          line(c,X+d*cos(a),-155+.58*d*sin(a),X+(d-6)*cos(a+.04),-155+.58*(d-6)*sin(a+.04),1+i%4,p[i%5])
        }
        break
      }
      case 'thunder':{
        for(let i=-2;i<=2;i++){
          const dx=X+i*164-i*16*start,h=-258-abs(i)*12+7*sin(age*.17+i)
          this.crest(7,age/3+i,dx,h,242,220,i<0?-1:1)
          if(fine&&i&&wrap(n+i*2,9)<4)bolt(c,dx,h+51,X,h+142,n+i*11,p,4)
        }
        break
      }
      // Kairo. Targeting changes between impacts, never while a meteor
      // crosses the last few pixels above the opponent.
      case 'meteor':{
        const r=t>43?115:72
        seal(c,X,-3,r,age,p)
        if(fine)for(let j=0;j<11;j++){
          const d=wrap(age+j*11,39)/39,off=(1-d)*118
          const bx=cx+hash(j+115)*865-428-dir*off,by=-407+400*d
          const w=21+hash(j+343)*35
          line(c,bx,by,bx-dir*w*.64,by-w*1.6,1,p[1])
          body(0,bx,by,w,w,dir,.63*(1-d*d))
        }
        // Index each fall by its own hit. During hit stop the hot core
        // stays just above the head and the tail still spans the sky.
        for(let j=m.hits-1;j>=0;j--){
          const dt=t-j*m.interval
          if(dt< -13||dt>7)continue
          const last=j===m.hits-1,s=j%2?-dir:dir
          const u=sat(1+dt/13),tail=sat(dt/7)
          const dx=X-s*(1-u)*(188+j*12),dy=-415+u*u*302+tail*tail*95
          const w=(115+87*u)*(last?1.47:1)*(1-.81*tail*tail)
          if(fine&&dt<3)for(let i=-3;i<=3;i++){
            const xx=dx+i*w*.18,dist=91+hash(29+i+j)*134
            line(c,xx-s*dist*.8,dy-dist,xx,dy-23,2+abs(i%2),p[2+abs(i%3)])
          }
          body(0,dx-s*w*.167,dy-w*.146,w,w,s,1-tail*tail)
          if(dt<0)continue
          if(fine)for(const side of [-1,1]){
            const xx=X+side*r*(.2+tail*.74)
            this.cel(4,age/2,xx,-43,153+43*tail,124-44*tail,.86-tail*.61,side)
          }
          if(tail<.74)oval(c,X,-35-r*tail*.75,23+r*.88*tail,13+r*.64*tail,p[3],5)
        }
        if(t>=0){
          this.cel(4,n/2,X,-35,2.15*r,123,.86,dir)
          spray(c,X,0,n,p,16,.75,14,fine?34:10)
        }
        break
      }
      case 'caldera':{
        const h=(249+12*sin(n*.45))*start
        body(1,x,-h*.49,h*1.28,h)
        if(fine){
          spray(c,x,-h*.74,age,p,14,.53,27,47)
          for(let i=0;i<19;i++){
            const q=wrap(n+hash(i+622)*44,44)/44
            const dx=x+(hash(i+273)-.5)*805*q,dy=-h*(.64*(1-q)+.72*sin(PI*q))
            const w=10+22*hash(i+214)
            const s=dx>x?1:-1
            line(c,dx-14*s,dy+11*cos(q*PI),dx,dy,3,p[2])
            oval(c,dx,dy,w*.36,w*.27,p[1]);oval(c,dx-s*2,dy+2,w*.26,w*.2,p[0])
            flare(c,dx+3,dy-w*.19,w*.25,p[4])
          }
        }
        // The fissure opens all the way across the ground. Above it is
        // the safe lane, even where the volcano rises in the distance.
        dot(c,cx-488,-3,976,4,p[4])
        for(let i=-9;i<=9;i++){
          const d=wrap(n-abs(i)*2,16)/16,xx=cx+i*53
          if(t>=0){
            const h=31+36*sin(d*PI)
            this.cel(4,n/2+i,xx,-h*.38,118,h*1.6,1,i%2?1:-1)
            line(c,xx,-h*.83,xx+50,-12,2,p[3])
          }else line(c,xx,-2,xx+38,-3-hash(i+9)*8,1,p[3])
        }
        break
      }
      // Nyx. The six refractions alternate between low and high lanes.
      case 'prism':{
        const phase=wrap(n,20),lo=phase<10?0:52,hi=lo?321:173
        for(let j=0;j<3;j++){
          const yy=-hi+32+j*(hi-lo-58)/2
          const h=(2+9*abs(sin(age*.29+j)))*rise
          if(h>0){
            dot(c,cx-493,yy-h,986,h*2,p[1])
            dot(c,cx-493,yy-h*.67,986,h*1.37,p[3])
            dot(c,cx-493,yy-1,986,3,p[5])
            if(fine)for(let k=0;k<13;k++){
              const dx=cx-503+wrap(k*83+age*(j===1?-17:23),1006)
              const flip=k%2?-1:1
              dot(c,dx,yy+flip*(h+3),33+k*2,1,p[3])
              if(k%4===1)flare(c,dx,yy,h+4,p[5])
            }
          }
        }
        for(let i=-2;i<=2;i++){
          const dx=cx+163*i,h=-lo-(hi-lo)*(.46+.24*sin(age*.22+i*3))
          const w=80+56*abs(cos(age*.13+i))
          if(fine&&i<2&&t>=0){
            const yy=-lo-(hi-lo)*(.46+.24*sin(age*.22+(i+1)*3))
            line(c,dx,h,dx+163,yy,6,p[1])
            line(c,dx,h,dx+163,yy,3,p[3])
            line(c,dx,h,dx+163,yy,1,white)
          }
          body(2,dx,h,w*start,164*start,i%2?-1:1,.95)
          if(fine){
            glints(c,age+i,dx,h,71,p)
            flare(c,dx-16,h-8+sin(age*.21)*37,10,p[5])
          }
        }
        if(fine)weather(c,age,cx,p,true,54)
        break
      }
      case 'mirror':{
        const w=229*start,dx=x+dir*69
        if(a.reversal){
          for(let i=0;i<7;i++){
            const off=(i-3)*125,k=1-abs(i-3)*.14
            body(3,cx+off,-136-86*sin(n*.094+abs(i-3)),172*k,226*k,i%2?-1:1,.71)
          }
          if(fine)rays(c,dx,y-137,age,p,39)
        }
        if(t<6)body(3,dx,y-121,w*(1-sat(t/7)),w,dir)
        if(t>=0)for(let i=0;i<(fine?42:18);i++){
          const angle=i*2.4,l=wrap(n*9*(.7+hash(i)),226)
          const s=l*(a.reversal?2.1:.59),v=13+hash(i+3)*28
          body(2,dx+cos(angle)*s,y-94+sin(angle)*l*.62,v*abs(sin(i+n*.23)),v*1.5,1,1-l/283)
        }
        break
      }
      // Brass. The headlamp, wheel gear, steam and press cylinders each
      // run on a different part of the animation.
      case 'rail':{
        const dx=x-dir*(102+(1-start)*190),oy=y-138+2*sin(age*1.57)
        for(let j=0;j<7;j++){
          const d=wrap(age*5+j*26,195),xx=dx-dir*(29+d)
          oval(c,xx,oy-83-d*.34,12+d*.23,8+d*.2,'#ceceeb80')
          oval(c,xx+8,oy-89-d*.34,7+d*.14,4+d*.12,'#ffefcfac')
        }
        for(let i=-8;i<8;i++)dot(c,cx-460+wrap(i*63-age*15*dir,948),y-2,37,6,p[1])
        dot(c,cx-498,y-5,996,3,p[4])
        body(4,dx,oy,380,321,dir)
        const lx=dx+dir*123,ly=oy-48
        if(fine)for(let i=-3;i<=3;i++)line(c,lx,ly,lx+dir*(163-12*abs(i)),ly+11*i,2,'#9fffff8a')
        flare(c,lx,ly,23+8*sin(n*.4),white)
        for(let i=0;i<4;i++){
          const u=age*.9,xx=dx+dir*(33-i*41),yy=oy+75-i*5
          oval(c,xx,yy,18-i*2,21-i*2,ink,3)
          line(c,xx,yy,xx+13*cos(u),yy+12*sin(u),3,p[3])
          if(i)line(c,xx+10*cos(u),yy+8*sin(u),xx+41*dir+10*cos(u),yy+5+8*sin(u),3,p[4])
        }
        spray(c,x,0,age,p,8,.51,18,fine?27:9)
        break
      }
      case 'anvil':{
        const w=n>21?266:203,v=wrap(t,13)
        const bottom=t<0?-279*(1-start**4):v<3?0:-145*sin(PI*(v-3)/10)
        const base=bottom-w*.48
        seal(c,X,-2,w*.44,age,p)
        for(const s of [-1,1]){
          const xx=X+s*w*.21
          for(const [r,col] of [[25,ink],[21,'#714474'],[16,'#c0b1be'],[9,'#fff0d4'],[5,'#fffbea']])
            dot(c,xx-r,-520,r*2,501+base,col)
          for(let j=0;j<3;j++)dot(c,xx-22,base-102-j*25,44,3,ink)
        }
        body(5,X,base,w,w)
        if(t>=0&&v<7){
          this.cel(2,v/2,X,-17,w*1.4,102)
          spray(c,X,0,v,p,16,1,10,fine?27:9)
        }
        break
      }
      case 'anthem':{
        const front=min(670,117+n*25)
        for(let i=0;i<3;i++)concert(this,x-dir*(65+100*i),y-120-i*36,211-i*24+8*cos(n*.63+i),age+i,p,dir)
        if(t<0)break
        for(let i=0;i<4;i++){
          const d=front-197*i+wrap(n*13,198)-197
          if(d<26||d>front)continue
          this.crest(3,n/3+i,x+dir*d,y-91,94+64*d/670,235,dir)
        }
        const [sx,sy]=R.signatureMark?.(f)||[0,-96]
        for(let i=round(sx/9)*9;i<=front;i+=9){
          const k=sat((i-sx)/85),u=i/front
          const h=(.1+.9*k)*(14+68*abs(cos(age*.47-i*.074)*sin(i*.03+.7)))
          const xx=x+dir*i,yy=y+sy+k*(-96+22*sin(age*.29-i*.08)-sy)
          dot(c,xx-3,yy-h,6,2*h,p[1])
          dot(c,xx-2,yy-h*.68,4,1.36*h,p[2])
          dot(c,xx-2,yy-h-3,4,2,p[4])
          dot(c,xx-4,yy-2,9,4,p[3+round(u)])
        }
        oval(c,x+dir*front,y-95,21,94,p[4],4)
        break
      }
      case 'encore':{
        const r=113+9*cos(n*.897)
        for(const side of [-1,1]){
          const dx=X+side*(r+6*cos(age*.13)),yy=-111-23*cos(n*.17+side)
          body(7,dx,yy,158*start,177*start,side)
          for(let i=0;i<5;i++){
            const ang=turn/5*i+n*.069,x1=dx+cos(ang)*92
            flare(c,x1,yy+sin(ang)*83,4,p[i+1])
          }
        }
        this.crest(3,age/3,X,-15,r*2.65,108)
        for(let i=0;i<7;i++){
          const q=wrap(age*4+i*29,202)
          const d=sin(q*.04+i*3)*112
          oval(c,X+d,-q,9,5,p[2]);oval(c,X+d+2,-q-1,7,3,p[4])
          line(c,X+d+7,-q,X+d+7,-q-27,3,p[3])
          line(c,X+d+7,-q-27,X+d+17,-q-22,4,p[4])
        }
        break
      }
      case 'pack':{
        const front=min(675,118+n*21)
        if(fine)weather(c,age,cx,p,true,62)
        for(let i=0;i<4;i++){
          const d=wrap(n*21+92-i*215,860)-82
          if(d>front+2||n*21+92<i*215)continue
          const q=wrap(d+82,321)/321,xx=x+dir*d
          const dy=-46-59*sin(PI*q)-i%2*11
          this.cel(9,age/3+i,xx-72*dir,dy,155,90,.85,dir)
          if(fine){
            for(let k=0;k<3;k++){
              const h=dy+k*11-13
              line(c,xx-dir*163,h+6,xx-dir*41,h,3-k,p[k+1])
              flare(c,xx-dir*(67+wrap(21*age+k*31,114)),h,3,p[4])
            }
            if(i%2&&q<.62)shard(c,xx-dir*77,0,10,(1-q/.62)*98,51*dir,p)
          }
          // Flatten at take-off, open the ribcage at the apex, snap the
          // leading paw down as the spirit crosses the last third.
          body(8,xx,dy,161+43*sin(q*PI),134+12*cos(q*turn),dir)
          for(let j=0;j<3;j++)swipe(c,xx+dir*36,dy+20+j*6,61,41,dir>0?-1.3:4.44,1.93*dir,4,p)
          if(q>.78||q<.2)spray(c,xx,-4,age+i,p,7,.48,13,9)
        }
        break
      }
      case 'summit':{
        const u=sat(age/19),h=233+175*u
        if(a.slam==null){
          swipe(c,x,y-82,81,87,age*.36,3.74,9,p)
          break
        }
        for(const s of [-1,1])body(9,cx+s*235,12-h*.31,h*.96,h*.67,s,.68)
        body(9,cx,-h*.5+32,h*1.35,h)
        if(fine)weather(c,age,cx,p,true,83)
        if(age>30)for(let i=-4;i<=4;i++){
          const dx=x+i*36
          line(c,dx,-488,dx,y-38,1+i%2+1,p[2+abs(i%4)])
        }
        if(age>=39){
          this.cel(2,age/2,x,-34,405,170)
          spray(c,x,1,age,p,22,.97,23,45)
        }
        break
      }
      case 'dragon':{
        const span=(cx-x)*dir+320/(g.camera?.zoom||1)
        const front=min(683,139+n*27,span-48)
        // Coil inside the visible end of the attack. The neck continues
        // feeding through the wave once it has reached the far wall.
        const [sx,sy]=R.signatureMark?.(f)||[0,-107]
        const point=d=>{
          const u=front-d-34,k=sat((u-sx-16)/137)
          return [x+u*dir,y+sy+k*(-107-sin((front-d)*.017-age*.21)*61-sy)]
        }
        for(let i=(fine?30:16);i>=1;i--){
          const d=i*(fine?24:44)
          if(d>=front-34-sx)continue
          const [dx,dy]=point(d)
          const w=min(58-i*.67,front-d-34-sx+6)
          fold(c,dx,dy,w,sin(n*.21+i*.61),dir,front-d-34-sx,y+sy-dy)
          if(i%2===1)flare(c,dx,dy-28,4,p[4])
        }
        const [dx,dy]=point(0)
        body(10,dx,dy,215*start,191*start,dir)
        this.cel(10,n/2,dx+dir*83,dy+22,125,77,.96,dir)
        if(fine)for(let i=0;i<18;i++){
          const [xx,yy]=point(wrap(n*7+43*i,front+59))
          paper(c,xx,yy-92+hash(i)*190,6+i%7,i+n,dir)
        }
        break
      }
      case 'lotus':{
        const r=76+n*2,h=min(292,60+n*6),k=sat(.25+t/14)
        seal(c,X,-4,r,n,p)
        // Petals fan out around a vertical column of folded cranes.
        for(let j=0;j<2;j++){
          const u=wrap(n*7+j*144,290)/290
          this.crest(5,age/4+j,X+sin(u*turn)*45,-h*u,114,112,j?1:-1,1-u*.4)
        }
        body(11,X,-h*.4,r*(1.6+.9*k),h*(1.4-.41*k)+48,1,.94)
        if(fine)for(let i=0;i<26;i++){
          const u=wrap(age*4+hash(i+76)*287,287)/287
          paper(c,X+r*sin(i*3.2+u*4.4),-h*u,8+i%10,age*.41+i,i%2?1:-1)
        }
        glints(c,age,X,-h*.5,r,p,13)
        break
      }
      case 'reaper':{
        const front=min(633,254+n*34),u=wrap(t,12)/12
        const forward=wrap(t,24)<12?1:-1,q=forward>0?u:1-u
        const span=(cx-x)*dir+320/(g.camera?.zoom||1)
        const radius=min(front,max(140,span-87)),pivot=x+dir*radius*.47
        const xx=pivot-dir*radius*.34*cos(q*PI),yy=-113-93*sin(q*PI)
        const [left,top,end]=R.scytheGrip?.(f,xx,yy)||[x-dir*14,-49,yy]
        line(c,left,top,xx,end,14,ink)
        line(c,left,top,xx,end,8,p[1]);line(c,left,top-2,xx,end-2,2,p[4])
        if(t>=0){
          for(let j=0;j<3;j++)swipe(c,pivot,-46,radius*.54,239-j*18,PI*(dir>0?1+q:2-q),-forward*dir*(2.53-j*.44),j?6:19,p)
        }
        body(12,xx+68*forward*dir,yy+26,217,211,forward*dir)
        glints(c,age,xx,yy,65,p,8)
        if(fine)spray(c,xx,yy,age,p,8,.44,27)
        break
      }
      case 'gate':{
        const r=max(88,227-n*3),d=179+9*sin(n*.23)
        for(const s of [-1,1]){
          const xx=X+r*s
          if(fine&&t>=0){
            for(let i=0;i<3;i++){
              const u=wrap(n+i*6+(s>0?3:0),18)
              const yy=-52-95*i+sin(n*.24+i)*24
              const length=(r+4)*(1-.79*abs(1-u/9))
              const tip=xx-s*length
              line(c,xx,yy,tip,yy+18*s,11,p[0])
              line(c,xx,yy,tip,yy+18*s,6,p[2])
              line(c,xx,yy,tip,yy+18*s,2,p[4])
              flare(c,tip,yy+18*s,8,p[5])
            }
          }
          body(13,xx,-142,162*start,d*2,s)
          if(fine)glints(c,age,xx,-139,87,p,10)
          for(let i=0;i<4;i++){
            const u=wrap(age*13+67*i,2*r)
            const dx=xx-s*u,dy=-225+i*55+s*31*sin(u*.017)
            line(c,dx,dy,dx+31*s,dy+sin(u*.067)*8,4,p[1])
            line(c,dx,dy,dx+24*s,dy+sin(u*.067)*8,2,p[4])
            this.cel(6,age/2+i,dx,dy,48,49,1,-s)
          }
        }
        seal(c,X,-6,r,n,p)
        break
      }
      case 'pinball':{
        const k=wrap(n-(a.first||0),9),r=83+(1-k/9)**4*46
        // Keep the table in arena space as Volt ricochets and turns.
        const table=g.foe(f),dx=table.x
        for(let j=0;j<5;j++){
          const b=PI*(1+j/4),xx=dx+232*cos(b),yy=-51+182*sin(b)
          const u=wrap((a.first||0)+j*9-n,45)
          if(u<13&&fine)oval(c,xx,yy,82-u*2,75-u,p[4],2)
          body(14,xx,yy,(u>15?82:r)*start,(u>15?82:r)*start,1,.87)
          if(u<9)bolt(c,x,y-51,xx,yy,n+j,p,5)
        }
        if(fine)arcs(c,x,y-57,73,n,p,6)
        this.cel(7,n/2,x,y-56,156)
        break
      }
      case 'bubble':{
        const {center,radius}=R.bubble(f,a),r=radius*start
        const oy=-86
        body(15,center,oy,r*2.29,r*2.29,1,.83)
        if(fine)arcs(c,center,oy,r,age,p,9)
        for(let i=0;i<3;i++){
          const a=age*.126+i*turn/3
          swipe(c,center,oy,r,r,a,1.72,6,p)
          flare(c,center+r*cos(a),oy+r*sin(a),11,white)
        }
        break
      }
    }
    c.restore()
  }
  // Projectiles use their own already translated, forward-facing origin.
  // A trap that hasn't armed yet has a complete, visibly empty center.
  Paint.prototype.extendedShot=function(s,p){
    const c=this.c,{age:t,m}=s
    switch(m.id){
      case 'cinder':
        this.cel(4,t/2,-11,0,56,43)
        stamp(this,0,0,-1,34,32)
        flare(c,4,0,5,p[4])
        break
      case 'sleet':
        for(let i=0;i<4;i++){
          const k=wrap(t*2+i*8,23)
          shard(c,-k-2,13,6,20+k*.66,16,p)
        }
        dot(c,-38,12,60,2,p[5])
        glints(c,t,-13,-3,19,p,5)
        break
      case 'cymbal':{
        const r=6+5*sin(t*.46)
        oval(c,-5,0,27,14,p[2],1)
        oval(c,0,0,21,r+3,ink)
        oval(c,0,-3,20,r+1,p[3]);oval(c,0,-3,15,r*.7,p[1],1)
        oval(c,0,-3,6,3,p[4]);flare(c,18*sin(t*.3),-4,5,p[5])
        break
      }
      case 'needles':
        for(let j=0;j<3;j++)line(c,-28-j*5,j*5,15,-2,3,p[1+j])
        paper(c,2,2,17,t,1)
        flare(c,16,-2,5,p[5])
        break
      case 'snare':{
        const ready=t>=m.arm
        seal(c,0,18,37,t,p)
        stamp(this,13,0,4,78,ready?54:25,1,ready?1:.6)
        if(ready){
          for(let i=-1;i<=1;i++)shard(c,i*24,19,7,25+13*cos(t*.35+i),-i*5,p)
          glints(c,t,0,4,27,p)
        }
        break
      }
      case 'pond':
        if(s.burst){
          seal(c,0,16,96,t,p)
          for(let i=-2;i<=2;i++)bolt(c,0,18,i*41,-16-17*cos(t*.47+i),t+i,p,4)
          spray(c,0,22,t,p,8,.41,18,23)
        }else{
          stamp(this,15,0,0,47,47)
          for(let i=0;i<3;i++)oval(c,-18-i*6,i*(s.vy||0),6-i,5-i,p[3],1)
        }
        break
      default:return false
    }
    return true
  }
  Paint.prototype.extendedSkill=function(f,t,p,x,g){
    const c=this.c,m=f.action.m,u=sat((t+1)/m.active),w=m.reach
    switch(m.id){
      case 'tail':
        for(let i=-2;i<=2;i++)this.cel(4,t/2+i,i*48,-22+sin(PI*u+i*2)*12,108,64,.91,i>=0?1:-1)
        swipe(c,0,-15,w,31,PI*(u*2-1),4.7,9,p)
        break
      case 'comet':
        for(let i=0;i<3;i++)this.cel(4,t/3+i,-15-i*21,-72-i*31,93,94-i*9,.86)
        stamp(this,0,14,-48,115,125)
        break
      case 'lance':
        for(let i=0;i<3;i++)swipe(c,9,-72,92-i*11,112,2.4-u*3.9,-2.71,10-i,p)
        stamp(this,2,28,-135,36,81)
        break
      case 'flutter':
        stamp(this,3,-34,-87,133+48*sin(t*.53),177,1,.89)
        for(let i=-1;i<=1;i++)swipe(c,24,-92+i*34,100,40,3+sin(t*.54+i),3.78,6,p)
        break
      case 'exhaust':
        for(let i=-1;i<=1;i++){
          const h=194+32*sin(t*.7+i),xx=i*61
          this.cel(2,t/2+i,xx,-h*.52,101,h)
          for(let j=0;j<4;j++){
            const q=wrap(t*9+j*19,88)
            oval(c,xx-14*sin(q),-h*.72-q,8+q*.19,8+q*.15,'#f4fbe780')
          }
        }
        break
      case 'hook':{
        const d=w-48*u
        for(let i=36;i<d;i+=11){
          oval(c,i,-83+9*sin(i*PI/d),8,i%2?6:3,p[0],3)
          oval(c,i,-84+9*sin(i*PI/d),7,i%2?5:2,p[i%2+3],1)
        }
        swipe(c,d-3,-81,21,21,-2.6,5.4,10,p)
        this.cel(2,t/2,d,-81,42)
        break
      }
      case 'booster':
        this.crest(2,t/2,73,-126,139,137)
        for(let i=-1;i<=1;i++)this.cel(4,t/2+i,i*44,15,79,130)
        spray(c,0,4,t,p,11,.45,18)
        break
      case 'sub':
        concert(this,x,-19,99+12*sin(t*.49),t,p,1)
        for(let i=0;i<3;i++)oval(c,x,-10-i*23,m.zone*(1-.19*i),18+i*6,p[4-i],3)
        break
      case 'solo':
        this.crest(3,t/2,0,-28,2.4*w,119)
        for(let i=0;i<3;i++)swipe(c,0,-23,w,21+i*4,u*turn+i*2.09,1.73,6,p)
        break
      case 'tusk':
        for(const s of [-1,1]){
          const dx=49+s*42
          shard(c,dx,-31,13,124,27,p)
          swipe(c,dx,-65,48,86,1.6-u,-2.9,7,p)
        }
        break
      case 'stalk':
        stamp(this,8,-11,-91,189,127)
        for(let i=0;i<4;i++)line(c,-129,-76-i*13,93,-82-i*9,i%3+1,p[i+2])
        glints(c,t,61,-65,47,p,7)
        break
      case 'tremor':
        for(let i=-9;i<=9;i++){
          const h=22+14*sin(t*.65-i)
          shard(c,i*w/9,-2,17,h,i*2,p)
          flare(c,i*w/9,-h,5,p[4])
        }
        break
      case 'shoji':{
        const k=w-23,yy=-181
        for(let i=0;i<3;i++){
          const d=13+4*sin(t*.21+i)
          dot(c,k-d,i*59+yy,d*2,58,'#ffefbdc6')
          for(let j=-1;j<=1;j++)dot(c,k+j*d-1,i*59+yy,2,58,p[j+1])
          for(let j=0;j<5;j++)dot(c,k-d+1,i*59+yy+12*j,2*d,2,p[1])
        }
        this.crest(5,t/3,k,-98,66,79)
        break
      }
      case 'feather':
        for(let i=0;i<6;i++)paper(c,92-i*28,-15-i*17+sin(i+t*.3)*14,25,t*.6+i)
        swipe(c,-12,-93,131,98,-1.1+u,2.2,9,p)
        break
      case 'snag':
        for(let i=0;i<3;i++){
          const yy=-199+65*u+i*41
          stamp(this,13,w*.59,yy,138-i*14,57,1,.88)
          line(c,31,-92,w*.65,yy,3,p[2+i])
        }
        break
      case 'omen':
        stamp(this,13,x,-256,150,92)
        for(let i=-1;i<=1;i++)bolt(c,x,-236,x+i*m.zone*.87,-12,t+i,p,6)
        this.cel(6,t/2,x,-46,125)
        break
      case 'tongue':{
        if(f.action.toss&&!f.grip)break
        // During hit stop both bodies turn through the same throw. Attach
        // the tip to the rival and the root to the current jaw drawing.
        const mouth=R.tongueAnchor?.(f,g)||{x:27,y:-108}
        const dx=f.grip?.x??(w-17*u),dy=f.grip?f.grip.y-65:-82+11*cos(t*.72)
        for(const [h,col] of [[12,ink],[9,'#c52366'],[5,'#ff7391'],[2,'#ffdabb']])
          line(c,mouth.x,mouth.y,dx,dy,h,col)
        oval(c,dx,dy,14,10,'#b71b5a');oval(c,dx,dy-2,11,8,'#ff7693')
        flare(c,dx+6,dy-5,5,white)
        break
      }
      case 'spring':
        for(let i=0;i<5;i++)oval(c,-28+i*14,11-i*19,31,14,p[2+i%3],3)
        bolt(c,-64,33,55,-102,t,p,4)
        this.cel(7,t/3,57,-43,89)
        break
    }
  }
})(globalThis.Riot)
