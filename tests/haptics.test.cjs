'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const f of ['data','engine','rollback','intermission','online','haptics','input'])require('../src/'+f+'.js')
const {B,Haptics,Input,Online,Rollback,fighters}=Riot

function pad(index=0){
  const calls=[]
  const vibrationActuator={
    effects:['dual-rumble'],
    playEffect(type,params){calls.push({type,...params});return Promise.resolve('complete')},
    reset(){calls.push({type:'reset'});return Promise.resolve('complete')}
  }
  return {calls,index,buttons:[],axes:[0,0],connected:true,vibrationActuator}
}
function fake(t,name,value){
  const old=Object.getOwnPropertyDescriptor(globalThis,name)
  Object.defineProperty(globalThis,name,{configurable:true,value})
  t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name])
}
function device(t,...pads){
  const a={mode:2,screen:'fight'}
  fake(t,'navigator',{getGamepads:()=>pads})
  const haptics=new Haptics()
  const input=Object.assign(Object.create(Input.prototype),{
    a,haptics,padOld:[],blockPad:[],layouts:[],fallback:'keyboard'
  })
  input.controllers()
  return {h:haptics,input,pads,a}
}
const event=(type,side,fields={})=>({type,side,...fields})
const hit=event('heavy',1)

test('uses the same seats as the fight, including local controller reassignment and a guest in seat 2',t=>{
  const p=pad(2),q=pad(5)
  const {a,h,input,pads}=device(t,null,p)
  h.fight([hit])
  const hurt=p.calls.at(-1)
  assert.equal(hurt.type,'dual-rumble')
  pads.push(q)
  input.controllers()
  h.fight([hit])
  const attack=p.calls.at(-1)
  assert.ok(attack.strongMagnitude<hurt.strongMagnitude&&attack.duration<hurt.duration)
  assert.deepEqual(q.calls.at(-1),hurt)
  for(const mode of [0,1,3,5]){
    h.stop();q.calls.length=0
    a.mode=mode
    a.online=mode===5?{side:1}:null
    input.controllers();h.fight([hit])
    assert.deepEqual(p.calls.at(-1),a.online?hurt:attack)
    assert.deepEqual(q.calls,[])
  }
  a.online=null;a.mode=3;a.dummy=5
  input.controllers()
  h.fight([event('tag',1)])
  assert.equal(q.calls.at(-1).type,'dual-rumble')
  q.connected=false
  input.controllers()
  assert.equal(q.calls.at(-1).type,'reset')
  h.fight([hit])
  assert.deepEqual(p.calls.at(-1),hurt)
})

test('separates guard, hit classes, actions, hypers and KO, combining simultaneous events once',t=>{
  const p=pad(),q=pad(1),{h}=device(t,p,q)
  h.fight([event('step',0),event('land',0),event('attack',0),event('ko',null,{time:true})])
  assert.equal(p.calls.length+q.calls.length,0)
  const measure=e=>{
    h.stop();p.calls.length=q.calls.length=0
    h.fight(e)
    return q.calls[0]
  }
  const values=['guard','hit','heavy','launcher','throw','crash'].map(type=>measure([event(type,1)]))
  assert.equal(new Set(values.map(v=>v.duration)).size,values.length)
  assert.ok(values[0].strongMagnitude<values[1].strongMagnitude)
  const ko=measure([event('flurry',1),event('heavy',1,{fatal:true}),event('defeated',1),{type:'ko'}])
  assert.equal(p.calls.length,1);assert.equal(q.calls.length,1)
  assert.ok(ko.duration>values.at(-1).duration&&ko.duration>p.calls[0].duration)
  for(const f of fighters){
    const launches=new Set()
    for(const move of f.hypers||[f.hyper]){
      const v=measure([event('hyper',1,{move,id:f.id})])
      assert.equal(p.calls.length,0)
      assert.ok(v.duration>0&&v.duration<200)
      for(const x of [v.strongMagnitude,v.weakMagnitude])assert.ok(x>=0&&x<=1)
      launches.add(v.duration)
    }
    assert.equal(launches.size,f.hypers?.length||1)
  }
  assert.ok(measure([event('team',1)]).duration>values.at(-1).duration)
})

test('limiter prevents a barrage of weaker pulses, stronger hits interrupt and focus loss cancels',t=>{
  let clock=20
  t.mock.method(performance,'now',()=>clock)
  const p=pad(),{h,input}=device(t,p)
  const tick=()=>h.fight([event('flurry',1)])
  for(let i=0;i<40;i++){clock++;tick()}
  assert.equal(p.calls.length,1)
  h.fight([hit]);tick()
  assert.equal(p.calls.length,2)
  clock+=100;tick()
  assert.equal(p.calls.length,3)
  h.focus(false);tick()
  assert.equal(h.test(),false)
  assert.equal(p.calls.at(-1).type,'reset')
  h.focus(true);tick();input.reset()
  assert.deepEqual(p.calls.slice(-2).map(c=>c.type),['dual-rumble','reset'])
  tick();h.unplug(0);tick()
  assert.equal(p.calls.at(-1).type,'reset')
  input.controllers();tick()
  assert.equal(p.calls.at(-1).type,'dual-rumble')
})

