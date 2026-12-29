// The crouching normals share their gameplay windows. These strips only
// choose drawings inside each window. The first visible action tick is 1.
'use strict'
;((R)=>{
  const hands=177,feet=193
  const crouch=83,tuck=84
  // Alternating pairs of drawing and duration. The final pose may come
  // from the low guard strip to settle before standing or chaining.
  function expose(pairs){
    const frames=[]
    for(let i=0;i<pairs.length;i+=2){
      for(let n=0;n<pairs[i+1];n++)frames.push(pairs[i])
    }
    return frames
  }
  const take=(load,hit,release)=>[load,hit,release].map(expose)

  // Catch the jab on the fully extended arm. On a straight, a second
  // drawing drives through the target as the shoulder drops lower.
  const jab=(carry,pull,reset,rest=crouch)=>take([0,2],[1,3],
    [1,carry,2,pull,3,reset,rest,8-carry-pull-reset])
  const straight=(carry,pull,reset,rest=crouch)=>take([4,3],[5,2,6,2],
    [6,carry,7,pull,8,reset,rest,10-carry-pull-reset])
  const upper=(dip,release,hit=[11,2,12,2,13,2])=>take([9,dip,10,6-dip],hit,release)
  const punches=[
    // Kairo holds his grin at the top, then pulls the elbow back in.
    [jab(1,2,3),straight(0,3,3),upper(3,[13,2,14,3,15,4,8,3,crouch,3])],
    // Nyx retracts at once and stretches out into the lunge.
    [jab(0,3,3),straight(0,3,4),upper(2,[14,3,15,4,8,3,crouch,5])],
    // Brass's piston reaches above the strike band on the follow-through.
    [jab(2,3,3),straight(2,4,4),upper(4,[13,4,14,4,15,3,8,2,crouch,2],[11,3,12,3])],
    // Zuri leans on a planted palm to change direction on the return.
    [jab(0,2,4,tuck),straight(0,4,3),upper(2,[14,3,15,3,8,3,9,2,crouch,4])],
    // Rook whips the second paw down and recovers on all fours.
    [jab(0,3,2),straight(2,3,3),upper(4,[13,2,14,4,15,3,3,3,crouch,3])],
    // Akari lets the sleeve fall behind the leading hand.
    [jab(0,4,2),straight(1,4,3),upper(3,[14,4,15,4,8,3,crouch,4])],
    // Hex raises the far hand to strike, then draws both claws inward.
    [jab(2,2,2),straight(1,2,4),take([crouch,2,9,2,10,2],[11,3,13,3],[12,3,14,3,15,3,0,2,crouch,4])],
    // Volt brings both hands back to the floor before the next spring.
    [jab(0,2,3),straight(0,2,4,tuck),upper(2,[14,3,15,3,3,3,9,2,tuck,4])]
  ]

  // The ankle-level contact varies by fighter. A hook can lift into the
  // recovery, while a sliding foot can stay dangerous for several drawings.
  const kick=(carry,bend,plant,rest=crouch)=>take([0,4],[1,4],
    [1,carry,2,bend,3,plant,rest,10-carry-bend-plant])
  const kicks=[
    // Kairo uses a seated heel hook and spins with his tail behind him.
    [kick(0,3,3),
      take([2,2,4,3],[5,5],[6,3,7,3,8,4,crouch,3]),
      take([9,2,10,3,11,2],[12,3,13,4],[13,1,14,4,15,5,8,3,crouch,4])],
    // Nyx tucks in before the slide and opens the wings to brake.
    [kick(0,3,3,tuck),
      take([2,2,4,3],[5,2,6,3],[7,4,8,3,0,3,crouch,3]),
      take([0,2,9,3,10,2],[11,2,12,3,13,2],[14,4,15,4,3,4,crouch,5])],
    // Brass pins both fists to the floor as the piston rotates.
    [kick(1,4,3),
      take([4,5],[5,3,6,2],[6,2,7,4,8,4,crouch,3]),
      take([9,4,10,3],[11,3,12,2,13,2],[13,2,14,5,15,4,8,3,crouch,3])],
    // Zuri's scissor kick starts above the ankle and lands on the downswing.
    [kick(0,2,4),
      take([8,2,4,3],[5,3,6,2],[7,3,8,4,0,3,tuck,3]),
      take([9,2,10,3,12,2],[11,3,13,4],[14,4,15,4,4,3,0,3,crouch,3])],
    // Rook hooks his paw upward after impact. His sweep lands feet first.
    [kick(1,2,4),
      take([0,2,4,3],[5,5],[6,3,7,4,8,3,crouch,3]),
      take([9,3,10,4],[11,3,12,4],[13,3,14,4,15,4,8,3,crouch,3])],
    // Akari unfurls both sleeves as she comes off the supporting palm.
    [kick(0,4,3),
      take([2,3,4,2],[5,2,6,3],[7,4,8,4,crouch,5]),
      take([9,3,10,2,11,2],[12,4,13,3],[13,2,14,4,15,4,8,3,crouch,4])],
    // Hex dips from a hover to touch the floor with the fingertips.
    [kick(1,3,4),
      take([8,2,4,3],[5,2,6,3],[6,2,7,3,8,4,crouch,4]),
      take([9,2,10,2,11,3],[12,3,13,4],[13,1,14,4,15,4,3,4,tuck,4])],
    // Volt stacks up on both hands and kicks through twice in a flare.
    [kick(0,2,3,tuck),
      take([4,2,5,3],[6,5],[7,3,8,3,3,3,crouch,4]),
      take([9,2,10,3,11,2],[12,4,13,3],[14,3,15,3,8,4,0,3,tuck,4])]
  ]
  const rows={
    clp:[punches,0,hands],cmp:[punches,1,hands],chp:[punches,2,hands],
    clk:[kicks,0,feet],cmk:[kicks,1,feet],chk:[kicks,2,feet]
  }
  function lowPose(f){
    if(!f.action)return null
    const {m,t}=f.action
    const row=rows[m.id]
    if(!row||t<0||t>=m.total)return null
    const [family,rank,base]=row
    const clip=family[f.id][rank]
    const age=t-m.start
    const phase=age<0?0:age<m.active?1:2
    const strip=clip[phase]
    // Driving kicks can emit a trail before the first simulation advance.
    const elapsed=phase===0?Math.max(0,t-1):phase===1?age:age-m.active
    const length=phase===0?m.start-1:phase===1?m.active:m.recovery
    const key=strip[Math.floor(elapsed*strip.length/length)]
    return key<16?base+key:key
  }
  R.lowPose=lowPose
})(globalThis.Riot)
