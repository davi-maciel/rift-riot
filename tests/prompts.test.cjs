const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
require('../src/paint.js')
require('../src/input.js')
require('../src/prompts.js')
require('../src/trials.js')
const {B,binding,chord,padLayout,controls,Input,trials}=Riot

test('recognizes Sony names and vendor IDs with Xbox-style fallback',()=>{
  for(const id of ['054c-09cc-Wireless Controller','Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 05c4)',
    'DualShock 4 Wireless Controller','DUALSHOCK®4 Wireless Controller','DualSense Wireless Controller',
    'Sony Interactive Entertainment Wireless Controller','PS4 Controller','Wireless Controller']){
    assert.equal(padLayout(id),'ps4',id)
  }
  for(const id of ['Xbox Wireless Controller','Xbox 360 Controller (XInput STANDARD GAMEPAD)','Generic USB Gamepad',undefined]){
    assert.equal(padLayout(id),'xbox',id)
  }
})
test('menu symbols and combat commands use the same standard pad buttons',()=>{
  const keys=['Enter','Esc','C','R','Z','V','B','N','M','P','G']
  assert.deepEqual(keys.map(k=>binding(k,'ps4')),['cross','circle','square','triangle','triangle','L1','R1','Share','L3','R3','L2'])
  assert.deepEqual(keys.map(k=>binding(k,'xbox')),['xbA','xbB','xbX','xbY','xbY','LB','RB','View','LS','RS','LT'])
  assert.deepEqual(keys.map(k=>binding(k,'keyboard')),keys)
  assert.deepEqual(controls.ps4,['square','cross','triangle','circle','R1','R2','L1','L2','R3','L3'])
  assert.deepEqual(chord(B.down|B.hp,'ps4'),['down','triangle'])
  assert.deepEqual(chord(B.down|B.right|B.lp,'ps4',-1),['downLeft','square'])
  assert.deepEqual(chord(B.a1|B.a2,'ps4'),['L1','L2'])
  assert.deepEqual(chord(B.right|B.skill,'xbox',-1),['left','RB'])
  for(const {steps} of trials.flat())for(const step of steps){
    for(const method of ['ps4','xbox']){
      assert.ok(chord(step.buttons,method).length>0)
      assert.ok(chord(step.buttons,method).every(Boolean))
    }
  }
})
test('pinned prompts survive input changes when storage is unavailable',()=>{
  const input=Object.create(Input.prototype)
  input.last='keyboard'
  input.choosePrompts('ps4')
  input.last='xbox'
  assert.equal(input.method,'ps4')
  input.choosePrompts('invalid')
  assert.equal(input.method,'ps4')
  input.choosePrompts('auto')
  assert.equal(input.method,'xbox')
})
