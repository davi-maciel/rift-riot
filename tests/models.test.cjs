'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
for(const [,file] of index.split('<script src="src/load.js"')[0].matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {World,Sets:S,viewStage}=Riot
function instances(w,name,pass=0){
  const b=w.list.cache.get(name+pass)
  return Array.from({length:b?.count||0},(_,i)=>b.data.subarray(S.stride*i,S.stride*i+12))
}
const point=(m,p)=>S.point(m,...p)
const length=v=>Math.hypot(...v)
const delta=(a,b)=>a.map((x,i)=>x-b[i])
const scale=(m,i=0)=>Math.hypot(m[i],m[i+4],m[i+8])
function local(m,p){
  const d=delta(p,point(m,[0,0,0]))
  return d.map((_,i)=>(m[i]*d[0]+m[i+4]*d[1]+m[i+8]*d[2])/(scale(m,i)**2))
}
function pose(w,t,dir){
  const g=viewStage(5,t,t,-1,true)
  g.camera={x:480+50*dir,track:480+160*dir,zoom:.76,y:44}
  g.scene.alert=(dir+1)/2
  w.prepare(g)
}
test('billboards retain their pivot, radius and draw order on both sides of a moving deck',()=>{
  const w=new World({c:{}}),s=w.list
  for(let f=0;f<12;f++){
    w.state(viewStage(5,3+f/5))
    s.begin(w)
    const expected=[]
    function lamp(angle){
      const p=point(s.m,[14,2,-3]),r=scale(s.m)
      expected.push(S.transform(new Float32Array(12),0,S.origin,...p,33*r,12*r,1,0,0,angle))
      s.light(14,2,-3,33,12,0xf2c975,.7,angle)
    }
    s.at(305,37,62,()=>{
      lamp(0)
      s.group(3,-5,2,()=>{lamp(-2.78);lamp(0)},.7,.38,f/9,-.7,1.5,.8)
      lamp(f/17)
    },1+f/15,.44,.82,.3)
    s.plane(()=>{lamp(0);lamp(.89)})
    const rear=instances(w,'light',1),front=instances(w,'light',3)
    assert.equal(rear.length,4)
    assert.equal(front.length,2)
    assert.deepEqual([...rear,...front],expected)
    assert.deepEqual([...s.cache.keys()],['light1','light3'])
  }
})
test('every fang stays embedded in its own arch through the bite and the retreat',()=>{
  const w=new World({c:{}})
  let small=100,large=0,n=0
  for(let frame=0;frame<240;frame++){
    const t=frame<180?25+frame/30:48+(frame-180)/30
    pose(w,t,frame%3-1)
    const fangs=instances(w,'fang')
    if(t>=48&&!fangs.length)continue
    assert.equal(fangs.length,27)
    const arches=['palatine','mandible'].map(name=>[instances(w,name)[0],S.models.get(name).curve.p])
    const gap=length(delta(point(arches[0][0],[84,-3,0]),point(arches[1][0],[49,-3,0])))/scale(arches[0][0])
    small=Math.min(gap,small);large=Math.max(gap,large)
    fangs.forEach((m,i)=>{
      const [matrix,knots]=arches[i<14?0:1]
      const root=local(matrix,point(m,[1,0,0]))
      const tip=local(matrix,point(m,[0,1.15,0]))
      const d=Math.min(...knots.map(k=>length(delta(root,k))/k[3]))
      assert.ok(d<.72,'Root outside gum at '+t+' tooth '+i)
      assert.ok((tip[1]-root[1])*(i<14?1:-1)>5)
      assert.ok(tip[0]<root[0],'Tip should point into the mouth')
    })
    n++
  }
  assert.ok(n>180&&large-small>8)
})

test('every pair of opposing teeth has a separating plane during the snap',()=>{
  const w=new World({c:{}})
  const v=S.models.get('fang').pack().vertices
  const shape=Array.from({length:v.length/8},(_,i)=>[v[i*8],v[i*8+1],v[i*8+2]])
  const dot=([x,y,z],p)=>x*p[0]+y*p[1]+z*p[2]
  function extreme(cloud,d,side){
    let best=-Infinity,out
    for(const p of cloud){
      const q=side*dot(d,p)
      if(q>best){best=q;out=p}
    }
    return out
  }
  function separate(a,b,margin){
    // Search the convex hulls for a separating direction. If even the
    // closest projections clear, every triangle in both meshes clears.
    let d=delta(a[0],b[0])
    for(let i=0;i<12;i++){
      const p=delta(extreme(a,d,-1),extreme(b,d,1)),m=dot(d,p),z=dot(d,d)
      if(m>margin*Math.sqrt(z))return true
      const e=delta(d,p),h=Math.min(1,(z-m)/dot(e,e))
      if(!(h>0))break
      d=d.map((x,j)=>x-e[j]*h)
    }
    return false
  }
  for(let i=0;i<144;i++){
    const t=23+i/12
    pose(w,t,i%3-1)
    const teeth=instances(w,'fang').map(m=>shape.map(k=>point(m,k)))
    assert.equal(teeth.length,27)
    const margin=.16*scale(instances(w,'palatine')[0])
    for(let a=0;a<14;a++)for(let b=14;b<27;b++){
      if(!separate(teeth[a],teeth[b],margin))assert.fail('Check fang pair '+a+'/'+b+' at '+t)
    }
  }
})

test('the Leviathan closes both eyelids edge to edge without crushing the irises',()=>{
  const w=new World({c:{}})
  const shell=S.models.get('blinkShell').pack().vertices
  for(let i=-15;i<=15;i++){
    pose(w,56.64+i/60,i%2)
    const lids=instances(w,'blinkShell'),eyes=instances(w,'iris')
    assert.equal(lids.length,4)
    assert.equal(eyes.length,2)
    for(let side=0;side<2;side++){
      const [top,bottom]=lids.slice(side*2,side*2+2)
      const unit=scale(top)/24.6,h=scale(eyes[side],1)/unit
      assert.ok(Math.abs(h-11.3)<.001,'The horizontal iris must retain its full height')
      assert.ok(length(delta(point(top,[0,0,0]),point(bottom,[0,0,0])))<.0001)
      for(let j=0;j<=36;j++){
        const v=shell.subarray(j*8,j*8+3)
        const gap=length(delta(point(top,v),point(bottom,v)))/unit
        if(Math.abs(i)<=2)assert.ok(gap<.001)
        if(Math.abs(i)>=12&&j===18)assert.ok(gap>12.7)
      }
    }
  }
})
// For a point in mantle coordinates cast a ray through the actual
// triangulated shell. A shoulder rim must sit between its two faces.
function shellDepth({vertices:v,indices:ix}){
  const slices=new Map()
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*8,b=ix[i+1]*8,c=ix[i+2]*8
    const x=v[a],y=v[a+1],z=v[a+2]
    const u=v[b]-x,r=v[b+1]-y,d=v[b+2]-z
    const w=v[c]-x,s=v[c+1]-y,e=v[c+2]-z
    const det=u*s-w*r
    if(Math.abs(det)<1e-10)continue
    const face={x,y,z,u,r,d,w,s,e,det}
    const left=Math.floor(Math.min(x,v[b],v[c])/4)
    const right=Math.floor(Math.max(x,v[b],v[c])/4)
    for(let k=left;k<=right;k++){
      if(!slices.has(k))slices.set(k,[])
      slices.get(k).push(face)
    }
  }
  return ([px,py,pz])=>{
    let front=Infinity,back=-Infinity
    for(const {x,y,z,u,r,d,w,s,e,det} of slices.get(Math.floor(px/4))||[]){
      const f=((px-x)*s-(py-y)*w)/det,h=((py-y)*u-(px-x)*r)/det
      if(f< -1e-7||h< -1e-7||f+h>1.0000001)continue
      const at=z+d*f+e*h
      front=Math.min(front,at);back=Math.max(back,at)
    }
    return Math.min(pz-front,back-pz)
  }
}
test('the entire rim of each arm stays inside the animated mantle surface',()=>{
  const w=new World({c:{}})
  const inside=shellDepth(S.models.get('krakenMantle').pack())
  let sampled=0
  for(let i=0;i<144;i++){
    const t=i<90?48.21+i/15:54.21+(i-90)*1.3
    pose(w,t,i%3-1)
    const [body]=instances(w,'krakenMantle')
    const arms=[...w.list.cache.values()].filter(b=>b.count&&b.model.name.startsWith('krakenArm'))
    assert.equal(arms.length,8)
    for(const b of arms){
      const {vertices:v,curve}=b.model
      for(let j=0;j<curve.sides;j++){
        const p=local(body,point(b.data,v.subarray(j*8,j*8+3)))
        const depth=inside(p)
        if(!(depth>.5))assert.fail(b.model.name+' rim '+j+' exposed by '+(-depth)+' at '+t)
        sampled++
      }
    }
  }
  assert.equal(sampled,144*2*(18+16+16+16))
})
test('all eight arm roots stay inside the same mantle throughout the lift',()=>{
  const w=new World({c:{}})
  for(let i=0;i<132;i++){
    pose(w,48.21+i/6,i%3-1)
    const [body]=instances(w,'krakenMantle')
    assert.ok(body)
    const limbs=Array.from(w.list.cache.values()).filter(b=>b.count&&b.model.name.startsWith('krakenArm'))
    assert.equal(limbs.length,8)
    for(const b of limbs){
      const {p,axes}=b.model.curve
      const [y,x,z]=local(body,point(b.data,p[0]))
      assert.ok((x/66)**2+(y/53)**2+(z/47)**2<.91,b.model.name+' has a detached shoulder')
      assert.equal(b.count,1)
      assert.ok(p.at(-1)[3]<.45)
      for(let k=1;k<p.length;k++){
        const a=axes[k-1],c=axes[k]
        assert.ok(a[3]*c[3]+a[4]*c[4]+a[5]*c[5]>.27,'Frame flip on '+b.model.name)
      }
    }
    assert.equal(instances(w,'sucker').length,256)
  }
})
test('Leviathan coils clear their neighbors and keep outward faces as they unfurl',()=>{
  const w=new World({c:{}})
  const times=[48.21,49.5,50.12,51.45,52.2,53.65,55,57,61,65,69.25,75.25,78.03,81.5,96.25,117,121.75]
  for(const [i,t] of times.entries()){
    pose(w,t,i%3-1)
    const coils=[]
    for(const side of ['L','R'])for(let j=0;j<4;j++){
      const {model}=w.list.cache.get('krakenArm'+side+j+'0')
      const {vertices:v,indices:ix}=model
      // Check in local space, before mirroring the left half. At a
      // folded elbow the triangle winding reverses against the normal.
      for(let n=0;n<ix.length;n+=3){
        const a=ix[n]*8,b=ix[n+1]*8,c=ix[n+2]*8
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
        const X=v[c]-v[a],Y=v[c+1]-v[a+1],Z=v[c+2]-v[a+2]
        const dot=(y*Z-z*Y)*v[a+3]+(z*X-x*Z)*v[a+4]+(x*Y-y*X)*v[a+5]
        if(!(dot>=0))assert.fail('Inverted surface on '+model.name+' at '+t)
      }
      coils.push(model.curve.p.map(([x,y,z,r])=>[side==='L'?-x:x,y,z,r]))
    }
    // Compare each cross-section to distant sections of the same arm
    // and to the other seven arms beyond their shared shoulder web.
    for(let j=0;j<8;j++)for(let k=j;k<8;k++){
      const left=coils[j],right=coils[k]
      for(let u=0;u<left.length;u++){
        const [x,y,z,r]=left[u]
        if(j!==k&&x*x+y*y+z*z<88**2)continue
        for(let v=j===k?u+12:0;v<right.length;v++){
          const [X,Y,Z,R]=right[v]
          if(j!==k&&X*X+Y*Y+Z*Z<88**2)continue
          if((x-X)**2+(y-Y)**2+(z-Z)**2<(r+R+1)**2)assert.fail('Touching coils '+j+' and '+k+' at '+t)
        }
      }
    }
  }
})
test('two independent stage views do not share deforming vertex buffers',()=>{
  const a=new World({c:{}}),b=new World({c:{}})
  pose(a,54,1)
  const left=a.list.cache.get('krakenArmL00').model
  const saved=left.vertices.slice()
  pose(b,58,-1)
  const right=b.list.cache.get('krakenArmL00').model
  assert.notEqual(left.vertices,right.vertices)
  assert.deepEqual(saved,left.vertices)
  assert.notDeepEqual(saved,right.vertices)
  pose(a,58,-1)
  assert.deepEqual(left.vertices,right.vertices)
  pose(a,54,1)
  assert.deepEqual(saved,left.vertices)
})

