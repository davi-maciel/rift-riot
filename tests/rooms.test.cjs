'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','rollback','rooms','intermission','online'])require('../src/'+file+'.js')
const {Online,RoomLink,parseInvite,inviteURL,validTeam,fighters}=Riot

test('a share link goes to the public game, with no key in the request path or query',()=>{
  const code='room-1234',password='7b'.repeat(16)
  const u=new URL(inviteURL(code,password))
  assert.equal(u.origin+u.pathname+u.search,'https://davi-maciel.github.io/rift-riot/')
  assert.deepEqual(parseInvite(u.hash),{code,password})
  for(const hash of ['#join','#join=abcd','#join=a.b','#join=../'+u.hash,u.hash+'extra',u.hash+'#',u.hash.slice(0,-1),'#capture']){
    assert.equal(parseInvite(hash),null)
  }
})
test('an empty lobby after a host closes is an expired invite',async()=>{
  const client={fail(reason){this.error=reason}}
  const link=new RoomLink(client,{code:'old',password:'expired'})
  link.net={join:async()=>({playerCount:1,maxPlayers:2,public:false,hasPassword:true})}
  await link.enter()
  assert.equal(client.error,'expired')
})
test('only well-formed teams and legal assists are accepted',()=>{
  for(const t of [[],[[0,2]],[[3,0],[2,1],[5,2]]])assert.ok(validTeam(t))
  for(const t of [null,{},[null],[['0',1]],[[9,2]],[[3,-1]],[[6,3]],[[1,0],[1,1]],
    [[1.2,1]],[[3]],[[4,0,1]],[[0,0],[1,1],[2,2],[3,1]]])assert.ok(!validTeam(t))
})
test('invitation handshakes reject wrong roles and incompatible versions before game input',()=>{
  const results=[]
  const client={inputs:()=>results.push('input'),fail:e=>results.push(e),connected:()=>results.push('ok')}
  const link=new RoomLink(client,null)
  link.receive('unreliable',new ArrayBuffer(16))
  link.receive('reliable','bad data')
  link.receive('reliable','null')
  link.receive('reliable','["hello",100,1]')
  link.receive('reliable','["hello",3,0]')
  link.receive('reliable','["hello",2,1]')
  link.receive('reliable','["hello",3,1]')
  link.receive('reliable','["hello",3,1]')
  link.receive('unreliable',new ArrayBuffer(10000))
  link.receive('unreliable',new ArrayBuffer(16))
  assert.deepEqual(results,['version','version','version','ok','input'])
})

