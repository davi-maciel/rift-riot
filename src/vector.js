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
    [0x100738,0xb54676,0x110836,0xae396a],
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
    if(s===6){
      p.glow(x,y,139,'#93d4ff91')
      p.circle(x,y,36,'#ddffff')
      p.circle(x-11,y-6,34,color(tint(0x332974,0x38165b,q)))
      p.circle(x,y,43,'#63f9ff85',.6)
    }
    if(s===3||s===4){
      for(let k=0;k<35;k++){
        const x=mod(hash(k)*1096-t*13-34,1020)-210,y=66+199*hash(k+43)
        p.glow(x,y,119,color(tint(0xfff5ff,0x496ee6,s===4?b:0))+'89')
      }
    }
    if(s===5)for(let n=-3;n<=3;n++)p.poly([x,-16,x+56*n+34,276,x+56*n-24,276],'#8dddff16')
  }
  // Use the same perspective divide as the solid shader. A linear tangent
  // at the centre of a long road misses its near end by over 70 pixels.
  function ground(w,x,y,z){
    const k=focal/(focal+z)
    return [320+(x-320)*k+w.ox,axis+(y-axis)*k+w.oy]
  }
  function floor(c,p,w){
    const {left,y,zoom}=w.floor
    const at=(x,z)=>ground(w,left-w.ox+x*zoom,y-w.oy,z*zoom)
    const end=at(0,139)[1]
    const col=[0x6b475a,0x342346,0x35234c,0x646147,0x164258,0x263253,0x483768,0x393354][w.s]
    p.rect(0,end,640,167,p.grad(0,end,0,360,color(shade(col,1.23)),color(col),color(shade(col,.64))))
    for(let i=-12;i<=12;i++)p.poly([...at(i*63,139),...at(i*63,-240)],'#10102487',.68)
    for(let z of [138,98,33,-35,-95])p.rect(0,at(0,z)[1],640,.78,'#13153083')
  }
  function road(p,w,a,j,css){
    const x=a[j+3],y=a[j+7]-a[j+5]*.5,z=a[j+11],dx=a[j]*.5,dz=a[j+10]*.5
    const at=(u,v)=>ground(w,x+u,y,z+v)
    const far=at(-dx,dz),near=at(-dx,-dz)
    if(a[j+15]===MAT.TILE){
      const fade=1-.83*w.params.illumination[2]
      const paint=c=>color(shade(c,fade))
      p.rect(0,far[1],640,near[1]-far[1],p.grad(0,far[1],0,near[1],
        paint(0x153860),paint(0x164372),paint(0x1b2850),paint(0x391e49)))
      for(let i=-13;i<=13;i++)p.poly([...at(i*47,dz),...at(i*47,-dz)],'#080e2c69',.57)
      for(let i=3;i<53;i++)p.rect(0,at(0,i*32-z)[1],640,.63,'#5089bc41')
    }else p.poly([...far,...at(dx,dz),...at(dx,-dz),...near],css)
  }
  // Stop the underground part of each storefront and the distant rail
  // supports at the pavement. The street spans many painter depths.
  function streetProp(c,p,w,item){
    const {b,j,z}=item,a=b.data,h=w.floor.y-w.oy
    const r=(abs(a[j+4])+abs(a[j+5])+abs(a[j+6]))*.5
    if(a[j+7]-r>=h)return
    if(a[j+7]+r<=h)return draw(p,c,w,item)
    c.save()
    c.beginPath();c.rect(0,0,640,ground(w,0,h,z)[1]);c.clip()
    draw(p,c,w,item)
    c.restore()
  }
  const linear=new Set(['bar','drum','hub','tip','bell','taper','flutedColumn','sponge','funnel','seabedVent','guideRoller'])
  const boxes=new Set(['cut','box','pod','cloth','fall'])
  const lit=new Set([MAT.LAMP,MAT.GEM,MAT.SIGN,MAT.SCREEN,MAT.ARCADE,MAT.PHOTON,MAT.PLASMA,MAT.MURANO])
  // The guardian's plates share one pivot deep inside the head. Order
  // their relief relative to the near eye socket as the head turns.
  const courses={jawStone:30,archStone:26,templeStone:22,cheekStone:20,
    mouthSeam:18,noseStone:16,stoneVent:14,stoneFissure:12,templeBronze:11}
  const hand=new Set(['guardianPalm','fingerBone','stoneNail','stoneForearm'])
  const titanExtent={palmLeaf:1.52,frond:1.52,karst:1.61,diamond:1,lozenge:1,flightFeather:1.68}
  function titanOrder(item){
    const {b,j,z}=item,{data:a,model:g}=b,n=g.name
    // Half-density spray on the far cascades. Use each particle's
    // permanent plume index, so the same tracks survive at every frame.
    if(n==='light'&&z>950){
      const k=a[j+15],track=a[j+17]
      if((k===8||k===9)&&track%2===1)return false
      if(k===0&&a[j+1]!==0)return false
    }
    if(courses[n]){
      if(!g.carving?.both&&a[j+8]>0)return false
      item.depth=z-35*abs(a[j+8])-77*a[j+10]+courses[n]
    }
    if(n==='sunLens'||n==='sunShutter'||n==='stoneIris'){
      if(a[j+8]>0)return false
      item.depth+=n==='sunLens'?9:n==='sunShutter'?-5:-12
    }
    if(n==='fingerBone'||n==='stoneNail')item.depth-=5
    return true
  }
  function titanRelief(c,item,w,base){
    const {b,j}=item,{data:a,model:g}=b,m=a.subarray(j,j+12)
    const project=(u,v,q)=>{
      const [x,y,z]=point(m,u,v,q),k=focal/(focal+z)
      return [320+(x-320)*k+w.ox,axis+(y-axis)*k+w.oy,x,y,z]
    }
    const v=g.vertices
    if(g.name==='stoneFissure'||g.name==='templeBronze'){
      // The engravings are narrow quadrilateral strips on the same
      // panels. Keep the thin joints attached to the curved surfaces.
      c.beginPath()
      for(let i=0;i<v.length;i+=8){
        const [x,y]=project(v[i],v[i+1],v[i+2])
        if(i%32===0)c.moveTo(x,y);else c.lineTo(x,y)
      }
      c.fillStyle=color(base);c.fill()
      return
    }
    const crystal=a[j+15]===MAT.PRISM,cold=tint(0x152c3b,base,.38),lit=shade(base,1.23)
    const delta=(u,v)=>[u[2]-v[2],u[3]-v[3],u[4]-v[4]]
    function facet(a,b,d,e){
      if((b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0]))return
      const [nx,ny,nz]=S.norm(S.cross(delta(b,a),delta(d,a)))
      const light=max(0,nx*.65-ny*.71-nz*.27)
      const pigment=crystal?tint(tint(cold,base,light),0xadfff2,light**3):tint(cold,lit,light)
      c.fillStyle=c.strokeStyle=color(pigment)
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1])
      if(e)c.lineTo(e[0],e[1])
      c.closePath();c.fill();c.stroke()
    }
    c.save();c.lineWidth=.48;c.lineJoin='round'
    if(g.carving){
      const {rows,both}=g.carving
      const points=rows.map(row=>row.map(v=>project(...v)))
      for(let i=1;i<rows.length;i++){
        const near=points[i],far=points[i-1]
        for(let k=near.length-1;k>0;k--){
          if(both)facet(far[k-1],near[k-1],near[k],far[k])
          else facet(far[k-1],far[k],near[k],near[k-1])
        }
      }
    }else if(hand.has(g.name)){
      // Use alternating rings of the original loft. A flat silhouette
      // would lose the fingertip width as each knuckle rolls over.
      const rows=g.outline.length/2,stride=v.length/rows
      let previous
      for(let i=0;i<rows;i+=2){
        const row=[]
        for(let k=i*stride;k<(i+1)*stride;k+=16)row.push(project(v[k],v[k+1],v[k+2]))
        if(previous)for(let j=1;j<row.length;j++)facet(previous[j-1],previous[j],row[j],row[j-1])
        previous=row
      }
    }else{
      const ids=g.indices,points=[]
      for(let i=0;i<v.length;i+=8)points.push(project(v[i],v[i+1],v[i+2]))
      for(let i=0;i<ids.length;i+=3)facet(points[ids[i]],points[ids[i+1]],points[ids[i+2]])
    }
    c.restore()
  }
  function draw(p,c,w,item){
    const {b,j,z}=item,{data:a,model:g}=b,n=g.name
    const k=a[j+15],l=a[j+16],u=a[j+17],m=focal/max(39,z+focal)
    const x=(a[j+3]-320)*m+320+w.ox,y=(a[j+7]-axis)*m+axis+w.oy
    let X=a[j]*m,Y=a[j+4]*m,A=a[j+1]*m,B=a[j+5]*m,Z=a[j+2]*m,V=a[j+6]*m
    const sx=hypot(X,Y,a[j+8]*m),sy=hypot(A,B,a[j+9]*m),sz=hypot(Z,V,a[j+10]*m)
    const rad=max(sx,sy,sz)*(g.extent||w.s===3&&titanExtent[n]||(g.outline?187:1))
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
      if(w.s===3&&k===9&&r<8){
        // At the waterline the smallest foam bubbles would otherwise
        // each need their own canvas transform and radial gradient.
        c.globalAlpha*=.55
        p.circle(x,y,sx*.82,val,0,sy/sx)
      }else if(w.s===3&&k===8&&sx<2.2&&sy>3){
        // Water spray. Hundreds of these narrow streaks travel in
        // parallel, and the whole curtain already has a soft gradient.
        p.poly([x-A,y-B,x+X,y+Y,x+A,y+B,x-X,y-Y],val)
      }else if(k===0||k===8||k===3||k===9){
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
    if(k===MAT.SEA||k===MAT.LAGOON){
      const water=w.s===3?p.grad(0,l,0,l+63,'#93f3ea','#239aa7','#086481','#06385e'):
        p.grad(0,l,0,310,color(shade(base,1.22)),color(base),color(shade(base,.44)))
      p.rect(0,l,640,234,water)
      if(w.s===3){
        for(const name of ['jawStone','guardianPalm']){
          const b=w.list.passes[0].get(name)
          if(!b?.count)continue
          const a=b.data,k=focal/(focal+a[11]),x=320+(a[3]-320)*k+w.ox
          const power=smooth(l+17,l-20,axis+(a[7]-axis)*k+w.oy)
          if(!power)continue
          for(let i=0;i<22;i++){
            const r=(1-i/30)*power*92*(.67+hash(i)*.45)
            const u=x+14*sin(i*1.4+w.t*2.7)+6*cos(i*2-w.t)
            p.rect(u-r,l+i*2.8,2*r,3,'#153b482b')
          }
        }
      }
      for(let i=0;i<170;i++){
        const xx=mod(817*hash(i)-w.t*23,740)-61,yy=l+hash(i*27)*86+1.51*sin(w.t*1.61+24*i)
        p.rect(xx,yy,4+hash(i+31)*31,.84,k===MAT.LAGOON?'#ffbf66':'#c1ebff70')
      }
      return
    }
    if(w.s===2)base=shade(base,1-w.params.illumination[2]*.78)
    if(!lit.has(k)&&z>180)base=tint(base,hue(w.params.haze,0),min(.62,z*w.params.haze[3]*.47))
    let css=color(base)
    if(w.s===2&&b.pass===2&&n==='box'&&a[j+18]>=0&&
      (k===MAT.TILE||k===MAT.PAINT||k===MAT.GRATE))return road(p,w,a,j,css)
    if(w.s===3){
      if(courses[n]||hand.has(n)||n==='jewel'&&sx>7)return titanRelief(c,item,w,base)
      if(n==='pod'&&sx>17){
        if(sz<11)return
        const w=hypot(X,A,Z),h=hypot(Y,B,V)
        p.circle(x,y,w,p.grad(x-w,y+h,x+w,y-h,'#223e46',css,color(shade(base,1.19))),0,h/w)
        return
      }
      if(n==='sunLens'&&k===MAT.IRIS)css=p.grad(x-15,y+6,x+18,y-7,'#782608','#ffac20','#ffef84')
      if(n==='stoneIris'){
        p.glow(x,y,23+8*l,color(0xff9c1d)+(l>.55?'a2':'50'))
        c.save()
        c.translate(x-2.35*Z,y-2.35*V)
        c.transform(X,Y,A,B,0,0)
        p.circle(0,0,1.14,'#7d360a')
        p.circle(0,0,1.04,'#ffe962')
        p.circle(0,0,.81,'#f4a908')
        p.circle(0,0,.4,'#401804')
        p.circle(-.25,-.22,.15,'#fff8c1')
        c.restore();return
      }
      if(n==='karst')css=p.grad(x,y-sy,x,y+sy,color(shade(base,1.14)),css,color(shade(base,.47)))
      if(n==='fall')css=p.grad(x-.5*X,y,x+.5*X,y,'#adf7ff',css,color(shade(base,.94)),'#aefaff')
    }
    // Differential of the perspective divide. The front edge of a hatch
    // sits lower than its back edge, even with a level camera. Use exact
    // endpoint depth below for rods and large curved silhouettes.
    const dx=(x-320-w.ox)/focal,dy=(y-axis-w.oy)/focal
    const zx=a[j+8]*m,za=a[j+9]*m,zz=a[j+10]*m
    X-=dx*zx;Y-=dy*zx;A-=dx*za;B-=dy*za;Z-=dx*zz;V-=dy*zz
    if(k===MAT.SCREEN&&l===1&&globalThis.Riot.broadcastFeed){
      const R=globalThis.Riot
      c.save()
      c.transform(X,Y,A,B,x,y)
      c.imageSmoothingEnabled=false
      c.drawImage(R.broadcastFeed(p.img,w.g,R.broadcastStyle,w.low,w.ward),-.5,-.5,1,1)
      c.restore()
      return
    }
    if(n==='trainVane'){
      // Ink the eyes directly on the rotated vane in the fallback.
      // The fan tilts in depth before it opens. Project the vane and
      // the iridescent rings with the same perspective divide.
      const edge=(a,b)=>{
        const q=1/max(.1,1+(a*zx+b*za)/focal)
        c.lineTo(x+(a*X+b*A)*q,y+(a*Y+b*B)*q)
      }
      c.beginPath()
      for(const pt of g.outline)edge(pt[0],pt[1])
      c.fillStyle=p.grad(x,y,x-A,y-B,'#38243f','#06545e',l%2?'#06949e':'#147b83');c.fill()
      c.strokeStyle='#c39952';c.lineWidth=.46;c.stroke()
      if(l<62)for(const [r,ink] of [[.98,'#dda659'],[.85,'#0c365e'],[.67,'#60f9ea'],[.51,'#2332b7'],[.33,'#0a113f'],[.12,'#a6ffff']]){
        c.beginPath()
        for(let i=0;i<20;i++){
          const a=i*tau/20
          edge(cos(a)*r,-.82+sin(a)*r*.13)
        }
        c.fillStyle=ink;c.fill()
      }
      return
    }
    if(n==='torus'||n==='hoop'||n==='loop'){
      if(sx*abs(u)<.36)return
      c.beginPath()
      const arc=w.s===3&&n==='torus'?item.start:0
      const offset=arc?atan2(za,zx)-arc*tau*.25:0,span=arc?tau*.5:tau
      const m=arc?20:sx>15?28:12
      for(let i=0;i<=m;i++){
        const ca=cos(offset+span*i/m),sa=sin(offset+span*i/m)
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
      // Far island foliage only needs the eight contour knots. Keep
      // the interpolated curve on the larger foreground fronds.
      const step=w.s===3&&n==='palmLeaf'?2:1
      for(let i=0;i<(span?2*span:g.outline.length);i+=step){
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
        // Only the fighting deck gets a replacement grid. Keep the road
        // behind it, and test dimensions before the fight zoom is applied.
        if(a[j+18]<0&&b.model.name==='box'&&a[j]>740*w.z&&a[j+10]>187*w.z)continue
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
          if(w.s===2&&b.pass===2&&a[j+15]===MAT.TILE&&a[j+18]>=0)item.depth=z+a[j+10]*.5
          if(w.s===3&&!titanOrder(item))continue
          // Each turning ring passes both in front of and behind the
          // stone it carries. Split where the ring crosses its centre depth.
          if(w.s===3&&b.model.name==='torus'&&z>385){
            const reach=hypot(a[j+8],a[j+9])*.63
            if(reach>8){
              item.start=1;item.depth=z+reach;items.push(item)
              const front=list[items.length]||(list[items.length]={})
              front.b=b;front.j=j;front.z=z;front.depth=z-reach;front.start=-1;front.end=-1
              items.push(front);continue
            }
          }
          if(b.model.name==='blinkShell')item.depth-=hypot(a[j+2],a[j+6],a[j+10])
          // Aurora's windows wrap around each deck. Order the nested
          // shells at the near wall so a bank cannot hide the glazing.
          if(b.model.name==='citadel')item.depth-=abs(a[j+10])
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
      if(w.s===2&&item.b.pass===0)streetProp(c,p,w,item)
      else draw(p,c,w,item)
    }
    if(!painted)floor(c,p,w)
  }
})(globalThis.Riot.Sets)
