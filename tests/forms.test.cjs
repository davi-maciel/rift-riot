'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','paint','pixels','forms'])require('../src/'+file+'.js')
const {form}=Riot.forms
const length=Math.round(16*3600/116)

test('eight distinct title drills plant their landings and return to guard before the portrait wipe',()=>{
  const scenes=new Set()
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

test('each warm-up uses one framing and registers every drawing consistently',()=>{
  for(const {id,name} of Riot.fighters){
    const {base}=form(id,0,0)
    const seen=new Map()
    for(let n=0;n<length;n++){
      const {pose,idle,scale,base:zoom,y,height}=form(id,n/length,n)
      const label=name+' pose '+pose
      assert.equal(zoom,base,label)
      assert.ok(Number.isFinite(scale)&&scale>0,label+' missing registration')
      if(idle)assert.equal(scale,base,label+' changed breathing size')
      if(seen.has(pose))assert.equal(scale,seen.get(pose),label+' changed size')
      seen.set(pose,scale)
      assert.ok(Number.isInteger(height)&&height>=0,label+' invalid height')
      if(id!==6&&y===0)assert.equal(height,0,label+' lost ground contact')
    }
  }
})

test('the support foot stays planted from chamber to extension and back',()=>{
  // Sole centers in source pixels, measured independently of the stage.
  const kicks=[
    [1,78,164,{23:11,24:1,11:12,40:-3}],
    [3,228,280,{23:-4,24:-12,11:-8,40:-10}],
    [5,196,275,{23:-1,24:-8,11:-1,40:-21}],
    [7,283,307,{23:-12,24:-13}]
  ]
  for(const [id,from,to,sole] of kicks){
    const marks=[]
    for(let u=from;u<to;u++){
      const f=form(id,u/384,Math.round(u*length/384))
      assert.equal(f.height,0)
      marks.push(f.x+sole[f.pose]*f.scale)
    }
    assert.ok(Math.max(...marks)-Math.min(...marks)<=1,Riot.fighters[id].name+' sliding heel')
  }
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
