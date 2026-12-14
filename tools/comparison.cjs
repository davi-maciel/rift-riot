// One 60 Hz state, drawn twice. The two panes contain every pixel of the
// 1280 x 720 game capture. Neither renderer advances the shared simulation.
require('../src/data.js')
require('../src/engine.js')
require('../src/trials.js')
require('../src/cues.js')
const {B,stages,tracks,trials}=Riot
const stage=7,{bpm}=tracks.find(t=>t.id===String(stage))
const measure=n=>Math.round(n*14400/bpm)
const frames=3*Math.ceil(measure(28)/3)
const {left:L,right:R,down:D,up:U,skill:S,hp,hk,dash}=B
const parts=[
  [0,0,'Low orbit',3.4],
  [4,0,'Super jump',8.91],
  [8,1,'Jump gate',14.43],
  [14,2,'Outer rings',28],
  [18,2,'Air chase',33.52],
  [22,3,'Event horizon',46.7]
]
const sections=parts.map(([bar,phase,label,seconds],i)=>({
  start:measure(bar),end:i===parts.length-1?frames:measure(parts[i+1][0]),
  stage,phase,label,tick:Math.round(seconds*60)
}))
function fight(index,p1,p2,gap,one,two){
  const shot=sections[index],sequence=Array.from({length:shot.end-shot.start},()=>[0,0])
  for(const [side,keys] of [one,two].entries()){
    for(const [at,buttons,n=1] of keys)for(let j=at;j<at+n;j++)sequence[j][side]|=buttons
  }
  Object.assign(shot,{p1,p2,gap,sequence,seed:311+index,skip:true})
}
fight(1,[1,3,6],[0,5,7],348,
  [[10,D,3],[14,U|R],[15,R,34],[58,hk],[91,R|dash],[108,S],[149,R|S],[220,L,28],[256,U|L],[283,S]],
  [[6,S],[70,hp],[116,U|L],[138,hk],[168,L|S],[214,R,15],[247,S]])
const chase=trials[7][3].steps.map(s=>[17+s.at,s.buttons])
fight(4,[7,1,5],[4,0,2],80,[...chase,[159,L|dash],[195,S],[245,U|R],[265,hk]],
  [[136,R,20],[167,S],[230,L|dash],[249,U],[276,S]])
const chart={stage,bpm,sections,phases:stages[stage].phases,start:0,finish:frames}
function load(s,R){
  const g=new R.Match(s)
  g.point(0).x=480-s.gap/2;g.point(1).x=480+s.gap/2
  g.tick=s.tick-1
  if(g.tick>=R.crossing[s.stage]*60)g.scene.entered=Math.round(R.crossing[s.stage]*60)
  g.scene.step(g.tick)
  return g
}
function install({fights,frames}){
  const a=window.game,p=a.paint,events=window.events=[]
  const {ink,gold,aqua,cream,pink,fade}=Riot
  const {sections,stage,bpm,phases}=fights[0]
  const pair=document.createElement('canvas')
  pair.width=2560;pair.height=896
  const c=pair.getContext('2d',{alpha:false}),ui=new Riot.Paint(c,p.img)
  c.scale(2,2);c.imageSmoothingEnabled=false
  let next=0,shot,g,lastCamera,bonus=0
  a.sound.emit=e=>events.push([next/60,e])
  a.sound.music(stage,true,16*240/bpm)
  function guide(frame){
    ui.rect(0,0,1280,48,ink)
    for(const [x,color,name] of [[0,gold,'Canvas 2D'],[640,aqua,'WebGL 2']]){
      ui.rect(x,45,640,3,color)
      ui.big(name,x+320,24,28,color,'center')
      for(let i=0;i<3;i++){
        ui.bar(x+214-i*10,11,5,25,color,7)
        ui.bar(x+417+i*10,11,5,25,color,7)
      }
    }
    ui.label('Orbit Break',23,24,15,cream)
    ui.label('60 FPS REPLAY',1257,24,15,cream,'right')
    ui.bar(531,0,204,45,'#211b4b',13)
    ui.bar(527,0,5,45,pink,13)
    ui.big(shot.sequence?shot.label:'Stage tour',640,24,20,cream,'center')
    ui.rect(0,408,1280,40,ink)
    for(let i=0;i<4;i++){
      const on=i===shot.phase,x=i*320
      ui.bar(x-5,410,316,38,on?pink:'#161433',10)
      ui.label('0'+(i+1),x+32,429,13,on?ink:'#a7abd6')
      ui.big(phases[i],x+160,430,19,on?ink:cream,'center')
    }
    ui.rect(0,445,1280*frame/(frames-1),3,cream)
    if(frame>=frames-21)ui.rect(0,0,1280,448,'rgba(0,0,0,'+fade((frame-frames+22)/21)+')')
  }
  window.capture=(frame,audioOnly=false)=>{
    while(next<=frame){
      const s=sections.findLast(q=>q.start<=next)
      if(s!==shot){
        lastCamera=null;bonus=0
        if(shot?.sequence){
          a.sound.cut()
          // Match the lens on the cut back to the empty deck. The first
          // fight runs straight into the gate, carrying its stage progress.
          lastCamera=g.camera
          if(s.phase===1)bonus=g.scene.age-g.tick/60
        }
        shot=s
        if(s.sequence)a.game=g=Riot.replayLoad(s,Riot)
      }
      const local=next-shot.start,tick=shot.tick+local
      if(shot.sequence){
        g.step(...shot.sequence[local])
        for(const e of g.sounds)a.sound.play(e)
      }else{
        if(tick===Math.ceil((Riot.crossing[stage]-bonus)*60))a.sound.play('arrival',{stage})
        if(tick===Riot.encoreAt*60+Riot.encoreSound[stage])a.sound.play('encore',{stage})
        if(next===frame&&!audioOnly){
          g=Riot.viewStage(stage,(tick+.0001)/60,tick/60+bonus)
          // The tour lens eases to the incoming fight's framing, or away
          // from the outgoing one. The actual fights keep their own camera.
          const edge=lastCamera?local:shot.end-next-1
          const target=lastCamera||{x:480,y:0,zoom:1}
          const t=fade(edge/95),u=t*t*(3-2*t)
          for(const k of ['x','y','zoom'])g.camera[k]=target[k]+u*(g.camera[k]-target[k])
        }
      }
      next++
    }
    if(audioOnly)return
    let floor
    for(const side of [0,1]){
      p.renderer=side?'gpu':'classic'
      p.begin(frame)
      if(shot.sequence)p.fight(g,null)
      else{p.backdrop(g);p.world.front()}
      const w=p.world
      if(side&&(!w.gpu||w.fallback||w.gpu.lost))throw Error('Missing WebGL 2 on frame '+frame)
      if(!side)floor=w.floor
      else if(floor.left!==w.floor.left||floor.y!==w.floor.y||floor.zoom!==w.floor.zoom)
        throw Error('Mismatched camera at '+frame)
      c.drawImage(p.c.canvas,640*side,48,640,360)
    }
    guide(frame)
    return pair.toDataURL('image/jpeg',.968).split(',')[1]
  }
}
module.exports={frames,clips:()=>[chart],install,load}
