const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','airborne'])require('../src/'+name+'.js')
const art=require('../art/motion/flight.cjs')
const {B,Match,fighters,flightPose,flightLand}=Riot

function match(id){
  const g=new Match({skip:true,p1:[id,(id+1)%8,(id+2)%8],p2:[(id+4)%8,(id+5)%8,(id+6)%8]})
  g.point(0).x=320;g.point(1).x=640
  return g
}

// The register is in pixels of the final ink, before a fighter's world scale.
function check(g,f){
  const pose=flightPose(f,g),{name,scale}=f.def
  assert.ok(Number.isInteger(pose)&&pose>=65&&pose<=80,name+' '+pose)
  const [h,,bottom]=art[name.toLowerCase()][pose-65]
  assert.ok(f.y+bottom*scale>=-.01,name+' foot below deck on '+pose)
  if(f.role==='point'){
    const top=304+g.camera.y-g.camera.zoom*(f.y+(h+bottom)*scale)
    assert.ok(top>=63,name+' '+pose+' entered HUD at '+top)
  }
  return pose
}

test('the takeoff, apex, first contact and settle follow the 60 Hz physics',()=>{
  for(const {id,name} of fighters)for(const high of [false,true]){
    const g=match(id),f=g.point(0),air=[],ground=[]
    if(high){g.step(B.down);g.step()}
    g.step(B.up)
    assert.equal(f.motion.lift,g.frame)
    for(;f.y&&air.length<100;g.step()){
      const pose=check(g,f)
      assert.equal(flightPose(f,{frame:g.frame,tick:g.tick+24,teams:g.teams}),pose)
      if(Math.abs(f.vy)<.5)assert.equal(pose,72,name)
      air.push(pose)
    }
    assert.equal(air.length,high?61:40,name)
    assert.ok(new Set(air).size>=11,name)
    for(const pose of new Set(air))assert.ok(air.filter(p=>p===pose).length<=(high?10:6),name)
    assert.equal(f.motion.land,g.frame)
    for(;flightLand(f,g)!==null&&ground.length<20;g.step())ground.push(check(g,f))
    assert.equal(ground[0],air.at(-1),name)
    assert.equal(ground[1],77,name)
    assert.equal(ground.at(-1),80,name)
    assert.ok(ground.length>=9&&ground.length<=11,name)
  }
})

test('a new input can cancel the settle without a return to the landing pose',()=>{
  for(const {id} of fighters)for(const b of [B.lp,B.right,B.down,B.up,B.dash]){
    const g=match(id),f=g.point(0)
    g.step(B.up)
    for(let i=0;i<45&&f.y;i++)g.step()
    assert.ok(flightLand(f,g))
    g.step(b)
    assert.equal(flightLand(f,g),null)
    g.step()
    assert.equal(flightLand(f,g),null)
  }
})

test('held glides, fast drops, wall springs, extra jumps, air dashes and launcher chases fit the lens',()=>{
  function jump(id,kind,delay=10,button=0){
    const g=match(id),f=g.point(0)
    if(kind==='wall'){f.x=33;g.point(1).x=180}
    if(kind==='dash'||kind==='hover'){g.step(B.down);g.step()}
    if(kind==='chase'){
      f.x=446;g.point(1).x=514
      g.step(B.down|B.hp)
      while(!f.action.confirmed&&g.tick<20)g.step()
      while(g.freeze)g.step()
    }
    const poses=[]
    for(let t=0;t<300;t++){
      const extra=(kind==='wall'||kind==='extra')&&t===delay||kind==='extra'&&id===7&&t===delay+10
      let input=!t||extra||kind==='hover'||kind==='glideDash'?B.up:kind==='fast'?B.down:0
      if((kind==='dash'||kind==='glideDash')&&t===delay)input|=B.dash|button
      g.step(input)
      if(!t&&kind==='chase')assert.ok(f.superJump)
      if(extra){
        assert.equal(f.motion.lift,g.frame)
        assert.ok(f.jumps>1&&flightPose(f,g)>=68)
        if(kind==='wall')assert.ok(f.wallSpring)
      }
      if(!f.y)break
      if(!f.dash&&!f.action)poses.push(check(g,f))
    }
    assert.equal(f.y,0)
    assert.ok(poses.length)
    if(kind==='hover')assert.ok(new Set(poses.slice(45,100)).size>=5)
  }
  for(const f of fighters){
    jump(f.id,'chase')
    if(f.id===4)jump(f.id,'wall')
    if(f.id===2)jump(f.id,'fast')
    if(f.glide||f.id===5)jump(f.id,'hover')
    if(f.glide)for(const t of [18,31,46])jump(f.id,'glideDash',t)
    if(f.jumps>1)jump(f.id,'extra')
    for(const t of [2,12,28,44,57])for(const b of [0,B.down,B.up])jump(f.id,'dash',t,b)
  }
})

test('the assist arcs show both directions and preserve the simulation entry gate',()=>{
  function visit(id,framing){
    const original=Riot.framing
    try{
      Riot.framing=framing
      const g=match((id+7)%8),f=g.teams[0].units[1]
      g.step(B.down);g.step();g.step(B.up)
      for(let i=0;i<19;i++)g.step()
      g.step(B.a1)
      const poses={assist:new Set(),exit:new Set()},path=[]
      for(let i=0;i<200&&f.role!=='bench';i++,g.step())if(f.flight){
        poses[f.role].add(check(g,f))
        path.push([i,f.flight.age,f.flight.n,f.x,f.y])
      }
      assert.equal(f.role,'bench')
      for(const seen of Object.values(poses))assert.ok(seen.has(72)&&seen.size>=6)
      return path
    }finally{Riot.framing=original}
  }
  for(const {id} of fighters)assert.deepEqual(visit(id,Riot.framing),visit(id,null))
})

test('a flat air dash into a glide starts moving before the original super jump would crest',()=>{
  for(const {id,glide} of fighters)if(glide){
    const g=match(id),f=g.point(0),poses=new Set()
    g.step(B.down);g.step()
    for(let t=0;t<29;t++){
      g.step(t===4?B.dash:B.up)
      if(t>4&&!f.dash)poses.add(check(g,f))
    }
    assert.ok(poses.size>=3)
  }
})

test('eyes and belt remain registered as the limbs, wings and fabric extend',()=>{
  // Manually marked eye and belt heights as percentages of source ink.
  // Only compare the body of the arc, excluding push-off and absorption.
  const marks={
    kairo:[[88,57],[86,49],[86,52],[84,38],[88,40],[87,47],[87,50]],
    nyx:[[81,59],[76,52],[80,59],[81,55],[66,36],[64,43],[77,56]],
    brass:[[87,51],[81,48],[84,46],[86,47],[87,42],[91,58],[85,56]],
    zuri:[[83,59],[79,52],[67,41],[82,47],[64,31],[73,47],[76,50]],
    rook:[[69,43],[90,58],[88,59],[84,51],[86,46],[90,58],[88,55]],
    akari:[[85,60],[86,51],[84,49],[84,39],[74,39],[80,47],[84,56]],
    hex:[[94,70],[78,48],[91,60],[87,51],[87,45],[92,55],[91,58]],
    volt:[[91,58],[91,52],[89,48],[90,45],[83,46],[85,48],[87,49]]
  }
  for(const [name,row] of Object.entries(marks))for(const index of [0,1]){
    const heights=row.map((mark,i)=>{
      const [height,,y]=art[name][i+3]
      return height*mark[index]/100+y
    })
    assert.ok(Math.max(...heights)-Math.min(...heights)<=(index?15:11),name)
  }
})
