// Second Wind follows the first knockout of each match. Keep simulating
// the exact same inputs behind the clean camera so the scenery never resets.
require('../src/data.js')
require('../src/engine.js')
require('../demos/v15-rules.js')
const {Match,Bot,encoreAt}=Riot.v15
// stage, bpm, bars, offset in bars, teams, seed
const order=[
  [5,114,8,16,[1,6,3],[0,4,5],5],
  [3,152,9,24,[4,0,2],[3,7,1],1],
  [6,144,9,16,[2,6,7],[5,3,1],2],
  [0,126,8,24,[3,5,4],[2,0,7],6],
  [2,162,10,32,[7,2,3],[6,0,1],4],
  [1,109,6,16,[5,1,7],[4,6,3],3],
  [4,136,8,24,[0,2,6],[1,7,3],3],
  [7,174,14,32,[6,7,4],[2,0,5],7]
]
let at=0
const chapters=order.map(([stage,bpm,bars,offset,p1,p2,seed])=>{
  const start=at
  at+=Math.round(14400*bars/bpm)
  const play=start||Math.round(14400/bpm)
  const end=stage===7?at-297:at
  const clean=play+589
  return {stage,bpm,bars,offset,p1,p2,seed,start,slug:play,play,clean,end,finish:at,length:end-play}
})
const frames=Math.ceil((at+248)/3)*3
function match(ch,seed=ch.seed,decider=false){
  const {p1,p2,stage,length}=ch
  const config={stage,p1,p2,skip:true,seed}
  const game=new Match(config)
  const bots=[new Bot(0,3),new Bot(1,decider?1:2)]
  const sequence=[]
  let first=null
  for(let i=0;i<11000;i++){
    const pair=bots.map(b=>b.input(game))
    game.step(...pair)
    sequence.push(pair)
    if(first===null&&decider&&game.winner!==null)first=i-154
    if(first===null&&!decider&&game.scene.firstDown!==null)first=i-142
    if(game.done||first!==null&&i+1>=first+(decider?ch.finish-ch.end:length))break
    if(!decider&&first===null&&game.tick>encoreAt*60)break
  }
  return {...config,sequence,first,won:game.winner,encore:game.scene.encore}
}
function clips(){
  return chapters.map(ch=>({...ch,game:match(ch),decider:ch.stage===7?match(ch,4,true):null}))
}
module.exports={match,clips,chapters,frames}

