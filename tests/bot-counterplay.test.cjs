const {test}=require('node:test')
const assert=require('node:assert/strict')
const {play,rhythm}=require('../tools/pressure.cjs')
const {Match,Bot,B,fighters,moves,chargeFrames,toward}=Riot

function matchup(id,side){
  const team=[id,(id+1)%8,(id+2)%8],other=[(id+3)%8,(id+4)%8,(id+5)%8]
  const m=new Match({p1:side?other:team,p2:side?team:other,skip:true})
  const f=m.point(side),o=m.foe(f),bot=new Bot(side,3)
  const tap=buttons=>m.step(side?0:buttons,side?buttons:0)
  return {m,f,o,bot,tap}
}

test('the CPU can execute all seven specials at either strength on both sides',()=>{
  for(const {id,skills} of fighters)for(const side of [0,1]){
    for(const [index,key] of skills.entries())for(const heavy of [false,true]){
      const {m,f,bot,tap}=matchup(id,side)
      bot.last=f
      if(moves[key].airOnly){tap(B.up);for(let i=0;i<7;i++)tap(0)}
      const charged=Riot.motionById[key].startsWith('[')
      if(charged)for(let i=0;i<12;i++)tap(toward(f,-1)|B.down)
      let mask=bot.technique(m,f,index,heavy)
      if(charged)assert.equal(bot.plan.length,chargeFrames-12)
      for(let i=0;i<36&&!f.action;i++){
        tap(mask)
        if(!f.action)mask=bot.plan.length?bot.input(m):0
      }
      assert.equal(f.action?.m.id,key,'command '+key)
      assert.equal(!!f.action.m.heavy,heavy,key)
    }
  }
})

test('super choices cover the roster and respect meter, startup and throw rules',()=>{
  for(const {id,hypers} of fighters)for(const side of [0,1]){
    const {m,f,o,bot}=matchup(id,side)
    o.x=f.x+74*f.dir
    const choose=(mode='open',eta)=>bot.hyper(m,f,o,74,mode,eta)
    const selected=new Set()
    for(let i=0;i<=90;i++){
      m.random=()=>i/91
      for(const eta of [Infinity,6]){
        const mask=choose('open',eta)
        if(!mask)continue
        assert.ok(mask&B.hyper)
        const move=m.resolve(f,{key:'hyper',b:mask})
        if(move.parry)assert.ok(eta<move.start)
        assert.ok(m.canStart(m.teams[side],f,move))
        selected.add(move.id)
      }
    }
    assert.deepEqual(selected,new Set(hypers))
    o.stun=24
    const mask=choose('combo')
    assert.ok(mask&&!(m.resolve(f,{key:'hyper',b:mask}).throw))
    o.down=14
    assert.equal(choose(),undefined)
    o.down=o.stun=0;o.inv=18
    assert.equal(choose(),undefined)
    o.inv=0;m.teams[side].meter=.99
    assert.equal(choose(),undefined)
  }
})

test('recognition waits for a visible startup, learns the next volley and forgets stale patterns',()=>{
  const {m,o,bot}=matchup(1,1)
  o.x=150
  for(let n=1;n<=42;n++){
    m.step(n===1||n===36?B.skill:0,0)
    bot.observe(m,o)
    assert.equal(bot.pattern.length,n<7?0:n<42?1:2)
    assert.equal(bot.volley,n===42)
  }
  for(let i=0;i<210;i++){m.step(0,0);bot.observe(m,o)}
  assert.ok(!bot.volley&&!bot.read&&!bot.pattern.length)
})

test('a visible super flash gives time to block low or jump but cannot erase recovery',()=>{
  for(const key of ['caldera','summit','nova']){
    const {m,f,o}=matchup(key==='summit'?4:0,0),bot=new Bot(1,3)
    m.random=()=>0
    if(key==='summit')o.x=f.x+76
    if(key==='nova')m.step(0,B.hp)
    m.step(key==='nova'?B.hyper:B.hyper|B.left,0)
    assert.equal(m.cinema.m.id,key)
    let blocked=false,jumped=false
    for(let i=0;i<62;i++){
      const buttons=bot.input(m)
      if(i<7)assert.equal(buttons,0)
      m.step(0,buttons)
      blocked||=m.sounds.some(e=>e.type==='guard')
      jumped||=o.y>0
    }
    if(key==='caldera')assert.ok(blocked&&!m.teams[0].best)
    if(key==='summit')assert.ok(jumped&&!m.clinch&&!m.teams[0].best)
    if(key==='nova')assert.ok(m.teams[0].best>0)
  }
})

