'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','rollback','rooms','intermission','online','draft'])require('../src/'+file+'.js')
const {fighters,Online,RoomLink,TeamSelect}=Riot

function draft(side=0){
  const cues=[]
  const a={
    side,index:4*side,screen:'select',tick:100,arena:0,picks:[[],[]],
    assists:[0,1].map(()=>fighters.map(f=>f.assist)),
    cues,sound:{play(type,opts){cues.push({type,...opts})},cut(){},music(){}},
    go(screen,index=0){this.screen=screen;this.index=index},
    menu(){this.go('home')},faceOff(){},discover(){},input:{haptics:{fight(){}}}
  }
  a.selection=new TeamSelect(a)
  return a
}
function advance(a,ticks){
  while(ticks--){a.tick++;if(a.screen==='select')a.selection.step()}
}
function lock(s,seat,id){
  s.command(id===undefined?'ok':'pick',id,seat)
  s.command('ok',null,seat)
}

test('every fighter opens on their own default, cycles in either direction and accepts a move tap only for its seat',()=>{
  for(const f of fighters)for(const side of [0,1]){
    const a=draft(),s=a.selection
    s.command('pick',f.id,side)
    const slot=f.assists.indexOf(f.assist)
    assert.deepEqual(a.pending[side],{id:f.id,slot})
    s.command('left',null,side)
    s.command('up',null,side)
    assert.equal(a.pending[side].slot,(slot+1)%3)
    s.command('right',null,side)
    s.command('down',null,side)
    s.command('hover',(f.id+1)%8,side)
    s.command('pick',(f.id+1)%8,side)
    assert.equal(s.cursor[side],f.id)
    assert.equal(a.pending[side].slot,slot)
    for(const bad of [-1,6,1.5,'1',null,undefined,3*(1-side)])s.command('assist',bad,side)
    assert.deepEqual(a.picks,[[],[]])
    s.command('assist',3*side+(slot+1)%3)
    assert.deepEqual(a.picks[side],[f.id])
    assert.equal(a.assists[side][f.id],f.assists[(slot+1)%3])
    assert.deepEqual(a.pending,[null,null])
    s.command('undo',null,side)
    assert.equal(s.cursor[side],f.id)
    assert.equal(a.assists[side][f.id],f.assist)
  }
})

test('cancel frees only the tentative pick and Auto keeps manual choices while defaulting new slots',()=>{
  const a=draft(),s=a.selection
  s.command('pick',0,0)
  s.command('assist',0,0)
  s.command('pick',1,0)
  s.command('pick',5,1)
  s.command('left',null,0)
  s.command('back',null,1)
  assert.deepEqual(a.pending,[{id:1,slot:0},null])
  assert.equal(a.screen,'select')
  s.command('undo',null,0)
  assert.deepEqual(a.picks,[[0],[]])
  assert.deepEqual(s.cursor,[1,5])
  s.command('ok',null,0)
  s.command('left',null,0)
  s.command('random',null,0)
  assert.deepEqual(a.pending,[null,null])
  const [first,second,third]=a.picks[0]
  assert.deepEqual([first,second],[0,1])
  assert.equal(a.assists[0][first],'flare')
  assert.equal(a.assists[0][second],'glide')
  assert.equal(a.assists[0][third],fighters[third].assist)
})

