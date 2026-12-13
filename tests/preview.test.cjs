const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
require('../src/preview.js')
const {fighters,moves,MovePreview,guideMoves,renderCast,B}=Riot

const total=ids=>ids.reduce((n,id)=>n+moves[fighters[id].hyper].hits,0)
test('All 56 guide examples perform the displayed move through live controls and loop after recovery',()=>{
  const skills=new Set()
  for(const f of fighters)for(const [row,{move:m,buttons}] of guideMoves[f.id].entries()){
    const v=new MovePreview(f.id,row)
    const g=v.game,t=g.teams[0],hits=[]
    assert.equal(v.entry.buttons,buttons)
    if(row>0&&row<5)skills.add(m.id)
    while(g.tick<330&&v.hold<38){
      for(const cue of v.step())if(cue.hit)hits.push(cue.move)
      if(g.tick===16){
        assert.equal(t.buttons,buttons)
        assert.equal(t.lastMove.id,m.id)
      }
    }
    const n=row===6?total(v.team):m.returning?2:m.volley||m.hits
    assert.equal(hits.length,n,m.name)
    assert.equal(t.best,n,m.name)
    assert.deepEqual([...new Set(hits)],row===6?v.team.map(id=>fighters[id].hyper):[m.id])
    assert.ok(v.damage>0&&v.damage<g.point(1).def.hp,m.name)
    assert.equal(v.hold,38)
    assert.equal(g.cast().length,2)
    assert.ok(!g.shots.length&&!g.cinema&&!g.point(0).action&&!g.point(1).stun)
    v.step()
    assert.notEqual(v.game,g)
    assert.deepEqual([v.looped,v.damage,v.game.tick,v.game.teams[0].best],[true,0,1,0])
  }
  assert.equal(skills.size,32)
})

test('Team previews follow the picked order, keeping the viewed fighter in front',()=>{
  assert.deepEqual(new MovePreview(6,6,[2]).team,[6,2,7])
  assert.deepEqual(new MovePreview(4,6,[1,7,4]).team,[4,1,7])
  const ids=fighters.map(f=>f.id)
  let count=0
  for(const i of ids)for(const j of ids)for(const k of ids){
    const lineup=[i,j,k]
    if(new Set(lineup).size<3)continue
    const v=new MovePreview(i,6,lineup)
    const cast=[...v.team,...v.config.p2]
    assert.deepEqual(v.team,lineup)
    assert.equal(new Set(cast).size,6)
    for(let n=0;n<260&&!v.hold;n++)v.step()
    assert.equal(v.game.teams[0].best,total(lineup),lineup.join(' '))
    count++
  }
  assert.equal(count,336)
})

test('Ghost step and Phase shift leave their own effect at the departure point',()=>{
  for(const [id,kind] of [[1,'frost'],[6,'phase']]){
    const v=new MovePreview(id,4),g=v.game,x=g.point(0).x
    while(g.tick<40&&!g.fx.some(e=>e.kind===kind))v.step()
    assert.equal(g.fx.find(e=>e.kind===kind)?.x,x)
    assert.ok(x<g.point(1).x&&g.point(0).x>g.point(1).x)
    assert.ok(!g.fx.some(e=>e.kind==='burst'))
  }
})

test('Ground, air and command throws carry a rival over the shoulder without changing collision state',()=>{
  for(const id of [2,4])for(const side of [0,1])for(const move of ['airgrab','grab',fighters[id].skills[3]]){
    const g=new Riot.Match({p1:[id,1,3],p2:[id,5,6],skip:true})
    g.point(0).x=451;g.point(1).x=509
    const control=b=>g.step(side?0:b,side?b:0)
    if(move==='airgrab')g.point(0).y=g.point(1).y=100
    control(move.endsWith('grab')?B.grab:(side?B.right:B.left)|B.skill)
    const f=g.point(side),v=g.point(1-side)
    while(!g.freeze&&g.tick<20)control(0)
    assert.equal(f.action?.m.id,move)
    const grip=f.action.toss,end=[v.x,v.y]
    const arc=[]
    do{
      const b=renderCast(g).find(u=>u.side===v.side)
      arc.push([b.x,b.y])
      assert.deepEqual([v.x,v.y],end)
      control(0)
    }while(g.freeze)
    assert.deepEqual(arc[0],[grip.x,grip.y])
    assert.ok(arc[3][1]-end[1]>45)
    assert.ok(Math.abs(arc.at(-1)[0]-end[0])<8)
    assert.deepEqual(renderCast(g),g.cast())
  }
})
