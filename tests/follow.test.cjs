'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {test}=require('node:test')

// Match the recording tab's load order, including new drawing modules.
const root=path.resolve(__dirname,'..')
const tags=fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="(src\/.+?\.js)"><\/script>/g)
for(const [,file] of tags){
  require(path.join(root,file))
  if(file==='src/paint.js')break
}
require('../demos/motion-replay.js')
const {frames,chapters,clips,proof,study,live}=require('../tools/follow.cjs')
const cuts=clips()

test('Follow Through pairs the full roster on the bars of Redline Boogie',()=>{
  const music=Riot.tracks.find(t=>t.title==='Redline Boogie')
  assert.equal(frames,4800)
  assert.equal(frames/60,music.duration)
  assert.equal(cuts.length,12)
  assert.deepEqual(cuts.filter(ch=>ch.shots).map(ch=>ch.id).sort(),[0,1,2,3,4,5,6,7])
  assert.deepEqual(chapters(),cuts.map(ch=>[ch.start,ch.finish,ch.title]))
  assert.ok(proof().every((n,i,all)=>n>=0&&n<frames&&(!i||n>all[i-1])))
  for(const [i,ch] of cuts.entries()){
    assert.equal(ch.start,400*i)
    assert.equal(ch.finish,ch.start+400)
    assert.equal(!!ch.shots,i%3!==2)
    assert.equal(ch.title.split(' • ').length,2)
    assert.equal(proof().filter(n=>n>=ch.start&&n<ch.finish).length,4)
  }
})

test('the two versions share one simulation sample per two video frames',()=>{
  for(const ch of cuts.filter(c=>c.shots)){
    const shots=study(Riot,ch)
    assert.equal(shots.length,4)
    assert.equal(shots[0].start,ch.start)
    assert.equal(shots.at(-1).finish,ch.finish)
    for(const [i,s] of shots.entries()){
      if(i)assert.equal(s.start,shots[i-1].finish)
      assert.equal(s.take.length*2,s.finish-s.start)
      assert.ok(s.take.some(f=>f.keep),s.name)
      assert.ok(s.take.every(f=>f.sounds.every(e=>e.side===0&&e.pan===0)))
      for(const f of s.take){
        assert.ok(f.before.pose<65&&f.before.pose>=0)
        assert.ok(Riot.cell(ch.id,f.after.pose).w>0)
      }
      if(i<2)assert.ok(s.take.some(f=>f.after.pose>=65),ch.title+' / '+s.key)
      for(const {side,count,runs} of s.lanes){
        const poses=s.take.map(f=>f[side].pose)
        assert.equal(count,new Set(poses).size)
        assert.deepEqual(runs.flatMap(run=>Array(run.to-run.from).fill(run.pose)),poses)
      }
    }
  }
})

test('the four live edits play through to the original match KO',()=>{
  const events=new Set()
  for(const [i,ch] of cuts.entries()){
    if(ch.shots)continue
    const {game,advance}=live(Riot,ch)
    assert.equal(game.tick,ch.first)
    const leaders=[cuts[i-2].id,cuts[i-1].id]
    let together=0
    for(let t=ch.start;t<ch.finish;t++){
      advance()
      if(leaders.every((id,side)=>game.point(side).id===id))together++
      for(const e of game.sounds)events.add(e.type)
    }
    assert.ok(together>=360,ch.title)
    assert.equal(game.tick,ch.first+400)
    assert.equal(game.done,ch.finish===frames)
    if(game.done)assert.equal(game.point(game.winner).def.name,'Volt')
  }
  for(const key of ['ready','fight','assist','combo','hyper','team','ko'])assert.ok(events.has(key),key)
})
