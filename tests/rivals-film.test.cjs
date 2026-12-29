'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runInNewContext}=require('node:vm')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
for(const [,file] of readFileSync(resolve(__dirname,'../index.html'),'utf8').matchAll(/<script src="(src\/.+?\.js)"><\/script>/g)){
  require('../'+file)
  if(file==='src/paint.js')break
}
require('../src/banks.js')
const {live}=require('../tools/follow.cjs')
const {frames,clips,chapters,proof,oldCode,pair}=require('../tools/rivals.cjs')
const shots=clips(),proofs=proof()

test('eight rival studies and four fights play in order on all eight arenas',()=>{
  assert.equal(frames,5082)
  assert.equal(Math.round(Riot.tracks.find(m=>m.title==='A Mile Above').duration*60),frames)
  assert.deepEqual(shots.filter(c=>c.id!=null).map(c=>c.id).sort(),[0,1,2,3,4,5,6,7])
  assert.deepEqual([...new Set(shots.map(c=>c.stage))].sort(),[0,1,2,3,4,5,6,7])
  assert.deepEqual(chapters(),shots.map(c=>[c.start,c.finish,c.title]))
  assert.equal(shots.length,12)
  assert.equal(shots.at(-1).finish,frames)
  for(const [n,ch] of shots.entries()){
    assert.equal(ch.start,shots[n-1]?.finish??0)
    assert.equal(ch.id==null,n%3===2)
    assert.ok(proofs.some(t=>t>=ch.start&&t<ch.finish))
    assert.equal(ch.title.split(' • ').length,2)
  }
  assert.ok(proofs.every((t,i)=>t<frames&&(!i||proofs[i-1]<t)))
})

test('both versions play the same sequence and use their own bodies and hit reactions',t=>{
  let code
  try{code=oldCode()}catch(e){
    if(e.status!==128)throw e
    t.skip('The v19 comparison requires local Git history')
    return
  }
  const context={}
  runInNewContext(code,context)
  const old=context.Riot
  for(const ch of shots.filter(c=>c.id!=null)){
    const {game,views,advance}=pair(old,Riot,ch)
    assert.equal(game.tick,ch.first)
    let active=0
    for(let frame=ch.start;frame<ch.finish;frame+=2){
      advance()
      if(game.point(ch.spot).action)active++
      assert.ok(views[0].pose<65)
      assert.ok(views[1].pose>=65)
      assert.ok(Riot.cell(ch.id,views[1].pose).w)
    }
    assert.equal(game.tick,ch.first+212)
    assert.ok(active>20,ch.title)
    assert.ok(views[1].poses.size>views[0].poses.size,ch.title)
  }
})

test('the final KO and the whole Midnight follow-up finish before the mix fades',()=>{
  const last=shots.at(-1),sheet=new Riot.CueSheet()
  let finish
  for(const ch of shots.filter(c=>c.id==null)){
    const {game,advance}=live(Riot,ch)
    for(let t=ch.start;t<(ch.card??ch.finish);t++){
      advance()
      if(ch===last)for(const e of game.sounds)if(e.type==='ko'){
        assert.ok(e.hyperFinish)
        const cue=sheet.cues(e,t/60).find(c=>c.key==='ann.finish')
        finish=cue.at+Riot.banks.voices[cue.key][1]/cue.rate
      }
    }
    assert.equal(game.done,ch===last)
    if(ch===last)assert.equal(game.point(game.winner).id,7)
  }
  assert.ok(finish>last.start/60&&finish<=frames/60-1.29,'Incomplete ending at '+finish+' s')
})
