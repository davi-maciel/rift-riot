// Orbit Break's blocking is shared by the painted and depth-buffered versions.
// Positions and sizes here are projections in stage coordinates. The renderer
// chooses how to realize them, never which ships show up or when they arrive.
'use strict'
;((R)=>{
  const {hash,smooth,mod,tau}=R
  const {cos,sin,min,max,abs}=Math
  const flightPlan=w=>{
    const {age,t,change:q,air,pan,late,reveal,low,motion}=w
    const f=w.floor,warp=w.warp(),lift=1-smooth(6,10,age)
    const approach=smooth(.35,18,age),pass=smooth(.055,.55,q)
    const gate={
      x:320-(1-approach)*139-pan*(.32-.21*approach)*(1-pass),
      y:145+air*.23+(1-approach)*(14*sin(.45*t)-14),
      spin:t*.30+.33*pass,roll:-t*.56-pass*1.64,
      yaw:(.47-.12*sin(t*.61))*(1-approach),
      tilt:.22*cos(t*.51)*(1-approach),
      r:60+70*approach+708*pass,
      alpha:1-smooth(.48,.57,q)
    }
    // Align the sun, tilt of the rings and event horizon with the original
    // illustration. Keep lens movement independent from the edge correction.
    const home=w.vistaMap(42+10*cos(t*.42),min(age*3.1,37)-32,.13,843)
    const rings=w.vistaMap(48*cos(t*.12),-16+14*sin(t*.21),.11,871)
    const end=w.vistaMap(-54+72*smooth(0,27,late),-43+sin(t*.49)*11,.11,869)
    const hole={x:end.u(.493),y:end.v(.448),r:end.w*.13}
    // The new sky travels out from a single point. Keep the expanding
    // boundary outside the viewport before and after the crossing.
    hole.front=low?0:-36+633*reveal**1.37
    hole.soft=25+.097*max(0,hole.front)
    const planet={x:rings.u(.962),y:rings.v(.745),r:rings.w*.44}
    const craft=[],stones=[]
    const ship=(key,x,y,width,rotation,depth,alpha,bank=0)=>{
      if(alpha<=0||x< -width||x>640+width*1.45)return
      const a=R.tiles[key]
      const height=width*(a?a[4]/a[3]:1/3)
      craft.push({key,x,y,width,height,rotation,depth,alpha,bank})
    }
    const rock=(i,x,y,width,spin,alpha,crystal,depth)=>{
      if(alpha<=0||width<2||x< -width||x>640+width||y< -width||y>360+width)return
      stones.push({i,x,y,width,spin,alpha,crystal,depth})
    }
    if(q<.5){
      const a=1-smooth(.09,.38,q)
      ship('satellite',mod(565+t*31-pan*.24,900)-92,95+sin(t*.77)*26+air*.13,
        74,.22*sin(t*.69),-662,a,.38*sin(t*.87))
      const u=mod(11+t*62-pan*.49,1120)
      ship('shuttle',u-158,245-115*(u/1120)**1.7+sin(t*.85)*8+air*.31,
        126+12*sin(t*.4),-.12+.055*cos(t*.85),-92,a,.18*sin(t*1.07))
    }else if(reveal<1){
      const a=smooth(.64,.94,q)*(1-reveal)
      const run=mod((t-27)*51+279,1488)
      const cx=run-265-pan*.255,cy=138+sin(t*.41)*19+air*.23
      ship('crown',cx,cy,302+12*sin(t*.36),-.047+.03*cos(t*.41),-544,a,.11*sin(t*.51))
      for(let j=0;j<2;j++){
        const u=mod(t*111-j*108+580,1511)
        ship('racer',u-207-pan*.48,202+31*sin(.007*u)+19*j+air*.33,
          65-j*14,.22*cos(.007*u),-227-j*42,a,.41*sin(t*1.3-j))
      }
      for(let i=0;i<(low?7:18);i++){
        const u=hash(i+24),width=10+u*u*57
        const x=mod(i*279-t*(21+width*1.08)-pan*(.2+u*.53),1262)-203
        const y=35+218*hash(i+638)+11*sin(i+t*.82)+air*(.16+.25*u)
        rock(i,x,y,width,i+t*(.64-u*1.36),a,i%3===0,-850+u*763)
      }
    }
    if(reveal>0){
      const fall=min(7,late)+max(0,late-7)*motion
      for(let i=0;i<(low?8:22);i++){
        const u=mod(i*.618+fall*.079,1)
        const r=hole.r*.95+415*(1-u)**1.44,a=i*2.41+t*.3+2.5*u**3
        const x=hole.x+r*cos(a)-pan*.48*(1-u),y=hole.y+r*sin(a)*.79
        rock(i,x,y,10+72*(1-u)**2,t*(.59+hash(i))+i,
          reveal*smooth(0,.14,u)*smooth(1,.79,u),i%4===0,-90-690*u)
      }
      for(let i=0;i<3;i++){
        const u=mod(fall-i*.72,14),z=.48+.67*(1+sin(u*.59))*.5
        ship('racer',-198+115*u-pan*.53,180+69*sin(u*.84)-15*i+air*.28,
          96*z,.36*cos(u*.84),-124-47*i,reveal,.46*sin(u*1.4))
      }
    }
    const bodies=craft.concat(stones).sort((a,b)=>a.depth-b.depth)
    // Project the deck through the same vanishing point in both techniques.
    // A point on z=0 is exactly f.left+worldX*zoom, including during shake.
    const eyeX=f.x,eyeY=148+f.y-304-w.g.camera.y
    const project=z=>{
      const k=1/(1-z*f.zoom/480)
      return {x:eyeX+(f.left-eyeX)*k,y:eyeY+(f.y-eyeY)*k,w:1248*f.zoom*k}
    }
    const deck={far:project(-122),near:project(94),eyeX,eyeY}
    return {gate,home,rings,end,hole,planet,warp,lift,craft,stones,bodies,deck}
  }
  R.flightPlan=flightPlan
})(globalThis.Riot)

