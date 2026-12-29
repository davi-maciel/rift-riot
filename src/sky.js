// The first visible tick of an aerial normal is 1. Entries are pairs of
// action tick and local drawing number. Keep the striking limb extended
// through contact. A few strikes carry past the hit window.
'use strict'
;((R)=>{
  const hands=[
    // Kairo snaps the wrist back on the jab, drops a shoulder on the
    // cross, then follows both fists down before unfolding his legs.
    [[0,0,3,1,8,2,11,3],
     [0,4,4,5,6,6,9,7,13,8],
     [0,9,3,10,5,11,6,12,9,13,14,14,18,15]],
    // Nyx cuts across with the tip of the blade. Let her wings sweep
    // back and the trailing legs overtake her hands after the cross.
    [[0,0,3,1,5,2,8,3,12,0],
     [0,4,4,5,8,6,11,7,14,8],
     [0,9,2,10,4,11,6,12,8,13,12,14,16,15,20,8]],
    // Brass's piston locks twice as the elbow straightens. Keep both
    // knuckles down in the hammer before the heavy return stroke.
    [[0,0,3,1,5,2,9,1,11,3],
     [0,4,4,5,7,6,10,7,14,8],
     [0,9,3,10,4,11,6,12,10,13,15,14,19,15]],
    // Zuri opens into a split on the cross. Her forward roll has to
    // finish in the five ticks before the descending palm makes contact.
    [[0,0,3,1,5,2,7,3,11,0],
     [0,4,4,5,8,6,12,7,15,8],
     [0,9,3,10,5,11,6,12,8,13,13,14,16,15,20,8]],
    // Rook spreads the claws, catches, then closes them around the hit.
    [[0,0,3,1,6,2,10,3],
     [0,4,4,5,6,6,10,7,13,8],
     [0,9,2,10,4,11,6,12,9,13,13,14,18,15]],
    // Akari rolls onto the heel of the hand. Her sleeves fall through
    // the second half of the strike as she draws her knees up.
    [[0,0,3,1,5,2,9,3,13,0],
     [0,4,4,5,7,6,11,7,15,8],
     [0,9,3,10,5,11,6,12,10,13,14,14,19,15]],
    // Hex lets the hands hang for a breath, then draws the fingers in.
    [[0,0,3,1,9,2,12,3],
     [0,4,4,5,9,6,12,7,15,8],
     [0,9,3,10,5,11,6,12,9,13,15,14,19,15]],
    // Volt's palms spring apart, then he pulls into a ball and rebounds.
    [[0,0,3,1,5,2,7,3,10,0],
     [0,4,4,5,6,6,8,7,12,8,16,4],
     [0,9,2,10,4,11,6,12,8,13,12,14,15,15,20,8]]
  ]
  const feet=[
    // Kairo kicks through the knee guard and rakes the heel downward.
    [[0,0,4,1,10,2,14,3],
     [0,4,3,5,5,6,11,7,15,8],
     [0,9,3,10,5,11,6,12,10,13,16,11,19,14,23,15]],
    // Nyx draws both knees under her wings before the second extension.
    [[0,0,4,1,9,2,13,3,16,0],
     [0,4,3,5,5,6,10,5,13,7,16,8],
     [0,9,2,10,4,11,6,12,11,13,15,14,19,15,24,8]],
    // Brass chambers the boot twice. Both soles hit in the heavy dive.
    [[0,0,3,1,4,2,10,1,14,3],
     [0,4,3,5,5,6,11,7,16,8],
     [0,9,3,10,5,12,6,13,10,14,17,11,21,15,25,8]],
    // Zuri arches into a handspring and sweeps from high to low.
    [[0,0,4,1,9,2,12,3,15,0],
     [0,4,3,5,5,6,10,7,14,8,18,4],
     [0,9,3,10,5,12,6,13,11,11,16,14,20,15,24,8]],
    // Rook pounces heel first. The high rear claw counterbalances his
    // descent, then drops back down as the leading paw draws in.
    [[0,0,3,2,4,1,10,2,15,3],
     [0,4,3,5,5,6,12,7,16,8],
     [0,9,2,10,4,11,6,12,10,13,15,12,18,14,23,15]],
    // Akari turns her back just before bringing the long trouser leg
    // around, then folds her hands together during the descent.
    [[0,0,3,1,4,2,9,1,13,3],
     [0,4,3,5,5,6,10,7,15,8],
     [0,9,3,10,5,12,6,11,10,13,16,12,19,14,23,15]],
    // Hex unfurls from an inverted tuck, holding the point of the boot
    // still while the cloak catches up with the turn.
    [[0,0,4,1,10,2,13,3,16,0],
     [0,4,3,5,5,6,11,7,15,8,18,4],
     [0,9,2,10,4,11,6,12,10,13,16,11,20,14,24,15]],
    // Volt cartwheels into a seated two-foot kick, then bounces open.
    [[0,0,4,1,9,2,12,3,16,8],
     [0,4,3,5,5,6,10,7,13,8,17,4],
     [0,9,3,10,5,11,6,12,9,13,15,12,18,14,21,15,25,8]]
  ]
  const book=R.fighters.map(({id,normals})=>{
    const moves={}
    for(const key of ['alp','amp','ahp','alk','amk','ahk']){
      const hand=key[2]==='p',first=hand?209:225
      const strip=(hand?hands:feet)[id]['lmh'.indexOf(key[1])]
      const frames=moves[key]=new Uint8Array(normals[key].total)
      for(let i=0;i<strip.length;i+=2)frames.fill(first+strip[i+1],strip[i],strip[i+2])
    }
    return moves
  })
  R.skyPose=f=>{
    const a=f.action,pose=a&&book[f.id][a.m.id]?.[a.t]
    if(!pose)return null
    // A trailing leg may extend below the physical root. A low air
    // attack is interrupted on landing, so plant it at the deck until
    // then. Use the actual atlas pivot, mirrored or otherwise.
    const cell=R.atlas?.[f.id]?.[pose-65]
    if(cell&&cell[5]<cell[3]){
      const bottom=f.y+(cell[5]-cell[3])*R.fighters[f.id].scale
      if(bottom<0)return {pose,x:0,y:Math.floor(bottom),scale:1}
    }
    return pose
  }
})(globalThis.Riot)
