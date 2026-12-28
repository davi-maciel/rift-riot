const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
require('../src/paint.js')
require('../src/haptics.js')
require('../src/input.js')
require('../src/prompts.js')
require('../src/trials.js')
const {B,binding,chord,padLayout,controls,Input,trials}=Riot

test('recognizes Sony names and vendor IDs with Xbox-style fallback',()=>{
  for(const id of ['054c-09cc-Wireless Controller','Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 05c4)',
    'DualShock 4 Wireless Controller','DUALSHOCK®4 Wireless Controller','DualSense Wireless Controller',
    'Sony Interactive Entertainment Wireless Controller','PS4 Controller','Wireless Controller',
    'Wireless Controller (STANDARD GAMEPAD)','  wireless controller (Bluetooth)  ','Wireless Controller - USB',
    'Dual Shock 4 USB','Dual-Shock 4 Bluetooth','Gamepad (STANDARD GAMEPAD Vendor: 0x054C Product: 0x09CC)',
    'HID_VID_054C&PID_05C4','VID:54c PID:09cc']){
    assert.equal(padLayout(id),'ps4',id)
  }
  for(const id of ['Xbox Wireless Controller','Xbox 360 Controller (XInput STANDARD GAMEPAD)','Generic USB Gamepad',
    'Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02e0)','HID_VID_054C9','8BitDo Wireless Controller',undefined]){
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

function pad(index=1,id='Wireless Controller'){
  return {index,id,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
}
// Exercise the real constructor, polling loop and keyboard events. Booting
// a second time reuses only the profile's storage and exposed devices.
function profile(t,pads=[],coarse=false){
  const storage=new Map(),commands=[],listeners={}
  const a={mode:0,screen:'home',unlock(){},command(name){commands.push(name)}}
  const stub=(name,value)=>{
    const desc=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>desc?Object.defineProperty(globalThis,name,desc):delete globalThis[name])
  }
  stub('window',{addEventListener(name,fn){listeners[name]=fn}})
  stub('document',{addEventListener(){},querySelector(){return null},hasFocus:()=>true})
  stub('navigator',{getGamepads:()=>pads})
  stub('localStorage',{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)})
  stub('matchMedia',()=>({matches:coarse}))
  t.mock.method(Input.prototype,'buildTouch',()=>{})
  const boot=()=>new Input(a,{addEventListener(){}})
  const key=code=>{
    listeners.keydown({code,target:{},preventDefault(){}})
    listeners.keyup({code})
  }
  return {a,storage,commands,boot,key}
}

test('first paint sees an attached DualShock without spending the first button press',t=>{
  const ps=pad(),{boot,commands,storage}=profile(t,[null,ps])
  ps.buttons[13].pressed=true
  const input=boot()
  assert.equal(input.prompts,'auto')
  assert.equal(input.method,'ps4')
  assert.deepEqual(commands,[])
  input.controllers();input.controllers()
  assert.deepEqual(commands,['down'])
  assert.equal(storage.size,0)
})
test('delayed exposure, keyboard navigation, global shortcuts and stick drift in Auto',t=>{
  const ps=pad(),pads=[],{boot,key,commands}=profile(t,pads)
  const input=boot()
  assert.equal(input.method,'keyboard')
  pads.push(null,ps);input.controllers()
  assert.equal(input.method,'ps4')
  key('KeyM');key('KeyF')
  assert.deepEqual(commands,['mute','fullscreen'])
  assert.equal(input.method,'ps4')
  key('ArrowUp')
  const stick=x=>{ps.axes[0]=x;input.controllers();return input.method}
  assert.equal(stick(.47),'keyboard')
  assert.equal(stick(.52),'ps4')
  assert.equal(commands.at(-1),'right')
  key('KeyA')
  for(const x of [.46,.51,.45,.49,0])assert.equal(stick(x),'keyboard')
  assert.equal(stick(-.51),'ps4')
  key('KeyD');stick(0)
  ps.axes[2]=.49;input.controllers()
  assert.equal(input.method,'keyboard')
  ps.axes[2]=.92;input.controllers()
  assert.equal(input.method,'ps4')
  key('KeyS')
  ps.buttons[2].pressed=true;input.controllers()
  assert.equal(input.method,'ps4')
})
test('manual choices survive a reload and Auto resumes the most recent real input',t=>{
  const ps=pad(),{boot,key,storage}=profile(t,[ps])
  storage.set('riot.prompts','unknown')
  let input=boot()
  assert.equal(input.method,'ps4')
  for(const mode of ['keyboard','xbox','ps4']){
    input.choosePrompts(mode)
    input=boot()
    key('ArrowLeft')
    assert.equal(input.method,mode)
    ps.buttons[0].pressed=true;input.controllers()
    assert.equal(input.method,mode)
    ps.buttons[0].pressed=false;input.controllers()
  }
  input.choosePrompts('keyboard')
  input.choosePrompts('auto')
  assert.equal(input.method,'ps4')
  assert.deepEqual([...storage],[['riot.prompts','auto']])
  ps.connected=false;input.controllers()
  assert.equal(input.method,'keyboard')
})
test('an idle second pad waits for input and a local P2 pause gets its own prompts',t=>{
  const ps=pad(4),xbox=pad(0,'Xbox Wireless Controller'),pads=[xbox]
  const {boot,key,commands,a}=profile(t,pads)
  const input=boot()
  pads.push(null,ps);input.controllers()
  assert.equal(input.method,'xbox')
  ps.buttons[15].pressed=true;input.controllers()
  assert.equal(input.method,'ps4')
  ps.buttons[15].pressed=false;input.controllers()
  a.screen='fight';a.mode=2
  key('KeyJ')
  assert.equal(input.method,'keyboard')
  ps.buttons[9].pressed=true;input.controllers()
  assert.equal(input.method,'ps4')
  assert.equal(commands.at(-1),'pause')
})
test('online follows the local pad during a slot change without repeating a held attack',t=>{
  const ps=pad(3),xbox=pad(1,'Xbox Wireless Controller'),pads=[null,xbox,null,ps]
  const {boot,a}=profile(t,pads)
  a.screen='fight';a.online={side:1}
  const input=boot()
  ps.buttons[2].pressed=true;input.controllers()
  assert.equal(input.method,'xbox')
  assert.equal(input.input(0),0)
  xbox.connected=false;input.controllers()
  assert.equal(input.method,'ps4')
  assert.equal(input.input(0),0)
  ps.buttons[2].pressed=false;input.controllers()
  ps.buttons[2].pressed=true;input.controllers()
  assert.equal(input.input(0),B.lp)
})
test('the last disconnect restores touch on coarse-pointer hardware',t=>{
  const ps=pad(),{boot}=profile(t,[ps],true),input=boot()
  assert.equal(input.method,'ps4')
  ps.connected=false;input.controllers()
  assert.equal(input.method,'touch')
})

test('G and L2 keep the tour and button check shortcuts without a lighting toggle',t=>{
  const ps=pad(),{boot,a,key,commands}=profile(t,[ps]),input=boot()
  const pressL2=()=>{
    ps.buttons[6].pressed=true;input.controllers()
    ps.buttons[6].pressed=false;input.controllers()
  }
  for(const screen of ['home','prompts','tour','stage','pause']){
    a.screen=screen
    key('KeyG')
    pressL2()
  }
  assert.deepEqual(commands,['orbitTour','orbitTour','check','check'])
  a.screen='fight';a.mode=3
  key('KeyG')
  assert.equal(commands.at(-1),'demo')
  ps.buttons[6].pressed=true;input.controllers()
  assert.equal(input.input(0),B.a2)
})
