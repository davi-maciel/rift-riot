// Special moves five through seven, snapback and the incoming tag. As in
// skills.js, a pair means [drawing, ticks]. The attack runs on the actual
// game clock. Only anticipation and recovery fit the remaining time.
'use strict'
;((R)=>{
  const scores={
    // Kairo spits low, straight, then high, with the last breath after
    // the nominal active window. His planted hand anchors the tail sweep.
    cinder:[[0,2,1,3,2,3],[3,3,4,3,5,4],[4,3,6,3,7,4,0,2]],
    tail:[[0,3,1,3,2,3],[3,3,4,4],[5,4,6,4,0,3,7,4,305,4]],
    comet:[[1,2,2,2,3,1],[4,5,5,5,4,4,5,5,4,4,5,5],[6,4,7,4,312,3,305,3]],

    // Turn over the extended foot. Flutter changes direction six ticks
    // into the pass, between the second wing strike and the final kick.
    lance:[[0,2,1,2],[2,4,3,4,4,4,5,4],[6,4]],
    sleet:[[0,3,1,4,2,4,3,3],[4,5],[5,4,6,5,7,4,80,4]],
    flutter:[[0,3,1,3],[2,3,3,2,2,3,4,2,5,4,3,2,4,2],[6,4,7,5,320,4,80,5]],

    // The first pressure pulse opens both fists. The winch stays open
    // until the cable starts retracting. Boiler Lift turns into a tuck.
    exhaust:[[0,4,1,4,2,4],[3,4,4,4,5,4,4,4,5,4],[6,5,1,4,7,4,0,4,80,4]],
    hook:[[0,5,1,5,2,4],[3,5,4,5],[5,4,6,4,305,4,7,5,0,4,80,4]],
    booster:[[7,2,0,2],[1,2,2,2,3,4,4,4,5,4],[6,4]],

    // Zuri flicks her wrist on the offbeat. The long windup before Sub
    // Bass peaks on the raised hands. Floorwork strikes every fifth tick.
    cymbal:[[0,2,1,3,2,2],[3,3,4,2],[5,5,6,4,7,4,0,4]],
    sub:[[0,5,1,4,2,5,1,4,3,4],[4,4,5,4,4,5],[6,4,7,5,305,4]],
    solo:[[0,3,1,4],[2,3,3,2,5,3,4,2,2,4],[6,4,7,4,305,4,80,3]],

    // Rook reaches twice before throwing his chest open. Snowblind
    // stretches out of the crouch to pounce, then claws on the next beat.
    tusk:[[0,2,1,2],[2,4,3,4,4,4,5,4],[6,4]],
    stalk:[[0,3,1,3,2,2],[3,4,4,3,5,4,4,2],[6,4,0,4,7,5,80,5]],
    tremor:[[0,5,1,4,2,5,3,3],[4,5,5,4],[4,4,6,4,7,5,80,4]],

    // Four separate paper flicks, then the same sleeve comes down. The
    // screen pulses every twelve ticks. Feather Blade ends on one knee.
    needles:[[0,2,1,2,2,2],[3,3,4,3,5,3,6,3],[5,3,4,3,7,4]],
    shoji:[[0,3,1,4,2,3],[3,4,4,4,5,4,3,4,4,5,5,4],[6,5,7,4,80,4]],
    feather:[[0,2,1,1,2,1],[3,4,4,5,3,4,4,4,3,4,4,5],[6,3,5,3,7,3,305,3]],

    // Hex pulls the strings down with both hands, points a star through
    // the mask, or drops a trap with the fingers splayed over the floor.
    snag:[[0,3,1,3,2,3],[3,4,4,4],[5,3,6,3,5,3,7,5]],
    omen:[[0,5,1,5,2,5,3,5],[4,4,5,5,6,4],[5,3,4,4,7,4,305,5]],
    snare:[[0,4,1,4,2,4,3,4],[4,5],[5,4,6,4,7,5,312,4]],

    // A failed tongue catch never lifts the head. Leap Coil cartwheels
    // through heel strikes six ticks apart, then lands on the fingertips.
    tongue:[[0,4,1,4,2,3],[3,7],[2,4,1,4,6,5,2,4,79,4,7,4,80,3]],
    spring:[[0,2,1,2,2,2],[3,4,4,2,5,4,2,3,3,3],[2,4,4,4,6,3,7,4,80,3]],
    pond:[[0,4,1,4,2,4],[3,3,4,2],[5,4,6,4,7,5,305,4]]
  }
  const heavy={
    cinder:{settle:[4,4,6,5,0,3,7,5]},
    tail:{attack:[3,2,4,3,5,2],settle:[6,5,1,4,0,5,7,5,305,5]},
    comet:{wind:[0,2,1,2,2,2,3,2]},
    lance:{attack:[2,4,3,4,4,5,5,3]},
    flutter:{attack:[2,3,3,2,2,3,4,2,5,5,4,3]},
    exhaust:{attack:[3,4,4,4,3,4,4,4,5,4]},
    hook:{settle:[5,5,6,5,5,4,305,4,7,4,0,4,80,4]},
    booster:{attack:[1,2,2,2,3,5,4,4,5,3]},
    sub:{wind:[7,3,0,4,1,5,2,6,1,3,3,4]},
    solo:{attack:[2,2,3,3,2,3,4,2,5,4]},
    tusk:{attack:[2,3,3,5,4,5,5,3]},
    stalk:{attack:[3,3,4,3,5,4,3,3],settle:[6,5,0,4,79,5,7,5,80,4]},
    tremor:{wind:[0,4,1,4,2,5,1,4,3,3]},
    needles:{settle:[5,4,4,4,1,4,7,6]},
    shoji:{attack:[3,4,4,4,5,4,3,4,4,5,5,4,4,4,5,4]},
    feather:{wind:[0,2,1,3,2,2]},
    omen:{wind:[0,4,1,5,2,4,1,5,3,5]},
    snare:{settle:[5,5,6,5,7,4,305,4,312,4]},
    spring:{attack:[3,3,4,3,5,3,2,3,3,4],settle:[2,5,4,4,6,5,7,5,80,4]}
  }

  // Borrow a short guard or landing drawing to carry the momentum out
  // of the hit. Brass and Zuri chamber one knee on entry so the second
  // long extension comes from their airborne light kick.
  const snaps=[
    [[145,2,0,5],[1,6],[2,4,3,4,312,5,305,4,80,4]],
    [[145,3,0,4],[1,6],[2,5,3,4,320,4,79,4,80,4]],
    [[0,3,1,4],[2,6],[3,5,0,4,313,4,79,4,80,4]],
    [[305,3,0,4],[1,6],[2,4,3,5,312,4,305,4,80,4]],
    [[320,3,0,4],[1,6],[2,6,3,5,320,5,80,5]],
    [[312,4,0,3],[1,6],[2,5,3,5,305,4,80,7]],
    [[0,4,1,3],[2,6],[3,5,0,6,328,5,80,5]],
    [[305,2,0,5],[1,6],[2,3,3,5,312,4,305,5,80,4]]
  ]
  const tags=[
    [[0,5],[1,5,2,7],[3,4,78,4,79,4,80,5]],
    [[0,5],[1,7,2,5],[3,5,78,4,79,4,80,4]],
    [[0,2,1,3],[2,6,227,6],[3,5,78,4,79,4,80,4]],
    [[0,5],[1,6,226,6],[2,3,3,5,79,4,80,5]],
    [[0,5],[1,6,2,6],[3,6,78,3,79,4,80,4]],
    [[0,5],[1,7,2,5],[3,6,320,5,305,6]],
    [[0,5],[1,5,2,7],[3,6,305,5,312,6]],
    [[0,5],[1,6,2,6],[3,4,78,5,79,4,80,4]]
  ]
  function compile(base,m,[wind,attack,settle],change){
    const lead=R.expose(base,change?.wind||wind,m.start-1)
    const hit=R.expose(base,change?.attack||attack)
    const tail=R.expose(base,change?.settle||settle,m.active+m.recovery-hit.length)
    return [lead[0],...lead,...hit,...tail]
  }
  const pages=R.fighters.map(def=>{
    const table={
      snap:[compile(329,R.moves.snap,snaps[def.id])],
      tag:[compile(333,R.moves.tag,tags[def.id])]
    }
    def.skills.slice(4,7).forEach((key,i)=>{
      const base=305+8*i
      table[key]=[R.moves[key],R.heavies[key]].map(m=>compile(base,m,scores[key],m.heavy&&heavy[key]))
    })
    return table
  })
  const cast=[308,308,309,309,309,310,310]
  const toss=[R.moves.tongue,R.heavies.tongue].map(m=>R.expose(305,
    [5,3,6,4,2,4,1,5,326,4,327,4,7,4,79,3,80,4],m.active+m.recovery))
  // After the four-tick release, match the remaining fall to the actual
  // trajectory. A ceiling stop can bring the landing forward by a dozen
  // ticks. Use the same half-pixel discrete gravity as flightPose.
  const fall=[70,71,72,73,74,75,76],boots=[70,71,72,73,74,76,75]
  function descend(f,g,elapsed,brass){
    if(!f.y){
      const age=g.frame-f.motion.land
      return age<4?(brass?328:312):age<7?78:age<10?79:80
    }
    const v=f.vy+.25
    const length=elapsed+Math.ceil(2*(v+Math.sqrt(v*v+f.y)))
    // Sample at mid-tick. Keep at most six ticks per drawing so the
    // next ordinary jump drawing stays adjacent when recovery ends.
    const n=Math.min(7,Math.max(3,Math.ceil(length/5.5)))
    return (brass?boots:fall)[7-n+Math.floor(n*(elapsed+.5)/length)]
  }
  function extendedPose(f,g){
    const a=f.action
    if(!a)return null
    const {m,t}=a,key=m.id,index=m.heavy?1:0
    let pose=pages[f.id][key]?.[index]?.[t]
    if(pose==null)return null
    if(key==='tongue'&&a.toss){
      // The simulation clock stops for seven ticks. The victim passes
      // overhead as the thrower changes facing between samples 3 and 4.
      const i=f.grip?Math.round(f.grip.progress*7):g?.tick-a.toss.tick
      pose=cast[i]??toss[index][t-m.start]
    }
    if(m.dive&&!f.y&&t===m.start+m.active-1)pose=327
    if(key==='spring'&&t>=m.start+m.active&&pose===317&&f.y<10)pose=319
    if(m.rise){
      const elapsed=t-m.start-m.active-4,brass=key==='booster'
      if(f.y&&t<m.start)pose=(brass?70:69)+(t<m.start/2?0:1)
      if(elapsed>=0)pose=descend(f,g,elapsed,brass)
    }
    if(key==='tag'&&(pose===226||pose===227)){
      return {pose,x:m.reach-f.def.normals.alk.reach,y:0,scale:1}
    }
    // Preserve the physical root at a low aerial cancel or touchdown.
    // An outstretched boot can trail below the pivot for a few ticks.
    const cell=R.atlas?.[f.id]?.[pose-65]
    if(cell&&cell[5]<cell[3]){
      const floor=f.y+(cell[5]-cell[3])*f.def.scale
      if(floor<0)return {pose,x:0,y:Math.floor(floor),scale:1}
    }
    return pose
  }

  // Measured after registration, facing right, in world pixels. The
  // caller mirrors once with the actor and translates to the body root.
  const jaws={
    tongue:{307:[42,-72],308:[50,-77],309:[14,-115],310:[-3,-109]},
    cinder:{308:[58,-65],309:[38,-98],310:[9,-127]}
  }
  function mouth(key,f,g){
    if(f.action?.m.id!==key)return null
    const d=extendedPose(f,g),point=jaws[key][d?.pose??d]
    return point?{x:point[0]+(d.x||0),y:point[1]+(d.y||0)}:null
  }
  Object.assign(R,{extendedPose,tongueAnchor:(f,g)=>mouth('tongue',f,g),cinderAnchor:f=>mouth('cinder',f)})
})(globalThis.Riot)
