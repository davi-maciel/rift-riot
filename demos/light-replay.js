// A single performance for the two live cameras and the Afterglow edit.
// Everything, including scenery and lighting, is addressed by game tick.
'use strict'
;((Riot)=>{
  const {B,stages,tracks,trials}=Riot
  const {left:L,right:R,down:D,up:U,skill:S,hp,hk,a1,a2,dash}=B
  const route=[
    // Beat counts, music offset in bars, opening duel / tour / finisher
    // clocks, lead team, opponent, closing combo and opening choreography.
    [[8,8,8],8,[2.33,53.2,29.28],[0,1,2],[1,5,7],7,288,
      [[44,R,13],[77,S],[132,R|dash],[150,R|S],[198,hk]],[[48,L,9],[84,U|L],[111,hk],[159,D|S]]],
    [[7,6,7],12,[4.35,51.31,25.5],[1,4,7],[6,2,3],4,252,
      [[37,R,12],[65,D|S],[131,R|S],[179,hp]],[[42,L,8],[63,S],[127,U|L],[155,hk]]],
    [[10,8,10],8,[14.77,21.83,53.77],[7,5,0],[5,4,3],7,276,
      [[35,R,16],[61,S],[124,R|dash],[151,R|S]],[[37,L,12],[78,U|L],[97,S],[165,D|S]]],
    [[8,9,11],16,[29.09,50.56,5.5],[4,6,1],[3,0,2],8,258,
      [[49,D,3],[53,R|U],[54,R,30],[79,hk],[138,S]],[[67,S],[125,U],[148,hk]]],
    [[9,10,9],8,[25.21,53.77,6.24],[3,7,5],[2,6,1],7,254,
      [[46,a2],[69,R,17],[92,R|S],[173,U|R],[199,hk]],[[44,L,9],[63,S],[151,L|dash],[173,hp]]],
    [[8,8,8],12,[4.14,52.31,27.72],[5,1,4],[1,3,2],9,286,
      [[55,S],[110,R,12],[129,U|R],[151,S],[196,hk]],[[42,L,10],[72,D|S],[123,R,15],[166,L|S]]],
    [[9,10,9],8,[49.76,27.25,3.4],[2,5,7],[0,1,6],7,242,
      [[47,R,15],[86,R|S],[123,hp],[155,D|S]],[[46,L,9],[68,S],[116,L|dash],[151,hk]]],
    [[11,10,15],16,[52.65,16.09,55.04],[6,0,7],[7,1,4],9,272,
      [[38,S],[91,D|S],[131,a1],[177,R|S]],[[35,L,11],[49,U|L],[76,S],[128,S],[183,L|dash]]]
  ]
  let cursor=0
  const sections=route.map(([beats,bars,times,p1,p2,combo,gap,one,two],stage)=>{
    const {bpm}=tracks.find(t=>t.id===String(stage))
    const start=cursor
    let beat=0
    const cuts=beats.map((length,i)=>{
      const at=cursor
      beat+=length
      cursor=start+Math.round(3600*beat/bpm)
      const cut={stage,at,end:cursor,tick:Math.round(60*times[i]),i}
      if(i===1)return cut
      const sequence=Array.from({length:cursor-at},()=>[0,0])
      const steps=trials[p1[0]][combo].steps.map(s=>[13+s.at,s.quick??s.buttons])
      for(const [side,list] of (i?[steps,[]]:[one,two]).entries()){
        for(const [frame,mask,n=1] of list)for(let j=frame;j<frame+n;j++)sequence[j][side]|=mask
      }
      return Object.assign(cut,{p1,p2,gap:i?80:gap,sequence,seed:2610+stage*3+i,skip:true})
    })
    return {start,end:cursor,finish:cursor,stage,label:stages[stage].name,bpm,position:bars*240/bpm,cuts}
  })
  const frames=Math.ceil(cursor/3)*3,last=sections.at(-1),finale=last.cuts.at(-1)
  while(finale.end<frames){finale.sequence.push([0,0]);finale.end++}
  last.end=last.finish=frames
  function match(cut){
    const g=new Riot.Match(cut),id=cut.stage
    g.point(0).x=480-cut.gap/2;g.point(1).x=480+cut.gap/2
    g.tick=cut.tick-1;g.frame=71;g.teams[0].meter=3
    if(g.tick>=Riot.crossing[id]*60)g.scene.entered=Math.round(Riot.crossing[id]*60)
    if(g.tick>=Riot.encoreAt*60)g.scene.encore=Riot.encoreAt*60
    g.scene.step(g.tick)
    return g
  }
  function replay(player,onTick){
    let next=0,cut,g
    const sound=player?.sound
    return (frame,audioOnly=false)=>{
      if(!Number.isInteger(frame)||frame<0||frame>=frames)throw Error('Afterglow frame out of bounds')
      const shot=sections.findLast(s=>frame>=s.start),target=shot.cuts.findLast(s=>frame>=s.at)
      // The interactive viewer needs at most one short match for a seek.
      // The recorder steps every intervening frame to retain all sound cues.
      if(!sound&&(next>frame+1||cut!==target)){next=target.at;cut=null}
      if(next>frame+1)throw Error('Audio capture requires forward playback')
      while(next<=frame){
        onTick?.(next)
        const ch=sound?sections.findLast(s=>next>=s.start):shot
        const entry=sound?ch.cuts.findLast(s=>next>=s.at):target
        if(cut!==entry){
          cut=entry
          sound?.cut()
          if(next===ch.start)sound?.music(ch.stage,true,ch.position)
          g=cut.sequence?match(cut):null
          if(player)player.game=g
        }
        const local=next-cut.at
        if(cut.sequence){
          g.step(...cut.sequence[local])
          if(sound)for(const e of g.sounds)sound.play(e)
        }else{
          const tick=cut.tick+local,id=ch.stage
          if(tick===Math.ceil(Riot.crossing[id]*60))sound?.play('arrival',{stage:id})
          if(tick===Riot.encoreAt*60+Riot.encoreSound[id])sound?.play('encore',{stage:id})
          if(next===frame&&!audioOnly){
            const u=local/(cut.end-cut.at)
            g=Riot.viewStage(id,tick/60,tick/60,-1,true)
            g.camera.x=480+Math.sin((u-.5)*2.1)*(id%2?-94:91)
            g.camera.zoom=.959+.04*Math.sin(u*1.57)
          }
        }
        next++
      }
      return {shot,cut,g}
    }
  }
  function draw(p,frame,{cut,g},renderer){
    p.paired=true;p.renderer=renderer;p.begin(frame)
    if(cut.sequence)p.fight(g,null)
    else{p.backdrop(g);p.world.front()}
    const w=p.world,gpu=w.gpu
    if(!gpu||w.fallback||gpu.lost||w.basic||w.noInk||gpu.stats.cinema!==(renderer==='gpu'))
      throw Error('The lighting comparison needs both WebGL 2 passes. '+(gpu?.cinemaError||w.gpuError||''))
    if(gpu.gl.drawingBufferWidth!==p.c.canvas.width||gpu.gl.drawingBufferHeight!==p.c.canvas.height)
      throw Error('Unable to allocate the requested resolution.')
    return w.floor
  }
  Riot.lightReplay={frames,chart:{sections,start:0,finish:frames},replay,draw}
})(globalThis.Riot)