// Painted planets and sparkling atmospheric detail for the Canvas version.
;((R)=>{
  const {World,hash,smooth,mod,fade,tau}=R
  const {sin,cos,max,min,abs,PI}=Math
  Object.assign(World.prototype,{
    homeSky(){
      const {p,c,t,flight:{home:m}}=this
      this.plate('stage7',m)
      const x=m.u(.822),y=m.v(.443)
      // Lights in the cities blink through the clouds. Aurora shafts above
      // the limb, followed by the horizontal diffraction of the sunrise.
      c.save();c.globalCompositeOperation='lighter'
      for(let i=0;i<(this.low?5:17);i++){
        const X=m.u(.05+.53*i/17+.023*sin(t*.29+i*.4))
        const Y=y+4+13*(1-i/17)**2
        const h=17+15*cos(t*.8+i*.43)+34*hash(i+104)
        this.cone(X,Y,7,X+12,Y-h,1,i%2?'#645dff':'#4188ee',.075+.064*sin(t+i))
      }
      for(let i=0;i<66;i++){
        const u=.08+.47*hash(i+34),v=.826-u*.35+.024*sin(i*67)
        const k=sin(t*1.5+i*4.3)
        if(k>.53)p.glow(m.u(u),m.v(v),2+4*k,'#ff8e2a91')
      }
      const energy=.84+.12*sin(t*.7)
      c.globalAlpha=energy
      p.glow(x,y,68,'#ff7c3da1')
      p.glow(x,y,26,'#ffad4bce')
      p.rect(x-119,y-1,238,1.55,p.grad(x-119,y,x+119,y,'#ff814000','#fff8bdaa','#ff814000'))
      c.restore()
    },
    ringSky(){
      const {p,c,flight:{rings:m,planet},t,reveal}=this
      this.plate('rings',m)
      c.save()
      const {x,y,r}=planet
      c.globalCompositeOperation='lighter'
      // A foreshortened ice belt. Each orbit has its own radius and period.
      for(let i=0;i<(this.low?28:116);i++){
        const j=hash(i+3),d=r*(1.31+.46*j),a=3.3+i*2.4+t*.47*(r/d)**1.5
        const X=d*cos(a),Y=d*sin(a)*.117
        if(Y<0&&X*X+Y*Y<r*r)continue
        const px=x+X*.951+Y*.309,py=y-X*.309+Y*.951-26
        if(px< -5||px>648||py<0||py>295)continue
        c.globalAlpha=(1-reveal)*(.6+.28*cos(t*2+i*.71))
        if(i%13===0)this.glint(px,py,8,'#ffe5bc',.91)
        else p.rect(px,py,1+2*j,1,i%3?'#a8f4ff':'#ffc677')
      }
      // Light from a storm just below the translucent cloud tops.
      for(let i=0;i<3;i++){
        const strobe=sin(t*.95+2.08*i)**44
        if(strobe<.04)continue
        c.globalAlpha=.32*strobe*(1-reveal)
        p.glow(m.u(.62+.11*i+.02*sin(t*.75)),m.v(.83-.17*i),44,'#88dbffbd')
      }
      c.restore()
    },
    orbitStarlight(){
      const {p,c,t,pan,change:q,reveal}=this
      c.save()
      c.globalAlpha=1-reveal
      for(let i=0;i<(this.low?22:79);i++){
        const x=mod(851*hash(i+67)-t*(1+hash(i+55)*5)-pan*.057,802)-80
        const y=mod(hash(i+23)*347+t*1.8,320)-19
        if(q<.5&&y>126||q>=.5&&x>380)continue
        const power=.5+.4*sin(t*2+i)
        if(i%8===0)this.glint(x,y,5+hash(i)*8,'#efccff',power)
        else p.rect(x,y,.5+hash(i),.6+hash(i+19),'#e5fbffca')
      }
      if(!this.low)for(let i=0;i<3;i++){
        const part=mod(t+3*i,8.9)*.77
        if(part>1)continue
        const x=740-812*part,y=11+143*part+46*i
        c.globalAlpha=(1-reveal)*sin(PI*part)*.78
        p.poly([x,y,x+94,y-17,x+9,y-3],p.grad(x,y,x+94,y-17,'#ffffff','#9effff39','#c294ff00'))
        this.glint(x,y,12,'#b7fbff')
      }
      c.restore()
    },
    portal(){
      const {c,p,img,t,flight:{gate:g,warp}}=this
      const {x,y,r,alpha,spin,roll,yaw,tilt}=g
      c.save();c.globalAlpha=alpha
      c.translate(x,y)
      c.transform(cos(yaw),0,sin(yaw)*sin(tilt),cos(tilt),0,0)
      c.scale(r/128,r/128)
      // The back rim recedes as the flight bends around to face the gate.
      if(yaw>.038){
        c.save()
        c.translate(-15*sin(yaw),13*sin(tilt));c.rotate(spin)
        c.drawImage(img.relay,-127,-127,254,254)
        p.circle(0,0,94,'#19163fc9',54)
        for(let i=0;i<32;i++){
          c.rotate(tau/32)
          p.rect(112,-3,7,6,i%4?'#616492':'#63dfff')
        }
        c.restore()
      }
      c.save();c.rotate(spin)
      c.drawImage(img.relay,-128,-128,256,256)
      c.restore()
      // Independent induction rotor and its inner ring of chasing lamps.
      p.circle(0,0,66,'#151437',5)
      p.circle(0,0,68,'#72faff',1.2)
      c.save();c.rotate(roll)
      for(let i=0;i<48;i++){
        c.rotate(tau/48)
        p.rect(64,-3,3,6,i%6?'#3973af':'#ffd569')
        if(i%6===0){
          p.poly([60,-2,63,-4,67,-4,67,4,63,4,60,2],'#14194b')
          p.rect(61,-2,3,4,'#ffdc91')
        }else p.rect(64,-3,1.6,3.8,'#adfaff')
      }
      c.restore()
      for(let i=0;i<8;i++){
        const a=i*tau/8+spin,k=.47+.39*sin(t*3-i*1.58)
        this.glint(112*cos(a),112*sin(a),15+warp*7,'#ffe6a0',k)
        this.glint(71*cos(a+.36),71*sin(a+.36),11+warp*9,'#75fcff',1-k*.48)
      }
      if(warp>0){
        c.globalAlpha*=warp
        p.circle(0,0,61,'#9fffff',1.65)
        p.circle(0,0,61,'#76eaff46',10)
      }
      c.restore()
    }
  })
})(globalThis.Riot)

