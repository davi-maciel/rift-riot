const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','response'])require('../src/'+file+'.js')
const {B,Match,fighters,moves,duckPose,responsePose}=Riot
const guard=81,hurt=97
function duel(id){
  const g=new Match({skip:true,p1:[id],p2:[4]})
  const f=g.point(0),o=g.point(1)
  f.x=449;o.x=511
  return {g,f,o}
}
const unique=frames=>[...new Set(frames.filter(k=>k!==null))]

test('crouching reverses at the current depth and the turn yields immediately to a move',()=>{
  for(const {id,name} of fighters){
    const {g,f,o}=duel(id)
    const step=buttons=>{g.step(buttons);return duckPose(f,g)}
    assert.equal(step(B.down),guard,name)
    assert.equal(step(),guard,name)
    for(let i=0;i<8;i++)step()
    const keys=Array.from({length:40},()=>step(B.down))
    assert.deepEqual(unique(keys),[guard,guard+1,guard+2,guard+3],name)
    assert.deepEqual(unique(Array.from({length:9},()=>step())),[guard+1,guard],name)
    o.x=f.x-95
    assert.deepEqual(unique(Array.from({length:8},()=>step())),[guard+15,guard+14],name)
    o.x=f.x+95
    assert.equal(step(),guard+15)
    assert.equal(step(B.down|B.lk),null)
    assert(f.action&&f.crouch)
    assert.equal(responsePose(f,g),null)
  }
})

test('high, low and jumping guards catch the hit, freeze and recoil in order',()=>{
  for(const {id,name} of fighters)for(const [input,attack,poses] of [
    [B.left,B.lp,[5,6,7,4]],
    [B.left|B.down,B.down|B.lk,[9,10,11,8]],
    [B.left|B.up,B.lp,[12,13,12]]
  ]){
    const {g,f}=duel(id)
    if(input&B.up){
      g.step(B.up,B.up)
      for(let i=0;i<4;i++)g.step()
    }
    const seen=[]
    for(let i=0;i<35;i++){
      g.step(input&~B.up,i?0:attack)
      const k=responsePose(f,g)
      if(k!==null&&k!==seen.at(-1))seen.push(k)
      if(g.freeze){
        const frame=g.frame
        while(g.freeze){
          g.step(input&~B.up)
          assert.equal(g.frame,frame)
          assert.equal(responsePose(f,g),k,name)
        }
      }
    }
    assert.deepEqual(seen,poses.map(i=>guard+i),name)
  }
})

test('the inherited backstep at guard release stays planted until a real new input',()=>{
  for(const {id,name} of fighters)for(const hit of [B.lp,B.hp,'push'])for(const next of [0,B.left,B.right,B.lp]){
    const {g,f}=duel(id)
    const push=hit==='push'
    g.step(B.left,push?B.lp:hit)
    for(let i=0;i<20&&!f.block;i++)g.step(B.left)
    assert.ok(f.block,name)
    if(push)g.step(B.left|B.lp|B.hp)
    // Keep back held for the continuous-retreat case. Two taps would dash.
    for(let i=0;i<25&&f.block;i++)g.step(next===B.left?B.left:0)
    assert.equal(f.block,0,name)
    // The last tick was locked. Pushback still advances the simulation's
    // stride, but it mustn't insert a passing foot between guard and rest.
    assert.equal(f.walk,-1,name)
    assert.equal(duckPose(f,g),guard+4,name)
    if(push)assert.ok(f.inv,name)
    g.step(next)
    if(!next){
      assert.equal(f.walk,0,name)
      assert.equal(duckPose(f,g),guard+4,name)
      g.step()
      assert.equal(duckPose(f,g),null,name)
    }else{
      assert.equal(duckPose(f,g),null,name)
      if(next===B.lp)assert.equal(f.action?.m.id,'lp',name)
      else assert.equal(f.walk,next===B.left?-1:1,name)
    }
  }
})

