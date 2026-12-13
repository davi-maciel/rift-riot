const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
require('../src/data.js')
require('../src/engine.js')
const {idlePose,idleFirst,idleCount,Match,B,pose,fighters}=Riot

test('every fighter has nine distinct idle cels in a compact 3-by-3 atlas',()=>{
  const rhythms=new Set()
  for(const {name,id} of fighters){
    const png=fs.readFileSync(__dirname+'/../assets/stances/'+name.toLowerCase()+'.png')
    assert.equal(png.readUInt32BE(16),3*184)
    assert.equal(png.readUInt32BE(20),3*164)
    const cels=Array.from({length:1000},(_,i)=>idlePose(id,i))
    assert.deepEqual([...new Set(cels)].sort((a,b)=>a-b),Array.from({length:idleCount},(_,i)=>idleFirst+i))
    const changes=cels.flatMap((k,i)=>k!==cels[i-1]?[i]:[])
    const holds=changes.slice(2).map((v,i)=>v-changes[i+1])
    assert.ok(Math.min(...holds)>=9&&Math.max(...holds)<=19,name)
    const starts=changes.filter(i=>i>0&&cels[i]===idleFirst)
    const breaths=starts.slice(1).map((v,i)=>v-starts[i])
    assert.ok(Math.min(...breaths)>=63&&Math.max(...breaths)<=138,name)
    rhythms.add(Math.min(...breaths))
    assert.ok(cels.some((k,i)=>idlePose(id,i,1)!==k))
  }
  assert.equal(rhythms.size,8)
})
test('standing breath pauses in hit stop and yields immediately to movement and attacks',()=>{
  const g=new Match({training:true}),f=g.point(0)
  for(let i=0;i<70;i++)g.step()
  const k=pose(f,g)
  assert.ok(k>=idleFirst)
  g.freeze=20
  for(let i=0;i<20;i++){g.step();assert.equal(pose(f,g),k)}
  g.step(B.right)
  assert.ok(pose(f,g)>=Riot.walkFirst)
  g.step(B.lp)
  assert.ok(f.action&&pose(f,g)<idleFirst)
})
