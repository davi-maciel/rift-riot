'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const vm=require('node:vm')
for(const file of ['data','engine','bot','draft'])require('../src/'+file+'.js')

test('the three visible assist types per fighter describe their actual attacks',()=>{
  const jobs={
    Projectile:m=>m.projectile,
    Dash:m=>m.drive>0,
    'Armored dash':m=>m.drive&&m.armor,
    Low:m=>m.guard==='low',
    Freeze:m=>m.iceLock,
    Overhead:m=>m.guard==='high',
    Tracking:m=>m.target&&m.pillar,
    'Anti-air':m=>m.high>=160&&(m.rise||m.pillar)
  }
  for(const f of Riot.fighters){
    const roles=f.assists.map(id=>Riot.assistTypes[id])
    assert.equal(new Set(roles).size,3,f.name)
    f.assists.forEach((id,i)=>assert.ok(jobs[roles[i]]?.(Riot.moves[id]),f.name+' / '+id+' / '+roles[i]))
  }
})

// Exercise the real screen commands and Match constructor. Pause asset
// loading so no renderer, animation loop or audio device needs to start.
const R={...Riot,tracks:[null,{duration:12}],load:()=>new Promise(()=>{}),Sound:{prime:async()=>{}}}
const document={getElementById(){},body:{classList:{toggle(){}}}}
vm.runInNewContext(readFileSync(require.resolve('../src/app.js'),'utf8'),{Riot:R,document})
function draft(mode){
  const a=Object.assign(Object.create(R.Arcade.prototype),{
    mode,tick:0,level:1,input:{reset(){},controllers(){}},paint:{},
    sound:{play(){},cut(){},music(){},dim(){}}
  })
  a.draft()
  return a
}

for(const [mode,name] of [[0,'Quick fight'],[1,'Arcade'],[3,'Training']]){
  test(name+' commits a move per fighter, including a custom CPU team, and carries it into combat',()=>{
    const a=draft(mode)
    a.command('ok')
    a.command('right')
    assert.equal(a.pending[0].slot,0)
    a.command('pick',7)
    assert.equal(a.index,0)
    a.command('back')
    assert.equal(a.pending[0],null)
    assert.equal(a.screen,'select')
    assert.equal(a.assists[0][0],'rise')
    a.command('pick',0)
    a.command('assist',0)
    a.command('pick',0)
    assert.equal(a.pending[0],null)
    assert.equal(a.picks[0].length,1)
    a.command('pick',1)
    a.command('up')
    a.command('ok')
    a.command('pick',2)
    assert.equal(a.screen,'select')
    assert.equal(a.picks[0].length,2)
    a.command('ok')
    assert.equal(a.screen,'stage')
    a.command('right')
    for(const cmd of ['assists','random','loadout'])a.command(cmd)
    assert.equal(a.screen,'stage')
    a.command('back')
    assert.equal(a.screen,'select')
    assert.equal(a.index,2)
    a.command('ok')
    a.command('assist',1)
    assert.equal(a.index,1,'return to the selected arena')

    a.command('rival')
    a.command('pick',4)
    a.command('assist',1)
    assert.equal(a.picks[1].length,0,'wrong seat')
    a.command('assist',5)
    a.command('random')
    assert.equal(a.screen,'stage')
    a.command('back')
    assert.equal(a.side,1)
    assert.equal(a.picks[1].length,2)
    a.command('ok')
    a.command('assist',3)
    a.command('ok')
    assert.equal(a.screen,mode===3?'fight':'versus')
    const [p,cpu]=a.game.teams
    assert.equal(a.game.stage,1)
    assert.deepEqual(Array.from(p.units,u=>u.assist),['flare','ice','armor'])
    assert.equal(cpu.units[0].assist,'roar')
    assert.equal(cpu.units[1].assist,cpu.units[1].def.assist)
    assert.equal(cpu.units[2].assist,cpu.units[2].def.assists[0])
    if(mode===3){
      a.trainingReset()
      assert.equal(a.game.point(1).assist,'roar')
    }
  })
}

test('local arena Back reopens just the requested seat and preserves the other loadout',()=>{
  const a=draft(2)
  a.command('pick',0,0)
  a.command('assist',0)
  a.command('random',null,0)
  a.command('random',null,1)
  for(let i=0;i<36;i++)a.update()
  const last=a.picks[1][2]
  a.command('back',null,1)
  assert.equal(a.screen,'select')
  assert.equal(a.selection.cursor[1],last)
  assert.equal(a.picks[0].length,3)
  assert.equal(a.picks[1].length,2)
  a.command('ok',null,1)
  for(let i=0;i<60;i++)a.update()
  assert.equal(a.screen,'select')
  a.command('assist',4)
  for(let i=0;i<36;i++)a.update()
  a.command('ok')
  assert.equal(a.game.point(0).assist,'flare')
  assert.equal(a.game.teams[1].units[2].assist,R.fighters[last].assists[1])
})
