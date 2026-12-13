const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','bot'])require('../src/'+file+'.js')
const {B,Match,Bot,moves,pose}=Riot
function match(i=0,dist=63){
  const m=new Match({skip:true,p1:[i,(i+1)%8,(i+2)%8]})
  m.point(0).x=m.point(1).x-dist
  return m
}
function play(m,frames,one={},two={}){
  for(let i=0;i<frames;i++)m.step(one[i]||0,two[i]||0)
}
test('jab to launcher, jump cancel, air series and spike work for all eight leads',()=>{
  for(let i=0;i<8;i++){
    const m=match(i,73)
    play(m,92,{1:B.lp,9:B.lk,19:B.down|B.hp,34:B.up,39:B.lp,48:B.lk,57:B.hp,68:B.hk})
    assert.equal(m.teams[0].best,7,m.point(0).def.name)
    assert.ok(m.point(1).fall||m.point(1).down)
    assert.ok(m.point(0).y>0)
  }
})
test('normal cancels require contact and obey the chain order',()=>{
  const m=match(0,185)
  play(m,9,{0:B.lp,4:B.hp})
  assert.equal(m.point(0).action.m.id,'lp')
  const n=match()
  play(n,19,{0:B.hp,10:B.lk})
  assert.equal(n.point(0).action.m.id,'hp')
})
test('a buffered attack during the impact freeze comes out on frame one',()=>{
  const m=match()
  play(m,8,{0:B.lp,4:B.lk})
  assert.equal(m.point(0).action.m.id,'lk')
  assert.equal(m.point(0).action.t,1)
})
test('guard, low guard, push block and throw',()=>{
  for(const [move,guard,hit] of [[B.hp,B.right,false],[B.down|B.hk,B.right,true],
    [B.down|B.hk,B.down|B.right,false],[B.grab,B.right,true]]){
    const m=match(0,54)
    for(let n=0;n<16;n++)m.step(!n?move:0,guard)
    assert.equal(m.point(1).hp<m.point(1).def.hp,hit)
  }
  const m=match()
  for(let i=0;i<14;i++)m.step(i===0?B.lp:0,B.right|(i===5?B.dash:0))
  assert.equal(m.teams[1].call,'Push block!')
})
test('quarter circles, double tap dash, super jump, double jump and air dash',()=>{
  const m=match()
  play(m,4,{0:B.down,1:B.down|B.right,2:B.right|B.lp})
  assert.equal(m.point(0).action.m.id,'flare')
  const n=match(0,240)
  play(n,4,{0:B.right,2:B.right});assert.ok(n.point(0).dash)
  play(n,16);play(n,5,{0:B.down,3:B.up})
  assert.ok(n.point(0).vy>12)
  play(n,4,{2:B.up});assert.equal(n.point(0).jumps,1)
  const v=match(7,240);play(v,12,{0:B.up,7:B.up});assert.equal(v.point(0).jumps,2)
  play(n,2,{1:B.dash});assert.equal(n.point(0).airdash,1)
})
test('all 32 skills connect or deflect, all eight supers hit and spend meter',()=>{
  for(let i=0;i<8;i++){
    for(const b of [B.skill,B.right|B.skill,B.down|B.skill,B.left|B.skill,B.hyper,B.hyper|B.down]){
      const m=match(i)
      m.teams[0].meter=5;m.step(b,0)
      const move=m.teams[0].lastMove
      const key=[B.skill,B.right|B.skill,B.down|B.skill,B.left|B.skill].indexOf(b)
      const def=m.point(0).def
      assert.equal(move.id,key>=0?def.skills[key]:b===B.hyper?def.hyper:'trinity')
      if(move.cost)assert.equal(m.teams[0].meter,5-move.cost)
      play(m,190,{},move.counter?{1:B.hp}:{})
      const hits=move.id==='trinity'?m.teams[0].units.reduce((sum,u)=>sum+moves[u.def.hyper].hits,0):move.volley||move.hits
      assert.equal(m.teams[0].best,hits,move.name)
      assert.ok(!m.shots.length)
    }
  }
})
test('assists leave, get a cooldown, can tag and regenerate bench health',()=>{
  const m=match()
  m.step(B.a2,0);assert.equal(m.teams[0].units[2].role,'assist')
  play(m,115)
  assert.ok(m.teams[0].units[2].cool>0)
  assert.equal(m.teams[0].units[2].role,'bench')
  const prev=m.point(0);prev.hp=500
  m.step(B.down|B.a1,0)
  assert.equal(m.point(0).id,1)
  play(m,30);assert.ok(prev.hp>500)
})
test('a relay spends the second bar and switches the lead',()=>{
  const m=match()
  m.teams[0].meter=2
  play(m,49,{0:B.hyper,46:B.down|B.a1})
  assert.equal(m.point(0).id,1)
  assert.equal(m.teams[0].meter,0)
  assert.equal(m.cinema.m.id,'zero')
})
test('timer decides the match by overall remaining team health',()=>{
  const m=match()
  m.point(1).hp-=100;m.clock=1
  play(m,153);assert.equal(m.done,true);assert.equal(m.winner,0)
})
test('KO brings in a live teammate and the final KO ends the match',()=>{
  const m=match()
  for(let i=0;i<3;i++){
    const f=m.point(1)
    assert.ok(f.hp>0)
    f.hp=1;m.point(0).x=430;f.x=490
    m.step(B.hp,0);play(m,i===2?160:130)
  }
  assert.ok(m.done);assert.equal(m.winner,0)
})
test('seeded 3v3 CPU bouts end and preserve invariants',()=>{
  for(let i=0;i<10;i++){
    const m=new Match({seed:40+i,p1:[i%8,(i+1)%8,(i+2)%8],p2:[(i+4)%8,(i+5)%8,(i+6)%8]})
    const bots=[new Bot(0,i%3),new Bot(1,i%3)]
    for(let j=0;j<14000&&!m.done;j++){
      m.step(...bots.map(b=>b.input(m)))
      for(const t of m.teams){
        assert.ok(t.meter>=0&&t.meter<=5)
        assert.equal(t.units.filter(f=>f.role==='point').length,1)
        for(const f of t.units){
          const sprite=pose(f,m)
          assert.ok(Number.isInteger(sprite)&&sprite>=0&&sprite<Riot.walkFirst+Riot.walkCount)
          assert.ok(Number.isFinite(f.x+f.y)&&f.y>=0&&f.hp>=0&&f.hp<=f.def.hp)
        }
      }
    }
    assert.ok(m.done)
  }
})