test('the bridge clears the opera house, boats row through the cut and the visitor banks in and out',()=>{
  const w=new World({c:{}}),{cuedX,boatState,canalState,visitState}=S.regatta
  const [open,close]=Riot.shifts[6]
  for(const low of [false,true]){
    w.p.lowFX=low
    const last=[null,null],passed=[0,0,0]
    let prev=Infinity
    for(let n=0;n<=close*60;n++){
      const t=n/60
      w.state(viewStage(6,t,t,-1,true))
      const {start,run,t:time}=canalState(w)
      assert.equal(start,Math.min(open,t)*w.motion)
      for(const i of [0,1]){
        const {x,y,heel,dir}=boatState(time,i,start)
        const px=x-run*(i?1031:1585)
        if(n){
          const q=last[i]
          assert.ok(Math.abs(y-q.y)<.12&&Math.abs(heel-q.heel)<.004)
          // The only reset is offscreen on the canal, never mid-crossing.
          const diff=Math.abs(px-q.px)
          if(diff>7)assert.ok(t<open&&Math.min(px,q.px)<-175&&Math.max(px,q.px)>950)
          if(t<open&&diff<7)assert.ok((px-q.px)*dir>0)
        }
        last[i]={px,y,heel}
      }
      const x=cuedX(w,0)
      if(n)assert.ok(prev>=x&&prev-x<6.1)
      for(let j=-1;j<=1;j++){
        const arch=cuedX(w,j)
        assert.ok(Math.abs(arch-x-j*337)<1e-6)
        if(arch<320&&prev+j*337>=320)passed[j+1]++
      }
      prev=x
    }
    assert.deepEqual(passed,[1,1,1])
    assert.ok(last.every(p=>p.px<-220))
    assert.ok(cuedX(w,1)<-320)
  }
  let previous=visitState(0),lowest=0
  assert.ok(previous.x<-225&&previous.roll>0)
  for(let n=1;n<=690;n++){
    const p=visitState(n/60)
    assert.ok(p.x>=previous.x&&p.x-previous.x<3.6)
    assert.ok(Math.abs(p.y-previous.y)<1&&Math.abs(p.z-previous.z)<1)
    assert.ok(Math.abs(p.roll-previous.roll)<.004&&Math.abs(p.yaw-previous.yaw)<.005)
    lowest=Math.max(lowest,p.y)
    previous=p
  }
  assert.ok(lowest>178&&lowest<185)
  assert.ok(previous.x>900&&previous.y<55&&previous.roll<0)
})

