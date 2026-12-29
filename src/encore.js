// Act four. Every set has a second payoff when the first fighter goes down.
// Timers here are local to the reveal so the animation can be replayed in Tour.
'use strict'
;((R)=>{
  const {World,hash,mod,fade,smooth,tau}=R
  const {cos,sin,PI,abs,min,max}=Math
  Object.assign(World.prototype,{
    swing(water){
      const {p,c,t,pan,late}=this
      const start=min(7,late),rest=max(0,late-7)*this.motion
      const k=mod(start+rest,24),x=-173+k*65-pan*.27,y=water+sin(t*2)*1.8
      if(x< -170||x>830)return
      const w=248
      // Reverse the hull below the water and break up the reflection with foam.
      this.tile('showboat',x,y+1,w,0,.27,1,.5,.99,-.26)
      c.save()
      c.translate(x,y);c.rotate(.012*sin(t*2))
      for(let j=0;j<2;j++){
        for(let i=0;i<14;i++){
          const a=mod(hash(i+82*j)+t*.52,1)
          p.circle(17+24*j-a*a*80,-149-a*58,4+a*15,'#e1b3dd26')
        }
      }
      this.tile('showboat',0,0,w,0,1,1,.5,.99)
      // Paddle wheel. Half the spokes are submerged at any one time.
      c.save();c.beginPath();c.rect(-136,-83,110,84);c.clip()
      p.circle(-81,-12,27,'#211139')
      for(let i=0;i<11;i++){
        const a=t*2.3+i*tau/11,x=-81+25*cos(a),y=-12+25*sin(a)
        p.poly([-81,-12,x,y],'#d55035',2.9)
        p.poly([x+3*sin(a),y-3*cos(a),x-3*sin(a),y+3*cos(a)],'#ffdc5e',2.8)
      }
      p.circle(-81,-12,21,'#ffbd49',2)
      p.circle(-81,-12,7,'#f7de7d')
      p.circle(-81,-12,4,'#9e3443')
      c.restore()
      for(let i=0;i<3;i++){
        const a=t*126/60*PI+i
        this.tile(['lucky','mechanic','lucky'][i],19+26*i,-40-4*abs(sin(a)),17,.17*cos(a),1,i===2?-1:1,.5,1)
      }
      for(let i=0;i<19;i++){
        const u=i/18,glow=.56+.42*sin(t*5-i*.78)
        this.glint(4+95*u,-57-12*sin(PI*u)**.4,6,i%2?'#ffd775':'#ff55b0',glow)
      }
      for(let i=0;i<26;i++){
        const a=mod(hash(i)+t*.99,1)
        p.rect(115-273*hash(i+85)-40*a,-6*a*(1-a)*hash(i+6),1+6*a,1,'#bde8ffbd')
      }
      c.restore()
    },
    spirits(){
      const {p,c,late,pan,t,reveal}=this
      const swim=min(8,late)+max(0,late-8)*this.motion
      // Koi emerge in schools from two submerged gates. Each takes its own
      // ballistic arc. The ribbons use the same path delayed along the wake.
      const schools=[[0,1,174],[1.1,1,66],[1.6,1,51],[4.42,-1,151],[5.58,-1,81],[6.15,-1,41]]
      for(const [i,[delay,dir,w]] of schools.entries()){
        if(swim<delay)continue
        const u=mod(swim-delay,14.2)/7.8
        if(u>1.2)continue
        const h=178-16*(i%3)
        const at=a=>[320+dir*(a-.5)*798-pan*.28,270-h*4*a*(1-a)+15*sin(a*9.5+i)]
        const [x,y]=at(u),a=Math.atan2((8*u-4)*h+143*cos(u*9.5+i),798)
        if(x< -w||x>640+w)continue
        c.save();c.globalAlpha=reveal*.91
        for(let j=0;j<3;j++){
          const path=[]
          for(let k=0;k<14;k++){
            const n=k/13,v=u-n*w*.00142
            const [px,py]=at(v)
            path.push(px,py+(j-1)*n*14+sin(n*8+t*5+j)*7*n)
            if(k%3===2)p.circle(px,py+23*sin(t*4+j+k),1.6-.91*n,'#ffe8a5ba')
          }
          p.poly(path,['#ffc64977','#fff19995','#ff775777'][j],1.5)
        }
        p.glow(x,y,w*.6,'#ff832d89')
        this.tile('koi',x,y,w,dir*a,1,dir,.63,.51)
        this.glint(x+dir*w*.25*cos(a),y+w*.25*sin(a),w*.105,'#fff9c5',.68+.29*sin(t*4))
        c.restore()
      }
    },
    broadcast(){
      // Draw a second, miniature fight from the current poses. Never read
      // the main canvas, which already contains the sign and the buildings.
      const {p,c,g,t,late,pan,scene}=this
      const down=smooth(0,1.55,late)
      const x=320-pan*.52,y=-82+194*down+2*sin(t*1.7)
      c.save();c.translate(x,y)
      for(const side of [-1,1]){
        p.poly([side*93,-180,side*63,-36],'#04092a',3)
        p.poly([side*91,-180,side*61,-36],'#ff5493',1.1)
      }
      p.bar(-94,-43,176,86,'#08082e',11)
      p.bar(-92,-41,172,82,'#ff2d93',11)
      p.bar(-91,-40,170,80,'#120b37',11)
      c.save();c.beginPath();c.rect(-78,-36,156,70);c.clip()
      p.rect(-78,-36,156,70,p.grad(-78,0,78,0,'#113ac4','#792a9c','#ba225e'))
      p.rect(-79,20,160,18,'#230c49')
      for(let i=0;i<9;i++){
        const x=(i-4)*16
        p.poly([x,21,x*1.7,35],'#cc73ec9f',.8)
      }
      for(let i=0;i<3;i++)p.rect(-79,21+4*i,160,.6,'#a15adeab')
      if(g.teams){
        const left=g.point(0),right=g.point(1)
        const focus=(left.x+right.x)*.5
        const zoom=min(.29,105/max(1,abs(left.x-right.x)))
        for(const f of g.cast()){
          const u=(f.x-focus)*zoom
          const d=R.drawing?.(f,g)||{pose:R.pose(f,g),x:0,y:0,scale:1}
          p.sprite(f.id,d.pose,u+d.x*f.dir*.276,24-f.y*.134+d.y*.276,f.dir,.276*f.def.scale*d.scale,1,
            f.side&&f.id===g.point(0).id?'alt':null)
          if(f.flash>0)p.spark(u,6-f.y*.134,13,'#fff49d',t*9,7)
        }
        for(const s of g.shots)p.glow((s.x-focus)*zoom,24-s.y*.134,12,'#fff4b0')
      }else{
        const anim=[0,16,2,22,9,37,0,11,40,24,0,3,2,0,5,27,24,6,0,17]
        for(let i=0;i<2;i++){
          const u=mod(t*6.2+i*7,anim.length),d=i?-1:1
          p.sprite([4,1][i],anim[Math.floor(u)],-d*(24+14*cos(t*2.2)),24-(u>=14&&u<18?21*sin((u-14)*PI/4):0),d,.29)
        }
      }
      p.rect(-78,-36,156,11,'#070728d9')
      p.circle(-68,-30,2.4,sin(t*5)>.1?'#ff4b7b':'#9f1d6e')
      p.label('Live',-61,-30,8,'#f9e8ff')
      p.label(scene.best?scene.best+' hits':'Ward TV',72,-30,8,'#79fffe','right')
      for(let y=-36;y<35;y+=2.6)p.rect(-79,y,158,.84,'#160b407e')
      p.rect(-78,mod(t*24,81)-40,156,3.8,'#b6edf83d')
      c.restore()
      p.rect(-60,39,120,1,'#64ecff')
      for(let i=0;i<4;i++)this.glint(-55+37*i,43,6,'#fc89c8',.76+.24*sin(t*3-i))
      c.restore()
    },
    offering(shore,eyeX,eyeY){
      const {p,c,late,t,pan}=this
      const rise=smooth(.1,3.8,late),float=smooth(2.6,5.4,late)
      const x=460-pan*.53+sin(t*.7)*7,y=shore+137-rise*192+sin(t*1.1)*4
      const w=235,tilt=.27*(1-rise)+.035*cos(t*.7)
      const draw=alpha=>this.tile('hand',x,y,w,tilt,alpha,1,.51,.37)
      c.save();c.beginPath();c.rect(0,shore,640,90);c.clip()
      c.translate(0,shore*1.44);c.scale(1,-.44);draw(.23);c.restore()
      c.save();c.beginPath();c.rect(0,0,640,shore);c.clip();draw(1)
      const y0=y-9-91*float+3*sin(t*2)
      if(float){
        this.cone(eyeX,eyeY,2.4,x,y0,21,'#54fff4',.63*float)
        this.cone(x,y,11,x,y0,41,'#8effe0',.78*float)
        p.glow(x,y0,85*float,'#001332ee')
        p.circle(x,y0,42*float,'#08194283',0,1.18)
        this.tile('jewel',x,y0,82*float,.082*sin(t*2),1)
        for(let j=0;j<2;j++){
          const angle=.34*sin(t*1.46+j*PI)
          p.circle(x,y0,(62+6*j)*float,'#f4ffc2a4',1.2,.233,angle)
          for(let i=0;i<4;i++){
            const u=t*(1+j*.74)+i*PI/2,X=(62+6*j)*float*cos(u),Y=(14+2*j)*float*sin(u)
            this.glint(x+X*cos(angle)-Y*sin(angle),y0+X*sin(angle)+Y*cos(angle),11,'#fff9bf')
          }
        }
        this.glint(x+4,y0-24,23,'#ffffcc',.58+.42*sin(t*2.85))
      }
      c.restore()
      for(let i=0;i<44;i++){
        const k=hash(i+67),u=mod(t*1.7+hash(i),1)
        p.circle(x-48+(k-.5)*145,shore-u*(1-u)*(15+182*sin(rise*PI)),1+3*k,'#e3fffc99',0,.46)
      }
    }
  })
})(globalThis.Riot)

