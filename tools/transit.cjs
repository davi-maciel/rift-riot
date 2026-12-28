// In Transit. No cuts within an arena. The two layers at an edit are
// live projections covering different sides of a moving diagonal edge.
for(const name of ['data','engine','cues'])require('../src/'+name+'.js')
require('../demos/v15-rules.js')
require('../demos/transit-events.js')
require('../demos/transit-replay.js')
const {frames,chart}=Riot.transitReplay
function clips(){
  return chart.sections.map(({stage,start,finish,marks})=>({stage,start,finish,marks}))
}
function install({frames}){
  const {transitReplay:{draw,replay},stages,cream,ink,gold,Sets:{smooth,glide}}=Riot
  const p=game.paint,c=p.c,seek=replay(),events=window.events=[]
  let next=0
  game.sound.emit=e=>events.push([next/60,e])
  function lower(frame,{shot,g}){
    const s=stages[g.stage],phase=g.phase
    const start=shot.marks[phase],end=shot.marks[phase+1]??shot.end
    const a=Math.min(1,(frame-start)/(end-start))
    p.rect(0,296,640,64,p.grad(0,296,0,359,'#07082200','#080720a0','#07061bfa'))
    c.drawImage(p.img.logo,10,314,59,39.33)
    p.bar(82,321,2.6,29,s.tint,7)
    p.big(s.name,99,330,19.7,cream,'left',2.5)
    p.label(s.track,97,346,8.8,s.tint,'left')
    for(let i=0;i<4;i++){
      const x=421+i*51
      p.bar(x,345,46,3,'#f0f2ff52',1.1)
      if(i<=phase)p.bar(x,345,i<phase?46:Math.max(1,a*46),3,i<phase?s.tint:gold,1.1)
    }
    const fadeIn=phase?smooth(-1,10,frame-start):1
    const fadeOut=phase===3?1:smooth(0,8,end-frame)
    c.save()
    c.globalAlpha=fadeIn*fadeOut
    p.big(s.phases[phase],622+11*(1-fadeIn),330,17.4,cream,'right',2.7)
    c.restore()
    p.label('0'+(s.id+1)+' / 08',422,331,9.4,gold)
  }
  function render(frame,state){
    draw(p,frame,state);lower(frame,state)
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must proceed forwards')
    while(next<=frame){
      const {shot,g}=seek(next)
      if(next===shot.start){
        game.sound.cut();game.sound.music(g.stage,true,shot.position)
      }
      for(const type of g.cues)game.sound.play(type,{stage:g.stage})
      next++
    }
    if(audioOnly)return
    const state=seek(frame),n=frame-state.shot.start
    if(state.shot.start&&n<23){
      const old=seek(state.shot.start-1)
      const scene=Object.assign(new Riot.Scene(old.g.stage),old.g.scene)
      const g={...old.g,scene}
      for(let i=0;i<=n;i++)scene.step(++g.tick)
      render(frame,{...old,g})
      const x=-136+787*glide(0,23,n,.29)
      c.save()
      p.poly([0,0,x+103,0,x,360,0,360],ink);c.clip()
      render(frame,state)
      c.restore()
      p.bar(x-4,0,17,360,ink,103)
      p.bar(x,0,5,360,gold,103)
      p.bar(x+8,0,2,360,stages[state.g.stage].tint,103)
    }else render(frame,state)
    if(frame<14||frame>=frames-39){
      c.save()
      c.globalAlpha=frame<14?smooth(14,0,frame):smooth(frames-39,frames-1,frame)
      p.rect(0,0,640,360,ink)
      c.restore()
    }
    return c.canvas.toDataURL('image/jpeg',.987).split(',')[1]
  }
}
module.exports={frames,clips,install}
