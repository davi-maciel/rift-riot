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

require('../src/paint.js')
require('../src/world.js')
require('../src/tiles.js')
require('../src/flight.js')

test('the live timeline gives the same fight and camera as the recorder after seeking either way',()=>{
  const {replay,chart}=Riot.orbitReplay
  const read=replay(),capture=replay()
  const indices=[0,224,398,511,654,663,758,944,1164,1379,1552,1700,1823,1989,2318]
  const reference=new Map()
  for(let i=0;i<frames;i++){
    const {g}=capture(i)
    if(indices.includes(i))reference.set(i,JSON.stringify(g))
  }
  for(const index of [0,1552,1549,1700,224,663,758,758,398,511,944,1164,1379,1823,1989,2318,654,0]){
    const {shot,g}=read(index)
    assert.equal(shot,chart.sections.find(s=>s.start<=index&&s.end>index))
    if(reference.has(index))assert.ok(reference.get(index)===JSON.stringify(g),'different state at '+index)
  }
  assert.throws(()=>read(-1))
  assert.throws(()=>read(frames))
})

require('../src/cosmos.js')

test('the lens table keeps the shadow, critical orbit and escaping light distinct',()=>{
  const map=Riot.lightPaths(),{width,height,data}=map
  assert.equal(map,Riot.lightPaths(),'reuse the existing table after restoring GL')
  assert.equal(data.length,2*width*height)
  const inverseRadius=(impact,revolutions)=>{
    const u=(Math.sign(impact-1)*Math.sqrt(Math.abs(impact-1))+1)/3
    const i=Math.round(u*(width-1)),j=Math.round(revolutions*(height-1))
    const k=2*(j*width+i)
    return (data[k]*256+data[k+1])/65535
  }
  assert.equal(inverseRadius(.95,1),1)
  assert.ok(Math.abs(inverseRadius(1,1)-2/3)<.005)
  assert.equal(inverseRadius(1.04,1),0)
  assert.ok(Math.abs(inverseRadius(2,.25)-.212)<.002)
})

test('the two renderers receive the same projected deck, ships and moving meteor field',()=>{
  const noop=()=>{},c={save:noop,restore:noop}
  const make=renderer=>{
    const w=new Riot.World({c,renderer,rect:noop,glow:noop,grad:noop})
    w.orbit=w.orbitFrame=noop
    return w
  }
  const a=make('classic'),b=make('gpu'),seen=new Set()
  let spinning=false
  for(const low of [true,false])for(const t of [3,9,17.6,19,28,32,40,49,50,52,64]){
    const g=Riot.viewStage(7,t)
    g.camera={x:515,track:638,y:22,zoom:.735};g.shake=8
    a.p.lowFX=b.p.lowFX=low
    const floor=a.draw(g)
    assert.deepEqual(floor,b.draw(g))
    const {bodies,deck,gate,hole}=a.flight
    assert.deepEqual(bodies,b.flight.bodies)
    assert.deepEqual(deck,b.flight.deck)
    assert.deepEqual(gate,b.flight.gate)
    assert.deepEqual(hole,b.flight.hole)
    assert.ok(deck.far.y<floor.y&&floor.y<deck.near.y)
    const u=(floor.y-deck.far.y)/(deck.near.y-deck.far.y)
    for(const key of ['w','x']){
      const atFloor=deck.far[key]*(1-u)+deck.near[key]*u
      assert.ok(Math.abs(atFloor-(key==='x'?floor.left:1248*floor.zoom))<1e-8)
    }
    for(const body of bodies){
      if(body.key)seen.add(body.key)
      else if(body.spin&&body.crystal)spinning=true
      assert.ok(Number.isFinite(body.x+body.y+body.width+body.depth+body.alpha))
    }
  }
  assert.ok(spinning)
  assert.deepEqual([...seen].sort(),['crown','racer','satellite','shuttle'])
})
