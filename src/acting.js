// Presentation clocks only. The intro and KO counters run while the match
// clock is stopped. Idle follows the live frame, so hit stop also holds the
// artist's exposure and the small effect attached to the drawing.
'use strict'
;((R)=>{
  const restFirst=369,restCount=16
  const strip=(first,holds)=>holds.flatMap((n,i)=>Array(n).fill(first+i))

  // Timings in 60 Hz ticks. Keep every old loop's duration and side
  // offset for exact A/B playback. The second breath quickens into a
  // gesture. Some phrases have an extra passing pose or a shorter return.
  function phrase(holds,order){
    return order?holds.flatMap((n,i)=>Array(n).fill(restFirst+order[i])):strip(restFirst,holds)
  }
  function rhythm(first,second,accent){
    const breath=first.concat(second),signature=strip(restFirst+8,accent)
    return {poses:breath.concat(signature),exhale:first.length,start:breath.length,duration:signature.length}
  }
  const rhythms=[
    // Kairo beckons, brings a gloved palm up to his muzzle and blows.
    rhythm(phrase([12,9,8,8,12,8,9,9]),
           phrase([10,7,7,7,11,7,7,7]),[5,4,4,5,10,7,6,6]),
    // Nyx fans once. The smaller second stroke opens into a full flare.
    rhythm(phrase([9,7,8,7,8,8,4,7,7],[0,1,2,3,4,5,3,6,7]),
           phrase([7,6,6,6,10,6,6,5,5],[0,1,2,3,4,3,6,1,2]),[5,4,5,9,7,5,4,5]),
    // Brass rocks up on his toes, settles and checks his knuckles.
    rhythm(phrase([14,10,9,7,6,10,10,11,11],[0,1,2,3,2,4,5,6,7]),
           phrase([12,10,11,10,12,9,10],[0,1,2,4,5,6,7]),[7,5,5,7,10,6,7,7]),
    // Zuri shifts forward and back in ginga, wipes her brow and snaps.
    rhythm(phrase([9,7,7,8,10,8,8,10]),
           phrase([7,6,7,8,10,8,6,7]),[5,4,6,8,4,8,4,4]),
    // Rook scents the air. A single low prowl leads into the claw flex.
    rhythm(phrase([13,10,9,9,13,9,9,10],[0,1,2,3,4,5,6,9]),
           phrase([10,8,7,7,8,6,6,5,6,6],[0,1,2,3,4,5,6,9,7,9]),[7,5,4,5,10,6,5,6]),
    // Akari's sleeves finish falling after her shoulders stop.
    rhythm(phrase([14,12,11,11,14,11,10,11]),
           phrase([12,9,9,10,12,9,9,9]),[6,6,6,8,10,9,6,6]),
    // Hex pulls an invisible thread tight, then lets his wrist drop.
    rhythm(phrase([12,10,10,10,12,10,10,10]),
           phrase([10,9,9,8,11,9,8,9]),[6,5,6,7,8,7,6,5]),
    // Volt rebounds from the first squat and taps the headphone in time.
    rhythm(phrase([8,7,7,7,8,6,7,5,7],[0,1,2,3,4,5,6,5,7]),
           phrase([8,7,7,7,9,8,9],[0,1,2,3,4,5,7]),[4,4,4,6,7,5,4,4])
  ]
  function beat(id,frame,side){
    const length=rhythms[id].poses.length
    const tick=(Math.floor(frame)+id*13+side*47)%length
    return tick<0?tick+length:tick
  }
  // Come back on a complete breath. The old wall-clock loop could cut
  // straight from a strike to the middle of a taunt with its FX half gone.
  // Choose the nearer of the two phrases on the fighter's original clock.
  function restTime(f,g){
    const at=f.motion?.rest
    if(!(at>=0)||g.intro)return R.idleTime(g)
    const {id,side}=f,{poses,exhale}=rhythms[id]
    const phase=beat(id,at+55,side)
    const start=phase*2>=exhale&&phase*2<poses.length+exhale?exhale:0
    return Math.max(0,g.frame-at)+start-id*13-side*47
  }
  function idlePose(id,frame,side=0){
    return rhythms[id].poses[beat(id,frame,side)]
  }
  function idleAccent(id,frame,side=0){
    const {start,duration}=rhythms[id]
    return Math.max(0,(beat(id,frame,side)-start+.5)/duration)
  }
  // Per-drawing marks for the idle effect, in the same native pixel space
  // as the cel root. The renderer mirrors and scales both, once.
  const marks=[
    [ // Kairo · fingertips
      [38,-97],[36,-101],[34,-106],[36,-109],[36,-100],[43,-91],[38,-94],[37,-94],
      [39,-92],[35,-102],[31,-106],[29,-105],[37,-101],[32,-104],[39,-96],[39,-96]
    ],
    [ // Nyx · wing
      [-30,-58],[-30,-57],[-30,-60],[-30,-61],[-30,-60],[-29,-90],[-30,-67],[-30,-50],
      [-30,-57],[-30,-62],[-30,-69],[-30,-80],[-29,-106],[-29,-105],[-30,-79],[-30,-63]
    ],
    [ // Brass · core, then knuckles
      [21,-86],[22,-91],[24,-100],[19,-105],[20,-91],[20,-87],[25,-84],[19,-86],
      [21,-87],[23,-92],[18,-89],[9,-88],[15,-94],[15,-94],[22,-91],[21,-91]
    ],
    [ // Zuri · earring
      [9,-97],[10,-97],[9,-94],[12,-92],[13,-84],[16,-93],[9,-100],[9,-97],
      [8,-100],[0,-101],[2,-101],[-1,-102],[2,-102],[0,-101],[3,-99],[8,-97]
    ],
    [ // Rook · claw
      [70,-90],[70,-84],[70,-84],[69,-78],[70,-83],[70,-82],[70,-81],[71,-73],
      [70,-87],[69,-81],[66,-93],[65,-116],[60,-113],[66,-112],[68,-80],[70,-85]
    ],
    [ // Akari · paper above the palm
      [38,-131],[37,-132],[37,-138],[37,-141],[36,-129],[37,-126],[37,-128],[38,-129],
      [38,-122],[38,-126],[39,-130],[35,-148],[30,-156],[29,-150],[30,-145],[33,-136]
    ],
    [ // Hex · orbit above the raised hand
      [27,-115],[26,-116],[25,-120],[26,-124],[26,-124],[27,-113],[28,-93],[26,-113],
      [23,-113],[23,-115],[26,-124],[25,-122],[24,-124],[27,-140],[32,-136],[27,-114]
    ],
    [ // Volt · fingertips, then headphones
      [33,-75],[32,-76],[32,-79],[27,-79],[32,-78],[33,-72],[41,-65],[32,-74],
      [32,-76],[37,-67],[-12,-99],[-20,-96],[-12,-94],[30,-70],[33,-78],[33,-76]
    ]
  ]
  function idleMark(id,frame,side=0){
    return marks[id][idlePose(id,frame,side)-restFirst]
  }

  // Vertical travel is drawn independently of the changes of pose. Each
  // mark gives the clearance in unscaled pixels on a tick of the shot.
  // A flying fighter never teleports to the top of the jump for one cel.
  function shot(first,holds,marks=[]){
    const poses=strip(first,holds),height=Array(poses.length).fill(0)
    for(let i=1;i<marks.length;i++){
      const [a,lo]=marks[i-1],[b,hi]=marks[i]
      for(let t=a;t<=b;t++)height[t]=lo+(hi-lo)*(t-a)/(b-a)
    }
    return {poses,height}
  }
  const entries=[
    shot(353,[7,4,4,5,8,6,5,8]),
    shot(353,[5,4,4,6,8,8,4,8],[
      // The lunge pushes up, the toe points down, the palm catches.
      [13,0],[18,30],[19,0],[21,7],[23,9],[25,4],[26,0],[27,36],[32,0]
    ]),
    shot(353,[7,6,5,4,7,4,5,9]),
    shot(353,[5,5,5,5,7,6,5,9],[[27,14],[29,0]]),
    shot(353,[6,4,6,4,9,6,5,7]),
    shot(353,[5,8,4,5,5,6,6,8]),
    shot(353,[6,5,6,6,6,5,5,8]),
    shot(353,[6,4,5,5,8,5,6,8],[[28,14],[32,0]])
  ]
  const wins=[
    shot(361,[8,7,9,5,9,10,16,24]),
    shot(361,[6,7,8,11,13,10,13,20],[
      // The wing strokes lift the body. Follow the mask through the
      // change from two pointed toes to a single tucked leg.
      [21,0],[31,7],[32,13],[44,18],[45,12],[54,16],[55,14],[67,11],
      [68,25],[79,22],[87,24]
    ]),
    shot(361,[9,8,7,6,13,10,12,23]),
    shot(361,[7,7,8,6,17,8,11,24],[
      // As the legs split into the air the bottom edge changes from
      // a supporting foot to a tucked shoe. Preserve the hip trajectory.
      [26,0],[27,5],[28,34],[30,44],[32,51],[34,52],[36,50],
      [38,44],[40,34],[42,20],[44,2],[45,0]
    ]),
    shot(361,[8,8,8,7,9,12,10,26]),
    shot(361,[8,7,8,10,9,12,13,21]),
    shot(361,[10,7,9,9,10,12,9,22]),
    shot(361,[8,6,11,11,7,10,10,25],[
      // One parabola spans the tuck and the turnover before the freeze.
      [13,0],[15,16],[18,35],[21,47],[24,51],
      [25,51],[28,47],[31,35],[34,16],[36,0]
    ])
  ]
  const entryTick=g=>Math.max(0,Math.min(46,102-g.intro))
  const winTick=g=>Math.max(0,Math.min(87,87-g.ko))
  function arrive(f,g){
    return entries[f.id].poses[entryTick(g)]
  }
  function celebrate(f,g){
    return wins[f.id].poses[winTick(g)]
  }
  function actingLift(f,g){
    const h=g.intro>55?entries[f.id].height[entryTick(g)]:wins[f.id].height[winTick(g)]
    return h?-Math.round(h*f.def.scale):0
  }
  Object.assign(R,{restFirst,restCount,restTime,idlePose,idleAccent,idleMark,arrive,celebrate,actingLift})
})(globalThis.Riot)
