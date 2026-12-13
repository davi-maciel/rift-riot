// The move viewer uses a separate match. Only the starting positions, roster
// and button presses are staged. Contacts and animation use the live rules.
'use strict'
;((R)=>{
  const {Match,B,fighters,moves}=R
  const buttons=[B.right|B.hp,B.skill,B.right|B.skill,B.down|B.skill,B.left|B.skill,B.hyper,B.down|B.hyper]
  const categories=['Command','Special 1','Special 2','Special 3','Special 4','Hyper','Team hyper']
  const guideMoves=fighters.map(f=>[f.command,...f.skills,f.hyper,'trinity'].map((key,i)=>({
    move:moves[key],buttons:buttons[i],category:categories[i]
  })))
  const stages=[0,1,6,4,3,5,7,2]
  // Projectiles need space to travel. The grab and counter require a
  // nearby rival, while the targeted attacks can be shown at range.
  const gaps=[
    [106,290,138,88,94,213,80],
    [105,300,139,139,210,125,80],
    [94,246,123,159,69,115,80],
    [91,263,124,88,108,119,80],
    [110,245,141,109,69,116,80],
    [102,235,121,90,80,213,80],
    [121,211,230,82,190,213,80],
    [111,305,160,83,124,213,80]
  ]
  class MovePreview{
    constructor(id,row,roster=[]){
      this.id=id;this.row=row;this.paused=false
      const pool=new Set([id,...roster,...fighters.map((_,i)=>(i+id+1)%fighters.length)])
      const ids=[...pool]
      this.team=ids.slice(0,3)
      this.config={p1:this.team,p2:ids.slice(3,6),stage:stages[id],seed:97+id,skip:true}
      this.entry=guideMoves[id][row]
      this.reset()
    }
    reset(){
      const g=this.game=new Match(this.config),gap=gaps[this.id][this.row]
      g.point(0).x=480-gap*.5;g.point(1).x=480+gap*.5
      g.teams[0].meter=3
      this.hold=0;this.damage=0
    }
    view(){
      // In the viewer there is a control strip below the stage. Trade a
      // little of the extra headroom above it for room below a planted foot.
      const g=this.game,camera={...g.camera,y:-6+g.camera.y*.2}
      return Object.assign(Object.create(g),{camera})
    }
    step(){
      if(this.hold>=38){this.reset();this.looped=true}
      const g=this.game,at=g.tick-15
      const {buttons,move}=this.entry
      g.step(at===0?buttons:0,move.counter&&at===2?B.hp:0)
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
