const {test}=require('node:test')
const assert=require('node:assert/strict')

// Projectile release cues in the fight renderer.
for(const file of ['data','engine','registry','paint','pixels','finishers','skills','extensions','releases']){
  require('../src/'+file+'.js')
}
const {B,Match,Paint,fighters,moves,heavies,skillPose,extendedPose}=Riot
const {round}=Math

// Independent landmarks from the packed cels, in world pixels from the
// actor root. Each entry is [drawing, x, y], in actual launch order.
const marks={
  flare:[[244,58,-77]],cinder:[[308,58,-65],[309,38,-98],[310,9,-127]],
  ice:[[244,66,-53]],sleet:[[317,106,-13]],rocket:[[245,63,-72]],
  ring:[[244,60,-78]],cymbal:[[308,60,-109]],claw:[[245,88,-63]],
  petal:[[249,49,-73],[244,63,-101],[246,62,-101]],
  needles:[[308,66,-87],[309,50,-84],[310,56,-125],[311,50,-145]],
  orb:[[244,43,-86]],snare:[[325,57,-69]],bolt:[[244,63,-56]],pond:[[324,71,-86]]
}

function setup(key,heavy=false,side=0){
  const {id}=fighters.find(d=>d.skills.includes(key))
  const g=new Match({skip:true,p1:[id],p2:[id]})
  const f=g.point(side),o=g.point(1-side),m=(heavy?heavies:moves)[key]
  f.x=side?690:270;o.x=side?270:690;o.inv=256
  g.start(f,m)
  return {g,f,m}
}

// Only bitmap primitives are available. Exercise the actual moveFX
// transforms before mapping the output back to actor-local bounds.
function capture(f,g,low=false,direct=false){
  const stack=[],draws=[]
  let dx=0,dy=0,sign=1
  const c={
    globalAlpha:1,fillStyle:null,
    save(){stack.push([dx,dy,sign,this.globalAlpha,this.fillStyle])},
    restore(){[dx,dy,sign,this.globalAlpha,this.fillStyle]=stack.pop()},
    translate(x,y){dx+=x*sign;dy+=y},
    scale(x,y){sign*=x;assert.equal(y,1)},
    fillRect(x,y,w,h){
      assert([x,y,w,h].every(Number.isInteger)&&w>0&&h>0)
      assert(this.fillStyle&&this.globalAlpha>0&&this.globalAlpha<=1)
      if(!direct){
        assert.equal(sign,f.dir)
        assert(dx===round(f.x)&&dy===round(-f.y))
      }
      draws.push([x,y,w,h,this.fillStyle,this.globalAlpha])
    }
  }
  const p=new Paint(c,{})
  p.lowFX=low
  if(direct)p.releaseFX(f,g)
  else p.moveFX(f,g)
  assert.equal(stack.length,0);assert.equal(c.globalAlpha,1)
  assert.equal(c.fillStyle,null)
  return draws
}
const near=(draws,x,y,d=2)=>draws.some(([a,b,w,h])=>a<=x+d&&b<=y+d&&a+w>x-d&&b+h>y-d)

test('all 21 releases in both strengths mirror at the correct cel, including recovery volleys',()=>{
  const keys=Object.keys(moves).filter(key=>moves[key].projectile)
  assert.deepEqual(keys.sort(),Object.keys(marks).sort())
  for(const side of [0,1])for(const heavy of [false,true]){
    let count=0
    for(const key of keys){
      const {g,f,m}=setup(key,heavy,side)
      const end=marks[key].length-1
      for(let t=1;t<=m.start+end*m.interval+5;t++){
        g.step()
        assert.equal(f.action.t,t,key)
        if(t<m.start){assert.deepEqual(capture(f,g,false,true),[]);continue}
        const s=g.shots.find(s=>s.source===f.action&&s.age===1)
        for(const low of [true,false]){
          const pixels=capture(f,g,low)
          assert.equal(pixels.length>0,t<m.start+end*m.interval+5,key+' @ '+t)
          if(!s)continue
          const [pose,x,y]=marks[key][(t-m.start)/m.interval]
          const d=skillPose(f,g)??extendedPose(f,g)
          assert.equal(d?.pose??d,pose,key)
          assert(near(pixels,x,y),key+' missing mark on cel '+pose)
        }
        if(s)count++
      }
    }
    assert.equal(count,21)
  }
})

test('Sleet skims the floor and Null Trap leaves its center and the lane empty',()=>{
  for(const heavy of [true,false])for(const key of ['sleet','snare']){
    const {g,f,m}=setup(key,heavy)
    for(let i=0;i<m.start;i++)g.step()
    for(let t=0;t<5;t++){
      const pixels=capture(f,g)
      if(key==='sleet')assert(pixels.every(([,y,,h])=>y>=-30&&y+h<=0))
      else{
        const x=round(g.shots[0].x)-round(f.x)
        assert(pixels.every(([a,,w])=>a+w<=65||a>=x-39&&a+w<=x-17||a>=x+17&&a+w<=x+39))
        assert(near(pixels,x-26-2*t,-15-2*t))
        assert(near(pixels,x+26+2*t,-15-2*t))
      }
      g.step()
    }
  }
})

test('the latest real shot controls the strand, and hitstop freezes its exact pixels',()=>{
  const {g,f,m}=setup('cinder',true,1)
  for(let t=0;t<m.start+2*m.interval;t++)g.step()
  const shot=g.shots.at(-1)
  assert.equal(shot.source,f.action)
  const frozen=capture(f,g)
  assert(near(frozen,(round(shot.x)-round(f.x))*f.dir,-round(shot.y)))
  g.freeze=3
  for(let i=0;i<3;i++){g.step();assert.deepEqual(capture(f,g),frozen)}
  // Neither a prior volley member nor another caster's matching shot can
  // attach to a destroyed projectile even with identical age and move.
  const missed=capture(f,{shots:[]})
  assert(missed.length>0&&missed.length<frozen.length)
  shot.dead=true
  g.shots.unshift({...shot,dead:false,source:{...f.action}})
  assert.deepEqual(capture(f,g),missed)
})

test('the actual clamped trap location wins over the requested heavy distance at either wall',()=>{
  for(const side of [0,1]){
    const {g,f,m}=setup('snare',true,side)
    f.x=side?165:795
    g.point(1-side).x=side?48:912
    for(let i=0;i<m.start;i++)g.step()
    const x=(g.shots[0].x-f.x)*f.dir,marks=capture(f,g)
    assert(x<m.offset)
    assert(near(marks,x-26,-15)&&near(marks,x+26,-15))
    assert(!near(marks,m.offset-26,-15))
  }
})

test('real offscreen assist entries use the helper’s own palms for every release',()=>{
  for(const {id,assists} of fighters)for(const key of assists)for(const side of [0,1]){
    if(!moves[key].projectile)continue
    const team=[(id+1)%fighters.length,id]
    const g=new Match({skip:true,p1:team,p2:team})
    const f=g.teams[side].units[1]
    f.assist=key
    g.point(1-side).inv=256
    let i=0
    for(let t=0;t<100;t++){
      g.step(!t&&!side?B.a1:0,!t&&side?B.a1:0)
      const s=g.shots.find(s=>s.f===f&&s.age===1)
      if(!s)continue
      assert.equal(f.role,'assist')
      assert.equal(s.source,f.action)
      const [,x,y]=marks[key][i++]
      assert(near(capture(f,g),x,y),key)
    }
    assert.equal(i,marks[key].length,key)
  }
})
