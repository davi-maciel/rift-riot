'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','registry','acting','paint','pixels','forms'])require('../src/'+name+'.js')
const archive=Riot.forms
require('../src/drills.js')
const {fighters,cell,forms,legacyForms,idlePose,legacyIdlePose}=Riot
const reel=[0,1,5,3,2,7,4,6],length=Math.round(16*3600/116)
const tick=(id,n)=>reel.indexOf(id)*length+n
const frame=(id,n,api=forms)=>api.form(id,n/length,tick(id,n))
const shot=(id,api)=>Array.from({length},(_,n)=>frame(id,n,api))
const changes=frames=>frames.filter((f,n)=>f.pose!==frames[n-1]?.pose)
const count=frames=>new Set(frames.map(f=>f.pose)).size

test('all eight title performances preserve the archived clock, camera and landings',()=>{
  assert.equal(legacyForms,archive)
  for(const {id,name} of fighters){
    const old=shot(id,archive),current=shot(id)
    const active=current.filter(f=>!f.idle),before=old.filter(f=>!f.idle)
    assert.ok(count(active)>=count(before)*2,name+' active drawings')
    assert.ok(changes(active).length>=50,name+' exposures')
    const scales=new Map()
    let hold=0
    for(const [n,f] of current.entries()){
      const label=name+' tick '+n+' drawing '+f.pose
      for(const key of ['id','u','idle','base','follow','y','land'])assert.equal(f[key],old[n][key],label+' '+key)
      if(f.idle){
        assert.equal(f.pose,idlePose(id,tick(id,n)),label)
        assert.equal(old[n].pose,legacyIdlePose(id,tick(id,n)),label)
        assert.equal(f.scale,f.base,label)
      }else{
        assert.ok(old[n].pose<48&&f.pose>=65&&f.pose<369,label)
        hold=current[n-1]?.pose===f.pose?hold+1:1
        assert.ok(hold<=15,label+' held '+hold)
      }
      assert.ok(Number.isInteger(f.height)&&f.height>=0,label)
      assert.ok(Number.isInteger(f.x)&&Math.abs(f.x-f.follow)<=20,label)
      assert.ok(f.scale>=.93*f.base&&f.scale<=1.07*f.base,label)
      if(scales.has(f.pose))assert.equal(f.scale,scales.get(f.pose),label+' changed size')
      scales.set(f.pose,f.scale)
      const {h,py,image}=cell(id,f.pose)
      assert.equal(image,'motion'+id,label)
      assert.ok(f.height+py*f.scale<282,label+' top cropped')
      if(!f.idle){
        const toe=f.height+(py-h)*f.scale
        assert.ok(toe>=0,label+' below the deck')
        if(!f.y&&id!==6)assert.equal(toe,0,label+' off the deck')
      }
    }
  }
})

test('support shoes stay within a single deck pixel across every kick and retraction',()=>{
  // Supporting soles measured on the final atlas, before title scaling.
  // Sample at the actual 60 Hz cadence, including half-pixel shoe centers.
  const phrases=[
    [1,78,164,{171:.5,172:-3.5,174:-8.5,175:-8.5,267:4.5,268:-4.5}],
    [1,225,269,{171:.5,172:-3.5,174:-8.5,175:-8.5,267:4.5,268:-4.5}],
    [3,74,99,{162:10,163:10,166:16,168:9.5}],
    [3,228,280,{162:10,163:10,166:16,167:11,168:9.5,269:1.5}],
    [5,196,275,{165:2,166:1,167:-5.5,168:-.5,169:.5,171:8,172:17.5,173:13,174:11}],
    [7,283,307,{252:-18.5,254:-8,255:-7}]
  ]
  for(const [id,start,end,sole] of phrases){
    const frames=shot(id).filter(f=>f.u>=start&&f.u<end)
    assert.ok(count(frames)>=3)
    assert.ok(frames.every(f=>!f.height))
    const marks=frames.map(f=>f.x+sole[f.pose]*f.scale)
    assert.ok(Math.max(...marks)-Math.min(...marks)<=1,fighters[id].name+' at '+start)
  }
})

test('jumping bodies travel continuously even through folded legs and the somersault',()=>{
  // Opaque centers measured as percentages up from the trimmed PNG edge.
  // Resolve against the shipped atlas to catch changes in size or pivot.
  // A plain bounding box would falsely flag Zuri extending into a split.
  const centers={
    0:{67:50,71:52,75:47,76:50,258:47,259:56,260:60,261:55,262:57,263:53},
    1:{67:47,69:52,72:56,75:58,225:57,226:50,227:56,327:54},
    3:{66:49,67:46,69:56,70:52,71:55,72:41,73:49,74:57,75:53,76:50},
    4:{74:56,75:47,76:39,250:55,251:53,274:53,275:52,315:42,316:56},
    7:{66:45,69:49,70:52,71:53,74:58,76:48,225:57,226:56,227:53,228:54,229:58,
      230:58,231:56,232:56,233:54,234:53,235:53,236:57,263:50}
  }
  for(const {id,name} of fighters){
    let prev
    for(const f of shot(id)){
      if(!f.y){prev=null;continue}
      const {h,py}=cell(id,f.pose)
      const percent=id===6?50:centers[id][f.pose]
      const cy=f.height+f.scale*(py-h+h*percent/100)
      assert.ok(Number.isFinite(cy)&&(!prev||Math.abs(cy-prev)<=16),name+' airborne '+f.pose)
      prev=cy
    }
  }
})

test('each signature beat lights the registered extremity and leaves the transform balanced',()=>{
  const beats=[[244,260,64,147],[130,268,96,129],[149,331,94,103],[191,72,89,70],
    [210,316,123,89],[245,172,106,139],[213,363,57,138],[220,226,106,84]]
  for(const {id,name} of fighters){
    const [mark,pose,x,y]=beats[id],n=Math.round(mark*length/384)
    const f=frame(id,n),px=320+f.x,feet=298
    assert.equal(f.pose,pose,name)
    let dx=0,dy=0,seen=false
    const stack=[],c={
      save(){stack.push([dx,dy])},
      restore(){[dx,dy]=stack.pop()},
      translate(x,y){dx+=x;dy+=y},
      scale(){},
      fillRect(u,v,w,h){
        assert.ok(Number.isFinite(dx+dy+u+v+w+h))
        if(Math.abs(dx+u-px-f.scale*x)<1&&Math.abs(dy+v-feet+f.height+f.scale*y)<1)seen=true
      }
    }
    for(const back of [true,false])forms.accent({c,cel(){}},f,px,feet,tick(id,n),back)
    assert.ok(seen,name+' missing contact light')
    assert.deepEqual([dx,dy,stack.length],[0,0,0],name)
  }
})

test('both performances scrub independently and reduced motion holds the registered idle',()=>{
  for(const {id} of fighters){
    const f=frame(id,301),old=frame(id,301,archive)
    for(const n of [0,421,88,490,184]){
      assert.deepEqual(forms.form(id,n/length,60,true),forms.form(id,0,60))
      assert.equal(forms.form(id,n/length,60,true).pose,idlePose(id,60))
      frame(id,n,archive)
    }
    assert.deepEqual(frame(id,301),f)
    assert.deepEqual(frame(id,301,archive),old)
  }
})