test('the clock bezel has an open centre in the Canvas renderer as it crosses the screen',()=>{
  const rim=S.models.get('astrolabe')
  // Use an annulus for the full sweep. A solid lathed profile changes
  // from a side strip to a filled coin near the camera axis.
  const front=rim.profile.filter(([z])=>z===0).map(([,r])=>r)
  assert.ok(rim.aperture>=Math.min(...front)-1&&rim.aperture<Math.max(...front))
  assert.ok(rim.aperture>70,'the inner illuminated ring has to remain visible')
})

test('the hands stay on the spindle and strike midnight even if a knockout calls the last act early',()=>{
  const w=new World({c:{}})
  for(const start of [30,36,41.5,Riot.encoreAt]){
    let before=null
    for(let n=-1;n<142;n++){
      const t=start+n/60,g=viewStage(6,t,t,-1,true)
      if(n>=0)g.scene.encore=start*60
      g.camera={x:530,track:640,zoom:.76,y:44}
      w.prepare(g)
      const [dial]=instances(w,'astrolabe'),hands=instances(w,'starHand')
      assert.equal(hands.length,4)
      const angles=hands.map((hand,j)=>{
        const [x,y,z]=local(dial,point(hand,[0,0,0]))
        assert.ok(Math.hypot(x,y)<.0001)
        assert.ok(Math.abs(z+6+4*(j>>1)+1.7*(j%2))<.0001)
        const a=Math.atan2(hand[4],hand[0])
        if(n>=57)assert.ok(Math.abs(a)<.00001)
        // A short path can take a hand across the -pi/pi boundary.
        if(before)assert.ok(Math.cos(a-before[j])>.995)
        return a
      })
      assert.ok(Math.abs(angles[0]-angles[1])<1e-6&&Math.abs(angles[2]-angles[3])<1e-6)
      before=angles
    }
  }
})

