const {test}=require('node:test')
const assert=require('node:assert/strict')
const {clips,frames,install}=require('../tools/parade.cjs')

test('All 32 Pixel Parade examples land in the marked half-speed window and complete before the next cut',()=>{
  const seen=new Set(),stages=new Set()
  let last=clips()[0].play
  for(const ch of clips()){
    stages.add(ch.stage)
    assert.equal(ch.play,last)
    assert.equal(ch.shots.length,4)
    for(const s of ch.shots){
      const v=new Riot.MovePreview(s.id,s.row)
      assert.equal(v.game.stage,ch.stage)
      assert.equal(s.start,last)
      assert.equal(ch.id,s.id)
      const m=v.entry.move,hits=[]
      seen.add(m.id)
      for(let frame=s.start;frame<s.end;frame++){
        const i=frame-s.start-s.slow,half=i>=0&&i<s.hold*2
        if(half&&i%2)continue
        for(const cue of v.step())if(cue.hit){
          assert.ok(half,m.name+' hit at full speed')
          assert.equal(cue.move,m.id)
          hits.push(frame)
        }
      }
      assert.equal(v.game.teams[0].best,m.returning?2:m.volley||m.hits)
      assert.equal(v.game.teams[0].best,hits.length)
      assert.ok(hits.at(-1)+14<s.end,m.name)
      assert.ok(!v.looped,m.name)
      last=s.end
    }
    assert.equal(last,ch.finish)
  }
  assert.equal(stages.size,8)
  assert.equal(seen.size,32)
  assert.ok(last+60<frames)
  assert.equal(frames%3,0)
})

test('The actual recording pass queues every move cue once and uses the music for that stage',()=>{
  globalThis.window={game:{paint:{backdrop(){}},sound:{
    music(id,restart,position){this.emit({type:'music',id,position})},
    play(cue){if(cue.type)this.emit(cue)},
    cut(){}
  }}}
  try{
    install({fights:clips(),frames})
    window.capture(frames-1,true)
    const {events}=window
    const cues=events.map(([at,e])=>e)
    assert.deepEqual(cues.filter(e=>e.type==='music').map(e=>e.id),[...clips().map(c=>c.stage),'win'])
    const names=cues.filter(e=>e.type==='attack'&&e.side===0).map(e=>e.move)
    // v07's archived cut contains the four original specials per fighter.
    assert.deepEqual(names,Riot.fighters.flatMap(f=>f.skills.slice(0,4)))
    assert.ok(events.every(([t])=>t>=0&&t<frames/60))
  }finally{delete globalThis.window}
})