test('manual tests, light and reduced motion scale output, off survives a reload',t=>{
  const storage=new Map()
  fake(t,'localStorage',{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)})
  const p=pad(),{h}=device(t,p)
  assert.equal(h.test(),true)
  const full=p.calls.at(-1)
  h.cycle();assert.equal(h.mode,'Light')
  h.test()
  const low=p.calls.at(-1)
  h.test(true)
  const reduced=p.calls.at(-1)
  assert.ok(reduced.duration<low.duration)
  assert.ok(reduced.strongMagnitude<low.strongMagnitude&&low.strongMagnitude<full.strongMagnitude)
  h.cycle();assert.equal(h.mode,'Off')
  const off=new Haptics()
  off.connect([p],1,true)
  p.calls.length=0
  off.fight([hit]);assert.equal(off.test(),false)
  assert.deepEqual(p.calls,[])
  assert.deepEqual([...storage],[['riot.haptics','Off']])
  off.cycle();off.fight([hit])
  assert.equal(p.calls.length,1)
})

test('unsupported pads and blocked storage are safe, a legacy pulse motor can still play and stop',t=>{
  fake(t,'localStorage',{getItem(){throw Error()},setItem(){throw Error()}})
  const h=new Haptics(),calls=[]
  h.cycle()
  h.connect([{get vibrationActuator(){throw Error()}},{}],0,true)
  h.fight([hit]);assert.equal(h.test(),false)
  const other={vibrationActuator:{effects:['trigger-rumble'],playEffect(){calls.push('wrong effect')}}}
  const legacy={hapticActuators:[{pulse(gain,ms){calls.push([gain,ms]);return Promise.resolve(true)}}]}
  h.connect([other,legacy],0,true)
  h.fight([hit])
  assert.equal(calls.length,1)
  assert.ok(calls[0][0]>0&&calls[0][1]>0)
  h.stop()
  assert.deepEqual(calls.at(-1),[0,0])
})

test('rejected or throwing calls stay local and can be retried, stale rejections never silence a pad',async t=>{
  let rejectOld
  const p=pad(),q=pad(1)
  const {h}=device(t,p,q)
  const motor=p.vibrationActuator
  motor.playEffect=()=>new Promise((resolve,reject)=>{rejectOld=reject})
  motor.reset=()=>Promise.reject(Error('reset unavailable'))
  h.fight([hit])
  motor.playEffect=()=>Promise.resolve('complete')
  h.test()
  rejectOld(Error('old pulse'))
  await Promise.resolve()
  assert.equal(h.pads[0].failed,false)
  for(const err of [()=>{throw Error()},()=>Promise.reject(Error()),()=>Promise.resolve(false)]){
    motor.playEffect=err
    h.test()
    await Promise.resolve()
    assert.equal(h.pads[0].failed,true)
    assert.equal(h.pads[1].failed,false)
    motor.playEffect=()=>Promise.resolve('complete')
    assert.equal(h.test(),true)
    assert.equal(h.pads[0].failed,false)
  }
})

test('a guest feels the confirmed hyper once even if the opponent changes predicted input',t=>{
  const p=pad(),{h}=device(t,p)
  const picks=[[0,1,2],[4,5,6]],assists=[0,1].map(()=>fighters.map(f=>f.assist))
  const a={arena:0,picks,assists,input:{haptics:h},sound:{cut(){},music(){},play(){}},
    go(){},faceOff(){},discover(){}}
  const guest=Object.assign(Object.create(Online.prototype),{a,side:1,other:0,
    offered:{n:1,seed:123,delay:1},link:{send(){},ping:5}})
  guest.play()
  const net=guest.net
  for(const g of [net.game,net.confirmed]){g.intro=0;g.teams[1].meter=5}
  net.advance(B.hyper);net.advance(0)
  assert.ok(net.game.sounds.some(s=>s.type==='hyper'))
  assert.deepEqual(p.calls,[])
  const peer=new Rollback({p1:picks[0],p2:picks[1],assists,seed:123,stage:0},0,1,1)
  peer.advance(B.right)
  assert.ok(net.receive(peer.packet()))
  net.reconcile()
  assert.equal(net.rewinds,1)
  assert.equal(p.calls.length,1)
  h.stop();p.calls.length=0
  net.receive(peer.packet());net.reconcile()
  assert.deepEqual(p.calls,[])
})