// Serialized by Playwright and evaluated by the running game in Chromium.
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c
  const {cream,gold,pink,aqua,ink,fade,smooth,stages}=Riot
  const events=window.events=[],final=fights.at(-1).finish
  const cuts=[...new Set(fights.flatMap(ch=>[ch.play,ch.end]))].concat(final)
  let next=0,camera
  a.sound.emit=e=>events.push([next/60,e])
  a.mode=2;a.watching=false
  function run(rec,n,quiet){
    if(n===0){
      a.game=new Riot.v15.Match(rec)
      for(let i=0;i<rec.first;i++)a.game.step(...rec.sequence[i])
    }
    a.game.step(...rec.sequence[rec.first+n])
    if(!quiet)for(const event of a.game.sounds)a.sound.play(event)
  }
  function cover(frame,end=false){
    p.begin(frame)
    const t=frame/60
    const seconds=end?50.8:53.27
    // Moving quadrants with clean center space for the logo.
    for(const [i,id] of (end?[1,4,0,3]:[5,7,6,2]).entries()){
      const x=i%2?320:0,y=i<2?0:180
      c.save()
      c.beginPath();c.rect(x,y,320,180);c.clip()
      c.translate(x,y);c.scale(.5,.5)
      const g=Riot.viewStage(id,seconds+t)
      g.camera.x=480+(i%2?-1:1)*(67-35*t)
      p.backdrop(g);p.world.front()
      c.restore()
    }
    p.rect(0,0,640,360,p.grad(0,0,0,360,'#0a073638','#03042497','#0a0538aa','#08062dde'))
    p.rect(318,0,4,360,ink);p.rect(0,178,640,4,ink)
    const size=end?335+frame*.07:327+frame*.14+57*Math.exp(-.13*frame)
    c.drawImage(p.img.logo,320-size*.5,20,size,size*.667)
    p.bar(195,255,242,36,pink,10);p.bar(191,252,242,36,ink,10)
    p.big('Second wind',317,270,27,gold,'center')
    p.label(end?'B   Stage tour      /      W S   Jump chapters      /      Enter   Hide UI':
      'Eight arenas     /     After the first knockout',320,318,11.5,cream,'center')
    if(!end&&frame<11)p.rect(0,0,640,360,'rgba(5,3,32,'+(1-frame/11)+')')
  }
  function clean(ch,frame){
    const g=a.game,m=stages[ch.stage],n=frame-ch.clean
    const u=smooth(0,73,n)
    const dx=36*Math.sin(n/79+ch.stage)
    const look={x:camera.x+(480+dx-camera.x)*u,track:camera.track+(480+dx-camera.track)*u,
      zoom:camera.zoom+(1-camera.zoom)*u,y:camera.y*(1-u)}
    const quiet=Object.create(g)
    Object.assign(quiet,{camera:look,shake:0})
    p.backdrop(quiet);p.world.front()
    const k=smooth(6,26,n)*smooth(ch.end-3,ch.end-21,frame)
    c.save()
    c.globalAlpha=k
    p.rect(0,250,640,110,p.grad(0,250,0,357,'#06001b00','#030423dc'))
    c.translate(-26*(1-k),0)
    p.bar(-22,283,250,49,ink+'ed',11)
    p.bar(-26,283,87,49,gold,11)
    p.bar(58,283,5,49,pink,11)
    p.big('0'+(1+ch.stage),31,307,30,ink,'center')
    p.big(m.phases[3],76,302,22.5,cream,'left',0,145)
    p.label(m.name,77,323,10.2,m.tint)
    p.label('Now playing',615,301,9.3,gold,'right')
    p.label(m.track,615,320,10.6,cream,'right')
    c.restore()
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1)throw Error('Capture must proceed forwards')
    while(next<=frame){
      const ch=fights.findLast(k=>k.start<=next)
      if(next===ch.start){
        a.sound.cut()
        a.sound.music(ch.stage,true,ch.offset*240/ch.bpm)
        if(!next)a.sound.play('title')
      }
      if(next>=ch.play&&next<ch.end){
        run(ch.game,next-ch.play,next>=ch.clean)
        if(next===ch.clean){
          camera={...a.game.camera}
          // Leave the music and the stage bed up during the scenic hold.
          a.sound.cut()
        }
      }
      if(ch.decider&&next>=ch.end&&next<ch.finish)run(ch.decider,next-ch.end,false)
      if(next===final){
        a.sound.music('win',true)
        a.sound.play('result',{win:true,local:true,id:a.game.point(0).id,side:0})
      }
      next++
    }
    if(audioOnly)return
    const ch=fights.findLast(k=>k.start<=frame)
    p.begin(frame)
    if(frame<fights[0].play)cover(frame)
    else if(frame>=final)cover(frame-final,true)
    else if(frame>=ch.clean&&frame<ch.end)clean(ch,frame)
    else{
      p.fight(a.game,['CPU 1','CPU 2'])
      if(!a.game.cinema){
        p.bar(255,338,126,15,ink+'bb',5)
        p.label(stages[ch.stage].name,320,345,9,cream,'center')
      }
    }
    if(frame>ch.clean-9&&frame<ch.clean+9){
      const k=frame-ch.clean
      p.rect(0,0,640,360,'rgba(12,5,48,'+(.76*(1-Math.abs(k)/9))+')')
      for(const d of [-1,1]){
        p.bar(337+d*k*64,-10,5,380,aqua,-43)
      }
    }
    for(const cut of cuts){
      const n=frame-cut
      if(n< -7||n>7)continue
      const x=-172+n*105
      p.bar(x-16,0,790,360,pink,123)
      p.bar(x,0,795,360,ink,123)
      p.bar(x+737,0,62,360,gold,123)
      p.bar(x+810,0,13,360,cream,123)
    }
    if(frame>=frames-41)p.rect(0,0,640,360,'rgba(0,0,0,'+fade((frame-frames+42)/41)+')')
    return c.canvas.toDataURL('image/jpeg',.977).split(',')[1]
  }
}
module.exports.install=install
