// Three hypers and a command per fighter. The first, active, and
// recovery sections count from the corresponding Match.act boundaries.
// Wind-up and return entries are [drawing, weight]. The active column
// uses [first active tick, drawing], so each pulse can be placed exactly.
'use strict'
;((R)=>{
  const scores={
    // Kairo braces on his front leg against the pressure of his own beam.
    // A caught breath on the third volley gives the last push more room.
    nova:[[0,3,1,3],
      [0,2,5,3,8,2,12,4,17,3,20,2,24,4,28,5,33,4,36,3,40,2,44,4,49,5],
      [5,2,6,6,3,3,7,8,0,5]],
    // Every eighth tick the previous meteor hits. He pulls down on the
    // next one with the opposite hand and ends on both knees.
    meteor:[[0,5,1,6,2,6],
      [0,3,5,4,8,5,13,1,16,3,21,4,24,5,29,1,32,3,36,4,40,5,44,1,47,2,50,3,54,6],
      [6,1,0,5,273,5,7,8,297,5]],
    caldera:[[0,3,1,3,2,4,3,2],
      [0,4,6,5,11,3,16,4,21,5,25,3,27,4,32,5,37,4,41,5],
      [3,4,6,5,7,6,0,6,297,3]],
    cmd0:[[0,3,1,3,2,3],[0,3,4,4],[4,2,5,3,2,4,6,4,7,4]],

    // Nyx crosses to the other side on ticks 7, 15, 23… Fold the limbs
    // in on each crossing so a reversed silhouette never snaps mid-kick.
    zero:[[0,3,1,3],
      [0,2,3,3,4,4,7,3,9,6,12,5,15,1,17,2,20,4,23,3,26,6,29,5,31,1,33,2,36,6,39,3,42,4,44,5,46,7],
      [7,4,0,5,281,4,288,6,145,5]],
    prism:[[0,5,1,5,2,5],
      [0,3,6,4,10,1,15,2,20,6,25,5,30,4,35,1,40,3,46,5,50,4,55,2,60,6],
      [6,3,4,4,0,5,7,7,145,5]],
    // The guard draws the wings around the body. Opening them exposes
    // the regular attack. A successful reflection gets a separate riposte.
    mirror:[[0,5,1,4,2,5,3,4],
      [0,4,6,1,11,2,16,3,21,2,26,4,31,1,35,7],
      [7,3,0,6,288,6,273,4,145,5]],
    cmd1:[[0,2,1,2,2,3],[0,3,3,4],[4,2,3,2,5,4,6,4,7,5]],

    // Brass trades off the two cylinders. The first eight contacts come
    // four ticks apart. Keep the shoulder locked on the final uppercut.
    piston:[[0,3,1,3],
      [0,2,3,3,4,4,7,1,8,2,11,3,12,5,15,1,16,4,19,3,20,2,23,1,24,5,27,3,28,4,31,0,33,6,40,5],
      [3,4,1,4,0,5,7,6,145,5]],
    rail:[[0,4,1,4,2,3],
      [0,3,4,4,7,5,11,2,15,3,19,4,22,5,26,2,30,3,34,4,37,5,41,2,45,3,49,4,52,5,57,6],
      [5,4,1,5,0,3,7,6,145,6]],
    anvil:[[0,6,1,7,2,9],
      [0,3,5,4,9,1,13,3,17,4,20,1,22,2,25,3,26,5,31,0],
      [0,3,4,5,6,6,7,6,145,4]],
    cmd2:[[0,5,1,4,2,6],[0,3,4,4],[4,1,5,6,6,5,7,5]],

    // Zuri turns on the near hand. The feet alternate between flares,
    // shoulder-height strikes and sweeps before the closing floor slide.
    tempo:[[0,3,1,3],
      [0,2,4,4,7,3,10,2,13,5,16,6,20,1,23,2,26,3,29,4,32,5,36,6,40,1,43,2,46,4,49,3,52,6],
      [6,3,1,5,7,6,164,4,169,6]],
    anthem:[[0,3,1,4,2,4],
      [0,3,6,2,10,4,14,5,18,2,20,6,25,1,30,3,36,2,40,4,44,6,48,5],
      [3,3,2,5,7,8,0,4,164,4]],
    encore:[[0,3,1,4,292,2],
      [0,2,5,3,7,4,11,3,14,5,19,6,21,4,25,3,28,2,32,3,35,5,39,6,42,4,46,3,49,2,53,3,56,5,60,6],
      [6,4,1,4,0,5,7,6,164,5]],
    cmd3:[[0,4,1,3,2,3],[0,3,3,4,6,5],[5,2,2,4,6,4,7,4,164,3]],

    // Rook rises with the victim. Compact the legs on the way up, leave
    // the head low on the way down and absorb the landing on the paws.
    king:[[0,4,1,2],
      [0,2,4,3,8,4,11,3,13,5,17,4,21,2,25,3,28,5,32,6,37,7],
      [7,3,0,6,81,5,145,6,169,4]],
    pack:[[0,4,1,5,2,3,286,2],
      [0,3,6,4,9,5,14,3,18,6,23,0,27,5,31,4,36,3,41,4,45,6,50,0,54,5,58,1,61,2,64,5,66,3,68,6],
      [0,4,7,8,273,5,145,7]],
    // An empty grab has a visible miss and an exposed recovery. A catch
    // runs on the two-body clock below, while action.t is held still.
    summit:[[0,4],[0,1,4,2],[2,4,0,4,273,6,281,5,81,4,145,7,169,6]],
    cmd4:[[0,4,1,3,2,4],[0,3,3,4,6,5],[5,3,1,3,6,4,7,4,169,3]],

    // Akari lets one sleeve follow the other around the body. Her crane
    // balance breaks into a long diagonal, distinct from the petal fan.
    sun:[[0,3,1,3],
      [0,2,4,3,9,4,13,5,18,6,22,2,27,3,31,4,35,5,39,6,44,2,48,3],
      [5,5,6,5,7,6,0,4,145,4]],
    dragon:[[0,5,1,4,2,4,285,2],
      [0,3,6,4,12,5,17,6,23,4,28,1,33,2,36,4,38,3,42,4,48,5,54,3,59,4,63,6],
      [6,2,5,4,4,5,7,7,145,6]],
    lotus:[[7,4,6,4,0,6,1,5],
      [0,2,6,3,13,4,20,5,25,2,30,3,37,4,42,5],
      [6,6,2,5,4,4,7,5,145,4]],
    cmd5:[[0,4,1,3],[0,2,2,3,4,4,5,5],[5,2,4,4,6,5,7,6]],

    // Hex draws the target in, opening a hand on the pull and closing
    // it on the crush. Reaper alternates downstroke and backhand cuts.
    eclipse:[[0,3,1,3],
      [0,2,6,3,11,4,15,5,20,6,24,1,28,2,33,3,37,4,41,5,45,6],
      [6,3,7,7,0,5,4,5,145,4]],
    reaper:[[0,5,1,7],
      [0,2,4,3,8,4,12,5,17,6,22,1,24,2,28,3,33,4,36,5,41,2,44,6],
      [6,3,7,6,0,6,280,5,145,4]],
    gate:[[0,5,1,6,2,6],
      [0,3,7,4,14,5,20,1,24,2,28,3,35,5,42,4,47,2,50,6,56,7],
      [6,4,7,6,1,5,0,5,145,4]],
    cmd6:[[0,4,1,4,2,4],[0,3,4,4],[4,1,5,4,6,4,5,3,7,5]],

    // Volt calls the downbeats with alternating hands. Pinball has a
    // straight approach until a confirmed hit starts the nine-tick orbit.
    live:[[0,4,1,2],
      [0,2,6,3,11,4,16,5,20,4,24,2,30,3,36,5,41,4,45,1,48,2,53,5,56,4,60,6,65,0],
      [6,4,0,5,7,7,0,4,164,4]],
    pinball:[[0,4,129,3],
      [0,1,5,2,9,4,13,5,18,1,23,2,28,4,33,5,38,1,43,2,48,4,52,5,57,6],
      [6,4,0,4,7,6,164,5,169,5]],
    bubble:[[0,4,1,5,2,6],
      [0,3,5,4,10,3,16,2,19,3,25,4,30,5,36,4,41,2,45,3,50,4,54,6,60,7],
      [7,3,1,4,0,6,164,5,169,6]],
    cmd7:[[0,2,1,2,168,2,2,2],[0,3],[4,4,5,4,6,4,7,5]]
  }

  function compile(m,base,[start,hit,returning]){
    const prep=R.expose(base,start,m.start-1),attack=Array(m.active)
    for(let i=0;i<hit.length;i+=2){
      const pose=hit[i+1]
      attack.fill(pose<8?base+pose:pose,hit[i],hit[i+2])
    }
    return [prep[0],...prep,...attack,...R.expose(base,returning,m.recovery)]
  }
  const strips={}
  for(const f of R.fighters){
    const moves=[...f.hypers,f.command]
    moves.forEach((name,i)=>strips[name]=compile(R.moves[name],273+8*i,scores[name]))
  }
  const reflected=compile(R.moves.mirror,289,[
    [0,5,1,5,2,4,3,4],[0,4,4,5,8,6,12,7,16,5,20,4,24,6,28,5,31,6,36,7],
    [7,4,0,5,288,5,145,5,273,5]])
  // The attacking body does not advance through the ordinary strip while
  // Match.suplex owns the position and facing of both characters. Draw the
  // inverted tuck around the apex and plant the fists on the impact tick.
  const slam=R.expose(289,[1,2,2,5,3,6,4,6,5,7,4,3,3,4,6,7,7,1])
  const out=R.expose(289,[7,3,273,5,2,5,0,4,81,5,145,6,169,5,0,5],R.moves.summit.active+R.moves.summit.recovery)
  // Direction reverses on k=5. Close the shape through that crossing,
  // then uncoil heel-first. The first contact is not necessarily tick 0.
  const bounce=[282,282,283,283,284,284,285,286,286]
  function finisherPose(f,g){
    const a=f.action,{m,t}=a,id=m.id
    const strip=strips[id]
    if(!strip)return null
    const age=t-m.start
    if(t<0){
      // Ensemble has one flash and staggered starts. The two arriving
      // fighters change their weight on the way in, even in long lanes.
      if(t< -10)return f.y?70:129
      if(t< -5)return f.y?72:81
      return strip[0]
    }
    // Airborne hypers hold height through their last active tick. After
    // the unique release, let the feet follow the real descent and absorb
    // contact. The same technique on the ground keeps its full recovery.
    const release=age-m.active
    if(m.cost&&id!=='pinball'&&release>=0&&R.flightPose){
      if(f.y>0&&release>=6)return R.flightPose(f,g)
      if(!f.y&&f.motion?.land>=g.frame-release){
        const land=R.flightLand(f,g,true)
        if(land!=null)return land
        if(R.restFirst)return R.restFirst
      }
    }
    if(id==='mirror'&&a.reversal)return reflected[t]
    if(id==='summit'&&a.slam!=null){
      if(a.slam<40||g.freeze)return slam[a.slam]
      return out[age]
    }
    if(id==='pinball'&&a.first!=null&&age>=a.first&&age<m.active){
      return bounce[(age-a.first)%9]
    }
    if(id==='pinball'&&age>=m.active&&f.y>0){
      const fall=age-m.active
      return (fall<4?286:fall<8?283:fall<12?73:fall<16?74:fall<20?75:76)
    }
    return strip[t]
  }
  function technique(f,g){
    const m=f.action.m
    if(m.cost||m.id===f.def.command)return finisherPose(f,g)
    if(m.id==='grab'||m.id==='airgrab')return R.grapplePose?.(f,g)
    return R.skillPose(f,g)??R.extendedPose(f,g)
  }
  Object.assign(R,{technique,finisherPose})
})(globalThis.Riot)
