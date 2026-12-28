// Showtime • v16. All 24 examples drive the actual move viewer. The opening
// fight replays confirmed inputs from a Chrome / WebKit online test match.
'use strict'
for(const name of ['data','engine','preview','rollback','cues'])require('../src/'+name+'.js')
const tape=require('../demos/v16-inputs.json')
const ticks=(beats,bpm)=>Math.round(3600*beats/bpm)
const draft=ticks(4,116),ready=draft+271,face=draft+348
const live=ticks(18,116)
const cards=[
  // scene, lead, beats per move, downbeat in bars, start of scenery
  [5,2,[5,6,5],16,52.1],
  [0,0,[6,6,6],8,24.6],
  [1,1,[5,6,5],24,47.45],
  [2,7,[8,8,8],32,36.1],
  [3,4,[8,8,8],8,51.7],
  [4,3,[7,6,7],10,25.78],
  [6,5,[7,7,6],24,46.65],
  [7,6,[8,8,8],32,50.22]
]
let cursor=live
const parts=cards.map(([stage,id,beats,bar,clock],round)=>{
  const name=Riot.fighters[id].name,bpm=Riot.tracks[stage+2].bpm
  const start=cursor,at=n=>start+ticks(n,bpm)
  // Four bars from a confirmed fight. Leave a separate four-bar passage
  // for the curtain call and the 17 pairs of mechanical feathers.
  let count=round===0?16:stage===6?16:0
  const shots=beats.map((span,index)=>{
    const row=8+index,start=at(count)
    count+=span
    const end=at(count),v=new Riot.MovePreview(id,row)
    const hits=[]
    for(let n=0;n<end-start;n++){
      for(const e of v.step())if(e.hit)hits.push(n)
    }
    if(v.looped||!hits.length||hits.at(-1)>end-start-13)throw Error('Check '+v.entry.move.name+' edit')
    return {row,start,end,move:v.entry.move.name,first:hits[0],last:hits.at(-1),hits:hits.length,damage:v.damage}
  })
  cursor=at(count)
  const online=round?null:{draft,ready,face,tape,first:tape.frames-ticks(16,bpm)}
  return {id,name,stage,clock,position:bar*240/bpm,online,start,shots,finish:cursor}
})
const frames=3*Math.ceil((cursor+ticks(8,116))/3)
function clips(){return parts}
function chapters(){
  const labels=[[0,'Rift Riot'],[draft,'Shared team select'],[live,'Online versus']]
  for(const ch of parts){
    if(ch.stage===6)labels.push([ch.start,'Midnight Masque'])
    for(const s of ch.shots)labels.push([s.start,[ch.name,s.move,Riot.stages[ch.stage].name].join(' • ')])
  }
  labels.push([cursor,'Showtime'])
  return labels.map(([start,name],i)=>[start,labels[i+1]?.[0]??frames,name])
}

