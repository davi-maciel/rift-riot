'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const index=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').split('<script src="src/load.js"')[0]
for(const [,file] of index.matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {Sets:S,World,viewStage}=Riot
const {expressPaths:sky,hadalPaths:sea}=S

test('Hadal meters retain the 25 m calibration and a readable panel through a superjump',()=>{
  const world=new World({c:{}})
  for(const t of [0,5,21,27,48,55,98,512]){
    const metres=Math.floor(S.hadalDepth(t))
    assert.equal(metres,75+Math.floor(25*t*85/104))
    const expected=[...String(metres)].reduce((a,k)=>a+[6,2,5,5,4,5,6,3,7,6][k],0)
    for(const side of [-1,0,1])for(const low of [false,true]){
      const g=viewStage(5,t,t+7,-1,true)
      g.camera={x:480+side*55,track:480+side*160,y:107,zoom:.73}
      world.p.lowFX=low
      world.prepare(g)
      const {count,data}=world.list.cache.get('box0')
      let left=0,right=0,all=0
      for(let i=0;i<count*S.stride;i+=S.stride){
        if(data[i+15]!==S.MAT.LAMP||Math.round(data[i+12]*255)!==167||
           Math.round(data[i+13]*255)!==255||Math.round(data[i+14]*255)!==250)continue
        all++
        const k=1+data[i+11]/S.focal
        const x=320+(data[i+3]-320)/k,y=S.axis+(data[i+7]-S.axis)/k
        if(x>4&&x<636&&y>52&&y<241)x<320?left++:right++
      }
      assert.equal(all,expected*2)
      assert.equal(Math.max(left,right),expected,'one complete repeated readout must be in frame')
    }
  }
})

test('all 256 cup seats stay on the oral side as the eight arms rise, turn and uncurl',()=>{
  const world=new World({c:{}})
  for(let i=0;i<64;i++){
    const t=i<32?48.23+i*.19:54.2+(i-32)*1.86
    const g=viewStage(5,t)
    g.scene.alert=(i%3)*.5
    world.p.lowFX=i%4===1
    world.prepare(g)
    for(const side of ['L','R'])for(const [j,count] of [21,17,14,12].entries()){
      const {curve}=world.list.cache.get('krakenArm'+side+j+'0').model
      for(let a=0;a<count;a++)for(const row of [-1,1]){
        const u=.154+(.763*a+.135*(row+1))/count
        const {normal:[nx,ny],tangent:[dx,dy]}=curve.seat(u,row*.415)
        // Project into one arm's local plane before the left half is
        // mirrored. Down on a straight arm becomes inward on a curl.
        assert.ok((ny*dx-nx*dy)/Math.hypot(dx,dy)>.32,'Dorsal cup on arm '+side+j+' at '+t)
      }
    }
  }
})

test('the adult coasts at depth and blows in frame while the calf follows its own strokes',()=>{
  for(let i=0;i<1200;i++){
    const t=i/60,a=sky.whale(t),b=sky.whale(t,true)
    assert.ok(a.x-b.x>208)
    assert.ok(b.z>a.z)
    if(a.breath>=0&&a.breath<1.43)assert.ok(a.x>145&&a.x<561&&a.y<128)
  }
  const strokes=(a,b,calf=false)=>sky.whale(b,calf).cycles-sky.whale(a,calf).cycles
  assert.ok(strokes(4,5)>2*strokes(6.7,7.7))
  assert.ok(strokes(4,11,true)>strokes(4,11))
  assert.ok(sky.whale(5).pitch>.2&&sky.whale(10).pitch<-.35)
  assert.ok(sky.whale(9,true,2).y>sky.whale(9,false,2).y+64)
})

test('the flying ace pitches through a full loop with its nose on the tangent',()=>{
  let angle=0,prev=sky.ace(2.44)
  const h=.001
  for(let i=1;i<=320;i++){
    const t=2.44+2.56*i/320
    const p=sky.ace(t),a=sky.ace(t-h),b=sky.ace(t+h)
    const dx=b.x-a.x,dy=b.y-a.y
    const alignment=(dx*Math.cos(p.pitch)+dy*Math.sin(p.pitch))/Math.hypot(dx,dy)
    assert.ok(alignment>.9999)
    assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<1.4)
    angle+=Math.atan2(Math.sin(p.pitch-prev.pitch),Math.cos(p.pitch-prev.pitch))
    prev=p
  }
  assert.ok(Math.abs(angle+S.tau)<.001)
  assert.ok(sky.ace(9).roll-sky.ace(6.65).roll>6.2)
})

test('the angler strikes from a hold and the bathyscaphe stops for a scan',()=>{
  const speed=(path,t)=>Math.abs(path(t+.01).x-path(t-.01).x)*50
  assert.ok(speed(sea.angler,8)>3*speed(sea.angler,6.9))
  assert.ok(sea.angler(7.83).snap>.9)
  assert.ok(speed(sea.sub,5.32)<1)
  assert.ok(sea.sub(5.32).beam>.7&&speed(sea.sub,8)>115)
  let min=Infinity,max=0
  for(let i=0;i<210;i++){
    const dy=sea.jelly(i/60).y-sea.jelly((i+1)/60).y
    if(dy<0){assert.ok(dy< -560);continue}
    min=Math.min(dy,min)
    max=Math.max(dy,max)
  }
  assert.ok(max>4*min&&min>0)
})
