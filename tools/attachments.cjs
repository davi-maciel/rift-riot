// Look for disconnected groups as well as single loose pieces. Project the
// posed vertices onto thirteen directions. A separating gap is sufficient
// to rule out a connection. Overlap alone cannot prove contact, so the
// model tests also check the actual sockets, curves and mating surfaces.
'use strict'
const {stack}=require('./model-trace.cjs')
require('../demos/lenses.js')
const {Sets:S,stages,study,viewStage,World}=Riot
const {abs,hypot,max,min,sin,cos}=Math
const w=new World({c:{}})
const material=Object.fromEntries(Object.entries(S.MAT).map(([k,v])=>[v,k]))
const dirs=[
  [1,0,0],[0,1,0],[0,0,1],
  [1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1],
  [1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1]
].map(v=>v.map(s=>s/hypot(...v)))
const lim=k=>max(0,min(1,k))

// Match the mesh vertex shader, including the animated silhouettes.
// Read the current buffer so dynamic arms, whiskers and branches use
// their actual skin, even on the very first tick of a new arena.
function bounds(a,k,g){
  const l=new Float32Array(dirs.length).fill(Infinity)
  const h=new Float32Array(dirs.length).fill(-Infinity)
  const v=g.vertices,rig=a[k+18],p=a[k+19],r=rig<.5&&a[k+17]>0&&a[k+17]<1?a[k+17]:0
  if(!Number.isInteger(rig)||rig<0||rig>11)throw Error('Unknown vertex rig '+rig+' on '+g.name)
  for(let i=0;i<v.length;i+=8){
    let x=v[i]+r*v[i+3],y=v[i+1]+r*v[i+4],z=v[i+2]+r*v[i+5]
    if(rig===1)y+=S.spine(x,p)
    if(rig===2||rig===3)z+=S.spine(x,p,true)
    if(rig===4){
      const u=lim(x+.5)
      z+=u*.27*sin(w.t*3+p+6.4*x);y+=u*.12*sin(w.t*2.8+p+5*x)+.091*u*u
    }
    if(rig===5){
      const u=lim((abs(z)-9)/30)
      y-=24*u*u*sin(p-1.88*u)
    }
    if(rig===6){
      const id=Math.floor(v[i+6]*.5)-1,k=sin(p)
      x*=1+.132*k;z*=1+.132*k
      if(y>0&&id>=0){
        const a=(id<10?id*.1:(id-10)*.25)*Math.PI*2,q=p-.084*y
        const radial=.42*sin(p-.118*y),tangent=.22*sin(q+a)
        x+=.141*y*(.73*sin(q)+radial*cos(a)-tangent*sin(a))
        z+=.141*y*(.39*cos(q)+radial*sin(a)+tangent*cos(a))
      }
      y*=1-k*(y>0?.078:.17)
    }
    if(rig===7){
      const u=lim(-y)
      x+=1.72*u*u*sin(p-2.14*u);z+=.45*u*cos(p-.91*u)
    }
    if(rig===8){
      const u=lim(y*.015)
      z+=u*8*sin(p*1.43+x*.068-u);x+=u*u*9*cos(p*1.33-u)
    }
    if(rig===9){
      const u=lim(z/61)
      y+=u*u*9*sin(p-1.54*u)
    }
    if(rig===10){
      const u=y+.5
      z+=u*.16*sin(p*2.6+x*4-1.38*u);x+=u*.07*sin(p*2.1-u*.92)
      y+=u*.033*sin(p+x*7.6)
    }
    if(rig===11){
      const u=lim(-x/32)
      y+=u*3.6*sin(p*9+x*.24);z+=u*3.1*cos(p*6.2+x*.19)
    }
    const X=a[k]*x+a[k+1]*y+a[k+2]*z+a[k+3]
    const Y=a[k+4]*x+a[k+5]*y+a[k+6]*z+a[k+7]
    const Z=a[k+8]*x+a[k+9]*y+a[k+10]*z+a[k+11]
    for(let j=0;j<dirs.length;j++){
      const d=dirs[j],n=X*d[0]+Y*d[1]+Z*d[2]
      if(l[j]>n)l[j]=n
      if(h[j]<n)h[j]=n
    }
  }
  const m=S.focal/(S.focal+(h[2]+l[2])/2)
  const x=320+((l[0]+h[0])*.5-320)*m,y=S.axis+((l[1]+h[1])*.5-S.axis)*m
  const size=max(h[0]-l[0],h[1]-l[1])*m
  return {l,h,x,y,m,name:g.name,mat:material[a[k+15]],path:stack.at(-1),size}
}

