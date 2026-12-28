// Link Up • v15. The two test browsers played an eight-arena set using
// the public room service and a forced relay. Replay only what both accepted.
// Nothing here drives the opponent, awards damage or replaces match RNG.
for(const name of ['data','engine','rollback','cues'])require('../src/'+name+'.js')
require('../demos/v15-rules.js')
const games=require('../demos/v15-inputs.json')
// First input index, length in bars, music downbeat in bars.
const cuts=[
  [1095,6,16], [2694,5,24], [658,5,32], [204,6,40],
  [281,4,24], [1492,6,32], [2208,6,24], [2403,10,48]
]
const beats=(bars,bpm)=>Math.round(14400*bars/bpm)
let cursor=beats(4,116)
const chapters=games.map((game,i)=>{
  const [first,bars,offset]=cuts[i]
  const {stage}=game,start=cursor,track=Riot.tracks[stage+2]
  cursor+=beats(bars,track.bpm)
  if(first+cursor-start>game.frames)throw Error('Missing inputs for '+track.title)
  return {stage,first,start,finish:cursor,position:offset*240/track.bpm,game,
    wins:i?games[i-1].score:[0,0]}
})
const frames=Math.ceil((cursor+beats(3,116))/3)*3
function clips(){return chapters}

// The short introduction walks through the game UI with the actual first
// lineup. Never create a live invitation or expose room keys in a film.
function install({fights,frames}){
  const {ink,aqua,cream,gold,pink,fade,stages}=Riot
  const {Match,checksum}=Riot.v15
  const a=window.game,p=a.paint,c=p.c
  const events=window.events=[],closing=fights.at(-1).finish
  const wipes=[65,173,231,343,422,...fights.map(ch=>ch.start),closing,closing+127]
  const n=a.online={side:0,other:1,ready:[false,false],wins:[0,0],status:'waiting',ping:fights[0].game.pings[0],
    rules:{seconds:99,meter:1,target:0},ruleRow:0,
    resultItems:()=>['Rematch','Back to room','Leave room']}
  let next=0
  a.mode=5;a.watching=false;a.side=0
  a.sound.emit=e=>events.push([next/60,e])
  function menus(frame){
    const rec=fights[0].game
    if(!frame){a.sound.music('title',true);a.sound.play('title');a.screen='home';a.index=5}
    if(frame===65){
      a.screen='lobby';a.sound.play('select')
      n.lobbyAction='Copy invite link'
    }
    if(frame===126){
      a.sound.play('pick',{size:1})
      n.copied=true;n.lobbyAction='Link copied!'
    }
    if(frame===173){
      n.status='invited';n.side=1;n.copied=false;n.lobbyAction='Join fight'
    }
    if(frame===227)a.sound.play('select')
    if(frame===231){
      n.side=0;n.status='paired';a.screen='select';a.index=0
      a.assists=rec.assists;a.picks=[[],[]]
      a.sound.play('draft')
    }
    for(let i=0;i<3;i++){
      if(frame===255+30*i){a.picks[1].push(rec.p2[i]);a.sound.play('cursor')}
      if(frame===277+33*i){
        a.picks[0].push(rec.p1[i])
        a.index=rec.p1[i+1]??0
        a.sound.play('pick',{id:i===0?rec.p1[i]:undefined,size:i+1,side:0})
      }
    }
    if(frame===343){a.screen='room';a.arena=rec.stage;a.index=0;a.elapsed=0}
    if(frame===371||frame===406){
      n.ready[Number(frame===371)]=true
      a.sound.play('select')
    }
    if(frame===422){
      a.screen='versus';a.elapsed=0
      a.game=new Match(rec)
      a.sound.play('versus',{id:rec.p1[0],side:0,pan:-.35,intro:false})
    }
  }
  function play(ch){
    const {game:rec,first}=ch
    if(next===ch.start){
      a.sound.cut()
      a.sound.music(ch.stage,true,ch.position)
      n.wins=ch.wins;n.ready=[false,false]
      a.picks=[rec.p1,rec.p2];a.arena=ch.stage;a.assists=rec.assists
      a.screen='fight';a.elapsed=0;a.game=new Match(rec)
      // Play the lead-in even for late cuts so geometry, lighting,
      // assists, cut-ins and the camera all arrive at the real tick.
      for(let i=0;i<first;i++)a.game.step(rec.inputs[0][i],rec.inputs[1][i])
      n.ping=rec.pings[0]
    }
    const i=first+next-ch.start
    n.ping=rec.pings[Math.floor(i/60)]??n.ping
    a.game.step(rec.inputs[0][i],rec.inputs[1][i])
    for(const e of a.game.sounds)a.sound.play(e)
  }
  function outro(frame){
    const t=frame/60
    p.begin(next-1)
    c.save();c.translate(320,180);c.scale(1+.025*t,1+.025*t)
    c.drawImage(p.img.title,-320,-180,640,360);c.restore()
    p.rect(0,0,640,360,p.grad(0,0,457,45,'#020427f7','#080629d7','#06042138'))
    p.rect(0,233,640,127,p.grad(0,233,0,360,'#04032200','#070620ec'))
    const size=290+38*Math.exp(-.1*frame)+5*t
    c.drawImage(p.img.logo,173-size/2,101-size/3,size,size*2/3)
    p.bar(-15,215,261,36,pink,13)
    p.bar(-23,211,262,36,gold,13)
    p.big('Link Up',28,229,26,ink)
    p.label('V15',214,229,13,ink,'right')
    for(let j=0;j<3;j++)p.bar(247+j*9,211,5,36,[gold,cream,aqua][j],13)
    p.label('Invite a friend   /   Online versus',27,284,11.8,aqua)
    p.text('davi-maciel.github.io/rift-riot',26,311,21,cream,'left','Condensed',0,2)
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must run forwards')
    while(next<=frame){
      a.tick=next;a.elapsed++
      const ch=fights.findLast(f=>f.start<=next)
      if(!ch)menus(next)
      else if(next<closing)play(ch)
      else if(next===closing){
        if(!a.game.done||checksum(a.game)!==ch.game.checksum)throw Error('Final bout changed')
        n.wins=ch.game.score
        a.screen='result';a.index=0;a.elapsed=0
        const side=a.game.winner
        a.sound.cut();a.sound.music('win',true)
        a.sound.play('result',{win:side===0,id:a.game.point(side).id,side})
      }
      next++
    }
    if(audioOnly)return
    if(frame>=closing+127)outro(frame-closing-127)
    else p.draw(a)
    if(a.screen==='fight'){
      const ch=fights.findLast(f=>f.start<=frame)
      const age=frame-ch.start,stage=stages[ch.stage]
      if(age<103){
        c.save()
        c.globalAlpha=fade((103-age)/17)
        const x=320+Math.max(0,17-age)**2*.45
        p.bar(x-78,335,153,22,ink,5)
        p.big(stage.name,x,346,13.6,stage.tint,'center')
        c.restore()
      }
    }
    for(const cut of wipes){
      const d=frame-cut
      if(d< -7||d>7)continue
      const x=-150+d*112
      p.bar(x-24,0,832,360,pink,123)
      p.bar(x,0,816,360,ink,123)
      p.bar(x+728,0,54,360,gold,123)
      p.bar(x+790,0,12,360,cream,123)
      p.bar(x+812,0,9,360,aqua,123)
    }
    if(frame<10||frame>=frames-36){
      const opacity=Math.max(1-frame/10,1-(frames-1-frame)/35)
      p.rect(0,0,640,360,'rgba(0,0,0,'+fade(opacity)+')')
    }
    return c.canvas.toDataURL('image/jpeg',.978).split(',')[1]
  }
}
module.exports={frames,clips,install}
