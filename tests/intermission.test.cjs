'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','rollback','intermission','online'])require('../src/'+file+'.js')
const {Online,checksum,B,fighters}=Riot

// Two actual rollback engines with independently paced clocks. The ordered
// channel can be drained without the datagrams so a pause might be agreed
// while both peers still have outstanding predictions.
function match(){
  const queue=[],peers=[],errors=[]
  for(const side of [0,1]){
    const a={side,screen:'room',arena:2,tick:0,picks:[[0,1,2],[4,5,6]],index:0,
      assists:[0,1].map(()=>fighters.map(f=>f.assist)),
      sound:{play(){},cut(){},music(){}},go(screen,index=0){this.screen=screen;this.index=index},
      input:{haptics:{fight(){}},bits:0,input(){return this.bits},reset(){this.bits=0}},
      faceOff(){},discover(){},guide(page){this.page=page;this.screen='guide'}}
    const n=a.online=Object.assign(Object.create(Online.prototype),{a,side,other:1-side,bout:0,status:'paired',
      ready:[false,false],wins:[0,0],link:{update(){},ping:140,send:(m,fast)=>queue.push({side,m,fast})}})
    n.fail=msg=>errors.push(msg)
    n.exit=()=>a.go('home')
    peers.push(n)
  }
  const [h,g]=peers
  function flush(drop=false){
    let limit=90
    while(queue.length){
      assert.ok(--limit>0,'endless message loop')
      const {side,m,fast}=queue.shift(),target=peers[1-side]
      if(m instanceof ArrayBuffer){
        if(!drop||!fast)target.inputs(m)
      }else target.message(m)
    }
  }
  function step(n){
    n.a.tick++
    n.update()
  }
  function frame(drop=false){
    for(const n of peers)step(n)
    flush(drop)
  }
  h.command('ok');g.command('ok');flush()
  for(const n of peers)n.startAt=0
  for(let i=0;i<180;i++)frame()
  function settled(drop=false){
    for(let i=0;i<40;i++){
      frame(drop)
      if(peers.every(p=>p.a.screen==='pause'))break
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(peers.map(p=>p.a.screen),['pause','pause'])
    assert.equal(h.net.game.tick,g.net.game.tick)
    for(const n of peers){
      assert.equal(n.net.game.tick,n.net.confirmed.tick)
      assert.equal(checksum(n.net.game),checksum(h.net.confirmed))
    }
  }
  return {h,g,peers,errors,flush,step,frame,settled}
}

test('pause is consensual, a silent rival cannot freeze the fight, and repeated pause can never exit',()=>{
  for(const s of [0,1]){
    const {peers,frame,flush}=match(),p=peers[s],q=peers[1-s]
    const before=p.a.game.clock
    p.command('pause');flush()
    assert.equal(q.pause.state,'asked')
    for(let i=0;i<30;i++)frame()
    assert.equal(p.a.game.clock,before-30)
    p.pause.deadline=0;frame()
    assert.equal(q.pause.state,null)
    assert.equal(p.pause.state,null)
    p.pause.cooldown=0;p.command('pause');flush()
    q.command('decline');flush()
    for(const n of peers){
      for(let i=0;i<10;i++)n.command('pause')
      assert.equal(n.leaving,false)
      assert.equal(n.a.screen,'fight')
    }
  }
})
test('only deliberate local pause cancellations get a Back sound',()=>{
  const {h,g,flush}=match(),events=[]
  for(const n of [h,g])n.a.sound.play=cue=>{if(cue==='back')events.push(n.side)}
  h.command('pause');flush()
  g.command('decline');flush()
  assert.deepEqual(events,[1])
  h.command('pause');flush()
  h.command('pause');flush()
  assert.deepEqual(events,[1,0])
  h.pause.cooldown=0
  h.command('pause');flush()
  h.pause.deadline=0
  h.pause.update();flush()
  assert.deepEqual(events,[1,0])
})
test('a pause meets at the later tick and confirms outstanding inputs even when datagrams stop',()=>{
  for(const who of [0,1])for(const ahead of [0,1]){
    const {peers,step,flush,settled}=match()
    const p=peers[who],q=peers[1-who]
    p.command('pause');flush(true)
    for(let i=0;i<10;i++){
      const leader=peers[ahead]
      leader.a.input.bits=i%2?B.right:B.lp
      step(leader);flush(true)
    }
    const goal=Math.max(...peers.map(n=>n.net.game.tick))
    q.command('pause');flush(true)
    settled(true)
    assert.equal(p.net.game.tick,goal)
    const hash=checksum(p.net.game)
    p.command('choice',3)
    assert.equal(p.a.screen,'guide')
    assert.equal(p.a.page,2)
    q.command('ok');flush()
    q.progressAt-=60000
    for(let i=0;i<65;i++)for(const n of peers)step(n)
    assert.equal(p.net.game.tick,goal)
    assert.equal(checksum(q.net.game),hash)
    p.a.go('pause');p.command('ok');flush()
    assert.ok(peers.every(n=>n.pause.state==='countdown'))
    for(const n of peers){n.pause.deadline=0;step(n)}
    assert.ok(peers.every(n=>n.a.screen==='fight'))
    for(let i=0;i<20;i++){step(p);step(q);flush()}
    assert.ok(peers.every(n=>n.net.confirmed.tick>goal))
    assert.equal(checksum(p.net.confirmed),checksum(q.net.confirmed))
  }
})
test('crossed requests pause once, and a crossed resume cancellation requires another vote',()=>{
  const {peers,h,g,flush,settled}=match()
  h.command('pause');g.command('pause');flush();settled()
  assert.equal(h.pause.id,g.pause.id)
  g.command('ok');flush()
  h.command('ok');g.command('ok');flush()
  assert.ok(peers.every(n=>n.pause.state==='paused'&&!n.pause.offer))
  assert.deepEqual(h.pause.ready,[true,false])
  g.command('ok');flush()
  assert.ok(peers.every(n=>n.pause.state==='countdown'))
})
test('cancelling an outgoing request across acceptance releases both peers and invalidates stale packets',()=>{
  const {h,g,flush,frame}=match()
  h.command('pause');flush()
  const id=h.pause.id
  g.command('pause');h.command('pause');flush()
  assert.equal(g.pause.state,null)
  assert.equal(h.pause.state,null)
  g.message(['break',g.bout,id,'ask'])
  for(const action of ['go','confirm','ready','accept','check','stop','cancel']){
    g.message(['break',g.bout,id,action,g.net.game.tick])
    h.message(['break',h.bout-1,id,action,true])
  }
  for(let i=0;i<3;i++)frame()
  assert.ok([h,g].every(n=>!n.pause.state&&n.a.screen==='fight'))
})
test('mismatched stop state interrupts the bout before either player can resume or claim a point',()=>{
  const {h,g,flush,frame,errors}=match()
  h.command('pause');flush()
  g.command('pause');flush()
  g.net.confirmed.clock--
  for(let i=0;i<5&&!errors.length;i++)frame()
  assert.ok(errors.includes('desync'))
  assert.deepEqual(h.wins,[0,0]);assert.deepEqual(g.wins,[0,0])
})
test('leaving requires an explicit choice. Stay is the default, even when a player is already paused',()=>{
  const {h,g,flush,settled}=match()
  h.command('leave');h.command('ok')
  assert.ok(!h.leaving&&h.a.screen==='fight')
  g.command('pause');flush();h.command('pause');flush();settled()
  h.command('choice',5);h.command('ok')
  assert.ok(!h.leaving&&h.a.screen==='pause')
  h.command('choice',5);h.command('right');h.command('back')
  assert.ok(!h.leaving&&h.a.screen==='pause')
  h.command('choice',5);h.command('right');h.command('ok')
  assert.equal(h.a.screen,'home')
  assert.deepEqual(h.wins,[0,0])
})
