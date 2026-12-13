const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const k of ['data','engine','paint','world','life'])require('../src/'+k+'.js')
const {World,foxPath,swimPose,motionCel}=Riot

test('fox traverses three perches by six continuous leaps, lands on the railing and reverses',()=>{
  const perches=new Set(),cells=new Set()
  let last,apex=0,leaps=0
  for(let frame=0;frame<22*60;frame++){
    const t=frame/60,{height,x,k,phase}=foxPath(t)
    if(phase==='leap'&&last?.phase!=='leap')leaps++
    assert.ok(height>=0)
    if(phase==='rail'){
      assert.equal(height,0)
      perches.add(x)
    }
    if(last)assert.ok(Math.abs(last.x-x)<4&&Math.abs(height-last.height)<4.2)
    cells.add(k);apex=Math.max(apex,height)
    last={phase,height,x}
  }
  assert.equal(leaps,6)
  assert.ok(apex>83)
  assert.deepEqual([...perches],[618,486,342,490,616])
  assert.equal(cells.size,9)
  assert.equal(foxPath(2).dir,-1);assert.equal(foxPath(16).dir,1)
  assert.equal(foxPath(21).phase,'away')
})

test('a perched fox and its shadow share the same physical rail even as the lens changes',()=>{
  const world=new World({c:{save(){},restore(){}},glow(){},circle(x,y,w,col){if(col==='#25175a91')world.shadow=[x,y]}})
  world.wildCel=(_name,_k,x,y)=>world.paws=[x,y]
  for(const t of [1.33,4,6,7.7,11,13.6,17.2]){
    for(const zoom of [1,.83,2/3])for(const left of [203,320,448]){
      world.floor={left,y:zoom===1?304:327,zoom}
      world.z=zoom;world.t=t
      const rail=world.landMap(390)
      world.shrineFox(rail)
      assert.deepEqual(world.paws,[rail.X(foxPath(t).x),rail.Y(318.6)])
      assert.deepEqual(world.shadow,world.paws)
    }
  }
})

test('swimmers, visitors and crew use distinct animation cels with a closed cycle',()=>{
  for(const [name,count] of [['skywhale',18],['shark',9]]){
    const poses=Array.from({length:240},(_,i)=>swimPose(name,i/240))
    assert.equal(new Set(poses).size,count)
    assert.equal(swimPose(name,0),swimPose(name,1))
    assert.equal(swimPose(name,-.15),swimPose(name,.85))
  }
  for(const id of ['koi','jelly','ray','angler','kraken','octopus','mechanic','lucky','cosmo','welder']){
    const poses=new Set(Array.from({length:420},(_,i)=>motionCel(id,i/60)))
    assert.deepEqual(poses,new Set([0,1,2,3]),id)
  }
  assert.equal(motionCel('kraken',4.56),2)
  assert.equal(motionCel('kraken',4.56,0,true),3)
})