const rules=[0,99,1,0]
test('closing a room stops the peer before awaiting directory cleanup and closes each connection once',async()=>{
  const steps=[]
  const link=new RoomLink({door:{release:()=>steps.push('release')}},null)
  link.peer={close(){assert.ok(link.closed);steps.push('peer')}}
  let finish
  link.net={currentLobby:'active',leave(){steps.push('leave');return new Promise(done=>{finish=done})},
    close(){steps.push('socket')}}
  link.close();link.close()
  assert.deepEqual(steps,['peer','release','leave'])
  assert.equal(link.peer,null)
  finish()
  await Promise.resolve()
  assert.deepEqual(steps,['peer','release','leave','socket'])
})
// Explicit ordered queues allow both browsers to click before a single
// message is delivered. No sockets are used by npm test.
function lobby(){
  const pair=[],queue=[]
  for(const side of [0,1]){
    const sound={play(){},cut(){},music(){}}
    const a={side,sound,screen:'room',arena:0,index:0,faceOff(){},go(screen,index=0){this.screen=screen;this.index=index},
      picks:[[0,1,2],[4,5,6]],assists:[0,1].map(()=>fighters.map(f=>f.assist))}
    const n=Object.assign(Object.create(Online.prototype),{a,side,other:1-side,wins:[0,0],status:'paired',ready:[false,false],bout:0,
      link:{ping:81,send:m=>queue.push(()=>pair[1-side].message(m))}})
    pair.push(n)
  }
  return {pair,flush(){let count=0;while(queue.length){assert.ok(++count<80);queue.shift()()}}}
}
test('Back in a lobby or a confirmed departure plays once after returning home',()=>{
  for(const status of ['opening','waiting','invited','linking','error','paired']){
    const {pair:[host,guest]}=lobby()
    const n=status==='invited'?guest:host,a=n.a,events=[]
    a.online=n
    n.status=status
    a.sound.play=cue=>events.push(cue)
    a.menu=()=>{a.go('home');events.push('menu')}
    n.link.close=()=>events.push('close')
    if(status!=='paired')a.go('lobby')
    n.command('back')
    if(status==='paired'){
      assert.deepEqual(events,['deny'])
      n.command('stay')
      assert.deepEqual(events,['deny','back'])
      n.command('back')
      events.length=0
      n.command('quit')
    }
    assert.deepEqual(events,['close','menu','back'],status)
    assert.equal(a.online,null)
  }
})
test('Back to room only plays on the side that initiated the return',()=>{
  for(const key of ['choice','back','ok']){
    const {pair:[h,g],flush}=lobby(),events=[[],[]]
    for(const n of [h,g]){
      n.a.go('result',1)
      n.a.sound.play=k=>events[n.side].push(k)
    }
    g.command(key,1)
    flush()
    assert.deepEqual(events,[[],['back']])
    assert.deepEqual([h.a.screen,g.a.screen],['room','room'])
  }
})
test('a stage change invalidates a simultaneous guest ready action on both sides',()=>{
  const {pair:[host,guest],flush}=lobby()
  guest.command('ok')
  host.command('right')
  host.command('ok')
  flush()
  for(const p of [host,guest]){
    assert.deepEqual(p.ready,[true,false])
    assert.equal(p.a.arena,1)
    assert.equal(p.a.screen,'room')
  }
  guest.command('ok')
  flush()
  for(const p of [host,guest]){
    assert.equal(p.a.screen,'versus')
    assert.equal(p.a.game.stage,1)
    assert.equal(p.bout,1)
    assert.equal(p.net.delay,2)
  }
  assert.deepEqual(host.a.game,guest.a.game)
})
test('a cancelled ready during the start handshake can be readied again',()=>{
  const {pair:[host,guest],flush}=lobby()
  guest.toggle();flush()
  host.toggle()
  guest.toggle()
  flush()
  assert.equal(host.offered,null)
  assert.deepEqual(host.ready,[true,false])
  guest.toggle()
  flush()
  assert.ok(host.playing&&guest.playing)
})
test('room controls cannot edit assists and only the host can choose the arena',()=>{
  const {pair:[h,g],flush}=lobby()
  g.command('right')
  assert.equal(g.a.arena,0)
  for(const p of [g,h]){
    p.command('assists')
    p.command('loadout',p.side*9)
    p.command('random')
    p.command('choice',2)
    assert.equal(p.a.screen,'room')
    assert.equal(p.a.index,0)
    p.command('up')
    assert.equal(p.a.index,1)
    p.command('down')
    assert.equal(p.a.index,0)
  }
  flush()
  assert.equal(h.a.assists[1][4],'fang')
  assert.equal(h.a.assists[0][4],'fang')
  const selected=h.choices()
  for(const m of [['team',0,false,2,[[3,1],[3,0],[1,1]],true,rules],['team',1,false,2,[],true,rules],
    ['team',0,false,2,[[1,1]],true,rules],['start'],['accept'],['room',0],['offer',1,0,0,selected,false]]){
    h.message(m);g.message(m)
    assert.equal(h.choices(),selected)
    assert.equal(g.choices(),selected)
    assert.equal(h.a.screen,'room')
    assert.equal(g.a.screen,'room')
  }
})
test('a return to the lobby wins over a concurrent rematch vote',()=>{
  const {pair:[h,g],flush}=lobby()
  for(const n of [h,g]){n.a.screen='result';n.bout=1}
  h.command('ok')
  g.command('back')
  flush()
  for(const n of [h,g]){
    assert.equal(n.a.screen,'room')
    assert.deepEqual(n.ready,[false,false])
  }
})
test('a mismatch never awards a winner, even if both peers reach the same ending tick',()=>{
  const {pair:[h,g],flush}=lobby()
  h.toggle();g.toggle();flush()
  h.check(120,1234,false,false)
  h.check(120,4567,false,true)
  assert.equal(h.desync,true)
  assert.equal(h.endAgreed,false)
  assert.deepEqual(h.wins,[0,0])
})

