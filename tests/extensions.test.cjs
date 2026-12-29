const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','registry','airborne','preview','skills','extensions','technique','moveset'])require('../src/'+name+'.js')
const {Match,B,MovePreview,fighters,moves,heavies,renderCast,movePose,extendedPose,active,attackbox}=Riot

function duel(id){
  const g=new Match({skip:true,p1:[id],p2:[id]})
  const f=g.point(0),o=g.point(1)
  f.x=80;o.x=880;o.inv=300
  return {g,f}
}

function check(f,g){
  const a=f.action,key=a.m.id,label=f.def.name+' '+key+' tick '+a.t
  const d=movePose(f,g),pose=d?.pose??d,x=d?.x||0,y=d?.y||0
  assert.ok(Number.isInteger(pose)&&pose>=65,label)
  assert.deepEqual(d,extendedPose({...f,dir:-f.dir},g),label)
  const cell=Riot.atlas[f.id][pose-65],scale=f.def.scale
  assert.ok(cell,label+' missing '+pose)
  const [,,w,h,px,py]=cell
  assert.ok(f.y+(py-h)*scale-y>=-.01,label+' below deck')
  if(active(a)&&(key==='tag'||key==='snap')){
    const box=attackbox(f)
    const miss=(box.x-f.x)*f.dir+box.w-((w-px)*scale+x)
    assert.ok(Math.abs(miss)<=3,label+' out of reach by '+miss)
  }
  return pose
}

function play(id,row,heavy,cb){
  const v=new MovePreview(id,row+1,[],heavy),g=v.game
  let prev,held=0
  for(let i=0;i<360&&!v.hold;i++){
    v.step()
    const f=renderCast(g).find(u=>u.side===0&&u.role==='point')
    if(!f.action)continue
    const {m}=f.action,pose=check(f,g)
    assert.equal(m.id,f.def.skills[row])
    assert.equal(!!m.heavy,heavy)
    if(prev?.frame===g.frame&&!f.action.toss)assert.equal(pose,prev.pose,m.id)
    else{
      held=pose===prev?.pose?held+1:1
      assert.ok(held<=7,m.id+' held '+pose+' for '+held)
    }
    prev={pose,frame:g.frame}
    cb(f,g,pose)
  }
  assert.ok(v.hold&&v.damage>0,v.entry.move.name)
}

test('48 light and heavy motion inputs play all 192 extended technique drawings',()=>{
  for(const def of fighters)for(let row=4;row<7;row++){
    const key=def.skills[row],first=305+(row-4)*8,used=new Set()
    for(const heavy of [false,true]){
      const frames=new Set()
      play(def.id,row,heavy,(f,g,pose)=>{
        frames.add(pose);used.add(pose)
        if(f.motion.land===g.frame){
          const expected={spring:319,lance:312,tusk:312,comet:327,feather:327,booster:328}
          assert.equal(pose,expected[key],key)
        }
      })
      assert.ok(frames.size>=7,key)
    }
    for(let i=0;i<8;i++)assert.ok(used.has(first+i),key+' missing '+(first+i))
  }
})

test('every projectile leaves its release drawing, including late volleys in recovery',()=>{
  const releases={cinder:[308,309,310],sleet:[317],cymbal:[308],needles:[308,309,310,311],snare:[325],pond:[324]}
  for(const def of fighters)for(const key of def.skills.slice(4))for(const m of [moves[key],heavies[key]]){
    if(!m.projectile)continue
    const {g,f}=duel(def.id),seen=[]
    g.start(f,m)
    while(f.action){
      g.step()
      if(!g.shots.some(s=>s.source===f.action&&s.age===1))continue
      assert.equal(f.action.t,m.start+m.interval*seen.length,key)
      seen.push(check(f,g))
      if(key==='cinder'){
        const jaw=Riot.cinderAnchor(f)
        assert.deepEqual([jaw.x,jaw.y],[[58,-65],[38,-98],[9,-127]][seen.length-1])
      }
    }
    assert.deepEqual(seen,releases[key],key)
    assert.equal(Riot.cinderAnchor(f),null)
  }
})

