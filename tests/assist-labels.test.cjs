'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','paint','input','prompts','trials','screens'])require('../src/'+file+'.js')

// Capture the two assist legends handed to the fight HUD, without a canvas.
function legends({mode=2,dummy=0,layouts=[],prompts='auto',last='keyboard',online,watching=false}={}){
  const input=Object.assign(Object.create(Riot.Input.prototype),{layouts,prompts,last})
  const hud={begin(){},fight(){},zone(){},onlineNotice(){},training(){}}
  Riot.Screens.prototype.draw.call(hud,{
    screen:'fight',game:{cinema:true},input,mode,dummy,online,watching
  })
  return hud.assistLabels.map(keys=>keys&&keys.slice(6,8))
}
const p1=['Q','E'],p2=['7','9'],ps4=['L1','L2'],xbox=['LB','LT']

test('pinned keyboard shows the correct keys for each local versus or training seat',()=>{
  for(const layouts of [[],['ps4'],['ps4','xbox']]){
    const opts={prompts:'keyboard',layouts,last:'ps4'}
    assert.deepEqual(legends(opts),[p1,p2])
    assert.deepEqual(legends({...opts,mode:3,dummy:5}),[p1,p2])
  }
})

test('a pinned controller layout applies to both seats even with one connected pad',()=>{
  assert.deepEqual(legends({prompts:'xbox',layouts:['ps4']}),[xbox,xbox])
  assert.deepEqual(legends({prompts:'ps4',layouts:['xbox','ps4']}),[ps4,ps4])
})

test('automatic local legends follow the same seat assignments as controller input',()=>{
  assert.deepEqual(legends(),[p1,p2])
  assert.deepEqual(legends({layouts:['ps4'],last:'ps4'}),[p1,ps4])
  assert.deepEqual(legends({layouts:['xbox','ps4']}),[xbox,ps4])
  assert.deepEqual(legends({last:'touch'}),[['A1','A2'],p2])
})

test('solo and online show bindings only for the local fighter, including a guest on keyboard',()=>{
  assert.deepEqual(legends({mode:0}),[p1,null])
  assert.deepEqual(legends({mode:5,online:{side:1},prompts:'keyboard',layouts:['xbox']}),[null,p1])
  assert.deepEqual(legends({mode:5,online:{side:0},layouts:['ps4']}),[ps4,null])
  assert.deepEqual(legends({watching:true}),[null,null])
})
