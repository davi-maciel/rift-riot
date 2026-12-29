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
  assert.equal(Object.keys(banks.effects).length,321)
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
    for(const id of [...f.skills,f.command,...f.hypers,'trinity']){
      const sheet=new CueSheet(),g=new Match({p1:[f.id,(f.id+1)%8,(f.id+2)%8],skip:true})
      const unit=g.point(0),m=moves[id]
      g.start(unit,m)
      const onset=g.sounds.flatMap(s=>sheet.cues(s,0))
      const actor=f.name.toLowerCase()+'.'
      const called=actor+(id==='trinity'?'team':id)
      const voice=onset.find(x=>x.bank==='voices')
      assert.ok(voice?.key.startsWith(actor)&&banks.voices[voice.key],id)
      if(banks.voices[called])assert.equal(voice.key,called)
      if(m.cost)assert.ok(onset.some(x=>x.key===(id==='trinity'?'team':'start_'+id)))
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
  assert.equal(seen.size,89)
})
test('each hyper has a distinct opening, moving attack, contacts and a hit-confirmed finish',()=>{
  const all=new Set(),phases=new Set()
  for(const f of fighters){
    const calls=new Set()
    for(const move of f.hypers){
      const sheet=new CueSheet()
      const cue=(type,t,opts={})=>sheet.cues({type,id:f.id,side:0,move,...opts},t)
      const sound=(...args)=>{
        const [s]=cue(...args)
        assert.ok(s&&banks.effects[s.key],move+' '+args[0])
        assert.equal(s.bus,'effects')
        assert.ok(Number.isFinite(s.gain)&&s.rate>0)
        phases.add(s.key)
        return s
      }
      calls.add(cue('attack',0)[0].key)
      assert.equal(sound('hyper',0).key,'start_'+move)
      const solo=sound('technique',.72)
      assert.equal(solo.key,'move_'+move)
      const team=sound('technique',.73,{group:true})
      assert.equal(team.key,solo.key)
      assert.ok(team.gain<solo.gain)
      const hits=Array.from({length:move==='summit'?1:20},(_,i)=>
        sound('flurry',.8+i/12,{last:false,hit:i+1}).key)
      assert.ok(hits.every((id,i)=>id.startsWith('strike_'+move)&&id!==hits[i-1]))
      assert.equal(new Set(hits).size,move==='summit'?1:3)
      assert.ok(!cue('guard',2.61).some(s=>s.key.startsWith('finish_')))
      assert.equal(sound('crash',2.74,{last:true}).key,'finish_'+move)
      assert.deepEqual(cue('crash',2.74,{last:true}),[])
      all.add(move)
    }
    assert.equal(calls.size,3)
  }
  assert.equal(all.size,24)
  assert.equal(phases.size,142)
})
test('a heavy special has more weight without losing its fighter-specific release',()=>{
  for(const f of fighters)for(const move of f.skills){
    const play=heavy=>new CueSheet().cues({type:'technique',move,id:f.id,heavy},0)[0]
    const light=play(false),heavy=play(true)
    assert.equal(light.key,'move_'+move)
    assert.equal(heavy.key,light.key)
    assert.ok(heavy.rate<light.rate&&heavy.gain>light.gain)
  }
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
test('the two new sprays play once while individually voiced petals still fire per shot',()=>{
  for(const move of ['cinder','needles','petal']){
    const sheet=new CueSheet(),m=moves[move]
    const sounds=Array.from({length:m.volley},(_,volley)=>
      sheet.cues({type:'technique',move,volley},volley*m.interval/60)).flat()
    assert.equal(sounds.length,move==='petal'?m.volley:1)
  }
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

test('Midnight leaves room between the finish, verdict and winning fighter',()=>{
  const voices=Object.keys(banks.voices).filter(k=>k.startsWith('ann.'))
  assert.equal(voices.length,26)
  for(const k of voices){
    const samples=Math.round(banks.voices[k][1]*24000)
    const master=fs.readFileSync(path.join(__dirname,'../art/voices/midnight',k.slice(4)+'.wav'))
    assert.equal(master.readUInt32LE(24),24000)
    assert.equal(master.readUInt16LE(34),24)
    assert.equal(master.readUInt32LE(master.indexOf('data')+4),samples*3)
  }
  for(const ending of [{},{hyperFinish:true},{perfect:true},{time:true}]){
    for(const result of [{win:true},{win:false},{win:true,arcade:true},{win:true,local:true},{win:true,local:true,side:1},{draw:true}]){
      const sheet=new CueSheet()
      const spoken=[...sheet.cues({type:'ko',...ending},0),...sheet.cues({type:'result',id:1,...result},142/60)].filter(c=>c.bank==='voices')
      assert.equal(spoken.length,2+Number(!!(ending.perfect||ending.hyperFinish))+Number(!result.draw))
      for(let i=1;i<spoken.length;i++){
        const prev=spoken[i-1],cur=spoken[i]
        assert.ok(cur.at>=prev.at+banks.voices[prev.key][1]/prev.rate+.08,prev.key+' overlaps '+cur.key)
      }
    }
  }
})
