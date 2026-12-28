// One uninterrupted take per arena. Both versions receive the same
// accelerated clock, combat events, visitor, camera position and light mode.
'use strict'
;((R)=>{
  const {stages,shifts,encounter,encoreSound,Match,Scene}=R.v15
  const {tracks}=R
  let cursor=0
  const sections=R.transitEvents.map(({stage,entry,length,bars,from,to,actions})=>{
    const start=cursor,clip=stages[stage]
    cursor+=length
    if(stage===stages.length-1)cursor=Math.ceil(cursor/3)*3
    const {bpm}=tracks.find(t=>t.id===String(stage))
    const scene=new Scene(stage),marks=[],rows=[]
    let action=0
    const [a,b]=shifts[stage]
    for(let tick=1;tick<entry+cursor-start;tick++){
      scene.step(tick)
      const cues=[]
      if(scene.entered===tick)cues.push('arrival')
      if(scene.encore!==null&&tick-scene.encore===encoreSound[stage])cues.push('encore')
      if(tick-scene.secret===encounter[stage])cues.push('sighting')
      while(actions[action]?.[0]===tick){
        const [,type,combo]=actions[action++]
        scene.react(tick,{type,combo,high:type==='jump',pan:0})
      }
      if(tick<entry)continue
      const phase=scene.encore!==null?3:scene.age>=b?2:scene.age>=a?1:0
      const frame=start+tick-entry
      if(phase===marks.length)marks.push(frame)
      const u=(frame-start)/(cursor-start-1)
      const x=480+from+(to-from)*(.5-.5*Math.cos(Math.PI*u))
      rows.push({stage,tick,phase,cues,camera:{x,y:0,zoom:1},shake:0,scene:{...scene}})
    }
    if(marks.length!==4)throw Error('Missing chapter in '+clip.name)
    return {label:clip.name,stage,start,finish:cursor,end:cursor,marks,position:240*bars/bpm,rows}
  })
  function replay(){
    let match,change,buttons
    return (frame,fight=false)=>{
      if(!Number.isInteger(frame)||frame<0||frame>=cursor)throw Error('In Transit frame out of bounds')
      const shot=sections.findLast(s=>frame>=s.start)
      const g=shot.rows[frame-shot.start]
      if(!fight)return {shot,g}
      // Replay both sides from the same match. Seeking backwards only
      // requires rebuilding this short encounter, never the whole reel.
      const data=R.transitEvents[g.stage]
      if(!match||match.stage!==g.stage||match.tick>g.tick){
        match=new Match(data.match)
        change=0
      }
      while(match.tick<g.tick){
        if(match.done)throw Error('Fight ended before the stage cue')
        if(data.inputs[change]?.[0]===match.tick+1)buttons=data.inputs[change++]
        match.step(buttons[1],buttons[2])
      }
      if(match.scene.age!==g.scene.age||match.scene.encore!==g.scene.encore){
        throw Error('Match and stage clocks diverged')
      }
      return {shot,g,match}
    }
  }
  function draw(p,frame,{g,match},renderer='gpu'){
    const version=renderer==='classic'?R.v11:R.v12
    if(!(p.world instanceof version.World))p.world=new version.World(p)
    p.renderer='gpu';p.begin(match?match.tick:frame)
    if(match)p.fight(match,null)
    else{p.backdrop(g);p.world.front()}
    const w=p.world
    if(w.fallback||!w.gpu?.stats?.cinema||w.gpu.lost||match&&w.noInk){
      throw Error(w.gpuError||w.gpu?.cinemaError||'Both versions need Cinema lighting and WebGL 2.')
    }
  }
  R.transitReplay={frames:cursor,chart:{sections},replay,draw}
})(globalThis.Riot)
