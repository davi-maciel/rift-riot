// Both the live viewer and MP4 recorder run these button presses at 60 Hz.
// Seeking back rebuilds a short deterministic match. A draw never advances it.
'use strict'
;((Riot)=>{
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
  function replay(player,onTick){
    const audio=player?.sound
    let next=0,shot,g,lastCamera,bonus=0
    return (frame,audioOnly=false)=>{
      if(!Number.isInteger(frame)||frame<0||frame>=frames)throw Error('Orbit Break frame out of bounds')
      if(frame<next-1){next=0;shot=g=lastCamera=null;bonus=0}
      while(next<=frame){
        onTick?.(next)
        const s=sections.findLast(q=>q.start<=next)
        if(s!==shot){
          lastCamera=null;bonus=0
          if(shot?.sequence){
            audio?.cut()
            // Match the lens on the cut back to the empty deck. The first
            // fight runs straight into the gate, carrying its stage progress.
            lastCamera=g.camera
            if(s.phase===1)bonus=g.scene.age-g.tick/60
          }
          shot=s
          if(s.sequence){g=load(s,Riot);if(player)player.game=g}
        }
        const local=next-shot.start,tick=shot.tick+local
        if(shot.sequence){
          g.step(...shot.sequence[local])
          for(const e of g.sounds)audio?.play(e)
        }else{
          if(tick===Math.ceil((Riot.crossing[stage]-bonus)*60))audio?.play('arrival',{stage})
          if(tick===Riot.encoreAt*60+Riot.encoreSound[stage])audio?.play('encore',{stage})
          if(next===frame&&!audioOnly){
            g=Riot.viewStage(stage,(tick+.0001)/60,tick/60+bonus)
            // The tour lens eases to the incoming fight's framing, or away
            // from the outgoing one. The actual fights keep their own camera.
            const edge=lastCamera?local:shot.end-next-1
            const target=lastCamera||{x:480,y:0,zoom:1}
            const t=Riot.fade(edge/95),u=t*t*(3-2*t)
            for(const k of ['x','y','zoom'])g.camera[k]=target[k]+u*(g.camera[k]-target[k])
          }
        }
        next++
      }
      return {shot,g}
    }
  }
  function draw(p,frame,state,renderer){
    const {g,shot}=state
    p.renderer=renderer
    p.begin(frame)
    if(shot.sequence)p.fight(g,null)
    else{p.backdrop(g);p.world.front()}
    const w=p.world
    if(renderer==='gpu'){
      if(!w.gpu||w.fallback||w.gpu.lost)throw Error('WebGL 2 is unavailable. '+(w.gpuError||''))
      if(w.gpu.gl.drawingBufferWidth!==p.c.canvas.width||w.gpu.gl.drawingBufferHeight!==p.c.canvas.height)
        throw Error('The browser could not allocate the requested drawing buffer.')
    }
    return w.floor
  }
  Riot.orbitReplay={frames,chart,load,replay,draw}
})(globalThis.Riot)
