'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {clips,chapters,frames}=require('../tools/showcase.cjs')
require('../src/tiles.js')
require('../src/banks.js')
require('../src/cues.js')
const {Scene,Match,stages,shifts,phaseAt,encounter,crossing,CueSheet,banks}=Riot

test('each stage has four chapters, a unique discovery, and all packed art',()=>{
  assert.equal(stages.length,8)
  for(const key of ['name','secret','track'])assert.equal(new Set(stages.map(s=>s[key])).size,8)
  for(const {id,hint,phases} of stages){
    assert.ok(hint)
    assert.equal(new Set(phases).size,4)
    const [start,end]=shifts[id]
    assert.ok(start<crossing[id]&&crossing[id]<end)
    assert.deepEqual([0,start-.01,start,crossing[id],end-.01,end,Riot.encoreAt-.01,Riot.encoreAt,200].map(t=>phaseAt(id,t)),[0,0,1,1,1,2,2,3,3])
    assert.ok(fs.statSync(path.resolve(__dirname,'../assets/stages/'+id+'.webp')).size>0)
  }
  for(const page of Riot.places)assert.ok(fs.statSync(path.resolve(__dirname,'../assets/world/'+page+'.webp')).size>0)
  for(const [key,[page,x,y,w,h]] of Object.entries(Riot.tiles)){
    assert.ok(Riot.places.includes(page)&&x>=0&&y>=0&&w>0&&h>0,key)
  }
})
test('only eligible actions trigger a sighting, with a 15 second cooldown',()=>{
  const triggers=[
    [{combo:5},{combo:6}],
    [{type:'attack'},{type:'hyper'},{type:'team'}],
    [{type:'tag',incoming:true},{type:'tag'},{type:'tag',relay:true}],
    [{type:'jump',high:false},{type:'jump',high:true}],
    [{type:'tag'},{type:'assist'}],
    [{type:'technique'},{type:'hyper'},{type:'team'}],
    [{combo:7},{combo:8},{type:'wall'}],
    [{combo:6},{combo:7}]
  ]
  for(const {id,name} of stages){
    const [near,...hits]=triggers[id]
    for(const cue of hits){
      const scene=new Scene(id)
      scene.react(1,near)
      assert.ok(scene.secret<0,name)
      scene.react(4,cue)
      assert.equal(scene.secret,4,name)
      scene.react(903,cue)
      assert.equal(scene.secret,4,name)
      scene.react(904,cue)
      assert.equal(scene.secret,904,name)
    }
  }
})
test('each arrival and sighting sounds once on the matching animation tick through ambience',()=>{
  for(const {id,name} of stages){
    const g=new Match({stage:id,skip:true}),sheet=new CueSheet(),log=[]
    g.scene.secret=34
    for(let tick=1;tick<=3500;tick++){
      g.step()
      for(const cue of g.sounds.filter(e=>['arrival','sighting','encore'].includes(e.type))){
        assert.equal(cue.stage,id)
        const [item]=sheet.cues(cue,tick/60)
        assert.equal(item.bus,'ambience')
        assert.ok(banks.effects[item.key])
        log.push([tick,item.key])
      }
    }
    assert.deepEqual(log,[[34+encounter[id],'visit'+id],[Math.ceil(crossing[id]*60),'route'+id],
      [Riot.encoreAt*60+Riot.encoreSound[id],'encore'+id]],name)
    assert.equal(g.scene.entered,log[1][0])
  }
})
test('big exchanges speed up the scene gradually without feeding back into simulation',()=>{
  const a=new Match({stage:5,skip:true}),b=new Match({stage:5,skip:true})
  let last=0
  for(let i=0;i<1800;i++){
    if(i<540&&i%38===0)a.scene.react(i,{type:i%76?'ko':'hyper'})
    a.step();b.step()
    const delta=(a.scene.age-last)*60
    assert.ok(delta>=.9999&&delta<=2.2501)
    last=a.scene.age
  }
  assert.equal(a.scene.bonus,780)
  assert.ok(a.scene.entered<b.scene.entered)
  assert.deepEqual(a.teams,b.teams)
  assert.deepEqual(a.camera,b.camera)
  assert.equal(a.seed,b.seed)
  assert.equal(a.clock,b.clock)
})
test('Living Arenas shows every crossing and lands each of its original hypers',()=>{
  const {Match,fighters,moves}=Riot.v15
  const reel=clips(),landed=new Set()
  assert.deepEqual([...reel.map(ch=>ch.stage)].sort(),stages.map(s=>s.id))
  assert.equal(frames%3,0)
  let previous=0,ko
  for(const ch of reel){
    assert.equal(ch.start,previous)
    previous=ch.finish
    assert.ok(ch.slug>=ch.start&&ch.play>ch.slug&&ch.end>ch.play&&ch.finish>=ch.end)
    for(const rec of [ch.game,ch.decider].filter(Boolean)){
      const g=new Match(rec)
      const arrivals=[]
      assert.ok(rec.first>=0)
      assert.equal(rec.sequence.length-rec.first,rec===ch.game?ch.end-ch.play:ch.finish-ch.end)
      for(const [i,pair] of rec.sequence.entries()){
        g.step(...pair)
        if(i<rec.first)continue
        for(const e of g.sounds){
          if(e.type==='arrival')arrivals.push(e.stage)
          if(e.hit&&moves[e.move].cost)landed.add(e.move)
          if(e.hit&&e.team)landed.add('trinity')
          if(e.type==='ko')ko=e
        }
      }
      if(rec===ch.game)assert.deepEqual(arrivals,[ch.stage])
      else{
        assert.equal(g.winner,0)
        assert.ok(g.done)
        assert.ok(ko?.hyperFinish)
      }
    }
  }
  assert.ok(reel.at(-1).decider)
  assert.deepEqual(landed,new Set([...fighters.map(f=>f.hyper),'trinity']))
  assert.equal(previous,chapters.at(-1).finish)
  assert.ok(frames>previous)
})

