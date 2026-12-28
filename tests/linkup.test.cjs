'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {clips,frames}=require('../tools/linkup.cjs')
const games=clips()
const {stages,fighters,Match,checksum}=Riot.v15

test('Link Up includes eight contiguous fight cuts, a private invite walkthrough and a result',()=>{
  assert.equal(frames,5805)
  assert.equal(games.length,stages.length)
  assert.equal(new Set(games.map(c=>c.stage)).size,stages.length)
  assert.ok(games[0].start>=8*60)
  assert.ok(frames-games.at(-1).finish>=5*60)
  for(const [i,c] of games.entries()){
    assert.ok(c.finish-c.start>=7*60)
    if(i)assert.equal(c.start,games[i-1].finish)
    assert.ok(c.first>=0&&c.first+c.finish-c.start<=c.game.frames)
    assert.deepEqual(c.wins,i?games[i-1].game.score:[0,0])
  }
  const last=games.at(-1)
  assert.equal(last.first+last.finish-last.start,last.game.frames)
  assert.deepEqual(last.game.score,[3,5])
})

test('the public demo contains only match data from two local controls',()=>{
  for(const {game:r} of games){
    assert.deepEqual(Object.keys(r).sort(),['assists','checksum','frames','inputs','p1','p2','pings','score','seed','stage'])
    for(const [i,team] of [r.p1,r.p2].entries()){
      assert.equal(team.length,3)
      assert.equal(new Set(team).size,3)
      assert.equal(r.assists[i].length,fighters.length)
      for(const [id,move] of r.assists[i].entries())assert.ok(fighters[id].assists.includes(move))
      assert.equal(r.inputs[i].length,r.frames)
      assert.ok(r.inputs[i].every(bits=>Number.isInteger(bits)&&bits>=0&&bits<16384))
      assert.ok(r.inputs[i].some(Boolean))
    }
    assert.equal(r.inputs.length,2)
    assert.equal(r.pings.length,Math.ceil(r.frames/60))
    assert.ok(r.pings.every(n=>n===null||Number.isInteger(n)&&n>=0))
  }
})

for(const c of games)test('Link Up reproduces both browsers’ agreed result on '+stages[c.stage].name,()=>{
  const r=c.game,g=new Match(r),seen=new Set()
  for(let i=0;i<r.frames;i++){
    assert.equal(g.done,false)
    g.step(r.inputs[0][i],r.inputs[1][i])
    if(i>=c.first&&i<c.first+c.finish-c.start)for(const e of g.sounds)seen.add(e.type)
  }
  assert.ok(seen.has('combo')&&(seen.has('team')||seen.has('hyper')))
  if(c===games.at(-1))assert.ok(seen.has('ko'))
  assert.ok(g.done)
  assert.equal(g.tick,r.frames)
  assert.equal(checksum(g),r.checksum)
  assert.deepEqual(c.wins.map((n,i)=>n+Number(g.winner===i)),r.score)
})