test('two local cursors can wrap, inspect moves and lock the same character on one tick',()=>{
  const a=draft(),s=a.selection
  assert.deepEqual(s.cursor,[0,4])
  s.command('left',null,0)
  s.command('up',null,1)
  assert.deepEqual(s.cursor,[3,0])
  s.command('focus',null,1)
  s.command('hover',3)
  assert.deepEqual(s.cursor,[3,3])
  s.command('guide',null,0)
  s.command('guide',null,1)
  s.command('back',null,0)
  assert.deepEqual(s.moves,[false,true])
  s.command('ok',null,0)
  s.command('ok',null,1)
  assert.deepEqual(a.picks,[[],[]])
  assert.deepEqual(a.pending,[{id:3,slot:1},{id:3,slot:1}])
  assert.deepEqual(s.moves,[false,false])
  s.command('up',null,0)
  s.command('right',null,1)
  assert.deepEqual(a.pending,[{id:3,slot:0},{id:3,slot:2}])
  s.command('ok',null,0)
  s.command('ok',null,1)
  assert.deepEqual(a.assists.map(team=>team[3]),['ring','wheel'])
  assert.deepEqual(a.picks,[[3],[3]])
  assert.deepEqual(s.picked,[a.tick,a.tick])
  assert.deepEqual(s.cursor,[4,4])
  assert.equal(a.index,4)
  assert.equal(s.pointer,1)
  const [l,r]=a.cues.filter(e=>e.type==='pick')
  assert.ok(l.pan<0&&r.pan>0)
  assert.deepEqual([l.id,r.id],[3,3])
  s.command('guide',null,1)
  s.command('back',null,1)
  assert.deepEqual(a.picks,[[3],[3]],'Back closes only P2’s move list')
  s.command('back',null,1)
  assert.deepEqual(a.picks,[[3],[]])
  assert.deepEqual(s.cursor,[4,3])
  assert.equal(a.index,4)
})

test('invalid slots and duplicate choices leave both lineups intact, and auto pick fills only free slots',()=>{
  const a=draft(),s=a.selection
  lock(s,0,7)
  lock(s,1,2)
  assert.deepEqual(s.cursor,[0,3])
  for(const bad of [-1,null,undefined,1.2,'2',8,NaN]){
    s.command('hover',bad,0)
    s.command('pick',bad,1)
  }
  s.command('random',null,2)
  assert.deepEqual(s.cursor,[0,3])
  s.command('pick',7,0)
  assert.deepEqual(a.picks,[[7],[2]])
  assert.equal(s.denied[0],a.tick)
  assert.equal(a.cues.at(-1).type,'deny')
  s.command('random',null,0)
  assert.equal(a.picks[0][0],7)
  assert.equal(a.picks[0].length,3)
  assert.equal(new Set(a.picks[0]).size,3)
  assert.ok(a.picks[0].every(id=>fighters[id]))
  assert.equal(s.pointer,1,'a single mouse now controls the unfinished side')
  const locked=a.picks[0].slice()
  s.command('left',null,0)
  s.command('pick',6,0)
  s.command('random',null,0)
  lock(s,undefined,5)
  assert.deepEqual(a.picks,[locked,[2,5]])
  assert.equal(s.cursor[0],locked[2])
  advance(a,90)
  assert.equal(a.screen,'select')
})

test('a last-frame undo cancels the handoff and returning from arena select releases just one pick',()=>{
  const a=draft(),s=a.selection
  a.arena=5
  for(let i=0;i<3;i++)for(const seat of [0,1])lock(s,seat)
  advance(a,35)
  assert.equal(a.screen,'select')
  s.command('undo',null,1)
  advance(a,36)
  assert.equal(a.screen,'select')
  assert.deepEqual(a.picks,[[0,1,2],[4,5]])
  lock(s,1)
  advance(a,36)
  assert.deepEqual([a.screen,a.index],['stage',5])
  s.edit(0)
  assert.equal(a.screen,'select')
  assert.deepEqual(a.picks,[[0,1],[4,5,6]])
  assert.deepEqual(s.cursor,[2,6])
  assert.equal(s.pointer,0)
  lock(s,0,7)
  advance(a,36)
  assert.deepEqual(a.picks,[[0,1,7],[4,5,6]])
  assert.deepEqual([a.screen,a.index],['stage',5])
})

