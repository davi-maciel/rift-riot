const {test}=require('node:test')
const assert=require('node:assert/strict')
const {clips,frames,load}=require('../tools/spectrum.cjs')
const {trials,progress}=Riot
const {fighters,moves,stages}=Riot.v15

test('Full Spectrum chapters cover eight solo signatures, three different ensembles and a CPU knockout',()=>{
  const edit=clips(),solo=new Set(),groups=new Set(),arenas=new Set()
  let end=0,entries=0,relay=false,jumps=false,knockout=false
  for(const chapter of edit){
    assert.equal(chapter.start,end)
    assert.equal(chapter.length,Math.round(14400*chapter.bars/chapter.bpm))
    arenas.add(chapter.stage)
    for(const shot of chapter.shots){
      assert.equal(shot.start,end)
      assert.ok(shot.end>shot.start)
      end=shot.end
      if(shot.stage===7)assert.equal(shot.renderer,shot.mode==='scene'?'split':'gpu')
      if(!shot.sequence)continue
      const g=load(shot,Riot.v15)
      const lesson=trials[shot.p1[0]][shot.trial],heights=[0,0],hits=new Set(),releases=[]
      let best=0
      for(let i=0;i<shot.end-shot.start;i++){
        const pair=shot.sequence[i+(shot.first||0)]
        assert.ok(pair,shot.label)
        g.step(...pair)
        if(lesson)best=Math.max(best,progress(g.teams[0],lesson))
        for(const side of [0,1])heights[side]=Math.max(heights[side],g.point(side).y)
        for(const e of g.sounds){
          if(e.type==='assist'){
            const u=g.teams[e.side].units.find(f=>f.id===e.id)
            assert.ok(Math.abs(u.x-g.camera.x)*g.camera.zoom>320)
            entries++
          }
          if(e.type==='technique'&&moves[e.move].cost)releases.push(e.move)
          if(e.hit&&moves[e.move].cost)hits.add(e.move)
        }
      }
      if(lesson)assert.equal(best,lesson.steps.length,shot.label)
      if(shot.label==='Super jump'){
        assert.ok(heights[0]>230&&heights[1]===105)
        jumps=true
      }
      if(shot.trial>=7){
        const expected=shot.p1.slice(0,shot.trial-6).map(id=>fighters[id].hyper)
        assert.deepEqual(releases,expected)
        assert.deepEqual([...hits],expected)
        if(shot.trial===7)solo.add(expected[0])
        if(shot.trial===8)relay=true
        if(shot.trial===9)groups.add(expected.join())
      }
      if(shot.mode==='decider'){
        assert.ok(g.done&&g.winner===0&&g.clock>0)
        assert.ok(g.teams[1].units.every(u=>!u.hp))
        assert.ok(hits.has('eclipse'))
        knockout=true
      }
    }
    assert.equal(end,chapter.finish)
  }
  assert.deepEqual(solo,new Set(fighters.map(f=>f.hyper)))
  assert.equal(groups.size,3)
  assert.equal(arenas.size,stages.length)
  assert.ok(entries>=2&&jumps&&relay&&knockout)
  assert.ok(frames%3===0&&frames>=end+165)
})
