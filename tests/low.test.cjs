const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','response','low','moveset'])require('../src/'+name+'.js')
const hands=require('../art/motion/lowhands.cjs')
const feet=require('../art/motion/lowfeet.cjs')
const {fighters,B,Match,lowPose,movePose,duckPose,active}=Riot
const moves=['clp','cmp','chp','clk','cmk','chk']

function duel(id,side=0){
  const g=new Match({skip:true,p1:[id],p2:[id]})
  return {g,f:g.point(side),o:g.point(1-side)}
}

test('all 256 low drawings play, with the correct strike registered on every active tick',()=>{
  const timelines=Object.fromEntries(moves.map(k=>[k,new Set()]))
  let carries=0
  for(const {id,name,normals} of fighters){
    const used=new Set()
    for(const key of moves){
      const {g,f}=duel(id)
      const m=normals[key],label=name+' '+key,kick=key.endsWith('k')
      const sheet=(kick?feet:hands)[name.toLowerCase()]
      assert.equal(sheet.length,16,label)
      g.start(f,m)
      const trail=lowPose(f,g)
      const frames=[],exposures=[]
      for(let t=1;t<m.total;t++){
        g.step()
        assert.equal(f.action.t,t,label)
        assert(!g.freeze,label)
        const pose=movePose(f,g),slot=pose-(kick?193:177)
        if(t===1)assert.equal(pose,trail,label)
        assert.equal(duckPose(f,g),null,label)
        assert(Number.isInteger(pose)&&(pose===83||pose===84||slot>=0&&slot<16),label)
        if(active(f.action)){
          const mark=sheet[slot][1]
          assert.match(mark,new RegExp('^'+key+'([+-][1-4])?$'),label)
        }
        if(slot>=0)used.add(pose)
        if(frames.at(-1)===pose)exposures[exposures.length-1]++
        else exposures.push(1)
        frames.push(pose)
      }
      assert(exposures.every(n=>n>=2&&n<=5),label+' '+exposures.join(','))
      const end=m.start+m.active-1
      if(frames[end]===frames[end-1])carries++
      timelines[key].add(frames.join(','))
      g.step()
      assert.equal(lowPose(f,g),null,label)
    }
    assert.equal(used.size,32,name)
  }
  assert(carries>0&&carries<moves.length*fighters.length)
  for(const key of moves)assert.equal(timelines[key].size,fighters.length,key)
})

test('hitstop holds the contact drawing from either side and repeated queries are stateless',()=>{
  for(const {id,name,normals} of fighters)for(const key of moves)for(const side of [0,1]){
    const {g,f,o}=duel(id,side)
    const m=normals[key],label=name+' '+key
    f.x=side?511:449;o.x=side?449:511
    g.start(f,m)
    for(let i=0;i<m.start;i++)g.step()
    assert(g.freeze&&f.action.confirmed,label)
    const frame=g.frame,impact=movePose(f,g)
    while(g.freeze){
      g.step()
      assert.equal(g.frame,frame,label)
      assert.equal(f.action.t,m.start,label)
      assert.equal(movePose(f,g),impact,label)
    }
    for(let t=m.total-1;t>0;t--)lowPose({id,action:{m,t}},g)
    assert.equal(movePose(f,g),impact,label)
    g.step()
    assert.equal(f.action.t,m.start+1,label)
  }
})

test('a confirmed crouching chain switches strips immediately at each legal cancel',()=>{
  for(const {id,name} of fighters)for(const button of ['p','k']){
    const {g,f,o}=duel(id)
    f.x=449;o.x=511
    const sequence=[]
    for(let t=0;t<55;t++){
      const press=!t||!g.freeze&&f.action?.confirmed&&sequence.length<3
      const input=sequence.length===2?'h'+button:'l'+button
      g.step(press?B.down|B[input]:0)
      if(f.action?.t!==1)continue
      const {m}=f.action
      assert.equal(movePose(f,g),lowPose({id,action:{m,t:1}},g),name)
      assert.equal(duckPose(f,g),null,name)
      sequence.push(m.id)
    }
    assert.deepEqual(sequence,['cl'+button,'cm'+button,'ch'+button],name)
    assert.equal(lowPose({id,action:{m:f.def.normals.lp,t:1}},g),null,name)
  }
})
