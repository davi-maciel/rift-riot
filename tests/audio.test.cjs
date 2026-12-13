'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {highlights}=require('../tools/reel.cjs')
for(const f of ['banks','cues','sound','paint','input','prompts','screens','studio'])require('../src/'+f+'.js')
const {banks,tracks,Match,fighters,moves,Deck,CueSheet,padding}=Riot
const directory=path.resolve(__dirname,'../assets/audio')
const asset=name=>JSON.parse(fs.readFileSync(path.join(directory,name)))

test('twelve music loops and eight stereo environments cover every screen and stage',()=>{
  assert.equal(tracks.length,12)
  assert.equal(new Set(tracks.map(t=>t.id)).size,12)
  assert.deepEqual(asset('timing.json'),banks.timing)
  for(const t of tracks){
    const info=banks.timing[t.id]
    assert.ok(fs.statSync(path.join(directory,t.id+'.mp3')).size>500000)
    assert.equal(Math.round(t.duration*info.rate),info.frames)
    if(Number.isInteger(Number(t.id))){
      const stage=Riot.stages[Number(t.id)]
      assert.equal(stage.track,t.title)
      assert.equal(stage.name,t.scene)
      const bed=banks.timing['effects/ambience'+t.id]
      assert.equal(bed.frames,bed.rate*18)
    }
  }
})
test('all one-shots are nonempty and separated in the compressed banks',()=>{
  for(const bank of ['effects','voices']){
    assert.deepEqual(asset(bank+'/index.json'),banks[bank])
    const info=banks.timing[bank+'/bank']
    const cuts=Object.values(banks[bank]).sort((a,b)=>a[0]-b[0])
    let last=0
    for(const [at,n] of cuts){
      assert.ok(n>.025&&at>=last+.035)
      last=at+n
    }
    assert.ok(last<info.frames/info.rate)
  }
  assert.equal(Object.keys(banks.effects).length,163)
  assert.equal(Object.keys(banks.voices).length,234)
})
test('the Sound Lab reaches every voice and effect, with valid labels and routing',()=>{
  const deck=new Deck({sound:{track:'title',time:0}})
  for(const bank of ['effects','voices']){
    const sheet=new CueSheet(),heard=new Set()
    deck.fx=bank==='effects'
    for(let i=0;i<(deck.fx?16:9);i++){
      deck.who=i;deck.line=0
      const {count}=deck.profile
      for(let j=0;j<count;j++){
        deck.line=j
        const {take,key}=deck.profile
        assert.ok(take&&banks[bank][key],key)
        const [play]=sheet.cues({type:'preview',bank,key},j*.01)
        assert.equal(play.key,key)
        assert.equal(play.bus,deck.fx?'effects':i===8?'announcer':'fighters')
        heard.add(key)
      }
    }
    assert.deepEqual(heard,new Set(Object.keys(banks[bank])))
  }
})
test('MP3 offset compensation locates native decoder delay without shifting gapless audio',()=>{
  const ref=banks.timing['voices/bank']
  for(const n of [0,529,576,1105]){
    const x=new Float32Array(24000)
    for(const [i,v] of ref.wave.entries())x[ref.start+n+i*ref.stride]=v/121
    const buf={sampleRate:ref.rate,length:ref.frames+(n?n+516:0),getChannelData:()=>x}
    assert.equal(Math.round(padding(buf,ref)*ref.rate),n)
  }
})
test('each special, command normal, signature and team hyper has matching actor and release',()=>{
  const seen=new Set()
  for(const f of fighters){
    for(const id of [...f.skills,f.command,f.hyper,'trinity']){
      const sheet=new CueSheet(),g=new Match({p1:[f.id,(f.id+1)%8,(f.id+2)%8],skip:true})
      const unit=g.point(0),m=moves[id]
      g.start(unit,m)
      const onset=g.sounds.flatMap(s=>sheet.cues(s,0))
      const called=f.name.toLowerCase()+'.'+(id==='trinity'?'team':id)
      assert.ok(onset.some(x=>x.key===called),called)
      if(id==='trinity'||m.cost)assert.ok(onset.some(x=>x.key===(m.cost===3?'team':'hyper')))
      const action=unit.action.m
      if(id==='trinity')assert.equal(action.id,f.hyper)
      for(let i=1;i<=action.start;i++){
        g.sounds=[];g.act(unit)
        assert.equal(g.sounds.some(s=>s.type==='technique'),i===action.start,id)
      }
      const released=g.sounds.flatMap(s=>sheet.cues(s,.64))
      assert.ok(released.some(x=>x.key==='move_'+action.id&&banks.effects[x.key]),id)
      seen.add(id)
    }
  }
  assert.equal(seen.size,49)
})
test('important calls take precedence and rapid impacts have non-repeating performances',()=>{
  const sheet=new CueSheet()
  const say=(type,t,opt={})=>sheet.cues({type,id:0,side:0,pan:-.6,...opt},t)
  const cue=say('attack',0,{move:'nova'})[0]
  assert.equal(cue.key,'kairo.nova')
  assert.ok(cue.pan<0)
  assert.equal(say('hurt',.08,{heavy:true,point:true}).length,0)
  assert.equal(say('combo',.09,{count:15}).length,0)
  const hits=Array.from({length:24},(_,j)=>say('flurry',j*.071,{hit:j+1})[0])
  assert.ok(hits.every((c,i)=>!i||hits[i-1].key!==c.key))
  assert.ok(new Set(hits.map(c=>c.key)).size>=5)
  const line=say('attack',3,{move:'flare'})[0]
  assert.equal(line.key,'kairo.flare')
  assert.equal(say('attack',4.52,{move:'flare'})[0].key,'kairo.cast')
})
test('deterministic highlight inputs only emit valid, duration-bounded samples',()=>{
  const channels=new Set(),cast=new Set(),first=new CueSheet(),second=new CueSheet()
  let t=0
  for(const clip of highlights()){
    const a=new Match(clip),b=new Match(clip)
    for(const pair of clip.sequence){
      a.step(...pair);b.step(...pair)
      t+=1/60
      for(const e of a.sounds){
        assert.ok(Number.isFinite(e.pan)&&Math.abs(e.pan)<=1)
        const out=first.cues(e,t)
        assert.deepEqual(out,second.cues(e,t))
        for(const c of out){
          channels.add(c.bus)
          assert.ok(banks[c.bank][c.key],c.key)
          assert.ok(Number.isFinite(c.at)&&Number.isFinite(c.gain)&&c.rate>0&&Number.isFinite(c.pan))
          if(c.bus==='fighters')cast.add(c.key.split('.')[0])
        }
      }
    }
    assert.equal(a.seed,b.seed)
    assert.deepEqual(a.teams,b.teams)
  }
  assert.equal(cast.size,8)
  assert.deepEqual(channels,new Set(['fighters','announcer','effects','ambience']))
})