test('a TLS alternative is offered only on the same relay hostname',()=>{
  const s={urls:'turn:turn.cloudflare.com:3478',username:'sample'}
  const r=Riot.relayRoutes(s)
  assert.deepEqual(r.urls,[s.urls,'turns:turn.cloudflare.com:443'])
  assert.equal(r.username,s.username)
  assert.equal(s.urls,'turn:turn.cloudflare.com:3478')
  for(const urls of ['stun:example.com','turn:example.com:3478',['turn:example.com']]){
    const server={urls}
    assert.equal(Riot.relayRoutes(server),server)
  }
})
test('one unanswered negotiation can retry without changing room credentials',async()=>{
  const invite={code:'a'.repeat(32),password:'b'.repeat(32)},client={door:{
    join:(net,{code,password})=>net.join(code,password)
  }}
  const link=new RoomLink(client,invite)
  let leaves=0,joins=0
  link.net={leave:async()=>{leaves++},join:async(code,password)=>{
    joins++;assert.deepEqual({code,password},invite)
    return {playerCount:2,maxPlayers:2,public:false,hasPassword:true}
  }}
  await link.enter()
  assert.ok(Number.isFinite(link.retryAt))
  await link.retry();link.update()
  assert.equal(joins,2);assert.equal(leaves,1);assert.equal(link.retryAt,Infinity)
  assert.equal(client.status,'linking')
})
test('both key sets work in a network match without routing the second gamepad to a stranger',()=>{
  require('../src/input.js')
  const k=Object.assign(Object.create(Riot.Input.prototype),{
    a:{online:{}},taps:[0,Riot.B.hp],pad:[0,Riot.B.hyper],touch:{},held:[Riot.B.up,Riot.B.left]
  })
  assert.equal(k.input(0),Riot.B.up|Riot.B.left|Riot.B.hp)
  assert.equal(k.input(0),Riot.B.up|Riot.B.left)
  k.a.online=null
  assert.equal(k.input(0),Riot.B.up)
  assert.equal(k.input(1),Riot.B.left|Riot.B.hyper)
})

test('one-frame SP and HYP taps keep their own meanings in Arcade even between network ticks',()=>{
  // Deliver real deck handlers synchronously between two calls to input().
  // Isolate the minimal document in its own scope so other tests stay headless.
  const {B}=Riot,events={},finger={dataset:{}}
  const root={append(){},appendChild(){},querySelectorAll(){return []},hasPointerCapture(){return true},
    addEventListener(type,fn){events[type]=fn}}
  const document={
    createElement:()=>({dataset:{},appendChild(){},setAttribute(){},contains(){return false}}),
    elementFromPoint:()=>finger
  }
  const R={B}
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../src/input.js'),'utf8'),
    {Riot:R,window:root,document})
  const input=Object.assign(Object.create(R.Input.prototype),{a:{online:{}},quick:false,haptics:{stop(){}}})
  input.reset()
  input.touchRoot=root
  input.buildTouch()
  const send=type=>events[type]({type,pointerId:7,preventDefault(){}})
  const press=id=>{finger.dataset.id=id;send('pointerdown')}
  const tap=id=>{press(id);send('pointerup')}
  for(const [id,chord] of [['skill',B.lp|B.hp],['hyper',B.lk|B.hk]]){
    const button=B[id]
    // Released before the next tick. The two keyboard layouts still feed
    // the guest’s own fighter, including directional shortcuts.
    input.held[1]=B.right
    tap(id)
    assert.equal(input.input(0),B.right|button)
    assert.equal(input.input(0),B.right)
    input.held[1]=0
    // The first held frame has both an edge and a live pointer.
    press(id)
    assert.equal(input.input(0),button)
    assert.equal(input.input(0),button)
    send('pointerup')
    assert.equal(input.input(0),0)
    // An actual keyboard or pad shortcut is still a two-button chord.
    input.taps[1]=button
    assert.equal(input.input(0),chord)
    input.pad[0]=button
    tap('left')
    assert.equal(input.input(0),B.left|chord)
    input.pad[0]=0
    // In local versus, reading keyboard P2 first cannot consume P1's tap.
    input.a.online=null
    input.taps[1]=button
    tap(id)
    assert.equal(input.input(1),chord)
    assert.equal(input.input(0),button)
    input.a.online={}
    tap(id)
    input.reset()
    assert.equal(input.input(0),0)
  }
})

