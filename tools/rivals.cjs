// Rivals • v21. Two independent games read the same inputs. Each split
// compares a four-bar exchange, followed in pairs by full-speed footage.
// No pre-rendered fight footage or external art is used.
'use strict'
const {execFileSync}=require('node:child_process')
const {resolve}=require('node:path')
const {live}=require('./follow.cjs')
const source='09c3a643c71c1acb40e5b8953515106aa0654952'
const music=Riot.tracks.find(t=>t.id==='4')
const beat=bars=>Math.round(14400*bars/music.bpm)
const frames=beat(48),endCard=100
// Focus fighter, selected performance, seed, CPU level, start tick.
// Let the lead on each side make a different point about the new art.
const breakdowns=[
  [[0,'Air chain',46,1,464],[1,'Slide to launcher',74,2,144],0],
  [[2,'Piston catch',115,1,432],[3,'Inverted kicks',59,2,112],1],
  [[4,'Claw throw',175,1,208],[5,'Guard and fan',65,2,112],6],
  [[7,'Super jump',156,3,272],[6,'Shadow step',122,2,144],7]
]
function clips(){
  const full=require('./follow.cjs').clips().filter(f=>!f.shots)
  const cuts=[]
  function add(opt){
    const i=cuts.length
    cuts.push({...opt,start:beat(4*i),finish:beat(4*(i+1))})
  }
  for(const [n,[a,b,stage]] of breakdowns.entries()){
    const side=id=>[id,(id+2)%8,(id+4)%8]
    for(const [spot,[id,label,seed,level,first]] of [a,b].entries()){
      // Leave room for the victim at both ends of Rook's throw.
      const field=id===4?.80:id===5?.94:1
      add({id,spot,seed,level,first,stage,field,p1:side(a[0]),p2:side(b[0]),startingMeter:0,
        title:Riot.fighters[id].name+' • '+label})
    }
    const venue=[2,4,3,5][n]
    add({...full[n],stage:venue,first:[0,2861,2901,0][n],
      title:Riot.stages[venue].name+' • '+full[n].title.split(' • ')[1]})
  }
  const last=cuts.at(-1)
  last.card=frames-endCard
  last.first=3118-(last.card-last.start)
  return cuts
}
const chapters=()=>clips().map(({start,finish,title})=>[start,finish,title])
const proof=()=>clips().flatMap(ch=>(ch.card?[29,87,146,209,295,334,359,387,402]:
  ch.id==null?[31,104,188,279,361]:[12,76,149,219,288,344,405]).map(k=>ch.start+k))

// Load only trusted local Rift Riot code. Share unchanged textures and
// the Cinema stage. The older paint pass still controls its effects,
// pivots, lighting mask and trails. The newer lens frames both takes.
function oldCode(){
  return ['data','engine','bot','paint','pixels','finishers'].map(file=>
    execFileSync('git',['show',source+':src/'+file+'.js'],{encoding:'utf8',cwd:resolve(__dirname,'..')})).join('\n')
}
function pair(old,R,ch){
  const views=[old,R].map(version=>{
    const g=new version.Match(ch),bots=[0,1].map(i=>new version.Bot(i,ch.level))
    return {g,bots,poses:new Set(),pose:0}
  })
  function advance(){
    const keys=views.map(({g,bots})=>bots.map(bot=>bot.input(g)))
    if(keys[0].some((input,i)=>input!==keys[1][i]))throw Error('Different inputs on '+ch.title)
    for(const {g} of views)g.step(...keys[0])
    const [a,b]=views.map(v=>v.g)
    if(a.tick!==b.tick||a.frame!==b.frame||a.freeze!==b.freeze||a.ko!==b.ko)throw Error('Clock mismatch on '+ch.title)
    for(let i=0;i<2;i++){
      const u=a.point(i),w=b.point(i)
      if(u.x!==w.x||u.y!==w.y||u.hp!==w.hp||u.id!==w.id||u.action?.t!==w.action?.t||u.action?.m.id!==w.action?.m.id)
        throw Error('Combat mismatch on '+ch.title+' @'+a.tick)
    }
    if(a.tick<=ch.first)return
    if(b.point(ch.spot).id!==ch.id||b.cinema||b.ko||b.done)throw Error('Interrupted study on '+ch.title)
    for(const [i,view] of views.entries()){
      const unit=[old,R][i].renderCast(view.g).find(f=>f.side===ch.spot&&f.role==='point')
      view.pose=[old,R][i].pose(unit,view.g)
      view.poses.add(view.pose)
    }
  }
  for(let t=0;t<ch.first;t++)advance()
  return {views,game:views[1].g,advance}
}
async function prepare(page){
  await page.addScriptTag({content:'window.v19=((globalThis)=>{\n'+oldCode()+'\nreturn globalThis.Riot\n})({})'})
  await page.addScriptTag({content:'Riot.versusTake='+pair+';Riot.liveMatch='+live})
}