test('Zuri links the third hit into Pinwheel and a relay preserves the outgoing super',()=>{
  for(const key of ['spin','nova']){
    const {m,f,o,bot,tap}=matchup(key==='spin'?3:0,0),t=m.teams[0]
    o.x=f.x+76;t.meter=3
    m.random=()=>0
    tap(key==='spin'?B.skill|B.right:B.hyper)
    const first=f.action
    for(let i=0;i<240&&m.point(0).action===first;i++)tap(bot.input(m))
    assert.equal(t.best,moves[key].hits-1)
    if(key==='spin')assert.equal(f.action?.m.id,'wheel')
    else{
      assert.notEqual(m.point(0),f)
      assert.equal(m.point(0).action.m.id,m.point(0).def.hyper)
      assert.equal(t.meter,1)
    }
  }
})

test('CPU sparring never reads hidden inputs and replays exactly through controller masks',()=>{
  const opts={p1:[5,4,6],p2:[2,1,7],skip:true,seed:374308}
  const match=new Match(opts),replay=new Match(opts),bots=[new Bot(0,3),new Bot(1,3)]
  const hidden=new Set(['buttons','old','queue','pair','inputLog','history','up','high',
    'backSince','lowSince','backCharge','lowCharge','throwAt','downAt'])
  const visible=match.teams.map(team=>new Proxy(team,{get(t,key){
    assert.ok(!hidden.has(key),'access to rival '+key)
    return t[key]
  }}))
  for(let tick=0;tick<16500&&!match.done;tick++){
    const buttons=bots.map((bot,side)=>{
      const original=match.teams[1-side]
      match.teams[1-side]=visible[1-side]
      try{return bot.input(match)}
      finally{match.teams[1-side]=original}
    })
    match.step(...buttons);replay.step(...buttons)
    if(tick%240===0||match.done){
      // Decisions advance the bot RNG. Combat only receives the buttons.
      replay.seed=match.seed
      assert.deepEqual(replay,match)
    }
  }
  assert.ok(match.done)
})

test('Master deals with repeated shots, rising specials, kicks and throws from either side',()=>{
  for(const key of ['skill','down+skill','lk','grab']){
    const results=[]
    for(const {id} of fighters)for(const side of [0,1]){
      const cadence=[2,6,10,15,22,18,8,12][id]
      results.push(play(id,(id+3)%8,cadence,key,3,side))
    }
    assert.ok(results.filter(r=>!r.won&&!r.draw&&!r.timeout).length>=15,key)
  }
})

test('repeated down + heavy punches can produce a long-range eruption on either side',()=>{
  // Tapping down twice rolls Zuri's 22P instead of another launcher.
  // Returning to neutral between shots should leave a punish window.
  for(const side of [0,1]){
    const r=play(3,0,12,'down+hp',3,side)
    assert.ok(!r.won&&!r.timeout&&!r.draw)
  }
})

test('uneven Cross presses use independent, reproducible traces on either side',()=>{
  for(const speed of ['fast','loose','burst']){
    const run=seed=>{
      const press=rhythm(speed,seed)
      return Array.from({length:300},(_,i)=>press(i))
    }
    const a=run(173)
    assert.deepEqual(a,run(173))
    assert.notDeepEqual(a,run(174))
    assert.ok(a.includes(true)&&a.includes(false))
    const presses=a.flatMap((held,i)=>held&&!a[i-1]?[i]:[])
    assert.ok(new Set(presses.slice(1).map((n,i)=>n-presses[i])).size>2)
    for(const side of [0,1]){
      const r=play(3,5,speed,'lk',3,side)
      assert.ok(r.attacks>1&&!r.won&&!r.draw&&!r.timeout)
    }
  }
  assert.throws(()=>rhythm('cross',5),/Unknown tap period/)
})