test('an empty seat cannot erase a partner’s picks with an accidental Back',()=>{
  const a=draft(),s=a.selection
  lock(s,1)
  s.command('back',null,0)
  assert.equal(s.exiting,false)
  s.command('back','escape',0)
  assert.ok(s.exiting)
  s.command('right',null,1)
  assert.equal(s.exiting,false)
  s.command('leave')
  advance(a,180)
  assert.equal(s.exiting,false)
  s.command('leave')
  s.command('hover',6)
  assert.equal(a.screen,'select')
  assert.deepEqual(a.picks,[[],[4]])
  s.command('leave')
  assert.equal(a.screen,'home')
  assert.equal(a.cues.at(-1).type,'back')
})

test('Back leaves an empty local draft with one sound',()=>{
  const a=draft()
  a.selection.command('back')
  assert.equal(a.screen,'home')
  assert.deepEqual(a.cues,[{type:'back'}])
})

const rules=[0,99,1,0]
// Use the live reliable message serializer, validator and room handshake.
// Queue both players’ choices before delivery to simulate crossing packets.
function pair(){
  const wire=[]
  const peers=[0,1].map(side=>{
    const a=draft(side)
    const n=a.online=Object.assign(Object.create(Online.prototype),{
      a,side,other:1-side,bout:0,wins:[0,0],status:'paired',ready:[false,false]
    })
    n.link=new RoomLink(n,side?{}:null)
    n.link.paired=true
    n.link.peer={latency:{average:30},send(channel,data){wire.push({side,channel,data})}}
    return n
  })
  function flush(from){
    let sent=0
    while(wire.length){
      const i=wire.findIndex(m=>from===undefined||m.side===from)
      if(i<0)break
      assert.ok(++sent<64,'a peer is echoing messages indefinitely')
      const [{side,channel,data}]=wire.splice(i,1)
      assert.equal(channel,'reliable')
      peers[1-side].link.receive(channel,data)
    }
    return sent
  }
  for(const n of peers)n.publish()
  flush()
  return {peers,flush}
}

test('online assist previews can cross, change and cancel without occupying a confirmed slot',()=>{
  const {peers:[h,g],flush}=pair()
  const l=h.a.selection,r=g.a.selection
  l.command('ok')
  l.command('right')
  r.command('pick',2)
  r.command('left')
  flush()
  for(const n of [h,g]){
    assert.deepEqual(n.a.pending,[{id:0,slot:0},{id:2,slot:1}])
    assert.deepEqual(n.a.selection.cursor,[0,2])
    assert.equal(n.choices(),'[0,[],[],[0,99,1,0]]')
    assert.deepEqual(n.ready,[false,false])
  }
  l.command('ok')
  r.command('back')
  r.command('right')
  flush()
  for(const n of [h,g]){
    assert.deepEqual(n.a.pending,[null,null])
    assert.deepEqual(n.a.picks,[[0],[]])
    assert.equal(n.a.assists[0][0],'flare')
    assert.deepEqual(n.a.selection.cursor,[1,3])
    assert.equal(n.a.screen,'select')
  }
})

test('malformed online previews cannot change the arena, move a pending cursor, or add slots',()=>{
  const {peers:[h,g],flush}=pair()
  h.a.selection.command('ok')
  flush()
  for(const bad of [-1,3,1.5,'2',null,false]){
    g.message(['team',0,false,1,[],false,rules,3,bad])
  }
  for(const data of [
    ['team',0,false,1,[],false,rules,undefined,1],
    ['team',0,false,1,[[3,0]],false,rules,3,0],
    ['team',0,false,1,[[3,0],[2,1],[4,2]],false,rules,6,1],
    ['team',0,false,1,[[3,0],[2,1],[4,2]],true,rules,6,0],
    ['cursor',0,3]
  ])g.message(data)
  assert.equal(g.choices(),h.choices())
  assert.deepEqual(g.a.pending,[{id:0,slot:2},null])
  assert.deepEqual(g.a.selection.cursor,[0,4])
  assert.deepEqual(g.ready,[false,false])
  assert.equal(flush(),0)
})

