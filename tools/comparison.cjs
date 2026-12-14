// One 60 Hz state, drawn twice. The two panes contain every pixel of the
// 1280 x 720 game capture. Neither renderer advances the shared simulation.
require('../src/data.js')
require('../src/engine.js')
require('../src/trials.js')
require('../src/cues.js')
require('../demos/orbit-replay.js')
const {frames,chart,load}=Riot.orbitReplay
function install({fights,frames,proof}){
  const a=window.game,p=a.paint,events=window.events=[]
  const {ink,gold,aqua,cream,pink,fade}=Riot
  const {stage,bpm,phases}=fights[0]
  const pair=document.createElement('canvas')
  pair.width=2560;pair.height=896
  const c=pair.getContext('2d',{alpha:false}),ui=new Riot.Paint(c,p.img)
  c.scale(2,2);c.imageSmoothingEnabled=false
  let next=0,shot
  const stateAt=Riot.orbitReplay.replay(a,i=>{next=i})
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
    const state=stateAt(frame,audioOnly)
    if(audioOnly)return
    shot=state.shot
    let floor
    for(const side of [0,1]){
      const view=Riot.orbitReplay.draw(p,frame,state,side?'gpu':'classic')
      if(p.c.canvas.width!==1280||p.c.canvas.height!==720)throw Error('Wrong output size')
      if(!side)floor=view
      else if(floor.left!==view.left||floor.y!==view.y||floor.zoom!==view.zoom)
        throw Error('Mismatched camera at '+frame)
      c.drawImage(p.c.canvas,640*side,48,640,360)
    }
    guide(frame)
    return pair.toDataURL(proof?'image/jpeg':'image/png',.97).split(',')[1]
  }
}
module.exports={frames,clips:()=>[chart],install,load}
