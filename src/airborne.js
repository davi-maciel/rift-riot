// Body exposures only. A tap, a launch cancel, and a landing all retain
// their original collision, input and recovery timing.
'use strict'
;((R)=>{
  // Each pair is a local drawing index and a hold in 60 Hz ticks. The arc
  // is authored around a normal 20-tick rise and 20-tick fall. Long jumps
  // stretch those two halves independently around their actual apex.
  const strip=(...pairs)=>pairs.flatMap(([pose,n])=>Array(n).fill(65+pose))
  const arc=[
    // Kairo twists into the bent knee, then opens both palms in a shrug.
    strip([0,2],[2,3],[3,4],[5,3],[4,3],[6,3],[7,6],[8,4],[9,4],[10,4],[11,4]),
    // Nyx folds her wings under the body and snaps them open over the apex.
    strip([0,2],[2,2],[3,3],[4,3],[5,4],[6,3],[7,6],[8,5],[9,4],[10,4],[11,4]),
    // Brass locks his pistons together, then drops both fists on landing.
    strip([0,2],[2,2],[3,3],[4,3],[5,4],[6,4],[7,6],[8,4],[9,4],[11,4],[10,4]),
    // Zuri sweeps overhead into a split and scissors her heels together.
    strip([0,2],[2,3],[3,3],[4,3],[5,3],[6,3],[7,6],[8,4],[9,4],[10,5],[11,4]),
    // Rook leads with the claws, curls in, then reaches ahead of his feet.
    strip([0,2],[2,2],[3,3],[4,4],[5,3],[6,4],[7,6],[8,4],[9,5],[10,4],[11,3]),
    // Akari's palms meet on ascent. Unfurl the sleeves before the legs.
    strip([0,2],[2,3],[3,3],[4,4],[5,3],[6,4],[7,5],[8,4],[9,4],[10,5],[11,3]),
    // Hex pauses in a lotus seat before unfolding into the slow bow.
    strip([0,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,6],[6,2],[8,4],[9,3],[10,4],[11,3]),
    // Volt springs from the low squat into a star, fingers outstretched.
    strip([1,2],[0,2],[2,2],[3,3],[4,3],[5,3],[6,3],[7,5],[8,4],[9,4],[10,5],[11,4])
  ]
  // A second impulse starts tucked in the air. Omit the planted takeoff.
  const rebound={
    3:strip([5,3],[4,3],[3,4],[4,3],[6,4],[7,3]),
    4:strip([6,4],[5,3],[4,4],[8,4],[7,5]),
    5:strip([5,4],[4,3],[3,3],[4,3],[5,2],[6,3],[7,2]),
    7:strip([5,3],[4,3],[3,4],[4,3],[6,4],[7,3])
  }
  const third=strip([9,3],[8,4],[6,3],[5,3],[6,4],[7,3])
  const hover={
    1:strip([7,4],[8,3],[9,3],[6,3],[4,3],[5,4],[4,3],[6,3],[9,3],[8,3]),
    5:strip([7,5],[6,4],[5,4],[6,4],[7,5],[8,4],[9,4],[8,4]),
    6:strip([7,7],[6,5],[5,5],[6,4],[7,7],[6,4],[8,4],[9,4],[8,4],[6,4])
  }
  const landing=[
    strip([11,1],[12,2],[13,2],[14,2],[15,2]),
    strip([11,1],[12,2],[13,3],[14,2],[15,2]),
    strip([10,1],[12,3],[13,2],[14,2],[15,2]),
    strip([11,1],[12,2],[13,2],[14,3],[15,2]),
    strip([11,1],[12,3],[13,2],[14,2],[15,2]),
    strip([11,1],[12,2],[13,3],[14,2],[15,2]),
    strip([11,1],[12,2],[1,2],[13,2],[14,2],[15,2]),
    strip([11,1],[12,2],[13,2],[14,2],[15,3])
  ]
  function flightLand(f,g,recovery=false){
    if(f.y||f.action&&!recovery||f.dash||f.walk||f.crouch||f.stun||f.block||f.down||f.fall||f.flight)return null
    const m=f.motion
    if(!m||m.land<0||m.walk>m.land||m.dash>m.land||m.duck>m.land||m.lift>m.land)return null
    return landing[f.id][g.frame-m.land]??null
  }
  function flightPose(f,g){
    const {id,y,vy,flight}=f,keys=arc[id]
    if(flight){
      // The assist follows a separate parabola. Its highest point occurs
      // early on entry and late on exit, since the offscreen end is higher.
      const exit=f.role==='exit',u=Math.max(0,Math.min(1,flight.age/flight.n))
      if(exit&&flight.age<2&&!flight.y)return 66
      if(exit&&id===5&&flight.age===2&&!flight.y)return 65
      return keys[Math.floor(exit?u*32:6+u*33)]
    }
    if(!y)return flightLand(f,g)??R.idlePose(id,R.idleTime(g),f.side)
    const age=g.frame-(f.motion?.lift??-999)
    if(vy>=0){
      if(f.airdash||!f.jumps||age<0||age>40){
        // Coming out of an air dash or a rising attack. Its velocity is
        // independent of the last grounded jump's launch stamp.
        return y<12?keys[39]:y<34?keys[0]:keys[Math.max(12,19-Math.floor(vy))]
      }
      const rise=f.jumps>2?third:f.jumps===2?rebound[id]:null
      const index=Math.floor(20*age/(age+1+2*vy))
      return (rise||keys)[index]
    }
    // Discrete gravity is 1/2 px per tick. Solve for the remaining time
    // from the current altitude and velocity, including a late fast fall.
    const v=vy+.25,remaining=2*(v+Math.sqrt(v*v+y))
    const elapsed=Math.max(0,-2*vy-1)
    let frame=Math.min(39,20+Math.floor(20*elapsed/(elapsed+remaining)))
    const loop=hover[id]
    if(loop&&!f.action&&(g.teams?.[f.side]?.buttons&R.B.up)){
      const fall=id===6?1.35:2.45
      if(y>fall*14){
        // A vertical dash can return to the ceiling late in a glide. Open
        // from the tucked apex again instead of resuming mid-wingbeat.
        if(f.airdash&&vy>=-fall)return loop[0]
        // A horizontal dash can also cut a super jump's rise short.
        // Both gliding fighters finish their air dash in eleven ticks.
        const glide=f.airdash&&f.motion?.dash>=0?g.frame-f.motion.dash-11:age-(f.superJump?30:20)
        return loop[Math.max(0,glide)%loop.length]
      }
      frame=Math.max(frame,39-Math.floor(y/fall))
    }
    // A low air dash can end within a few pixels of the floor. Bring the
    // toes under the body before any trailing foot can cross the ground.
    if(y<26)frame=Math.max(frame,y<12?39:34)
    return keys[frame]
  }
  // Two tall silhouettes brush the team portraits in transit. Reduce
  // the bow of their hop, with the same parabola, horizontal speed and
  // endpoints. No extra zoom for a helper passing through the wings.
  function flightOffset(f){
    const {flight,id}=f
    if(!flight||id!==2&&id!==5)return 0
    const u=Math.max(0,Math.min(1,flight.age/flight.n))
    const drop=id===5?7:f.role==='exit'?8:4
    return Math.round(4*u*(1-u)*drop)
  }
  // Smoothly frame the full arc. Use the largest projected reach of a
  // fighter's jump near its apex in world pixels, independent of posture.
  const framing=[146,154,164,159,156,164,157,146]
  // Highest part of the whole technique in world pixels, including
  // fists and antennae. A single envelope keeps the camera from pulsing
  // with every drawing in a flurry. No lens state enters the simulation.
  const peaks={
    rise:172,recoil:162,meteor:160,lance:162,hook:185,booster:191,piston:186,
    wheel:174,flip:161,anthem:161,claw:180,tusk:179,king:176,summit:180,
    dragon:165,rift:161,snag:162,eclipse:166,reaper:165,gate:166,
    storm:173,live:159,bubble:158
  }
  const snapPeaks=[146,154,168,159,169,165,157,146]
  const roll=[141,150,179,139,160,144,153,140]
  function frameTop(g,f,top){
    // Apex of the shared throw is known from the moment of the catch.
    if(g.clinch&&g.clinch.age<34)return Math.max(top,401)
    const body=framing[f.id]
    if(f.y&&(f.stun||f.fall)){
      // A launched assist retains the small nameplate above its head.
      const tag=f.role==='assist'?f.def.height+16:0
      top+=Math.max(0,Math.max(roll[f.id],tag)-body)
    }
    const a=f.action
    if(!a)return top
    const {m}=a,age=a.t-m.start
    // The staggered entrance can start on drawing 70 above both allies.
    // Kairo's raised fist here is taller than any pose in Nova itself.
    if(a.group&&a.t<0&&f.id===0)top=Math.max(top,f.y+152)
    if(m.throw&&m.type!=='summit'){
      const v=g.foe(f),toss=a.toss
      // Reach the aperture by the cross-over. Predict only when both
      // bodies are in the same lane, so a distant whiff keeps its scale.
      if(toss?g.tick-toss.tick<7:
        age<m.active&&!!f.y===!!v.y&&Math.abs(f.x-v.x)<m.reach+30){
        const h=Math.min(252,Math.max(f.y,toss?.y??v.y))
        const topOfArc=h+roll[v.id]+74
        return Math.max(top,topOfArc)
      }
    }
    const high=m.snap?snapPeaks[f.id]:peaks[m.id]||body
    let predicted=top-body
    if(m.rise&&age<0){
      const lead=Math.max(0,10+age)
      predicted=Math.max(predicted,Math.min(252,f.y+lead*(m.rise-.25*lead)))
    }
    if(m.type==='pounce'&&age<m.active/2){
      predicted=Math.min(252,(a.base??f.y)+68)
    }
    if(m.type==='pinball'&&age<m.active){
      const v=g.foe(f)
      if(a.confirmed||Math.abs(v.x-f.x)<268){
        predicted=Math.max(predicted,Math.min(252,v.y+125))
      }
    }
    return Math.max(top,predicted+high)
  }
  Object.assign(R,{flightPose,flightLand,flightOffset,framing,frameTop})
})(globalThis.Riot)