test('both tiers of the train fan out in mirrored pairs and lock to the chime at either motion setting',()=>{
  const w=new World({c:{}}),cue=Riot.encoreSound[6]
  for(const low of [false,true]){
    w.p.lowFX=low
    let peak=0,when=-1,prior=0
    for(let n=1;n<=cue+110;n++){
      const t=Riot.encoreAt+n/60,g=viewStage(6,t,t,-1,true)
      g.camera={x:480,track:325,zoom:.76,y:44}
      w.prepare(g)
      const fan=instances(w,'trainVane')
      assert.equal(fan.length,35+27+2*11)
      const pose=S.galaPose(w)
      if(w.params.illumination[0]>peak){peak=w.params.illumination[0];when=n}
      assert.ok(pose.spread>=prior&&pose.spread-prior<.013)
      prior=pose.spread
      if(n===cue)assert.equal(pose.spread,1)
      const hub=point(fan[17],[0,0,0])
      for(const [inner,mid,total] of [[false,17,17],[true,48,13]]){
        let lastClick=0
        const axis=fan[mid]
        for(let i=1;i<=total;i++){
          const a=fan[mid-i],b=fan[mid+i]
          const p=local(axis,point(a,[0,0,0])),q=local(axis,point(b,[0,0,0]))
          assert.ok(length(delta(p,q))<.0001)
          for(const blade of [a,b])assert.ok(Math.hypot(blade[3]-hub[0],blade[7]-hub[1])<.0002)
          const left=point(a,[0,-1,0]),right=point(b,[0,-1,0])
          assert.ok(Math.abs(left[0]+right[0]-2*hub[0])<.001)
          assert.ok(Math.abs(left[1]-right[1])<.001&&Math.abs(left[2]-right[2])<.001)
          assert.ok(left[0]<hub[0]&&right[0]>hub[0])
          if(n!==cue)continue
          const vane=S.galaVane(w,pose,i,inner)
          assert.ok(vane.click>lastClick)
          lastClick=vane.click
          if(inner)continue
          const u=(i-1)/16
          assert.ok(Math.abs(vane.click-cue/60-.048-.734*(.45*u+.55*u*u))<.00001)
        }
        if(n===cue)assert.ok(fan[mid+total][3]-point(fan[mid+total],[0,-1,0])[0]<-305)
      }
    }
    assert.equal(when,cue)
    assert.ok(Math.abs(peak-(low?.29:1))<.00001)
  }
})

test('the mechanical throat stays smooth, the head seats in its collar and the beak hinges at the skull',()=>{
  const w=new World({c:{}})
  for(const low of [false,true])for(const alert of [0,1]){
    w.p.lowFX=low
    for(let n=1;n<=710;n+=n<200?1:5){
      const t=Riot.encoreAt+n/60,g=viewStage(6,t,t,-1,true)
      g.scene.alert=alert
      w.prepare(g)
      const throat=w.list.cache.get('pavoneNeck0').model
      checkFaces(throat)
      const [head,neck,bill,jaw,breast]=['pavoneHead','pavoneNeck','pavoneBill','pavoneJaw','pavoneBreast'].map(k=>instances(w,k)[0])
      const hinge=point(neck,throat.curve.p.at(-1))
      assert.ok(length(delta(hinge,point(head,[0,0,0])))<.001)
      assert.ok(length(local(breast,point(neck,throat.curve.p[0])))<9)
      assert.ok(length(delta(local(head,point(bill,[0,0,0])),[10,.57,-1]))<.001)
      assert.ok(length(delta(local(head,point(jaw,[0,0,0])),[11,5,-1]))<.001)
      const tip=local(head,point(jaw,[21,2.11,0]))
      assert.ok(tip[1]>8&&tip[1]<16&&tip[0]>29)
    }
  }
})

