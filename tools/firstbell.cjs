// First Bell • v17. The game runs continuously, from the first portrait
// through two local players choosing their assists and trading supers.
'use strict'
for(const name of ['data','engine','cues'])require('../src/'+name+'.js')
const {fighters,tracks,B,motionSequence}=Riot
const drills=[
  [0,'Shadowboxing'],[1,'High and low kicks'],[5,'Open hand kata'],[3,'Rhythm kicks'],
  [2,'Piston calibration'],[7,'Tuck jumps'],[4,'Tiger stance'],[6,'Floating seal']
]
const length=Math.round(16*3600/tracks[0].bpm)
const draft=length*drills.length,arena=draft+407,face=draft+length,live=face+89
// The versus splash lasts a bar at 162 BPM. With the fight it makes eight
// bars of Overtime on Ninth. The capture pipe takes three frames per write.
const frames=3*Math.round((face+32*3600/tracks[4].bpm)/3)
function chapters(){
  const rows=drills.map(([id,form],i)=>[i*length,fighters[id].name+' • '+form])
  rows.push([draft,'Team select • Assist types'],[live,'Neon Ward • Super Neon'])
  return rows.map(([start,title],i)=>[start,rows[i+1]?.[0]??frames,title])
}

function clips(){
  const start=draft-96
  const inputs=[0,1].map(()=>Array(frames-start).fill(0))
  const press=(side,n,b,count=1)=>{
    for(let k=0;k<count;k++)inputs[side][n-start+k]|=b
  }
  const {down,left,right,lk:ok}=B
  // Short taps on the d-pad and Cross. Keep the highlight on each choice
  // long enough to see what changed and let each pick line finish.
  const taps=[
    [[-96,down],[-65,down],[0,ok],
      [25,ok],[49,left],[82,ok],                     // Kairo • Burn Drive
      [98,right],[120,left],[143,ok],[169,left],[202,ok], // Nyx • Frost Disc
      [234,ok],[265,left],[307,ok],                 // Brass • Freight Train
      [421,right],[438,right],[length,ok]],          // Neon Ward
    [[15,right],[34,left],[55,ok],[76,right],[140,ok], // Rook • Avalanche
      [153,right],[184,ok],[207,left],[246,ok],    // Hex • Dark Matter
      [281,ok],[325,right],[371,ok]]                // Volt • Overclock
  ]
  taps.forEach((list,i)=>list.forEach(([n,b])=>press(i,draft+n,b,3)))

  // Arcade controls. The first pair of shots clash. Both leads step clear
  // while Nyx and Hex meet across the center line. Rook jumps in, recovers
  // into Wild Hunt and calls Volt. Supernova catches the pair on wake-up.
  const move=(side,n,code,heavy=false)=>{
    motionSequence(code,heavy,side?-1:1).forEach((b,i)=>press(side,live+n+i,b))
  }
  move(0,104,'236P');move(1,106,'236P')
  press(0,live+140,left,26);press(1,live+140,right,23)
  press(0,live+145,B.a1);press(1,live+146,B.a1)
  move(0,172,'236P',true)
  press(1,live+177,B.up|left);press(1,live+185,B.dash|left)
  press(0,live+216,B.dash);press(0,live+216,right,18)
  move(1,233,'236KK')
  press(1,live+399,B.a2)
  move(0,427,'236PP')
  return [{start,draft,arena,face,live,stage:2,finish:frames,inputs}]
}

function proof(){
  return [
    ...drills.flatMap((_,i)=>[0,55,100,128,191,241,279,316,361,405,466,487].map(n=>i*length+n)),
    ...[0,17,36,72,79,111,151,195,210,240,255,289,340,374,394,407,417,427,445,469,491,497,507,523,563,581].map(n=>draft+n),
    ...[0,8,35,92,109,121,128,154,168,176,188,195,207,229,247,285,298,326,362,373,404,423,444,471,489,520,538,564,580,603,621].map(n=>live+n)
  ]
}

