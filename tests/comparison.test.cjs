const {test}=require('node:test')
const assert=require('node:assert/strict')
const {clips,frames,load}=require('../tools/comparison.cjs')
test('Orbit Break follows both camera extremes and shows all four destinations on the same timeline',()=>{
  const [{sections,phases}]=clips()
  assert.equal(frames%3,0)
  assert.equal(phases.length,4)
  const seen=new Set()
  let end=0
  for(const shot of sections){
    assert.equal(shot.start,end)
    assert.equal(shot.stage,7)
    end=shot.end
    if(!shot.sequence){
      const mid=(shot.tick+(shot.end-shot.start)/2)/60
      assert.equal(Riot.phaseAt(shot.stage,mid),shot.phase)
      seen.add(shot.phase)
      continue
    }
    const g=load(shot,Riot)
    let height=0,zoom=1,best=0,air=0
    for(const buttons of shot.sequence){
      g.step(...buttons)
      height=Math.max(height,g.point(0).y)
      zoom=Math.min(zoom,g.camera.zoom)
      best=Math.max(best,g.teams[0].best)
      air=Math.max(air,g.teams[0].airHits)
    }
    assert.equal(g.tick,shot.tick+shot.end-shot.start-1)
    assert.equal(g.done,false)
    if(shot.label==='Super jump')assert.ok(height>235&&zoom<.75)
    if(shot.label==='Air chase')assert.ok(best===7&&air>=3)
  }
  assert.equal(seen.size,4)
  assert.equal(end,frames)
})
