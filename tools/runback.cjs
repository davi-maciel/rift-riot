// Run It Back • v19. All five sets of inputs came from completed matches in
// the same two-browser session. The guide and room are operated offline so
// recording (including scrubbing a proof) can't send or expose an invitation.
'use strict'
for(const script of ['data','engine','rollback','cues'])require('../src/'+script+'.js')
const games=require('../demos/v19-inputs.json')
const bar=number=>Math.round(14400*number/Riot.tracks[1].bpm)
const frames=bar(32)
const stops=[
  [0,'Online Versus • Match rules'],
  [bar(2),'Team select • Choose assists'],
  [bar(4),'Fight room • Ready up'],
  [bar(6),'Hadal Lift • Request a pause'],
  [bar(7.4),'Time out • Controls and combos'],
  [bar(12),'Hadal Lift • Resume together'],
  [bar(14),'Moonfall • Heavy metal'],
  [bar(17),'Cloud Express • Above the clouds'],
  [bar(20),'Neon Ward • Team hyper'],
  [bar(23),'Sunset Line • Tiebreaker'],
  [bar(29),'Final score • Player card']
]
const chapters=()=>stops.map(([start,title],i)=>[start,stops[i+1]?.[0]??frames,title])
const first=[0,2350,310,2228,games[4].frames-(bar(29)-bar(23))]
const clips=()=>games.map((game,i)=>{
  const start=bar([6,14,17,20,23][i]),finish=bar([14,17,20,23,29][i])
  const pause=i===0?bar(12)-stops[4][0]:0
  return {start,finish,first:i?first[i]:281-(stops[4][0]-start),pause,
    stage:game.stage,game,wins:i?games[i-1].score:[0,0]}
})
const proof=()=>[12,70,157,218,270,301,355,404,463,498,552,602,645,712,757,879,943,1046,1190,1283,1350,1402,1484,1501,1590,1686,
  ...clips().slice(1).flatMap(f=>Array.from({length:Math.floor((f.finish-f.start)/45)},(_,i)=>f.start+20+i*45)),
  bar(29)+22,bar(30),bar(31),frames-60]
