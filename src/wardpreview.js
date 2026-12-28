// Cue the street at a time when the suspended TV has already descended.
// The preview's clock, action and camera are shared by both views. Keep
// this time offset out of the match so frame stepping is reversible.
'use strict'
;((R)=>{
  R.wardShot=g=>{
    const shot=Object.create(g),offset=60*60
    shot.tick=g.tick+offset
    const scene=shot.scene=Object.create(g.scene)
    scene.age=g.scene.age+offset/60
    scene.encore=R.encoreAt*60
    scene.entered=Math.ceil(R.crossing[2]*60)
    for(const key of ['secret','koAt','superAt','hitAt'])scene[key]=g.scene[key]+offset
    return shot
  }
  let paint
  R.wardArena=(canvas,images,g,style)=>{
    if(!paint||paint.c.canvas!==canvas||paint.img!==images){
      paint=new R.Paint(canvas.getContext('2d',{alpha:false}),images)
      paint.renderer='gpu'
    }
    const previous=R.broadcastStyle
    try{
      R.broadcastStyle=style
      paint.begin(g.tick)
      paint.fight(g,['1P','2P'])
    }finally{R.broadcastStyle=previous}
  }
})(globalThis.Riot)
