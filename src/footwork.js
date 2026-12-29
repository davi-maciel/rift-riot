// Drawing only. Match.travel advances stride from the distance actually
// covered after pushboxes and walls, and owns the sound of each footfall.
'use strict'
;((R)=>{
  const strideFirst=113,dashFirst=129,passingFirst=385
  const {round,min,max}=Math

  // Ground contact, load, passing and push-off. Give the weight-bearing
  // sole a little more purchase than the toe without stopping the body
  // for an entire exposure. The correction is in the fighter's local axis.
  const pressure=[.22,.38,.44,.26]
  // Vertical clearance above the floor in model pixels. Wing recovery has
  // a quick catch. The floating cloak follows a much longer, softer rise.
  const hover={
    1:[[2,1,3,6,7,5,4,3],[3,2,2,4,7,8,6,4]],
    6:[[5,7,10,12,11,9,7,5],[6,5,5,7,9,12,11,8]]
  }
  function lift(keys,phase){
    const i=Math.floor(phase),u=phase-i
    const a=keys[(i+7)%8],b=keys[i%8],c=keys[(i+1)%8],d=keys[(i+2)%8]
    return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
  }
  // Some fighters switch guards or the leading leg between strides.
  // Keep each hand on its own arc, even across the two source sheets.
  const steps={
    0:[[113,117,114,118,115,119,116,388,385,389,386,390,387,391,120,392],[121,125,122,126,127,123,128,124,393,397,394,398,399,395,400,396]], // kairo
    1:[[113,114,116,386,115,387,388,120,119,118,117,389,390,391,385,392],[121,393,394,395,123,124,125,126,397,396,122,398,127,399,400,128]], // nyx
    2:[null,[121,393,394,122,395,123,124,396,125,397,126,398,127,399,128,400]], // brass
    3:[null,[121,125,122,126,123,127,124,128,393,397,394,398,399,395,396,400]], // zuri
    4:[[113,385,114,386,115,387,116,388,117,389,390,118,119,120,391,392],[121,393,394,122,123,395,124,396,125,397,398,126,399,127,400,128]], // rook
    5:[null,[121,393,122,394,395,123,124,396,125,397,126,398,399,127,400,128]], // akari
    6:[[113,385,114,386,115,387,388,116,117,389,390,118,119,391,392,120],[121,393,122,394,396,123,395,124,125,397,126,398,127,399,400,128]], // hex
    7:[[113,385,114,386,115,387,116,388,389,117,118,390,119,391,120,392],[121,393,394,122,123,395,124,396,397,125,398,126,399,127,400,128]], // volt
  }
  function walk(f,dir){
    const {scale,stride}=f.def
    const count=R.atlas?.[f.id]?.[passingFirst-65]?16:8
    const phase=f.stride*count,nearest=round(phase)
    // Round *before* reversing so a half-cell tie lands on exactly the
    // same heel as Match.travel, including after a mid-step reversal.
    const i=(count+dir*nearest)%count,back=dir<0
    const k=count===16?i>>1:i
    const first=count===16&&i%2?passingFirst:strideFirst
    const row=count===16&&steps[f.id]?.[back?1:0]
    const pose=row?row[i]:first+(back?8:0)+k
    if(f.def.glide){
      const y=-lift(hover[f.id][back?1:0],back?8-8*f.stride:8*f.stride)*scale
      return {pose,x:0,y,scale:1}
    }
    // Ease off the correction on both sides of a drawing change. A linear
    // pin alone would jump the whole torso forward at every new drawing.
    const u=phase-nearest
    const x=-u*(1-4*u*u)*pressure[k%4]*stride*scale/count
    return {pose,x,y:0,scale:1}
  }

  // Boundaries in tenths of the dash. The same four beats survive a
  // six-frame rush cancel, Brass's short jet and a full ten-frame burst.
  // Columns are grounded advance, retreat, air advance, air retreat.
  const beats=[
    [[2,4,8],[1,4,7],[1,3,8],[2,5,8]], // Kairo
    [[1,3,8],[1,3,7],[1,4,8],[1,4,7]], // Nyx
    [[3,5,8],[2,5,8],[2,4,8],[2,4,7]], // Brass
    [[2,5,7],[2,4,7],[2,4,7],[2,5,8]], // Zuri
    [[2,4,8],[2,5,8],[2,4,8],[2,4,7]], // Rook
    [[1,4,7],[2,5,7],[1,4,7],[2,4,8]], // Akari
    [[2,5,8],[2,4,8],[1,4,8],[1,4,8]], // Hex
    [[2,4,7],[1,4,7],[1,3,7],[1,3,8]]  // Volt
  ]
  // A dash can start on the last airborne tick. A few airborne drawings
  // trail a boot below the body's root, so clear the whole sequence by the
  // same amount. Correcting each toe separately would bob the torso.
  function clearFloor(f,first){
    const atlas=R.atlas?.[f.id]
    if(!atlas||f.y>=16)return 0
    let reach=0
    for(let i=first-65;i<first-65+4;i++){
      const tile=atlas[i]
      if(tile)reach=max(reach,tile[3]-tile[5])
    }
    return min(0,f.y-reach*f.def.scale)
  }
  function dash(f,g){
    const air=f.y>0
    // Shadows sample the pre-advance state. On the very first such sample
    // the stored direction still belongs to the previous burst.
    const m=f.motion,newTrail=m?.dashing===false
    const dir=newTrail||m?.dashDir==null?Math.sign(f.vx*f.dir):m.dashDir
    const row=(air?2:0)+(dir<=0?1:0)
    const [load,drive,catchAt]=beats[f.id][row]
    const short=air&&f.id===2||m?.dash>=0&&g.frame-m.dash+f.dash<=7
    const total=short?6:10,age=newTrail?0:max(0,total-f.dash)
    const tick=10*(age+.5)/total
    const cell=tick<load?0:tick<drive?1:tick<catchAt?2:3
    const first=dashFirst+row*4
    return {pose:first+cell,x:0,y:air?clearFloor(f,first):0,scale:1}
  }
  function footwork(f,g){
    if(f.dash)return dash(f,g)
    if(f.walk)return walk(f,f.walk*f.dir)
    return null
  }
  // Release the shoulders and unfold after a burst. Each entry is held for
  // two ticks, starting after the initial catch. Reuse a landing or guard
  // transition only when the hands and feet continue in the same direction.
  const rise=81,catchLow=dashFirst+7,stand=dashFirst+4
  const recover=[
    [[78,rise],[rise]],       // Kairo lands on a knee, then opens his hand
    [[catchLow],[]],         // Nyx lets the wings fold behind her
    [[79],[79]],             // Brass lowers the rear piston
    [[rise],[rise]],         // Zuri draws her palm back across the chest
    [[rise],[]],             // Rook comes up from the pounce
    [[catchLow,rise],[rise]],// Akari's sleeves trail her open palm
    [[stand,rise],[stand,rise]], // Hex floats upright
    [[catchLow],[]]          // Volt lands on his fingertips
  ]
  function brake(f,g){
    const m=f.motion
    if(!m||m.brake<0||m.land>=m.brake||f.walk||f.dash||f.y||f.action||f.crouch||f.stun||f.block||f.down||f.lock)return null
    const t=g.frame-m.brake
    if(!(t>=0&&t<5))return null
    if(m.dash>=0&&m.dash>(m.walk??-1)){
      const back=m.dashDir<0
      if(!t)return {pose:dashFirst+(back?7:3),x:back?-1:1,y:0,scale:1}
      const pose=recover[f.id][back?1:0][(t-1)>>1]
      return pose==null?null:{pose,x:0,y:0,scale:1}
    }
    if(!m.walkDir||t>=3)return null
    if(!t)return walk(f,m.walkDir)
    // A tap should stop without dropping a knee. A committed stride needs
    // a brief transfer of weight back onto both heels before the idle loop.
    if(m.brake-m.walk<3)return null
    const pose=f.id===1&&m.walkDir<0?stand:rise
    return {pose,x:0,y:0,scale:1}
  }
  Object.assign(R,{footwork,brake})
})(globalThis.Riot)
