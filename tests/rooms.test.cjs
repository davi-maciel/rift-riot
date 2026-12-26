'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','rollback','rooms','online'])require('../src/'+file+'.js')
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
  link.receive('reliable','["hello",1,0]')
  link.receive('reliable','["hello",1,1]')
  link.receive('reliable','["hello",1,1]')
  link.receive('unreliable',new ArrayBuffer(10000))
  link.receive('unreliable',new ArrayBuffer(16))
  assert.deepEqual(results,['version','version','ok','input'])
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
test('the guest can only change their own team and the host is the only arena selector',()=>{
  const {pair:[h,g],flush}=lobby()
  g.command('right')
  assert.equal(g.a.arena,0)
  g.command('assists')
  g.command('loadout',9)
  g.command('ok')
  flush()
  assert.equal(h.a.assists[1][4],'claw')
  assert.equal(h.a.assists[0][4],'fang')
  const selected=h.choices()
  for(const m of [['team',0,false,2,[[3,1],[3,0],[1,1]],true],['team',1,false,2,[],true],
    ['team',0,false,2,[[1,1]],true],['start'],['accept'],['room',0],['offer',1,0,0,selected,false]]){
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
  const invite={code:'room',password:'test'},client={}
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
