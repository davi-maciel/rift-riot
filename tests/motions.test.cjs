const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
const {B,Match,fighters,moves,heavies,motionById,motionSequence,chargeFrames}=Riot

// Enter the commands through Match.step as raw pad states, independently of
// motionSequence. A mistake in the CPU's encoding mustn't hide a reader bug.
const sides=[0,1],strengths=[false,true]
const grounded=new Set('geyser sleet quake press exhaust flip sub fang roar maul tremor ward tongue rift abyss snare zip spring pond caldera rail anvil pack lotus summit'.split(' '))
const airborne=new Set(['comet','feather'])
function pad(side){
  const f=side?B.left:B.right,b=side?B.right:B.left
  return [0,B.down|b,B.down,B.down|f,b,0,f,B.up|b,B.up,B.up|f]
}
function sequence(code,side,heavy=false){
  const [,hold,roll,buttons]=code.match(/^(?:\[([24])\])?(\d+)(P{1,2}|K{1,2})$/)
  const d=pad(side)
  const bits=buttons==='PP'?B.lp|B.hp:buttons==='KK'?B.lk|B.hk:
    buttons==='P'?(heavy?B.hp:B.lp):(heavy?B.hk:B.lk)
  const frames=hold?Array(chargeFrames).fill(d[hold]):[]
  for(const n of roll==='22'?'252':roll)frames.push(d[n])
  frames[frames.length-1]|=bits
  return frames
}
function start(id,side=0,air=false){
  const key=side?'p2':'p1'
  const g=new Match({skip:true,[key]:[id,(id+1)%8,(id+2)%8]})
  const team=g.teams[side],f=g.point(side)
  const feed=(...frames)=>{for(const bits of frames)g.step(side?0:bits,side?bits:0)}
  // A super jump leaves time to complete a charge without landing.
  if(air)feed(B.down,B.up,0,0,0)
  return {g,team,f,feed}
}
function play(id,side,frames,air=false){
  const m=start(id,side,air)
  m.feed(...frames,0)
  return m
}
function expectMove(m,id,heavy=false,label=''){
  const actual=m.f.action?.m
  const why=m.f.def.name+' P'+(1+m.f.side)+' '+label+' → '+id+(heavy?' heavy':'')
  assert.equal(actual?.id,id,why)
  assert.equal(!!actual.heavy,heavy,why)
  if(moves[id].cost){
    assert.equal(m.g.cinema?.m.id,id,why)
    assert.equal(m.team.meter,0,why)
  }else assert.equal(m.g.cinema,null,why)
}

test('all seven specials, compatibility rolls and both strengths work facing either way',()=>{
  for(const f of fighters){
    assert.equal(new Set(f.skills).size,7)
    for(const id of f.skills){
      assert.equal(f.inputs[motionById[id]],id)
      assert.ok(heavies[id].damage>moves[id].damage,id)
    }
    for(const [code,id] of Object.entries(f.inputs)){
      if(moves[id].cost)continue
      assert.ok(f.skills.includes(id),code)
      for(const side of sides)for(const heavy of strengths){
        const m=play(f.id,side,sequence(code,side,heavy),airborne.has(id))
        expectMove(m,id,heavy,code)
      }
    }
  }
})

test('24 hypers accept a simultaneous chord or a one-frame stagger in either order',()=>{
  for(const f of fighters){
    assert.equal(new Set(f.hypers).size,3)
    for(const [slot,code] of ['236PP','236KK','214PP'].entries()){
      const id=f.hypers[slot]
      assert.equal(motionById[id],code)
      const buttons=code.endsWith('PP')?[B.lp,B.hp]:[B.lk,B.hk]
      for(const side of sides)for(const first of [0,...buttons]){
        const frames=sequence(code,side)
        if(first)frames.splice(-1,0,(frames.at(-1)&~(buttons[0]|buttons[1]))|first)
        const m=play(f.id,side,frames)
        expectMove(m,id,false,code)
        assert.equal(m.f.jumps,0)
        assert.equal(m.f.dash,0)
      }
    }
  }
})