// Playwright serializes this function into the capture tab. Poll two
// standard pads through the same Input and Arcade.update as the live game.
function install({fights,frames}){
  const [{start,draft,arena,face,live,stage,inputs}]=fights
  const a=window.game,p=a.paint,canvas=p.c.canvas,events=window.events=[]
  const {pink,gold,ink,cream,aqua,fade}=Riot
  const standard=[14,15,12,13,2,0,3,1,5,7,4,6,11,10]
  const pads=inputs.map((_,index)=>({
    index,connected:true,id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
    mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))
  }))
  Object.defineProperty(navigator,'getGamepads',{value:()=>pads})
  canvas.width=1280;canvas.height=720
  a.input.prompts='auto';a.input.quick=false;a.lowFX=false
  Riot.broadcastStyle=0
  // The title clock starts 58 ticks into the first drill on a fresh boot.
  // Advance to the exact next downbeat. update() increments before drawing.
  a.tick=draft-58-1
  let next=0
  a.unlock=()=>{} // Audio is mixed offline, never on the browser wall clock.
  a.sound.emit=e=>{
    // The relocated camera opens after the crossing has already happened.
    if(next>=live&&e.type==='arrival')return
    events.push([next/60,e])
  }
  a.sound.music('title',true)
  const faceOff=a.faceOff
  a.faceOff=function(){
    this.game.seed=1731
    faceOff.call(this)
  }
  const cuts=[draft,arena,face,live]
  function advance(){
    if(next>=start)for(const pad of pads){
      const b=inputs[pad.index][next-start]
      for(let i=0;i<standard.length;i++)pad.buttons[standard[i]].pressed=!!(b&(1<<i))
    }
    a.update()
    const screen=next<draft?'home':next<arena?'select':next<face?'stage':next<live?'versus':'fight'
    if(a.screen!==screen||a.input.method!=='ps4')throw Error('Expected '+screen+' with PS4 controls at '+next)
    if(next===face){
      const cast=a.game.teams.map(t=>t.units.map(f=>f.id+'/'+f.assist).join(' ')).join(' | ')
      if(a.mode!==2||a.game.stage!==stage||Riot.broadcastStyles[Riot.broadcastStyle]!=='Super Neon'||
        cast!=='0/burn 1/ice 2/armor | 4/roar 6/orb 7/spark')throw Error('Changed local lineup: '+cast)
    }
    if(next===frames-1){
      const list=key=>events.filter(([,e])=>e.type===key).map(([,e])=>e.move??e.id)
      if(list('assist').join()!=='1,6,7'||list('hyper').join()!=='pack,nova'||
        list('clash').length!==2||a.game.teams.map(t=>t.best).join()!=='12,8')
        throw Error('The First Bell input replay diverged')
    }
    next++
  }
  window.capture=(frame,audioOnly=false)=>{
    if(frame<next||frame>=frames)throw Error('Invalid capture order')
    while(next<=frame)advance()
    if(audioOnly)return
    // Share one live roster, camera, shot list and HUD with the TV. Only
    // the scenic clock is cued ahead, just as in the Ward TV viewer.
    const view=frame<live?a:Object.assign(Object.create(a),{game:Riot.wardShot(a.game)})
    p.draw(view)
    const w=p.world
    if(!w?.gpu?.cinema||w.basic||w.fallback||w.gpuError||w.gpu.cinemaError)
      throw Error('Cinema capture failed at '+frame+' • '+(w?.gpuError||w?.gpu?.cinemaError||'No lit pass'))
    if(frame>=live&&(!w.reveal||w.g.teams!==a.game.teams||w.g.shots!==a.game.shots))
      throw Error('Missing live broadcast at '+frame)
    for(const cut of cuts){
      const d=frame-cut
      if(Math.abs(d)>7)continue
      const x=-166+d*122
      p.bar(x-23,0,842,360,pink,126)
      p.bar(x,0,828,360,ink,126)
      p.bar(x+749,0,59,360,gold,126)
      p.bar(x+815,0,12,360,cream,126)
      p.bar(x+837,0,9,360,aqua,126)
    }
    if(frame<9||frame>=frames-42){
      const alpha=fade(Math.max(1-frame/9,1-(frames-1-frame)/41))
      p.rect(0,0,640,360,'rgba(0,0,0,'+alpha+')')
    }
    return canvas.toDataURL('image/jpeg',.981).split(',')[1]
  }
}
module.exports={frames,clips,install,chapters,proof}
