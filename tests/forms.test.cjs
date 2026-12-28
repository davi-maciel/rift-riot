'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','paint','pixels','forms'])require('../src/'+file+'.js')
const {form}=Riot.forms

test('eight distinct title drills plant their landings and return to guard before the portrait wipe',()=>{
  const scenes=new Set()
  const length=Math.round(16*3600/116)
  for(const {id,name} of Riot.fighters){
    const frames=Array.from({length},(_,n)=>form(id,n/length,n))
    const active=frames.filter(f=>!f.idle)
    const poses=new Set(active.map(f=>f.pose))
    assert.ok(poses.size>=13,name+' drill variety')
    assert.ok(frames.slice(0,60).every(f=>f.idle),name+' preparation')
    assert.ok(frames.slice(-40).every(f=>f.idle&&f.y===0),name+' recovery')
    assert.ok(active.every(f=>Number.isInteger(f.pose)&&f.pose>=0&&f.pose<48),name+' sprite index')
    assert.ok(frames.every(f=>f.y>=0&&Math.abs(f.x-f.follow)<=20),name+' camera framing')
    assert.ok(frames.every((f,i)=>!i||Math.abs(f.y-frames[i-1].y)<=7),name+' flight continuity')
    const takeoffs=frames.filter((f,i)=>f.y>0&&frames[i-1].y===0).length
    assert.equal(takeoffs,[1,1,0,1,1,0,1,3][id],name+' takeoffs')
    scenes.add(active.map(f=>f.pose).join(','))
  }
  assert.equal(scenes.size,8)
})

test('scrubbing title routines is deterministic and reduced motion holds the rest pose',()=>{
  for(const {id} of Riot.fighters){
    const later=form(id,.61,300)
    for(const n of [.01,.57,.99,.39]){
      form(id,n,Math.round(n*497))
      assert.deepEqual(form(id,n,60,true),form(id,0,60))
    }
    assert.deepEqual(form(id,.61,300),later)
  }
})