// Each absolute anchor represents a separate set of props. A foreground
// railing or a nearby building must not hold another object together.
let groups,active,parts=0
for(const name of ['at','plane']){
  const original=S.BatchList.prototype[name]
  S.BatchList.prototype[name]=function(...args){
    const prev=active
    active=[]
    groups.push(active)
    try{return original.apply(this,args)}finally{active=prev}
  }
}
const put=S.BatchList.prototype.put
S.BatchList.prototype.put=function(name,...args){
  put.call(this,name,...args)
  const b=this.batch(name)
  active.push(bounds(b.data,(b.count-1)*S.stride,b.model))
  parts++
}
function gap(a,b,limit){
  let q=0
  for(let j=0;j<dirs.length;j++){
    q=max(q,a.l[j]-b.h[j],b.l[j]-a.h[j])
    if(q>limit)break
  }
  return q
}
function clusters(g){
  g.sort((a,b)=>a.l[0]-b.l[0])
  const root=g.map((a,i)=>i),find=i=>(root[i]===i?i:root[i]=find(root[i]))
  for(let i=0;i<g.length;i++){
    const a=g[i],pad=.165/a.m
    for(let j=i+1;j<g.length;j++){
      const b=g[j]
      if(b.l[0]>a.h[0]+pad)break
      if(find(i)!==find(j)&&gap(a,b,pad)<=pad)root[find(j)]=find(i)
    }
  }
  const result=new Map()
  for(let i=0;i<g.length;i++){
    const a=find(i)
    if(!result.has(a))result.set(a,[])
    result.get(a).push(g[i])
  }
  return [...result.values()].sort((a,b)=>b.length-a.length)
}
// Separate objects by design. Check for complete assemblies, so for
// example a free swimmer is valid but a loose tail still gets flagged.
function independent(big,group){
  const {path,name,mat}=big
  switch(path){
    case 'shrine.pilgrimage':return name==='tip'&&group.length>=78 // far shore
    case 'spirits.dragonHead':return name==='torus'&&group.length===2 // pearl
    case 'ward.broadcast':return name==='box'&&mat==='PAINT'&&big.size>150 // TV wipe
    case 'ward.puppet':return mat==='SCREEN'&&group.length>=12
    case 'isles.offering':return name==='torus'&&group.length===83 // levitating jewel
    case 'ocean.humpback':return name==='bead'&&mat==='LAMP' // spout
    case 'hadal.school':return name==='butterflyFish'&&group.length%7===0
    case 'furnace.eruption':return mat==='CLINKER'
    case 'space.astronaut':return group.length===71 // inside tractor beam
    default:return false
  }
}
const findings=new Map()
function inspect(shot){
  active=[];groups=[active]
  w.prepare(shot)
  for(const g of groups){
    if(g.length<2)continue
    const all=clusters(g)
    for(const group of all.slice(1)){
      const big=group.reduce((a,b)=>b.size>a.size?b:a)
      if(big.y< -5||big.y>332||big.x>660||big.x< -14||big.size<1.28||independent(big,group))continue
      let m=Infinity,near
      for(const a of group)for(const b of g){
        if(group.includes(b))continue
        const d=gap(a,b,m)
        if(d<m){m=d;near=b}
      }
      if(!near||m*big.m<.32)continue
      const key=[big.path,big.name,big.mat,group.length+' pieces','near',near.name].join(' ')
      const value=+(m*big.m).toFixed(2)
      if(!findings.has(key)||value>findings.get(key).gap){
        findings.set(key,{stage:shot.stage,tick:shot.tick,x:Math.round(big.x),y:Math.round(big.y),gap:value})
      }
    }
  }
}
const times=[1.6,3.5,5.5,6.9,11,14,17.35,18.26,20.5,21.4,22,24.56,25.5,27,28.36,
  31.8,34.4,43.8,49.3,50.1,51.34,52,53.56,54.7,55.87,56.3,57.24,63.42,81.25]
for(const {id,name} of stages){
  const first=parts
  for(const t of times)inspect(viewStage(id,t,t,3.22+t%4*1.15,true))
  for(const v of study.views[id]){
    for(const k of [-1,0,1]){
      const dt=v.radius*k/60,t=v.tick/60+dt
      const g=viewStage(id,t,t,v.guest<0?-1:v.guest+dt,true)
      g.scene.alert=abs(k)
      inspect(g)
    }
  }
  console.log(name,parts-first,'solid instances')
}
for(const [key,info] of findings)console.error(key,info)
if(findings.size)throw Error('Inspect '+findings.size+' possible gaps in the model viewer')
console.log(parts,'solid instances checked in',times.length*stages.length+study.views.flat().length*3,'sampled poses')

// Verify the detector on a fresh pose with one deliberately displaced
// tooth. This changes only the local audit instance, after counting.
const auditPut=w.list.put
let displaced=false
w.list.put=function(name,...args){
  if(!displaced&&name==='fang'){args[0]+=56;displaced=true}
  return auditPut.call(this,name,...args)
}
inspect(viewStage(5,27.6,27.6,-1,true))
if(!displaced||findings.size!==1||![...findings.keys()][0].startsWith('abyss.teeth fang ')){
  throw Error('The deliberately displaced tooth was not isolated')
}
console.log('Control pose correctly identified one disconnected fang.')
