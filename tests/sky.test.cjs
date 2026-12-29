const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','registry','airborne','sky','moveset'])require('../src/'+name+'.js')
const hands=require('../art/motion/skyhands.cjs')
const feet=require('../art/motion/skyfeet.cjs')
const {B,Match,fighters,movePose,skyPose,active,attackbox}=Riot
const moves=['alp','amp','ahp','alk','amk','ahk']

function duel(id,side=0){
  const g=new Match({skip:true,p1:[id],p2:[id]})
  return {g,f:g.point(side),o:g.point(1-side)}
}

function inspect(g,f){
  const d=movePose(f,g),pose=d.pose??d,dy=d.y??0
  const key=f.action.m.id,{name,scale}=f.def,feetFirst=key.endsWith('k')
  const slot=pose-(feetFirst?225:209),label=name+' '+key+' frame '+f.action.t
  assert.ok(Number.isInteger(slot)&&slot>=0&&slot<16,label)
  const cell=Riot.atlas[f.id][pose-65]
  assert.ok(cell,label+' missing drawing '+pose)
  const [,,w,h,px,py]=cell
  const spec=(feetFirst?feet:hands)[name.toLowerCase()][slot]
  assert.equal(h,spec[0],label)
  assert.equal(py-h,spec[2]||0,label)
  assert.ok(f.y+(py-h)*scale-dy>=-.01,label+' below deck')
  const top=304+g.camera.y-g.camera.zoom*(f.y+py*scale-dy)
  assert.ok(top>=63,label+' inside HUD at '+top)
  if(active(f.action)){
    assert.match(spec[1],new RegExp('^'+key+'([+-][1-4])?$'),label)
    const box=attackbox(f)
    const gap=(box.x-f.x)*f.dir+box.w-(w-px)*scale
    assert.ok(Math.abs(gap)<=5,label+' misses collision front by '+gap)
  }
  return pose
}

test('all 256 aerial drawings play with unique timing and the intended strike on every active tick',()=>{
  const rhythms=moves.map(()=>new Set())
  let carry=0
  for(const {id,name,normals} of fighters){
    const seen=new Set()
    for(const [i,key] of moves.entries()){
      const {g,f}=duel(id),m=normals[key],frames=[],holds=[]
      g.step(B.up)
      g.start(f,m)
      const trail=skyPose(f,g)
      for(let t=1;t<m.total;t++){
        g.step()
        assert.equal(f.action.t,t)
        if(t===1)assert.deepEqual(skyPose(f,g),trail)
        const pose=inspect(g,f)
        if(pose===frames.at(-1))holds[holds.length-1]++
        else holds.push(1)
        seen.add(pose)
        frames.push(pose)
      }
      const release=m.start+m.active-1
      if(frames[release]===frames[release-1])carry++
      assert.ok(holds.every(n=>n<=7)&&holds.filter(n=>n===1).length<=1,name+' '+key)
      rhythms[i].add(frames.join(','))
      g.step()
      assert.equal(skyPose(f,g),null)
    }
    assert.equal(seen.size,32,name)
  }
  for(const [i,set] of rhythms.entries())assert.equal(set.size,fighters.length,moves[i])
  assert.ok(carry>0&&carry<moves.length*fighters.length)
})

test('held impacts and light to medium to heavy cancels stay in sync on both sides',()=>{
  for(const {id,name} of fighters)for(const side of [0,1])for(const kind of ['p','k']){
    const {g,f,o}=duel(id,side)
    f.x=side?514:446;o.x=960-f.x
    g.step(B.up,B.up)
    for(let i=0;i<6;i++)g.step()
    const sequence=[],hits=[]
    for(let i=0;i<60;i++){
      const press=!i||!g.freeze&&f.action?.confirmed&&sequence.length<3
      const input=press?B[(sequence.length===2?'h':'l')+kind]:0
      g.step(side?0:input,side?input:0)
      if(!f.action)continue
      const {m,t}=f.action,pose=inspect(g,f)
      if(t===1)sequence.push(m.id)
      if(g.freeze){
        hits.push(m.id)
        assert.equal(t,m.start,name)
        const frame=g.frame
        while(g.freeze){
          g.step()
          assert.equal(g.frame,frame)
          assert.equal(inspect(g,f),pose)
        }
      }
    }
    assert.deepEqual(sequence,['al'+kind,'am'+kind,'ah'+kind],name)
    assert.deepEqual(hits,sequence,name)
  }
})

test('attack starts near takeoff, at the ceiling and just before landing clear the HUD and floor',()=>{
  for(const {id,glide,normals} of fighters)for(const key of moves){
    for(const high of [false,true])for(const delay of high?[1,14,23,29,44,58,60]:[1,8,14,19,28,36,38,40]){
      const {g,f}=duel(id)
      if(high){g.step(B.down);g.step()}
      g.step(B.up)
      for(let t=1;t<delay;t++)g.step()
      assert.ok(f.y)
      g.start(f,normals[key])
      for(let i=0;f.action&&i<30;i++){
        g.step()
        if(f.action)inspect(g,f)
      }
      assert.equal(f.action,null)
    }
    if(glide)for(const delay of [11,16,21]){
      const {g,f}=duel(id)
      for(let i=0;i<18;i++)g.step(B.up)
      g.step(B.dash|B.up)
      for(let i=1;i<delay;i++)g.step(B.up)
      assert.ok(!f.dash&&f.y>180)
      g.start(f,normals[key])
      for(let i=1;i<normals[key].total;i++){
        g.step()
        if(f.action)inspect(g,f)
      }
    }
  }
})