test('quick inputs retain four specials, three solo hypers, the command normal and both team shortcuts',()=>{
  for(const f of fighters)for(const side of sides){
    const d=pad(side)
    for(const [i,dir] of [5,6,2,4].entries())expectMove(play(f.id,side,[d[dir]|B.skill]),f.skills[i])
    for(const [i,dir] of [5,6,4].entries())expectMove(play(f.id,side,[d[dir]|B.hyper]),f.hypers[i])
    expectMove(play(f.id,side,[d[6]|B.hp]),f.command)
    for(const shortcut of [B.hyper,B.a1|B.a2]){
      const m=start(f.id,side)
      m.team.meter=3
      m.feed(B.down|shortcut)
      assert.equal(m.g.cinema?.m.id,'trinity')
      assert.equal(m.team.meter,0)
      for(const unit of m.team.units)assert.equal(unit.action?.m.id,unit.def.hyper)
    }
  }
})

test('the recording and CPU input builder drives real matches for every listed motion',()=>{
  for(const f of fighters)for(const id of [...f.skills,...f.hypers])for(const side of sides){
    for(const heavy of moves[id].cost?[false]:strengths){
      const code=motionById[id],frames=motionSequence(code,heavy,side?-1:1)
      expectMove(play(f.id,side,frames,airborne.has(id)),id,heavy,code)
    }
  }
})

test('air dives need lift and grounded techniques cannot fire in midair',()=>{
  for(const f of fighters)for(const id of [...f.skills,...f.hypers]){
    for(const heavy of moves[id].cost?[false]:strengths){
      const frames=sequence(motionById[id],0,heavy)
      if(airborne.has(id)||grounded.has(id)){
        const m=play(f.id,0,frames,grounded.has(id))
        assert.ok(!m.f.action,id)
        assert.equal(m.team.meter,1,id)
        assert.equal(m.g.cinema,null,id)
      }else expectMove(play(f.id,0,frames,true),id,heavy)
    }
  }
})

test('half a second of continuous charge works from down-back, including a brief neutral release',()=>{
  assert.equal(chargeFrames,30)
  for(const [id,key,release,button] of [[1,'flutter',6,B.lk],[2,'booster',8,B.hk],[4,'stalk',6,B.hp]]){
    for(const side of sides){
      const d=pad(side)
      const hold=n=>Array(n).fill(d[1])
      for(const gap of [0,3]){
        const m=play(id,side,[...hold(30),...Array(gap).fill(0),d[release]|button])
        expectMove(m,key,button!==B.lk)
        assert.equal(m.f.jumps,0,key)
      }
      for(const frames of [hold(29),[...hold(15),0,...hold(15)],[...hold(30),...Array(12).fill(0)]]){
        const m=play(id,side,[...frames,d[release]|button])
        assert.notEqual(m.f.action?.m.id,key)
      }
      const m=start(id,side)
      m.g.freeze=11
      m.feed(...hold(30),d[release]|button,0)
      assert.notEqual(m.f.action?.m.id,key)
    }
  }
})

test('diagonal shortcuts, brief neutral gaps and held final directions keep the intended move',()=>{
  for(const side of sides){
    const d=pad(side)
    for(const [id,digits,button,key] of [
      [0,'26',B.lp,'flare'],[0,'255535556',B.lp,'flare'],[0,'23655',B.hk,'burn'],
      [0,'23666',B.hp,'flare'],[0,'623',B.lp,'rise'],[0,'6323',B.hp,'rise'],
      [0,'6236',B.lp,'flare'],[0,'426',B.lp,'cinder'],[0,'624',B.lk,'tail'],
      [2,'25552',B.lp,'quake'],[0,'2556',B.lp|B.hp,'nova']
    ]){
      const frames=Array.from(digits,n=>d[n])
      frames[frames.length-1]|=button
      expectMove(play(id,side,frames),key,button===B.hk||button===B.hp,digits)
    }
  }
})

