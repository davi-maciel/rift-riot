const {test}=require('node:test')
const assert=require('node:assert/strict')
const {highlights}=require('../tools/reel.cjs')
const {Match,fighters}=Riot

test('the demo replays cover every stage and signature hyper and finish on a real KO',()=>{
  const clips=highlights(),supers=new Set(),arenas=new Set()
  const lengths=[1282,1065,1065,953]
  for(const [i,length] of lengths.entries()){
    const clip=clips[i],m=new Match(clip)
    arenas.add(clip.stage)
    assert.ok(clip.sequence.length>=length)
    for(let j=0;j<length;j++){
      m.step(...clip.sequence[j])
      for(const f of m.cast())if(f.action?.m.cost&&f.action.confirmed){supers.add(f.action.m.id);if(f.action.group)supers.add('trinity')}
    }
  }
  assert.deepEqual([...arenas],[0,1,2,3])
  for(const f of fighters)assert.ok(supers.has(f.hyper),f.name)
  assert.ok(supers.has('trinity'))
  const clip=clips.at(-1),final=new Match(clip)
  assert.ok(clip.score.fin>=338&&clip.sequence.length>clip.score.fin+111)
  for(const pair of clip.sequence)final.step(...pair)
  assert.equal(final.winner,0)
  assert.equal(final.done,true)
  assert.ok(final.clock>0)
  assert.equal(final.teams[1].units.every(f=>f.hp===0),true)
})
