// A music-timed tour. Each chapter cuts from a clean sighting to an uninterrupted
// stretch of a standard fight. Only controller inputs are recorded, at 60 Hz.
require('../src/data.js')
require('../src/engine.js')
require('../demos/v15-rules.js')
const {Match,Bot,crossing}=Riot.v15
// stage, rhythm, measures, teams, seed
const cards=[
  [4,136,10,[0,3,5],[1,2,4],18],
  [5,114,8,[3,5,7],[6,4,1],36],
  [6,144,10,[2,7,0],[4,5,3],22],
  [0,126,6,[7,2,5],[0,3,1],29],
  [1,109,6,[5,1,4],[6,0,7],21],
  [2,162,8,[4,0,5],[7,6,2],38],
  [3,152,8,[4,6,3],[3,5,0],35],
  [7,174,14,[1,0,7],[5,6,2],14]
]
const intro=126,credits=249
const chapters=[]
let at=0
for(const [stage,bpm,bars,p1,p2,seed] of cards){
  const start=at
  at+=Math.round(14400*bars/bpm)
  const slug=start===0?intro:start
  const play=slug+(stage<4?180:206)
  const end=stage===7?at-287:at
  chapters.push({stage,bpm,bars,p1,p2,seed,start,slug,play,end,finish:at,length:end-play})
}
const frames=3*Math.ceil((at+credits)/3)
function match(ch,seed=ch.seed,decider=false){
  const {p1,p2,stage,length}=ch
  const config={stage,p1,p2,skip:true,seed}
  const g=new Match(config)
  const bots=[new Bot(0,3),new Bot(1,decider?1:2)]
  const sequence=[]
  let first=null,fin=null
  // Slip the opening of each clip to keep the actual location change in shot.
  const lead=Math.floor(length*(stage===3?.28:.42))
  for(let i=0;i<9999;i++){
    const pair=bots.map(b=>b.input(g))
    sequence.push(pair)
    g.step(...pair)
    if(!decider){
      if(first===null&&g.scene.age>=crossing[stage])first=i-lead
      if(i>lead+3500)throw Error('Route did not advance')
      if(first!==null&&i+1>=first+length)break
    }else{
      if(g.winner!==null&&fin===null){fin=i;first=fin-144}
      if(fin!==null&&i>=first+286)break
    }
    if(g.done)break
  }
  return {...config,sequence,first,fin,won:g.winner,combo:Math.max(...g.teams.map(t=>t.best))}
}
function clips(){
  return chapters.map(ch=>({...ch,game:match(ch),decider:ch.stage===7?match(ch,1,true):null}))
}
module.exports={match,clips,chapters,frames}