test('an early down waits for the first destination and an encore cannot restart',()=>{
  for(const {id} of stages){
    const s=new Scene(id)
    s.react(1,{type:'down'})
    const earliest=shifts[id][1]+6
    for(let tick=1;tick<=2500;tick++){
      s.step(tick)
      if(s.age<earliest)assert.equal(s.encore,null)
      else assert.ok(s.encore!==null)
    }
    const revealed=s.encore
    assert.ok(revealed<Riot.encoreAt*60)
    s.react(2600,{type:'down'})
    s.step(3200)
    assert.equal(s.firstDown,1)
    assert.equal(s.encore,revealed)
  }
})
test('Second Wind follows a real knockout through every final location with all its audio cues',()=>{
  const {Match,encoreAt,encoreSound}=Riot.v15
  const reel=require('../tools/second.cjs')
  assert.equal(reel.frames%3,0)
  let last=0,final=false
  const seen=new Set()
  for(const ch of reel.clips()){
    assert.equal(last,ch.start)
    last=ch.finish
    assert.ok(ch.play<ch.clean&&ch.clean+160<ch.end)
    for(const rec of [ch.game,ch.decider].filter(Boolean)){
      const game=new Match(rec)
      const end=rec===ch.game?ch.end-ch.play:ch.finish-ch.end
      assert.equal(rec.sequence.length-rec.first,end)
      let downs=0,events=0
      for(const [i,pair] of rec.sequence.entries()){
        game.step(...pair)
        if(i<rec.first)continue
        for(const cue of game.sounds){
          if(cue.type==='down')downs++
          if(cue.type==='ko')final=cue.hyperFinish
          if(cue.type==='encore'){
            assert.equal(downs,1)
            assert.equal(cue.stage,ch.stage)
            assert.ok(game.tick<encoreAt*60+encoreSound[ch.stage])
            assert.equal(game.scene.encore,game.scene.firstDown+69)
            assert.ok(i-rec.first<ch.clean-ch.play)
            seen.add(ch.stage)
            events++
          }
        }
      }
      if(rec===ch.game)assert.equal(events,1)
      else assert.ok(final&&game.done&&game.winner===0)
    }
  }
  assert.equal(seen.size,8)
  assert.ok(final)
})
