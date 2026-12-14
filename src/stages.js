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
    }
    warp(){return smooth(.18,.49,this.change)*(1-smooth(.67,.94,this.change))}
    state(g){
      const {tick,stage:s,camera:m,scene}=g
      this.g=g;this.scene=scene;this.s=s
      const low=this.low=!!this.p.lowFX
      this.motion=low?.28:1
      this.sec=tick/60;this.t=this.sec*this.motion;this.age=scene.age
      const [start,end]=shifts[s]
      this.change=smooth(start,end,this.age)
      this.travel=(scene.entered===null?this.age-R.crossing[s]:(tick-scene.entered)/60)*this.motion
      this.finale=smooth(end+5,end+12,this.age)
      this.late=scene.encore===null?0:(tick-scene.encore)/60
      this.reveal=smooth(0,4,this.late)
      this.ending=min(this.late,7)+max(0,this.late-7)*this.motion
      this.egg=(tick-scene.secret)/60
      this.pulse=low?0:scene.pulse
      this.afterKO=(tick-scene.koAt)/60
      this.boost=(tick-scene.superAt)/60
      this.z=m.zoom;this.dx=m.x-480
      const shake=low?0:g.shake,t=this.t
      const lift=s<4||low?0:[
        1.3*sin(t*3.85)+.48*sin(t*13.6),
        2.55*sin(t*1.81)+.63*sin(t*4.4),
        1.13*sin(t*7.82)+.65*sin(t*19),
        1.85*sin(t*2.08)+this.warp()*sin(t*24)*1.4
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
      this.lighting(0xffd9a9,0x8aa9fc,0x7a516b,0x9c86b1,.00041,[.7,-.68,-.47],[485,91])
      S.scenes[this.s]?.(scene,this)
      S.buildDeck(scene,this)
    }
    draw(g){
      this.prepare(g)
      const {c,p,list,params}=this
      const {width,height}=c.canvas,mode=p.renderer||'gpu'
      params.windowPx=[width,height,this.z,0]
      this.fallback=false
      let view
      if(mode!=='classic'&&!this.gpuError){
        try{
          this.gpu=getDevice()
          if(!this.gpu)this.gpuError=reason
          else view=this.gpu.render(list,width,height,params)
        }catch(e){
          this.gpuError=e.message
          console.warn('Using vector scenery.',e.message)
        }
      }
      this.fallback=mode!=='classic'&&!view
      c.save()
      c.imageSmoothingEnabled=true
      if(!view||mode==='split')S.fallback(c,p,this)
      if(view){
        if(mode==='split'){
          c.save();c.beginPath();c.rect(320,0,320,360);c.clip()
        }
        c.drawImage(view,0,0,640,360)
        if(mode==='split'){
          c.restore()
          p.rect(319.5,0,1,360,'#fff6e6')
          for(const [i,label] of ['VECTOR','WEBGL 2'].entries()){
            const x=280+i*80
            p.bar(x-34,245,68,15,'#100929dd')
            p.label(label,x,252,9,i?R.aqua:R.cream,'center')
          }
        }
      }
      c.restore()
      return this.floor
    }
    front(){
      if(this.low)return
      const {s,t,c}=this
      // Close weather streaks can cross the action, unlike the depth layer.
      c.save()
      for(let i=0;i<({1:11,2:28,3:8,4:13,5:11,6:24}[s]||0);i++){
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
          c.strokeStyle=s===2?'#b9efff55':'#fcf8ff6e';c.lineWidth=.39+.4*u
          c.beginPath();c.moveTo(x,y);c.lineTo(x-(s===2?5:30),y+(s===2?15+u*8:1));c.stroke()
        }else if(s===5){
          c.strokeStyle='#bcfaff77';c.lineWidth=.8
          c.beginPath();c.arc(x+sin(t+i)*9,382-v,1+u*2.5,0,Math.PI*2);c.stroke()
        }else{
          c.strokeStyle='#ffc560be';c.lineWidth=.5+u
          c.beginPath();c.moveTo(x,382-v);c.lineTo(x+2*u,382-v-5*u);c.stroke()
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
    const times=[3.38,6.68,55,32.4,27.32,5.2,30.2,54.2]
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