;((R)=>{
  const {World,hash,mod,fade,smooth,tau}=R
  const {cos,sin,PI,abs,min,max}=Math
  Object.assign(World.prototype,{
    midnight(){
      const {p,c,late,t,pan,reveal}=this
      const m=this.vista('storm',52-92*smooth(0,36,late),-12+9*sin(t*.39),.12,838,reveal)
      c.save();c.globalAlpha=reveal
      this.glint(m.u(.62),m.v(.139),47,'#b9fbff',.51+.25*cos(t*1.62))
      // Each discharge is a branching path with a short-lived white core.
      // All light is local to the clouds, never flashed across the fighters.
      if(!this.low){
        const index=Math.floor((late+3.67)/6.32)
        const flash=mod(late+3.67,6.32)
        if(index>0&&flash<1.08){
          const x=77+hash(index+62)*460-pan*.21,y=130+hash(22*index)*57
          const strength=fade(.76+.29*cos(flash*23))*smooth(1.08,.1,flash)
          p.glow(x,y,133,'#94dfff84')
          c.save();c.globalAlpha*=strength
          const bolt=(x,y,n,delta,side)=>{
            const pts=[x,y]
            for(let i=0;i<n;i++){
              x+=side*6+(hash(i+delta)-.5)*32
              y-=10
              pts.push(x,y)
              if(!side&&(i===5||i===10))bolt(x,y,8,i+delta,i===5?1:-1)
            }
            p.poly(pts,'#439bff94',side?2:7)
            p.poly(pts,'#c5f6ff',side?.84:1.96)
          }
          bolt(x,y,22,index*17,0)
          c.restore()
        }
      }
      // At different altitudes the starboard formation overtakes the train.
      for(let i=2;i>=0;i--){
        const u=min(late,6)+max(late-6,0)*this.motion
        const x=mod(u*(82-i*14)+i*353,1236)-162-pan*(.51-.1*i),y=132+50*sin(i*3.4+t*.5)*.55+28*i
        const w=[164,86,57][i]
        if(x< -w||x>640+w)continue
        const tilt=.059*cos(.52*t+i)
        const h=w*.46
        for(const d of [-.21,.035]){
          const ox=x+d*w-tilt*h,oy=y+h*.83+d*w*tilt
          const height=w*(.13+.05*sin(t*18+i))
          p.poly([ox-4,oy,ox-7,oy+height,ox+4,oy],p.grad(ox,oy,ox,oy+height,'#d1faff','#639bff00'))
          p.glow(ox,oy,w*.1,'#6affffdd')
        }
        this.tile('clipper',x,y,w,tilt,.97)
      }
      for(let i=0;i<(this.low?9:85);i++){
        const front=i%3===0
        const x=mod(hash(i)*812-t*(front?316:223)-pan*.55,817)-96
        const y=mod(hash(i+93)*389+t*(front?247:176),389)-29
        p.poly([x,y,x-12,y+9],front?'#94c5ff73':'#aa99ff4c',front?.95:.6)
      }
      c.restore()
      this.clouds(211,6,243,103,.56,.23*reveal)
    },
    trench(){
      const {p,c,t,late,pan,reveal,floor}=this
      const m=this.vista('vents',14*cos(.27*t),13-64*smooth(0,22,late),.16,861,reveal)
      const rise=smooth(1.14,5.9,late)
      c.save();c.globalAlpha=reveal
      for(const [u,v] of [[.218,.54],[.314,.294],[.684,.359],[.844,.371]]){
        const x=m.u(u),y=m.v(v)
        for(let i=0;i<15;i++){
          const k=mod(t*.48+hash(i+55),1)
          p.circle(x+5+sin(i+u*33)*21*k+31*k*k,y-k*83,3+14*k,'#53fcff1e')
        }
      }
      // The body and six independent arms rise out of the trench at different
      // times. The two near arms pivot in front of the mantle as the lift passes.
      const x=320+119*sin((t-3)*.34)-pan*.29
      const y=floor.y+128-266*rise+11*sin(t*1.6),w=194
      const arm=(side,i)=>{
        const wave=t*(.94+i*.12)+i*1.1+side*.84
        const v=smooth(.3+i*.51,3.4+i*.73,late)
        const px=x+side*[199,285,123][i]+sin(wave*1.15)*17
        const py=floor.y+47+202*(1-v)+12*cos(wave*2)
        const angle=side*(.23*sin(wave)+[.07,.21,-.11][i])
        this.tile('tentacle',px,py,[179,159,103][i],angle,1,side,.53,1)
      }
      for(let side of [-1,1]){arm(side,1);arm(side,0)}
      this.tile('kraken',x,y,w,0)
      const k=.68+.22*sin(t*2.88)+this.pulse*.19
      const lids=R.motionCel('kraken',t,0,this.pulse>.35||this.boost<.93)
      p.glow(x,y-w*.28,46,'#41fff899')
      for(const side of [-1,1]){
        const ex=x+side*w*.155,ey=y+w*.018
        if(lids!==2){
          const intensity=lids===1?k*.28:k
          p.glow(ex,ey,29*intensity,lids===3?'#55dcff89':'#ff974684')
          this.glint(ex,ey,7,lids===3?'#98ffff':'#ffef8e',intensity)
        }
        arm(side,2)
      }
      for(let i=0;i<30;i++){
        const a=mod(t*.39+hash(i+110),1)
        p.circle(x+(hash(i*2.14)-.5)*301+12*sin(i+a*6),337-366*a,1+hash(i+18)*3,'#76ffdaae',.78)
      }
      c.restore()
    },
    forge(){
      const {c,p,t,late,pan,reveal,floor}=this
      // Move into the hall through an iron arch instead of popping from one
      // horizon to the next. Flywheels on opposite sides turn against each other.
      const m=this.vista('forge',27*cos(t*.35),-53+7*sin(t*.68),.18,864,reveal)
      c.save();c.globalAlpha=reveal
      this.falls(m,[[.095,.531,.014,.32,.004],[.208,.65,.014,.2],[.746,.73,.013,.14],[.858,.625,.012,.205]],reveal,'#ffe380')
      this.ripples(m.v(.862),m.v(.99),42,'#ffc55c',-33)
      const center=320-pan*.58+sin(t*.72)*19,y=floor.y-63
      const speed=this.low?.44:1,period=8*60/144
      const dt=late-R.encoreSound[6]/60
      const u=mod(dt*speed,period)
      const open=dt<0?1-smooth(-.51,0,dt)**2:
        smooth(.18,1.41,u)*(1-smooth(period-.52,period,u)**2)
      const bottom=y-163*open
      for(let i of [-1,1]){
        const x=center+i*220
        this.tile('cog',x,169,174,i*t*1.16,.85)
        this.tile('cog',x+41*i,49,99,-i*t*2,.84)
        p.rect(x-18,-6,36,366,'#151b35')
        p.rect(x-11,-6,8,366,'#67719b')
        p.rect(x+6,-6,3,366,'#aa4916')
        for(let j=0;j<10;j++){
          p.rect(x-16,6+j*36,31,13,'#31375d')
          p.rect(x-16,8+j*36,31,3,'#977479')
          if(j%2===0)p.rect(x-8,14+j*36,16,2,'#ff8354')
        }
      }
      p.rect(center-154,y+6,308,90,'#18203f')
      p.rect(center-149,y+10,298,58,'#31334d')
      p.rect(center-114,y-3,228,17,'#932510')
      p.rect(center-110,y,220,8,'#ffffaf')
      p.rect(center-123,y+5,246,5,'#ff731a')
      this.tile('press',center,bottom+1,216,0,1,1,.5,.98)
      for(const i of [-1,1])this.glint(center+56*i,bottom-135,21,'#ffb23e',.73+.2*sin(t*7.2))
      if(dt>=0&&u<1.35){
        const flash=Math.max(0,1-1.42*u)
        for(const side of [-1,1]){
          p.glow(center+side*74,y,84*flash+2,'#ffe99fbb')
          this.burst(center+side*89,y,u,146,'#ffe865',24,137)
          for(let i=0;i<14;i++){
            const a=mod(hash(i)*.034+u,1.4),v=100+139*hash(i+5)
            p.circle(center+side*(84+v*a),y-a*v+189*a*a,1.5,'#ff982e',0,.5)
          }
        }
      }
      c.restore()
      if(reveal<1){
        const gate=sin(PI*reveal)
        for(const side of [-1,1]){
          const x=320+side*(547-372*gate)
          this.tile('girder',x,138,328,0,gate,side)
        }
      }
    },
    singularity(){
      const {c,p,t,reveal,flight:{end,hole}}=this
      const {x,y,r:radius}=hole
      if(this.low||reveal>=1)this.plate('horizon',end,reveal)
      else{
        const {front,soft}=hole
        let mask=this.cache.get('horizonMask')
        if(!mask){
          mask=document.createElement('canvas').getContext('2d')
          this.cache.set('horizonMask',mask)
        }
        const buffer=mask.canvas
        if(buffer.width!==c.canvas.width||buffer.height!==c.canvas.height){
          buffer.width=c.canvas.width;buffer.height=c.canvas.height
        }
        mask.setTransform(buffer.width/640,0,0,buffer.height/360,0,0)
        mask.globalCompositeOperation='copy'
        mask.drawImage(this.img.horizon,end.x,end.y,end.w,end.h)
        const lim=max(1,front+soft)
        const edge=mask.createRadialGradient(x,y,max(0,front-soft),x,y,lim)
        edge.addColorStop(0,'white');edge.addColorStop(.52,'#ffffff8a');edge.addColorStop(1,'#ffffff00')
        mask.globalCompositeOperation='destination-in'
        mask.fillStyle=edge;mask.fillRect(0,0,640,360)
        c.drawImage(buffer,0,0,640,360)
        if(front>0){
          c.save();c.globalCompositeOperation='lighter'
          c.globalAlpha=smooth(0,48,front)
          p.circle(x,y,front,'#e8612f33',soft)
          p.circle(x,y,front,'#ffd17176',1)
          for(let i=0;i<51;i++){
            const a=i*2.4+t*.49,r=front*(.96+.086*hash(i+4))
            c.beginPath();c.arc(x,y,r,a,a+.025+hash(i)*.16)
            c.lineWidth=.5+1.23*hash(i+61);c.strokeStyle=i%3?'#ff9a4994':'#fff1a4b3';c.stroke()
          }
          c.restore()
        }
      }
      c.save();c.globalAlpha=this.low?reveal:smooth(.12,.69,reveal)
      if(!this.low&&reveal<1){
        c.beginPath();c.arc(x,y,max(.01,hole.front),0,tau);c.clip()
      }
      // Orbital speed falls with r^(-3/2). Dust and near-side plasma rotate
      // in front of the lens, while the back half disappears into shadow.
      c.translate(x,y);c.rotate(-.19)
      c.globalCompositeOperation='lighter'
      for(let i=0;i<(this.low?55:226);i++){
        const q=hash(i+71),r=radius*(1.04+q*q*2.49)
        const speed=2.23*(radius/r)**1.5
        const a=i*2.4+t*speed,k=sin(a),ratio=.142+hash(i)*.074
        const X=cos(a)*r,Y=k*r*ratio
        if(k<0&&X*X+Y*Y<radius*radius)continue
        const prev=a-.034*speed
        p.poly([X,Y,cos(prev)*r,sin(prev)*r*ratio],i%3?'#ff963568':'#fff5cdb3',.68+q)
      }
      for(let i=0;i<(this.low?11:36);i++){
        const r=radius*(1.013+.186*hash(i+76)),a=i*2.4+t*(1.05+hash(i)*.43)
        const h=.55-.51*cos(a*2)
        c.globalAlpha=reveal*h*(.33+.22*sin(i+.7*t))
        c.strokeStyle=i%4?'#ff6126':'#ffde6a'
        c.beginPath();c.arc(0,0,r,a,a+.075+.17*hash(17*i));c.lineWidth=.65+1.9*hash(i+59);c.stroke()
      }
      c.restore()
    }
  })
})(globalThis.Riot)
