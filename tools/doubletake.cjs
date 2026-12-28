// Forty bars of Down in Blue. Each pair shares one stage tick, occasion
// and crop, but has a separate drawing device and geometry buffers.
'use strict'
require('../src/data.js')
require('../demos/lenses.js')
const bar=4*60*60/114
const frames=3*Math.floor(40*bar/3)
const edit=[
  // Camera, bars, initial and final magnification, optional center time
  // on the stage clock, optional target for a continuous tracking move.
  ['The bite and the rise',[
    ['angler',2,1.64,2.88,27.72,'teeth'],['shark',1,1.44,1.73],['sub',1,1.7,2.23],
    ['rise',3,1.02,1,52.71],['crown',1,1.49,1.96,56.94]
  ]],
  ['The night train',[
    ['trains',1,1.89,2.27],['flight',1,1.45,1.84],['harbor',2,1.62,3.38,55.52,'band']
  ]],
  ['The crossing',[
    ['leap',1,2.34,1.94],['pilgrims',1,2.49,3.21],['dragon',2,1.42,1.82]
  ]],
  ['After hours',[
    ['chef',1.5,3.56,5.3],['regular',2.5,3.47,5.18,15.5],['delivery',2,1.91,2.24]
  ]],
  ['Water and stone',[
    ['wings',1,2.22,2.97],['eyes',1,2.06,1.41],['offering',2,1,1.47,54.11]
  ]],
  ['Tailwinds',[
    ['mills',1,1.16,1.82],['bank',1,3.23,3.85],['pleats',2,1.76,1.11,27.36,'humpbacks']
  ]],
  ['Under pressure',[
    ['arcade',1,1.32,1.67],['gondolier',1,1.28,1.7],['pavone',2,1.05,1.24,51.4]
  ]],
  ['Homeward bound',[
    ['nozzle',1,2.35,1.56],['aurora',1,1.37,1.62],['rescue',2,1.03,1.87,32.95],
    ['pilot',1,2.57,3.8,36.12],['racers',1,1.43,1]
  ]]
]
function clips(){
  let measure=0
  return edit.map(([name,scenes],i)=>{
    const shots=scenes.map(([id,bars,z0,z1,t,into])=>{
      const v=Riot.study.byId[id],start=Math.round(measure*bar)
      measure+=bars
      const end=Math.min(frames,Math.round(measure*bar))
      return {id,stage:v.stage,start,end,z0,z1,into,center:t==null?v.tick:Math.round(60*t)}
    })
    return {name,i,start:shots[0].start,finish:shots.at(-1).end,stage:shots[0].stage,shots}
  })
}
function install({frames,fights,proof}){
  const {study:{byId,track,project,camera},Sets:{smooth},cream,gold,ink,aqua,stages}=Riot
  const versions=[Riot.v12,Riot].map(version=>[camera(version,proof?1920:2560),version])
  const c=document.createElement('canvas').getContext('2d',{alpha:false})
  c.canvas.width=1920;c.canvas.height=624
  const p=new Riot.Paint(c,game.paint.img)
  window.recordLevels={music:80,effects:80,fighters:80,announcer:80,ambience:0}
  const events=window.events=[[0,{type:'music',id:'5',position:0}]]
  for(const ch of fights)for(const shot of ch.shots){
    const key={sub:'visit5',flight:'visit0',dragon:'visit1',delivery:'visit2',offering:'encore3',
      bank:'visit4',gondolier:'visit6',rescue:'visit7',pavone:'encore6'}[shot.id]
    if(!key)continue
    const at=shot.id==='pavone'?(shot.start+shot.end)*.5+.16*60:shot.start+3
    events.push([at/60,{type:'preview',bank:'effects',key,gain:shot.id==='pavone'?-12:-17}])
  }
  function caption(ch,v,frame){
    const stage=stages[ch.stage],y=194
    p.rect(319.5,0,1,180,ink)
    p.rect(0,180,640,28,p.grad(0,180,640,208,'#211944','#080820','#141436'))
    p.bar(-9,180,45,28,cream,8)
    p.bar(604,180,47,28,aqua,8)
    p.big('v12',19,y,15.4,ink,'center')
    p.big('v13',621,y,15.4,ink,'center')
    c.drawImage(p.img.logo,48,181,39,26)
    p.big('Double',91,y,11.7,cream)
    p.big('Take',128,y,11.7,gold)
    p.big(stage.name,309,y,15,cream,'right',0,126)
    for(let i=0;i<3;i++)p.bar(314+3.2*i,187,2.13,14,[Riot.pink,gold,aqua][i],4)
    p.label(v.title,331,y,10.1,stage.tint,'left',150)
    p.label('0'+(ch.i+1),510,y,9.8,cream,'center')
    const u=(frame-ch.start)/(ch.finish-ch.start)
    for(let i=0;i<8;i++){
      p.bar(521+i*9,191.1,6.98,5.8,i<ch.i?cream:'#444166',1.9)
      if(ch.i===i)p.bar(521+i*9,191.1,6.98,5.8,gold,1.9)
    }
    p.rect(0,207.21,80*(ch.i+u),.79,gold)
  }
  window.capture=(frame,audioOnly=false)=>{
    if(audioOnly)return
    const ch=fights.find(q=>frame<q.finish),s=ch.shots.find(q=>frame<q.end)
    // Stay on the visitor clock across the cut from the tractor beam
    // to the pilot. The two shots in the viewer can be cued independently.
    const base=byId[s.id],count=s.end-s.start,n=frame-s.start
    const v=s.id==='pilot'?{...base,guest:byId.rescue.guest+(base.tick-byId.rescue.tick)/60}:base
    const tick=s.center+n-Math.floor(count/2),a=smooth(0,count-1,n),z=s.z0*(1-a)+s.z1*a
    const crop=track(v,tick-v.tick,z)
    if(s.into){
      const end=byId[s.into],to=track(end,tick-end.tick,z)
      for(let j=0;j<2;j++)crop[j]+=(to[j]-crop[j])*a
    }
    c.setTransform(3,0,0,3,0,0)
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
    for(const [i,[source,version]] of versions.entries()){
      const image=project(source,version,v,tick-v.tick)
      const w=source.world
      if(w.fallback||w.gpuError||!w.gpu?.stats.cinema||w.gpu.lost)throw Error(w.gpuError||'No cinema lighting')
      c.drawImage(image,...crop.map(x=>x*image.width/640),320*i,0,320,180)
    }
    caption(ch,v,frame)
    if(frame<10||frame>=frames-51){
      c.globalAlpha=frame<10?smooth(10,0,frame):smooth(frames-51,frames-1,frame)
      p.rect(0,0,640,208,ink)
      c.globalAlpha=1
    }
    return c.canvas.toDataURL('image/jpeg',.992).split(',')[1]
  }
}
module.exports={clips,frames,install}