test('on both walls the suit passes through the open hatch, including the fingers and backpack',()=>{
  const w=new World({c:{}}),parts=[]
  const put=w.list.put
  let collecting,opening
  // The suit is the last solid assembly in the visitor. Track each
  // primitive, including the articulated legs, before the floor pass.
  w.list.put=function(name,...args){
    put.call(this,name,...args)
    if(name==='liftWell')opening=this.m
    if(name==='evaTorso')collecting=this.m
    if(collecting&&this.pass===0){
      const b=this.batch(name)
      parts.push([b.model,b.data.subarray((b.count-1)*S.stride,b.count*S.stride)])
    }
  }
  let worst=0,crossings=0
  for(let tick=333;tick<=433;tick++){
    const side=tick%2?1:-1
    const g=viewStage(7,31,31,tick/60,true)
    g.camera={x:480+50*side,track:480+160*side,zoom:.76,y:44}
    parts.length=0;collecting=false;opening=null
    w.prepare(g)
    assert.ok(opening)
    assert.equal(instances(w,'tractor',1).length,1)
    if(tick>=432){assert.equal(parts.length,0);continue}
    assert.ok(parts.length>60)
    assert.equal(parts.filter(([m])=>m.name==='elbow').length,4)
    assert.equal(parts.filter(([m])=>m.name==='airline').length,2)
    const body=local(opening,point(collecting,[0,0,0]))
    assert.ok(Math.abs(body[0])<.001&&Math.abs(body[2])<.001)
    for(const [mesh,a] of parts){
      const v=mesh.vertices,b=a[17]>0&&a[17]<1?a[17]:0
      for(let j=0;j<v.length;j+=8){
        const p=S.point(a,v[j]+b*v[j+3],v[j+1]+b*v[j+4],v[j+2]+b*v[j+5])
        const [x,y,z]=local(opening,p)
        if(y<11.9||y>19.1)continue
        worst=Math.max(worst,Math.hypot(x,z))
        crossings++
      }
    }
  }
  assert.ok(crossings>100&&worst>7)
  assert.ok(worst<10.85,'Hatch has an inner radius of 10.9 and the suit occupied '+worst)
})

test('Aurora keeps all four tiers of glazing in front as it banks through the Canvas view',()=>{
  const noop=()=>{}
  const c={beginPath:noop,lineTo:noop,moveTo:noop,closePath:noop,fill:noop,stroke:noop,
    save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,fillRect:noop}
  const p={c,poly:noop,rect:noop,grad:noop,circle:noop,glow:noop}
  const pivots=new Set()
  for(const frame of [1405,1418,1419,1600,1800,2100,2400]){
    const w=new World(p),t=frame/60
    w.prepare(viewStage(7,t,t,-1,true))
    S.fallback(c,p,w)
    const tiers=w.shapes.filter(i=>i.b.model.name==='citadel')
    const material=i=>i.b.data[i.j+15]
    const glazing=tiers.filter(i=>[S.MAT.CABIN,S.MAT.LENS].includes(material(i)))
    assert.equal(glazing.length,4)
    for(const glass of glazing){
      const wall=tiers[tiers.indexOf(glass)-1]
      assert.equal(material(wall),S.MAT.CERAMIC)
      pivots.add(Math.sign(wall.z-glass.z))
      assert.ok(glass.depth<wall.depth,'windows behind the hull on frame '+frame)
    }
  }
  assert.ok(pivots.has(-1)&&pivots.has(1))
})

test('every cratered asteroid is a single closed shell with outward normals',()=>{
  const shapes=new Set()
  for(let i=0;i<6;i++){
    const model=S.models.get('meteoroid'+i).pack()
    const {vertices:v,indices:t}=model
    const edges=new Map()
    let basins=0,lips=0
    for(let j=0;j<v.length;j+=8){
      const n=v.subarray(j+3,j+6)
      assert.ok(Math.abs(length(n)-1)<1e-5)
      assert.ok(v[j]*n[0]+v[j+1]*n[1]+v[j+2]*n[2]>0)
      if(v[j+6]>.78)basins++
      if(v[j+7]>.82)lips++
    }
    assert.ok(basins>=20&&lips>=20)
    shapes.add(v[0])
    for(let j=0;j<t.length;j+=3){
      for(let k=0;k<3;k++){
        const a=t[j+k],b=t[j+(k+1)%3]
        assert.notEqual(a,b)
        const key=Math.min(a,b)*65536+Math.max(a,b)
        edges.set(key,(edges.get(key)||0)+(a<b?1:-1))
      }
    }
    assert.match(model.name,/^meteoroid/)
    assert.equal(v.length/8-edges.size+t.length/3,2)
    for(const n of edges.values())assert.equal(n,0)
  }
  assert.equal(shapes.size,6)
})

test('the reflected side pod and the main drive each keep a plume on the nozzle axis in turns',()=>{
  const w=new World({c:{}})
  let count=0
  for(const sec of [6.41,8.35,22.13,23.17,27.64,28.8,30.71,50.7,52.6,53.88,55.47]){
    w.prepare(viewStage(7,sec,sec,-1,false))
    const bells=instances(w,'vectorBell'),plumes=instances(w,'ionCore')
    assert.equal(bells.length,plumes.length)
    for(let j=0;j<bells.length;j++){
      const origin=local(bells[j],point(plumes[j],[0,0,0]))
      const end=local(bells[j],point(plumes[j],[-28,0,0]))
      assert.ok(length(delta(origin,[0,0,-13]))<.001)
      assert.ok(Math.hypot(...end.slice(0,2))<.001)
      assert.ok(end[2]<-36)
      count++
    }
  }
  assert.ok(count>40)
})