test('remote hovers, locks and undos arrive in order, with no cursor echo or seat swapping',()=>{
  const {peers:[h,g],flush}=pair()
  const left=h.a.selection,right=g.a.selection
  left.command('hover',5,1)
  right.command('hover',3,0)
  right.command('hover',3,1)
  assert.deepEqual(left.cursor,[5,4])
  assert.deepEqual(right.cursor,[0,3])
  assert.equal(flush(),2)
  for(const s of [left,right])assert.deepEqual(s.cursor,[5,3])
  left.command('ok',null,1)
  right.command('ok',null,0)
  assert.equal(flush(),2)
  for(const n of [h,g]){
    assert.deepEqual(n.a.pending,[{id:5,slot:0},{id:3,slot:1}])
    assert.deepEqual(n.a.picks,[[],[]])
  }
  left.command('ok',null,1)
  right.command('ok',null,0)
  right.command('pick',3)
  assert.equal(flush(),3)
  for(const n of [h,g]){
    assert.deepEqual(n.a.picks,[[5],[3]])
    assert.deepEqual(n.a.selection.cursor,[6,3])
    assert.equal(n.a.index,n.a.selection.cursor[n.side])
    const voices=n.a.cues.filter(e=>e.type==='pick')
    assert.equal(voices.length,2)
    assert.equal(voices[0].id,n.a.picks[n.side][0])
    assert.equal(voices[1].id,undefined,'remote locks must not interrupt the local character voice')
  }
  left.command('hover',7)
  lock(left,0,7)
  left.command('undo')
  right.command('undo')
  assert.equal(flush(),5)
  for(const n of [h,g]){
    assert.deepEqual(n.a.picks,[[5],[]])
    assert.deepEqual(n.a.selection.cursor,[7,3])
  }
})

test('late or malformed cursor and lineup messages cannot change either seat',()=>{
  const {peers:[h,g],flush}=pair()
  lock(h.a.selection)
  lock(g.a.selection)
  flush()
  const before=h.choices()
  for(const cursor of [-1,8,1.2,'0',null,false]){
    h.message(['cursor',0,cursor])
    h.message(['team',0,false,1,[[6,1]],false,rules,cursor])
  }
  for(const data of [
    ['cursor',1,3],['team',1,false,0,[],false,rules,1],
    ['team',0,true,0,[],false,rules,1],['team',0,false,0,[[7,0]],true,rules,1],
    ['team',0,false,0,[[2,0],[2,1]],false,rules,1],['team',0,false,0,[[2,4]],false,rules,1]
  ])h.message(data)
  assert.equal(h.choices(),before)
  assert.deepEqual(h.a.selection.cursor,[1,5])
  assert.equal(flush(),0)
  // Snapshots without a cursor can still restore every slot.
  h.message(['team',0,false,0,[[4,0],[5,0]],false,rules])
  assert.deepEqual(h.a.selection.cursor,[1,6])
  h.message(['team',0,false,0,[[4,0],[5,0],[0,2]],false,rules])
  h.message(['cursor',0,2])
  assert.deepEqual(h.a.selection.cursor,[1,0])
  assert.equal(h.a.assists[1][0],fighters[0].assists[2])
  assert.equal(h.a.assists[0][0],fighters[0].assist)
})

function fill(peers,flush){
  for(const n of peers)for(let i=n.a.picks[n.side].length;i<3;i++)lock(n.a.selection)
  flush()
}
test('an undo crosses a late ready vote and reopens the draft even after one peer entered the room',()=>{
  for(const first of [0,1]){
    const {peers,flush}=pair()
    fill(peers,flush)
    const fast=peers[first],slow=peers[1-first]
    advance(fast.a,36)
    advance(slow.a,35)
    assert.equal(fast.a.screen,'room')
    assert.equal(slow.a.screen,'select')
    fast.command('ok')
    slow.a.selection.command('back')
    flush()
    for(const n of peers){
      assert.equal(n.a.screen,'select')
      assert.deepEqual(n.ready,[false,false])
      assert.equal(n.a.picks[first].length,3)
      assert.equal(n.a.picks[1-first].length,2)
      advance(n.a,60)
      assert.equal(n.a.screen,'select')
    }
    lock(slow.a.selection,slow.side,7)
    flush()
    for(const n of peers){
      advance(n.a,36)
      assert.equal(n.a.screen,'room')
      assert.equal(n.a.picks[1-first][2],7)
    }
    assert.equal(fast.choices(),slow.choices())
  }
})