test('the five guided combos work in all 64 matchups each',()=>{
  const combos=[
    {1:B.lp,9:B.lk,19:B.hp,37:B.hk},
    {1:B.down|B.lk,15:B.hp,32:B.hk},
    {1:B.lp,9:B.lk,19:B.hp,33:B.hyper},
    {1:B.lp,9:B.lk,19:B.down|B.hp,34:B.up,39:B.lp,48:B.lk,57:B.hp,68:B.hk},
    {1:B.lp,9:B.lk,19:B.down|B.hp,34:B.up,39:B.lp,48:B.lk,57:B.hp,68:B.hyper}
  ]
  for(let p=0;p<8;p++)for(let q=0;q<8;q++){
    for(let i=0;i<combos.length;i++){
      const m=new Match({training:true,p1:[p,1,2],p2:[q,2,1]})
      m.point(0).x=440;m.point(1).x=520
      play(m,200,combos[i])
      const t=m.teams[0]
      assert.ok(t.best>=[4,3,4,7,7][i],[p,q,i,t.best].join(', '))
    }
  }
})
test('all command normals connect at point blank',()=>{
  for(let i=0;i<8;i++){
    const m=match(i)
    play(m,44,{0:B.right|B.hp})
    assert.equal(m.teams[0].lastMove.id,'cmd'+i)
    assert.equal(m.teams[0].best,moves['cmd'+i].hits)
  }
})
test('simultaneous throws break without dealing damage',()=>{
  const m=match()
  play(m,10,{0:B.grab},{0:B.grab})
  assert.equal(m.teams[1].call,'Throw break!')
  for(const t of m.teams)assert.equal(t.units[0].hp,t.units[0].def.hp)
})
test('sky throw connects only on another airborne fighter',()=>{
  for(const both of [true,false]){
    const m=match()
    play(m,25,{0:B.up,8:B.grab},both?{0:B.up}:{})
    assert.equal(m.teams[0].lastMove.id,'airgrab')
    assert.equal(m.teams[0].best,both?1:0)
  }
})
test('a KO during assist clears the runway for the surviving teammate',()=>{
  const m=match()
  m.teams[1].units[1].hp=m.teams[1].units[1].red=1
  play(m,200,{3:B.hyper},{0:B.a1})
  assert.equal(m.teams[1].units[1].hp,0)
  assert.equal(m.teams[1].units[1].role,'bench')
  m.step(0,B.down|B.a2)
  assert.equal(m.point(1).id,5)
})
test('snapback uses one bar, forces a different point and strips recoverable health',()=>{
  const m=match()
  const old=m.point(1)
  m.step(B.a1|B.a2,0)
  assert.equal(m.teams[0].meter,0)
  play(m,15)
  assert.notEqual(m.point(1),old)
  assert.equal(old.red,old.hp)
  assert.ok(m.teams[1].tagLock)
})
test('burst spends two bars to escape hit stun',()=>{
  for(const enough of [false,true]){
    const m=match()
    m.teams[1].meter=enough?3:1
    play(m,10,{0:B.lp},{5:B.a1|B.a2})
    assert.equal(m.teams[1].call==='Burst!',enough)
    assert.equal(m.point(1).stun===0,enough)
    assert.ok(m.teams[1].meter>1&&m.teams[1].meter<1.2)
  }
})
test('a rush cancel lets light attacks restart after a heavy',()=>{
  const m=match()
  play(m,22,{0:B.hp,9:B.dash,16:B.lp})
  assert.equal(m.teams[0].call,'Rush cancel!')
  assert.equal(m.teams[0].best,2)
  assert.ok(m.teams[0].resetUsed)
})
test('a head-on projectile clash clears both projectiles',()=>{
  const m=new Match({skip:true,p2:[0,6,5]})
  play(m,40,{0:B.skill},{0:B.skill})
  assert.equal(m.shots.length,0)
  assert.equal(m.teams[1].best+m.teams[0].best,0)
})

