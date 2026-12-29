// Follow Through • v20. One complete 48-bar pass of Redline Boogie.
// Each pair of four-bar studies leads into a four-bar fight at full speed.
'use strict'
const path=require('node:path')
for(const key of ['data','cues'])require('../src/'+key+'.js')
const track=Riot.tracks.find(t=>t.id==='6')
const bar=14400/track.bpm
const frames=48*bar

// [fighter, chapter subtitle, [motion key, simulation ticks], ...]
// A study uses four cuts at exactly half speed. Trim the neutral handles
// around the action, never the action itself. The strip follows the crop.
const pairs=[
  [
    [0,'Jump and rising strike',['jump',56],['bodyHit',32],['chain',56],['rise',56]],
    [1,'Wings and low slide',['airDash',54],['lowGuard',29],['trial1',57],['glide',60]],
    {stage:0,seed:5847,level:3,first:0,p1:[0,5,3],p2:[1,4,7]}
  ],[
    [2,'Heavy footwork',['walk',79],['guard',26],['hp',39],['armor',56]],
    [3,'Double jump and spin',['doubleJump',65],['bodyHit',32],['mk',35],['spin',68]],
    {stage:6,seed:8504,level:2,first:2925,p1:[2,6,5],p2:[3,0,1]}
  ],[
    [4,'Wall spring and kick',['wallSpring',69],['guard',26],['hk',44],['tusk',61]],
    [5,'Float and palm strike',['float',74],['push',21],['cmd5',47],['fan',58]],
    {stage:1,seed:11554,level:2,first:2901,p1:[4,1,2],p2:[5,7,3]}
  ],[
    [7,'Triple jump and dive',['tripleJump',75],['lowHit',31],['hp',40],['zip',54]],
    [6,'Twin air dash',['doubleDash',61],['guard',27],['chain',57],['orb',55]],
    {stage:7,seed:17093,level:2,first:2718,p1:[2,5,7],p2:[3,4,6]}
  ]
]
function clips(){
  const out=[]
  for(const [a,b,r] of pairs){
    const title=(a,b)=>a+' • '+b
    for(const [id,caption,...takes] of [a,b]){
      const start=out.length*4*bar
      let cursor=start
      const shots=takes.map(([key,n])=>{
        const shot={key,start:cursor,finish:cursor+2*n}
        cursor=shot.finish
        return shot
      })
      if(cursor!==start+4*bar)throw Error('Study timing drift')
      out.push({id,shots,start,finish:cursor,title:title(Riot.fighters[id].name,caption)})
    }
    const start=out.length*4*bar
    out.push({...r,start,finish:start+4*bar,title:title(Riot.stages[r.stage].name,
      Riot.fighters[a[0]].name+' vs '+Riot.fighters[b[0]].name)})
  }
  return out
}
const chapters=()=>clips().map(({start,finish,title})=>[start,finish,title])
const proof=()=>clips().flatMap(ch=>ch.shots?
  ch.shots.map(s=>s.start+Math.floor((s.finish-s.start)*.46)):
  [54,146,218,328].map(n=>ch.start+n))

