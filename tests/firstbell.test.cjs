'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {frames,clips,chapters}=require('../tools/firstbell.cjs')

test('First Bell covers the eight full routines, two-player draft and live broadcast in order',()=>{
  const [tape]=clips(),rows=chapters(),beat=3600/Riot.tracks[0].bpm
  const drills=rows.slice(0,8)
  assert.equal(rows.length,10)
  assert.equal(rows[0][0],0)
  assert.deepEqual(new Set(drills.map(([, ,name])=>name.split(' • ')[0])),new Set(Riot.fighters.map(f=>f.name)))
  for(const [i,[start,end,title]] of rows.entries()){
    assert.equal(end,rows[i+1]?.[0]??frames)
    assert.ok(end>start&&title)
    if(i<8)assert.equal(end-start,Math.round(16*beat))
  }
  assert.equal(rows[8][0],tape.draft)
  assert.equal(rows[9][0],tape.live)
  assert.equal(tape.finish,frames)
  assert.equal(Riot.stages[tape.stage].name,'Neon Ward')
  const mask=Object.values(Riot.B).reduce((m,b)=>m|b,0)
  for(const track of tape.inputs){
    assert.equal(track.length,frames-tape.start)
    assert.ok(track.every(input=>Number.isInteger(input)&&(input&mask)===input))
    assert.ok(track.slice(tape.draft-tape.start,tape.arena-tape.start).some(input=>input&Riot.B.lk))
    assert.ok(track.slice(tape.live-tape.start).some(input=>input&Riot.B.a1))
  }
})
