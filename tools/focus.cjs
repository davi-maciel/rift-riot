// One 64-bar take of Overtime on Ninth, eight bars in each arena.
// Cuts live on the score grid. The simulation advances a frame per tick,
// even when the camera follows a prop or pulls back from the action.
'use strict'
require('../src/data.js')
require('../demos/lenses.js')
const bar=4*60*60/162
const frames=3*Math.floor(64*bar/3)
const edit=[
  ['The trench',[
    ['angler',2,1.89,1.61],['shark',1,1.43,1.62],['sub',1,2.03,2.26],
    ['rise',4,1.02,1,53.36]
  ]],
  ['Harbor swing',[
    ['trains',1,2.4,2],['bridge',1,1.06,1.18],['flight',2,1.61,2.11],
    ['band',4,3.3,1.03,55.6]
  ]],
  ['Spirit tide',[
    ['torii',2,1.04,1.48],['leap',1,2.17,1.73],['dragon',2,1.42,1.71],
    ['koi',3,2.08,1.05]
  ]],
  ['Night shift',[
    ['cab',1,2.59,2.08],['neon',1,1.77,1.34],['market',1,2.38,2.77],['traffic',1,1.23,1.01],
    ['delivery',2,2.25,1.73],['broadcast',2,1.21,1.81]
  ]],
  ['Awakening',[
    ['parrots',2,1.68,1.93],['technician',1,1.76,1.47],['titan',2,1.27,2.08],
    ['offering',3,1.21,1,52.55]
  ]],
  ['Above the clouds',[
    ['mills',1,1.33,1.72],['ace',2,1.62,2.27],['humpbacks',3,1.48,1.04],
    ['fleet',2,1.34,1.77]
  ]],
  ['Midnight Masque',[
    ['rower',2,1.57,2.27],['arcade',1,1.26,1.58],['gondolier',2,1.73,1.39],
    ['pavone',3,1,1.25,51.23]
  ]],
  ['Close encounter',[
    ['relay',1,1,1.05],['satellite',1,2.56,2.89,1],['aurora',2,1.37,1.69],
    ['rescue',2,1.68,1.96],['racers',2,1.35,1]
  ]]
]
function clips(){
  let measure=0
  return edit.map(([name,scenes],i)=>{
    const shots=scenes.map(([id,bars,z0,z1,t])=>{
      const v=Riot.study.byId[id],start=Math.round(measure*bar)
      measure+=bars
      const end=Math.min(frames,Math.round(measure*bar))
      const offset=t==null?0:Math.round(t*60)-v.tick
      return {id,start,end,offset,z0,z1,stage:v.stage}
    })
    return {name,i,start:shots[0].start,finish:shots.at(-1).end,stage:shots[0].stage,shots}
  })
}
function install({frames,fights,proof}){
  const {study:{byId,track,project,camera},Sets:{smooth},cream,gold,ink,stages}=Riot
  const canvas=document.createElement('canvas')
  canvas.width=1600;canvas.height=900
  const c=canvas.getContext('2d',{alpha:false})
  const p=new Riot.Paint(c,game.paint.img),source=camera(Riot,proof?1920:3200)
  window.recordLevels={music:80,effects:80,fighters:80,announcer:80,ambience:0}
  const events=window.events=[[0,{type:'music',id:'2',position:0}]]
  for(const ch of fights)for(const shot of ch.shots){
    const key={sub:'visit5',flight:'visit0',dragon:'visit1',delivery:'visit2',
      technician:'visit3',ace:'visit4',gondolier:'visit6',rescue:'visit7',pavone:'encore6'}[shot.id]
    if(!key)continue
    const at=shot.id==='pavone'?shot.start+Math.floor((shot.end-shot.start)/2):shot.start+2
    events.push([at/60,{type:'preview',bank:'effects',key,gain:shot.id==='pavone'?-13:-18}])
  }
  function graphics(ch,frame){
    const stage=stages[ch.stage],first=frame-ch.start
    const a=smooth(-1,14,first)*smooth(148,105,first)
    if(a>.004){
      c.save();c.globalAlpha=a
      c.translate(-30*(1-a),0)
      p.rect(0,270,640,90,p.grad(0,270,0,365,'#06072000','#0607204c','#060720c7'))
      p.bar(-15,307,105,39,ink,12)
      p.bar(92,307,4,39,stage.tint,12)
      c.drawImage(p.img.logo,14,304,70,46.67)
      p.label('0'+(ch.i+1)+'   /   08     IN FOCUS',115,310,8.4,stage.tint)
      p.big(stage.name,110,333,25,cream,'left',3.8)
      c.restore()
    }
    // A small unobtrusive chapter tab. Let the picture fill the frame
    // after each opening bar and leave the moving subjects uncropped.
    const n0=smooth(118,149,first)*smooth(ch.finish-2,ch.finish-19,frame)
    if(n0>.001){
      c.save();c.globalAlpha=.88*n0
      p.bar(-7,336,53,24,ink,7);p.bar(48,336,3,24,stage.tint,7)
      p.big('0'+(ch.i+1),12,348,14,gold)
      for(let j=0;j<3;j++)p.bar(31+j*4,343,1.8,10,cream,3)
      c.restore()
    }
    if(frame<14||frame>=frames-49){
      c.save();c.globalAlpha=frame<14?smooth(14,0,frame):smooth(frames-49,frames-1,frame)
      p.rect(0,0,640,360,ink);c.restore()
    }
  }
  window.capture=(frame,audioOnly=false)=>{
    if(audioOnly)return
    const ch=fights.find(q=>frame<q.finish),shot=ch.shots.find(q=>frame<q.end)
    const v=byId[shot.id],count=shot.end-shot.start,n=frame-shot.start
    const delta=n-Math.floor(count/2)+shot.offset
    const image=project(source,Riot,v,delta)
    const w=source.world
    if(w.fallback||w.gpuError||!w.gpu?.stats.cinema||w.gpu.lost)throw Error(w.gpuError||'No cinema lighting')
    const a=smooth(0,count-1,n),z=shot.z0*(1-a)+shot.z1*a
    const crop=track(v,delta,z).map(x=>x*image.width/640)
    p.begin(frame)
    c.imageSmoothingQuality='high'
    c.drawImage(image,...crop,0,0,640,360)
    graphics(ch,frame)
    return canvas.toDataURL('image/jpeg',.989).split(',')[1]
  }
}
module.exports={clips,frames,install}
