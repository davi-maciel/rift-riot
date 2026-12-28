'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
for(const [,file] of index.split('<script src="src/load.js"')[0].matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {Sets:S}=Riot

// Bound the projected silhouette on eight axes. A gap on any one axis
// proves the entire pair is clear, without relying on viewpoint or z order.
const axes=Array.from({length:8},(_,i)=>[Math.cos(Math.PI*i/8),Math.sin(Math.PI*i/8)])
function include(f,m,v,water){
  for(let i=0;i<v.length;i+=8){
    const x=v[i],y=v[i+1],z=v[i+2]+(m[18]===2?S.spine(x,m[19],true):0)
    const k=1+(m[8]*x+m[9]*y+m[10]*z+m[11])/S.focal
    const py=S.axis+(m[4]*x+m[5]*y+m[6]*z+m[7]-S.axis)/k
    if(py>=water)continue
    const px=320+(m[0]*x+m[1]*y+m[2]*z+m[3]-320)/k
    for(let j=0;j<axes.length;j++){
      const value=px*axes[j][0]+py*axes[j][1]
      f.lo[j]=Math.min(f.lo[j],value);f.hi[j]=Math.max(f.hi[j],value)
    }
  }
}

test('Moonfall separates the airborne schools, including tails, whiskers and flexed fins',()=>{
  const s=new S.BatchList(),put=s.put,rig={lamp(){}}
  const parts=new Set(['carp','carpLip','carpWhisker','koiRuff','koiVeil','silkFin','opercle','oval'])
  let fish,water
  s.put=function(name,...args){
    put.call(this,name,...args)
    if(!parts.has(name))return
    const b=this.batch(name),m=b.data.subarray((b.count-1)*S.stride)
    if(name==='carp')fish.push({d:Math.sign(m[0]),lo:Array(8).fill(Infinity),hi:Array(8).fill(-Infinity)})
    include(fish.at(-1),m,b.model.vertices,water)
  }
  for(const [pan,air,low] of [[-160,0,false],[160,19,false],[0,4,true]]){
    water=223+air*.39/(1+498/S.focal)
    const seen=new Set()
    // Include both shores, the loop and the next ascent. Shift the tail
    // phases every pass so a single choice of crest is not special.
    for(let tick=0;tick<27*60;tick+=5){
      fish=[]
      const ending=tick/60,w={pan,air,rig,ending,t:ending+48*(low?.28:1),low}
      s.begin(w)
      S.koiSchool(s,w)
      const visible=fish.filter(f=>Number.isFinite(f.lo[0]))
      if(visible.length===3)seen.add(visible[0].d)
      for(let i=0;i<visible.length;i++)for(let j=0;j<i;j++){
        const a=visible[i],b=visible[j]
        assert.equal(a.d,b.d,'Opposing schools in flight together at '+ending)
        assert.ok(axes.some((_,k)=>a.lo[k]-b.hi[k]>9||b.lo[k]-a.hi[k]>9),
          'Merged silhouettes at '+ending+' s, pan '+pan)
      }
    }
    assert.deepEqual([...seen],[1,-1])
  }
})

test('the river dragon takes the low pass without stretching its spine or popping in at either wall',()=>{
  assert.ok(S.dragonPath(0)[0]<-175)
  assert.ok(S.dragonPath(11.6,31*10.93)[0]>790)
  let slow=1e3,fast=0,high=360,low=0
  for(let tick=1;tick<=11.6*60;tick++){
    const t=tick/60,a=S.dragonPath(t),b=S.dragonPath((tick-1)/60)
    const ds=Math.hypot(...a.map((x,i)=>x-b[i]))
    assert.ok(a[0]>b[0])
    if(a[0]<0||a[0]>640)continue
    slow=Math.min(slow,ds);fast=Math.max(fast,ds)
    high=Math.min(high,a[1]);low=Math.max(low,a[1])
    let previous=a
    for(let j=1;j<=31;j++){
      const next=S.dragonPath(t,j*10.93)
      const gap=Math.hypot(...next.map((x,i)=>x-previous[i]))
      assert.ok(gap>10.71&&gap<10.94,'Spine spacing '+gap+' at '+t)
      previous=next
    }
  }
  assert.ok(high<67&&low>165)
  assert.ok(fast>slow*2)
})
