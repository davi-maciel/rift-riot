const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine'])require('../src/'+file+'.js')
const {Match,B,fighters,toward,width}=Riot

// Two controllers, no CPU. Set starting positions once, then use only
// ordinary input masks, including press and release edges during hit stop.
function corner(id,side,distance=78){
  const lead=[id,(id+1)%8,(id+2)%8],other=[4,2,6]
  const g=new Match({skip:true,p1:side?other:lead,p2:side?lead:other})
  const a=g.point(side),v=g.point(1-side)
  v.x=side?32:width-32
  a.x=v.x-distance*a.dir
  const step=(attack=0,guard=0)=>g.step(side?guard:attack,side?attack:guard)
  return {g,a,v,step,back:toward(v,-1),team:g.teams[side]}
}

test('a held guard stops a fresh light string at either wall, even after the first hit',()=>{
  for(const {id,name} of fighters)for(const side of [0,1]){
    for(const key of [B.lp,B.lk,B.down|B.lp,B.down|B.lk])for(const period of [2,6,12,22]){
      const {g,back,step,team}=corner(id,side)
      // Nyx's standing knee hits low. Hold the same guard throughout.
      const low=(key&B.down)||(id===1&&key===B.lk)
      const guard=back|(low?B.down:0)
      const hits=[]
      let blocks=0
      for(let i=0;i<165;i++){
        step(i%period<period/2?key:key&B.down,hits.length?guard:0)
        for(const e of g.sounds){
          if(e.combo){
            assert.equal(blocks,0,name+' got through a held guard')
            hits.push(e.move)
          }
          if(e.type==='guard')blocks++
        }
      }
      const message=[name,side,key,period,hits].join(' ')
      // Volt's knee can launch once, allowing a second pair before the flip.
      const limit=id===7&&key===B.lk?4:2
      assert.ok(hits.length>0&&hits.length<=limit,message)
      assert.equal(team.best,hits.length,message)
      assert.ok(blocks>0,message)
    }
  }
})

test('two light kicks can still lead to an uninterrupted launch, chase and spike',()=>{
  for(const {id,name} of fighters)for(const side of [0,1]){
    const {g,step,back,v,team}=corner(id,side)
    const drive=id===7?
      {0:B.lk,6:B.lk,17:B.up,21:B.lp,31:B.lk,43:B.hp,56:B.hk}:
      {0:B.lk,6:B.lk,17:B.down|B.hp,31:B.up,35:B.lp,45:B.lk,56:B.hp,68:B.hk}
    const route=['lk','mk',...(id===7?[]:['chp']),'alp','alk','ahp','ahk']
    const hits=[]
    for(let i=0;i<84;i++){
      step(drive[i],hits.length?back:0)
      for(const e of g.sounds)if(e.combo)hits.push(e.move)
    }
    assert.deepEqual(hits,route,name)
    assert.equal(team.best,route.length,name)
    assert.ok(v.fall||v.down,name)
  }
})

test('repeated launchers and Pinwheel give the juggled player a protected recovery and a real block',()=>{
  for(const side of [0,1])for(const wheel of [false,true]){
    const {g,step,back,v,team}=corner(wheel?3:0,side)
    const key=wheel?B.skill:B.hp,period=wheel?12:8
    const hits=[]
    let recovered=false,blocked=false
    for(let i=0;i<165;i++){
      // Hold down for launchers to avoid accidentally entering a 22P special.
      const attack=i%period<period/2?B.down|key:wheel?0:B.down
      step(attack,hits.length?back:0)
      for(const e of g.sounds){
        if(e.combo){
          hits.push(e.move)
          if(v.y>0&&!v.fall&&v.inv>v.stun&&v.stun>0)recovered=true
        }
        if(e.type==='guard'&&recovered)blocked=true
      }
    }
    assert.deepEqual(hits,Array(wheel?5:2).fill(wheel?'wheel':'chp'))
    assert.equal(team.best,hits.length)
    assert.ok(recovered&&blocked)
  }
})

test('an airborne rising special can repeat only after touching down',()=>{
  for(const side of [0,1])for(const [id,move] of [[0,'rise'],[3,'wheel'],[5,'bloom'],[7,'storm']]){
    const {g,step,a}=corner(id,side,500)
    const events=[]
    for(let i=0;i<90;i++){
      step(i===0?B.up:i>=12&&i%2===0?B.down|B.skill:0)
      for(const e of g.sounds){
        if(e.type==='attack')events.push([e.move,a.y>0])
        if(e.type==='land')events.push('land')
      }
    }
    assert.deepEqual(events,[[move,true],'land',[move,false]])
  }
})

test('repeating air jabs loses lift after a chase and brings the attacker down',()=>{
  for(const side of [0,1]){
    const {g,a,v,step,back,team}=corner(0,side)
    const hits=[]
    for(let i=0;i<135;i++){
      step(i===0?B.down|B.hp:i===9?B.up:i>=16&&i%4<2?B.lp:0,hits.length?back:0)
      for(const e of g.sounds)if(e.combo)hits.push(e.move)
      if(hits.length>1&&!a.y)break
    }
    assert.deepEqual(hits.slice(0,4),['chp','alp','amp','alp'])
    assert.ok(team.best===hits.length&&team.best<=7)
    assert.ok(!a.y&&v.hp>0)
  }
})

test('mashing dash cannot recycle a push block or move a distant shooter',()=>{
  for(const side of [0,1])for(const far of [false,true]){
    const travel=[]
    for(const push of [false,true]){
      const {a,v,g,step,back}=corner(0,side,far?340:78)
      const start=a.x
      let guards=0,pushes=0,dashes=0
      for(let i=0;i<110;i++){
        step(i===0?(far?B.skill:B.hp):0,back|(push&&guards&&i%2===0?B.dash:0))
        for(const e of g.sounds){
          if(e.type==='guard')guards++
          if(e.type==='push')pushes++
          if(e.type==='dash')dashes++
        }
      }
      assert.equal(guards,1)
      assert.equal(pushes,push?1:0)
      assert.ok(!v.block&&!v.inv)
      if(push)assert.ok(dashes>0,'ordinary dashes must resume after guard recovery')
      travel.push((start-a.x)*(side?-1:1))
    }
    if(far)assert.deepEqual(travel.map(Math.abs),[0,0])
    else assert.ok(travel[1]>travel[0]&&travel[0]>0)
  }
  // A later, independent block must still grant its own push.
  for(const side of [0,1]){
    const {g,step,back}=corner(0,side)
    const events=[]
    for(let i=0;i<125;i++){
      step(i===0||i===88?B.skill:0,back|(i===12||i===101?B.dash:0))
      for(const e of g.sounds)if(e.type==='guard'||e.type==='push')events.push(e.type)
    }
    assert.deepEqual(events,['guard','push','guard','push'])
  }
})
