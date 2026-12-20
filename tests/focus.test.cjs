'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const index=read('index.html')
for(const [,file] of index.split('<script src="src/load.js"')[0].matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {clips,frames}=require('../tools/focus.cjs')
const {catalog,output,overview}=require('../tools/parts.cjs')
require('../demos/meshes.js')
require('../demos/ledger.js')
const {study:{views,byId,track}}=Riot

test('the portable model viewer embeds the current renderers, catalogs and atlases once',()=>{
  const template=read('demos/models.html'),page=read('Rift Riot - In Focus.html')
  const scripts=[...template.matchAll(/<script src="([\w/.-]+\.js)"><\/script>/g)]
  assert.equal((page.match(/<script>/g)||[]).length,scripts.length)
  assert.ok(!/<script[^>]*\bsrc=|<link rel="stylesheet"|<img src="(?!data:)|\burl\((?!data:)/.test(page))
  assert.equal((page.match(/background-image:url\(data:image\/webp/g)||[]).length,2)
  let end=0
  for(const [,name] of scripts){
    const src='<script>\n'+read(path.join('demos',name))+'\n</script>'
    const offset=page.indexOf(src,end)
    assert.ok(offset!==-1,'Missing or out-of-order script '+name)
    end=offset+src.length
  }
  for(const key of ['models','meshes']){
    const atlas=fs.readFileSync(path.join(__dirname,'../demos/posters/'+key+'.webp'),'base64')
    const pos=page.indexOf(atlas)
    assert.ok(pos!==-1&&page.indexOf(atlas,pos+atlas.length)===-1,key+' atlas')
  }
  assert.ok(page.includes('id="font-licenses"'))
})

function bounds(v,delta,zoom){
  const [x,y,w,h]=track(v,delta,zoom)
  if(!(v.tick+delta>=0&&x>=0&&y>=0&&x+w<=640.00001&&y+h<=360.00001&&h>0&&Math.abs(w/h-16/9)<1e-6))
    assert.fail('Out of bounds at '+v.id+' frame '+delta)
  if(v.guest>=0&&v.guest*60+delta<0)assert.fail('Pre-roll precedes visitor on '+v.id)
}
test('all checked parts have unique, searchable links and a complete inspection loop',()=>{
  assert.deepEqual(views.map(a=>a.length),[13,13,13,11,13,16,12,13])
  assert.deepEqual(overview().map(id=>byId[id].stage),Riot.stages.map(s=>s.id))
  assert.equal(Object.keys(byId).length,104)
  assert.equal(read('demos/parts.js'),output())
  const parts=catalog()
  for(const v of views.flat()){
    assert.equal(byId[v.id],v)
    assert.ok(parts[v.id].title&&parts[v.id].note)
    for(let d=-v.radius;d<=v.radius;d++)bounds(v,d)
  }
})
test('every mesh link selects an emitted component at an available pose and zoom',()=>{
  const {meshes,crop}=Riot.study
  const w=new Riot.World({c:{}}),parts=new Set(),inventory=read('docs/meshes.md')
  const links=Array.from(inventory.matchAll(/\(\.\.\/demos\/models\.html#([\w-]+\/\w+)\)/g),m=>m[1]).filter(link=>!link.endsWith('/list'))
  let n=0
  for(const [stage,names] of meshes.entries()){
    const frames=new Map()
    for(const [key,[id,d=0,z,x,y]] of Object.entries(names)){
      const v=byId[id]
      assert.equal(v.stage,stage)
      assert.ok(Number.isInteger(d)&&Math.abs(d)<=v.radius)
      if(z!=null)assert.ok(z>=1&&z<=6)
      const box=x==null?track(v,d,z):crop(x,y,z)
      assert.ok(box.every(Number.isFinite))
      const frame=id+'/'+d
      if(!frames.has(frame)){
        const t=(v.tick+d)/60
        w.prepare(Riot.viewStage(stage,t,t,v.guest<0?-1:v.guest+d/60,true))
        frames.set(frame,new Set([...w.list.cache.values()].filter(b=>b.count).map(b=>b.model.name)))
      }
      assert.ok(frames.get(frame).has(key),id+'/'+key)
      const [triangles,peak,materials]=Riot.study.ledger[stage][key]
      assert.equal(triangles,Riot.Sets.models.get(key).pack().indices.length/3)
      assert.ok(peak>0&&materials.length>0)
      assert.equal(links[n++],id+'/'+key)
      parts.add(key)
    }
  }
  assert.equal(n,links.length)
  assert.equal(n,512)
  assert.equal(parts.size,349)
})

test('In Focus covers eight chapters on the beat and every frame has one camera',()=>{
  const timeline=clips(),chapter=8*4*60*60/162
  assert.deepEqual(timeline.map(c=>c.stage),[5,0,1,2,3,4,6,7])
  assert.equal(frames,5688)
  let frame=0
  for(const [i,ch] of timeline.entries()){
    assert.equal(ch.start,Math.round(i*chapter))
    for(const s of ch.shots){
      assert.equal(s.stage,ch.stage)
      assert.equal(s.start,frame)
      const n=s.end-s.start
      assert.ok(n>1)
      for(let j=0;j<n;j++,frame++){
        const a=Riot.Sets.smooth(0,n-1,j)
        bounds(byId[s.id],j-Math.floor(n/2)+s.offset,s.z0*(1-a)+s.z1*a)
      }
    }
    assert.equal(ch.finish,frame)
  }
  assert.equal(frame,frames)
})
test('Double Take shares one in-bounds tracking path for both renders of every tick',()=>{
  const pair=require('../tools/doubletake.cjs'),sequence=pair.clips()
  assert.deepEqual(sequence.map(ch=>ch.stage),[5,0,1,2,3,4,6,7])
  assert.equal(pair.frames,5052)
  let frame=0,count=0,previous
  for(const ch of sequence){
    for(const s of ch.shots){
      assert.equal(s.stage,ch.stage)
      assert.equal(s.start,frame)
      count++
      const n=s.end-s.start
      for(let j=0;j<n;j++,frame++){
        const a=Riot.Sets.smooth(0,n-1,j),z=s.z0*(1-a)+s.z1*a
        const tick=s.center+j-Math.floor(n/2)
        bounds(byId[s.id],tick-byId[s.id].tick,z)
        if(s.into){
          assert.equal(byId[s.into].stage,s.stage)
          bounds(byId[s.into],tick-byId[s.into].tick,z)
        }
        if(s.id==='crown'||s.id==='pilot')assert.equal(tick,previous+1)
        previous=tick
      }
    }
    assert.equal(frame,ch.finish)
  }
  assert.equal(count,28)
  assert.equal(frame,pair.frames)
})
test('historical stage comparisons stay isolated from new and portable game models',()=>{
  const current=Riot.Sets,w=new Riot.World({c:{}})
  assert.doesNotMatch(index,/v1[12]-stages|lenses\.js|parts\.js|meshes\.js|ledger\.js|inspect\.js/)
  require('../demos/v11-stages.js')
  require('../demos/v12-stages.js')
  assert.equal(current,Riot.Sets)
  assert.notEqual(Riot.v11.Sets,Riot.v12.Sets)
  for(const old of [Riot.v11,Riot.v12]){
    assert.notEqual(old.Sets,current)
    assert.notEqual(old.Sets.models,current.models)
    const o=new old.World({c:{}})
    o.prepare(old.viewStage(5,55))
    assert.ok(!o.list.cache.has('krakenArmR00'))
    w.prepare(Riot.viewStage(5,55))
    assert.equal(w.list.cache.get('krakenArmR00').count,1)
  }
})
