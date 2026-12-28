// Full Spectrum. Use the archived combat simulation with 60 Hz input masks,
// stage clocks and the offline mix. Each chapter starts on a downbeat.
const second=require('./second.cjs')
require('../src/trials.js')
const {B,trials}=Riot
const {left:L,right:R,down:D,up:U,hp,hk,lp,skill:S,a1,dash}=B
const order=[
  // bpm, measures, music start (measures)
  [126,7,16],[109,4,16],[162,6,24],[152,6,8],
  [136,6,24],[114,5,16],[144,7,16],[174,14,24]
]
let cursor=0
const chapters=order.map(([bpm,bars,offset],stage)=>{
  const start=cursor,length=Math.round(bars*14400/bpm)
  cursor+=length
  return {stage,bpm,bars,offset,start,finish:cursor,length,shots:[]}
})
const frames=3*Math.ceil((cursor+165)/3)
const add=(stage,at,config)=>chapters[stage].shots.push({stage,at,...config})
function duel(stage,at,seconds,p1,p2,dist,label,inputs=[],opposition=[],bars=1,trial){
  const ch=chapters[stage]
  const sequence=Array.from({length:ch.length-at},()=>[0,0])
  for(const [side,list] of [inputs,opposition].entries()){
    for(const [frame,mask,duration=1] of list)for(let i=frame;i<frame+duration;i++)sequence[i][side]|=mask
  }
  add(stage,at,{mode:'fight',seconds,p1,p2,dist,label,sequence,bars,trial,skip:true,seed:2160+at+stage})
}
function route(stage,at,time,ids,opp,trial,delay,label){
  const test=trials[ids[0]][trial],buttons=test.steps.map(s=>[s.at+delay,s.quick??s.buttons])
  duel(stage,at,time,ids,opp,80,label||test.name,buttons,[],trial===9?3:trial===8?2:1,trial)
}
function scene(stage,at,seconds,label,renderer='classic'){
  add(stage,at,{mode:'scene',seconds,label,renderer})
}
const cast=[
  [[0,1,2],[7,6,3]],[[1,5,2],[4,7,3]],[[7,2,0],[6,3,1]],[[4,7,5],[5,3,0]],
  [[3,7,4],[2,6,1]],[[5,3,4],[1,7,2]],[[2,3,4],[0,7,1]],[[6,7,1],[2,0,5]]
]
add(0,0,{mode:'title'})
duel(0,114,5,...cast[0],295,'Footwork',[[50,R,24],[84,L,13],[118,S],[168,R|S]],[[50,L,23],[79,R,17],[130,U|L],[148,hk],[191,lp]])
route(0,352,11,...cast[0],7,23)
route(0,574,24,...cast[0],9,19,'Team hyper')
scene(1,0,4.39,'Moonfall')
duel(1,194,8,...cast[1],252,'Assist entry',[[13,a1],[36,R,21],[73,R|S]],[[39,R,24],[98,lp]])
route(1,331,22,...cast[1],7,23)
duel(2,0,5,...cast[2],363,'Coil spring',[[37,U|R],[49,U],[72,L|U],[87,dash|R],[102,hk],[129,D|S]],[[38,S],[105,L,16],[136,hp]])
route(2,168,12,...cast[2],6,18,'Air chase')
route(2,345,25,...cast[2],7,12)
duel(3,0,2,...cast[3],271,'Super jump',[[48,D,3],[52,U],[109,S]],[[52,U],[105,S]])
duel(3,156,11.9,...cast[3],244,'Pincer',[[8,a1],[22,R,19],[55,R|S],[109,D|S]],[[13,L,21],[44,S],[108,U]])
route(3,333,28,...cast[3],7,27)
scene(4,0,23.63,'Cloud Express')
duel(4,255,6,...cast[4],136,'Break spin',[[16,R|S],[34,D|S],[105,a1],[113,R,15]],[[114,S]])
route(4,410,28,...cast[4],7,20)
scene(5,0,3.15,'Hadal Lift')
route(5,155,34,...cast[5],7,27)
route(5,384,53.88,...cast[5],9,24,'Team hyper')
duel(6,0,4,...cast[6],217,'Steam armor',[[30,R,11],[51,R|S],[134,D|S]],[[26,L,16],[54,hp],[122,U|L],[145,hk]])
route(6,195,27,...cast[6],7,18)
route(6,403,52,...cast[6],8,17,'Hyper relay')
scene(7,0,10,'Orbit Break','split')
duel(7,153,15.82,...cast[7],335,'Jump gate',[[26,U],[38,U|R|dash],[65,dash|R],[83,hk],[125,S],[168,R|S],[227,D|S]],[[11,S],[82,hp],[120,R,25],[171,L|S],[237,U]])
route(7,435,29,...cast[7],7,14)
route(7,630,33,[7,6,1],[4,5,2],9,12,'Team hyper')
const final=second.match(second.chapters.at(-1),7,true)
add(7,862,{...final,mode:'decider',label:'Event horizon'})
for(const ch of chapters){
  ch.play=ch.start+ch.shots.find(q=>q.mode==='fight').at
  for(const [i,s] of ch.shots.entries()){
    s.start=ch.start+s.at
    s.end=ch.start+(ch.shots[i+1]?.at??ch.length)
    if(s.mode==='fight')s.sequence.length=s.end-s.start
    if(s.stage===7)s.renderer||='gpu'
  }
}
function clips(){return chapters}
// This function is serialized along with install(). Keep the browser and
// the replay validation on precisely the same starting state.
function load(s,Riot){
  const g=new Riot.Match(s)
  if(s.mode==='decider'){
    for(let i=0;i<s.first;i++)g.step(...s.sequence[i])
    return g
  }
  g.point(0).x=480-s.dist/2;g.point(1).x=480+s.dist/2
  g.teams[0].meter=s.bars
  g.tick=Math.round(s.seconds*60);g.frame=57+s.at%110
  if(s.seconds>=Riot.crossing[s.stage])g.scene.entered=Math.round(Riot.crossing[s.stage]*60)
  if(s.seconds>=Riot.encoreAt)g.scene.encore=Riot.encoreAt*60
  g.scene.step(g.tick)
  return g
}
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c,events=window.events=[]
  const {cream,gold,pink,aqua,ink,fade,stages}=Riot
  const shots=fights.flatMap(ch=>ch.shots),end=fights.at(-1).finish
  const cuts=shots.slice(1).map(q=>q.start).concat(end)
  let next=0,current
  a.sound.emit=e=>events.push([next/60,e])
  function slate(time,ending){
    const pos=ending?time*.03:0
    c.drawImage(p.img.title,-pos*.9,-pos*.5,640+pos,360+pos)
    p.rect(0,0,640,360,p.grad(0,0,460,0,'#090525c9','#06063060','#05011a00'))
    const w=296+31*Math.exp(-time*.105)
    c.drawImage(p.img.logo,165-w*.5,29,w,w*.6667)
    p.bar(23,230,272,41,pink,14)
    p.bar(17,226,272,41,ink,14)
    p.big('Full Spectrum',160,248,31,cream,'center')
    p.bar(35,267,243,2,gold)
    p.label(ending?'Rift Riot     /     3 on 3 tag team arcade':'06     /     Eight signature hypers',156,289,11,cream,'center')
    if(time<9&&!ending)p.rect(0,0,640,360,'rgba(4,5,23,'+(1-time/9)+')')
  }
  window.capture=(frame,audioOnly=false)=>{
    while(next<=frame){
      const ch=fights.findLast(k=>k.start<=next)
      if(next===ch.start){
        a.sound.music(ch.stage,true,ch.offset*240/ch.bpm)
        if(!next)a.sound.play('title')
      }
      if(next===end){
        a.sound.music('win',true)
        a.sound.play('result',{win:true,local:true,id:a.game.point(0).id,side:0})
      }else if(next<end){
        const s=shots.findLast(k=>k.start<=next)
        if(s!==current){
          if(next)a.sound.cut()
          current=s;p.renderer=s.renderer||'classic'
          if(s.sequence)a.game=Riot.spectrumLoad(s,Riot.v15)
        }
        if(s.sequence){
          const pair=s.sequence[(s.first||0)+next-s.start]
          if(!pair)throw Error('Missing input for '+s.label+' '+next)
          a.game.step(...pair)
          for(const cue of a.game.sounds)a.sound.play(cue)
        }
      }
      next++
    }
    if(audioOnly)return
    const s=current,t=frame-s.start
    p.begin(frame)
    if(frame>=end||s.mode==='title')slate(frame>=end?frame-end:frame,frame>=end)
    else if(s.mode==='scene'){
      const seconds=s.seconds+t/60
      const g=Riot.viewStage(s.stage,seconds,seconds,-1,true)
      g.camera.x+=22*Math.sin(t*.014)
      p.backdrop(g);p.world.front()
      p.bar(-22,294,242,42,ink+'ee',13)
      p.bar(217,294,5,42,gold,13)
      p.big(s.label,18,309,19,cream)
      p.label(stages[s.stage].track,18,327,9.7,aqua)
    }else{
      const g=a.game
      p.fight(g,s.mode==='decider'?['CPU 1','CPU 2']:['1P','2P'])
      if(!g.cinema&&g.winner===null){
        p.bar(223,333,190,18,ink+'e6',6)
        p.label(s.label,320,342,10,gold,'center')
      }
    }
    if(p.renderer!=='classic'&&p.world?.fallback)throw Error('GPU required for the Orbit Break sequence')
    for(const cut of cuts){
      const n=frame-cut
      if(n< -7||n>7)continue
      const x=-200+n*109
      p.bar(x-17,0,810,360,pink,124)
      p.bar(x,0,800,360,ink,124)
      p.bar(x+737,0,57,360,gold,124)
      p.bar(x+818,0,11,360,cream,124)
    }
    if(frame>=frames-35)p.rect(0,0,640,360,'rgba(0,0,0,'+fade((frame-frames+36)/35)+')')
    return c.canvas.toDataURL('image/jpeg',.984).split(',')[1]
  }
}
module.exports={clips,install,load,frames,chapters}