test('editing a team interrupts a remote move preview, and both players may change their last slot',()=>{
  const {peers,flush}=pair(),[h,g]=peers
  fill(peers,flush)
  for(const n of peers)advance(n.a,36)
  h.command('right')
  flush()
  g.a.go('preview')
  g.a.preview={}
  h.command('choice',1)
  flush()
  assert.equal(g.a.preview,null)
  assert.equal(g.a.screen,'select')
  assert.deepEqual(g.a.picks,[[0,1],[4,5,6]])
  g.a.selection.command('undo')
  lock(h.a.selection,0,7)
  lock(g.a.selection,1,2)
  flush()
  for(const n of peers){
    assert.deepEqual(n.a.picks,[[0,1,7],[4,5,2]])
    assert.deepEqual(n.a.selection.cursor,[7,2])
    advance(n.a,36)
    assert.equal(n.a.screen,'room')
    assert.equal(n.a.arena,1)
  }
})

// Run the final knockout frame through Rollback and the actual end checks.
// No animation frame is delivered between a final check and the next packet.
function knockout(n,winner=0){
  n.a.go('fight')
  for(const g of [n.net.game,n.net.confirmed])Object.assign(g,{intro:0,ko:1,winner})
  assert.ok(n.net.advance(0))
  assert.ok(n.finished)
  assert.equal(n.a.screen,'fight')
}

test('ready and rematch preserve identical ordered teams, assists and stage across both games',()=>{
  const {peers,flush}=pair(),[h,g]=peers
  g.a.selection.command('ok')
  g.a.selection.command('assist',5)
  fill(peers,flush)
  for(const n of peers)advance(n.a,36)
  h.command('right')
  g.command('assists')
  g.command('loadout',9)
  assert.equal(g.a.screen,'room')
  flush()
  assert.equal(h.choices(),g.choices())
  const lineup=h.choices()
  let previous
  for(const bout of [1,2]){
    h.command('ok')
    g.command('ok')
    flush()
    for(const n of peers){
      assert.equal(n.a.screen,'versus')
      assert.equal(n.bout,bout)
      assert.equal(n.choices(),lineup)
      assert.equal(n.a.game.stage,1)
      assert.equal(n.a.game.point(1).assist,fighters[4].assists[2])
      assert.deepEqual(n.a.game.teams.map(t=>t.units.map(f=>f.id)),n.a.picks)
      if(previous){
        n.message(previous)
        n.message(['room',bout-1])
        assert.equal(n.a.screen,'versus')
        assert.equal(n.endAgreed,false)
      }
      knockout(n)
    }
    flush()
    previous=['check',bout,h.a.game.tick,Riot.checksum(h.a.game),true]
    for(const n of peers){
      assert.equal(n.a.screen,'result')
      assert.deepEqual(n.wins,[bout,0])
    }
    assert.deepEqual(h.a.game,g.a.game)
    g.message(['team',bout,true,1,[[3,0],[1,0],[2,0]],true,rules,0])
    assert.equal(g.choices(),lineup)
    assert.deepEqual(g.ready,[false,false])
  }
  h.command('ok')
  g.command('back')
  flush()
  h.command('choice',1)
  flush()
  for(const n of peers){
    n.message(['cursor',1,7])
    n.message(['team',1,false,1,[],false,rules,7])
    assert.equal(n.a.screen,'select')
    assert.deepEqual(n.a.picks,[[0,1],[4,5,6]])
    assert.deepEqual(n.a.selection.cursor,[2,6])
    assert.deepEqual(n.ready,[false,false])
  }
})

