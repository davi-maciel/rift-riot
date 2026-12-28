'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {resolve}=require('node:path')
const scripts=readFileSync(resolve(__dirname,'../index.html'),'utf8').split('<script src="src/load.js"')[0]
for(const [,file] of scripts.matchAll(/src="(src\/\w+\.js)"/g))require('../'+file)
const {Sets:S,World,viewStage}=Riot,c=S.crossings
const near=(a,b,e=.001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

test('both bridge lanes preserve order and the pursuit keeps a clear bumper gap',()=>{
  for(let tick=0;tick<120*60;tick+=3){
    const seconds=tick/60
    for(const d of [-1,1]){
      const lane=Array.from({length:28},(_,i)=>c.bridgeCar(seconds,i,d).x).sort((a,b)=>a-b)
      for(let i=1;i<lane.length;i++)assert.ok(lane[i]-lane[i-1]>16)
      assert.ok(lane[0]+1288-lane.at(-1)>16)
    }
    for(const low of [true,false]){
      const [car,cop]=c.chase(seconds*(low?.28:1),low)
      assert.ok(car.x-cop.x>200&&car.x-cop.x<324)
      assert.ok(cop.z-car.z>53)
    }
  }
})

test('scheduled crossings vary speed, keep moving forward and only wrap off screen',()=>{
  const tracked=[
    ['metro',t=>c.railway(t,true).x,1],
    ['local',t=>c.railway(t).x,1],
    ['delivery',t=>c.delivery(t).x,1],
    ['air taxi',t=>c.taxi(t).x,-1],
    ['pursuit',t=>c.chase(t,false)[0].x,1],
    ['ferry',t=>c.boat(t,t,false).x,1],
    ['steamer',t=>c.boat(t,t,true).x,1],
    ['monoplane',t=>c.comet(t,0).x,1],
    ['guest blimp',t=>c.blimps(6,t).guest.x,1],
    ['orbital launch',t=>c.launch(t,0).x,1],
    ['racer',t=>c.squadron(t,2).x,1]
  ]
  for(const [name,get,direction] of tracked){
    let last=get(0),slow=Infinity,fast=0
    for(let n=1;n<=60*60;n++){
      const x=get(n/60),delta=(x-last)*direction
      if(delta< -800){
        assert.ok(Math.min(x,last)<-80&&Math.max(x,last)>720,name+' wraps in view')
      }else{
        assert.ok(delta>0&&delta<8,name+' jumped or reversed at '+n)
        if(x>0&&x<640){slow=Math.min(slow,delta);fast=Math.max(fast,delta)}
      }
      last=x
    }
    assert.ok(fast>slow*1.26,name+' never changed pace in view')
  }
})

test('gulls flap, fold, and coast while both blimps clear the captain',()=>{
  let glides=0,dips=0,strokes=0,passes=0
  for(let n=0;n<1800;n++){
    const t=n/60
    for(let i=0;i<7;i++){
      const a=c.gull(t,i)
      if(a.fold>.48)dips++
      if(a.beat>.54)strokes++
      if(a.beat===-.08)glides++
    }
    for(let u=2.6;u<9;u+=.125){
      const {regular:r,guest:g}=c.blimps(t,u)
      if(Math.abs(r.x-g.x+36)<48){
        assert.ok(g.y-r.y>102)
        passes++
      }
    }
  }
  assert.ok(glides>500&&dips>100&&strokes>100&&passes>20)
})

test('the escorts split and all three finish racers stay readable on every lap',()=>{
  let opposed=0,overlap=0,rolls=0
  for(let n=0;n<=60*43;n++){
    const t=n/60
    const a=c.escort(t,0,0,1,320,145),b=c.escort(t,1,0,1,320,145)
    if(a.x>0&&a.x<640&&a.pitch*b.pitch<-.025)opposed++
    const team=[0,1,2].map(i=>c.squadron(t,i))
    for(let i=0;i<3;i++){
      const f=team[i]
      if(!f.visible||f.x<0||f.x>640)continue
      const low=c.squadron(t,i,true)
      assert.ok(Math.abs(low.bank)<=.62)
      near(low.x,f.x);near(low.y,f.y)
      if(f.bank>3)rolls++
      for(const other of team.slice(i+1)){
        if(!other.visible||other.x<0||other.x>640)continue
        assert.ok(Math.hypot(other.x-f.x,other.y-f.y)>74)
        overlap++
      }
    }
  }
  assert.ok(opposed>30&&overlap>1200&&rolls>80)
})

test('the tractor beam aligns the suit before the hatch opens, including random seeks',()=>{
  const samples=[]
  for(let tick=0;tick<11.8*60;tick++){
    const t=tick/60,u=c.rescue(t)
    if(t>5.17&&u.lift<1)near(u.px,0)
    if(t>5.55&&u.lift<1){near(u.bank,0);near(u.lock,1)}
    samples.push(u)
  }
  for(let n=samples.length-1;n>=0;n-=9)assert.deepEqual(c.rescue(n/60),samples[n])
})

test('camera tracking, depth and low motion project each rig at its authored position',()=>{
  const w=new World({c:{}})
  for(const [stage,name,path,times] of [
    [0,'comet',c.comet,[1.12,3.29,14.65,18.89]],
    [2,'liftCab',c.taxi,[2.23,14.34,27.12,54.3]],
    [7,'satBus',c.satellite,[.75,4.11,13.18,16.11]],
    [7,'kiteHull',c.launch,[3.8,7.52,11.1,15.4]]
  ]){
    for(const low of [false,true])for(const d of [-1,1])for(const time of times){
      const g=viewStage(stage,time,time,-1,true)
      g.camera={x:480+d*50,track:480+d*160,zoom:.76,y:39}
      w.p.lowFX=low
      w.prepare(g)
      const a=path(w.t,w.leg),m=w.list.cache.get(name+'0')
      assert.ok(m?.count,name+' is missing')
      const xyz=S.point(m.data,0,0,0),k=1+a.z/S.focal
      near(320+(xyz[0]-320+.83*w.pan)/k,a.x)
      near(S.axis+(xyz[1]-S.axis-.83*w.air)/k,a.y)
      near(xyz[2],a.z)
      if(stage===2){
        const spots=c.spots(w.t)
        near(w.params.search[0],spots[0]-.39*w.pan)
        near(w.params.search[1],spots[1]-.39*w.pan)
      }
    }
  }
})