;((R)=>{
  const {World,hash,smooth,mod,fade,tau}=R
  const {sin,cos,max,min,abs,PI}=Math
  // Anchors are measured in the art's own UV space. They double as socket
  // positions on the textured meshes. The rotating aerial is a separate part.
  const engines={
    crown:[[.023,.46],[.023,.585],[.023,.71],[.023,.835]],
    shuttle:[[.048,.474],[.048,.673]],
    racer:[[.055,.53]]
  }
  const dish={u:.296,v:.337,min:.279,max:.344}
  Object.assign(R,{engines,dish})
  Object.assign(World.prototype,{
    orbitBody(item){
      const {p,c,t}=this
      const {key,x,y,width:w,height:h,alpha,rotation,bank,spin,crystal}=item
      c.save();c.globalAlpha=alpha;c.translate(x,y)
      if(!key){
        c.rotate(spin)
        this.tile(crystal?'crystal':'stone',0,0,w)
        if(crystal&&w>26)this.glint(.205*w,-.27*w,.33*w,'#81f7ff',.5+.48*sin(3*t+item.i))
        c.restore()
        return
      }
      c.rotate(rotation);c.scale(1,cos(bank))
      const nozzles=engines[key]
      if(nozzles){
        for(const [u,v] of nozzles){
          const X=(u-.5)*w,Y=(v-.5)*h
          const reach=w*(key==='racer'?.97:key==='shuttle'?.52:.26)
          this.thruster(X,Y,reach*(1+.075*sin(21*t+v*46)),key==='shuttle'?'#ff925c':'#58ddff')
          if(this.low)continue
          for(let i=0;i<6;i++){
            const a=mod(t*1.68+i/6+v*1.44,1),l=reach*a
            c.globalAlpha=alpha*.73*(1-a)
            p.rect(X-l,Y+5*a*sin(i*23+v*39),2+4*a,.71,'#f7ffff')
          }
          c.globalAlpha=alpha
        }
      }
      if(key==='crown'){
        // Separate the tracking dish at its base and motor it independently
        // from the keel. The skyline has an empty gutter on both sides.
        const img=this.img.crown
        const paint=(u,v,U,V)=>c.drawImage(img,u*img.width,v*img.height,(U-u)*img.width,(V-v)*img.height,
          (u-.5)*w,(v-.5)*h,(U-u)*w,(V-v)*h)
        paint(0,dish.v,1,1)
        paint(0,0,dish.min,dish.v)
        paint(dish.max,0,1,dish.v)
        c.save()
        const X=(dish.u-.5)*w,Y=(dish.v-.5)*h
        c.translate(X,Y);c.rotate(.32*sin(t*1.29));c.translate(-X,-Y)
        paint(dish.min,0,dish.max,dish.v)
        c.restore()
        // A pair of docking beacons and a window glint traveling along the hull.
        this.glint(-w*.294,-h*.475,10,'#ff6381',max(0,cos(4*t))**5)
        this.glint(w*.253,-h*.173,8,'#ffad64',max(0,sin(4*t))**5)
        const k=mod(.22*t,1)
        this.glint((k-.51)*w*.79,h*.074,14,'#ffe093',.7*sin(PI*k))
      }else{
        this.tile(key,0,0,w)
        if(key==='satellite'){
          this.glint(25*sin(1.4*t),3,15,'#8bfdff',.61+.35*cos(t*3))
        }
      }
      if(nozzles)for(const [u,v] of nozzles)
        this.glint((u-.5)*w,(v-.5)*h,w*.091,key==='shuttle'?'#ffbc76':'#8ffbff',.66+.19*sin(t*26+v))
      c.restore()
    },
    landingPad(){
      const {c,p,img,flight:{deck:{far,near},warp},floor:f,t,reveal}=this
      // Perspective-correct scanlines. The top and front edge are projections
      // of the same four corners used in the WebGL mesh at any wall or zoom.
      const h=near.y-far.y
      const {keel}=img
      let mirror=this.cache.get('deckMirror')
      if(!mirror){
        const canvas=document.createElement('canvas')
        canvas.width=384;canvas.height=216
        mirror=canvas.getContext('2d',{alpha:false})
        this.cache.set('deckMirror',mirror)
      }
      mirror.drawImage(c.canvas,0,0,384,216)
      c.save()
      p.rect(0,near.y-1,640,104,'#080729')
      const [id,sx,sy,sw,sh]=R.tiles.deck7
      c.drawImage(img[id],sx,sy+.57*sh,sw,.41*sh,near.x-near.w*.5,near.y-1,near.w,42*f.zoom)
      const strip=48,dy=h/strip
      const v=q=>near.w*q/(far.w+(near.w-far.w)*q)
      for(let i=0;i<strip;i++){
        const m=(i+.5)/strip,a=v(i/strip),b=v((i+1)/strip)
        const x=far.x+(near.x-far.x)*m,w=far.w+(near.w-far.w)*m
        c.drawImage(keel,0,a*keel.height,keel.width,(b-a)*keel.height,x-w*.5,far.y+i*dy,w,dy+.56)
      }
      p.rect(0,far.y,640,h,p.grad(0,far.y,0,near.y,'#110b355c','#07092b18','#08113334','#07062c50'))
      c.save()
      c.beginPath();c.rect(0,far.y+h*.18,640,h*.54);c.clip()
      c.translate(0,near.y);c.scale(1,-1)
      c.globalAlpha=.215
      c.drawImage(mirror.canvas,0,26,384,132,0,0,640,h)
      c.restore()
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.47
      const light='rgba('+Math.round(107+148*reveal+36*warp)+','+Math.round(161-48*reveal-75*warp)+','+Math.round(254-194*reveal)+',.42)'
      p.rect(0,far.y,640,h,p.grad(0,far.y,0,near.y,light,'#15002f10','#08062e10',light))
      c.restore()
      // Project changing light onto the brushed metal, clipped below the rails.
      const u=this.change<.5?this.flight.home.u(.822):594+(this.flight.hole.x-594)*reveal
      c.beginPath();c.rect(0,far.y+1,640,h-1);c.clip()
      c.globalCompositeOperation='lighter';c.globalAlpha=.25
      c.translate(0,f.y);c.scale(1,.32)
      p.glow(u,0,119,'#fff0c2b7')
      c.globalAlpha*=reveal
      p.glow(u,0,124,'#ff6021e1')
      c.globalAlpha=.25
      p.glow(this.flight.gate.x,0,126*(.6+warp),'#3ad7fc9a')
      c.restore()
    },
    // The deck lights are tied to the simulation, including hit stop. The
    // projected footprint follows the physical deck instead of the sky lens.
    padLights(){
      const {c,p,t,flight:{deck:{far,near},warp},scene,pulse,floor:f}=this
      c.save()
      const elapsed=(this.g.tick-scene.hitAt)/60
      for(const d of [-1,1]){
        const x=f.left+d*217*f.zoom,y=far.y-3
        // Two sliding clamps uncover the induction lamps as the turbine
        // spins up. The lift, colour and kickback follow the fight clock.
        const open=warp*10+(this.low?0:pulse*3)
        c.save();c.translate(x,y);c.scale(f.zoom,f.zoom)
        p.poly([-29,8,-19,-4,19,-4,29,8],'#080d2d')
        p.poly([-25,6,-16,-3,16,-3,25,6],'#7083a6')
        p.rect(-20,3,40,4,'#141636')
        p.rect(-17,3,34,1,'#b4b6d9')
        for(const side of [-1,1]){
          const j=side*14
          p.rect(j-2.5,-open-4,5,9+open,'#141a38')
          p.rect(j-1.5,-open-4,2.9,7+open,'#8992bd')
          p.rect(j,-open-4,1,7+open,'#e9f4ff')
          p.rect(side*21-1.5,2,3,2,'#ffb046')
          p.rect(side*21-1,5,2,.8,'#a5e6ff')
        }
        c.translate(0,-open)
        p.poly([-21,1,-17,-8,-13,-10,14,-10,18,-8,21,1],'#080a31')
        p.poly([-18,-1,-16,-7,-12,-9,13,-9,16,-7,18,-1],'#6974a0')
        p.rect(-13,-9,26,1.3,'#d1dcff')
        p.rect(-14,-7,28,6,'#182449')
        p.rect(-12,-6,24,3,'#60ddff')
        p.rect(-11,-6,22,1.4,'#ebffff')
        const span=3+open*.48
        for(const s of [-1,1]){
          p.rect(s*(span+2)-2,-7,4,6,'#25405a')
          p.rect(s*(span+2)-1,-7,2,6,'#dba76a')
        }
        p.glow(0,-5,21+13*warp+11*pulse,'#41ecffbd')
        if(warp>.01&&!this.low){
          this.cone(0,-5,10,0,-51,1,'#62ffff',warp*.65)
          p.glow(0,-4,8,'#f3ffffb5')
        }
        c.restore()
        if(!this.low){
          const at=mod(t*.19,1),u=f.left+d*at*510*f.zoom
          p.rect(u-10,far.y+2,20,1.25,'#8ef9ff')
          p.rect(u-4,far.y+2,8,.85,'#fffef6')
          p.glow(u,far.y+2,13,'#85f3ffad')
          if(elapsed>=0&&elapsed<.54){
            const x=f.x+scene.pan*320+d*elapsed*462
            c.globalAlpha=.81*(1-elapsed/.54)
            p.glow(x,near.y-12,49,'#76eaffae')
            p.glow(x,far.y+7,29,'#a591ffb7')
            c.globalAlpha=1
          }
        }
      }
      c.restore()
    }
  })
})(globalThis.Riot)