test('the spoken script covers every worded line, separate from grunts and reactions',()=>{
  assert.equal(Object.keys(banks.lines).length,162)
  assert.deepEqual(banks.lines,asset('voices/lines.json'))
  for(const [key,text] of Object.entries(banks.lines)){
    assert.ok(text.length>2&&banks.voices[key],key)
  }
  for(const key of Object.keys(banks.voices)){
    if(!banks.lines[key])assert.match(key,/^(?!ann\.)\w+\.(?:atk[1-5]|hurt[1-3]|ko)$/)
  }
})
test('match-ending calls leave the next fighter a clear entrance after a single knockout',()=>{
  const match=new Match({skip:true})
  const voice=new CueSheet()
  match.point(0).hp-=50
  for(const [i,live] of [1,0].entries()){
    const team=match.teams[1].units
    team[0].hp=team[1].hp=0
    team[2].hp=live
    match.sounds=[]
    match.sound('crash',team[0],{fatal:true,move:'nova'})
    match.checkKO()
    const e=match.sounds.at(-1)
    assert.equal(e.type,i?'ko':'down')
    const keys=voice.cues(e,3*i).map(x=>x.key)
    assert.deepEqual(keys,i?['ko','ann.ko','ann.finish']:['down','ann.down'])
    if(!i){
      while(match.ko)match.knockout()
      const tag=match.sounds.find(s=>s.type==='tag')
      assert.equal(tag.last,true)
      assert.equal(voice.cues(tag,1.2).at(-1).key,match.point(1).def.name.toLowerCase()+'.last')
    }
  }
})