test('the jaw tracks the seven-tick side switch, while a miss never lifts the victim',()=>{
  for(const heavy of [false,true]){
    const turn=[]
    play(7,4,heavy,(f,g,pose)=>{
      if(!f.grip)return
      const jaw=Riot.tongueAnchor(f,g)
      assert.deepEqual(jaw,Riot.tongueAnchor({...f,grip:null},g))
      turn.push([pose,f.dir,jaw.x,jaw.y])
    })
    assert.deepEqual(turn,[
      [308,1,50,-77],[308,1,50,-77],[309,1,14,-115],[309,1,14,-115],
      [309,-1,14,-115],[310,-1,-3,-109],[310,-1,-3,-109]
    ])
    const {g,f}=duel(7)
    g.start(f,(heavy?heavies:moves).tongue)
    while(f.action){
      g.step()
      if(!f.action)break
      const pose=check(f,g)
      assert.ok(pose!==309&&pose!==310)
      if(active(f.action))assert.equal(pose,308)
    }
  }
})

test('snapback and incoming tag expose all 64 new drawings on either side at full reach',()=>{
  for(const {id} of fighters)for(const key of ['snap','tag'])for(const side of [0,1]){
    const tag=key==='tag',other=(id+1)%8,team=tag?[other,id]:[id,other]
    const g=new Match({skip:true,p1:team,p2:team})
    const buttons=tag?B.lp|B.lk:B.a1|B.a2,seen=new Set(),hits=new Set()
    g.point(1-side).inv=100
    for(let t=1;t<moves[key].total;t++){
      g.step(t===1&&!side?buttons:0,t===1&&side?buttons:0)
      const f=g.point(side)
      assert.equal(f.id,id)
      assert.equal(f.action.m.id,key)
      assert.equal(f.action.t,t)
      const pose=check(f,g)
      seen.add(pose)
      if(active(f.action))hits.add(pose)
    }
    for(let i=0;i<4;i++)assert.ok(seen.has((tag?333:329)+i))
    assert.equal(hits.size,tag?2:1)
  }
})

test('air cancels and ceiling stops meet the deck on the actual landing tick',()=>{
  for(const [id,key,land] of [[0,'comet',327],[1,'lance',312],[2,'booster',328],[4,'tusk',312],[5,'feather',327]]){
    for(const m of [moves[key],heavies[key]])for(const delay of [1,6,15,26,43,58,60]){
      const {g,f}=duel(id)
      g.step(B.down);g.step();g.step(B.up)
      for(let i=1;i<delay;i++)g.step()
      assert.ok(f.y)
      g.start(f,m)
      while(f.action){
        g.step()
        if(!f.action)break
        const pose=check(f,g)
        if(f.motion.land===g.frame)assert.equal(pose,land,key)
        if(f.y)assert.notEqual(pose,land,key)
        else assert.ok(pose<70||pose>76,key)
      }
    }
  }
})

test('every launch height rejoins the ordinary falling arc without a skipped or reversed frame',()=>{
  for(const [id,key] of [[1,'lance'],[2,'booster'],[4,'tusk']]){
    const order=key==='booster'?[70,71,72,73,74,76,75]:[70,71,72,73,74,75,76]
    for(const m of [moves[key],heavies[key]])for(const high of [false,true]){
      for(let delay=high?1:0;delay<=(high?60:40);delay++){
        const {g,f}=duel(id)
        if(high){g.step(B.down);g.step()}
        for(let i=0;i<delay;i++)g.step(i?0:B.up)
        g.start(f,m)
        let previous
        for(let t=1;t<=m.total;t++){
          g.step()
          if(t<m.start+m.active+4||!f.y)continue
          const d=f.action?extendedPose(f,g):Riot.flightPose(f,g)
          const index=order.indexOf(d.pose??d)
          assert.ok(index>=0,key)
          if(previous!=null)assert.ok(index===previous||index===previous+1,key+' delay '+delay+' tick '+t)
          previous=index
        }
      }
    }
  }
})

test('idle and unrelated moves never select one of the extended scores',()=>{
  for(const def of fighters){
    const {g,f}=duel(def.id)
    assert.equal(extendedPose(f,g),null)
    for(const key of [def.command,...def.skills.slice(0,4),...def.hypers,'grab','clp','lp','trinity']){
      assert.equal(extendedPose({...f,action:{m:moves[key],t:2}},g),null,key)
    }
  }
})
