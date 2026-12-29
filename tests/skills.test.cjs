const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','preview','skills','technique','moveset'])require('../src/'+file+'.js')
const {B,Match,MovePreview,fighters,moves,heavies,skillPose,movePose,renderCast}=Riot

function duel(id){
  const g=new Match({skip:true,p1:[id],p2:[id]})
  const f=g.point(0),o=g.point(1)
  f.x=80;o.x=880
  return {g,f,o}
}

function play(id,row,heavy,probe){
  const preview=new MovePreview(id,row+1,[],heavy),g=preview.game
  for(let i=0;i<360&&!preview.hold;i++){
    preview.step()
    const f=renderCast(g).find(u=>u.side===0&&u.role==='point')
    if(!f.action)continue
    assert.equal(f.action.m.id,f.def.skills[row])
    assert.equal(!!f.action.m.heavy,heavy)
    const pose=skillPose(f,g)
    assert(Number.isInteger(pose),f.action.m.id)
    assert.equal(movePose(f,g),pose,f.action.m.id)
    probe(f,g,pose)
  }
  assert(preview.hold&&preview.damage>0,preview.entry.move.name)
}

test('all 64 special input sequences animate and the eight drawings per skill are reachable',()=>{
  for(const def of fighters)for(let row=0;row<4;row++){
    const key=def.skills[row],used=new Set(),base=241+row*8
    for(const heavy of [false,true]){
      const m=(heavy?heavies:moves)[key],frames=[]
      play(def.id,row,heavy,(f,g,pose)=>{
        used.add(pose)
        const a=f.action
        const same=frames.at(-1)
        if(same?.clock===g.frame&&!a.toss)assert.equal(pose,same.pose,key)
        frames.push({clock:g.frame,pose})
      })
      const {g,f,o}=duel(def.id)
      // A warp can close the full arena width. Make every whiff test
      // immune to hits so the clock advances without any frozen ticks.
      o.inv=256
      g.start(f,m)
      const holds=[]
      let previous
      for(let t=1;t<m.total;t++){
        g.step()
        const pose=skillPose(f,g)
        used.add(pose)
        assert.equal(f.action.t,t,key)
        assert(Number.isInteger(pose),key)
        if(pose===previous)holds[holds.length-1]++
        else holds.push(1)
        previous=pose
      }
      assert(holds.length>=7,key)
      assert(Math.max(...holds)<=7,key+' '+holds.join(','))
      g.step()
      assert.equal(skillPose(f,g),null,key)
    }
    for(let i=0;i<8;i++)assert(used.has(base+i),key+' missing '+(base+i))
  }
})

test('projectile poses coincide with actual launches including Spirit Bloom’s entire volley',()=>{
  for(const def of fighters)for(const heavy of [false,true]){
    const m=(heavy?heavies:moves)[def.skills[0]]
    const {g,f}=duel(def.id)
    const launches=[],poses=[]
    g.start(f,m)
    while(f.action){
      g.step()
      const launched=g.shots.some(s=>s.f===f&&s.age===1)
      if(!launched)continue
      const pose=skillPose(f,g)
      launches.push(f.action.t)
      poses.push(pose)
      assert.notEqual(pose,skillPose({...f,action:{...f.action,t:f.action.t-1}},g),m.id)
    }
    assert.deepEqual(launches,Array.from({length:m.volley||1},(_,i)=>m.start+i*m.interval),m.id)
    assert.equal(new Set(poses).size,launches.length,m.id)
  }
})

test('the thrower follows the seven-tick arc through the side switch and misses without a toss',()=>{
  for(const id of [2,4])for(const heavy of [false,true]){
    const grip=[]
    play(id,3,heavy,(f,g,pose)=>{
      if(f.grip)grip.push({pose,dir:f.dir})
    })
    assert.equal(grip.length,7)
    assert.equal(grip[0].dir,-grip.at(-1).dir)
    assert(new Set(grip.map(p=>p.pose)).size>=3)
    const {g,f}=duel(id)
    const m=(heavy?heavies:moves)[f.def.skills[3]]
    const whiff=new Set()
    g.start(f,m)
    while(f.action){
      g.step()
      if(f.action)whiff.add(skillPose(f,g))
    }
    assert(grip.some(p=>!whiff.has(p.pose)),m.id)
  }
})

test('Sacred Mirror changes from waiting to release on the reversal tick',()=>{
  for(const heavy of [false,true]){
    let reflected=false
    play(5,3,heavy,(f,g,pose)=>{
      const a=f.action
      if(!a.reversal||reflected)return
      reflected=true
      assert.equal(a.t,a.m.start)
      assert.notEqual(pose,skillPose({...f,action:{...a,reversal:false}},g))
    })
    assert(reflected)
  }
})

test('leaps catch the ground on landing, including the longer heavy arcs',()=>{
  for(const [id,key,landing] of [[3,'flip',271],[4,'fang',253],[7,'zip',271]]){
    for(const m of [moves[key],heavies[key]]){
      const {g,f,o}=duel(id)
      o.inv=256
      g.start(f,m)
      for(let t=1;t<m.total;t++){
        g.step()
        const pose=skillPose(f,g)
        if(f.y)assert.notEqual(pose,landing,key)
        if(f.motion.land===g.frame)assert.equal(pose,landing,key)
      }
      assert(f.motion.land>0,key)
    }
  }
})

test('an airborne uppercut starts with a tuck and meets the grounded version on launch',()=>{
  for(const [id,key] of [[0,'rise'],[3,'wheel'],[5,'bloom'],[7,'storm']]){
    for(const m of [moves[key],heavies[key]]){
      const {g,f,o}=duel(id)
      o.inv=256
      g.step(B.up)
      for(let i=0;i<7;i++)g.step()
      g.start(f,m)
      for(let t=1;t<m.total;t++){
        g.step()
        const pose=skillPose(f,g)
        if(t<m.start)assert(pose===69||pose===70,key)
        if(t===m.start)assert.equal(pose,skillPose({...f,y:0},g),key)
        if(t===m.total-1)assert.equal(pose,76,key)
      }
    }
  }
})

test('mirroring and real assist entry preserve the acting of each skill',()=>{
  for(const {id,assists} of fighters)for(const key of assists)for(const side of [0,1]){
    const team=[(id+1)%8,id]
    const g=new Match({skip:true,p1:team,p2:team})
    const u=g.teams[side].units[1]
    u.assist=key
    let first=false
    for(let i=0;i<160;i++){
      g.step(!i&&!side?B.a1:0,!i&&side?B.a1:0)
      if(!u.action)continue
      assert.equal(u.role,'assist')
      assert.equal(u.action.m.id,key)
      const pose=skillPose(u,g)
      assert(Number.isInteger(pose))
      assert.equal(pose,skillPose({...u,role:'point',dir:-u.dir},g),key)
      if(u.action.t===u.action.m.start)first=true
    }
    assert(first,key)
  }
})

test('commands, other techniques, hypers and idle never claim a skill drawing',()=>{
  for(const def of fighters){
    const {g,f}=duel(def.id)
    assert.equal(skillPose(f,g),null)
    for(const key of [def.command,...def.skills.slice(4),...def.hypers,'grab','clp','lp','trinity']){
      assert.equal(skillPose({...f,action:{m:moves[key],t:2}},g),null,key)
    }
  }
})
