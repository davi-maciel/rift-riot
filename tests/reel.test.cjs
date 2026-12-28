const {test}=require('node:test')
const assert=require('node:assert/strict')
const {highlights}=require('../tools/reel.cjs')
const {Match,fighters}=Riot.v15

test('Arcade Mix covers the four original arenas and all eight signatures before a real KO',()=>{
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

test('the archived recorders play their last fight with the same rules that generated its input',()=>{
  assert.notEqual(Match,Riot.Match)
  const live=Riot.Match
  try{
    for(const name of ['showcase','second','spectrum']){
      const {clips,frames,install,load}=require('../tools/'+name+'.cjs')
      const cues=[]
      const player={paint:{},sound:{music(){},cut(){},play(e){if(e.type)cues.push(e)}}}
      globalThis.window={game:player}
      if(load)Riot.spectrumLoad=load
      install({fights:clips(),frames})
      window.capture(frames-1,true)
      assert.ok(player.game instanceof Match,name)
      assert.ok(player.game.done&&player.game.winner===0,name)
      assert.ok(cues.some(e=>e.type==='ko'&&e.hyperFinish),name)
      assert.equal(Riot.Match,live)
    }
  }finally{
    delete globalThis.window
    delete Riot.spectrumLoad
  }
})
