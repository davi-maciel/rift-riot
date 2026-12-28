'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
for(const [,file] of index.split('<script src="src/load.js"')[0].matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {Sets:S,World,viewStage}=Riot
function instances(w,name){
  const b=w.list.batch(name,0)
  return Array.from({length:b.count},(_,i)=>b.data.subarray(i*S.stride,(i+1)*S.stride))
}
const scale=(m,i=0)=>Math.hypot(m[i],m[i+4],m[i+8])
function local(m,[x,y,z]){
  x-=m[3];y-=m[7];z-=m[11]
  return [0,1,2].map(i=>(m[i]*x+m[i+4]*y+m[i+8]*z)/scale(m,i)**2)
}

test('the guardian offers with a left palm, separated fingers and a clear crystal cradle',()=>{
  const w=new World({c:{}})
  for(const low of [false,true])for(const t of [49.9,50.61,51.12,51.8,52.22,52.63,53.1,53.64,54.7,59.3,85.42]){
    const g=viewStage(3,t,t,-1,true)
    w.p.lowFX=low
    g.camera.track=low?320:640
    w.prepare(g)
    const palms=instances(w,'guardianPalm'),p=palms[0],bones=instances(w,'fingerBone')
    const [thumb,...tips]=instances(w,'stoneNail')
    assert.equal(tips.length,4)
    // +X goes to the fingertips and -Y points out through the socket.
    // On a left hand the thumb must sit beyond the index on the far side.
    const socket=local(p,S.point(instances(w,'gemSocket')[0],0,0,0))
    assert.ok(socket[1]<-16)
    const root=local(p,S.point(thumb,0,0,0)),tip=local(p,S.point(thumb,20,0,0))
    assert.ok(root[0]<-45&&root[2]>42&&tip[2]>46&&tip[1]<-35)
    let edge=-Infinity
    for(const [i,nail] of tips.entries()){
      let lo=Infinity,hi=-Infinity
      for(const part of [bones[2*i],bones[2*i+1],nail]){
        const v=S.models.get(part===nail?'stoneNail':'fingerBone').vertices
        for(let j=0;j<v.length;j+=8){
          const z=local(p,S.point(part,v[j],v[j+1],v[j+2]))[2]
          lo=Math.min(lo,z);hi=Math.max(hi,z)
        }
      }
      assert.ok(lo-edge>.25,'Finger '+i+' overlaps its neighbour at '+t)
      edge=hi
    }
    // The bands spin independently. Test the submitted palm vertices
    // in each ring's own frame, accounting for its animated radius.
    const bands=instances(w,'torus').filter(m=>{
      const [x,y]=local(p,S.point(m,0,0,0))
      return Math.abs(x)<5&&y< -50&&scale(m)/scale(p)>29&&m[17]>.025
    })
    assert.equal(bands.length,3)
    const v=S.models.get('guardianPalm').vertices
    for(const m of bands)for(const part of palms)for(let j=0;j<v.length;j+=8){
      const [x,y,z]=local(m,S.point(part,v[j],v[j+1],v[j+2]))
      assert.ok(Math.hypot(Math.hypot(x,y)-1,z)*scale(m)/scale(p)>7)
    }
  }
})

test('the three macaws stay separated at both walls and split above and below the offering',()=>{
  const best=[0,0,0],worst=[1,1,1]
  let high=360,low=0
  for(let tick=0;tick<60*82;tick+=3){
    const t=tick/60,awake=S.smooth(12,21,t),reveal=S.smooth(48,52,t)
    const birds=[0,1,2].map(i=>S.macawPath(t,i,awake,reveal))
    for(const [i,b] of birds.entries()){
      if(i){
        const a=birds[i-1]
        const slide=.83*160*Math.abs(1/(1+a.z/S.focal)-1/(1+b.z/S.focal))
        assert.ok(a.x-b.x-slide>68)
      }
      if(b.x< -130||b.x>780)continue
      const before=S.macawPath(t-1/60,i,awake,reveal)
      assert.ok(b.x>before.x&&b.x-before.x<2)
      assert.ok(Math.abs(b.y-before.y)<2)
      best[i]=Math.max(best[i],b.glide);worst[i]=Math.min(worst[i],b.glide)
      if(reveal===1&&Math.abs(b.x-447)<30){
        if(i===0)high=Math.min(high,b.y)
        if(i===1)low=Math.max(low,b.y)
      }
    }
  }
  assert.ok(high<35&&low>196)
  assert.ok(best.every(m=>m>.79)&&worst.every(m=>m<.15))
})

test('Titan Falls retains its carved face and orbiting bands in the Canvas fallback',()=>{
  const noop=()=>{},check=(x,y)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y))
  const c={save:noop,restore:noop,translate:check,rotate:noop,scale:check,transform:noop,
    beginPath:noop,lineTo:check,moveTo:check,closePath:noop,fill:noop,stroke:noop,fillRect:check}
  for(const t of [0,17,29,51,55]){
    const p={c,poly:noop,rect:check,grad:noop,circle:check,glow:check,lowFX:t===51}
    const w=new World(p),g=viewStage(3,t,t,-1,true)
    g.camera.track=t<29?320:640
    g.camera.y=t===51?44:0
    w.prepare(g)
    S.fallback(c,p,w)
    const layers=name=>w.shapes.filter(i=>i.b.model.name===name)
    const [jaw]=layers('jawStone'),[iris]=layers('stoneIris')
    assert.equal(layers('stoneIris').length,1)
    assert.equal(layers('sunLens').length,3)
    assert.ok(layers('sunLens').every(l=>l.depth>iris.depth))
    assert.ok(layers('mouthSeam')[0].depth<jaw.depth)
    assert.ok(layers('noseStone')[0].depth<jaw.depth)
    if(t<51)continue
    // The tallest cut stone in this shot is the offering. Its rings
    // share the centre but cross behind it for half of every turn.
    const height=i=>Math.hypot(...[1,5,9].map(k=>i.b.data[i.j+k]))
    const gem=layers('jewel').reduce((a,b)=>height(a)>height(b)?a:b)
    const bands=layers('torus').filter(i=>Math.abs(i.z-gem.z)<.01&&i.start)
    assert.ok(bands.length>=2)
    for(const arc of bands){
      assert.equal(Math.sign(arc.depth-gem.depth),arc.start)
      assert.ok(bands.some(mate=>mate.j===arc.j&&mate.start===-arc.start))
    }
  }
})
