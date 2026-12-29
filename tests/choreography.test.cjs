'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8')
for(const [,src] of html.matchAll(/<script src="(src\/.+?\.js)"><\/script>/g)){
  require('../'+src)
  if(src==='src/paint.js')break
}
require('../demos/motion-replay.js')
const {B,Match,moves,fighters,renderCast,movePose,active,atlas,drawing,motion}=Riot
function duel(id,side=0){
  const g=new Match({skip:true,p1:[id,(id+1)%8,(id+3)%8],p2:[id,(id+1)%8,(id+3)%8],startingMeter:5})
  const f=g.point(side),o=g.point(1-side)
  f.x=side?768:192;o.x=960-f.x;o.inv=420
  return {g,f,o}
}
function takes(id,key,callback){
  const item=motion.clips(id).find(m=>m.id===key)
  return motion.capture(id,item,(g,f)=>{
    const d=drawing(f,g),pose=d.pose
    assert.deepEqual(drawing(f,g),d)
    assert(Number.isInteger(pose)&&atlas[id][pose-65],f.def.name+' '+key+' #'+pose)
    if(f.action)callback?.(f,g,d)
    return {pose}
  })
}
test('all 48 standing normals have registered contact art, complete recoveries and distinct scores',()=>{
  const timelines=new Map()
  for(const {name,id,normals} of fighters){
    const seen=new Set()
    for(const key of ['lp','mp','hp','lk','mk','hk']){
      const book=require('../art/motion/'+(key.endsWith('p')?'hands':'feet')+'.cjs')[name.toLowerCase()]
      const base=key.endsWith('p')?145:161
      const {g,f}=duel(id),m=normals[key],score=[]
      g.start(f,m)
      const trail=movePose(f,g)
      for(let t=1;t<m.total;t++){
        g.step()
        assert.equal(f.action.t,t)
        const pose=movePose(f,g),slot=pose-base
        if(t===1)assert.equal(pose,trail)
        assert(slot>=0&&slot<16,name+' '+key+' #'+pose)
        if(active(f.action))assert.match(book[slot][1],new RegExp('^'+key+'([+-][1-5])?$'),name+' '+key)
        seen.add(pose)
        score.push(pose)
      }
      const release=m.start+m.active-1
      assert(new Set(score.slice(release)).size>=2,name+' '+key)
      const all=timelines.get(key)||new Set()
      all.add(score.join('.'))
      timelines.set(key,all)
      g.step()
      assert.equal(f.action,null)
    }
    assert.equal(seen.size,32,name)
  }
  for(const [key,scores] of timelines)assert.equal(scores.size,fighters.length,key+' lacks timing variety')
})

test('all three hyper attacks and each command include eight individual key drawings per fighter',()=>{
  for(const def of fighters)for(const [row,key] of [...def.hypers,def.command].entries()){
    const base=273+row*8,seen=new Set(),m=moves[key],label=def.name+' '+m.name
    const take=takes(def.id,key,(f,g,d)=>{
      if(f.action.m.id===key)seen.add(d.pose)
    })
    assert(take.damage>0,label+' missed')
    const {g,f}=duel(def.id)
    g.start(f,m)
    let ticks=0,hold=0,prev
    while(f.action&&ticks++<300){
      g.step()
      if(g.cinema||!f.action)continue
      const {pose}=drawing(f,g)
      assert(atlas[def.id][pose-65],label+' #'+pose)
      seen.add(pose)
      if(f.action.t===0)continue
      hold=pose===prev?hold+1:1
      assert(hold<=9,label+' held '+pose+' for '+hold)
      prev=pose
    }
    assert(!f.action,label+' truncated')
    for(let i=base;i<base+8;i++)assert(seen.has(i),label+' missing '+i)
  }
})