function checkFaces(g){
  const {vertices:v,indices}=g
  for(let k=0;k<indices.length;k+=3){
    const a=indices[k]*8,b=indices[k+1]*8,c=indices[k+2]*8
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
    const u=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2]
    const i=y*r-z*q,j=z*u-x*r,l=x*q-y*u
    if(!(Math.hypot(i,j,l)>1e-12))assert.fail(g.name+' has a collapsed triangle at '+k/3)
    const d=i*(v[a+3]+v[b+3]+v[c+3])+j*(v[a+4]+v[b+4]+v[c+4])+l*(v[a+5]+v[b+5]+v[c+5])
    if(!(d>=-1e-8))assert.fail(g.name+' has an inverted triangle at '+k/3)
  }
}
test('rounded surfaces carry unit normals and face out, including poles and wrapped texture seams',()=>{
  const w=new World({c:{}})
  for(let id=0;id<8;id++)for(const t of [4,21,27,55])w.prepare(viewStage(id,t,t,4,true))
  const wraps={envelope:80,rotor:8,paper:18,anglerCrown:40,anglerChin:40,iris:40,skirt:80,bellJelly:40}
  for(const g of S.models.values()){
    const {vertices:v}=g.pack()
    for(let k=0;k<v.length;k+=8){
      const d=Math.hypot(v[k+3],v[k+4],v[k+5])
      if(!(Math.abs(1-d)<1e-4))assert.fail(g.name+' has no unit normal at '+k/8)
    }
    if(g.name in wraps){
      const n=8*wraps[g.name]
      for(let j=0;j<v.length;j+=n+8){
        for(let i=0;i<6;i++)assert.ok(Math.abs(v[j+i]-v[j+n+i])<.0001,'Visible seam in '+g.name)
      }
    }
    // The torus family expands from its centerline in the vertex shader.
    if(['torus','hoop','loop'].includes(g.name))continue
    checkFaces(g)
  }
})

test('moving tails, whiskers and limbs do not fold back through themselves',()=>{
  const w=new World({c:{}}),checked=new Set()
  for(const id of [1,2,5])for(let i=0;i<93;i++){
    const t=i*.411
    w.prepare(viewStage(id,t,t,3+i%29/10,true))
    for(const b of w.list.cache.values())if(b.count&&b.model.dynamic){
      checkFaces(b.model)
      checked.add(b.model.name)
    }
  }
  for(const name of ['spiritTail2','barbelLeft','whip0'])assert.ok(checked.has(name),name)
})

test('each sucker meets the moving arm at its base with the open lip facing out',()=>{
  const w=new World({c:{}})
  for(const t of [48.33,49.5,51,51.7,52.8,54,55.5,57,61.9,76.33]){
    pose(w,t,1)
    const cups=instances(w,'sucker')
    let next=0
    for(const side of ['L','R'])for(let i=0;i<4;i++){
      const {data,model}=w.list.cache.get('krakenArm'+side+i+'0'),n=[21,17,14,12][i]
      for(let j=0;j<2*n;j++){
        const m=cups[next++]
        const p=local(data,point(m,[0,0,.36])),lip=local(data,point(m,[0,0,-.61]))
        const {curve}=model
        const u=.154+.763*Math.floor(j*.5)/n+.27*(j%2)/n
        const {pos,r}=curve.seat(u,0,0)
        assert.ok(length(delta(p,pos))<.99*r,'Lifted sucker '+next)
        assert.ok(length(delta(lip,pos))>1.02*r,'Hidden opening '+next)
      }
    }
    assert.equal(next,cups.length)
  }
})

test('the fox pivots on alternating planted paws and never steps off the landing caps',()=>{
  const w=new World({c:{}})
  let previous=[],steps=0,contacts=0
  for(let k=0;k<22*60;k+=k>=650&&k<=725?1:11){
    const time=k/60,pose=S.foxPath(time)
    if(pose.phase!=='rail'){previous=[];continue}
    const g=viewStage(1,time,time,-1,true),zoom=k%3?.76:1
    g.camera={x:480+(k%3-1)*65,zoom,y:k%3?44:0}
    w.prepare(g)
    const cap=instances(w,'perch',2).find(m=>Math.abs(m[0]/zoom-54)<.001&&Math.abs(m[3]-w.floor.left-pose.x*zoom)<.001)
    assert.ok(cap)
    const feet=instances(w,'oval',2).filter(m=>Math.abs(scale(m)/zoom-1.09*4.31)<.001)
    assert.equal(feet.length,4)
    const current=feet.map(m=>local(cap,point(m,[0,1,0])))
    let grounded=0
    for(const [i,[x,y,z]] of current.entries()){
      assert.ok(Math.abs(x)<.45&&Math.abs(y)<.45,'Missed the perch at '+time)
      if(z>=-.5){
        contacts++;grounded++
        const old=previous[i]
        if(old&&old[2]>=-.5)assert.ok(Math.hypot(x-old[0],y-old[1])<.01,'Sliding stance at '+time)
      }
    }
    if(grounded===2)steps++
    assert.ok(grounded>=2,'No support at '+time)
    previous=current
  }
  assert.ok(contacts>300&&steps>12)
})

