'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {chapters,clips,frames}=require('../tools/runback.cjs')
const {Match,checksum,stages,fighters}=Riot
const bouts=clips()
test('Run It Back puts the guides on a separate clock and includes five connected matches',()=>{
  const parts=chapters()
  assert.equal(parts[0][0],0)
  assert.equal(parts.length,11)
  assert.equal(parts.at(-1)[1],frames)
  assert.equal(frames,3972)
  parts.forEach(([from,to,title],i)=>{
    if(i)assert.equal(parts[i-1][1],from)
    assert.ok(to-from>=120)
    assert.equal(title.split(' • ').length,2)
  })
  assert.equal(bouts[0].pause,parts[4][1]-parts[4][0])
  assert.equal(parts[4][0]-bouts[0].start+bouts[0].first,281)
  assert.deepEqual(bouts.map(b=>b.stage),[5,1,4,2,0])
  assert.deepEqual(bouts.at(-1).game.score,[3,2])
  assert.equal(bouts.at(-1).finish,parts.at(-1)[0])
})
for(const [ix,cut] of bouts.entries())
  test('Run It Back reproduces the confirmed score and final state on '+stages[cut.stage].name,()=>{
    const r=cut.game
    assert.deepEqual(Object.keys(r).sort(),
      ['assists','checksum','frames','inputs','p1','p2','pings','score','seconds','seed','stage','startingMeter'])
    assert.equal(r.inputs.length,2)
    for(const [i,team] of [r.p1,r.p2].entries()){
      assert.equal(team.length,3)
      assert.equal(new Set(team).size,3)
      assert.equal(r.assists[i].length,fighters.length)
      for(const [id,move] of r.assists[i].entries())assert.ok(fighters[id].assists.includes(move))
      assert.equal(r.inputs[i].length,r.frames)
      assert.ok(r.inputs[i].every(bits=>Number.isInteger(bits)&&bits>=0&&bits<16384))
    }
    assert.ok(r.pings.every(p=>p===null||Number.isInteger(p)&&p>=0))
    assert.deepEqual(cut.wins,ix?bouts[ix-1].game.score:[0,0])
    if(ix)assert.equal(cut.start,bouts[ix-1].finish)
    const g=new Match(r),events=new Set(),end=cut.first+cut.finish-cut.start-cut.pause
    assert.ok(cut.first>=0&&end<=r.frames)
    for(let tick=0;tick<r.frames;tick++){
      assert.equal(g.done,false)
      g.step(r.inputs[0][tick],r.inputs[1][tick])
      if(tick>=cut.first&&tick<end)for(const e of g.sounds)events.add(e.type)
    }
    assert.ok(g.done)
    assert.equal(g.tick,r.frames)
    assert.equal(checksum(g),r.checksum)
    assert.deepEqual(cut.wins.map((n,i)=>n+Number(g.winner===i)),r.score)
    assert.ok(events.has(cut.stage===2?'team':'hyper'))
    if(ix===bouts.length-1)assert.ok(events.has('ko')&&end===r.frames)
  })
