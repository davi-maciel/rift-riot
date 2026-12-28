const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
const {Match,B,toward,moves,chargeFrames}=Riot

// Only the opening spacing is staged. Both players use ordinary controls
// through startup, collisions, hit stop and recovery.
function duel(side,distance,lead=2,rival=0){
  const team=[lead,5,7],other=[rival,1,3]
  const g=new Match({skip:true,p1:side?other:team,p2:side?team:other})
  const f=g.point(side),o=g.point(1-side)
  f.x=480-f.dir*distance/2
  o.x=480+f.dir*distance/2
  const step=(a,b)=>g.step(side?b:a,side?a:b)
  return {g,f,o,step,fw:toward(f),back:toward(f,-1)}
}

test('Steel Hammer absorbs a fireball through its final active frame, then becomes punishable',()=>{
  // At starting distance Solar Flare connects on tick 31. Delay only
  // Brass's forward heavy to sample every frame of his armor window.
  const limit=moves.cmd2.start+moves.cmd2.active
  for(const side of [0,1])for(let t=1;t<=limit;t++){
    const {g,f,step,fw}=duel(side,252)
    let hammer
    for(let i=0;i<31;i++){
      step(i===31-t?fw|B.hp:0,i===0?B.skill:0)
      hammer??=f.action
    }
    assert.equal(hammer.m.id,'cmd2')
    assert.equal(hammer.t,t)
    const protectedHit=t<limit
    assert.equal(g.sounds.some(e=>e.type==='armor'),protectedHit)
    assert.equal(g.teams[1-side].best,protectedHit?0:1)
    if(protectedHit){
      assert.equal(f.action,hammer)
      assert.equal(hammer.armor,0)
      assert.equal(f.stun,0)
      assert.equal(f.def.hp-f.hp,Math.ceil(moves.flare.damage*.45))
    }else{
      assert.equal(f.action,null)
      assert.ok(f.stun>0)
      assert.ok(g.sounds.some(e=>e.move==='flare'&&e.combo===1))
    }
  }
})

test('a one-tick change lets Solar Flare interrupt Snowblind as Rook recovers',()=>{
  for(const side of [0,1])for(const late of [0,1]){
    const {g,f,step,fw,back}=duel(side,420,4)
    let rush
    for(let i=0;i<70&&f.hp===f.def.hp;i++){
      const charge=i<chargeFrames?back|B.down:i===chargeFrames?fw|B.lp:0
      step(charge,i===22+late?B.skill:0)
      rush??=f.action
    }
    assert.equal(rush.m.id,'stalk')
    assert.equal(rush.t,rush.m.start+rush.m.active-1+late)
    assert.equal(g.sounds.some(e=>e.type==='armor'),!late)
    assert.equal(f.action,late?null:rush)
    assert.equal(!!f.stun,!!late)
  }
})

test('a buffered jab can punish Brass after blocking a heavy punch, Freight Train or Fault Line',()=>{
  for(const side of [0,1])for(const move of ['hp','armor','quake']){
    const {g,f,o,step,fw}=duel(side,78)
    const attack={hp:B.hp,armor:fw|B.skill,quake:B.down|B.skill}[move]
    const guard=fw|(move==='quake'?B.down:0)
    let action,guards=0
    for(let i=0;i<65&&f.hp===f.def.hp;i++){
      step(i===0?attack:0,o.block===2?B.lp:guard)
      action??=f.action
      if(g.sounds.some(e=>e.type==='guard'))guards++
    }
    assert.equal(action.m.id,move)
    assert.equal(guards,action.m.hits)
    assert.ok(action.t>=action.m.start+action.m.active&&action.t<action.m.total)
    assert.ok(f.stun>0&&g.sounds.some(e=>e.move==='lp'&&e.combo===1))
    assert.equal(f.action,null)
  }
})

test('throws and hypers bypass untouched startup armor',()=>{
  for(const side of [0,1])for(const key of [B.grab,B.hyper]){
    const {g,f,step,fw}=duel(side,key===B.grab?78:189)
    step(fw|B.hp,0)
    const hammer=f.action
    for(let i=0;i<90&&f.hp===f.def.hp;i++)step(0,i===0?key:0)
    assert.equal(hammer.m.id,'cmd2')
    assert.ok(hammer.t<hammer.m.start)
    assert.equal(hammer.armor,1)
    assert.equal(f.action,null)
    assert.ok(f.stun>0)
    const move=key===B.grab?'grab':'nova'
    assert.ok(g.sounds.some(e=>e.move===move&&e.combo===1))
  }
})

test('each hit of Dark Matter spends one armor charge until the next hit interrupts Freight Train',()=>{
  for(const side of [0,1])for(const heavy of [false,true]){
    const {g,f,step,fw}=duel(side,230,2,6)
    const roll=[B.down,B.down|fw,fw|(heavy?B.hk:B.lk)]
    let train
    const remaining=[]
    // Start the quarter circle while the orb travels. Its first hit
    // reaches Brass during startup for both strengths.
    for(let i=0;i<80&&!f.stun;i++){
      step(roll[i-37]||0,i===0?B.skill:0)
      train??=f.action
      if(g.sounds.some(e=>e.type==='armor')){
        assert.equal(f.action,train)
        assert.equal(f.stun,0)
        if(!remaining.length)assert.ok(train.t<train.m.start)
        remaining.push(train.armor)
      }
    }
    assert.equal(train.m.id,'armor')
    assert.equal(!!train.m.heavy,heavy)
    assert.deepEqual(remaining,heavy?[1,0]:[0])
    // The final contact must beat depleted armor while the train is
    // still active. Waiting until recovery would mask an extra charge.
    assert.ok(Riot.active(train))
    assert.ok(f.stun>0&&g.sounds.some(e=>e.move==='orb'&&e.combo===1))
    assert.equal(f.action,null)
  }
})