// Installed in Chromium by the recorder. Keep this function self-contained.
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c
  const {cream,gold,pink,aqua,ink,fade,smooth,stages}=Riot
  const events=window.events=[]
  const cuts=fights.flatMap(ch=>[ch.slug,ch.play,ch.end]).concat(fights.at(-1).finish)
  let next=0
  a.sound.emit=e=>events.push([next/60,e])
  a.mode=2;a.watching=false
  function run(rec,frame){
    if(!frame){
      a.game=new Riot.v15.Match(rec)
      for(let i=0;i<rec.first;i++)a.game.step(...rec.sequence[i])
      a.sound.cut()
    }
    const buttons=rec.sequence[rec.first+frame]
    if(!buttons)throw Error('Clip overrun on '+rec.stage+' at '+frame)
    a.game.step(...buttons)
    for(const event of a.game.sounds)a.sound.play(event)
  }
  function cinematic(ch,frame){
    const id=ch.stage,meta=stages[id]
    const elapsed=frame-ch.slug,u=elapsed/60
    // Live clean views make the discoveries easier to spot at mobile size.
    const start=[.3,23.7,24,24.2,1.4,5.6,4.6,30.8][id]
    const cameo=[2.59,2.27,2.42,.88,2.48,2.38,2.68,3.59][id]+u
    const g=Riot.viewStage(id,start+u,start+u,cameo)
    g.camera.x=480+67*Math.sin(u*.67+id*1.7)
    g.scene.best=ch.game.combo
    p.begin(frame);p.backdrop(g);p.world.front()
    const k=smooth(1,19,elapsed)*smooth(ch.play-4,ch.play-17,frame)
    c.save();c.globalAlpha=k
    p.rect(0,237,640,123,p.grad(0,237,0,355,'#0f103500','#070a2ce9'))
    c.translate(-40*(1-k),0)
    p.bar(-18,271,273,49,ink+'ed',11)
    p.bar(-25,271,86,49,gold,11)
    p.bar(57,271,5,49,pink,11)
    p.big('0'+(1+id),31,295,30,ink,'center')
    p.big(meta.name,75,292,25,cream,'left',0,176)
    p.label(meta.tag,77,311,9.7,meta.tint)
    p.label(meta.track,616,306,10.5,cream,'right')
    p.label('Now playing',616,290,8.8,gold,'right')
    c.restore()
  }
  function cover(frame,end=false){
    p.begin(frame)
    const t=frame/60
    if(end){
      c.drawImage(p.img.title,0,0,640,360)
      p.rect(0,0,640,360,'#07042cbd')
      p.speedLines(frame*.29,320,161,'#6885fc55',54)
    }else{
      for(const [i,id] of [4,5,6,7].entries()){
        c.save()
        p.bar(160*i-38,0,161,360,'#070622',76);c.clip()
        p.backdrop(Riot.viewStage(id,t+[4,4,6,31][i]))
        p.world.front()
        c.restore()
      }
      for(let i=1;i<4;i++)p.bar(i*160-39,0,3.5,360,ink,76)
      p.rect(0,0,640,360,p.grad(0,0,0,360,'#08092a48','#050627a2','#09072be3'))
    }
    const size=end?364+frame*.076:352+26*Math.exp(-frame*.065)+frame*.14
    c.drawImage(p.img.logo,320-size*.5,17,size,size*.667)
    p.bar(192,272,248,33,pink,9);p.bar(189,269,248,33,ink,9)
    p.big('Living arenas',320,285,24,gold,'center')
    p.label(end?'Press B for Stage Tour    /    Enter hides the HUD':'Eight locations    /    Three on three',320,327,11.4,cream,'center')
    if(!end&&frame<13)p.rect(0,0,640,360,'rgba(5,3,32,'+(1-frame/13)+')')
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must proceed forwards')
    let ch
    while(next<=frame){
      ch=fights.findLast(k=>k.start<=next)
      if(next===ch.start){
        a.sound.cut();a.sound.music(ch.stage,true)
        if(next===0)a.sound.play('title')
      }
      if(next===ch.slug){
        a.sound.play('select')
        a.sound.play('sighting',{stage:ch.stage})
      }
      if(next>=ch.play&&next<ch.end)run(ch.game,next-ch.play)
      if(ch.decider&&next>=ch.end&&next<ch.finish)run(ch.decider,next-ch.end)
      if(next===fights.at(-1).finish){
        a.sound.music('win',true)
        a.sound.play('result',{win:true,local:true,id:a.game.point(0).id,side:0})
      }
      next++
    }
    if(audioOnly)return
    ch=fights.findLast(k=>k.start<=frame)
    if(frame<fights[0].slug)cover(frame)
    else if(frame>=ch.finish)cover(frame-ch.finish,true)
    else if(frame<ch.play)cinematic(ch,frame)
    else{
      p.begin(frame)
      p.fight(a.game,['CPU 1','CPU 2'])
      if(!a.game.cinema){
        p.bar(259,338,118,15,ink+'b3',5)
        p.label(stages[ch.stage].name,320,345,9,cream,'center')
      }
    }
    for(const cut of cuts){
      const n=frame-cut
      if(n< -7||n>7)continue
      const x=-199+n*101
      p.bar(x-16,0,786,360,pink,131)
      p.bar(x,0,792,360,ink,131)
      p.bar(x+743,0,62,360,gold,131)
      p.bar(x+813,0,11,360,cream,131)
    }
    if(frame>=frames-41)p.rect(0,0,640,360,'rgba(0,0,0,'+fade((frame-frames+42)/41)+')')
    return c.canvas.toDataURL('image/jpeg',.977).split(',')[1]
  }
}
module.exports.install=install