function install({fights,frames}){
  const {Draft,Match,Intermission,checksum,fighters,ink,aqua,pink,gold,cream}=Riot
  const a=game,p=a.paint,canvas=p.c.canvas,events=window.events=[]
  canvas.width=1536;canvas.height=864
  a.lowFX=false;a.mode=5;a.watching=false;a.side=0;a.input.prompts='ps4'
  const one=fights[0],rec=one.game,final=fights.at(-1)
  const bar=x=>Math.round(x*14400/Riot.tracks[1].bpm)
  const freeze=bar(12)-one.pause
  const names=['Emerald','Crimson'],card={name:names[0],saved:true,rivals:[],score:()=>[...n.wins,0]}
  const n=a.online=Object.assign(Object.create(Riot.Online.prototype),{
    a,card,names,side:0,other:1,status:'waiting',ruleRow:0,door:{saved:true},
    ready:[false,false],wins:[0,0],link:{ping:rec.pings[0],send(){}},progressAt:Infinity,
    hover(){},publish(){}
  })
  let next=0
  a.sound.emit=e=>{if(e.type!=='dim')events.push([next/60,e])}
  a.sound.music('menu',true)
  function setup(i){
    if(!i){a.go('lobby');a.sound.play('select')}
    if(i===bar(.5))n.command('right')
    if(i===bar(1))n.command('left')
    if(i===bar(1.4)){n.copiedUntil=Infinity;a.sound.play('pick',{size:1,side:0})}
    if(i===bar(2)){
      n.status='paired';n.rival={name:names[1]}
      a.draft();a.arena=one.stage
    }
    if(a.screen==='select'){
      for(const side of [0,1]){
        const t=i-bar(2)-11*side-10,j=Math.floor(t/69),k=t%69
        if(j<0||j>2)continue
        const id=(side?rec.p2:rec.p1)[j],slot=fighters[id].assists.indexOf(rec.assists[side][id])
        if(k===0)a.selection.aim(side,id)
        if(k===12)Draft.start(a,side,id)
        if(k===23&&a.pending[side].slot!==slot){
          a.pending[side].slot=slot;a.sound.play('cursor')
        }
        if(k===47)Draft.route(a,side,'ok',0,()=>a.selection.pick(side))
      }
      a.selection.step()
    }
    if(i===bar(4.65)||i===bar(5.04)){
      n.ready[Number(i===bar(4.65))]=true;a.sound.play('select')
      if(n.ready.every(Boolean))n.offered={n:1}
    }
    if(i===bar(5.25)){
      if(a.screen!=='room'||JSON.stringify(a.picks)!==JSON.stringify([rec.p1,rec.p2]))throw Error('Draft mismatch')
      a.game=new Match(rec);a.go('versus');a.faceOff()
    }
  }
  function step(g,r,voices){
    const tick=g.tick
    if(g.done||tick>=r.frames)throw Error('Input range exceeded at '+tick)
    g.step(r.inputs[0][tick],r.inputs[1][tick])
    if(voices)for(const s of g.sounds)a.sound.play(s)
  }
  function settle(r){
    while(a.game.tick<r.frames)step(a.game,r,false)
    if(!a.game.done||checksum(a.game)!==r.checksum)throw Error('Replay mismatch in stage '+r.stage)
    const score=n.wins.slice()
    if(a.game.winner>=0)score[a.game.winner]++
    if(score.join()!==r.score.join())throw Error('The set score changed')
    n.wins=score
  }
  function begin(f){
    const i=fights.indexOf(f),r=f.game
    if(i){settle(fights[i-1].game);a.sound.cut()}
    a.picks=[r.p1,r.p2];a.arena=f.stage;a.assists=r.assists
    a.game=new Match(r);n.net={game:a.game};n.offered=null
    n.ready=[false,false];n.pause=new Intermission(n)
    a.go('fight')
    for(let j=0;j<f.first;j++)step(a.game,r,false)
  }
  function interlude(i){
    const v=n.pause
    // The first online check settled its pause at tick 281. The guide
    // runs entirely on menu time. Both fighters remain on that same tick.
    if(i===freeze){
      if(a.game.tick!==281)throw Error('Pause drift')
      v.state='paused';a.go('pause')
    }
    if(i===freeze+63){a.index=1;a.sound.play('cursor')}
    if(i===freeze+85){a.guide(0);a.sound.play('select')}
    if(i===bar(9.1)){a.page=2;a.sound.play('cursor')}
    if(i===bar(10)){a.go('pause');a.sound.play('back')}
    if(i===bar(10.15)){v.ready[1]=true;a.sound.play('select')}
    if(i===bar(12)-180){v.ready[0]=true;v.state='countdown';a.sound.play('select')}
    v.deadline=performance.now()+(bar(12)-i)*1000/60
  }
  function closing(i){
    if(i===final.finish){
      settle(final.game)
      const g=a.game,s=g.winner
      n.pause=null;n.ready=[false,false]
      a.go('result')
      a.sound.play('result',{win:s===0,draw:false,local:false,id:g.point(s).id,side:s})
    }
    if(i===bar(30.5)){
      a.go('lobby');n.status='waiting';n.copiedUntil=0
      card.rivals=[{name:names[1],w:n.wins[0],l:n.wins[1],d:0}]
      n.profile={index:0,page:0}
      a.sound.play('select')
    }
  }
  const wipes=[bar(2),bar(4),bar(5.25),one.start,...fights.slice(1).map(f=>f.start),final.finish,bar(30.5)]
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must run forwards')
    while(next<=frame){
      a.tick=next;a.elapsed++
      const f=fights.findLast(f=>f.start<=next)
      if(!f)setup(next)
      else if(next>=final.finish)closing(next)
      else if(next>=freeze&&next<bar(12))interlude(next)
      else{
        if(next===f.start)begin(f)
        if(next===freeze-97){n.pause.state='asked';a.sound.play('cursor')}
        if(n.pause.pending)n.pause.deadline=performance.now()+12000-(next-freeze+97)*1000/60
        if(next===bar(12)){n.pause.clear();a.go('fight')}
        n.link.ping=f.game.pings[Math.floor(a.game.tick/60)]??n.link.ping
        step(a.game,f.game,true)
      }
      next++
    }
    if(audioOnly)return
    p.draw(a)
    for(const cut of wipes){
      const k=frame-cut
      if(Math.abs(k)>7)continue
      const x=-288+k*114
      p.bar(x-39,0,834,360,pink,134)
      p.bar(x-17,0,811,360,ink,134)
      for(let j=0;j<3;j++)p.bar(x+738+j*21,0,15,360,[gold,cream,aqua][j],134)
    }
    if(frame>frames-43)p.rect(0,0,640,360,'rgba(1,0,15,'+((frame-frames+43)/42)+')')
    return canvas.toDataURL('image/jpeg',.975).split(',')[1]
  }
}
module.exports={frames,clips,chapters,proof,install}