test('a room return and edit sent right after the final agreed frame reach a paused peer',()=>{
  for(const first of [0,1]){
    const {peers,flush}=pair()
    fill(peers,flush)
    for(const n of peers){advance(n.a,36);n.command('ok')}
    flush()
    const fast=peers[first],slow=peers[1-first]
    for(const n of peers)knockout(n)
    flush(slow.side)
    assert.equal(fast.a.screen,'result')
    assert.equal(slow.a.screen,'fight')
    fast.command('back')
    fast.command('choice',1)
    flush()
    for(const n of peers){
      assert.equal(n.a.screen,'select')
      assert.equal(n.a.picks[first].length,2)
      assert.equal(n.a.picks[1-first].length,3)
      assert.deepEqual(n.wins,[1,0])
      assert.deepEqual(n.ready,[false,false])
    }
  }
})

test('a final check arriving first waits for the local knockout, then keeps a fast rematch vote',()=>{
  for(const first of [0,1]){
    const {peers,flush}=pair()
    fill(peers,flush)
    for(const n of peers){advance(n.a,36);n.command('ok')}
    flush()
    const early=peers[first],late=peers[1-first]
    knockout(early)
    flush(early.side)
    assert.equal(late.finished,false)
    assert.equal(late.endAgreed,false)
    assert.deepEqual(late.wins,[0,0])
    knockout(late)
    assert.equal(late.endAgreed,true)
    late.update()
    assert.equal(late.a.screen,'result')
    late.command('ok')
    flush()
    assert.equal(early.a.screen,'result')
    assert.equal(early.ready[late.side],true)
    early.command('ok')
    flush()
    for(const n of peers){
      assert.equal(n.a.screen,'versus')
      assert.equal(n.bout,2)
      assert.deepEqual(n.wins,[1,0])
      assert.equal(n.endAgreed,false)
    }
  }
})

test('a peer cannot force a win or a rematch before local confirmation or after a mismatch',()=>{
  const {peers,flush}=pair()
  fill(peers,flush)
  for(const n of peers){advance(n.a,36);n.command('ok')}
  flush()
  function premature(n){
    n.message(['room',1])
    n.message(['team',1,true,0,n.team(n.other),true,rules])
    assert.equal(n.a.screen,'fight')
    assert.deepEqual(n.wins,[0,0])
    assert.deepEqual(n.ready,[false,false])
  }
  for(const n of peers){knockout(n,n.side);premature(n)}
  flush()
  for(const n of peers){
    assert.ok(n.desync)
    assert.equal(n.endAgreed,false)
    premature(n)
  }
})

test('first-to sets count wins, keep draws neutral and start the next set with the same rules',()=>{
  for(const returnToRoom of [false,true]){
    const {peers,flush}=pair(),[h,g]=peers
    fill(peers,flush)
    for(const n of peers)advance(n.a,36)
    h.applyRules({seconds:0,meter:5,target:2});flush()
    const choices=h.choices()
    for(const [winner,wins] of [[1,[0,1]],[-1,[0,1]],[0,[1,1]],[1,[1,2]]]){
      for(const n of peers)n.command('ok')
      flush()
      for(const n of peers){
        assert.equal(n.a.screen,'versus')
        assert.equal(n.a.game.clock,-1)
        assert.equal(n.a.game.teams[1].meter,5)
        knockout(n,winner)
      }
      flush()
      for(const n of peers){
        assert.deepEqual(n.wins,wins)
        assert.equal(n.resultItems()[0],wins[1]===2?'New set':'Rematch')
      }
    }
    h.command('ok')
    assert.equal(h.resultItems()[0],'Cancel new set')
    g.command(returnToRoom?'back':'ok')
    flush()
    for(const n of peers){
      assert.equal(n.a.screen,returnToRoom?'room':'versus')
      assert.deepEqual(n.wins,[0,0])
      assert.equal(n.setComplete,false)
      assert.equal(n.choices(),choices)
    }
  }
})
