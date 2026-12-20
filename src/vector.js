// Context-loss path. Reproject the shared scene graph with a painter's
// algorithm and a small set of vector primitives. No archived scenery.
'use strict'
;((S)=>{
  const {MAT,hash,tint,shade,mod,axis,focal,tau,point,mix,smooth}=S
  const {sin,cos,hypot,abs,min,max,atan2,sqrt}=Math
  const color=c=>'#'+c.toString(16).padStart(6,'0')
  const hue=(a,j)=>((a[j]*255+.5|0)<<16)+((a[j+1]*255+.5|0)<<8)+(a[j+2]*255+.5|0)
  const skies=[
    [0x46184e,0xff8b48,0x120a46,0x544fba],
    [0x1d1255,0x4555a7,0x360c50,0xaf3457],
    [0x060c2e,0x067b93,0x090c26,0x19416a],
    [0x0c6bd9,0x7edef7,0x2274cd,0x8ef5e6],
    [0x142aac,0x6bdbff,0x80134b,0xff993e],
    [0x12c7dd,0x06245a,0x050c2a,0x351259],
    [0x2c0a36,0xc53a26,0x21081b,0xf04417],
    [0x0b0730,0x4d1882,0x030626,0x48164e]
  ]
  function throughGate(c,p,w){
    const {params,change:q,reveal:b,t,low}=w,[x,y,u,v]=params.source
    const [radius,warp]=params.illumination
    const front=q<.5
    if(warp<1){
      if(front){
        p.circle(323,1299,1127,'#ff9fbd')
        p.circle(323,1301,1126,p.grad(0,168,0,303,'#de97dd','#3543ba','#0a194c'))
        p.glow(493,183,47,'#ff7227')
      }else{
        const cx=607-w.pan*.12,cy=196+w.air*.11
        if(b<1){
          p.circle(cx,cy,235,p.grad(425,27,554,239,'#64f8f1','#128dae','#21155a'))
          for(let k=0;k<17;k++)p.circle(cx,cy,421+k*6,k%2?'#b676f2':'#ffa998',2,.13,-.31)
        }
        const edge=-36+633*b**1.37
        if(edge>0){
          c.save()
          c.beginPath();c.arc(u,v,edge,0,tau);c.clip()
          p.rect(0,0,640,360,p.grad(0,0,640,360,'#21054c','#040327','#59194f'))
          for(let k=0;k<102;k++)p.circle(640*hash(k),hash(k+951)*266,.3+hash(k*4),'#fff5ffac')
          p.glow(u,v,259,'#ff4204')
          for(let k=0;k<16;k++){
            const r=108+k*3.2+3*sin(k*.82+t)
            p.circle(u,v,r,k%3?'#ff652581':'#ffb456',1.7,.94,-.23)
          }
          p.circle(u,v,105,'#ffad23');p.circle(u,v,101,'#070417')
          for(let k=0;k<22;k++)p.circle(u,v,156+k*9,k%3?'#ff622f':'#ffdf74',2.2,.12,-.21)
          p.glow(u-119,v+26,41,'#ffae24')
          c.restore()
          if(!low)p.circle(u,v,edge,'#ffbc6a',2)
        }
      }
    }
    if(warp<=0)return
    c.save()
    const r=front?radius*.705:max(0,mix(-78,502,1-warp))
    c.beginPath()
    if(!front)c.rect(0,0,640,360)
    c.moveTo(x+r,y)
    c.arc(x,y,r,0,tau)
    c.clip('evenodd')
    c.globalAlpha=front||low?warp:smooth(0,.49,warp)
    const g=c.createRadialGradient(x,y,0,x,y,471)
    g.addColorStop(0,'#fcefff');g.addColorStop(.19,'#53baff')
    g.addColorStop(.54,'#36289f');g.addColorStop(1,'#b239a6')
    p.rect(0,0,640,360,g)
    for(let i=0;i<121;i++){
      const a=i*2.4+t*.087,j=mod(hash(i+17)+t*(.51+.36*hash(i)),1)
      const k=17+j*j*461,h=k*(1.24+.53*hash(i+31))
      p.poly([x+k*cos(a),y+k*sin(a),x+h*cos(a),y+h*sin(a)],i%2?'#95f6ff97':'#fc92ffc1',.13+1.82*j)
    }
    c.restore()
  }
  function sky(c,p,w){
    const {s,t,pan,change:q,reveal:b}=w
    const [a,h,i,j]=skies[s],dark=s===4||s===7||s===5?b:0
    const mood=s===1?q*(1-b):q
    const top=color(tint(tint(a,i,mood),0x040528,dark)),bottom=color(tint(tint(h,j,mood),0x124070,dark))
    p.rect(0,0,640,360,p.grad(0,0,0,271,top,bottom))
    const [x,y,u,v]=w.params.source
    for(let i=0;i<172;i++){
      const px=mod(hash(i)*752-pan*.071+t*2,751)-53,py=hash(i+417)*283
      p.circle(px,py,.35+hash(i+39)*.83,i%2?'#e6fcff82':'#fdb0e77c')
    }
    if(s===0||s===4){
      const dusk=s===0?smooth(.12,.95,q):smooth(.01,.64,b)
      const night=s===0?dusk:smooth(.39,.97,b)
      const r=s===0?51:mix(18,41,q),dx=s===0?0:-pan*.084,dy=s===0?0:w.air*.097
      c.save()
      c.globalAlpha=1-dusk
      p.glow(x+dx,y+dy,r*2.2,'#ffea92ba');p.circle(x+dx,y+dy,r,'#ffea92')
      c.globalAlpha=night
      p.glow(u+dx,v+dy,59,'#81b6ff87')
      p.circle(u+dx,v+dy,s===0?19:23,'#bcf1ff')
      if(s===0)p.circle(u+dx+6,v+dy+4,19,top)
      c.restore()
    }
    if(s===1){
      const transit=w.params.illumination[0]
      p.glow(x,y,182,color(tint(0xd1e9ff,0xf95917,mood))+'ba')
      p.circle(x,y,84,'#cbe9ff')
      c.save()
      c.beginPath();c.arc(x,y,82,0,tau);c.clip()
      p.circle(x+169.68*transit,y-10.08*transit,79,p.grad(x,y-82,x,y+82,'#5c1856','#df491b'))
      c.restore()
      p.circle(x,y,99,color(tint(0x8d94ff,0xfa5835,mood)),1.1)
    }
    if(s===7)throughGate(c,p,w)
    if(s===6&&q>.25){
      c.save()
      c.globalAlpha=smooth(.25,.71,q)*smooth(1.57,.93,w.ending)
      p.poly([x-246,238,x-20,y,x+26,y,x+253,234],'#400e1c')
      for(let i=0;i<29;i++)p.poly([x-14+i,y,x-211+i*16,237],i%2?'#7f2023':'#ef521d',2)
      p.glow(x,y,101,'#ffbc42')
      c.restore()
    }
    if(s===3||s===4){
      for(let k=0;k<35;k++){
        const x=mod(hash(k)*1096-t*13-34,1020)-210,y=66+199*hash(k+43)
        p.glow(x,y,119,color(tint(0xfff5ff,0x496ee6,s===4?b:0))+'89')
      }
    }
    if(s===5)for(let n=-3;n<=3;n++)p.poly([x,-16,x+56*n+34,276,x+56*n-24,276],'#8dddff16')
  }
  function floor(c,p,w){
    const {left,y,zoom}=w.floor
    const end=axis+(y-axis)/(1+139*zoom/focal)
    const col=[0x6b475a,0x342346,0x35234c,0x646147,0x164258,0x263253,0x452834,0x393354][w.s]
    p.rect(0,end,640,167,p.grad(0,end,0,360,color(shade(col,1.23)),color(col),color(shade(col,.64))))
    for(let i=-12;i<=12;i++)p.poly([left+i*51*zoom,end,left+i*75*zoom,y+77],'#10102487',.68)
    for(let z of [138,98,33,-35,-95])p.rect(0,axis+(y-axis)/(1+z*zoom/focal),640,.78,'#13153083')
  }
  const linear=new Set(['bar','drum','hub','tip','bell','taper','flutedColumn','sponge','funnel','seabedVent','guideRoller'])
  const boxes=new Set(['cut','box','pod','cloth','fall'])
  const lit=new Set([MAT.LAMP,MAT.GEM,MAT.SIGN,MAT.SCREEN,MAT.ARCADE,MAT.PHOTON,MAT.PLASMA,MAT.BILLET])
  function draw(p,c,w,item){
    const {b,j,z}=item,{data:a,model:g}=b,n=g.name
    const k=a[j+15],l=a[j+16],u=a[j+17],m=focal/max(39,z+focal)
    const x=(a[j+3]-320)*m+320+w.ox,y=(a[j+7]-axis)*m+axis+w.oy
    let X=a[j]*m,Y=a[j+4]*m,A=a[j+1]*m,B=a[j+5]*m,Z=a[j+2]*m,V=a[j+6]*m
    const sx=hypot(X,Y,a[j+8]*m),sy=hypot(A,B,a[j+9]*m),sz=hypot(Z,V,a[j+10]*m)
    const rad=max(sx,sy,sz)*(g.extent||(g.outline?187:1))
    if(x+rad< -8||x-rad>648||y+rad< -8||y-rad>368||rad<.32)return
    let base=hue(a,j+12)
    if(k===MAT.CANOPY){
      c.globalAlpha=.36
      p.circle(x,y-6*sx,23*sx,color(base),.088)
      c.globalAlpha=1
      return
    }
    if(k===MAT.TRACTOR){
      c.globalAlpha=.34*l
      p.poly([x-11*sx,y,x+11*sx,y,x+39*sx,y+sy,x-39*sx,y+sy],color(base))
      c.globalAlpha=1
      return
    }
    if(n==='light'){
      if(l<.025||sx<.52||sy<.42)return
      const r=max(sx,sy),val=color(base)
      c.globalAlpha=smooth(.025,.15,l)*min(1,l)*(k===5||k===1?.74:.42)
      if(w.s===2)c.globalAlpha*=1-w.params.illumination[2]*.8
      if(k===0||k===8||k===3||k===9){
        if(abs(sx-sy)<1)p.glow(x,y,r,val)
        else{
          c.save()
          c.translate(x,y);c.rotate(atan2(Y,X));c.scale(sx/r,sy/r)
          p.glow(0,0,r,val)
          c.restore()
        }
      }
      else if(k===2||k===7||k===11)p.poly([x-A,y-B,x+A+X,y+B+Y,x+A-X,y+B-Y],val+'86')
      else if(k!==13)p.circle(x,y,sx,val,k===1||k===6||k===10?.64:0,sy/sx,atan2(Y,X))
      c.globalAlpha=1
      return
    }
    if(k===MAT.SEA||k===MAT.LAVA){
      p.rect(0,l,640,234,p.grad(0,l,0,310,color(shade(base,1.22)),color(base),color(shade(base,.44))))
      for(let i=0;i<170;i++){
        const xx=mod(817*hash(i)-w.t*23,740)-61,yy=l+hash(i*27)*86+1.51*sin(w.t*1.61+24*i)
        p.rect(xx,yy,4+hash(i+31)*31,.84,k===MAT.LAVA?'#ffbf66':'#c1ebff70')
      }
      return
    }
    if(w.s===2)base=shade(base,1-w.params.illumination[2]*.78)
    if(!lit.has(k)&&z>180)base=tint(base,hue(w.params.haze,0),min(.62,z*w.params.haze[3]*.47))
    const css=color(base)
    // Differential of the perspective divide. The front edge of a hatch
    // sits lower than its back edge, even with a level camera. Use exact
    // endpoint depth below for rods and large curved silhouettes.
    const dx=(x-320-w.ox)/focal,dy=(y-axis-w.oy)/focal
    const zx=a[j+8]*m,za=a[j+9]*m,zz=a[j+10]*m
    X-=dx*zx;Y-=dy*zx;A-=dx*za;B-=dy*za;Z-=dx*zz;V-=dy*zz
    if(n==='torus'||n==='hoop'||n==='loop'){
      if(sx*abs(u)<.36)return
      c.beginPath()
      const m=sx>15?28:12
      for(let i=0;i<=m;i++){
        const ca=cos(tau*i/m),sa=sin(tau*i/m)
        const f=1/max(.1,1+(ca*zx+sa*za)/focal)
        c.lineTo(x+(ca*X+sa*A)*f,y+(ca*Y+sa*B)*f)
      }
      c.lineWidth=max(.61,sx*2*u);c.strokeStyle=css;c.stroke()
    }else if(n==='blinkShell'){
      // The leading edge follows the tilted shell. Undo the hinge
      // rotation on the return path to trace its stationary outer rim.
      c.beginPath()
      for(const side of [1,-1])for(let i=0;i<=24;i++){
        const q=tau*.5*(i/24-.5)*side,a=sin(q),b=cos(q)
        const h=side===1?0:b*cos(u),d=side===1?-b:b*sin(u)
        c.lineTo(x+X*a+A*h+Z*d,y+Y*a+B*h+V*d)
      }
      c.fillStyle=css;c.fill()
    }else if(n==='sucker'){
      if(sx<.42)return
      // Preserve the lumen in each flared lip even in profile.
      for(const r of [1,.54]){
        c.beginPath()
        const q=r===1?-.39:-.53
        for(let i=0;i<=10;i++){
          const u=r*cos(tau*i/10),v=r*sin(tau*i/10)
          c.lineTo(x+q*Z+u*X+v*A,y+q*V+u*Y+v*B)
        }
        c.fillStyle=r===1?css:'#4a1f54';c.fill()
      }
    }else if(g.profile&&g.aperture){
      c.beginPath()
      for(const r of [g.aperture,Math.max(...g.profile.map(v=>v[1]))]){
        for(let i=0;i<=64;i++){
          const ca=cos(tau*i/64)*r,sa=sin(tau*i/64)*r
          const x0=x+ca*X+sa*A,y0=y+ca*Y+sa*B
          if(i)c.lineTo(x0,y0);else c.moveTo(x0,y0)
        }
        c.closePath()
      }
      c.fillStyle=css;c.fill('evenodd')
    }else if(g.profile){
      const len=hypot(Z,V)
      if(len<sz*.24){
        const r=Math.max(...g.profile.map(v=>v[1]))
        p.circle(x,y,sx*r,css,0,sy/sx,atan2(Y,X))
        return
      }
      c.beginPath()
      for(const d of [-1,1]){
        for(let i=0;i<g.profile.length;i++){
          const [q,r]=g.profile[d===-1?i:g.profile.length-1-i]
          c.lineTo(x+q*Z+d*r*sx*V/len,y+q*V-d*r*sy*Z/len)
        }
      }
      c.fillStyle=css;c.fill()
    }else if(linear.has(n)){
      if(sx<.23)return
      const len=hypot(Z,V)
      if(len<sx*.69&&abs(X*B-Y*A)>.025){
        c.beginPath()
        const sides=sx>12?32:12
        for(let i=0;i<=sides;i++){
          const ca=cos(tau*i/sides),sa=sin(tau*i/sides)
          const f=1/max(.1,1+(ca*zx+sa*za)/focal)
          c.lineTo(x+(ca*X+sa*A)*f,y+(ca*Y+sa*B)*f)
        }
        c.fillStyle=css;c.fill()
      }else if(len>.01){
        const front=.5/max(.1,1-zz/(2*focal)),back=.5/max(.1,1+zz/(2*focal))
        const taper=n==='tip'?.01:n==='taper'?.33:n==='bell'?.58:1
        const vx=V/len*max(.244,sx),vy=-Z/len*max(.244,sx)
        p.poly([x+front*(-Z+vx*2),y+front*(-V+vy*2),x+front*(-Z-vx*2),y+front*(-V-vy*2),
          x+back*(Z-vx*2*taper),y+back*(V-vy*2*taper),x+back*(Z+vx*2*taper),y+back*(V+vy*2*taper)],css)
      }
    }else if(boxes.has(n)){
      let r=n==='pod'?1:.5
      if(n==='fall'){
        p.poly([x-.5*X,y-.5*Y,x+.5*X,y+.5*Y,x+A+.65*X,y+B+.65*Y,x+A-.65*X,y+B-.65*Y],css)
        return
      }
      const xx=r*(X+A),yy=r*(Y+B),xa=r*(X-A),ya=r*(Y-B)
      if(abs(X)+abs(A)+abs(Z)<.29||abs(Y)+abs(B)+abs(V)<.29)return
      if(sx>14&&sz>9){
        const d=r*(a[j+10]>=0?1:-1)
        p.poly([x-xx-Z*d,y-yy-V*d,x+xa-Z*d,y+ya-V*d,x+xa+Z*d,y+ya+V*d,x-xx+Z*d,y-yy+V*d],color(shade(base,1.16)))
        const side=x<320?1:-1
        p.poly([x+side*xa-Z*d,y+side*ya-V*d,x+side*xx-Z*d,y+side*yy-V*d,x+side*xx+Z*d,y+side*yy+V*d,x+side*xa+Z*d,y+side*ya+V*d],color(shade(base,.68)))
      }
      p.poly([x-xx,y-yy,x+xa,y+ya,x+xx,y+yy,x-xa,y-ya],css)
      if((k===MAT.CITY||k===MAT.CABIN)&&sx>13&&sy>11){
        c.fillStyle=w.s===2?'#46ffe489':'#ffd485bd'
        for(let i=0;i<min(7,sy/8);i++)c.fillRect(x-.32*sx,y-.33*sy+i*7,sx*.63,1.7)
      }
    }else if(g.outline){
      c.beginPath()
      const span=item.end-item.start+1
      for(let i=0;i<(span?2*span:g.outline.length);i++){
        const q=g.outline[!span?i:i<span?item.start+i:g.outline.length-item.end-1+i-span]
        const v=q[0],d=q[1]
        const offset=a[j+18]===1?S.spine(v,a[j+19]):0
        const depth=q[2]||0,f=1/max(.1,1+(v*zx+(d+offset)*za+depth*zz)/focal)
        c.lineTo(x+(X*v+A*(d+offset)+Z*depth)*f,y+(Y*v+B*(d+offset)+V*depth)*f)
      }
      if(g.aperture){
        c.closePath()
        for(let i=0;i<=32;i++){
          const u=g.aperture*cos(i*tau/32),v=g.aperture*sin(i*tau/32)
          const px=x+u*X+v*A,py=y+u*Y+v*B
          if(i)c.lineTo(px,py);else c.moveTo(px,py)
        }
      }
      c.fillStyle=css;c.fill(g.aperture?'evenodd':'nonzero')
    }else{
      const r=max(1,sx,sz*.57),h=max(.44,sy)
      const col=r>13?p.grad(x,y-h,x,y+h,color(shade(base,1.24)),css,color(shade(base,.6))):css
      p.circle(x,y,r,col,0,h/r,atan2(Y,X)%Math.PI)
    }
  }
  S.fallback=(c,p,w)=>{
    sky(c,p,w)
    const list=w.shapes||(w.shapes=[]),items=[]
    for(const b of w.list.cache.values()){
      for(let i=0;i<b.count;i++){
        const j=S.stride*i,a=b.data,z=a[j+11]
        if(z< -444)continue
        if(b.pass===2&&b.model.name==='box'&&a[j]>740&&a[j+10]>187&&a[j+15]!==MAT.SEA&&a[j+15]!==MAT.LAVA)continue
        const curve=b.model.curve
        if(curve){
          // A long arm can pass behind the head, curl toward camera and
          // cross another arm. Sort short continuous spans, not its pivot.
          const step=b.model.dynamic?5:curve.count
          for(let k=0;k<curve.count;k+=step){
            const item=list[items.length]||(list[items.length]={})
            item.b=b;item.j=j;item.z=z
            item.start=k? k-1:0;item.end=min(k+step,curve.count)
            const v=curve.p[(item.start+item.end)>>1]
            item.depth=z+a[j+8]*v[0]+a[j+9]*v[1]+a[j+10]*v[2]
            items.push(item)
          }
        }else{
          const item=list[items.length]||(list[items.length]={})
          item.b=b;item.j=j;item.z=z;item.depth=z;item.start=0;item.end=-1
          if(b.model.name==='blinkShell')item.depth-=hypot(a[j+2],a[j+6],a[j+10])
          // Deck inlays at the same elevation must stay above the tiles
          // even when the inlay spans several depth rows.
          if(b.pass===2&&w.s===3&&b.model.name==='cut'&&a[j+10]>45&&a[j]>78)item.depth=134*w.z
          items.push(item)
        }
      }
    }
    items.sort((a,b)=>b.depth-a.depth)
    let painted=false
    c.lineCap='round'
    for(const item of items){
      if(!painted&&item.depth<=141*w.z){floor(c,p,w);painted=true}
      draw(p,c,w,item)
    }
    if(!painted)floor(c,p,w)
  }
})(globalThis.Riot.Sets)
