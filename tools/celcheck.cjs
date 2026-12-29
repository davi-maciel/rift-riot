// node tools/celcheck.cjs [--compare [09c3a64]] [--json | --issues]
// Exercise the live match and move viewer. Read back the actual crop and
// pivot used by Paint.sprite. No browser, wall clock, or writes to assets.
// --compare replays a trusted local commit in a second JS context (v19 by
// default). --json includes individual takes and the packed cel inventory.
// --issues points at the exact Motion Lab frames worth checking by eye.
'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {execFileSync}=require('node:child_process')
const {createContext,runInContext}=require('node:vm')
const {createHash}=require('node:crypto')
const sharp=require('sharp')
const root=resolve(__dirname,'..')
const baseline='09c3a643c71c1acb40e5b8953515106aa0654952'
const round=n=>Math.round(n*100)/100
const unique=a=>new Set(a).size
const percentile=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]
function median(values){
  const a=values.slice().sort((x,y)=>x-y)
  return (a[(a.length-1)>>1]+a[a.length>>1])/2
}
const digest=()=>createHash('sha256')

function sources(ref){
  if(ref)assert.match(ref,/^[0-9a-f]{7,40}$/i,'Use the SHA of a trusted local commit')
  const read=(name,optional=false)=>{
    try{
      return ref?execFileSync('git',['show',ref+':'+name],{cwd:root,maxBuffer:32<<20,stdio:'pipe'}):readFileSync(resolve(root,name))
    }catch(e){
      if(optional&&(e.code==='ENOENT'||/does not exist in|exists on disk, but not in/.test(e.stderr)))return
      throw e
    }
  }
  const context=createContext({})
  const choreography=['registry','airborne','response','footwork','standing','low','sky','skills','extensions','grapple','acting','technique','moveset','motion']
  for(const name of ['data','engine','trials',...choreography,'paint','preview','pixels','cues','forms','drills']){
    const filename='src/'+name+'.js'
    const code=read(filename,choreography.includes(name)||name==='drills')
    if(code)runInContext(String(code),context,{filename})
  }
  // Use one scenario harness on both sides, including versions predating it.
  const filename='demos/motion-replay.js'
  runInContext(readFileSync(resolve(root,filename),'utf8'),context,{filename})
  return {R:context.Riot,read}
}