test('each of 24 selectable assist moves comes out, connects and survives the cooldown',()=>{
  for(const f of Riot.fighters)for(const choice of f.assists){
    const assists=[{[f.id]:choice}]
    const m=new Match({p1:[(f.id+1)%8,f.id,(f.id+2)%8],p2:[2,4,6],skip:true,assists})
    m.point(0).x=444;m.point(1).x=517
    m.step(B.a1)
    const partner=m.teams[0].units[1]
    assert.ok(partner.enter>0)
    play(m,partner.enter)
    assert.equal(partner.action.m.id,choice)
    play(m,280)
    assert.ok(m.teams[0].best>0,choice)
    assert.equal(partner.role,'bench')
    assert.equal(partner.cool,0)
    assert.equal(partner.assist,choice)
  }
})

test('both quarter circles accept a short gap and reject stray directions or a stale crouch',()=>{
  const normal=match()
  play(normal,11,{0:B.down,10:B.right|B.hp})
  assert.equal(normal.teams[0].lastMove.id,'cmd0')
  const turn=match()
  play(turn,5,{0:B.down,1:B.left,3:B.right|B.lp})
  assert.equal(turn.teams[0].lastMove.id,'lp')
  for(const [dir,button,id] of [[B.right,B.hp,'flare'],[B.right,B.lk,'burn'],[B.left,B.lp,'rise'],[B.left,B.hk,'recoil']]){
    const m=match()
    play(m,6,{0:B.down,1:B.down|dir,4:dir|button})
    assert.equal(m.teams[0].lastMove.id,id)
  }
})
