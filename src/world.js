// Shared 2.5D set renderer. The floor uses the very same transform as the
// combatants. The other planes sample a fraction of that camera displacement.
'use strict'
;((R)=>{
  // Kept for the historical A/B player in demos/orbit.html only.
  R.archivePaths=paths=>{
    for(const id of ['dustlane','pelagos','crown','relay','tempest','keel','passage'])paths[id]='orbit/'+id+'.webp'
    for(const id of ['skywhale','flukes','shark','fox','tide','reefDance','abyssDance','visitors','crew'])paths[id]='creatures/'+id+'.png'
    R.places.forEach(name=>paths[name]='world/'+name+'.webp')
    R.stages.forEach((_,i)=>paths['stage'+i]='stages/'+i+'.webp')
  }
  const {fade,clamp,hash,tiles,shifts}=R
  const {sin,cos,abs,min,max,PI}=Math,tau=2*PI
  const mod=(n,size)=>(n%size+size)%size
  const smooth=(from,to,x)=>{
    const a=fade((x-from)/(to-from))
    return a*a*(3-2*a)
  }
  const mix=(a,b,t)=>a+(b-a)*t
  // The animated picker and the sightseeing mode share the match renderer.
  // Neither has access to player state, match RNG, or the discovery log.
  function viewStage(stage,seconds,age=seconds,secret=-1,steady=false){
    const scene=new R.Scene(stage),tick=Math.floor(seconds*60)
    scene.age=age
    if(seconds>=R.encoreAt)scene.encore=R.encoreAt*60
    if(secret>=0){scene.secret=tick-secret*60;scene.best=9}
    return {tick,scene,stage,shake:0,camera:{
      x:480+(steady?0:117*sin(seconds*.35)),
      zoom:steady?1:.95+.044*cos(seconds*.4),y:0
    }}
  }
  const stages=['sunset','moon','neon','titan','express','hadal','furnace','orbit']
  class World{
    constructor(paint){
      this.p=paint;this.c=paint.c;this.img=paint.img
      this.cache=new Map()
    }
    draw(g){
      const {c,p}=this,{tick,stage:s,camera:m,scene}=g
      this.g=g;this.s=s;this.scene=scene
      const low=p.lowFX
      this.low=low
      this.motion=low?.28:1
      this.sec=tick/60;this.t=this.sec*this.motion;this.age=scene.age
      const [start,end]=shifts[s]
      this.change=smooth(start,end,scene.age)
      this.travel=(scene.entered===null?this.age-R.crossing[s]:(tick-scene.entered)/60)*this.motion
      this.finale=smooth(end+5,end+12,scene.age)
      this.late=scene.encore===null?0:(tick-scene.encore)/60
      this.reveal=smooth(0,4,this.late)
      this.egg=(tick-scene.secret)/60
      this.pulse=low?0:scene.pulse
      this.afterKO=(tick-scene.koAt)/60
      this.boost=(tick-scene.superAt)/60
      this.z=m.zoom;this.dx=m.x-480
      const shake=low?0:g.shake
      const x=320+sin(tick*3.2)*shake,t=this.t
      const lift=s<4||low?0:[
        1.3*sin(t*3.85)+.48*sin(t*13.6),
        2.55*sin(t*1.81)+.63*sin(t*4.4),
        1.13*sin(t*7.82)+.65*sin(t*19),
        1.85*sin(t*2.08)+this.warp()*sin(t*24)*1.4
      ][s-4]
      const y=304+m.y+sin(tick*1.75)*shake*.75+lift
      this.floor={x,y,left:x-this.dx*m.zoom,zoom:m.zoom}
      // Parallax follows the camera track, not the edge correction that
      // keeps a zoomed-out fighting plane inside the arena.
      this.pan=((m.track??m.x)-480)*(low?.38:1)
      this.air=m.y*(low?.38:1)
      c.save();c.imageSmoothingEnabled=false
      if(s===7)this.flight=R.flightPlan(this)
      if(s===7&&p.renderer&&p.renderer!=='classic')this.orbitFrame()
      else this[stages[s]]()
      // Keep dark silhouettes distinct even in the sky and molten-metal sets.
      const wash=['#1f0b3e22','#12133917','#1008341c','#061c442c','#170f4b35','#060e3421','#230c2d2f','#09063018'][s]
      p.rect(0,0,640,360,p.grad(0,0,0,360,'#0607224a',wash,wash,'#09072557'))
      p.rect(0,309,640,51,p.grad(0,309,0,360,'#04011c00','#04011ca3'))
      if(s===7&&g.teams){
        // Keep silhouettes legible as the bright disk or the fleet sweeps
        // behind them. The same falloff is used for both renderers.
        for(let side=0;side<2;side++){
          const f=g.point(side),z=m.zoom
          p.glow(x+(f.x-m.x)*z,y-(f.y+66*f.def.scale)*z,126*z,'#07062e62')
        }
      }
      c.restore()
      return this.floor
    }
    orbitFrame(){
      const {p,c}=this
      let gpu
      if(!this.gpuError){
        try{
          if(!this.gpu)this.gpu=new R.Orbit(this.img)
          gpu=this.gpu.render(this)
        }catch(err){
          this.gpuError=err.message
          console.warn('Orbit Break is using the painted scenery.',err.message)
        }
      }
      this.fallback=!gpu
      if(!gpu){this.orbit();return}
      const split=p.renderer==='split'
      if(split)this.orbit()
      c.save()
      if(split){
        c.beginPath();c.rect(320,0,320,360);c.clip()
      }
      c.drawImage(gpu,0,0,640,360)
      this.orbitLift()
      this.rescue()
      this.padLights()
      c.restore()
      if(split){
        p.rect(319,0,2,360,'#fff6e6')
        p.bar(236,250,75,16,'#100929dd')
        p.bar(325,250,75,16,'#100929dd')
        p.label('CANVAS',276,258,9.5,R.cream,'center')
        p.label('WEBGL 2',365,258,9.5,R.aqua,'center')
      }
    }
    front(){
      if(this.low)return
      const {p,c,t,s}=this
      c.save()
      if(s<4)this.weather(true)
      else if(s===5)this.bubbles(17,1.4,true)
      else if(s===6)this.cinders(19,1.7)
      else if(s===4){
        for(let i=0;i<18;i++){
          const x=mod(hash(i)*800-420*t,800)-100,y=226+hash(i+27)*130
          c.globalAlpha=.16*fade((y-225)/65)
          p.rect(x,y,16+hash(i+89)*54,.8,'#fffdeb')
        }
      }
      c.restore()
    }
    warp(){return smooth(.18,.49,this.change)*(1-smooth(.67,.94,this.change))}
    // All sprite sizes are widths, with a normalized, articulated pivot.
    tile(id,x,y,w,angle=0,alpha=1,dir=1,ax=.5,ay=.5,sy=1){
      if(alpha<=0||w<=0)return
      const [key,sx,sy0,sw,sh]=tiles[id],c=this.c,h=w*sh/sw*sy
      if(x< -w-abs(h)||x>640+w+abs(h)||y< -w-abs(h)||y>360+w+abs(h))return
      c.save();c.globalAlpha*=min(alpha,1)
      c.translate(x,y)
      if(angle)c.rotate(angle)
      if(dir!==1)c.scale(dir,1)
      if(!this.animatedTile(id,w,h,ax,ay)){
        c.drawImage(this.img[key],sx,sy0,sw,sh,-w*ax,-h*ay,w,h)
        if(h>0&&w>=8)this.parts(id,w,h,ax,ay)
      }
      c.restore()
    }
    // Return an image-space transform expressed in the art director's 872 x
    // 436 layout grid. Cutouts retain subpixel alignment at the 2x display size.
    map(w,depth,y=0,h=w*.5,offset=0){
      const x=320-w/2-this.pan*depth+offset
      return {x,y,w,h,u:q=>x+w*q,v:q=>y+h*q,X:q=>x+w*q/872,Y:q=>y+h*q/436}
    }
    plate(key,m,alpha=1){
      if(alpha<=0)return
      const c=this.c
      c.save();c.globalAlpha*=fade(alpha)
      c.drawImage(this.img[key],m.x,m.y,m.w,m.h)
      c.restore()
    }
    // Distant plates shift gently as the route advances. Keep a sufficient
    // margin on all sides, even during a jump at the very edge of the arena.
    vistaMap(drift,dy,depth,w){
      const h=w*.5
      const x=clamp(drift,-(w-645)/2+abs(this.pan*depth),(w-645)/2-abs(this.pan*depth))
      return this.map(w,depth,clamp(-14+dy+this.air*.17,362-h,-1),h,x)
    }
    vista(key,drift=0,dy=0,depth=.16,w=826,alpha=1){
      const m=this.vistaMap(drift,dy,depth,w)
      this.plate(key,m,alpha)
      return m
    }
    // Alpha stencils separate existing landmarks from the clean new plates.
    // Rasterized once, never read back from the GPU in the animation loop.
    mask(id,key,polygons,holes=[]){
      if(this.cache.has(id))return this.cache.get(id)
      const img=this.img[key],canvas=document.createElement('canvas')
      canvas.width=img.width;canvas.height=img.height
      const c=canvas.getContext('2d')
      c.scale(img.width/872,img.height/436)
      c.drawImage(img,0,0,872,436)
      const cut=(shape)=>{
        c.beginPath();c.moveTo(shape[0],shape[1])
        for(let i=2;i<shape.length;i+=2)c.lineTo(shape[i],shape[i+1])
        c.closePath();c.fill()
      }
      c.globalCompositeOperation='destination-out'
      for(const poly of holes)cut(poly)
      const layer=document.createElement('canvas')
      layer.width=canvas.width;layer.height=canvas.height
      // Clip the composite as a union, including overlaps with opposite windings.
      const lc=layer.getContext('2d')
      lc.scale(img.width/872,img.height/436)
      for(const path of polygons){
        lc.save();lc.beginPath();lc.moveTo(path[0],path[1])
        for(let i=2;i<path.length;i+=2)lc.lineTo(path[i],path[i+1])
        lc.closePath();lc.clip();lc.drawImage(canvas,0,0,872,436);lc.restore()
      }
      this.cache.set(id,layer)
      return layer
    }
    landMap(anchor){
      const {left,y,zoom}=this.floor
      const w=988*zoom,h=436*zoom
      return {x:left-w/2,y:y-anchor*h/436,w,h,anchor,u:q=>left-w/2+w*q,v:q=>y-anchor*h/436+h*q,
        X:q=>left-w/2+q*w/872,Y:q=>y+(q-anchor)*h/436}
    }
    land(key,m,edge,alpha=1){
      const {c}=this,img=this.img[key],y=m.Y(edge)
      c.save();c.globalAlpha*=alpha
      // The art below the contact line is shallow on two plates. Keep its
      // perspective fixed, including during the lens's return after landing.
      const seam=m.Y(m.anchor),sy=img.height/436
      const below=max(436-m.anchor,58)*this.z
      c.drawImage(img,0,edge*sy,img.width,(m.anchor-edge)*sy,m.x,y,m.w,seam-y+.3)
      c.drawImage(img,0,m.anchor*sy,img.width,(436-m.anchor)*sy,m.x,seam,m.w,below)
      if(seam+below<361)c.drawImage(img,0,img.height-2,img.width,2,m.x,seam+below-.5,m.w,362-seam-below)
      c.restore()
    }
    // Desaturated shafts of light. These four-sided beams translate and
    // swing independently of the emitter, e.g. the patrol and the lift.
    cone(x,y,w,endX,endY,b,color,opacity=1){
      const {p,c}=this
      c.save();c.globalAlpha*=fade(opacity)
      p.poly([x-w,y,x+w,y,endX+b,endY,endX-b,endY],p.grad(x,y,endX,endY,color+'9c',color+'26',color+'00'))
      c.restore()
    }
    glint(x,y,r,color,brightness=1){
      // Coordinates may be in a moving object's local coordinate system.
      if(brightness<=0)return
      const {c,p}=this
      c.save();c.globalAlpha*=fade(brightness)
      p.glow(x,y,r,color+'b7')
      p.rect(x-r*.45,y-.55,r*.9,1.1,color);p.rect(x-.6,y-r*.33,1.2,r*.66,'#fffdec')
      c.restore()
    }
    // Waterfall streaks, drifting foam droplets and spray at the foot of each
    // stream. Heights and speeds follow each band's distance to the camera.
    falls(map,streams,strength=1,color='#c9faff'){
      const {c,p,t}=this
      c.save()
      for(const [u,v,b,d,lean=0] of streams){
        const x=map.u(u),y=map.v(v),w=b*map.w,h=d*map.h
        if(x+w<0||x>640)continue
        const count=min(38,Math.floor(8+w*.55))
        c.globalAlpha=.4*strength
        for(let i=0;i<count;i++){
          const u=mod(hash(i+.8)+t*(.59+hash(i+91)*.6),1),width=hash(i+38)*1.5+.4
          const xx=x+hash(i)*w+u*lean*map.w,yy=y+u*u*h
          const len=min(1+u*11,h-(yy-y))
          p.rect(xx,yy,width,len,i%4?color:'#ffffff')
        }
        c.globalAlpha=strength*.52
        p.glow(x+w/2+lean*map.w,y+h,w*.49+10+3*sin(t*4),color+'bf')
        for(let i=0;i<9;i++){
          const a=mod(t*.93+hash(i+811),1)
          c.globalAlpha=(1-a)*.41*strength
          p.circle(x+hash(i)*w+lean*map.w+sin(i*21)*a*9,y+h-11*a,1.1+hash(i+11)*3,color,0,.62)
        }
      }
      c.restore()
    }
    // A depth-dependent current displaces narrow bands of reflection. It
    // samples the artwork, so a change of skyline also changes the water.
    surface(img,m,top,bot,to,alpha=1){
      const {c,t}=this,from=m.Y(top),h=to-from
      if(h<=0)return
      const sy=img.height/436
      c.save();c.globalAlpha*=alpha
      for(let i=0;i<h;){
        const y=i/h,dh=min(h-i,1.5+Math.floor(y*2.1))
        const offset=(sin(i*.58+t*3)+1.3*cos(i*.43-t*2.8))*(.33+1.9*y)
        const sample=top+(bot-top)*(y+.016*sin(t*2+y*18))
        c.drawImage(img,0,sample*sy,img.width,max(1,dh*sy*(bot-top)/h),m.x+offset,from+i,m.w,dh+.4)
        i+=dh
      }
      c.restore()
    }
    ripples(top,bottom,num,col,velocity=10){
      const {c,t,p}=this
      c.save()
      for(let i=0;i<num;i++){
        const d=hash(i),x=mod(hash(i+314)*700+t*velocity*(d+.2)-this.pan*d*.34,700)-30
        c.globalAlpha=.09+.53*(.5+.5*sin(t*4+hash(i+74)*16))
        p.rect(x,top+(bottom-top)*d,1+hash(i+458)*(d+.4)*10,.55+d*.54,col)
      }
      c.restore()
    }
    // A spark has a launch vector, drag, gravity and a short incandescent trail.
    burst(x,y,time,size,color,n=24,gravity=50){
      if(time<0||time>=1.8)return
      const {c,p}=this,d=1-Math.exp(-2*time)
      c.save();c.globalAlpha*=fade((1.66-time)*1.3)
      if(time<.4)p.glow(x,y,34*(1-time/.4),color+'df')
      for(let i=0;i<n;i++){
        const a=tau*i/n+hash(i+43)*.16,r=size*(.42+.67*hash(i))
        const x1=x+cos(a)*r*d,y1=y+sin(a)*r*d+time*time*gravity*.5
        const dt=max(0,time-.09),v=1-Math.exp(-2*dt)
        p.poly([x+cos(a)*r*v,y+sin(a)*r*v+dt*dt*gravity*.5,x1,y1],color,1.25)
        if(i%3)p.rect(x1-.65,y1-.65,1.3,1.3,'#fffdee')
      }
      c.restore()
    }
  }
  Object.assign(R,{World,viewStage,mod,smooth,mix,tau})
})(globalThis.Riot)
