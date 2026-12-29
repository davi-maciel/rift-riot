// Collision ticks belong to Match. Each exposure starts at a game tick,
// even when a cancel or a knockdown interrupts the end of the drawing.
'use strict'
;((R)=>{
  function movePose(f,g){
    const {m}=f.action
    if(f.def.normals[m.id]){
      if(m.id[0]==='c')return R.lowPose?.(f,g)
      if(m.id[0]==='a')return R.skyPose?.(f,g)
      return R.standingPose?.(f,g)
    }
    return R.technique?.(f,g)
  }
  R.movePose=movePose
})(globalThis.Riot)
