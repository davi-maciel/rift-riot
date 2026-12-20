// Audit the actual stage builders, including transient and guest geometry.
// The annotations exist only in this Node process. No calls on the hot path.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {read,root,links,stack}=require('./model-trace.cjs')
const seen=new Set()
const R=globalThis.Riot,{MAT,BatchList}=R.Sets
require('../demos/lenses.js')
require('../demos/meshes.js')
const physical=new Set(),translucent=new Set(),ledger=[]
const finish=Object.fromEntries(Object.entries(MAT).map(([k,v])=>[v,k.toLowerCase()]))
const shapes=['glow','bubble','cone','smoke','star','ribbon','ring','jet','mist','spray','halo','shaft','shade','rainbow']
let items,counts,phase,shape
function record(part,instances=1){
  const name=stack[stack.length-1]
  if(!name)throw Error('Untagged mesh '+part)
  let row=items.get(name)
  if(!row)items.set(name,row={peak:0,parts:new Set(),when:new Set()})
  row.parts.add(part)
  row.when.add(phase)
  const n=(counts.get(name)||0)+instances
  counts.set(name,n);row.peak=Math.max(n,row.peak)
}
const {put,batch,light}=BatchList.prototype
BatchList.prototype.put=function(name,x,y,z,rx,ry,rz,col,mat=0,...extra){
  if(!(mat in finish))throw Error('Missing material '+mat)
  record(name+'/'+finish[mat])
  return put.call(this,name,x,y,z,rx,ry,rz,col,mat,...extra)
}
BatchList.prototype.batch=function(name,pass){
  if(name==='light'){
    if(!shapes[shape])throw Error('Missing light shape '+shape)
    record('light/'+shapes[shape])
  }
  return batch.call(this,name,pass)
}
BatchList.prototype.light=function(...args){
  shape=args[8]??0
  return light.apply(this,args)
}
// Two identical solids at the same depth fight over the same pixels.
// Hash the translation first, then check the entire pose, including the
// shader controls. Several valid instances can share a pivot.
function overlaps(batch){
  if(batch.count<2||batch.pass&1)return
  const heads=new Map(),next=new Int32Array(batch.count)
  const {stride}=R.Sets,a=batch.data,word=new Uint32Array(a.buffer,a.byteOffset,a.length)
  for(let i=0;i<batch.count;i++){
    const k=stride*i,key=Math.imul(word[k+3],73856093)^Math.imul(word[k+7],19349663)^word[k+11]
    let head=heads.get(key)||0
    for(let j=head;j;j=next[j-1]){
      const prev=stride*(j-1)
      let t=0
      while(t<stride&&(t>=12&&t<16||a[k+t]===a[prev+t]))t++
      if(t===stride)throw Error('Duplicate surface on '+batch.model.name+' at '+[a[k+3],a[k+7],a[k+11]].join(', '))
    }
    next[i]=head;heads.set(key,i+1)
  }
}
function measure(id){
  const w=new R.World({c:{}}),stage=R.stages[id],max={},models=new Map()
  items=new Map()
  function frame(g){
    counts=new Map()
    phase=g.scene.encore===null?Math.min(3,R.phaseAt(id,g.scene.age)+1):4
    w.prepare(g)
    if(stack.length)throw Error('Open trace')
    let emitted=0,tri=0
    const active=new Map()
    for(const b of w.list.cache.values()){
      if(!b.count)continue
      overlaps(b)
      const m=b.model
      seen.add(m.name)
      if(m.name!=='light')((b.pass&1)?translucent:physical).add(m.name)
      let info=models.get(m.name)
      if(!info){
        info={phase:new Set(),pass:new Set(),peak:0,vertices:m.vertices.length/8,tri:m.indices.length/3,dynamic:!!m.dynamic}
        models.set(m.name,info)
      }
      info.phase.add(phase)
      info.pass.add(['background','transparent','foreground','foreground effects'][b.pass])
      active.set(m.name,(active.get(m.name)||0)+b.count)
      info.peak=Math.max(info.peak,active.get(m.name))
      emitted+=b.count;tri+=b.count*b.model.indices.length/3
      if(!b.data.subarray(0,b.count*R.Sets.stride).every(Number.isFinite))throw Error('Bad transform '+b.model.name)
    }
    if(emitted!==Array.from(counts.values()).reduce((a,b)=>a+b,0))throw Error('Untracked geometry on '+id)
    if(!max.calls||emitted>max.calls)max.calls=emitted
    if(!max.tri||tri>max.tri)max.tri=tri
  }
  for(let k=0;k<=312;k++){
    const t=k*.25,g=R.viewStage(id,t,t,k%4===0?-1:k/4%13,true)
    const d=k%3-1
    g.camera={x:480+50*d,track:480+160*d,zoom:d?.76:1,y:d?44:0}
    g.scene.alert=k%7/6;g.scene.pulse=k%2
    w.p.lowFX=k%9===0
    frame(g)
  }
  // Include narrow motions at the changes, early KOs and visitors at
  // each destination, rather than relying on t % 13 to catch every pose.
  for(const sec of [3.2,R.crossing[id],R.shifts[id][1]+4,48+R.encoreSound[id]/60,56]){
    for(let i=0;i<25;i++){
      const time=sec+i/30-.4,shot=R.viewStage(id,time,time,.55*i,true)
      shot.scene.koAt=shot.tick-9*i
      shot.scene.best=i%3===0?1:i<12?11:38
      w.p.lowFX=false
      frame(shot)
    }
  }
  // Include the fighter-specific geometry, meter labels and projectiles
  // built only by the live broadcast, not the attract-mode stand-ins.
  for(let i=0;i<(id===2?8:1);i++){
    const team=n=>[0,1,2].map(j=>(i+j+n)%8)
    const match=new R.Match({stage:id,skip:true,seed:5721,p1:team(0),p2:team(4)})
    const start=(id===2?54:4)*60
    match.tick=start
    if(id===2)match.scene.encore=48*60
    for(let k=0;k<96;k++){
      const b=R.B
      const input=i===0?b.skill:b.lk
      match.step(k===0?input:k===36?b.hp:0,k===10?b.a1:k===30?b.hk:0)
      if(k%4)continue
      match.scene.secret=match.tick-237
      match.scene.best=k%3===0?0:k%3===1?1:16
      frame(match)
    }
  }
  const chapters=o=>Array.from(o).sort().join(' ')
  const lines=['## '+stage.name,'',
    stage.phases.map((p,i)=>(i+1)+' · '+p).join('  /  '),'',
    models.size+' meshes across '+items.size+' builders. Sampled peaks of '+max.calls+' instances and '+max.tri+' triangles.','',
    '[Visual mesh list](../demos/models.html#'+R.study.views[id][0].id+'/list) · [Part checklist](../MODELS.md#'+stage.name.toLowerCase().replaceAll(' ','-')+') · [Open the stage comparison](../demos/models.html#'+R.study.views[id][0].id+')','',
    '| Builder | Chapters | Peak | Mesh and finish |','|---|---|---:|---|']
  for(const name of Array.from(items.keys()).sort()){
    const {peak,parts,when}=items.get(name)
    const meshes={}
    for(const key of Array.from(parts).sort()){
      const [model,material]=key.split('/')
      if(!meshes[model])meshes[model]=[]
      if(material)meshes[model].push(material)
    }
    lines.push('| [`'+name+'`]('+links.get(name)+') | '+chapters(when)+' | '+peak+' | '+
      Object.entries(meshes).map(([key,v])=>'`'+key+'` '+v.join(', ')).join(' · ')+' |')
  }
  lines.push('','<details><summary>Individual mesh counts for '+stage.name+'</summary>','',
    '| Mesh | Chapters | Peak copies | Vertices | Triangles | Pass |','|---|---|---:|---:|---:|---|')
  const index=R.study.meshes[id],data={}
  for(const name of Object.keys(index))if(!models.has(name))throw Error('Unused link '+name)
  for(const key of Array.from(models.keys()).sort()){
    const m=models.get(key)
    const shot=index[key]?.[0]
    if(key!=='light'&&R.study.byId[shot]?.stage!==id)throw Error(stage.name+' needs a view for '+key)
    const link=key==='light'?'`light`':'[`'+key+'`](../demos/models.html#'+shot+'/'+key+')'
    if(shot){
      const finishes=new Set(),owners=new Set()
      for(const [owner,{parts}] of items)for(const part of parts){
        const [model,material]=part.split('/')
        if(model!==key)continue
        if(!owner.includes('scenes['))owners.add(owner.split('.')[1])
        finishes.add(material)
      }
      data[key]=[m.tri,m.peak,[...finishes].sort().join(' '),[...owners].sort().join(' ')]
    }
    lines.push('| '+link+(m.dynamic?' *':'')+' | '+chapters(m.phase)+' | '+m.peak+' | '+m.vertices+' | '+m.tri+
      ' | '+Array.from(m.pass).sort().join(', ')+' |')
  }
  lines.push('','</details>')
  ledger.push(data)
  console.log(stage.name,models.size,'meshes,',items.size,'builders, peaks',max)
  return lines.join('\n')+'\n'
}
const sections=R.stages.map(s=>measure(s.id))
const missed=[...R.Sets.models.keys()].filter(name=>!seen.has(name))
if(missed.length)throw Error('Uninspected mesh registration '+missed.join(', '))
const doc=['# Rendered stage inventory','',
  'See [the art checklist](../MODELS.md) for the individual subjects, their parts and how to inspect them. Regenerate this companion with `node tools/inventory.cjs`.','',
  R.stages.map(s=>'['+s.name+'](#'+s.name.toLowerCase().replaceAll(' ','-')+')').join(' · '),'',
  'The audit saw **'+seen.size+' unique meshes** in '+sections.length+' arenas. These include '+physical.size+' opaque meshes, '+translucent.size+' transparent meshes and one shared light quad. It fails for duplicate names, coincident solid instances, unused registrations, untracked instances, missing cameras, unknown materials or non-finite transforms.','',
  'Each row groups instances by the innermost builder. Repeated buildings, individual windows and separate teeth all count. The last column lists each mesh and its materials. `light` lists analytical effects including mist and glow. The sky, post-processing, light sources without geometry and fighter sprites have no model instances.','',
  'Expand the individual mesh counts for each stage. Click any model name to see that component in the local comparison. Cyan marks visible surfaces. Stripes show what sits behind them. An asterisk identifies meshes that rebuild their vertices as they move. Other animation uses transforms, shaders or both. The '+R.study.meshes.reduce((n,m)=>n+Object.keys(m).length,0)+' links include shared shapes each time they appear on a different stage.','',
  'Peaks are independent, measured before clipping and occlusion. The sample covers 78 seconds at quarter-second intervals, both walls, jumps, reduced motion, additional visitor and knockout poses, match events and all eight fighters on Ward TV. Chapter numbers record sightings in this sample.','',
  ...sections].join('\n')
const metadata='// Generated by tools/inventory.cjs. Per-copy triangle count, peak copies, finishes and builders.\n'+
  'globalThis.Riot.study.ledger=[\n  '+ledger.map(row=>JSON.stringify(row)).join(',\n  ')+'\n]\n'
console.log(seen.size,'unique meshes. All registrations accounted for.')
if(process.argv.includes('--check')){
  if(read('docs/meshes.md')!==doc||read('demos/ledger.js')!==metadata)throw Error('Regenerate the mesh directory with node tools/inventory.cjs')
}else{
  fs.mkdirSync(path.join(root,'docs'),{recursive:true})
  fs.writeFileSync(path.join(root,'docs/meshes.md'),doc)
  fs.writeFileSync(path.join(root,'demos/ledger.js'),metadata)
}
