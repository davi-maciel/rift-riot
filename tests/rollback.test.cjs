const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
// Load the live pose selectors too. Network checksums omit presentation,
// so matching results alone wouldn't catch an idle restart on a rewind.
const html=readFileSync(resolve(__dirname,'..','index.html'),'utf8')
for(const [,file] of html.matchAll(/<script src="(src\/.+?\.js)"><\/script>/g)){
  require('../'+file)
  if(file==='src/paint.js')break
}
require('../src/rollback.js')
function visible(g){
  return Riot.renderCast(g).map(f=>{
    const d=Riot.drawing(f,g)
    return [f.side,f.id,f.dir,d.pose,d.x,d.y,d.scale]
  })
}
const {B,Match,Bot,Rollback,checksum}=Riot

// Get interesting inputs from CPU sparring, then replay them as two
// independent controller streams. Never let a bot advance the network RNG.
function controllers(opts,delay){
  const match=new Match(opts),bots=[new Bot(0,3),new Bot(1,3)],tape=[[0],[0]]
  for(let n=1;!match.done;n++){
    const pair=bots.map((bot,i)=>{
      const bits=n<=delay?0:bot.input(match)
      tape[i].push(bits)
      return bits
    })
    match.step(...pair)
  }
  return tape
}
function simulation(stage,delay,lag){
  const team=a=>a.map(id=>(stage+id)%8)
  const opts={p1:team([0,3,2]),p2:team([6,7,1]),seed:100+stage,stage}
  const tape=controllers(opts,delay)
  const states=[],events=[],screen=[]
  const ref=new Match(opts)
  for(let i=1;!ref.done;i++){
    ref.step(tape[0][i],tape[1][i])
    if(i%60===0||ref.done)states[i]=checksum(ref)
    screen[i]=visible(ref)
    if(ref.sounds.length)events.push([i,ref.sounds.slice()])
  }
  const heard=[[],[]]
  const pair=[0,1].map(i=>new Rollback(opts,i,2,delay,g=>{
    if(states[g.tick]!==undefined)assert.equal(checksum(g),states[g.tick])
    assert.deepEqual(visible(g),screen[g.tick])
    if(g.sounds.length)heard[i].push([g.tick,g.sounds.slice()])
  }))
  let seed=1717
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
  const queue=[]
  let stalls=0
  for(let tick=0;tick<ref.tick*5&&!pair.every(p=>p.confirmed.done);tick++){
    for(const [i,p] of pair.entries()){
      while(queue[tick]?.length){
        const [dest,bytes]=queue[tick].pop()
        assert.ok(pair[dest].receive(bytes))
      }
      // An uneven second machine, datagram loss, duplication, reordering
      // and two full outages, including one-way loss, per bout.
      if(i&&tick%73===0)continue
      p.reconcile()
      if(!p.advance(tape[i][p.sent+1]||0))stalls++
      assert.ok(p.pending<=12)
      if(!p.pending)assert.deepEqual(visible(p.game),screen[p.game.tick])
      if((tick>481&&tick<550)||(tick>1212&&tick<1250&&i)||rand()<.18)continue
      const bytes=p.packet()
      const when=tick+lag+Math.floor(rand()*4)
      ;(queue[when]??=[]).push([1-i,bytes])
      if(rand()<.08)(queue[when+6]??=[]).push([1-i,bytes])
    }
  }
  assert.ok(stalls>0)
  for(const [i,p] of pair.entries()){
    assert.ok(p.confirmed.done)
    assert.ok(p.rewinds>0&&p.longest<=12)
    assert.deepEqual(p.confirmed,ref)
    assert.deepEqual(p.game,ref)
    assert.deepEqual(heard[i],events)
  }
}
for(let i=0;i<8;i++){
  test('online '+Riot.stages[i].name+' converges to offline results, body drawings and sound cues',()=>{
    simulation(i,1+i%4,3+i)
  })
}
test('a packet cannot change an accepted input, target another bout or allocate a future history',()=>{
  const p=new Rollback({},0,8,1),q=new Rollback({},1,8,1)
  q.advance(B.hp)
  const packet=q.packet()
  assert.ok(p.receive(packet))
  assert.ok(p.receive(packet))
  const corrupt=(n,data,wide=false)=>{
    const b=packet.slice(0)
    new DataView(b)[wide?'setUint32':'setUint16'](n,data,true)
    assert.ok(!p.receive(b))
  }
  corrupt(0,7);corrupt(2,0xffffffff,true);corrupt(6,500,true)
  corrupt(packet.byteLength-2,B.hk);corrupt(packet.byteLength-2,65535)
  for(const bad of [null,'test',{},new ArrayBuffer(6),new ArrayBuffer(19),new ArrayBuffer(128)])assert.ok(!p.receive(bad))
  assert.deepEqual(p.remote,[0,0,B.hp])
})
test('frozen connections bound prediction, then resume from one datagram in each direction',()=>{
  const a=new Rollback({skip:true},0,7,3),b=new Rollback({skip:true},1,7,3)
  for(let i=0;i<3000;i++){a.advance(B.right);b.advance(B.left)}
  assert.equal(a.game.tick,15);assert.equal(a.pending,12)
  for(const p of [a,b])assert.ok(p.blocked)
  a.receive(b.packet());b.receive(a.packet())
  for(const p of [a,b]){
    p.reconcile()
    assert.equal(p.pending,0)
    assert.equal(p.longest,12)
  }
  assert.deepEqual(a.game,b.game)
})
test('checksum detects combat changes and ignores local discovery notices',()=>{
  const g=new Match()
  const original=checksum(g)
  g.scene.discoveredAt=60;g.camera.x+=5
  assert.equal(checksum(g),original)
  g.point(1).hp-=1
  assert.notEqual(checksum(g),original)
})