// This function is serialized into the same browser that runs the game.
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c,events=window.events=[]
  const {ink,gold,cream,pink,aqua,fade,fighters,stages,notation,viewStage}=Riot
  const {online,start:live}=fights[0],{draft,ready,face,tape:rec}=online
  const last=fights.at(-1).finish
  const n={side:0,other:1,ready:[false,false],wins:[0,0],status:'paired',ping:rec.pings[0],hover(){},publish(){}}
  n.rules={seconds:99,meter:1,target:0}
  const cuts=[draft,ready,face,live,...fights.slice(1).map(ch=>ch.start),fights[0].shots[0].start,
    fights.find(ch=>ch.stage===6).shots[0].start,last]
  let next=0,v
  c.canvas.width=1920;c.canvas.height=1080
  a.input.prompts='ps4';a.input.quick=false;a.renderer='gpu';a.lowFX=false
  a.sound.emit=e=>events.push([next/60,e])
  function opening(){
    if(!next){a.sound.music('title',true);a.sound.play('title');a.index=2}
    if(next===62){a.index=5;a.sound.play('cursor')}
    if(next===draft){
      a.mode=5;a.online=n;a.draft()
      a.assists=rec.assists;a.arena=rec.stage
    }
    const age=next-draft,d=a.selection
    if(age>=0&&next<ready){
      // Both cursors hover Nyx at the same time. The host and guest have
      // independent confirm times, just like the two test clients.
      if(age===20)d.aim(0,1)
      if(age===27)d.remote(1,0,5)
      if(age===39)d.remote(1,0,1)
      if(age===76)d.aim(0,rec.p1[0])
      if(age===82)d.remote(1,0,rec.p2[0])
      for(let i=0;i<3;i++){
        if(age===96+i*61)d.pick(0,false)
        if(age===114+i*60){
          a.picks[1].push(rec.p2[i])
          d.remote(1,i,rec.p2[Math.min(2,i+1)])
        }
      }
      d.step()
    }
    if(next===ready&&!(a.screen==='room'&&a.picks.every((r,i)=>r.join()===[rec.p1,rec.p2][i].join())))throw Error('Missing draft')
    if(next===ready+16||next===ready+54){n.ready[Number(next===ready+16)]=true;a.sound.play('select')}
    if(next===face){
      a.screen='versus';a.elapsed=0
      a.game=new Riot.Match(rec)
      a.sound.play('versus',{id:rec.p1[0],side:0,pan:-.31,intro:false})
    }
  }
  function battle(){
    if(next===live){
      a.screen='fight';a.elapsed=0;n.ready=[false,false];n.playing=true
      for(let i=0;i<online.first;i++)a.game.step(rec.inputs[0][i],rec.inputs[1][i])
    }
    const i=online.first+next-live
    n.ping=rec.pings[Math.floor(i/60)]??n.ping
    a.game.step(rec.inputs[0][i],rec.inputs[1][i])
    for(const e of a.game.sounds)a.sound.play(e)
    if(i===rec.frames-1&&(!a.game.done||Riot.checksum(a.game)!==rec.checksum))throw Error('Online replay diverged')
  }
  function advance(ch,shot){
    if(next===ch.start){
      a.sound.cut();a.sound.music(ch.stage,true,ch.position)
    }
    if(!shot){
      if(ch.online)battle()
      if(ch.stage===6&&next-ch.start===Math.round((Riot.encoreAt-ch.clock)*60)+Riot.encoreSound[6])
        a.sound.play('encore',{stage:6,pan:0})
      return
    }
    if(next===shot.start){
      v=new Riot.MovePreview(ch.id,shot.row)
      v.game.stage=ch.stage;v.game.scene.stage=ch.stage
      if(ch.stage===2)Riot.broadcastStyle=shot.row-8
    }
    for(const e of v.step())a.sound.play(e)
    if(next===shot.end-1&&(v.damage!==shot.damage||v.looped))throw Error('Changed input for '+shot.move)
  }
  function focus(ch,shot,frame){
    const f=fighters[ch.id],d=frame-shot.start
    const g=v.view(),scene=g.scene
    // A chapter has one uninterrupted stage clock behind its three takes.
    // Offset only the presentation. Move timing and contact stay untouched.
    const t=ch.clock+(frame-(ch.online?ch.shots[0].start:ch.start))/60
    const play=viewStage(ch.stage,t,t,-1,true)
    Object.assign(play.scene,{pulse:scene.pulse,alert:scene.alert,
      superAt:play.tick-g.tick+scene.superAt,hitAt:play.tick-g.tick+scene.hitAt})
    Object.assign(g,{tick:play.tick,scene:play.scene})
    p.begin(frame);p.fight(g,null)
    const accent=f.color
    p.rect(0,313,640,47,ink)
    p.rect(0,312,640,2,accent)
    p.bar(-10,314,49,46,accent,10)
    p.big('0'+(shot.row-7),23,337,23,ink,'center')
    p.label(f.name+'    /    '+stages[ch.stage].name,58,325,9.1,accent,'left',178)
    p.big(shot.move,55,345,21.6,cream,'left',0,184)
    const cmd=notation(v.entry,'ps4')
    p.bar(241,314,143,46,'#191c42',11)
    p.sequence(cmd,319-p.inputWidth(cmd,23)*.5,337,23,132)
    p.label('HITS',425,326,9,aqua,'center')
    p.big(v.game.teams[0].best,425,345,20,cream,'center')
    p.label('DAMAGE',486,326,9,aqua,'center')
    p.big(v.damage,486,345,20,v.damage?gold:cream,'center')
    p.bar(518,314,133,46,'#191c42',11)
    p.label('HYPER',580,326,9,gold,'center')
    const progress=fights.indexOf(ch)*3+shot.row-7
    p.big(String(progress).padStart(2,'0')+' / 24',580,345,18,cream,'center')
    for(let i=0;i<3;i++){
      const q=shot.row-8-i
      p.rect(521+40*i,356,37,3,'#3b4166')
      p.rect(521+40*i,356,37*(q>0?1:q<0?0:fade((d+1)/(shot.end-shot.start))),3,accent)
    }
  }
  function gala(ch,frame){
    const d=frame-ch.start,t=ch.clock+d/60
    const g=viewStage(6,t,t,-1,true)
    g.camera.x=480+69*(1-fade(d/242))**2;g.camera.track=g.camera.x
    p.begin(frame);p.backdrop(g);p.world.front()
    const slide=41*(1-fade(d/28)+fade((d-353)/32))**2
    c.save();c.translate(0,slide)
    p.bar(34,313,144,31,pink,8);p.bar(37,310,142,31,ink,8)
    p.big('Midnight Masque',48,326,18.5,cream,'left',0,126)
    p.bar(183,310,86,31,gold,8);p.label('New arena',230,326,11,ink,'center')
    c.restore()
  }
  function close(frame){
    const t=frame-last
    p.begin(frame)
    const g=viewStage(7,59+t/60,59+t/60,-1,true)
    g.camera.x=430-42*fade(t/250);g.camera.track=359
    p.backdrop(g);p.world.front()
    p.rect(0,0,640,360,p.grad(0,0,511,50,'#020427fc','#080629e9','#06042106'))
    const size=302+26*Math.exp(-.12*t)+t*.08
    c.drawImage(p.img.logo,179-size/2,111-size/3,size,size*2/3)
    p.bar(-17,222,283,42,pink,14)
    p.bar(-11,217,278,42,gold,14)
    p.big('Showtime',28,239,31,ink);p.label('V16',246,239,15,ink,'right')
    for(let j=0;j<3;j++)p.bar(274+j*10,217,5,42,[gold,cream,aqua][j],14)
    p.label('8 fighters    /    24 hypers',26,288,13,aqua)
    p.text('davi-maciel.github.io/rift-riot',26,315,21,cream,'left','Condensed',0,2)
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next||frame>=frames)throw Error('Invalid capture order')
    let ch,shot
    while(next<=frame){
      a.tick=next;a.elapsed++
      ch=fights.findLast(c=>next>=c.start)
      shot=ch?.shots.find(s=>s.start<=next&&next<s.end)
      if(next<live)opening()
      else if(next<last)advance(ch,shot)
      else if(next===last){a.sound.cut();a.sound.music('win',true)}
      next++
    }
    if(audioOnly)return
    if(frame>=last)close(frame)
    else if(shot)focus(ch,shot,frame)
    else if(ch?.stage===6)gala(ch,frame)
    else p.draw(a)
    if(p.world?.fallback||p.world?.gpuError||p.world?.gpu?.cinemaError)throw Error('WebGL capture at '+frame+' failed')
    for(const cut of cuts){
      const i=frame-cut
      if(Math.abs(i)>7)continue
      const x=-166+i*122
      p.bar(x-23,0,842,360,pink,126)
      p.bar(x,0,828,360,ink,126)
      p.bar(x+749,0,59,360,gold,126)
      p.bar(x+815,0,12,360,cream,126)
      p.bar(x+837,0,9,360,aqua,126)
    }
    if(frame<10||frame>=frames-39){
      const opacity=Math.max(1-frame/10,1-(frames-1-frame)/38)
      p.rect(0,0,640,360,'rgba(0,0,0,'+fade(opacity)+')')
    }
    return c.canvas.toDataURL('image/jpeg',.981).split(',')[1]
  }
}
module.exports={frames,clips,install,chapters}
