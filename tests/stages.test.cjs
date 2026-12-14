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

test('a turn on the shrine rail traces a continuous half-circle',()=>{
  let last=Math.PI
  for(let i=660;i<=739;i++){
    const {yaw,phase}=S.foxPath(i/60)
    assert.equal(phase,'rail')
    assert.ok(yaw<=last&&last-yaw<.15)
    last=yaw
  }
  assert.equal(last,0)
})

test('every lighting rig stays finite and follows phase, position and power',()=>{
  const w=new World({c:{}})
  for(const {id} of stages){
    for(const sec of [1,14.8,22.15,35,54.99]){
      w.prepare(viewStage(id,sec,sec,3.1))
      const p=w.params
      for(const key of ['lightX','lightY','lightZ','lightDir','sunlight','penumbra','airlight','optics','search','lampAt','lampRGB']){
        assert.ok(p[key].every(Number.isFinite),'Invalid '+key+' in '+id)
      }
      assert.ok(Math.abs(Math.hypot(...p.lightDir)-1)<1e-6)
      assert.ok(p.lightDir[1]<0&&p.lightDir[2]>0)
      assert.ok(p.film[0]<=S.lampLimit)
      assert.equal(p.film[0],p.film[1])
      if(id===2&&sec===14.8)assert.ok(p.search[3]>1)
      if(id!==2)assert.equal(p.search[3],0)
    }
  }
  w.prepare(viewStage(2,15.1))
  const first=w.params.search[0]
  w.prepare(viewStage(2,15.7))
  assert.ok(Math.abs(first-w.params.search[0])>53)
  for(const [stage,t] of [[0,3],[1,25],[5,6],[7,54]]){
    w.prepare(viewStage(stage,t))
    const lamp=w.params.sunlight.slice()
    w.prepare(viewStage(stage,t<15?34:3))
    assert.notDeepEqual(w.params.sunlight,lamp)
  }
})
test('light follows a real projectile through camera translation, zoom and reduced effects',()=>{
  const g=new Match({stage:2,p1:[0,1,2],p2:[5,6,7],skip:true,seed:919})
  const p={c:{}},w=new World(p)
  for(let j=0;j<17;j++)g.step(j===0?Riot.B.skill:0)
  assert.equal(g.shots.length,1)
  const missile=g.shots[0]
  const check=()=>{
    w.prepare(g)
    const {lampAt:v,lampRGB,film:[n,lights]}=w.params
    assert.ok(n>lights)
    const i=lights*4
    assert.ok(Math.abs(v[i]-(320+(missile.x-g.camera.x)*g.camera.zoom))<.01)
    assert.ok(Math.abs(v[i+1]-(304+g.camera.y-missile.y*g.camera.zoom))<.01)
    assert.ok(lampRGB[i]>lampRGB[i+2])
    return v[i]
  }
  const x=check()
  g.step()
  assert.ok(check()>x)
  g.camera={x:380,y:47,zoom:.76}
  check()
  p.lowFX=true
  w.prepare(g)
  assert.equal(w.params.film[0],w.params.film[1])
  p.workLight={x:320,y:146,z:-61,range:238,strength:1.4,tint:0x00ffff}
  const before=JSON.stringify(g)
  w.prepare(g)
  assert.equal(w.params.film[0],w.params.film[1]+1)
  assert.equal(JSON.stringify(g),before)
})
test('automatic detail responds to sustained load, remembers arena settings and resets on resize',()=>{
  const d=new S.Detail()
  const pump=(dt,n,w=2560,k='0/gpu')=>{
    let result
    while(n-->0)result=d.step(dt,w,k)
    return result
  }
  assert.equal(pump(16.67,100),2560)
  assert.equal(pump(82,1),2560)
  assert.equal(pump(16.67,24),2560)
  const lower=pump(33.33,24)
  assert.ok(lower>=960&&lower<2560)
  assert.equal(pump(33.33,1,2560,'0/classic'),2560)
  assert.equal(pump(16.67,1,2560,null),2560)
  assert.equal(pump(16.67,1),lower)
  assert.ok(pump(16.67,460)>lower)
  assert.equal(pump(16.67,60,1280),1280)
  assert.equal(pump(33,280,1280),960)
  assert.equal(pump(33,80,760),760)
})

test('the lighting replay gives each fighter a clean opening and a real connected finisher',()=>{
  const edit=require('../tools/afterglow.cjs')
  const {replay,frames}=Riot.lightReplay
  assert.equal(edit.frames,frames)
  assert.equal(frames,5577)
  const sections=edit.clips()
  assert.deepEqual(sections.map(s=>s.stage),stages.map(s=>s.id))
  const tick=replay(),cast=new Set(),keyframes=[],w=new World({c:{}})
  let cursor=0
  const digest=g=>JSON.stringify([g.stage,g.tick,g.scene,g.camera,g.teams,g.shots,g.fx])
  for(const ch of sections){
    assert.equal(ch.start,cursor)
    assert.deepEqual(ch.cuts.map(s=>!!s.sequence),[true,false,true])
    for(const cut of ch.cuts){
      let hits=0,special=false
      assert.equal(cut.at,cursor)
      for(;cursor<cut.end;cursor++){
        const state=tick(cursor),{g}=state
        assert.equal(state.shot,ch)
        if(cut.sequence){
          w.state(g);w.rig.begin(w);w.rig.combat()
          assert.ok(w.rig.positions.every(Number.isFinite)&&w.rig.colors.every(Number.isFinite))
          cast.add(g.point(0).id)
          special||=g.sounds.some(s=>s.type==='hyper'||s.type==='team')
          hits=Math.max(hits,g.teams[0].best,g.teams[1].best)
        }
        if(cursor===cut.at+123)keyframes.push([cursor,digest(g)])
      }
      if(cut.sequence)assert.ok(hits>0)
      if(cut.i===2)assert.ok(hits>=10&&special)
    }
    assert.equal(ch.end,cursor)
  }
  assert.equal(cast.size,8)
  assert.equal(cursor,frames)
  for(const [f,hash] of keyframes.reverse())assert.equal(digest(tick(f).g),hash)
  assert.throws(()=>tick(frames),/bounds/)
})
