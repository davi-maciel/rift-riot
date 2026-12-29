// The move viewer uses a separate match. Only the starting positions, roster
// and button presses are staged. Contacts and animation use the live rules.
'use strict'
;((R)=>{
  const {Match,B,fighters,moves}=R
  const quick=[B.right|B.hp,B.skill,B.right|B.skill,B.down|B.skill,B.left|B.skill,0,0,0,
    B.hyper,B.right|B.hyper,B.left|B.hyper,B.down|B.hyper]
  const guideMoves=fighters.map(f=>[f.command,...f.skills,...f.hypers,'trinity'].map((key,row)=>{
    const move=moves[key],code=R.motionById[key]
    const inputs=code?R.motionSequence(code):[row===0?quick[row]:B.down|B.a1|B.a2]
    const category=!row?'Command':row<8?'Special '+row:row===11?'Team hyper':'Hyper '+(row-7)
    return {move,code,category,buttons:inputs.at(-1),inputs,quick:quick[row],row}
  }))
  const stages=[0,1,6,4,3,5,7,2]
  // Projectiles need space to travel. The grab and counter require a
  // nearby rival, while the targeted attacks can be shown at range.
  const gaps=[
    [106,290,138,88,94,108,141,147,335,285,390,80],
    [105,300,139,139,210,96,307,190,125,363,95,80],
    [94,246,123,159,69,94,241,106,115,295,284,80],
    [91,263,124,88,108,137,275,124,119,182,311,80],
    [110,245,141,109,69,106,192,257,116,233,79,80],
    [102,235,121,90,80,106,105,161,243,232,259,80],
    [121,211,230,82,190,135,329,138,247,238,350,80],
    [111,305,160,83,124,138,106,161,283,188,216,80]
  ]
  class MovePreview{
    constructor(id,row,roster=[],heavy=false){
      this.id=id;this.row=row;this.paused=false
      const pool=new Set([id,...roster,...fighters.map((_,i)=>(i+id+1)%fighters.length)])
      const ids=[...pool]
      this.team=ids.slice(0,3)
      this.config={p1:this.team,p2:ids.slice(3,6),stage:stages[id],seed:97+id,skip:true}
      this.entry=guideMoves[id][row]
      this.heavy=!!(heavy&&R.heavies[this.entry.move.id])
      this.inputs=this.heavy?R.motionSequence(this.entry.code,true):this.entry.inputs
      this.fireAt=Math.max(this.inputs.length+6,15)
      this.reset()
    }
    reset(){
      const far=this.heavy&&{snare:255,pond:274}[this.entry.move.id]
      const g=this.game=new Match(this.config),gap=far||gaps[this.id][this.row]
      g.point(0).x=480-gap*.5;g.point(1).x=480+gap*.5
      g.teams[0].meter=3
      this.hold=0;this.damage=0;this.lens=1
    }
    view(){
      // In the viewer there is a control strip below the stage. Trade a
      // little of the extra headroom above it for room below a planted foot.
      const g=this.game,camera={...g.camera,y:-7+Math.min(2,g.camera.y*.11),zoom:Math.min(this.lens,g.camera.zoom)}
      const edge=Math.min(R.width/2,320/camera.zoom)
      camera.x=R.clamp(camera.x,edge,R.width-edge)
      return Object.assign(Object.create(g),{camera})
    }
    step(){
      if(this.hold>=38){this.reset();this.looped=true}
      const g=this.game,at=g.tick-this.fireAt
      const {move}=this.entry
      const input=move.airOnly&&g.tick===0?B.up:this.inputs[this.inputs.length-1+at]||0
      g.step(input,(move.counter||move.parry)&&at===2?B.hp:0)
      // The two strips in the guide leave less headroom than the fight
      // HUD. Lead a rising punch or a throw with the same smooth zoom.
      const high=Math.max(...[g.point(0),g.point(1)].map(f=>f.y+130*f.def.scale+Math.min(57,Math.max(0,7*f.vy))))
      // Summit Drop has an authored lift, so there isn't a jump velocity
      // to predict from. Pull back on the catch and hold through the turn.
      const catching=g.clinch&&g.clinch.age<34
      const top=R.frameTop?Math.max(high,g.viewTop()):high
      const target=R.clamp(229/(catching?Math.max(390,top):top),R.frameTop ? .52 : 640/R.width,1)
      this.lens+=(target-this.lens)*(target<this.lens?.28:.105)
      this.damage=g.point(1).def.hp-g.point(1).hp
      if(at>24&&!g.cinema&&!g.shots.length){
        const cast=g.cast()
        if(cast.length===2&&cast.every(f=>!f.action&&!f.y&&!f.stun&&!f.fall&&!f.down&&!f.lock))this.hold++
      }
      return g.sounds
    }
  }
  Object.assign(R,{MovePreview,guideMoves})
})(globalThis.Riot)
