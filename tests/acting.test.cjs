'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine'])require('../src/'+name+'.js')
const {idlePose:oldIdle,pose:oldPose,Match,fighters,B}=Riot
for(const name of ['registry','airborne','response','footwork','acting','motion'])require('../src/'+name+'.js')
const {idlePose,idleMark,idleAccent,arrive,celebrate,actingLift,restFirst,restCount}=Riot

function cycle(fn,id){
  const sequence=Array.from({length:720},(_,i)=>fn(id,i))
  return sequence.findIndex((_,n)=>n>0&&n<=360&&sequence.every((pose,i)=>pose===sequence[i%n]))
}
const range=(start,n)=>Array.from({length:n},(_,i)=>start+i)
const holds=poses=>{
  const lengths=[]
  for(const [i,pose] of poses.entries()){
    if(pose!==poses[i-1])lengths.push(0)
    lengths[lengths.length-1]++
  }
  return lengths
}

test('idle retains every previous period with more changes on the two breaths',()=>{
  assert.equal(restFirst,369)
  assert.equal(restCount,16)
  for(const {id,name} of fighters){
    const n=cycle(oldIdle,id)
    assert.equal(cycle(idlePose,id),n,name)
    const loop=range(0,n).map(t=>idlePose(id,t-id*13))
    const lengths=holds(loop)
    assert.deepEqual([...new Set(loop)].sort((a,b)=>a-b),range(restFirst,restCount))
    assert.ok(lengths.length>=20&&Math.min(...lengths)>=3&&Math.max(...lengths)<=16,name)
    for(const t of range(-48,n+48)){
      assert.equal(idlePose(id,t),idlePose(id,t+n))
      assert.equal(idlePose(id,t+47),idlePose(id,t,1))
    }
  }
})

test('a gesture grows through one uninterrupted interval and follows each drawing',()=>{
  for(const {id,name} of fighters){
    const n=cycle(oldIdle,id)
    const marks=new Map()
    let duration=0,previous=0
    for(const i of range(0,n)){
      const t=i-id*13,mark=idleMark(id,t),accent=idleAccent(id,t)
      const pose=idlePose(id,t)
      if(marks.has(pose))assert.deepEqual(mark,marks.get(pose),name)
      else marks.set(pose,mark)
      assert.ok(mark.length===2&&mark.every(Number.isInteger),name)
      assert.ok(Math.abs(mark[0])<90&&mark[1]<0&&mark[1]>-170,name)
      assert.deepEqual(mark,idleMark(id,t-47,1))
      assert.equal(accent,idleAccent(id,t-47,1))
      assert.ok(accent>=0&&accent<1&&accent>=previous,name)
      if(accent>0)duration++
      previous=accent
    }
    assert.ok(duration>=28&&duration<=60,name)
    assert.ok(new Set([...marks.values()].map(m=>m.join(','))).size>=12,name)
  }
})

test('entrances finish before ready stances and victories read to the final KO tick',()=>{
  for(const {id,name} of fighters){
    const g=new Match({p1:[id,(id+1)%8,(id+2)%8]})
    const f=g.point(0),entry=[]
    while(g.intro>55){entry.push(arrive(f,g));g.step()}
    const victory=range(0,88).map(t=>celebrate(f,{ko:87-t}))
    assert.deepEqual([...new Set(entry)],range(353,8),name)
    assert.deepEqual([...new Set(victory)],range(361,8),name)
    assert.ok(Math.min(...holds(entry))>=3&&Math.min(...holds(victory))>=4)
    assert.equal(entry.length,47)
    assert.equal(victory.at(-1),368)
    assert.equal(Riot.idleTime(g),0)
  }
})

test('the comparison keeps the old stance and both clocks pause in hit stop',()=>{
  const g=new Match({skip:true}),f=g.point(0)
  const current=()=>idlePose(f.id,Riot.idleTime(g),f.side)
  const still=current(),old=oldPose(f,g)
  assert.ok(still>=restFirst&&old<65)
  g.freeze=24
  for(let i=0;i<24;i++){
    g.step(B.right)
    assert.equal(current(),still)
    assert.equal(oldPose(f,g),old)
  }
})

test('the packed registers use every source drawing once at its authored size and pivot',()=>{
  for(const sheet of ['acting','rest']){
    const register=require('../art/motion/'+sheet+'.cjs')
    for(const {name,id} of fighters){
      const cells=register[name.toLowerCase()]
      assert.deepEqual(cells.map(c=>c[3]).sort((a,b)=>a-b),range(0,16),name)
      for(const [i,row] of cells.entries()){
        const [dim,x,y]=row
        assert.equal(row.length,4)
        assert.ok(row.every(Number.isInteger)&&Math.abs(dim)>80&&Math.abs(dim)<195,name)
        assert.ok(Math.abs(x)<23&&y>=-1&&y<=35,name)
        const pose=(sheet==='rest'?restFirst:353)+i
        const [,,width,height,,py]=Riot.atlas[id][pose-65]
        assert.equal(dim>0?height:width,Math.abs(dim),name+' '+pose)
        assert.equal(py-height,y,name+' '+pose)
      }
    }
  }
})

test('both sides render the new takes while the comparison keeps the original poses',()=>{
  for(const {id,name} of fighters)for(const side of [0,1]){
    const g=new Match({p1:[id],p2:[id]}),f=g.point(side)
    const check=(pose,y=0)=>{
      assert.deepEqual(Riot.drawing(f,g),{pose,x:0,y,scale:1},name)
      assert.equal(Riot.legacyPose(f,g),oldPose(f,g))
      assert.ok(oldPose(f,g)<65,name)
    }
    while(g.intro>55){check(arrive(f,g),actingLift(f,g));g.step()}
    while(g.intro){check(idlePose(id,Riot.idleTime(g),side));g.step()}
    g.winner=side
    for(let i=87;i>=0;i--){g.ko=i;check(celebrate(f,g),actingLift(f,g))}
  }
})

test('airborne celebrations travel across the held drawings, then plant on the beat',()=>{
  for(const def of fighters){
    const f={id:def.id,def}
    const intro=range(0,47).map(t=>actingLift(f,{intro:102-t}))
    const win=range(0,88).map(t=>actingLift(f,{ko:87-t}))
    for(const path of [intro,win]){
      assert.ok(path.every(v=>Number.isInteger(v)&&v<=0),def.name)
      assert.equal(path[0],0)
    }
    assert.equal(intro.at(-1),0)
    if(def.id===1){
      assert.ok(Math.min(...intro)<-20)
      assert.ok(win.at(-1)<-10)
    }else if(def.id===3||def.id===7){
      const offFloor=win.filter(y=>y<0)
      assert.ok(offFloor.length>=16&&new Set(offFloor).size>8,def.name)
      assert.equal(win.at(-1),0)
      const last=win.findLastIndex(y=>y<0)
      assert.ok(-win[last]<10,def.name)
    }else assert.ok([...intro,...win].every(v=>v===0),def.name)
  }
})