test('a rolled direction releases the crouch without inserting a walk before a special',()=>{
  for(const {id,name} of fighters)for(const dir of [B.left,B.right]){
    const {g,f}=duel(id)
    g.step(B.down)
    g.step(B.down|dir)
    const low=duckPose(f,g)
    assert.ok(low===guard||low===guard+1,name)
    g.step(dir)
    assert.equal(f.walk,dir===B.left?-1:1,name)
    assert.equal(duckPose(f,g),low,name)
    g.step(dir)
    assert.equal(duckPose(f,g),null,name)
  }
})

test('the impact restarts on a chained body shot, and a low hit has a separate recovery',()=>{
  for(const {id,name} of fighters)for(const low of [true,false]){
    const {g,f,o}=duel(id)
    const seen=[]
    let chained=false
    for(let i=0;i<60;i++){
      const follow=!low&&!chained&&o.action?.confirmed&&!g.freeze
      const attack=low?B.down|B.lk:B.lp
      g.step(0,i===0||follow?attack:0)
      if(follow)chained=true
      seen.push(responsePose(f,g))
    }
    const expected=low?[6,7]:[0,1,4,5]
    assert.deepEqual(unique(seen).slice(0,expected.length),expected.map(i=>hurt+i),name)
    assert.equal(seen.at(-1),null)
  }
})

test('a sweep lands, sits and rises while a knockout stays down on the stopped match clock',()=>{
  for(const {id,name} of fighters)for(const ko of [true,false]){
    const {g,f}=duel(id)
    if(ko)f.hp=1
    const seen=[]
    let stopped
    for(let i=0;i<180&&!g.done;i++){
      g.step(0,i?0:ko?B.lp:B.down|B.hk)
      if(g.ko){
        stopped??=g.frame
        assert.equal(g.frame,stopped)
      }
      const k=responsePose(f,g)
      seen.push(k)
      if(f.down)assert(k!==null)
    }
    const fall=unique(seen).filter(k=>k>=hurt+8)
    assert.deepEqual(fall,Array.from({length:ko?6:8},(_,i)=>hurt+8+i),name)
    if(ko){
      assert(g.done)
      assert.equal(seen.at(-1),hurt+13)
    }else{
      assert(seen.includes(guard+1)&&seen.includes(guard))
      assert.equal(seen.at(-1),null)
    }
  }
})

test('Summit Drop turns the captive through the arc despite its suspended hitstun',()=>{
  const {g,f,o}=duel(6)
  g.start(o,moves.summit)
  const seen=[]
  for(let i=0;i<100;i++){
    g.step()
    if(g.clinch)seen.push(responsePose(f,g))
    else if(seen.length)break
  }
  assert.deepEqual(unique(seen),[4,8,9,10,11].map(i=>hurt+i))
  assert.equal(responsePose(f,g),hurt+12)
})

test('Motion Lab exposes each fighter’s turn, chained body hit and low hit',()=>{
  for(const file of ['trials','paint','preview'])require('../src/'+file+'.js')
  require('../demos/motion-replay.js')
  const expected={turn:[guard+15,guard+14],bodyHit:[hurt+4,hurt+5],lowHit:[hurt+6,hurt+7]}
  for(const {id,name} of fighters)for(const [key,poses] of Object.entries(expected)){
    const item=Riot.motion.clips(id).find(m=>m.id===key)
    const {frames}=Riot.motion.capture(id,item,(g,f)=>({
      pose:responsePose(f,g)??duckPose(f,g),dir:f.dir
    }))
    const shown=unique(frames.filter(f=>f.keep).map(f=>f.pose))
    assert.deepEqual(shown.filter(p=>poses.includes(p)),poses,name+' '+key)
    if(key==='turn')assert.equal(frames[0].dir,-frames.at(-1).dir)
    if(key==='bodyHit')assert(frames.some(f=>f.phase==='Body hit'))
  }
})