function install({fights,frames}){
  const R=Riot,{ink,gold,aqua,pink,cream,fighters}=R
  const a=window.game,p=a.paint,c=p.c,canvas=c.canvas
  canvas.width=1536;canvas.height=864
  a.lowFX=false;a.mode=2;a.watching=false;a.side=0;a.input.prompts='ps4'
  const {max,abs}=Math,events=window.events=[]
  let next=0,chapter,match,changed=false
  a.sound.emit=e=>{if(e.type!=='dim')events.push([next/60,e])}
  a.sound.music(4,true)
  const old=window.v19
  old.World=R.World;old.Sets=R.Sets
  // Both atlas readers agree for every pose below 65. The tile cache
  // avoids loading eighty more full-size flash/echo sheets into memory.
  old.Paint.prototype.sprite=R.Paint.prototype.sprite
  const lanes=[old,R].map(version=>{
    const surface=document.createElement('canvas')
    surface.width=1280;surface.height=720
    const paint=new version.Paint(surface.getContext('2d',{alpha:false}),p.img)
    paint.renderer='gpu'
    return paint
  })
  const requireCinema=w=>{
    if(!w?.gpu?.cinema||w.basic||w.fallback||w.gpuError||w.gpu.cinemaError)
      throw Error('Missing Cinema on '+chapter.title)
  }
  function begin(ch){
    chapter=ch
    if(ch.start)a.sound.cut()
    match=ch.id==null?R.liveMatch(R,ch):R.versusTake(old,R,ch)
    if(ch.id==null){
      a.game=match.game;a.arena=ch.stage;a.picks=[ch.p1,ch.p2];a.go('fight')
    }
  }
  function advance(){
    const cut=fights.find(f=>f.start===next)
    if(cut)begin(cut)
    a.tick=next;a.elapsed++
    const live=chapter.id==null
    if(next>=chapter.card){
      if(!match.game.done||match.game.winner<0)throw Error('Missing closing KO')
    }else if(live||(next-chapter.start)%2===0){
      match.advance();changed=true
      for(const event of match.game.sounds)a.sound.play(event)
    }
    next++
  }
  function clear(){
    c.setTransform(2,0,0,2,0,0)
    c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true
    p.rect(0,0,768,432,ink)
  }
  function panel(frame){
    const {id,spot,stage,start,finish}=chapter,{game,views}=match
    const face=fighters[id],opponent=fighters[(spot?chapter.p1:chapter.p2)[0]]
    const u=(frame-start+1)/(finish-start)
    clear()
    for(const [j,{g,poses}] of views.entries()){
      const color=j?aqua:gold,paint=lanes[j],base=j*384
      if(changed){
        const lens=g.camera
        g.camera={...game.camera,zoom:game.camera.zoom*chapter.field}
        paint.begin(g.tick);paint.fight(g,null)
        g.camera=lens
        requireCinema(paint.world)
      }
      // Both feeds share the same 384 x 320 aperture. The native 2x
      // pixels pass straight through to the output, with no resampling.
      c.drawImage(paint.c.canvas,256,34,768,640,base,40,384,320)
      const tab=base+124
      p.bar(tab,7,51,24,color,7)
      p.label(j?'v21':'v19',tab+29,19,14,ink,'center')
      p.big(j?'After':'Before',tab+66,19,24,cream)
      p.rect(base,38,384,2,color)
      p.rect(base,359,384,2,color)
      p.label(poses.size+' '+(poses.size===1?'pose':'poses'),base+17,374,12,color)
      p.rect(base+105,372,260,4,'#474678')
      p.rect(base+105,372,u*260,4,color)
      p.rect(base+104+u*260,368,2,12,cream)
    }
    changed=false
    p.rect(383,39,2,322,ink)
    p.bar(341,-5,78,50,ink,11)
    c.drawImage(p.img.logo,346,-5,76,50)
    p.rect(0,387,768,45,'#181739')
    p.rect(0,387,768,1,'#535582')
    c.save()
    c.beginPath();c.rect(0,388,72,44);c.clip()
    c.drawImage(p.img['face'+id],0,388-[8,10,2,12,7,11,8,5][id],72,72)
    c.restore()
    p.bar(70,388,5,44,pink,9);p.bar(79,388,5,44,gold,9)
    p.big(face.name,100,411,26,cream,'left',0,106)
    p.label('vs '+opponent.name,207,411,14,'#bbbbe2','left',112)
    p.label(chapter.title.split(' • ')[1],330,411,16,aqua,'left',205)
    p.label(R.stages[stage].name,637,411,13,cream,'right',109)
    p.label('0.5×',743,411,16,gold,'right')
  }
  function company(t){
    clear()
    const order=[0,1,2,3,7,6,4,5],size=.68
    p.rect(0,0,768,432,p.grad(0,0,0,380,'#090a24','#161754','#10113e'))
    p.glow(384,158,365,'#393bff92')
    for(let i=0;i<8;i++){
      const x=96*i,col=fighters[order[i]].color
      p.bar(x-78,0,90,360,col+'21',136)
      p.bar(x-78,0,1,360,col+'55',136)
      p.glow(x+48,301,106,col+'52')
    }
    p.speedLines(t*.5,384,143,'#c9d8ff43',104)
    c.drawImage(p.img.logo,384-143,0,286,191)
    p.rect(0,328,768,108,p.grad(0,328,0,432,'#635fab','#25216f',ink))
    p.rect(0,328,768,2,'#c1c4ff')
    for(const y of [5,13,28,49,80])p.rect(0,328+y,768,1,'#abaaff58')
    for(let i=0;i<8;i++){
      const id=order[i],x=47+i*96
      const f={id,def:fighters[id]},g={ko:max(0,87-t),intro:0}
      const y=R.actingLift(f,g)*size
      p.circle(x,356,42,'#08061fa8',0,.145)
      p.sprite(id,R.celebrate(f,g),x,356+y,i<4?1:-1,size*f.def.scale)
      p.big(f.def.name,x,387,15,cream,'center',2)
    }
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1||frame>=frames)throw Error('Capture must run forwards')
    while(next<=frame)advance()
    if(audioOnly)return
    if(frame>=chapter.card)company(frame-chapter.card)
    else if(chapter.id!=null)panel(frame)
    else{p.draw(a);requireCinema(p.world)}
    c.setTransform(2,0,0,2,0,0)
    for(const cut of [...fights.slice(1).map(f=>f.start),fights.at(-1).card]){
      const k=frame-cut
      if(abs(k)>=8)continue
      const x=-203+130*k
      p.bar(x-29,0,963,432,pink,146)
      p.bar(x,0,965,432,ink,146)
      for(let i=0;i<3;i++)p.bar(x+956+i*22,0,16,432,[gold,cream,aqua][i],146)
    }
    if(frame>=frames-19)p.rect(0,0,768,432,'rgba(3,2,16,'+((frame-frames+19)/18)+')')
    return canvas.toDataURL('image/jpeg',.982).split(',')[1]
  }
}
module.exports={frames,clips,chapters,proof,prepare,oldCode,pair,install}
