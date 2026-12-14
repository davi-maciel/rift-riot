// One music edit per arena, with four uninterrupted camera moves. The times
// within each cut are live scene clocks, including individual guest clocks.
require('../src/data.js')
const route=[
  [126,[6,6,6,6],[[1.92],[19.54,3.32],[30.70],[53.24]]],
  [109,[5,5,5,5],[[5.18],[12.21],[26.81,2.62],[51.60]]],
  [162,[7,6,7,8],[[2.73,2.71],[12.82],[22.95],[53.36]]],
  [152,[7,7,6,8],[[1.04,.31],[14.42],[31.70],[51.78]]],
  [136,[7,5,9,7],[[2,2.86],[18.07],[24.96],[52.80]]],
  [114,[6,5,6,7],[[3.52],[18.01,3.62],[26.36],[52.95]]],
  [144,[7,5,7,9],[[1.50,3.71],[17.91],[26.61],[52.32]]],
  [174,[9,10,7,10],[[2.76,3.27],[16.73],[30.08],[52.44]]]
]
let at=0
const chapters=route.map(([bpm,beats,clocks],stage)=>{
  const start=at
  let total=0
  const shots=beats.map((n,i)=>{
    const entry=at
    total+=n
    at=start+Math.round(3600*total/bpm)
    const [time,guest=-1]=clocks[i]
    return {entry,exit:at,time,guest,i}
  })
  return {start,stage,bpm,shots,finish:at}
})
const frames=chapters.at(-1).finish=chapters.at(-1).shots.at(-1).exit=Math.ceil(at/3)*3
function install({fights,frames}){
  const a=game,p=a.paint,c=p.c,{ink,cream,gold,pink}=Riot
  const events=window.events=[]
  let next=0
  a.sound.emit=e=>events.push([next/60,e])
  // Preserve the pre-lighting 3D master when re-cutting an old release.
  p.renderer=Riot.Sets.cinema?'classic':'gpu'
  function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  function card(id,n){
    const meta=Riot.stages[id],k=ease((n+4)/17)*ease((134-n)/19)
    c.save()
    c.globalAlpha=k
    p.rect(0,230,640,130,p.grad(0,230,0,363,'#05032100','#07032434','#050427d7'))
    c.translate(-72*(1-k),0)
    p.bar(-24,266,288,56,ink+'ef',14)
    p.bar(258,266,4,56,meta.tint,14)
    p.bar(265,266,2,56,cream,14)
    p.bar(-32,266,91,56,gold,14)
    p.big('0'+(id+1),32,294,32,ink,'center')
    p.big(meta.name,77,290,27,cream,'left',0,171)
    p.label(meta.tag,77,312,9.4,meta.tint)
    p.label('Now playing',615,295,8.5,gold,'right')
    p.label(meta.track,615,311,11.4,cream,'right')
    c.restore()
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must proceed forwards')
    const ch=fights.findLast(k=>k.start<=frame)
    const shot=ch.shots.findLast(k=>k.entry<=frame)
    while(next<=frame){
      const edit=fights.findLast(k=>k.start<=next),stage=edit.stage
      const cut=edit.shots.findLast(k=>k.entry<=next)
      if(next===edit.start){a.sound.cut();a.sound.music(stage,true)}
      const local=next-cut.entry
      if(cut.guest>=0&&local===Math.max(6,Math.round(Riot.encounter[stage]-cut.guest*60)))a.sound.play('sighting',{stage})
      if(cut.i===1&&local===Math.max(4,Math.round((Riot.crossing[stage]-cut.time)*60)))a.sound.play('arrival',{stage})
      if(cut.i===3&&local===Math.max(4,Math.round((Riot.encoreAt-cut.time)*60+Riot.encoreSound[stage])))a.sound.play('encore',{stage})
      next++
    }
    if(audioOnly)return
    const id=ch.stage,t=(frame-shot.entry)/60,u=(frame-shot.entry)/(shot.exit-shot.entry)
    const g=Riot.viewStage(id,t+shot.time,t+shot.time,shot.guest>=0?shot.guest+t:-1,true)
    g.camera.x=480+Math.sin((u-.5)*1.85)*([87,-74,88,-96][shot.i])*(id%2?-1:1)
    p.begin(frame);p.backdrop(g);p.world.front()
    if(p.world.fallback||!p.world.gpu)throw Error('The tour needs a working 3D renderer')
    if(frame-ch.start<134)card(id,frame-ch.start)
    c.save();c.globalAlpha=.85
    c.drawImage(p.img.logo,564,6,68,45.33)
    c.restore()
    // A fast diagonal sweep bridges locations. Cuts within a location stay clean.
    const n=frame<ch.start+6?frame-ch.start:frame-ch.finish
    if(n>=-5&&n<6&&frame>5&&frame<frames-6){
      const x=-25+n*143
      p.bar(x-29,0,651,360,pink,94);p.bar(x-16,0,666,360,ink,94)
      p.bar(x+614,0,42,360,gold,94);p.bar(x+662,0,9,360,cream,94)
    }
    if(frame<9||frame>=frames-37)p.rect(0,0,640,360,'rgba(4,3,20,'+(frame<9?ease(1-frame/9):ease((frame-frames+38)/37))+')')
    return c.canvas.toDataURL('image/jpeg',.981).split(',')[1]
  }
}
module.exports={frames,clips:()=>chapters,install}