test('a roll out of a sustained crouch or walk works regardless of how long the first direction was held',()=>{
  for(const side of sides){
    for(const code of ['236P','236PP','623P','41236P','63214K']){
      const [first,...rest]=sequence(code,side)
      for(const ticks of [8,21,25,26,46,55]){
        const m=play(0,side,[...Array(ticks).fill(first),...rest])
        expectMove(m,fighters[0].inputs[code],false,code+' after '+ticks)
      }
    }
  }
})

test('one to three neutral ticks are allowed in a roll or before the first attack button',()=>{
  for(const f of fighters)for(const [code,id] of Object.entries(f.inputs)){
    if(code[0]==='['||code.startsWith('22'))continue
    for(const side of sides)for(const second of [false,true]){
      const heavy=!moves[id].cost&&second,stagger=moves[id].cost&&second
      const frames=sequence(code,side,heavy)
      const buttons=frames.at(-1)&(B.lp|B.hp|B.lk|B.hk)
      for(let split=1;split<=frames.length;split++)for(const gap of [1,2,3,4]){
        const roll=[...frames]
        if(split===frames.length){
          // Return the stick to center before pressing the button.
          roll[split-1]&=~buttons
          roll.push(buttons)
        }
        roll.splice(split,0,...Array(gap).fill(0))
        if(stagger)roll.splice(-1,0,roll.at(-1)&~(B.hp|B.hk))
        const m=play(f.id,side,roll,airborne.has(id))
        const label=code+' split '+split+' gap '+gap+(stagger?' stagger':'')
        if(gap<=3)expectMove(m,id,heavy,label)
        else assert.notEqual(m.f.action?.m.id,id,label)
      }
    }
  }
})

test('incomplete, interrupted and stale rolls do not produce a special or spend meter',()=>{
  for(const side of sides){
    const d=pad(side)
    for(const [id,digits,button] of [
      [0,'36',B.lp],[0,'23',B.lp],[0,'263',B.lp],[0,'2436',B.lp],
      [0,'23555556',B.lp],[0,'236555555',B.lp],[0,'236666666666666',B.lp],
      [0,'25633333333333333333333336',B.lp],[2,'222',B.lp],[2,'232',B.lp],
      [2,'255555555555555555552',B.lp],[0,'36',B.lp|B.hp],[0,'14',B.lk|B.hk]
    ]){
      const frames=Array.from(digits,n=>d[n])
      frames[frames.length-1]|=button
      const m=play(id,side,frames)
      assert.ok(!(m.f.action?.m.rank>=5),digits)
      assert.equal(m.team.meter,1,digits)
    }
    const dry=start(0,side)
    dry.team.meter=0
    dry.feed(...sequence('236PP',side),0)
    assert.equal(dry.g.cinema,null)
    assert.equal(dry.f.dash,0)
  }
})

test('without a roll the button pairs retain their movement and tag functions',()=>{
  for(const side of sides){
    assert.ok(play(0,side,[B.lp|B.hp]).f.dash)
    assert.ok(play(0,side,[B.lk|B.hk]).f.superJump)
    assert.equal(play(0,side,[B.lp|B.lk]).g.point(side).id,1)
    assert.equal(play(0,side,[B.hp|B.hk]).g.point(side).id,2)
  }
})

test('a roll buffered behind a tag cannot give the incoming point another fighter’s hyper',()=>{
  for(const side of sides){
    const {g,f,feed}=start(0,side)
    f.x=g.foe(f).x-f.dir*73
    feed(B.hp)
    for(let t=0;t<20&&!g.freeze;t++)feed(0)
    assert.ok(g.freeze&&f.action.confirmed)
    feed(B.lp|B.lk,...sequence('236PP',side))
    for(let t=0;t<45;t++){
      feed(0)
      const point=g.point(side)
      if(point.action?.m.cost)assert.ok(point.def.hypers.includes(point.action.m.id),point.action.m.id)
    }
    assert.equal(g.point(side).id,1)
  }
})
