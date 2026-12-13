const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const key of ['data','engine'])require('../src/'+key+'.js')
const {Match,B,fighters,pose,walkFirst,walkCount,idleFirst}=Riot
const match=(id=0,d=240)=>{
  const g=new Match({skip:true,p1:[id,(id+1)%8,(id+2)%8]})
  g.point(0).x=480-d*.5;g.point(1).x=480+d*.5
  return g
}
const skip=(g,ticks,input=0,other=0)=>{for(let i=0;i<ticks;i++)g.step(input,other)}

test('super jump has its own grounded launch and apex above twice the normal height, with no extra hops',()=>{
  for(const {id,name} of fighters){
    const apexes=[]
    for(const high of [false,true]){
      const g=match(id),f=g.point(0)
      if(high){g.step(B.down);skip(g,4)}
      g.step(B.up)
      let peak=0
      for(let i=0;i<152;i++){
        peak=Math.max(peak,f.y)
        if(f.y>0){
          assert.equal(f.superJump,high,name)
          assert.equal(f.jumps,1,name)
        }
        g.step(high&&i%9===3&&f.y>0?B.up:0)
      }
      assert.equal(f.y,0);assert.equal(f.jumps,0);assert.equal(f.superJump,false)
      apexes.push(peak)
    }
    assert.ok(apexes[1]>apexes[0]*2&&apexes[1]<240,name)
    const g=match(id)
    g.step(B.down);skip(g,10);g.step(B.up)
    assert.equal(g.point(0).superJump,false,name)
  }
})

test('extra leaps belong to the right fighters, and leaving the ground during a special adds no free jumps',()=>{
  for(const {id,name} of fighters){
    const g=match(id),f=g.point(0)
    for(let i=0;i<4;i++){g.step(B.up);skip(g,5)}
    assert.equal(f.jumps,id===7?3:id===5||id===3?2:1,name)
    f.y=51;f.jumps=0;f.vy=0;f.action=null
    g.step(B.up)
    assert.equal(f.jumps,0,name)
  }
  const wall=match(4)
  wall.point(0).x=33;wall.point(1).x=180
  wall.step(B.up);skip(wall,7);wall.step(B.up)
  assert.ok(wall.point(0).wallSpring&&wall.point(0).vx>5)
})

test('steerable dashes, multiple air dashes, fast falls, dive and float are roster specific',()=>{
  for(const {id,name} of fighters){
    const g=match(id),f=g.point(0)
    g.step(B.up);skip(g,9)
    const x=f.x,y=f.y
    g.step(B.up|B.dash)
    assert.equal(f.airdash,1,name)
    if(id===1||id===6){assert.equal(f.x,x);assert.ok(f.y>y)}
    else assert.ok(f.x>x&&f.y===y)
    skip(g,12)
    g.step(B.dash)
    assert.equal(f.airdash,id===6?2:1,name)
  }
  const dive=match(0);dive.step(B.up);skip(dive,11);dive.step(B.down|B.dash)
  assert.ok(dive.point(0).vy<=-6)
  for(const id of [1,2,5,6]){
    const g=match(id)
    g.step(B.up);skip(g,32,id===2?B.down:B.up)
    const f=g.point(0)
    assert.ok(id===2?f.y<18:f.vy>=-3&&f.y>70,f.def.name)
  }
})

test('travel advances by actual ground distance and stops at the arena edge in either direction',()=>{
  for(const {id,name,stride,scale,glide} of fighters){
    for(const b of [B.left,B.right]){
      const g=match(id),f=g.point(0)
      const start=f.x,seen=new Set(),steps=[]
      for(let i=0;i<128&&Math.abs(f.x-start)<stride*scale*.97;i++){
        g.step(b)
        const k=pose(f,g)-walkFirst
        assert.ok(k>=0&&k<walkCount,name)
        seen.add(k)
        const expected=((f.x-start)/(stride*scale)+1)%1
        assert.ok(Math.abs(f.stride-expected)<1e-8)
        if(g.sounds.some(e=>e.type==='step')){steps.push(i);assert.equal(k%4,0)}
      }
      assert.equal(seen.size,walkCount,name)
      assert.ok(glide?steps.length===0:steps.length>=2&&steps.length<=3,name+' '+steps)
      const previous=f.stride
      g.step()
      assert.ok(pose(f,g)>=idleFirst&&pose(f,g)<walkFirst)
      assert.equal(f.stride,previous)
      g.step(b===B.right?B.left:B.right)
      assert.equal(f.walk,b===B.right?-1:1)
    }
    const edge=match(id)
    edge.point(0).x=32;edge.point(1).x=141
    for(let i=0;i<24;i++){
      edge.step(B.left)
      assert.equal(edge.point(0).stride,0);assert.equal(edge.point(0).walk,0)
      assert.ok(!edge.sounds.some(e=>e.type==='step'))
    }
  }
})

test('a matching light on contact chains to a real medium in each stance, including a guarded jab',()=>{
  for(const {id,name} of fighters)for(const key of ['lp','lk'])for(const state of ['','c','a']){
    const g=match(id,72),f=g.point(0)
    if(state==='a')for(const u of g.cast()){u.y=91;u.vy=1;u.jumps=1}
    const b=B[key]|(state==='c'?B.down:0)
    g.step(b)
    for(let n=0;n<10&&!f.action.hit;n++)g.step()
    assert.equal(f.action.m.id,state+key)
    assert.ok(f.action.hit,name)
    g.step(b)
    skip(g,g.freeze+1)
    assert.equal(f.action.m.id,state+'m'+key[1],name)
  }
  const guarded=match(0,70)
  guarded.step(B.lp,B.right)
  skip(guarded,3,0,B.right);guarded.step(B.lp,B.right)
  skip(guarded,4,0,B.right)
  assert.equal(guarded.point(0).action.m.id,'mp')
  assert.equal(guarded.point(1).hp,guarded.point(1).def.hp)
  const whiff=match()
  whiff.step(B.lp);skip(whiff,4);whiff.step(B.lp)
  assert.equal(whiff.point(0).action.m.id,'lp')
})

test('pad chords dash, push block, tag, guard counter, and force either rival onto point',()=>{
  const punches=B.lp|B.hp
  const rush=match();rush.step(punches)
  assert.ok(rush.point(0).dash)
  const push=match(0,65)
  push.step(B.lp,B.right);skip(push,4,0,B.right);push.step(0,B.right|punches);skip(push,4)
  assert.equal(push.teams[1].call,'Push block!')
  for(const [slot,tag,assist] of [[1,B.lp|B.lk,B.a1],[2,B.hp|B.hk,B.a2]]){
    const g=match()
    g.step(tag)
    assert.equal(g.point(0).id,slot)
    const counter=match(0,68),team=counter.teams[1],u=team.units[slot]
    counter.step(B.lp,B.right);skip(counter,4,0,B.right)
    counter.step(0,B.right|assist);skip(counter,4)
    assert.equal(counter.point(1),u)
    assert.equal(u.action.m.id,u.assist)
    assert.ok(team.meter<.1)
    const snap=match(0,70),next=snap.teams[1].units[slot]
    snap.step(B.a1|B.a2|(slot===2?B.left:0));skip(snap,18)
    assert.equal(snap.point(1),next)
  }
})