test('a host can cycle each invite rule before serving a guest, using menus or the arrow targets',()=>{
  const {pair:[h,g],flush}=lobby()
  h.status='waiting';h.a.screen='lobby';h.ruleRow=0
  assert.deepEqual(h.ruleStamp,rules)
  for(const row of Riot.roomOptions){
    const seen=new Set()
    for(let i=0;i<row.values.length;i++){
      seen.add(h.rules[row.key])
      h.command('right')
    }
    assert.deepEqual(seen,new Set(row.values))
    h.command('down')
  }
  h.command('more',0);h.command('less',1);h.command('less',2)
  assert.deepEqual(h.ruleStamp.slice(1),[120,0,10])
  assert.deepEqual(g.ruleStamp,rules)
  h.status='paired';h.a.screen='room'
  h.publish();flush()
  assert.equal(h.choices(),g.choices())
  g.command('rules')
  assert.ok(!g.editing)
  g.applyRules({seconds:0,meter:5,target:1})
  assert.equal(h.choices(),g.choices())
  h.toggle();flush()
  h.command('rules')
  assert.ok(!h.editing)
  h.applyRules({seconds:0,meter:5,target:1})
  assert.deepEqual(h.ruleStamp.slice(1),[120,0,10])
})
test('browsing settings can be cancelled and unchanged settings keep a ready vote and a score',()=>{
  const {pair,flush}=lobby(),[h,g]=pair
  for(const n of pair)n.wins=[1,2]
  g.toggle();flush()
  h.command('rules');h.command('up');h.command('right')
  assert.equal(h.editing.target,1)
  assert.equal(h.rules.target,0)
  h.command('back')
  h.command('rules');h.command('ok')
  flush()
  for(const n of pair){
    assert.deepEqual(n.ruleStamp,rules)
    assert.deepEqual(n.wins,[1,2])
    assert.deepEqual(n.ready,[false,true])
    assert.ok(!n.editing)
  }
  h.command('rules');h.command('more',0);h.command('ok')
  flush()
  for(const n of pair){
    assert.deepEqual(n.ruleStamp,[1,120,1,0])
    assert.deepEqual(n.wins,[0,0])
    assert.deepEqual(n.ready,[false,false])
  }
})
test('an old ready vote cannot start a match across a rule change, even if options are restored',()=>{
  for(const restored of [false,true]){
    const {pair,flush}=lobby(),[h,g]=pair
    g.toggle()
    h.applyRules({seconds:0,meter:5,target:3})
    if(restored)h.applyRules({seconds:99,meter:1,target:0})
    h.command('ok');flush()
    for(const n of pair){
      assert.equal(n.a.screen,'room')
      assert.deepEqual(n.ready,[true,false])
      assert.equal(n.rules.revision,restored?2:1)
    }
    g.command('ok');flush()
    assert.equal(h.choices(),g.choices())
    for(const n of pair)for(const sim of [n.net.game,n.net.confirmed]){
      assert.equal(sim.clock,restored?5940:-1)
      assert.deepEqual(sim.teams.map(t=>t.meter),restored?[1,1]:[5,5])
    }
  }
})
test('malformed rule sets, forged host settings, and stale votes cannot change the chosen stage or team',()=>{
  const {pair:[h,g]}=lobby(),selected=h.choices()
  for(const bad of [undefined,{},[1,0,1],[1,99,1,0,2],[-1,99,1,0],[1.5,99,1,0],[1,3600,1,0],
    [0,60,1,0],[1,'60',1,0],[1,60,-1,0],[1,60,6,0],[1,60,0,4],[1,0,0,1.5]]){
    g.message(['team',0,false,7,[[2,1],[4,0],[1,0]],true,bad])
    assert.equal(g.choices(),selected)
    assert.deepEqual(g.ready,[false,false])
  }
  h.message(['team',0,false,0,[[2,1],[4,0],[1,0]],true,[1,60,2,0]])
  assert.equal(h.choices(),selected)
  assert.deepEqual(h.ready,[false,false])
  g.ready.fill(true)
  g.message(['offer',1,455,2,JSON.stringify([...JSON.parse(selected).slice(0,3),[1,0,1,0]]),false])
  assert.ok(!g.offered)
})
test('custom clocks count active frames, untimed games can still KO, and training keeps its original settings',()=>{
  const m=new Riot.Match({seconds:30,startingMeter:0,skip:true})
  assert.deepEqual(m.teams.map(t=>t.meter),[0,0])
  m.point(1).hp-=60
  for(let i=1;i<1800;i++)m.step()
  assert.equal(m.clock,1)
  assert.equal(m.winner,null)
  m.step()
  assert.equal(m.clock,0)
  assert.equal(m.winner,0)
  assert.ok(m.sounds.some(s=>s.type==='ko'&&s.time))
  const endless=new Riot.Match({seconds:0,startingMeter:3,skip:true})
  for(let i=0;i<6100;i++)endless.step()
  assert.equal(endless.clock,-1)
  assert.equal(endless.winner,null)
  for(const f of endless.teams[0].units)f.hp=0
  endless.step()
  assert.equal(endless.winner,1)
  assert.ok(endless.sounds.some(s=>s.type==='ko'&&!s.time))
  const training=new Riot.Match({training:true})
  training.step()
  assert.equal(training.clock,99*60)
  assert.ok(training.teams.every(t=>t.meter===5))
  const long=new Riot.Match({seconds:300})
  while(long.intro)long.step()
  assert.equal(long.clock,18000)
})