test('all fan propellers on vehicles and buildings share a rotating hub',()=>{
  const w=new World({c:{}})
  let count=0
  for(let id=0;id<8;id++)for(let time of [1,4,12,18,27,29,34,45,55]){
    w.prepare(viewStage(id,time,time,4.7,true))
    const blades=instances(w,'rotor'),hubs=instances(w,'impeller')
    for(const m of blades){
      const center=point(m,[0,0,0])
      assert.ok(hubs.some(h=>length(delta(center,point(h,[0,0,0])))<.001&&Math.abs(scale(m)-scale(h))<.001))
      count++
    }
  }
  assert.ok(count>90)
})

test('the bathyscaphe has a seated hub, a narrow spindle and five blades inside the guard',()=>{
  const w=new World({c:{}})
  const blade=S.models.get('rotor').pack().vertices
  const rim=17.5*Math.cos(Math.PI/20)
  for(let i=0;i<=60;i++){
    w.prepare(viewStage(5,32+i/60,32+i/60,4.75+i/60,true))
    const guard=instances(w,'shaftGuard')[0],hub=instances(w,'impeller')[0],blades=instances(w,'rotor')
    const unit=scale(guard),r=.19*scale(hub)/unit
    assert.ok(length(local(guard,point(hub,[0,0,0])))<.0001)
    const shaft=instances(w,'drum').find(m=>{
      const [x,y,z]=local(guard,point(m,[0,0,0]))
      const half=.5*scale(m,2)/unit
      return Math.hypot(x,y)<.0001&&z-half<0&&z+half>6.4
    })
    assert.ok(shaft&&scale(shaft)/unit<r*.57)
    assert.equal(blades.length,5)
    for(const m of blades){
      let foot=Infinity,tip=0
      for(let k=0;k<blade.length;k+=8){
        const [x,y,z]=local(guard,point(m,blade.subarray(k,k+3)))
        const radius=Math.hypot(x,y)
        assert.ok(radius<rim-.31&&Math.abs(z)<1.4)
        foot=Math.min(foot,radius);tip=Math.max(tip,radius)
      }
      assert.ok(foot<.6*r&&tip>16.5)
    }
  }
})

test('a later stage cannot replace the Aurora’s foil or plating with a namesake',()=>{
  for(const name of ['keel','auroraKeel','stabilizer','auroraFin']){
    const g=S.models.get(name)
    assert.ok(g)
    assert.throws(()=>new S.Model(name),/Duplicate mesh name/)
    assert.equal(S.models.get(name),g)
  }
  const w=new World({c:{}})
  w.prepare(viewStage(7,27,27,-1,true))
  for(const part of ['auroraKeel','auroraFin'])assert.equal(instances(w,part).length,2)
  for(const part of ['keel','stabilizer'])assert.equal(instances(w,part).length,0)
})

test('wheel treads meet the rails, flanges clear them and pickup shoes stay on the wire',()=>{
  const w=new World({c:{}})
  const near=(a,b)=>Math.abs(a-b)<.0002
  // Find the actual running surface and flange on the lathed tread.
  const v=S.models.get('tread').pack().vertices
  let roll=0,flange=Infinity
  for(let j=0;j<v.length;j+=8)if(Math.abs(v[j+2])<1.7)roll=Math.max(roll,v[j+1])
  for(let j=0;j<v.length;j+=8)if(v[j+1]>roll+.01)flange=Math.min(flange,v[j+2])
  assert.ok(near(roll,6.8)&&near(flange,1.8))
  for(const [id,z,size,width,height,span] of [
    [0,293,.9,1380,2,1248],[2,1158,.46,1284,1.32,1000]
  ]){
    const k=1+z/S.focal
    let contacts=0,pickups=0
    for(let i=0;i<19;i++){
      const time=1.3+i*.43,g=viewStage(id,time,time,3.4,true)
      const d=i%3-1
      g.camera={x:480+50*d,track:480+160*d,zoom:i%2?.76:1,y:i%2?44:0}
      w.prepare(g)
      const boxes=instances(w,'box')
      const rails=boxes.filter(m=>near(scale(m),width*k)&&near(scale(m,1),height*k))
      assert.equal(rails.length,2)
      const wire=instances(w,'bar').find(m=>near(scale(m,2),span*k))
      assert.ok(wire)
      for(const m of instances(w,'tread')){
        const foot=point(m,[0,roll,0])
        if(Math.abs(foot[0]-320)>k*382)continue
        const rail=rails.find(r=>Math.abs(local(r,foot)[2])<.1)
        assert.ok(rail&&near(local(rail,foot)[1],-.5),'wheel above or inside track '+id)
        assert.ok(Math.abs(local(rail,point(m,[0,roll,flange]))[2])>.5)
        contacts++
      }
      for(const m of boxes){
        if(!near(scale(m),9*k*size)||!near(scale(m,2),16*k*size))continue
        const shoe=point(m,[0,-.5,0])
        if(Math.abs(shoe[0]-320)>k*382)continue
        assert.ok(Math.hypot(shoe[1]-wire[7],shoe[2]-wire[11])<scale(wire))
        pickups++
      }
    }
    assert.ok(contacts>45&&pickups>5,id+' rollers '+contacts+' collectors '+pickups)
  }
})

