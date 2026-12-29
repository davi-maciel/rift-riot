'use strict'
;((R)=>{
  const ink='#080821',cream='#fff7dd',gold='#ffce29',aqua='#49edff',pink='#ff4862'
  const teams=[aqua,pink]
  const {fighters,clamp,stages}=R
  const tau=2*Math.PI
  const floatHeight=[5,6,8,9,8,6,5,4,4]
  // The four atlases share native pixel units but have different pivots.
  // Keep the crop identical for the body, light mask, TV feed and replays.
  function cell(id,pose){
    if(pose>=65){
      const [sx,sy,w,h,px,py]=R.atlas[id][pose-65]
      return {image:'motion'+id,sx,sy,w,h,px,py}
    }
    if(pose>=R.walkFirst){
      const k=pose-R.walkFirst
      return {image:'walk'+id,sx:k%4*200,sy:(k>>2)*164,w:200,h:164,px:100,py:158}
    }
    if(pose>=R.idleFirst){
      const k=pose-R.idleFirst
      return {image:'stance'+id,sx:k%3*184,sy:Math.floor(k/3)*164,w:184,h:164,px:92,py:158+(id===6?floatHeight[k]:0)}
    }
    return {image:'sprite'+id,sx:pose%8*256,sy:Math.floor(pose/8)*192,w:256,h:192,px:110,py:181}
  }
  R.cell=cell
  const drawing=(f,g)=>R.drawing?.(f,g)??{pose:R.pose(f,g),x:0,y:0,scale:1}
  const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453123;return v-Math.floor(v)}
  const fade=(v)=>clamp(v,0,1)
  class Paint{
    constructor(c,images){
      this.c=c;this.img=images
      this.zones=[];this.lowFX=false
    }
    begin(tick){
      this.now=tick;this.zones.length=0
      const c=this.c
      c.setTransform(c.canvas.width/640,0,0,c.canvas.height/360,0,0)
      c.globalAlpha=1;c.globalCompositeOperation='source-over'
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
    // Font metrics are fixed in game coordinates at every display density.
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
      const r=cell(id,pose),{image,sx,sy,w,h,px,py}=r
      if(tint&&this.img.tintCel)c.drawImage(this.img.tintCel(r,id,pose,tint),-px,-py,w,h)
      else c.drawImage(this.img[(tint||'')+image],sx,sy,w,h,-px,-py,w,h)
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
    // The body of a flame stream can fill the entire reach of the move.
    // Keep silhouettes above it. Only the contact cels break the outline.
    behind(f){
      const a=f.action
      return a&&(a.m.type==='beam'||a.group&&!a.m.drive)
    }
    actor(f,g){
      const c=this.c,{color}=f.def,d=drawing(f,g),k=d.pose
      const scale=f.def.scale*d.scale,ax=f.x+f.dir*d.x,ay=-f.y+d.y
      const alpha=f.role==='assist'?.96:1
      for(let i=f.shadow.length-1;i>=0;i--){
        const s=f.shadow[i]
        this.sprite(f.id,s.pose,s.x,-s.y,s.dir,f.def.scale*(s.scale||1),.3-i*.065,'echo')
      }
      if(f.inv>2&&!f.flight&&!f.action?.group&&g.tick%4<2)this.sprite(f.id,k,ax,ay-1,f.dir,scale*1.025,.76,'white')
      this.sprite(f.id,k,ax,ay,f.dir,scale,alpha,f.side&&f.id===g.point(0).id?'alt':null)
      if((k>=R.idleFirst&&k<R.walkFirst)||(k>=R.restFirst&&k<R.restFirst+R.restCount))this.gesture(f.id,R.restTime?.(f,g)??R.idleTime(g),f.side,ax,ay,f.dir,scale)
      if(f.flash>0)this.sprite(f.id,k,ax,ay,f.dir,scale,Math.min(.61,f.flash*.12),'white')
      if(f.role==='assist'&&!f.flight){
        const x=f.x,y=-f.y-f.def.height-10
        this.bar(x-18,y-6,35,12,ink,4)
        this.label('ASSIST',x,y,8,teams[f.side],'center')
      }
      if(!this.behind(f))this.moveFX(f,g)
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
      this.text(tag,x(237),15,9,col,side?'left':'right','Tech',0,2.5,108)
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
      if(g.training||g.clock<0)this.text('∞',320,25,38,cream,'center','Arial',.07)
      else this.big(String(Math.ceil(g.clock/60)).padStart(2,'0'),320,27,28,g.clock<600?pink:cream,'center',2,46)
      this.label(g.training?'LAB':'TIME',320,46,7.8,gold,'center')
    }
    lettering(word,col){
      this.big(word,0,3,62,ink,'center',8,357)
      this.big(word,0,-3,62,this.grad(0,-24,0,24,cream,col),'center',5,357)
    }
    prepareCalls(){
      // The first knockout often leads straight into the stage finale.
      // Stroking oversized italic glyphs anew at every zoom step can stall
      // that handoff. Keep the type at the maximum HUD density. The banner,
      // stage subtitle, angle, fade and zoom are still animated on screen.
      this.calls=new Map()
      for(const [word,col] of [['Ready?',aqua],['Fight!',gold],['Down!',pink],['K.O.!',pink],['Time up!',pink]]){
        const sheet=document.createElement('canvas')
        const c=sheet.getContext('2d')
        c.font='62px ImpactFace, sans-serif'
        const w=Math.ceil(Math.min(357,c.measureText(word.toUpperCase()).width)/2)+16
        sheet.width=8*w;sheet.height=352
        c.scale(4,4);c.translate(w,52);c.lineJoin='round'
        new Paint(c,this.img).lettering(word,col)
        this.calls.set(word,{col,sheet,w})
      }
    }
    shout(word,sub,t,col=gold){
      const c=this.c
      c.save();c.translate(320,175);c.rotate(-.08)
      const zoom=1+Math.max(0,9-t)*.1
      c.scale(zoom,zoom);c.globalAlpha=fade(t/4)
      this.poly([-235,-15,230,-32,144,-12,212,15,-222,24,-141,5],ink+'e6')
      this.bar(-135,27,257,4,pink,4)
      const call=this.calls?.get(word)
      if(call&&call.col===col){
        c.imageSmoothingEnabled=true
        c.drawImage(call.sheet,-call.w,-52,call.w*2,88)
      }else this.lettering(word,col)
      if(sub){this.bar(-80,34,160,17,ink,6);this.label(sub,2,43,11,cream,'center')}
      c.restore()
    }
    raster(key,w=640,h=360){
      if(!this[key]){
        const canvas=document.createElement('canvas')
        canvas.width=w;canvas.height=h
        // Keep the same nearest-neighbour sampling on both upload planes
        // even when a debugger or proof capture reads back several frames.
        this[key]=canvas.getContext('2d',{willReadFrequently:false})
      }
      const c=this[key]
      c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=false
      c.clearRect(0,0,w,h)
      return c
    }
    cutin(g){
      const display=this.c,{id,left,m,side}=g.cinema,f=fighters[id],team=m.cost===3
      const elapsed=(team?57:36)-left
      const c=this.c=this.raster('bannerLayer')
      this.rect(0,0,640,360,'#06051dbe')
      this.streaks(g.tick,310,160,f.color+'8b')
      c.save()
      c.translate(Math.round((side?-1:1)*-220*(1-fade(elapsed/6))**2),0)
      this.poly([0,81,640,36,640,262,0,304],cream);c.clip()
      this.rect(0,0,640,360,f.color)
      for(let i=0;i<79;i++){
        const x=(hash(i)*820+g.tick*16)%820-180,y=hash(i+45)*250+39
        this.poly([x,y,x+hash(i+17)*185+13,y-12,x+9,y+1+i%6],i%3?ink+'ad':cream)
      }
      const ids=team?g.teams[side].units.filter(u=>u.hp>0).map(u=>u.id):[id]
      // Register by the eyes, so small and tall features share the same
      // opening between the slash, move name and group title.
      const eye=[.42,.47,.23,.425,.235,.38,.318,.25]
      ids.forEach((id,i)=>{
        const w=team?640/ids.length+37:405
        const l=(team?i*640/ids.length-18:side?244:-10)+(side?-1:1)*(elapsed-12)*.25
        c.save();this.poly([l+44,0,l+w+50,0,l+w-44,360,l-50,360],ink);c.clip()
        const width=Math.round(w+36)
        const top=(team?164-i*10:side?135:152)-eye[id]*width
        c.translate(Math.round(l-18)+(side?width:0),Math.round(top))
        c.scale(side?-1:1,1)
        c.drawImage(this.img.cutin,id%4*216,(id>>2)*216,216,216,0,0,width,width)
        c.restore()
      })
      c.restore()
      this.c=display
      display.save();display.globalAlpha=fade((elapsed+1)/4)*fade(left/5)
      display.imageSmoothingEnabled=false;display.drawImage(c.canvas,0,0,640,360)
      if(team)ids.forEach((id,i)=>{
        const fighter=fighters[id],x=640*(i+.5)/ids.length
        this.bar(x-94,88-i*14,183,22,ink,6)
        this.big(R.moves[fighter.hyper].name,x,100-i*14,17,fighter.color,'center',2,174)
      })
      const width=team?184:Math.min(340,36+17*m.name.length)
      const l=side?0:640-width
      this.bar(l-13,223,width+19,49,ink,15)
      this.bar(l-14,272,width+19,4,f.color,2)
      this.bar(side?17:451,200,164,22,ink,7)
      this.big(m.name,side?17:621,251,40,cream,side?'left':'right',3,width-20)
      this.big(team?'TEAM HYPER  /  LV '+ids.length:f.name+'  /  LV 1',side?27:609,212,15,gold,side?'left':'right',0,151)
      display.restore()
    }
    fight(g,labels=['1P','CPU']){
      const display=this.c,t=g.tick,cam=g.camera
      if(!this.world&&R.Sets?.cinema)this.world=new R.World(this)
      const lit=this.world?.plan?.(g)
      const floor=lit||this.backdrop(g)
      // Snap the entire action layer once, after applying the camera. Every
      // combat pixel lands on the same grid, including on fractional zoom.
      const plane=this.c=this.raster('actionLayer')
      const superActive=g.cast().some(f=>f.action?.m.cost&&R.active(f.action))
      if(superActive){
        const base=lit?this.renderer==='split'?320:0:640
        if(base)this.rect(0,0,base,360,'#100735ad')
        if(base<640)this.rect(base,0,640-base,360,'#10073573')
        this.streaks(t,320,178,'#9fcaff65')
      }
      // Rasterize in native units first. Fractional transforms on fillRect
      // would blend neighboring columns of fire and put seams in the ice.
      const {zoom}=cam,wide=zoom<.9999
      // At half zoom the camera sees 160 units beyond each edge of the
      // ring. Reserve the same overscan for the ink and its lighting mask
      // or an arriving teammate can be cut off at the arena boundary.
      const ox=180,oy=672,w=R.width+2*ox,h=oy+128
      const c=this.c=wide?this.raster('arenaLayer',w,h):plane
      const x=floor.x-cam.x*zoom,y=floor.y
      const dx=x-ox*zoom,dy=y-oy*zoom
      c.save()
      c.translate(wide?ox:Math.round(x),wide?oy:Math.round(y))
      const cast=R.renderCast(g).sort((a,b)=>(a.role==='point')-(b.role==='point')||!!a.action-!!b.action)
      // Same pose, grid and camera as the original action. Isolate bodies
      // so that effects never inherit a cheek highlight or cast a shadow.
      let mask
      if(lit){
        mask=this.raster('bodyLayer')
        const body=this.c=wide?this.raster('bodyWide',w,h):mask
        body.save();body.setTransform(c.getTransform())
        for(const f of cast){
          const alt=f.side&&f.id===g.point(0).id?'alt':null
          const d=drawing(f,g)
          this.sprite(f.id,d.pose,f.x+f.dir*d.x,-f.y+d.y,f.dir,f.def.scale*d.scale,1,alt)
        }
        body.restore()
        if(wide)mask.drawImage(body.canvas,dx,dy,w*zoom,h*zoom)
        this.c=c
      }
      c.save()
      if(lit&&this.renderer==='split'){
        const edge=wide?(320-x)/cam.zoom:320-Math.round(x)
        c.beginPath();c.rect(-1400,-800,1400+edge,1700);c.clip()
      }
      if(!lit||this.renderer==='split')for(const f of cast){
        const d=drawing(f,g)
        const mirror=g.stage===7
        if(g.stage===2||g.stage===0||mirror){
          c.save()
          if(mirror){
            // The brushed centre plate stops before the illuminated edge.
            const {far,near}=this.world.flight.deck
            c.beginPath();c.rect(-180,0,1320,(far.y+.74*(near.y-far.y)-floor.y)/cam.zoom);c.clip()
          }
          c.scale(1,mirror?-.37:-.5)
          this.sprite(f.id,d.pose,f.x+f.dir*d.x,-f.y+d.y,f.dir,f.def.scale*d.scale,g.stage===2?.34:mirror?.21:.16,f.side&&f.id===g.point(0).id?'alt':null)
          c.restore()
        }
        const w=(f.down?80:56)*f.def.scale-f.y*.084
        this.circle(f.x,0,w,'#06001969',0,.149)
        this.circle(f.x,0,w*.68,'#07041f9c',0,.15)
      }
      c.restore()
      for(const f of cast)this.hyperArt?.(f,g)
      for(const f of cast)this.aura(f,g,R.pose(f,g))
      for(const f of cast)if(this.behind(f))this.moveFX(f,g)
      for(const f of cast)this.actor(f,g)
      for(const s of g.shots)this.shot(s)
      for(const e of g.fx)this.effect(e)
      c.restore()
      if(wide)plane.drawImage(c.canvas,dx,dy,w*zoom,h*zoom)
      this.c=display
      if(lit)this.world.draw(g,{action:plane.canvas,body:mask.canvas})
      else{
        display.save();display.imageSmoothingEnabled=false
        display.drawImage(plane.canvas,0,0,640,360);display.restore()
      }
      this.world.front()
      if(g.light&&!this.lowFX)this.rect(0,0,640,360,'rgba(255,251,214,'+g.light*.06+')')
      if(labels)this.hud(g,labels)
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
