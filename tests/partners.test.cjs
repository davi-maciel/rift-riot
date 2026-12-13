const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine'])require('../src/'+file+'.js')
const {Match,moves,fighters,B,active,attackbox}=Riot
const out=(g,f)=>Math.abs(f.x-g.camera.x)>320/g.camera.zoom+146*f.def.scale

test('all 336 orders release their own signatures with independent ranges, timing and contact',()=>{
  let checked=0
  for(const a of fighters)for(const b of fighters)for(const c of fighters){
    if(new Set([a,b,c]).size<3)continue
    const roster=[a,b,c],ids=roster.map(f=>f.id),g=new Match({skip:true,p1:ids})
    g.point(0).x=430;g.point(1).x=505
    const t=g.teams[0],victim=g.point(1)
    t.meter=5;g.step(B.down|B.hyper)
    assert.equal(t.meter,2)
    assert.equal(g.cinema.m.id,'trinity')
    assert.equal(g.cast().length,4)
    const actions=t.units.map(u=>u.action),signatures=roster.map(f=>f.hyper)
    assert.deepEqual(actions.map(a=>a.m.id),signatures)
    assert.equal(new Set(actions.map(a=>a.contacts)).size,3)
    const releases=[],hits=new Set()
    for(let tick=0;tick<256;tick++){
      g.step()
      for(const e of g.sounds){
        if(e.type==='technique')releases.push([e.id,e.move,g.frame])
        if(e.hit)hits.add(e.move)
      }
    }
    assert.deepEqual(releases.map(e=>e.slice(0,2)),roster.map(f=>[f.id,f.hyper]))
    assert.ok(releases.every((e,i)=>!i||e[2]>releases[i-1][2]))
    assert.deepEqual(hits,new Set(signatures))
    assert.deepEqual(t.route,['trinity'])
    for(const action of actions)assert.equal(action.contacts.get(victim)?.count,action.m.hits,ids.join(','))
    assert.equal(t.best,signatures.reduce((n,k)=>n+moves[k].hits,0))
    assert.ok(t.units.slice(1).every(u=>u.role==='bench'))
    checked++
  }
  assert.equal(checked,336)
})

test('a point-blank piston flurry can miss at long range while a beam reaches',()=>{
  const g=new Match({skip:true,p1:[2,0,6]})
  g.point(0).x=220;g.point(1).x=740;g.teams[0].meter=3
  g.step(B.down|B.hyper)
  const [brass,kairo]=g.teams[0].units.map(f=>f.action)
  while(!active(kairo))g.step()
  assert.ok(attackbox(g.point(0)).w<100)
  assert.equal(brass.confirmed,false)
  assert.equal(kairo.confirmed,true)
})

test('two survivors spend two bars, one survivor uses their solo hyper and a short meter stays intact',()=>{
  for(const live of [1,2,3]){
    for(const available of [live-1,live]){
      const g=new Match({skip:true}),t=g.teams[0]
      for(const u of t.units.slice(live))u.hp=u.red=0
      t.meter=available
      g.step(B.down|B.hyper)
      assert.equal(t.meter,available<live?available:0)
      assert.equal(t.units.filter(f=>f.action).length,available<live?0:live)
    }
  }
})

test('assists start and end outside each live viewport, skip the wall clamp, and only attack after landing',()=>{
  for(const side of [0,1])for(const edge of [140,480,820])for(const flip of [1,-1])for(const zoom of [1,2/3]){
    const g=new Match({skip:true}),t=g.teams[side],f=g.point(side),u=t.units[1]
    const dir=(1-2*side)*flip
    f.x=edge-70*dir;g.point(1-side).x=edge+70*dir
    for(let i=0;i<120;i++)g.step()
    if(zoom<1){
      f.y=237;f.vy=-1;g.camera.zoom=zoom;g.camera.x=480
    }
    g.step(side?0:B.a1,side?B.a1:0)
    assert.equal(u.role,'assist')
    assert.ok(out(g,u))
    assert.equal(Math.sign(g.camera.x-u.x),dir)
    const path=u.flight,positions=[]
    while(u.flight){
      assert.equal(u.action,null);assert.ok(u.inv)
      positions.push(u.x)
      g.step()
    }
    assert.ok(positions.length>=10&&positions.length<30)
    assert.ok(positions.every((x,i)=>!i||(x-positions[i-1])*dir>0))
    assert.equal(u.x,path.to);assert.equal(u.y,0)
    assert.equal(u.action.m.id,u.assist)
    let hidden=false
    for(let i=0;i<190&&u.role!=='bench';i++){
      g.step()
      if(u.role==='exit'&&Math.abs(u.x-g.camera.x)>320/g.camera.zoom+65)hidden=true
    }
    assert.ok(hidden);assert.ok(out(g,u));assert.equal(u.role,'bench')
  }
})

test('all three supers can land with room for each fighter at either wall, facing either way',()=>{
  const choices=fighters.map(f=>f.id)
  for(const x of [35,853])for(const mirror of [false,true]){
    for(const i of choices)for(const j of choices)for(const k of choices){
      if(i===j||j===k||i===k)continue
      const team=[i,j,k],g=new Match({p1:team,skip:true})
      g.point(0).x=mirror?960-x:x;g.point(1).x=g.point(0).x+(mirror?-75:75)
      g.camera.x=g.camera.track=g.point(0).x<480?320:640
      const t=g.teams[0],target=g.point(1)
      t.meter=3;g.step();g.step(B.down|B.a1|B.a2)
      const attacks=t.units.map(u=>u.action)
      for(let n=0;n<260&&g.frame<114;n++){
        g.step()
        if(g.frame===42){
          for(const u of t.units){
            assert.ok(Math.abs(u.x-g.camera.x)<=320/g.camera.zoom)
            for(const v of t.units){
              if(u===v)continue
              assert.ok(Math.abs(u.x-v.x)>39||Math.abs(u.y-v.y)>52,team+' crowded')
            }
          }
        }
      }
      for(const action of attacks)assert.equal(action.contacts.get(target)?.count,action.m.hits,team.join(','))
    }
  }
})