// Use the same deterministic matches and sampler as Motion Lab. Only one
// voice and effects track follows the visible fighter on the split screen.
function study(R,ch){
  const list=R.motion.clips(ch.id)
  return ch.shots.map(s=>{
    const item=list.find(c=>c.id===s.key)
    const sounds=new Map()
    const {frames:all}=R.motion.capture(ch.id,item,undefined,g=>{
      const cues=g.sounds.filter(e=>e.side===0)
      if(cues.length)sounds.set(g.frame,cues.map(e=>({...e,pan:0})))
    })
    const n=(s.finish-s.start)/2
    const live=f=>f.keep||f.air
    const first=all.findIndex(live),last=all.findLastIndex(live)
    const from=Math.max(0,Math.min(all.length-n,Math.round((first+last+1-n)/2)))
    if(first<from||last>=from+n||n>all.length)throw Error('Review handles for '+ch.title+' / '+s.key)
    const take=all.slice(from,from+n)
    for(const f of take)f.sounds=sounds.get(f.t)||[]
    const lanes=['before','after'].map(side=>{
      const poses=new Set(),runs=[]
      for(const [i,f] of take.entries()){
        const {pose}=f[side]
        poses.add(pose)
        if(pose!==runs.at(-1)?.pose)runs.push({pose,from:i})
        runs.at(-1).to=i+1
      }
      return {side,count:poses.size,runs}
    })
    return {...s,take,lanes,name:item.name}
  })
}
// These are unmodified CPU matches. Rebuild the lead-in as well, so stage
// evolution, health, meter and the final KO all come from the match itself.
function live(R,ch){
  const game=new R.Match(ch),bots=[new R.Bot(0,ch.level),new R.Bot(1,ch.level)]
  function advance(){
    if(game.done)throw Error('Truncated match on '+ch.title)
    game.step(bots[0].input(game),bots[1].input(game))
  }
  for(let i=0;i<ch.first;i++)advance()
  return {game,advance}
}
async function prepare(page){
  // index.html already loaded every live drawing script in engine order.
  await page.addScriptTag({path:path.join(__dirname,'../demos/motion-replay.js')})
  await page.addScriptTag({content:'Riot.studyMotion='+study+';Riot.liveMatch='+live})
}

