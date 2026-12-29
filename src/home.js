// The title runs on the menu clock. No match, input, stage discovery or
// audio state advances here. The live scenery and silhouettes share one pass.
'use strict'
;((R)=>{
  const {Screens,ink,cream,aqua,modes,modeDescriptions,fighters,hash,viewStage}=R
  const {sin,cos,round}=Math
  const smooth=(t)=>{const v=R.fade(t);return v*v*(3-2*v)}
  // Fighter, arena, start time and foot mark. The drill supplies the
  // registered body drawing at a fixed camera distance for each fighter.
  const reel=[
    [0,2,30,310], // Kairo, Neon Ward
    [1,6,28,319], // Nyx, Midnight Masque
    [5,1,2,320],  // Akari, Moonfall
    [3,0,1,328],  // Zuri, Sunset Line
    [2,5,2,316],  // Brass, Hadal Lift
    [7,4,24,328], // Volt, Cloud Express
    [4,3,29,319], // Rook, Titan Falls
    [6,7,52,321]  // Hex, Orbit Break
  ]
  // Four bars at the title tempo. The last beat wipes to a full-width
  // portrait so the background can switch without drawing two worlds.
  const length=round(4*4*60*60/R.tracks[0].bpm)
  function shot(t){
    const i=Math.floor(t/length)%reel.length
    const n=t%length
    const [id,stage,start,x]=reel[i]
    const incoming=n>=length-31
    const portrait=incoming?reel[(i+1)%reel.length][0]:id
    const sweep=incoming?smooth((n-length+31)/28):1-smooth(n/32)
    // Pull the comic panel clear for the first extended strike.
    const slide=smooth((n-68)/39)
    const edge=incoming?701-463*sweep:475-237*sweep+226*slide
    return {id,stage,x,seconds:start+n/60,portrait,sweep,edge,phase:n/length}
  }

  function fire(p,x,y,t){
    // Kairo carries the flame at the second knuckle. A scanline core, the
    // tip and the sparks all share the same warm-to-white pixel ramp.
    const h=32+round(4*sin(t*.16)+3*sin(t*.28))
    for(let i=0;i<h;i++){
      const u=i/h,curve=sin(i*.27-t*.18)+cos(i*.17-t*.23)
      const w=round((1-u)*(6+8*sin(u*4)+4*u*curve))
      const ax=x+round(curve*6*u)
      if(w<1)continue
      p.rect(ax-w-1,y-i,w*2+3,1,'#db2921')
      p.rect(ax-w,y-i,w*2+1,1,'#ff7823')
      if(w>3)p.rect(ax-w+3,y-i,w*2-5,1,'#ffbf34')
      if(w>7)p.rect(ax-w+7,y-i,w*2-13,1,'#fff7c9')
    }
    for(let i=0;i<7;i++){
      const k=(hash(i)+t*.014)%1,z=round(3-k*2)
      p.rect(x+round(sin(2*i+k*6.2)*(11+5*k)),y-round(k*55),z,z,i%2?'#fff78d':'#ff7f22')
    }
  }

  function arena(p,state,t){
    const {id,stage,seconds,x}=state,c=p.c
    const g=viewStage(stage,seconds,seconds,-1,true)
    const form=R.forms.form(id,state.phase,t,p.lowFX)
    // Move the actor in deck space, letting the scenery travel farther in
    // the slow orbit behind them. A stationary actor would slide on the floor.
    if(!p.lowFX){
      g.camera.x+=form.follow
      g.camera.track=480+form.follow+100*sin(t*.006+stage*1.7)
    }
    if(!p.world)p.world=new R.World(p)
    const lit=p.world.plan?.(g)
    const f=lit||p.backdrop(g)
    const px=round(x+f.left-320+form.x),feet=round(f.y),py=feet-form.height
    const {pose,base:size,scale}=form
    const action=p.c=p.raster('actionLayer')
    if(!lit){
      p.circle(px,feet,51*size-form.y*.26,ink+'79',0,.14)
      p.circle(px,feet,36*size-form.y*.21,ink+'b3',0,.13)
    }
    if(form.idle||id===5)p.emblem(id,t,px,py,1,size)
    R.forms.accent(p,form,px,feet,t,true)
    let body
    if(lit){
      body=p.c=p.raster('bodyLayer')
      p.sprite(id,pose,px,py,1,scale)
      p.c=action
      action.drawImage(body.canvas,0,0)
    }else p.sprite(id,pose,px,py,1,scale)
    if(form.idle){
      const mark=R.idleMark?.(id,t,0)
      if(id===0)fire(p,px+round((mark?.[0]??43)*size),py+round(((mark?.[1]??-99)-5)*size),t)
      if(id===6)p.cel(6,t/7,px+((mark?.[0]??29)+1)*size,py+((mark?.[1]??-120)-3-3*cos(t*.059))*size,60,60)
      if(id===7){
        const aim=mark?.[0]??28
        p.cel(11,t/5,px+(aim+(aim<0?-11:11))*size,py+((mark?.[1]??-72)-7)*size,51,39)
      }
      p.gesture(id,t,0,px,py,1,size)
    }else R.forms.accent(p,form,px,feet,t,false)
    p.c=c
    if(lit)p.world.draw(g,{action:action.canvas,body:body.canvas})
    else{
      c.save();c.imageSmoothingEnabled=false
      c.drawImage(action.canvas,0,0,640,360);c.restore()
    }
    p.world.front()
  }

  function cut(p,{portrait:id,edge:x,sweep:u},t){
    if(x>=691)return
    const c=p.c,f=fighters[id],skew=44+37*u,left=x-skew
    c.save()
    p.bar(left-7,0,561,332,ink,skew)
    p.bar(left-5,0,4,332,f.color,skew)
    p.bar(left+2,0,560,332,ink,skew)
    c.clip()
    const w=204+283*u
    c.save();c.transform(1,0,-skew/332,1,0,0)
    p.face(id,x+1,-64*u,w,w,true)
    c.restore()
    const top=129+79*u,bottom=204+128*u
    p.rect(left,top,620,333-top,p.grad(0,top,0,bottom,ink+'00',ink+'61',ink))
    if(u){
      c.save();c.globalAlpha*=u
      p.speedLines(t*.54,311,133,cream+'4a',48)
      c.restore()
    }
    const offset=Math.max(0,x-475)
    p.bar(511+offset,200,100,3,f.color,2)
    p.bar(615+offset,200,4,3,cream,2)
    p.big(f.name,616+offset,183,30,cream,'right',4,146)
    c.restore()
  }

  function mast(p,id,t){
    const c=p.c,f=fighters[id]
    c.save()
    p.poly([0,0,240,0,159,332,0,332],ink)
    c.clip()
    c.drawImage(p.img.title,-289,0,602,339)
    p.rect(0,0,260,332,p.grad(0,0,196,302,'#161042de',ink+'b8','#0a0b35ed'))
    for(let i=0;i<15;i++)p.bar(i*21-81,0,1,332,aqua+'0e',81)
    c.restore()
    p.bar(157,0,5,332,ink,81)
    p.bar(155,0,4,332,f.color,81)
    p.bar(160,247,1,85,cream,21)
    c.drawImage(p.img.logo,6,3,225,150)
    if(!p.lowFX){
      const k=Math.max(0,cos(t*.052))**7
      const burst=(x,y,r)=>{
        const d=r*k
        p.poly([x-d,y,x-1,y-1,x+.3*d,y-d,x+1,y-1,x+d,y,x+1,y+1,x-.3*d,y+d,x-1,y+1],cream)
      }
      if(k>.05){burst(205,23,18);burst(186,84,9)}
    }
  }

  function backdrop(p){
    const t=p.lowFX?60:p.now+58
    const {canvas}=p.c,key=canvas.width+'/'+canvas.height
    // Reduced motion holds a single frame, including the deck, weather,
    // character and portrait. Navigation still responds on every tick.
    if(p.lowFX&&p.still?.key===key){
      p.c.drawImage(p.still,0,0,640,360)
      return
    }
    const state=shot(t),{stageWidth}=p
    p.stageWidth=Math.min(stageWidth||canvas.width,1440)
    arena(p,state,t)
    p.stageWidth=stageWidth
    cut(p,state,t)
    mast(p,state.id,t)
    if(p.lowFX){
      const still=p.still=document.createElement('canvas')
      still.key=key;still.width=canvas.width;still.height=canvas.height
      still.getContext('2d',{alpha:false}).drawImage(canvas,0,0)
    }else p.still=null
  }

  Object.assign(Screens.prototype,{
    home(a){
      backdrop(this)
      for(let i=0;i<5;i++)this.option(modes[i],29-i*4,165+i*28,146,a.index===i,i,24)
      this.onlineShortcut(a)
      this.text(modeDescriptions[a.index],16,315,11.7,cream,'left','Condensed',0,2,137)
      this.bar(467,273,153,24,ink+'ed',8)
      this.bar(463,273,3,24,R.gold,8)
      this.glyph(R.binding('G',this.scheme),484,285,15)
      this.label('Stage tour',500,285,9.3,cream,'left',52)
      this.label(R.stages[7].name,615,285,9.3,R.gold,'right',56)
      this.zone(463,272,166,26,'orbitTour')
      this.promptShortcut(a)
      this.footer([['W S','Move'],['Enter','Select','ok'],['V','Watch CPU','watch'],['B','Tour','tour'],['N','Sound lab','studio'],['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    }
  })
})(globalThis.Riot)
