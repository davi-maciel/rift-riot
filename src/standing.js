// Per-fighter exposure sheets, counted in 60 Hz simulation ticks. Each
// pair means [first tick, drawing]. The intervals are half-open. Clock 0
// is possible on a pre-advance trail, 1 is the first played attack tick.
// Drawing numbers are local to hands or feet. Contact is deliberately
// held across a few recovery boundaries (cancels skip that part).
'use strict'
;((R)=>{
  const punch=[
    // Kairo. Hide the chin for the jab. Throw the shoulder past the glove
    // on the cross, then pull up by the lapels.
    [[0,0,2,1,3,2,7,1,10,3,13,0],
     [0,4,3,1,4,5,6,6,9,7,13,3,16,8],
     [0,9,3,10,6,11,7,12,12,13,15,14,19,7,22,15]],
    // Nyx. The fast stabs turn into a rising cut on release. The heavy
    // starts high and snaps down into a two-handed scissor.
    [[0,0,3,1,6,2,9,3,12,0],
     [0,4,4,5,9,6,12,7,15,2,17,8],
     [0,9,3,10,5,11,7,12,10,13,14,14,18,15,21,3,23,8]],
    // Brass. Stagger the piston locks. Let the steel hang for two beats
    // after driving the heavy glove into the ground.
    [[0,0,3,1,7,2,11,3],
     [0,4,4,5,7,6,9,7,14,8],
     [0,8,2,9,4,10,6,11,7,12,11,13,14,14,19,8,22,15]],
    // Zuri. Wind around the afro, roll the hit through the shoulder and
    // come up on the other side of her ginga.
    [[0,0,3,1,6,2,9,3,12,8],
     [0,4,4,5,8,6,11,7,15,8],
     [0,9,3,10,5,11,7,12,13,13,16,14,19,15,22,8]],
    // Rook. Spread the claws, go low before pouncing. Follow the swipe
    // through the ribs and let both paws drop before rising back up.
    [[0,0,3,1,7,2,10,3,13,8],
     [0,4,4,5,6,6,9,7,14,8],
     [0,9,3,10,6,11,7,12,10,13,13,14,17,4,20,7,23,15]],
    // Akari. Unfurl the sleeve and break at the wrist. Let the hems catch
    // up after the double push, then bring the hand back to the heart.
    [[0,0,3,1,5,2,8,3,12,0],
     [0,4,4,5,8,6,11,7,16,8],
     [0,9,3,10,5,11,7,12,11,13,15,14,19,7,22,15]],
    // Hex. The drag on the opponent should read as the puppet master
    // closing his fingers and pulling both strings toward his chest.
    [[0,0,3,1,8,2,11,3,13,8],
     [0,4,4,5,8,6,12,7,15,8],
     [0,9,3,10,6,11,7,12,10,13,14,14,19,3,22,15]],
    // Volt. Snap open orange finger pads. Full windmill from the shoulder,
    // touch the floor and bounce back.
    [[0,0,3,1,6,2,8,3,12,0],
     [0,4,4,5,6,6,9,7,12,4,15,8],
     [0,8,2,9,4,10,6,11,7,12,12,13,15,14,18,8,21,15]]
  ]
  const kick=[
    // Kairo leans into his front leg, cocks a knee then cracks his heel
    // past the opponent's chin, letting the foot fall between them.
    [[0,8,2,0,5,1,10,2,15,3],
     [0,4,3,5,6,6,11,7,15,3,19,8],
     [0,9,4,10,7,11,9,12,12,13,16,14,21,15,26,8]],
    // Nyx stays above one blade only briefly. Slide all the way to the
    // ground for the knee input. The roundhouse has a much higher fan.
    [[0,0,3,2,5,1,9,2,13,3,16,0],
     [0,0,2,4,4,5,6,6,11,5,14,7,18,8],
     [0,9,3,10,6,11,9,12,14,13,18,14,22,3,25,15]],
    // Brass chambers the boot against the engine block. Let the knee
    // hinge drop and allow a pronounced compression on the heavy.
    [[0,0,5,1,10,2,15,3],
     [0,4,3,5,6,6,12,7,16,3,19,8],
     [0,9,4,10,7,11,9,12,13,13,17,14,21,15,25,8]],
    // Zuri rises into the second kick, then turns the third into a
    // one-hand cartwheel. Leave the balancing arm on its mark.
    [[0,0,3,2,5,1,9,2,13,3,17,8],
     [0,4,3,5,6,6,10,7,14,2,17,3,20,8],
     [0,9,4,10,7,11,9,12,14,13,17,14,21,15,25,8]],
    // Rook compresses under his own weight before the heel thrust.
    [[0,3,2,0,5,1,10,2,14,3,17,8],
     [0,7,3,4,5,5,6,6,11,7,15,3,19,8],
     [0,9,4,10,6,11,9,12,14,13,17,14,21,3,25,15]],
    // Akari finishes in crane balance with the hand still extended.
    [[0,0,3,1,5,2,10,3,15,0],
     [0,4,4,5,6,6,10,7,14,8,18,0],
     [0,9,3,10,7,13,9,11,12,13,14,12,17,7,20,14,24,15,27,0]],
    // Hex hooks the boot toward his body on release, or floats on his
    // back before an unhurried scythe kick.
    [[0,0,5,1,10,2,14,3],
     [0,4,3,5,6,6,10,7,15,3,19,8],
     [0,9,4,10,7,11,9,12,12,13,16,14,21,15,26,3]],
    // Volt peels off the floor for his launcher. Throw the hips over
    // both hands before flaring back onto one of them.
    [[0,3,2,7,4,0,5,1,9,2,12,7,15,3],
     [0,4,3,7,5,5,6,6,11,5,13,7,16,8,19,3],
     [0,8,3,9,6,10,9,11,11,12,13,13,17,14,21,8,25,15]]
  ]
  // Resolve the intervals once. The result is shared by afterimages,
  // palette swaps, the fight and its reflection, and mirrored replays.
  const sheets=R.fighters.map(({id,normals})=>{
    const book={}
    for(const [move,m] of Object.entries(normals)){
      if(move.length!==2)continue
      const hand=move.endsWith('p'),slot='lmh'.indexOf(move[0])
      const strip=(hand?punch:kick)[id][slot],first=hand?145:161
      const frames=book[move]=Array(m.total)
      for(let i=0;i<strip.length;i+=2){
        frames.fill(first+strip[i+1],strip[i],strip[i+2])
      }
    }
    return book
  })
  R.standingPose=f=>sheets[f.id][f.action.m.id][f.action.t]
})(globalThis.Riot)
