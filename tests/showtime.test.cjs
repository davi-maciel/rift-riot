const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {clips,chapters,frames}=require('../tools/showtime.cjs')
const {page}=require('../tools/commands.cjs')
const {Match,checksum,guideMoves,fighters,stages,B}=Riot

test('the published guide matches all the current move inputs',()=>{
  assert.equal(readFileSync(require.resolve('../docs/moves.md'),'utf8'),page())
})

test('Showtime chapters cover every frame and every solo hyper once',()=>{
  const cuts=chapters(),seen=new Set()
  assert.equal(cuts.length,29)
  let cursor=0
  for(const [start,end,title] of cuts){
    assert.equal(start,cursor)
    assert.ok(end>start&&title)
    cursor=end
  }
  assert.equal(cursor,frames)
  assert.equal(new Set(clips().map(c=>c.stage)).size,stages.length)
  assert.equal(new Set(clips().map(c=>c.id)).size,fighters.length)
  for(const ch of clips()){
    const ids=ch.shots.map(s=>guideMoves[ch.id][s.row].move.id)
    assert.deepEqual(ids,fighters[ch.id].hypers)
    for(const shot of ch.shots){
      const {start,end,move,hits,first,last,damage}=shot
      assert.ok(hits>0&&damage>0&&first>=0&&last>=first&&last<end-start-12,move)
      assert.deepEqual(cuts.find(c=>c[0]===start),[start,end,[ch.name,move,stages[ch.stage].name].join(' • ')])
      seen.add(move)
    }
  }
  assert.equal(seen.size,24)
})

test('the recorded knockout is reproducible from game data alone',()=>{
  const ch=clips()[0],{tape,first}=ch.online
  assert.deepEqual(Object.keys(tape).sort(),['assists','checksum','frames','inputs','p1','p2','pings','score','seed','stage'])
  assert.ok(tape.pings.every(n=>n===null||Number.isFinite(n)))
  for(const team of tape.assists)for(const [id,m] of team.entries())assert.ok(fighters[id].assists.includes(m))
  for(const team of [tape.p1,tape.p2])assert.ok(team.length===3&&team.every(id=>fighters[id]))
  assert.equal(tape.stage,ch.stage)
  assert.equal(first+ch.shots[0].start-ch.start,tape.frames)
  assert.equal(tape.inputs.length,2)
  const buttons=Object.values(B).reduce((mask,b)=>mask|b,0)
  for(const row of tape.inputs){
    assert.equal(row.length,tape.frames)
    assert.ok(row.every(n=>Number.isInteger(n)&&(n&buttons)===n))
  }
  const g=new Match(tape)
  for(let i=0;i<tape.frames;i++){
    if(i===first)assert.equal(g.winner,null)
    g.step(tape.inputs[0][i],tape.inputs[1][i])
  }
  assert.ok(g.done)
  assert.equal(g.tick,tape.frames)
  assert.equal(tape.score[g.winner],1)
  assert.equal(checksum(g),tape.checksum)
})
