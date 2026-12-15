'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const index=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').split('<script src="src/load.js"')[0]
for(const [,file] of index.matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {World,Scene,Sets:S,viewStage,stages,shifts,encoreAt,encoreSound}=Riot
const near=(actual,expected,eps=1e-7)=>assert.ok(Math.abs(actual-expected)<eps,actual+' vs '+expected)

test('rounded display timestamps never pair a repeated frame with a double step at 60 Hz',()=>{
  for(const hz of [30,60,90,120,144,240]){
    for(const phase of [0,.04,.087,.46,4.53,12.781]){
      const clock=new Riot.FrameClock()
      let last=phase,total=0
      for(let i=1;i<=hz*5;i++){
        // Chromium rounds timestamps and the rounding can change direction
        // when the compositor and the game clock straddle a tick boundary.
        const time=Math.round((phase+i*1000/hz+.14*Math.sin(i*341.7))*10)/10
        const n=clock.step(time-last)
        total+=n
        assert.equal(total,Math.floor(60*i/hz),hz+' Hz, frame '+i)
        last=time
      }
    }
  }
})

test('fractional refresh rates, long stalls and tab restores keep a bounded clock error',()=>{
  const playback=new Riot.FrameClock(Infinity)
  assert.equal(playback.step(500),30)
  assert.equal(new Riot.FrameClock().step(500),6)
  for(const hz of [50,59.94,75,100,119.88,165]){
    const clock=new Riot.FrameClock()
    let timed=0,total=0,last=0
    for(let i=1;i<=15000;i++){
      const time=Math.round(i*10000/hz)/10
      const dt=i%1681===0?5000:i%191===0?0:i%103===0?33.3:time-last
      const n=clock.step(dt)
      assert.ok(n>=0&&n<=6)
      timed+=Math.min(dt,100)*.06;total+=n;last=time
      assert.ok(total<=timed+.061&&total>=timed-1.061)
    }
  }
})

test('scenery holds a stable resolution through crossings and reacts to overload',()=>{
  const detail=new S.Detail(),world=new World({c:{}})
  const pump=(ms,n,stage=7,key='gpu')=>{
    let w
    for(let i=0;i<n;i++)w=detail.step(ms,2560,stage+'/'+key,world.changing)
    return w
  }
  world.state(viewStage(7,18))
  assert.equal(world.changing,true)
  const w=pump(33.3,21)
  assert.ok(w<2560&&w>960)
  assert.equal(pump(16.7,1000),w)
  world.state(viewStage(7,51))
  assert.equal(world.changing,true)
  assert.equal(pump(16.7,150),w)
  world.state(viewStage(7,57))
  assert.equal(world.changing,false)
  const restored=pump(16.7,20)
  assert.ok(restored>w)
  const g=viewStage(7,28)
  g.scene.react(g.tick,{type:'down'})
  world.state(g)
  assert.equal(world.changing,true)
  assert.ok(pump(33.33,180)<restored)
  const steady=pump(16.7,80)
  const next=pump(16.7,1,2)
  assert.ok(next>steady&&next<2560)
  assert.equal(pump(16.7,1,2,'classic'),2560)
  assert.equal(pump(16.7,1),steady)
  assert.equal(detail.step(16.7,1920,'7/gpu'),1920)
})

test('a long traverse accelerates and brakes smoothly with a constant middle speed',()=>{
  for(const shoulder of [.18,.23,.31,.43]){
    const pos=t=>S.glide(0,1,t,shoulder),h=.0001
    const velocity=t=>(pos(t+h)-pos(t-h))/(2*h)
    assert.equal(pos(-1),0)
    assert.equal(pos(2),1)
    for(let i=0;i<=300;i++){
      const u=i/300
      assert.ok(pos(u)>=pos(u-1/300))
      near(pos(u)+pos(1-u),1)
      near(S.glide(17,6,17-11*u,shoulder),pos(u))
      if(u>shoulder+h&&u<1-shoulder-h)near(velocity(u),1/(1-shoulder))
    }
    for(const u of [0,shoulder,1-shoulder,1]){
      near(velocity(u-h),velocity(u+h),.00001)
      near(velocity(u),u===0||u===1?0:1/(1-shoulder),.00001)
    }
  }
})

test('a single hit, sustained hits and repeated hypers all approach and leave the speed cap gradually',()=>{
  for(const {id,name} of stages){
    const [a,b]=shifts[id]
    for(const step of [9,32,79,137,249,478]){
      const s=new Scene(id)
      let age=0,last=1
      for(let t=1;t<=3300;t++){
        if(t<2300&&t%step===1)s.react(t,t%3?{type:'hit',combo:6}:{type:'hyper'})
        if(t===801)s.react(t,{type:'down'})
        s.step(t)
        const speed=60*(s.age-age),u=(s.age-a)/(b-a)
        assert.ok(speed>.999999&&speed<2.160001,name)
        assert.ok(Math.abs(speed-last)<.018001,name+' accelerated abruptly at '+t)
        if(u>=.25&&u<=.75)assert.ok(speed<1.400001,name)
        assert.ok(s.bonus<=s.goal&&s.goal<=780)
        if(!s.entered)assert.ok(s.age<Riot.crossing[id])
        if(s.entered===t)assert.ok(age<Riot.crossing[id]&&s.age>=Riot.crossing[id])
        if(s.encore===t)assert.ok(t>=870&&s.age>=b+6)
        age=s.age;last=speed
      }
      assert.equal(s.pace,0)
      assert.equal(s.bonus,s.goal)
      assert.ok(s.encore!==null&&s.encore<=encoreAt*60)
    }
  }
})

test('a knockout near the 48-second fallback gets the full entrance without restarting a finale',()=>{
  const fallback=60*encoreAt
  for(const {id} of stages)for(const delta of [-120,-69,-68,-1,0,1,20,null]){
    const scene=new Scene(id)
    const down=delta===null?Infinity:fallback+delta
    const due=down<=fallback?down+69:fallback
    for(let tick=fallback-126;tick<due+420;tick++){
      scene.step(tick)
      if(tick===down||tick===down+84)scene.react(tick,{type:'down'})
      assert.equal(scene.encore,tick>=due?due:null)
    }
  }
})

test('the moving decks stay attached in an accelerated fight and easing into reduced motion preserves the finale cue',()=>{
  for(const {id} of stages)for(const lowFX of [false,true]){
    const w=new World({c:{},lowFX}),g=viewStage(id,0,0,-1,true)
    let y=0,ending=0,previous=0
    for(let i=1;i<=3460;i++){
      g.tick=i;g.scene.step(i)
      if(i%146===0)g.scene.react(i,{type:'hyper'})
      if(i===762)g.scene.react(i,{type:'down'})
      w.state(g)
      assert.ok(w.leg>=0&&w.leg<=1&&w.leg>=previous)
      assert.ok(w.change>=0&&w.change<=1)
      near(w.floor.y,304+w.oy)
      assert.ok(Math.abs(w.oy-y)<.13)
      if(lowFX)near(w.oy,0)
      const delta=(w.ending-ending)*60
      if(w.late<=6||!lowFX)near(w.ending,w.late)
      if(w.late>0)assert.ok(delta>=.27999&&delta<=1.00001)
      if(w.late>8)near(delta,lowFX?.28:1)
      if(w.late===encoreSound[id]/60)near(w.ending*60,encoreSound[id])
      if(w.leg>=.49&&w.leg<=.56)near(w.warp(),1)
      previous=w.leg;ending=w.ending;y=w.oy
    }
  }
})

test('Moonfall crosses the moon in one direction and the orbit portal clears every corner before the swap',()=>{
  const w=new World({c:{}})
  let last=1
  for(const sec of [8,10,11,14,17,20,21,35,47,48,49,50,51,52,59]){
    w.prepare(viewStage(1,sec,sec,-1,true))
    const offset=w.params.illumination[0]
    assert.ok(offset<=last)
    if(sec<=10)assert.equal(offset,1)
    if(sec>=21&&sec<=48)assert.equal(offset,0)
    if(sec>=52)assert.equal(offset,-1)
    last=offset
  }
  last=0
  for(let i=0;i<=32;i++){
    const t=15+9*i/32
    w.prepare(viewStage(7,t,t,-1,true))
    const [radius,warp]=w.params.illumination
    assert.ok(radius>=last-1e-6)
    if(i===16){
      const [cx,cy]=w.params.source
      const corner=Math.hypot(Math.max(cx,640-cx),Math.max(cy,360-cy))
      assert.ok(.72*radius>corner)
      near(warp,1)
    }
    last=radius
  }
})

test('a scoped light fade changes the lamp and its halo together without affecting later lights',()=>{
  const w=new World({c:{}}),s=w.list
  w.rig.begin(w);s.begin(w)
  function lamp(){
    s.glow(0,0,0,19,0xffffff,.8)
    s.illuminate(320,100,0,64,0xffffff,.8,.1)
  }
  s.radiance(.5,()=>{s.radiance(.25,lamp);lamp()})
  s.radiance(0,lamp)
  lamp()
  const halo=s.batch('light',1)
  assert.equal(halo.count,3)
  assert.equal(w.rig.total,3)
  for(const [i,level] of [.1,.4,.8].entries()){
    near(halo.data[i*S.stride+16],level)
    near(w.rig.colors[i*4],level)
  }
})

test('the Leviathan reacts over several frames even if a second special arrives',()=>{
  const s=new Scene(5)
  s.react(0,{type:'hyper'})
  assert.equal(s.pulse,1)
  assert.equal(s.alert,0)
  for(let tick=1;tick<=130;tick++){
    const prev=s.alert
    if(tick===20)s.react(tick,{type:'team'})
    s.step(tick)
    assert.ok(s.alert>=0&&s.alert<=1&&s.alert-prev<=.105001&&prev-s.alert<=.039001)
    if(tick>=10&&tick<=48)assert.equal(s.alert,1)
  }
  assert.ok(s.alert<.001)
})

test('In Transit reproduces every stage tick and all chapter and audio boundaries of eight real matches',()=>{
  const {frames,clips}=require('../tools/transit.cjs')
  const {record}=require('../tools/transit-events.cjs')
  const {chart:{sections},replay}=Riot.transitReplay
  const seek=replay()
  let frame=0
  assert.deepEqual(clips().map(c=>c.stage),stages.map(s=>s.id))
  for(const s of sections){
    const {stage,marks,rows}=s
    assert.equal(s.start,frame)
    assert.equal(rows.length,s.end-s.start)
    assert.deepEqual(marks,[0,1,2,3].map(i=>frame+rows.findIndex(g=>g.phase===i)))
    const cues=rows.flatMap(g=>g.cues)
    for(const cue of ['arrival','encore'])assert.equal(cues.filter(c=>c===cue).length,1)
    const first=rows[0].tick
    const data=record(stage,match=>{
      const n=match.tick-first
      if(n<0||n>=rows.length)return
      const {shot,g,match:live}=seek(frame+n,true)
      assert.equal(shot,s)
      assert.equal(g.tick,match.tick)
      assert.deepEqual(g.scene,{...match.scene,pan:0})
      assert.deepEqual(live.scene,match.scene)
      assert.deepEqual(live.camera,match.camera)
      assert.equal(live.tick,match.tick)
      assert.equal(live.ko,match.ko)
      assert.deepEqual(live.cast().map(f=>[f.id,f.hp,f.x,f.y,Riot.pose(f,live)]),
        match.cast().map(f=>[f.id,f.hp,f.x,f.y,Riot.pose(f,match)]))
      assert.deepEqual(g.cues,match.sounds.map(e=>e.type).filter(c=>['arrival','encore','sighting'].includes(c)))
      if(n)assert.ok(Math.abs(rows[n-1].camera.x-g.camera.x)<.32)
    })
    assert.deepEqual(data,Riot.transitEvents[stage])
    const last=rows.at(-1).scene
    assert.equal(marks[3],frame+last.firstDown+69-first)
    assert.equal(rows[marks[3]-frame].scene.encore,last.encore)
    assert.equal(seek(s.end-1).g,rows.at(-1))
    assert.equal(seek(s.end-1).match,undefined)
    for(const mark of [...marks].reverse()){
      const result=seek(mark,true)
      assert.equal(result.match.tick,result.g.tick)
      assert.deepEqual({...result.match.scene,pan:0},result.g.scene)
    }
    frame=s.end
  }
  assert.equal(frame,9135)
  assert.equal(frames,frame)
  assert.throws(()=>seek(-1),/bounds/)
  assert.throws(()=>seek(frames),/bounds/)
})

test('the historical renderer stays isolated from the playable stages',()=>{
  assert.doesNotMatch(index,/v11-stages|transit-replay/)
  require('../demos/v11-stages.js')
  assert.equal(Riot.Sets,S)
  assert.equal(Riot.World,World)
  assert.notEqual(Riot.v11.World,World)
  for(const s of stages)assert.notEqual(Riot.v11.Sets.scenes[s.id],S.scenes[s.id])
})