test('catches animate both bodies through the seven-tick side switch on the ground and in the sky',()=>{
  for(const {id,name} of fighters)for(const side of [0,1])for(const air of [false,true]){
    const key=air?'airgrab':'grab',base=air?345:337,label=name+' '+key
    const {g,f,o}=duel(id,side)
    o.inv=0;f.x=side?512:448;o.x=960-f.x
    if(air){
      g.step(B.down,B.down);g.step();g.step(B.up,B.up)
      for(let i=0;i<20;i++)g.step()
    }
    g.start(f,moves[key])
    const motion=[],reaction=[],used=new Set()
    for(let t=0;t<65&&f.action;t++){
      g.step()
      const view=renderCast(g)
      const actor=view.find(u=>u.side===side),victim=view.find(u=>u.side!==side)
      const draw=drawing(actor,g)
      used.add(draw.pose)
      if(!actor.grip)continue
      assert.equal(actor.grip.progress,victim.thrown)
      assert.equal(actor.dir,motion.length<4?-f.dir:f.dir)
      assert.equal(victim.dir,-actor.dir)
      motion.push(draw.pose)
      const target=drawing(victim,g)
      reaction.push(target.pose)
      const height=atlas[victim.id][target.pose-65][5]*o.def.scale
      const top=304+g.camera.y-g.camera.zoom*(victim.y+height-target.y)
      assert(top>=63,label+' leaves the camera on '+motion.length)
      assert(!('thrown' in o)&&!('grip' in f),label+' mutated game state')
    }
    assert.equal(motion.length,7,label)
    assert(new Set(motion).size>=4,label)
    assert(new Set(reaction).size>=4,label)
    for(let i=base;i<base+8;i++)assert(used.has(i),label+' missing '+i)
  }
})
test('a whiff does not lift a phantom victim, and a throw break returns to guard',()=>{
  for(const {id,name} of fighters){
    for(const air of [false,true]){
      const {g,f}=duel(id)
      if(air)g.step(B.up)
      g.step(B.grab)
      assert.equal(f.action.m.id,air?'airgrab':'grab')
      const held=new Set()
      while(f.action){
        assert(!f.action.toss)
        const pose=drawing(f,g).pose
        if(active(f.action))held.add(pose)
        g.step()
      }
      assert.equal(held.size,1,name)
    }
    const {g,f,o}=duel(id)
    f.x=448;o.x=512;o.inv=0
    g.step(B.grab,B.grab);g.step();g.step();g.step()
    for(const actor of g.cast()){
      assert.equal(actor.action,null)
      assert.equal(actor.hp,actor.def.hp)
      const pose=drawing(actor,g).pose
      assert(pose>=85&&pose<=88,name)
    }
  }
})

test('a new idle phrase starts on guard even after a strike interrupts a gesture',()=>{
  for(const {id,name,normals} of fighters)for(const side of [0,1]){
    const {g,f}=duel(id,side)
    const awake=()=>Riot.idleAccent(id,Riot.restTime(f,g),side)>0
    for(let i=0;!awake()&&i<280;i++)g.step()
    assert.ok(awake(),name)
    g.start(f,normals.lp)
    while(f.action)g.step()
    assert.equal(drawing(f,g).pose,Riot.restFirst,name)
    assert.equal(awake(),false)
    for(let i=0;i<36;i++){
      assert.equal(awake(),false,name)
      const t=Riot.restTime(f,g)
      assert.equal(drawing(f,g).pose,Riot.idlePose(id,t,side),name)
      g.step()
    }
    const still=drawing(f,g)
    g.freeze=16
    while(g.freeze){g.step();assert.deepEqual(drawing(f,g),still)}
    for(let i=0;!awake()&&i<240;i++)g.step()
    assert.ok(awake(),name+' never completed its breath')
  }
})

test('a hyper released aloft has an airborne recovery and a visible touchdown',()=>{
  for(const {id,name,hypers} of fighters)for(const delay of [6,26]){
    const {g,f}=duel(id)
    g.step(B.down);g.step();g.step(B.up)
    for(let n=1;n<delay;n++)g.step()
    const m=moves[hypers[0]]
    assert.ok(g.canStart(g.teams[0],f,m),name)
    g.start(f,m)
    let falling=0,landed=false
    for(let i=0;i<220;i++){
      g.step()
      if(g.cinema)continue
      const d=drawing(f,g)
      if(f.y&&f.action?.t>=m.start+m.active+6){
        falling++
        assert(d.pose>=65&&d.pose<=76,name+' midair #'+d.pose)
      }
      if(!f.y&&g.frame===f.motion.land){
        assert(d.pose===75||d.pose===76,name+' missed landing #'+d.pose)
        landed=true
      }
      if(!f.action&&!f.y)break
    }
    assert(landed&&falling>=5,name)
  }
})