test('the three rotating bands clear the guardian’s palm and fingertips and stay in frame',()=>{
  const w=new World({c:{}})
  const {put}=w.list
  let phase,hand,rings
  // Work in the real pose, including camera depth, shoulder roll and
  // articulation. The band radius is read from its transform.
  w.list.put=function(name,...args){
    put.call(this,name,...args)
    if(name==='stoneForearm')phase='wrist'
    if(name==='gemSocket')phase='rings'
    if(!phase)return
    const b=this.batch(name),i=(b.count-1)*S.stride,m=b.data.subarray(i,i+S.stride)
    if(phase==='wrist'){
      if(['fingerBone','stoneNail','handCuff','bracelet','pod','lozenge'].includes(name))
        hand.push({m,v:b.model.vertices})
    }else if(name==='torus'&&m[17]>.025&&args[3]>29){
      rings.push({m,r:args[3]})
    }else if(name==='jewel'&&args[3]>12)phase=null
  }
  for(const low of [false,true])for(const time of [50.3,50.55,50.75,51,51.46,51.6,52,52.3,52.9,53.72,54.5,57.4,77.8,91.8]){
    const g=viewStage(3,time,time,-1,true)
    w.p.lowFX=low
    rings=[];hand=[];phase=null
    w.prepare(g)
    assert.equal(rings.length,3)
    assert.ok(hand.length>=40)
    for(const [i,{m,r}] of rings.entries()){
      const k=scale(m)/r
      // The inset jewels extend just over four units either side.
      if(i)assert.ok(r-rings[i-1].r>9)
      const y=m[7]-Math.hypot(m[4],m[5])-5*k
      assert.ok(146+(y-146)/(1+m[11]/S.focal)>0)
      for(const {m:part,v} of hand){
        for(let j=0;j<v.length;j+=8){
          const p=point(part,[v[j],v[j+1],v[j+2]])
          const x=p[0]-m[3],y=p[1]-m[7],z=p[2]-m[11]
          const h=(x*m[2]+y*m[6]+z*m[10])/(k*k*r)
          if(Math.abs(h)>7)continue
          const d=Math.sqrt(Math.max(0,(x*x+y*y+z*z)/(k*k)-h*h))
          assert.ok(Math.hypot(d-r,h)>6,'ring '+i+' at '+time)
        }
      }
    }
  }
})

test('the arcade player stays seated with both hands on the controls through the blackout',()=>{
  const w=new World({c:{}})
  let left=Infinity,right=-Infinity,up=Infinity,down=-Infinity
  for(let i=0;i<=90;i++){
    const t=11+i/12
    w.prepare(viewStage(2,t,t,-1,true))
    const shells=instances(w,'candyShell')
    assert.equal(shells.length,20)
    const cab=shells[13],unit=scale(cab),at=m=>local(cab,point(m,[0,0,0]))
    const parts=(name,size,pass=0)=>instances(w,name,pass).filter(m=>{
      if(Math.abs(scale(m)/unit-size)>.002)return false
      const [x,,z]=at(m)
      return Math.abs(x)<(size===142?60:11)&&Math.abs(z+16)<23
    })
    const [street]=parts('cut',142,2),ground=at(street)[1]-.5*scale(street,1)/unit
    for(const base of [parts('cut',13)[0],parts('cut',21)[0]]){
      const below=at(base)[1]+.5*scale(base,1)/unit-ground
      assert.ok(below>=0&&below<.2)
    }
    const [cushion]=parts('drum',6.48),[body]=parts('pod',5.02)
    const seat=at(cushion)[1]-.5*scale(cushion,2)/unit
    const contact=at(body)[1]+scale(body,1)/unit-seat
    assert.ok(contact>0&&contact<1)
    const palms=parts('bead',1.71).map(at).sort((a,b)=>a[0]-b[0])
    const knob=at(parts('bead',1.49)[0])
    assert.ok(length(delta(palms[0],knob))<.001)
    const button=parts('drum',.99).find(m=>Math.abs(at(m)[0]-palms[1][0])<.02)
    const [x,y,z]=delta(at(button),palms[1])
    assert.ok(Math.hypot(x,z)<.001&&Math.abs(y-1.42)<.001)
    const look=at(parts('pod',5.74)[0])[2]-at(parts('pod',6.44)[0])[2]
    if(t<14||t>17.8)assert.ok(look>4)
    if(t>15&&t<16.6)assert.ok(look< -4)
    left=Math.min(left,knob[0]);right=Math.max(right,knob[0])
    up=Math.min(up,palms[1][1]);down=Math.max(down,palms[1][1])
  }
  assert.ok(right-left>2.8&&down-up>.64)
})

test('Neon Ward keeps the street lamps lit during a full chase and broadcast',()=>{
  const w=new World({c:{}})
  for(const t of [54.3,55]){
    w.prepare(viewStage(2,t,t,4.2,true))
    assert.equal(w.params.film[1],12)
    assert.ok(S.lampLimit>=w.params.film[1]+9)
  }
})
