'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
for(const name of ['data','engine','rollback','online'])require('../src/'+name+'.js')
const {Online,Rollback,B}=Riot

// Poll the same button arrays as a browser, including polls where online
// pacing or the rollback prediction limit prevents a simulation tick.
function match(side=0){
  const pads=[0,1].map(index=>({index,id:'DualShock 4',axes:[0,0],buttons:[],connected:true}))
  const R={B}
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/input.js'),'utf8'),{
    Riot:R,navigator:{getGamepads:()=>pads}
  })
  const events=[]
  const a={tick:0,mode:5,screen:'fight',unlock(){},command:k=>events.push(k)}
  const input=a.input=Object.assign(Object.create(R.Input.prototype),{
    a,layouts:[],padOld:[],quick:false,haptics:{connect(){},stop(){}}
  })
  input.reset()
  const opts={seed:122,stage:7,p1:[0,1,2],p2:[4,5,6]}
  const net=new Rollback(opts,side,1,1),other=new Rollback(opts,1-side,1,1)
  const online=a.online=Object.assign(Object.create(Online.prototype),{
    a,side,net,yieldAt:0,progressAt:performance.now(),link:{update(){},send(){}}
  })
  const poll=(buttons=[],spare=[])=>{
    for(const [i,ids] of [buttons,spare].entries()){
      pads[i].buttons=[]
      for(const id of ids)pads[i].buttons[id]={pressed:true}
    }
    a.tick++;input.controllers()
  }
  const step=(...args)=>{poll(...args);online.update()}
  return {input,net,other,pads,events,poll,step}
}

test('a one-poll punch on a pacing wait reaches both peers exactly once for either seat',()=>{
  for(const side of [0,1]){
    const {step,net,other}=match(side),first=net.sent+1
    net.lead=2
    step([2])
    assert.equal(net.sent,first-1)
    step();step();step()
    assert.deepEqual(net.local.slice(first),[B.lp,0,0])
    assert.ok(other.receive(net.packet()))
    assert.deepEqual(other.remote.slice(first),[B.lp,0,0])
  }
})

test('a full prediction window preserves a roll into R1 without extra held frames',()=>{
  const {step,net,other}=match(1)
  while(!net.blocked)step()
  const first=net.sent+1
  step([13]);step([13]);step([13,15]);step([15,5]);step()
  assert.equal(net.sent,first-1)
  for(let i=0;i<10;i++)other.advance(0)
  assert.ok(net.receive(other.packet()))
  for(let i=0;i<5;i++)step()
  assert.deepEqual(net.local.slice(first),[B.down,B.down|B.right,B.right|B.lp|B.hp,0,0])
})

test('separate punches stay separate, a long pause is bounded and reset clears old changes',()=>{
  const {poll,input}=match()
  poll([2]);poll();poll([3]);poll()
  assert.deepEqual(Array.from({length:4},()=>input.input(0)),[B.lp,0,B.hp,0])
  for(let i=0;i<18;i++){poll([2]);poll()}
  poll([0]);poll()
  assert.deepEqual(Array.from({length:5},()=>input.input(0)),[B.lp,0,B.lk,0,0])
  poll([0]);input.reset();poll([0])
  assert.equal(input.input(0),0)
  poll();poll([0])
  assert.equal(input.input(0),B.lk)
})

test('a spare pad cannot confirm leave or send attacks, even while changing seats',()=>{
  const {poll,input,pads,events}=match(1)
  poll([9],[9,2])
  assert.deepEqual(events,['pause'])
  assert.equal(input.input(0),0)
  poll([0],[9,2])
  pads[0].connected=false
  poll([],[9,2])
  assert.equal(input.input(0),0)
  assert.deepEqual(events,['pause'])
  poll();poll([],[2])
  assert.equal(input.input(0),B.lp)
})
