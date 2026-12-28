// Shared clock and camera bridge for both the GPU and the vector fallback.
// Stage motion reads the match, never advances it or consumes its RNG.
'use strict'
;((R)=>{
  const S=R.Sets,{stages,shifts,hash,smooth,mod}=R
  const {sin,cos,max,min,PI}=Math
  const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
  function viewStage(stage,seconds,age=seconds,secret=-1,steady=false){
    const scene=new R.Scene(stage),tick=Math.floor(seconds*60+.00001)
    scene.age=age
    if(seconds>=R.encoreAt)scene.encore=R.encoreAt*60
    if(secret>=0){scene.secret=tick-secret*60;scene.best=9}
    return {tick,scene,stage,shake:0,camera:{
      x:480+(steady?0:117*sin(seconds*.35)),
      zoom:steady?1:.95+.044*cos(seconds*.4),y:0
    }}
  }
  let device,reason
  // Only real-time displays provide timing samples. Replays, exports and
  // the tour covers always use the requested resolution on every frame.
  const levels=[960,1088,1280,1440,1600,1920,2240,2560]
  class Detail{
    constructor(){this.profile=new Map();this.recent=new Map()}
    step(ms,width,key,changing=false){
      if(!key){this.key=null;return width}
      if(width!==this.width){
        this.width=width;this.key=null;this.profile.clear();this.recent.clear()
        this.levels=levels.filter(w=>w<width).concat(width)
      }
      if(this.key!==key){
        this.key=key
        this.renderer=key.split('/')[1]
        if(!this.profile.has(key)){
          // Visiting another arena on this display needn't start the
          // resolution search from scratch. Allow one step for a lighter
          // scene, with separate histories for each rendering mode.
          const previous=this.recent.get(this.renderer),top=this.levels.length-1
          const index=previous==null?top:Math.min(top,previous+1)
          this.profile.set(key,{index,delay:8})
        }
        this.mode=this.profile.get(key)
        this.clear()
      }
      const a=this.mode
      if(ms<1||ms>135)return this.levels[a.index]
      if(a.delay>0){a.delay--;return this.levels[a.index]}
      const large=this.levels[a.index]>1600,samples=large?14:18
      this.n++;this.cost+=ms
      if(ms>22)this.misses++
      // A sustained run of double intervals is enough to resize early
      // during the introduction on high-density displays.
      if(this.n===samples||large&&this.n===6&&this.misses>=5){
        if(this.misses>=(large?2:3)&&a.index>0){
          const factor=Math.min(large?.84:.91,Math.max(.52,Math.sqrt((large?13.3:14.6)*this.n/this.cost)))
          const budget=this.levels[a.index]*factor
          let target=a.index-1
          while(target>0&&this.levels[target]>budget+48)target--
          a.index=target;a.delay=large?8:12;this.stable=0
          a.probe=Math.min(80,(a.probe||14)*1.4)
        }else{
          this.stable=this.misses?0:this.stable+1
          // Defer speculative upscaling until the major movement clears.
          // Keep responding to actual overload even during a crossing.
          if(!changing&&this.stable>(a.probe||14)&&a.index+1<this.levels.length){
            a.index++;a.delay=12;this.stable=0
          }
        }
        if(this.stable>=3)this.recent.set(this.renderer,a.index)
        this.n=this.cost=this.misses=0
      }
      return this.levels[a.index]
    }
    clear(){this.n=this.cost=this.misses=this.stable=0}
  }
  S.Detail=Detail
  function getDevice(){
    if(!device&&!reason)try{device=new S.Device()}catch(err){
      reason=err.message;console.warn('Using vector scenery.',reason)
    }
    return device
  }
  class World{
    constructor(paint){
      this.p=paint;this.c=paint.c
      this.list=new S.BatchList()
      this.rig=new S.Rig()
    }
    warp(){return smooth(.21,.48,this.leg)*smooth(.9,.575,this.leg)}
    state(g){
      const {tick,stage:s,camera:m,scene}=g
      this.g=g;this.scene=scene;this.s=s
      const low=this.low=!!this.p.lowFX
      this.motion=low?.28:1
      this.sec=tick/60;this.t=this.sec*this.motion;this.age=scene.age
      const [start,end]=shifts[s]
      // Use linear progress for independent cues and eased progress for
      // the overall palette. Easing twice makes the middle too fast.
      this.leg=R.fade((this.age-start)/(end-start))
      this.change=smooth(start,end,this.age)
      this.travel=(scene.entered===null?this.age-R.crossing[s]:(tick-scene.entered)/60)*this.motion
      this.finale=smooth(end+5,end+12,this.age)
      this.late=scene.encore===null?0:(tick-scene.encore)/60
      this.reveal=smooth(0,4,this.late)
      // Keep the entrance synced to its cue, then ease to the reduced
      // cruising speed over a two-second interval centred on seven.
      const settle=max(0,this.late-6)
      this.ending=this.late-(1-this.motion)*(settle<2?settle*settle*.25:settle-1)
      this.egg=(tick-scene.secret)/60
      this.pulse=low?0:scene.pulse
      this.afterKO=(tick-scene.koAt)/60
      this.changing=this.age>=start-1&&this.age<end+2||this.afterKO<1.5||
        scene.encore!==null&&this.late<8
      this.boost=(tick-scene.superAt)/60
      this.z=m.zoom;this.dx=m.x-480
      const shake=low?0:g.shake,t=this.t
      // Broad suspension travel follows the route. A fast vibration here
      // shakes the entire horizon and the fighters along with the deck.
      // Reserve that sharper response for actual impacts.
      const heave=sin(PI*this.leg)**2
      const lift=s<4||low?0:[
        1.09*sin(t*2.56)+.21*sin(t*7.23)-1.62*heave,
        2.28*sin(t*1.47)+.29*sin(t*3.78)+1.16*heave,
        1.13*sin(t*1.83)+.27*sin(t*3.9)+2.32*heave,
        1.38*sin(t*1.58)+this.warp()*(2.11*sin(this.leg*2*PI)+.32*sin(t*5.14))
      ][s-4]
      this.ox=sin(tick*3.2)*shake
      this.oy=sin(tick*1.75)*shake*.75+lift
      const x=320+this.ox,y=304+m.y+this.oy
      this.floor={x,y,left:x-this.dx*m.zoom,zoom:m.zoom}
      this.pan=((m.track??m.x)-480)*(low?.38:1)
      this.air=m.y*(low?.38:1)
      const deck=z=>({y:S.axis+(304+m.y-S.axis)/(1.+z*m.zoom/S.focal)+this.oy})
      this.flight={deck:{far:deck(132),near:deck(-152)}}
    }
    lighting(sun,ambient,bounce,fog,density,key,source,gloss=.42,blackout=0,alt=[0,0]){
      const {g,low,t,s,change,reveal,age,pan,air,ox,oy,floor:f}=this
      const players=g.teams?[0,1].flatMap(i=>{
        const u=g.point(i)
        return [f.x+(u.x-g.camera.x)*f.zoom,f.y-(u.y+66*u.def.scale)*f.zoom]
      }):[-500,0,-500,0]
      this.params={clock:[t,change,reveal,age],cam:[pan,air,ox,oy],event:[this.egg,low?1:0,this.pulse,this.late],
        source:[...source,...alt],illumination:[this.finale,s===7?this.warp():0,blackout,gloss],
        haze:[...rgb(fog),density],floorLine:[f.left,f.y,f.zoom,this.travel],
        players,sun:rgb(sun),ambient:rgb(ambient),bounce:rgb(bounce),key,district:s}
    }
    prepare(g){
      this.state(g)
      const scene=this.list
      scene.begin(this)
      this.rig.begin(this)
      this.lighting(0xffd9a9,0x8aa9fc,0x7a516b,0x9c86b1,.00041,[.7,-.68,-.47],[485,91])
      S.scenes[this.s]?.(scene,this)
      S.buildDeck(scene,this)
      this.rig.finish()
    }
    // Cinema needs the action plane before the final resolve. The other
    // paths keep the original immediate background / sprite draw order.
    plan(g){
      const mode=this.p.renderer
      if(mode==='classic'||mode==='vector'||this.gpuError||this.noInk)return
      this.gpu=getDevice()
      if(!this.gpu?.cinemaSetup())return
      this.state(g)
      return this.floor
    }
    draw(g,layers){
      this.prepare(g)
      const {c,p,list,params}=this
      const {width,height}=c.canvas,mode=p.renderer||'gpu'
      params.windowPx=[width,height,this.z,0]
      params.film[2]=layers?1:0
      const image=(view,overlay)=>{
        c.imageSmoothingEnabled=true
        c.drawImage(view,0,0,640,360)
        if(overlay){
          c.imageSmoothingEnabled=false
          c.drawImage(overlay,0,0,640,360)
        }
      }
      c.save()
      let drawn=false
      this.basic=false
      if(mode!=='vector'&&!this.gpuError){
        const device=this.gpu=getDevice()
        if(!device)this.gpuError=reason
        if(device&&!device.lost){
          const lit=mode!=='classic'&&!(this.noInk&&g.teams)&&device.cinemaSetup()
          this.basic=mode!=='classic'&&!lit
          const split=lit&&mode==='split'
          try{
            if(split){
              const base=device.render(list,width,height,params,false,null,true)
              if(base)image(base,layers?.action)
            }
            const view=device.render(list,width,height,params,lit,layers,split)
            if(view){
              if(!split)image(view,!lit&&layers?.action)
              if(split){
                c.imageSmoothingEnabled=true
                c.drawImage(view,width/2,0,width/2,height,320,0,320,360)
              }
              drawn=true
            }
          }catch(e){
            // Preserve a playable game if the host blocks an offscreen
            // texture upload or only implements part of the WebGL 2 API.
            if(lit&&!device.lost){
              if(e.name==='SecurityError')this.noInk=true
              else{device.cinemaError=e.message;device.cinema=null}
              console.warn('Using base lighting.',e.message)
              try{
                const view=device.render(list,width,height,params)
                if(view){image(view,layers?.action);drawn=true;this.basic=true}
              }catch(error){this.gpuError=error.message}
            }else if(!device.lost)this.gpuError=e.message
          }
        }
      }
      this.fallback=mode!=='vector'&&!drawn
      if(!drawn){
        S.fallback(c,p,this)
        if(layers){c.imageSmoothingEnabled=false;c.drawImage(layers.action,0,0,640,360)}
      }
      c.restore()
      return this.floor
    }
    front(){
      this.weather()
      const p=this.p
      if(p.renderer!=='split'||this.basic||this.fallback)return
      p.rect(319.5,0,1,360,'#fff6e6')
      for(const [i,label] of ['BASE','CINEMA'].entries()){
        const x=280+i*80
        p.bar(x-34,74,68,15,'#100929dd')
        p.label(label,x,81,9,i?R.aqua:R.cream,'center')
      }
    }
    weather(){
      if(this.low)return
      const {s,t,c}=this
      // Close weather streaks can cross the action, unlike the depth layer.
      // Explicit outlines keep coverage stable across a second canvas
      // composite. Subpixel stroke coverage can depend on batch boundaries.
      const trail=(x,y,dx,dy,width,color)=>{
        const k=width/(2*Math.hypot(dx,dy)),a=k*dy,b=-k*dx
        c.fillStyle=color;c.beginPath()
        c.moveTo(x+a,y+b);c.lineTo(x-a,y-b)
        c.lineTo(x+dx-a,y+dy-b);c.lineTo(x+dx+a,y+dy+b);c.fill()
      }
      c.save()
      for(let i=0;i<({1:11,2:28,3:8,4:13,5:11,6:18}[s]||0);i++){
        const u=hash(i+7),a=hash(i+371),v=mod(i*29.3+t*(18+35*u),410)
        let x=mod(i*251.2+t*(15+14*a),720)-40
        if(s===1||s===3){
          c.save();c.translate(x+11*cos(t*1.3+i),v-25)
          c.rotate(t*1.3+i)
          c.fillStyle=s===1?'#ffd6ecbe':'#8aea57b5'
          c.beginPath();c.ellipse(0,0,1+u*2,.15+Math.abs(cos(i+t*3)),0,0,2*PI);c.fill();c.restore()
        }else if(s===2||s===4){
          const y=s===4?209+a*133:mod(v*7.,410)-30
          if(s===4)x=mod(x-470*t,720)-30
          trail(x,y,s===2?-5:-30,s===2?15+u*8:1,.39+.4*u,s===2?'#b9efff55':'#fcf8ff6e')
        }else if(s===5){
          const cx=x+sin(t+i)*9,cy=382-v,r=1+u*2.5
          c.fillStyle='#bcfaff77';c.beginPath()
          c.arc(cx,cy,r+.4,0,2*PI);c.moveTo(cx+r-.4,cy)
          c.arc(cx,cy,r-.4,0,2*PI);c.fill('evenodd')
        }else{
          c.save();c.translate(x+12*cos(t*1.76+i),v-30)
          c.rotate(i*1.8+t*(1.58+a));c.fillStyle=['#ffd687be','#72ffedb5','#f55898a8'][i%3]
          c.fillRect(-1.5,-1.3,1.1+1.7*u,.36+1.3*Math.abs(cos(t*2.1+i)));c.restore()
        }
      }
      c.restore()
    }
  }
  // Stage covers are sampled from these same meshes at boot. Only the
  // gallery and the Sound Lab cache a cover. Gameplay never samples it.
  S.covers=images=>{
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=432
    const p=new R.Paint(canvas.getContext('2d',{alpha:false}),images)
    const times=[3.38,6.68,55,32.4,27.32,5.2,54.1,54.2]
    const result={}
    for(const {id} of stages){
      const view=viewStage(id,times[id],times[id],-1,true)
      p.begin(view.tick);p.backdrop(view)
      const copy=document.createElement('canvas')
      copy.width=canvas.width;copy.height=canvas.height
      copy.getContext('2d',{alpha:false}).drawImage(canvas,0,0)
      result['stage'+id]=copy
    }
    Object.assign(images,result)
  }
  Object.assign(R,{World,viewStage})
})(globalThis.Riot)
