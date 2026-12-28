// Browser integration for the Controls diagram and two simulated rumble
// motors. No hardware or permissions are required. npm run devices covers
// full matches, shared team selection and the rest of the controller UI.
'use strict'
const open=require('./browser.cjs')
const {pathToFileURL}=require('node:url')
const {resolve,join}=require('node:path')
const {mkdirSync}=require('node:fs')
const assert=require('node:assert/strict')
const out=process.env.SHOTS||resolve('build','controls')
mkdirSync(out,{recursive:true})
const url=pathToFileURL(resolve(__dirname,'..',process.argv.includes('--portable')?'Rift Riot.html':'index.html')).href+'#capture'
async function run(){
  const {page,browser}=await open(url,{hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const snap=async name=>{
    await page.evaluate(()=>game.paint.draw(game))
    await page.screenshot({path:join(out,name+'.png')})
  }
  const connect=async count=>{
    await page.waitForFunction(()=>!!globalThis.game)
    await page.evaluate(n=>{
      window.events=[]
      window.pads=Array.from({length:n},(_,i)=>({
        id:i?'Xbox Wireless Controller':'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
        index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false})),
        vibrationActuator:{
          effects:['dual-rumble'],
          playEffect(type,params){events.push({i,type,...params});return Promise.resolve('complete')},
          reset(){events.push({i,type:'reset'});return Promise.resolve('complete')}
        }
      }))
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pads})
      game.update()
    },count)
  }
  const hold=(...keys)=>page.evaluate(keys=>{
    for(const [i,b] of pads[0].buttons.entries())b.pressed=keys.includes(i)
    game.update()
  },keys)
  const press=async(...buttons)=>{for(const key of buttons){await hold(key);await hold()}}
  const zone=async(action,index)=>{
    const position=await page.evaluate(({action,index})=>{
      const z=game.paint.zones.find(z=>z.action===action&&(index===undefined||z.index===index))
      const r=game.input.canvas.getBoundingClientRect()
      return [r.left+(z.x+z.w/2)*r.width/640,r.top+(z.y+z.h/2)*r.height/360]
    },{action,index})
    await page.touchscreen.tap(...position)
    await page.evaluate(()=>{game.update();game.paint.draw(game)})
  }
  const state=()=>page.evaluate(()=>[game.screen,game.index,game.input.quick,game.input.haptics.mode,!!game.input.check])
  try{
    await connect(1)
    await press(11,13)
    assert.deepEqual(await state(),['prompts',1,false,'Full',false])
    await snap('dualshock')
    await press(2,3,2,3,2)
    assert.equal(await page.evaluate(()=>events.filter(e=>e.type==='dual-rumble').length),2)
    assert.deepEqual(await state(),['prompts',1,false,'Off',false])
    await press(3,4,6)
    assert.deepEqual(await state(),['prompts',1,true,'Full',true])
    assert.equal(await page.evaluate(()=>game.input.tested),0)
    await hold(0,2,4,7,15)
    assert.deepEqual(await state(),['prompts',1,true,'Full',true])
    assert.ok(await page.evaluate(()=>{
      const b=Riot.B
      return game.input.tested===(b.lk|b.lp|b.a1|b.hyper|b.right)
    }))
    await snap('dualshock-pressed')
    await hold()
    await press(9,15)
    assert.deepEqual(await state(),['prompts',2,true,'Full',false])
    await snap('xbox')
    await press(6)
    await page.evaluate(()=>{pads[0].axes=[-1,1];game.update()})
    assert.equal(await page.evaluate(()=>game.input.check.stick),9)
    await snap('xbox-axis')
    await page.evaluate(()=>{pads[0].axes=[0,0]})
    await press(9,15,6)
    await page.keyboard.down('j')
    await page.keyboard.down('l')
    assert.equal(await page.evaluate(()=>game.input.tested),16|256)
    await snap('keyboard-pressed')
    await page.keyboard.up('j')
    await page.keyboard.up('l')
    assert.equal(await page.evaluate(()=>game.input.tested),0)
    await page.keyboard.press('Escape')
    assert.deepEqual(await state(),['prompts',3,true,'Full',false])
    await snap('keyboard')
    await zone('haptics')
    await zone('choice',1)
    await snap('home-controls')
    await page.reload()
    await connect(2)
    assert.deepEqual(await state(),['home',0,true,'Light',false])
    assert.equal(await page.evaluate(()=>game.input.method),'ps4')
    await page.keyboard.press('p')
    await page.keyboard.press('v')
    await snap('two-pads')
    assert.deepEqual(await state(),['prompts',1,false,'Light',false])
    await zone('test')
    assert.deepEqual(await page.evaluate(()=>events.filter(e=>e.type==='dual-rumble').map(e=>e.i)),[0,1])
    await zone('style')
    assert.equal(await page.evaluate(()=>game.input.quick),true)
    await zone('check')
    await zone('probe',16)
    assert.equal(await page.evaluate(()=>game.input.tested),16)
    await zone('check')
    await zone('back')
    await page.evaluate(()=>{
      events.length=0
      game.mode=3;game.dummy=0;game.arena=0;game.picks=[[0,1,2],[3,4,5]];game.begin(true)
    })
    await hold(2)
    await page.evaluate(()=>{for(let i=0;i<17;i++)game.update()})
    assert.deepEqual(await page.evaluate(()=>events.filter(e=>e.type==='dual-rumble').map(e=>e.i)),[0])
    await page.evaluate(()=>{
      window.dispatchEvent(new Event('blur'))
      game.input.haptics.fight([{type:'heavy',side:0}])
    })
    assert.equal(await page.evaluate(()=>game.screen),'pause')
    assert.equal(await page.evaluate(()=>events.filter(e=>e.type==='dual-rumble').length),1)
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
    await press(11)
    const tick=await page.evaluate(()=>game.game.tick)
    await press(6,3,2,9,1)
    assert.equal(await page.evaluate(()=>game.game.tick),tick)
    assert.equal(await page.evaluate(()=>game.screen),'pause')
    await page.evaluate(()=>{game.menu();game.input.choosePrompts('auto');pads.length=0;game.update()})
    await snap('home-unplugged')
    await zone('prompts')
    await page.setViewportSize({width:844,height:390})
    await snap('touch')
    await zone('check')
    await zone('probe',32)
    assert.equal(await page.evaluate(()=>game.input.tested),32)
    await zone('check')
    await page.keyboard.press('ArrowRight')
    await snap('small-ps4')
    await page.setViewportSize({width:1920,height:1080})
    await page.keyboard.press('ArrowRight')
    await snap('large-xbox')
    assert.deepEqual(errors,[])
    console.log('Verified controller maps, live presses, style and haptic persistence, test pulses, combat, blur, pause, touch and unplug.')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
