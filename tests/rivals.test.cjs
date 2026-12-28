'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const js=fs.readFileSync(require.resolve('../src/rivals.js'),'utf8')
function newCard(backend=new Map()){
  const Riot={},localStorage=backend&&{
    getItem:key=>backend.get(key)??null,
    setItem:(key,value)=>backend.set(key,value)
  }
  vm.runInNewContext(js,{Riot,crypto:globalThis.crypto,localStorage})
  return new Riot.PlayerCard()
}

test('five completed games survive reloads and seat swaps without combining friends who have the same name',()=>{
  const mine=new Map(),friend=new Map()
  const h=newCard(mine),g=newCard(friend),other=newCard()
  h.rename('  Emerald ');g.rename('Crimson');other.rename('Crimson')
  assert.notEqual(g.id,other.id)
  for(const [i,winner] of [0,1,0,0,1].entries()){
    const side=i%2
    h.finish(g,side,winner^side)
    g.finish(h,1-side,winner^side)
  }
  const rejoin=newCard(mine),guest=newCard(friend)
  assert.deepEqual(Array.from(rejoin.score(g.id,0)),[3,2,0])
  assert.deepEqual(Array.from(guest.score(h.id,1)),[3,2,0])
  assert.equal(rejoin.name,'Emerald')
  rejoin.finish(other,0,-1)
  assert.deepEqual(Array.from(rejoin.score(other.id,0)),[0,0,1])
  guest.rename('New player')
  rejoin.finish(guest,1,1)
  assert.deepEqual(Array.from(newCard(mine).score(g.id,1)),[2,4,0])
  assert.equal(rejoin.rivals.length,2)
  assert.equal(rejoin.rivals[0].name,'New player')
  assert.deepEqual(Object.keys(rejoin.rivals[0]).sort(),['at','d','id','l','name','w'])
})
test('invalid names, bogus IDs and unfinished bouts leave the record untouched',()=>{
  const player=newCard(),rival=newCard()
  assert.equal(player.rename('   '),false)
  assert.equal(player.rename({}),false)
  player.rename('    天の声  \u202e  ⭐   ')
  assert.equal(player.name,'天の声 ⭐')
  player.rename('R'.repeat(16))
  assert.equal(player.name,'R'.repeat(14))
  for(const obj of [null,{}, {name:'P1',id:'incomplete'},{name:'\n',id:rival.id},{name:'A'.repeat(30),id:rival.id}])
    player.finish(obj,0,1)
  for(const result of [null,undefined,2,NaN,'1'])player.finish(rival,0,result)
  assert.equal(player.rivals.length,0)
})
test('denied persistence leaves a usable per-tab card, and a bad saved row cannot break the card',()=>{
  const transient=newCard(null)
  transient.rename('Top')
  assert.equal(transient.saved,false)
  assert.equal(new transient.constructor().name,'Top')
  const backend=new Map([['riot.player.1','{']])
  const card=newCard(backend)
  const oldID=card.id
  backend.set('riot.player.1',JSON.stringify({...card.data,rivals:[null,42,{id:'no',name:'bad'}]}))
  assert.equal(newCard(backend).id,oldID)
  assert.equal(newCard(backend).rivals.length,0)
})
test('a second open card does not overwrite recent scores when it changes the username',()=>{
  const storage=new Map(),a=newCard(storage),b=newCard(storage),guest=newCard()
  a.finish(guest,0,0)
  b.rename('Renamed')
  assert.equal(newCard(storage).rivals[0].w,1)
  assert.equal(newCard(storage).name,'Renamed')
})