function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c,canvas=c.canvas
  canvas.width=1536;canvas.height=864
  a.lowFX=false;a.mode=2;a.watching=false;a.side=0;a.input.prompts='ps4'
  const {ink,gold,aqua,pink,cream,fighters}=Riot
  const {min,max,abs,floor}=Math
  const portraitTop=[7,9,0,11,6,9,7,4]
  let next=0,live,chapter,shots
  const events=window.events=[]
  a.sound.emit=e=>{if(e.type!=='dim')events.push([next/60,e])}
  a.sound.music(6,true)
  // Read each visible silhouette once. v19's large transparent gutters
  // and v20's tight crops must have no influence on the comparison zoom.
  const cache=new Map(),probe=document.createElement('canvas')
  const ctx=probe.getContext('2d',{willReadFrequently:true})
  function bounds(id,pose){
    const key=id+'/'+pose
    if(!cache.has(key)){
      const {image,sx,sy,w,h,px,py}=Riot.cell(id,pose)
      probe.width=w;probe.height=h
      ctx.drawImage(p.img[image],sx,sy,w,h,0,0,w,h)
      const {data}=ctx.getImageData(0,0,w,h)
      let l=w,r=0,t=h,b=0
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        if(!data[(y*w+x)*4+3])continue
        l=min(l,x);r=max(r,x+1);t=min(t,y);b=max(b,y+1)
      }
      if(l>=r)throw Error('Empty drawing '+key)
      cache.set(key,{l:l-px,r:r-px,t:t-py,b:b-py})
    }
    return cache.get(key)
  }
  function frameShots(id,shots){
    const size=fighters[id].scale
    let zoom=1.53
    // One magnification for the whole fighter. A shared tracking camera
    // follows part of each long rush or jump. It never follows an arm.
    for(const shot of shots){
      let l=0,r=0
      for(const f of shot.take)for(const {side} of shot.lanes){
        const d=f[side],box=bounds(id,d.pose),s=d.scale*size
        const x=d.x*f.dir
        l=min(l,x+s*(f.dir>0?box.l:-box.r))
        r=max(r,x+s*(f.dir>0?box.r:-box.l))
        f.top=min(f.top??0,d.y+s*box.t)
        f.bottom=max(f.bottom??0,d.y+s*box.b)
      }
      shot.extents={l,r}
      zoom=min(zoom,348/(r-l))
    }
    // Solve the vertical tracking range over both takes. Hanging toes can
    // extend below the airborne pivot without reaching the studio floor.
    function elevation(shot,z){
      let low=0,high=z
      for(const f of shot.take){
        const top=277+f.top*z,bottom=f.bottom*z-23
        if(f.y===0){if(top<0||bottom>0)return -1;continue}
        low=max(low,bottom/f.y);high=min(high,top/f.y)
      }
      return high>=low?high:-1
    }
    while(zoom>1&&shots.some(s=>elevation(s,zoom)<0))zoom-=.01
    for(const shot of shots){
      const {l,r}=shot.extents
      const xs=shot.take.map(f=>f.x),mid=(max(...xs)+min(...xs))/2
      const pan=min(zoom,max(0,352-(r-l)*zoom)/max(1,max(...xs)-min(...xs)))
      const rise=elevation(shot,zoom)
      if(rise<0)throw Error('Review framing for '+chapter.title+' / '+shot.name)
      shot.zoom=zoom
      for(const f of shot.take){
        f.pivot=192-(l+r)*zoom/2+(f.x-mid)*pan
        f.ground=331+f.y*(zoom-rise)
        f.track=(f.x-xs[0])*(zoom-pan)
      }
    }
  }
  function begin(ch){
    chapter=ch
    if(ch.start)a.sound.cut()
    if(ch.shots){
      shots=Riot.studyMotion(Riot,ch)
      frameShots(ch.id,shots)
      live=null
    }else{
      live=Riot.liveMatch(Riot,ch)
      a.game=live.game;a.arena=ch.stage;a.picks=[ch.p1,ch.p2]
      a.go('fight')
      shots=null
    }
  }
  const current=i=>shots.find(s=>s.start<=i&&i<s.finish)
  function advance(){
    const ch=fights.find(f=>f.start===next)
    if(ch)begin(ch)
    a.tick=next;a.elapsed++
    if(live){
      live.advance()
      for(const event of live.game.sounds)a.sound.play(event)
      if(next===frames-1&&(!live.game.done||live.game.winner<0))throw Error('Missing closing KO')
    }else if(next%2===0){
      const shot=current(next),sample=shot.take[(next-shot.start)/2]
      for(const event of sample.sounds)a.sound.play(event)
    }
    next++
  }
  function stage(f,frame,color){
    const ground=f.ground,scroll=f.track,base=ground-35
    p.rect(0,42,384,316,p.grad(0,42,370,323,'#11143b','#232d76','#101441'))
    p.glow(190,236,235,color+'74')
    p.glow(205,170,199,'#86acff40')
    c.save()
    c.globalAlpha=.115
    for(let i=-3;i<14;i++){
      const x=i*36-34-(scroll*.23+frame*.11)%36
      p.bar(x,42,.6,316,'#aab8ff',102)
    }
    for(let i=-1;i<14;i++)p.rect(0,42+((ground-331)*.4)%26+i*26,384,.55,'#aab8ff')
    c.restore()
    for(let j=0;j<3;j++)p.bar(279+j*27-scroll*.1,42,21,295,color+'16',104)
    p.rect(0,base,384,130,p.grad(0,base,0,base+67,'#5263af','#202667','#10143c'))
    p.rect(0,base,384,1.5,'#9cceff88')
    for(let i=-10;i<=10;i++){
      const x=i*50-scroll%50
      p.poly([192+x*.56,base,192+x*.56+.4,base,192+x*1.85+1,base+80,192+x*1.85,base+80],'#859ff642')
    }
    for(const y of [4,10,19,32,54])p.rect(0,base+y,384,.75,'#93b3ff52')
    p.circle(192,ground,144,'#7e91fa0e',0,.135)
    p.circle(192,ground,144,'#a8b9ff5a',.9,.135)
  }
  function lane(shot,sample,j,i){
    const {side,count,runs}=shot.lanes[j],color=j?aqua:gold
    const d=sample[side],id=chapter.id,zoom=shot.zoom
    const x=sample.pivot+zoom*d.x*sample.dir,y=sample.ground+zoom*(-sample.y+d.y)
    c.save()
    c.translate(384*j,0)
    c.beginPath();c.rect(0,42,384,316);c.clip()
    stage(sample,shot.start+i*2,fighters[id].color)
    const w=1/(1+sample.y/160)
    p.circle(sample.pivot,sample.ground+1,63*w,'rgba(3,3,21,'+(.57*w)+')',0,.102)
    p.sprite(id,d.pose,x,y,sample.dir,d.scale*zoom*fighters[id].scale)
    c.restore()
    const left=j*384
    const tab=left+(j?133:128)
    p.bar(tab,9,48,24,color,7)
    p.label(j?'v20':'v19',tab+27,21,14,ink,'center')
    p.big(j?'After':'Before',tab+62,21,24,cream)
    p.rect(left,40,384,2,color)
    p.label(count+(count===1?' pose':' poses'),left+17,373,12,color)
    const fx=t=>left+106+260*t/shot.take.length
    for(const r of runs){
      const active=r.from<=i&&i<r.to
      p.rect(fx(r.from),369,fx(r.to)-fx(r.from)-1,8,active?color:i>=r.to?color+'99':'#454773')
    }
    p.rect(fx(i+.5)-1,365,2,16,cream)
  }
  function panel(frame){
    const {id}=chapter,shot=current(frame),i=floor((frame-shot.start)/2)
    c.setTransform(2,0,0,2,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
    c.imageSmoothingEnabled=true
    p.rect(0,0,768,432,ink)
    for(const j of [0,1])lane(shot,shot.take[i],j,i)
    p.rect(383,40,2,318,ink)
    p.bar(340,-4,77,47,ink,11)
    c.drawImage(p.img.logo,346,-3,76,50)
    p.rect(0,388,768,44,'#191940')
    p.rect(0,388,768,1,'#55587d')
    c.save()
    c.beginPath();c.rect(0,388,68,44);c.clip()
    c.drawImage(p.img['face'+id],0,388-portraitTop[id],68,68)
    c.restore()
    p.bar(69,388,5,44,pink,9)
    p.bar(77,388,5,44,gold,9)
    p.big(fighters[id].name,100,410,26,cream,'left',0,101)
    p.label(shot.name,212,410,16,aqua,'left',306)
    for(let j=0;j<4;j++){
      const x=529+j*22,s=shots[j]
      p.bar(x,405,17,10,j<shots.indexOf(shot)?gold:'#464575',3)
      if(s===shot)p.bar(x,405,17*(frame-s.start+1)/(s.finish-s.start),10,aqua,3)
    }
    p.label('0.5× SPEED',748,410,13,cream,'right')
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next-1||frame>=frames)throw Error('Capture must run forwards')
    while(next<=frame)advance()
    if(audioOnly)return
    if(live){
      p.draw(a)
      const w=p.world
      if(!w?.gpu?.cinema||w.basic||w.fallback||w.gpuError||w.gpu.cinemaError)
        throw Error('Missing Cinema pass on '+chapter.title)
    }else panel(frame)
    c.setTransform(2,0,0,2,0,0)
    for(const cut of fights.slice(1)){
      const k=frame-cut.start
      if(abs(k)>=8)continue
      const x=-203+130*k
      p.bar(x-29,0,963,432,pink,146)
      p.bar(x,0,965,432,ink,146)
      for(let i=0;i<3;i++)p.bar(x+956+i*22,0,16,432,[gold,cream,aqua][i],146)
    }
    if(frame>=frames-39)p.rect(0,0,768,432,'rgba(3,2,16,'+((frame-frames+39)/38)+')')
    return canvas.toDataURL('image/jpeg',.982).split(',')[1]
  }
}
module.exports={frames,clips,chapters,proof,prepare,study,live,install}