// Hash the tightly cropped opaque drawing, ignoring its sheet position.
// Moving or resizing a cel does not count as another drawing. Keep the
// rightmost visible pixel on each row to compare to the live attack box.
function silhouette(label,img,{sx,sy,w,h,px,py},packed){
  assert(img,label+' missing atlas')
  const {data,info}=img
  assert([px,py].every(Number.isFinite)&&[sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&
    sx+w<=info.width&&sy+h<=info.height&&info.channels===4,label+' invalid crop')
  const index=(i,j)=>4*((sy+j)*info.width+sx+i)
  if(packed){
    assert(sx>=1&&sy>=1&&sx+w<info.width&&sy+h<info.height,label+' missing padding')
    // A tight crop may touch its own rectangle. Its neighbours must
    // still be separated by a clear pixel on every side.
    const clear=(i,j)=>data[index(i,j)+3]===0
    for(let j=0;j<h;j++)assert(clear(-1,j)&&clear(w,j),label+' occupied side gutter')
    for(let i=-1;i<=w;i++)assert(clear(i,-1)&&clear(i,h),label+' occupied end gutter')
  }
  const rows=[],palette=new Array(64).fill(0)
  let count=0,sumX=0,sumY=0,left=w,right=-1
  for(let j=0;j<h;j++){
    let end=-1
    for(let i=0;i<w;i++){
      const p=index(i,j)
      if(data[p+3]<128)continue
      palette[(data[p]>>6)*16+(data[p+1]>>6)*4+(data[p+2]>>6)]++
      count++;sumX+=i+.5;sumY+=j+.5;left=Math.min(left,i);end=i
    }
    if(end<0)continue
    rows.push({j,y:j+.5-py,edge:end+1-px})
    right=Math.max(right,end)
  }
  assert(count>0,label+' empty drawing')
  const top=rows[0].j,base=rows.at(-1).j
  const hash=digest().update([right-left+1,base-top+1].join('x'))
  for(let j=top;j<=base;j++)hash.update(data.subarray(index(left,j),index(right+1,j)))
  return {
    hash:hash.digest('hex').slice(0,16),area:count,rows,
    palette:palette.map(n=>n/count),toe:Math.max(...rows.filter(r=>r.j>=base-2).map(r=>r.edge)),
    x:sumX/count-px,y:sumY/count-py,sole:base+1-py,
    touchesEdge:!packed&&(left===0||right===w-1||top===0||base===h-1)
  }
}

async function atlas({R,read},{name,id}){
  const images={},cells=[]
  const keys={sprite:'fighters',stance:'stances',walk:'travel'}
  const base=R.walkFirst+R.walkCount,extra=R.atlas?.[id]?.length||0
  if(extra)keys.motion='motion'
  for(const [key,dir] of Object.entries(keys)){
    const path='assets/'+dir+'/'+name.toLowerCase()+'.png'
    images[key+id]=await sharp(read(path)).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  }
  for(let pose=0;pose<base+extra;pose++){
    const cell=R.motion.cell(id,pose)
    cells.push(silhouette(name+' #'+pose,images[cell.image],cell,pose>=base))
  }
  // Compare against this fighter's original sheets, with each cel weighted
  // equally. Histogram overlap catches a swapped model or palette. A costume
  // change or a bright attack can lower the score, so report it for review.
  const original=cells.slice(0,base)
  const reference=cells[0].palette.map((_,i)=>original.reduce((s,c)=>s+c.palette[i],0)/original.length)
  for(const c of cells)c.overlap=round(c.palette.reduce((s,p,i)=>s+Math.min(p,reference[i]),0)*100)
  return cells
}

function observe(R,cells,g,f,body){
  const d=body?.after??(R.drawing?R.drawing(f,g):{pose:R.pose(f,g),x:0,y:0,scale:1})
  const {pose,x,y}=d,scale=f.def.scale*d.scale,cell=cells[pose],a=f.action
  const label=f.def.name+' #'+pose+' @'+g.frame
  assert(cell&&[x,y,scale].every(Number.isFinite)&&scale>0,label+' invalid drawing transform')
  const frame={
    pose,hash:cell.hash,active:!!R.active(a),
    x:cell.x*scale+x,y:cell.y*scale+y,area:cell.area*scale*scale,
    sole:cell.sole*scale+y
  }
  if(f.walk&&!f.def.glide){
    frame.toe=f.x+f.dir*(cell.toe*scale+x)
    frame.count=R.atlas?.[f.id]?.[385-65]?16:R.walkCount
    frame.stride=Math.round(f.stride*frame.count)%frame.count
  }
  // Positive = the collision front extends beyond the visible silhouette.
  // Only check normals, since projectiles and drawn FX have their own art.
  if(frame.active&&f.def.normals[a.m.id]){
    const box=R.attackbox(f)
    const front=(box.x-f.x)*f.dir+box.w
    let edge=-Infinity
    for(const row of cell.rows)if(Math.abs(f.y-(row.y*scale+y)-box.y)<=box.h)
      edge=Math.max(edge,row.edge*scale+x)
    assert(Number.isFinite(edge),label+' no sprite pixels in active band for '+a.m.id)
    frame.gap=round(front-edge)
  }
  return frame
}

function exposures(frames){
  const runs=[]
  for(const f of frames){
    const last=runs.at(-1)
    if(last&&last.hash===f.hash&&last.t+last.ticks===f.t)last.ticks++
    else runs.push({t:f.t,pose:f.pose,hash:f.hash,ticks:1})
  }
  return runs
}

// Compare the world position of the planted toe at the middle of each
// single-support exposure. The loaded part of a step runs from 1/8
// through 3/8. The new drawings at 1/16 and 7/16 lift the heel or bring
// the other shoe down. Ignore these transfers between feet.
function slip(frames){
  const count=frames.find(f=>f.count)?.count
  if(!count)return
  const spans=[],half=count/2,start=count/8
  for(const h of [0,half]){
    const toes=Array.from({length:half-2*start+1},(_,k)=>frames.filter(f=>f.stride===h+k+start).map(f=>f.toe))
    if(!toes.every(a=>a.length))continue
    const centers=toes.map(a=>a.reduce((s,v)=>s+v,0)/a.length)
    spans.push(Math.max(...centers)-Math.min(...centers))
  }
  if(spans.length===2)return round(Math.max(...spans))
}

function describe(name,kind,all,clock,legacy){
  const first=all.findIndex(f=>f.keep),last=all.findLastIndex(f=>f.keep)
  assert(first>=0,name+' never played')
  const frames=all.slice(first,last+1)
  const runs=exposures(frames),active=frames.filter(f=>f.active),impact=exposures(active)
  const recovery=active.length?frames.slice(frames.findLastIndex(f=>f.active)+1):[]
  const transitions=[]
  // Include the joins to the preceding and following pose. Track motion in
  // fighter space so a fast dash or a moving camera cannot look like jitter.
  for(let i=Math.max(1,first);i<=Math.min(all.length-1,last+1);i++){
    const a=all[i-1],b=all[i]
    if(a.hash===b.hash&&a.x===b.x&&a.y===b.y&&a.area===b.area)continue
    transitions.push({frame:i+1,from:a.pose,to:b.pose,
      ratio:round(Math.max(a.area/b.area,b.area/a.area)),
      drift:round(Math.hypot(a.x-b.x,a.y-b.y))})
  }
  const peak=key=>transitions.reduce((a,b)=>!a||b[key]>a[key]?b:a,undefined)
  const longest=runs=>runs.reduce((a,b)=>!a||b.ticks>a.ticks?b:a,undefined)
  const path=runs=>runs.map(r=>[r.pose,r.ticks])
  const frame=t=>all.findIndex(f=>f.t===t)+1
  const hold=longest(runs)
  return {name,kind,clock,legacy,start:first+1,ticks:frames.length,drawings:unique(runs.map(r=>r.hash)),
    poses:[...new Set(frames.map(f=>f.pose))],shown:[...new Set(all.map(f=>f.pose))],
    runs:path(runs),active:path(impact),hold:hold.ticks,holdStart:frame(hold.t),activeHold:longest(impact)?.ticks||0,
    firstActive:active.length?frame(active[0].t):undefined,recovery:unique(recovery.map(f=>f.hash)),
    carries:!!recovery.length&&recovery[0].hash===active.at(-1).hash,
    gaps:active.flatMap(f=>f.gap===undefined?[]:[f.gap]),maxArea:peak('ratio'),maxDrift:peak('drift'),
    floor:round(Math.max(...frames.map(f=>Math.abs(f.sole)))),toeDrift:slip(frames),
    flashes:runs.filter((r,i)=>r.ticks===1&&i>0&&i+1<runs.length&&runs[i-1].hash===runs[i+1].hash).map(r=>frame(r.t)),
    transitions}
}

function takes(R,def,cells){
  const items=R.motion.clips(def.id)
  assert.equal(unique(items.map(c=>c.id)),items.length,def.name+' duplicate link')
  return items.map(item=>{
    const {id,kind}=item,label=def.name+' '+id
    const state=digest(),legacy=digest(),moves=new Set()
    let wall=false,high=false,blocked=false,low=false,jumps=0,dashes=0
    function probe(g,f,body){
      if(f.action)moves.add(f.action.m.id)
      wall||=f.wallSpring;high||=f.superJump
      blocked||=!!f.block;low||=!!f.block&&f.crouch
      jumps=Math.max(jumps,f.jumps);dashes=Math.max(dashes,f.airdash)
      // Motion Lab's Before side must still show the actual old pose,
      // visible pixels and registration. Include the lead-in and landing.
      const k=body?.before.pose??(R.legacyPose||R.pose)(f,g),cell=cells[k]
      legacy.update(JSON.stringify([k,cell.hash,cell.x,cell.y,body?.before]))
      return observe(R,cells,g,f,body)
    }
    function inspect(g){
      // Hash gameplay on every tick, including cinematic and hit stop ticks
      // that contain no new drawing. Ignore the art and render-only trails.
      state.update(JSON.stringify([g.tick,g.frame,g.freeze,g.cinema?.left,g.ko,g.winner,
        g.cast().map(u=>[u.id,u.role,u.x,u.y,u.dir,u.hp,u.action?.m.id,u.action?.t,u.stun,u.block,u.down])]))
    }
    const take=R.motion.capture(def.id,item,probe,inspect)
    const clip=describe(id,kind,take.frames,state.digest('hex'),legacy.digest('hex'))
    if(kind==='normal'||kind==='system'){
      const m=def.normals[id]||R.moves[id]
      assert.equal(clip.ticks-take.throwTicks,m.total-1,label+' incomplete recovery')
      if(kind==='normal')assert.equal(clip.gaps.length,m.active,label+' missing active frames')
    }
    if(kind==='normal'||kind==='system'||item.row!==undefined)assert(take.damage>0,label+' missed')
    if(kind==='miss')assert.equal(take.damage,0,label+' connected during miss take')
    if(id==='chain')assert.equal(take.best,5,label+' chain')
    if(id==='wallSpring')assert(wall,label)
    if(id==='superJump')assert(high,label)
    if(id==='doubleJump'||id==='tripleJump')assert.equal(jumps,id==='doubleJump'?2:3,label)
    if(id.endsWith('Dash'))assert.equal(dashes,id==='doubleDash'?2:1,label)
    if(item.assist)assert(moves.has(item.assist),label+' missed assist')
    if(/guard|push/i.test(id)&&kind==='response')assert(blocked&&low===(id==='lowGuard'),label+' missed guard')
    if(id==='victory'||id==='ko')assert.equal(take.winner,id==='victory'?0:1,label)
    return clip
  })
}

function report(def,cells,clips){
  const {name}=def,clip=name=>clips.find(c=>c.name===name)
  const normals=clips.filter(c=>c.kind==='normal')
  const attacks=clips.filter(c=>['normal','command','special','hyper'].includes(c.kind))
  // Count a landing or lead-in that plays outside the action separately.
  const seen=new Set(clips.flatMap(c=>c.poses)),shown=new Set(clips.flatMap(c=>c.shown))
  const used=new Map()
  for(const c of normals)for(const image of new Set(c.poses.map(k=>cells[k].hash)))used.set(image,(used.get(image)||0)+1)
  const areas=attacks.flatMap(c=>c.transitions.filter(t=>t.from!==t.to).map(t=>t.ratio))
  const inventory=cells.map(({hash,area,sole,touchesEdge,overlap},pose)=>({pose,hash,area:round(area),sole:round(sole),touchesEdge,overlap,seen:seen.has(pose),shown:shown.has(pose)}))
  const guard=name=>clip(name).runs.map(([k])=>cells[k].hash).join(' ')
  const summary={
    fighter:name,clips:clips.length,cels:unique([...shown].map(k=>cells[k].hash)),
    normals:round(normals.reduce((t,c)=>t+c.drawings,0)/normals.length),
    jump:clip('jump').drawings,superJump:clip('superJump').drawings,
    guard:guard('guard')===guard('lowGuard')?'same':'split',
    walkFloor:def.glide?'glide':Math.max(clip('walk').floor,clip('retreat').floor),
    longestHyper:Math.max(...clips.filter(c=>c.kind==='hyper').map(c=>c.activeHold)),
    area95:percentile(areas,.95),gap90:percentile(normals.map(c=>Math.abs(c.gaps[0])),.9),
    flashes:clips.reduce((n,c)=>n+c.flashes.length,0),edges:inventory.filter(c=>c.touchesEdge).length,
    paletteMin:Math.min(...inventory.map(c=>c.overlap))
  }
  return {summary,inventory,clips,normalArt:used.size,exclusive:[...used.values()].filter(n=>n===1).length}
}

// Mirror docs/animation-study.md's definitions. Report image counts, not
// exposure counts. A drawing reused in one attack still belongs to one move.
function measures(roster){
  const all=roster.flatMap(r=>r.clips),normals=all.filter(c=>c.kind==='normal')
  const by=strength=>normals.filter(c=>c.name.at(-2)===strength)
  const drawings=kind=>median(by(kind).map(c=>c.drawings))
  const range=k=>Math.min(...roster.map(r=>r[k]))+'–'+Math.max(...roster.map(r=>r[k]))
  return {light:drawings('l'),medium:drawings('m'),heavy:drawings('h'),
    heavyRecovery:median(by('h').map(c=>c.recovery)),
    carry:normals.filter(c=>c.carries).length+'/'+normals.length,
    normalArt:range('normalArt'),exclusive:range('exclusive')}
}

function issues(roster){
  console.log('Review cues only. Foreshortening, cloaks, effects and anticipation can all change these measurements.')
  for(const {summary,clips} of roster){
    const show=(c,frame,note)=>console.log('  demos/motion.html#'+summary.fighter.toLowerCase()+'/'+encodeURIComponent(c.name)+'/'+frame+'  '+note)
    const attacks=clips.filter(c=>['normal','special','command','hyper'].includes(c.kind))
    const top=score=>attacks.reduce((a,b)=>score(a)>=score(b)?a:b)
    const hold=top(c=>c.hold),mass=top(c=>c.maxArea?.ratio||0),reach=top(c=>Math.abs(c.gaps[0]||0))
    show(hold,hold.holdStart,'held for '+hold.hold+' ticks')
    show(mass,mass.maxArea.frame,'opaque area changes by ×'+mass.maxArea.ratio)
    show(reach,reach.firstActive,'collision front minus visible reach '+reach.gaps[0]+' px')
    for(const c of clips)for(const frame of c.flashes)show(c,frame,'one-frame change and return')
  }
}

async function audit(ref){
  const src=sources(ref),roster=[]
  for(const def of src.R.fighters){
    const cells=await atlas(src,def)
    const result=report(def,cells,takes(src.R,def,cells))
    if(!ref){
      const extra=result.inventory.slice(65)
      assert.equal(extra.length,336,def.name+' incomplete motion atlas')
      assert.equal(unique(extra.map(c=>c.hash)),extra.length,def.name+' duplicate cel')
      const hidden=extra.filter(c=>!c.shown).map(c=>c.pose)
      assert.deepEqual(hidden,[],def.name+' drawings absent in Motion Lab '+hidden.join(', '))
      if(!def.glide)for(const c of result.clips.filter(c=>['walk','retreat'].includes(c.name))){
        assert.equal(c.floor,0,def.name+' foot left the floor on '+c.name)
        assert(c.toeDrift<=1,def.name+' drifting support on '+c.name+' by '+c.toeDrift)
      }
    }
    roster.push(result)
  }
  return roster
}

async function main(){
  const args=process.argv.slice(2),i=args.indexOf('--compare')
  const ref=i<0?null:(args[i+1]?.startsWith('--')?null:args[i+1])||baseline
  const before=ref?await audit(ref):null,now=await audit()
  if(before)for(const [i,{summary,clips}] of now.entries()){
    const past=before[i].clips
    assert.equal(clips.length,past.length,summary.fighter+' changed clip count')
    for(const [j,c] of clips.entries()){
      const label=summary.fighter+' '+c.name
      assert.equal(c.name,past[j].name,label+' changed move')
      assert.equal(c.clock,past[j].clock,label+' changed gameplay')
      assert.equal(c.legacy,past[j].legacy,label+' Before does not match the old drawing')
    }
  }
  const stats=before?{before:measures(before),now:measures(now)}:{now:measures(now)}
  if(args.includes('--json'))return console.log(JSON.stringify({ref,stats,before,now}))
  console.log('Independent drawings per take, excluding hit stop and cinematics. Normals use mean drawings.')
  console.log('Longest hyper counts active ticks on one drawing. Area95 is the 95th percentile change factor across attack cel switches.')
  console.log('Gap90 is the 90th percentile absolute reach difference on the first active tick of normals, in game pixels.')
  console.log('Flashes count single-frame A/B/A switches. PaletteMin is the lowest overlap with the fighter’s own color histogram (%).')
  if(before){
    console.log('Before '+ref.slice(0,7))
    console.table(before.map(r=>r.summary))
  }
  console.log('Current')
  console.table(now.map(r=>r.summary))
  console.log('Median drawings by attack strength and heavy recovery. Carry counts contact drawings kept into recovery.')
  console.log('NormalArt and exclusive show the ranges per fighter for all normal drawings and those used in just one normal.')
  console.table(stats)
  if(before)console.log('All '+now.reduce((n,r)=>n+r.clips.length,0)+' match traces agree on gameplay and Before art.')
  if(args.includes('--issues'))issues(now)
}
main().catch(e=>{console.error(e);process.exitCode=1})
