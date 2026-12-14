'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const fs=require('node:fs'),path=require('node:path')
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
const modules=[...index.matchAll(/src="(src\/\w+\.js)"/g)].map(m=>m[1])
for(const file of modules.slice(0,modules.indexOf('src/load.js')))require('../'+file)
const {World,Sets:S,viewStage,stages,Match,crossing}=Riot
const tour=require('../tools/grandtour.cjs')

test('the playable set and stage covers ship without the historical image renderer',()=>{
  assert.equal(stages.length,8)
  for(const file of ['tiles','world','flight','orbit','districts','life','voyages','encore']){
    assert.ok(!modules.includes('src/'+file+'.js'))
  }
  for(const {id} of stages){
    assert.equal(typeof S.scenes[id],'function')
    assert.match(S.skies[id],new RegExp('vec3 sky'+id+'\\('))
  }
  assert.equal(typeof S.covers,'function')
  assert.equal(Riot.archivePaths,undefined)
})

function geometry(w,g){
  w.prepare(g)
  const digest=createHash('sha256')
  let solids=0,lights=0
  for(const b of w.list.cache.values()){
    if(!b.count)continue
    const data=b.data.subarray(0,b.count*S.stride)
    assert.equal(data.length,b.count*20)
    assert.ok(data.every(Number.isFinite),stages[g.stage].name+' / '+b.model.name+' at '+g.tick)
    if(b.pass%2)lights+=b.count
    else solids+=b.count
    digest.update(b.model.name+':'+b.pass)
    digest.update(data)
  }
  assert.ok(solids>=25&&lights>=3,'Missing geometry on '+g.stage+' at tick '+g.tick)
  return digest.digest('hex')
}

test('the four chapters, visitors and moving decks are procedural and repeatable at both walls',()=>{
  const w=new World({c:{}})
  for(const {id,name} of stages){
    const frames=new Set()
    for(const sec of [3,crossing[id]+.48,33,55]){
      const g=viewStage(id,sec,sec,-1,true)
      const before=geometry(w,g)
      frames.add(before)
      for(const side of [-1,1]){
        const shot=viewStage(id,sec,sec,4.2,true)
        shot.camera={x:480+side*50,track:480+side*160,zoom:.75,y:44}
        assert.notEqual(geometry(w,shot),before)
        assert.equal(w.floor.left,w.floor.x-side*37.5)
      }
      assert.equal(geometry(w,g),before,name)
    }
    assert.equal(frames.size,4)
    const guest=viewStage(id,3,3,3.75,true)
    assert.notEqual(geometry(w,guest),geometry(w,viewStage(id,3,3,-1,true)),name+' guest')
    const match=new Match({stage:id,skip:true,seed:3021})
    for(let k=0;k<114;k++)match.step()
    const untouched=JSON.stringify(match)
    geometry(w,match)
    assert.equal(JSON.stringify(match),untouched)
  }
  for(const model of S.models.values()){
    model.pack()
    assert.ok(model.vertices.every(Number.isFinite),model.name)
    assert.ok(model.indices.every(i=>i<model.vertices.length/8))
  }
})

test('the three-tailed visitor lands on the same rail and the swimmers flex independently of the whole rig',()=>{
  let previous=0,takeoff=0
  for(let i=0;i<22*60;i++){
    const pose=S.foxPath(i/60)
    if(pose.phase==='rail')assert.equal(pose.y,-53.2)
    if(pose.phase==='leap'){
      if(!previous)takeoff++
      assert.ok(pose.y<=-53.2)
    }
    previous=pose.phase==='leap'
  }
  assert.equal(takeoff,6)
  for(const shark of [false,true]){
    assert.equal(Math.abs(S.spine(50,1,shark)),0)
    assert.ok(Math.abs(S.spine(-106,1,shark))>20)
    assert.ok(Math.abs(S.spine(-106,1,shark)+S.spine(-106,1+Math.PI,shark))<.0001)
  }
})

test('World Tour keeps four musical cuts per arena and one sighting per chapter',()=>{
  const clips=tour.clips()
  assert.deepEqual(clips.map(c=>c.stage),stages.map(s=>s.id))
  let next=0
  for(const ch of clips){
    assert.equal(ch.start,next)
    assert.equal(ch.shots.filter(s=>s.guest>=0).length,1)
    // The cut into Neon Ward's blackout starts just before the lights go off.
    assert.deepEqual(ch.shots.map(s=>Riot.phaseAt(ch.stage,s.time+(s.exit-s.entry)/120)),[0,1,2,3])
    for(const cut of ch.shots){
      assert.equal(cut.entry,next)
      next=cut.exit
    }
    assert.equal(ch.finish,next)
  }
  assert.equal(next,tour.frames)
  assert.equal(next%3,0)
})
