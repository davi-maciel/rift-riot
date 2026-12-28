'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
// Use the live scene graph from the release entry point. The archived
// painted renderer also has a World class with different camera rules.
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')
const modules=[...index.matchAll(/src="(src\/\w+\.js)"/g)].map(m=>m[1])
for(const file of modules.slice(0,modules.indexOf('src/load.js')))require('../'+file)
const {World,Sets:S,Match,viewStage,stages,B}=Riot

function jump(side,high){
  // Brass needs the widest lens. Let the track settle completely before
  // launching so the camera has no horizontal velocity at takeoff.
  const g=new Match({skip:true,p1:[2,1,0]})
  g.point(0).x=416+330*side
  g.point(1).x=544+330*side
  for(let i=-128;i<0;i++)g.step(high&&i>=-3?B.down:0)
  const path=[{...g.camera}]
  let peak=0,top=0
  for(let i=0;i<150;i++){
    g.step(i===0?B.up:0)
    if(g.point(0).y>top){top=g.point(0).y;peak=i+1}
    path.push({...g.camera})
  }
  assert.ok(high?top>220:top>80&&top<130)
  assert.ok(path.at(-1).zoom>.999&&path.at(-1).y<.001)
  return [path[0],path[peak],path[peak*2],path.at(-1)]
}

function solids(w,g){
  // Freeze the stage timeline. Every solid in front must stay registered
  // to the feet, every solid behind may rise by depth but never slide in X.
  w.prepare(g)
  const out=new Map(),f=w.floor
  const depthScale=w.p.lowFX?.38:1
  assert.equal(w.params.cam[0],(g.camera.track-480)*depthScale)
  assert.equal(w.params.cam[1],g.camera.y*depthScale)
  let deck=0
  for(const [name,b] of w.list.cache){
    if(!b.count||b.pass%2)continue
    const a=b.data.slice(0,S.stride*b.count)
    for(let i=0;i<a.length;i+=S.stride){
      if(a[i+18]<0){
        deck++
        a[i+3]-=f.left-w.ox
        a[i+7]-=f.y-w.oy
        for(let j=0;j<12;j++)a[i+j]/=f.zoom
      }else a[i+7]=(a[i+7]-S.axis)/(1+a[i+11]/S.focal)
    }
    out.set(name,a)
  }
  assert.ok(deck>0)
  return out
}

test('normal and super jumps preserve all eight stages at centre and both walls',()=>{
  const w=new World({c:{}})
  for(const side of [-1,0,1])for(const high of [false,true]){
    const cameras=jump(side,high)
    for(const {id,name} of stages)for(const low of [false,true]){
      const t=side<0?2:side>0?56:Riot.crossing[id]
      const g=viewStage(id,t,t,4.4,true)
      w.p.lowFX=low
      g.camera=cameras[0]
      const before=solids(w,g)
      for(const camera of cameras.slice(1)){
        g.camera=camera
        const next=solids(w,g)
        assert.equal(next.size,before.size)
        for(const [key,a] of before){
          const b=next.get(key)
          assert.equal(a.length,b?.length,name+' '+key)
          let worst=0
          for(let i=0;i<a.length;i+=S.stride)for(let j=0;j<12;j++){
            const move=b[i+j]-a[i+j]
            // Vertical parallax can lag the camera but must not reverse
            // direction or outrun it. The deck has already been unscaled.
            const distance=j===7&&a[i+18]>=0?Math.max(-move,move-camera.y):Math.abs(move)
            worst=Math.max(worst,distance)
          }
          assert.ok(worst<.0005,name+' '+key+' shifted by '+worst)
        }
      }
    }
  }
})

test('Neon Ward lane markings share the storefront camera and the pavement overlaps the curb at maximum zoom out',()=>{
  const w=new World({c:{}}),g=viewStage(2,54,54,-1,true)
  for(const low of [false,true])for(const side of [-1,0,1]){
    w.p.lowFX=low
    const path=jump(side,true)
    path.push({x:480,track:480+side*160,zoom:2/3,y:57})
    for(const camera of path){
      g.camera=camera
      w.prepare(g)
      const b=w.list.passes[2].get('box'),a=b.data
      let street,deck,paint=0
      for(let i=0;i<b.count*S.stride;i+=S.stride){
        if(a[i+15]===S.MAT.TILE){
          if(a[i+18]<0)deck=a[i+11]+a[i+10]*.5
          else street=a[i+11]-a[i+10]*.5
        }
        if(a[i+15]!==S.MAT.PAINT||a[i+11]<300)continue
        const x=a[i+3],z=a[i+11],k=1+z/S.focal
        const centre=320+(x-320)/k
        const expected=320+((paint-10)*99-.83*w.pan)/k
        assert.ok(Math.abs(centre-expected)<.001,'detached road marking '+paint)
        const height=S.axis+(a[i+7]+.22-S.axis)/k
        assert.ok(Math.abs(height-w.ward.road(z)-.83*w.air/k)<.001)
        paint++
      }
      assert.equal(paint,21)
      assert.ok(deck>street,'view through the pavement at the curb')
    }
  }
})
