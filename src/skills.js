// Pairs are [drawing, ticks] written flat. Local drawings 0–7 belong to
// one special. Larger numbers are absolute references to shared acting.
// The wind-up and recovery stretch separately for heavy inputs, leaving
// projectile releases, warps and flurries on their exact simulation ticks.
'use strict'
;((R)=>{
  const scores={
    // Kairo snaps the wrist back and checks his smoking fingers. A drive
    // connects with the cross, the flying straight, then the leading fist.
    flare:[[0,3,1,3,2,4],[3,3,4,4],[5,3,6,5,7,4,0,3]],
    burn:[[0,3,1,3],[2,3,3,2,4,4,2,4,5,5],[6,4,7,4,241,3,248,4,145,3]],

    // Nyx casts from a low seal. The slide trades one blade for the other.
    ice:[[0,2,1,3,2,3],[3,2,4,3],[5,3,6,4,7,5,0,5]],
    glide:[[0,2,1,4],[2,3,3,3,4,4,5,3],[6,4,7,5,248,4,241,5]],

    // Brass locks both pistons and opens the cannon before discharge.
    rocket:[[0,4,1,4,2,4,3,3],[4,5],[5,4,6,4,2,4,7,5]],
    armor:[[0,2,1,2,2,2],[3,3,2,2,4,4,5,4],[6,4,7,4,243,5,248,5]],

    // Zuri claps, opens wide, then bobs under the returning wave. Break
    // Spin lands on each fifth tick, alternating the two leading heels.
    ring:[[0,3,1,3,2,3],[3,3,4,4],[5,4,6,3,7,4,0,4]],
    spin:[[0,3,1,3],[3,3,2,2,4,3,5,2,3,3,2,2,4,3,2,2,3,2,6,1],[6,3,7,4,0,4,247,4,248,5]],

    // Rook's release is the first downward rake, after a four-cel windup.
    claw:[[0,2,1,2,2,3,3,3],[4,4,5,4],[6,4,7,5,0,5]],
    fang:[[0,2,1,2,2,2],[3,4,2,3,3,4,4,3,6,4],[5,4,7,5,241,4,248,5]],

    // Spirit Bloom borrows Fan Dance's low sleeve (249), followed by the
    // rising palm and two-hand press. The last two shots fire in recovery.
    petal:[[0,3,1,3,2,3],[249,5,3,3,4,2,5,3],[7,2,6,4,7,3]],
    fan:[[0,3,1,3],[2,3,4,2,3,3,4,2,5,4,6,4],[7,5,247,4,248,4,7,5]],

    // Hex trails the fingertips through the cast, conducting a pair of
    // spikes with one arm, then both hands over the mask.
    orb:[[0,4,1,3,2,4],[3,4,4,3],[5,4,7,3,6,4,0,4]],
    rift:[[0,4,1,4,2,4],[3,5,4,5,5,5,4,5],[6,4,7,5,246,4,248,4,0,4]],

    // Volt bounds off one supporting hand. Overclock's punches and kicks
    // alternate at the strike interval. The last heel falls into the skid.
    bolt:[[0,2,1,3,2,2],[3,3,4,3],[5,4,6,3,7,5,0,4]],
    spark:[[0,3,1,3],[2,5,3,4,4,5,5,5,3,2,6,2],[7,4,246,4,247,3,241,3,248,4]],

    // Rising attacks turn at different points during the same launch.
    // The last drawings join the descending end of the regular jump arc.
    rise:[[0,2,1,2],[2,4,3,4,4,4,3,4],[5,4,6,4,73,4,74,4,75,3,76,3]],
    wheel:[[0,2,1,2],[2,4,3,4,4,4,3,4],[4,3,5,4,6,4,73,4,74,3,75,2,76,2]],
    bloom:[[0,2,1,2],[2,4,3,4,4,4,5,4],[6,5,73,4,74,5,75,4,76,4]],
    storm:[[0,2,1,2],[2,4,3,4,4,5,72,3],[73,3,5,4,74,3,6,4,75,4,76,4]],

    // A ground strike begins on the exact frame that spawns its field.
    // Brass compresses under the recoil. Rook takes another breath between
    // roars and Hex draws all four pulses back toward the mask.
    geyser:[[0,3,1,4,2,5],[3,5,4,5,5,5,6,5],[5,4,7,5,249,3,248,4,241,5]],
    quake:[[0,3,1,3,2,4,292,2],[3,5,4,5,3,4,4,3,5,3],[6,4,7,5,241,3,0,4,248,5]],
    roar:[[0,4,1,4,2,4],[3,5,4,5,5,5,4,3,5,2],[6,4,7,4,0,4,2,4,241,5]],
    abyss:[[0,3,1,3,2,3,6,3],[3,5,4,5,3,5,4,5],[5,4,2,4,1,4,7,5,0,4]],

    // Withdraw, then launch. The motion changes direction on m.start.
    recoil:[[0,2,1,2,2,3,3,2],[4,5,5,5],[6,4,7,5,247,3,248,4]],
    zip:[[0,2,1,3,2,2],[3,3,4,2,5,2,6,4],[7,4,241,3,246,3,248,4]],
    flip:[[0,2,1,4,2,3,3,3],[4,4,5,4],[5,2,6,4,7,3,248,3]],

    // Ghost Step and Phase Shift reappear on the far side facing back.
    blink:[[0,3,1,3],[3,3,2,2,4,5,5,5,6,3],[7,5,247,4,248,4,241,5]],
    warp:[[0,2,1,2,2,2],[3,4,4,4,5,5],[244,3,263,3,6,4,263,3,244,2,7,3]],

    // Missed grabs and an untriggered mirror stay defensive. A successful
    // catch or reflection selects the matching reaction below.
    press:[[0,4],[1,5],[0,4,3,5,257,5,248,4,243,4,7,5]],
    maul:[[7,3],[0,5],[1,4,7,4,241,4,248,4,7,4,241,4]],
    ward:[[0,1],[1,4,2,5,3,6,2,4],[6,4,3,3,2,3,7,5]]
  }

  // Heavy inputs can also change the arc, the moment of landing, or the
  // length of a counter. Replace only the affected sections.
  const heavy={
    rise:{wind:[7,2,0,2,1,2]},
    wheel:{wind:[7,2,0,2,1,2]},
    bloom:{wind:[7,2,0,2,1,2]},
    storm:{wind:[7,2,0,2,1,2]},
    fang:{attack:[3,4,2,3,3,4,2,3,4,4],settle:[6,4,5,4,7,5,241,5,248,5]},
    flip:{attack:[4,6,5,7],settle:[6,4,7,4,248,4]},
    zip:{attack:[3,3,4,4,5,3,6,1],settle:[6,4,7,4,241,4,246,3,248,4]},
    ward:{attack:[1,5,2,6,3,5,2,6,3,6,2,4]}
  }
  const responses={
    press:{arc:[1,2,2,4,4,5,5],attack:[6,5],settle:[3,4,257,5,7,5,243,4,248,4,257,5]},
    maul:{arc:[0,1,2,3,3,4,4],attack:[5,5],settle:[6,4,255,4,264,4,7,4,241,4,248,4]},
    ward:{attack:[4,1,5,5,6,5,3,4,2,4],heavy:[4,1,5,6,6,5,3,5,2,5,3,5,2,5]}
  }

  function expose(base,pairs,length){
    let total=0
    for(let i=1;i<pairs.length;i+=2)total+=pairs[i]
    const strip=[]
    let elapsed=0
    for(let i=0;i<pairs.length;i+=2){
      const pose=pairs[i]
      elapsed+=pairs[i+1]
      const end=length==null?elapsed:Math.round(length*elapsed/total)
      while(strip.length<end)strip.push(pose<8?base+pose:pose)
    }
    return strip
  }
  function compile(base,m,override){
    const [wind,action,recover]=scores[m.id]
    const start=expose(base,override?.wind||wind,m.start-1)
    const attack=expose(base,override?.attack||action)
    const settle=expose(base,override?.settle||recover,m.active+m.recovery-attack.length)
    // An assist can be drawn at tick 0 while its partner is still moving.
    return [start[0],...start,...attack,...settle]
  }
  const sheets=R.fighters.map(def=>{
    const index={}
    def.skills.slice(0,4).forEach((key,row)=>{
      const base=241+row*8,reply=responses[key]
      index[key]=[R.moves[key],R.heavies[key]].map(m=>({
        normal:compile(base,m,m.heavy&&heavy[key]),
        reply:reply&&compile(base,m,m.heavy&&reply.heavy?{attack:reply.heavy}:reply),
        arc:reply?.arc?.map(slot=>base+slot)
      }))
    })
    return index
  })

  function skillPose(f,g){
    const a=f.action
    if(!a)return null
    const {m,t}=a
    const strips=sheets[f.id][m.id]
    if(!strips)return null
    const s=strips[m.heavy?1:0]
    if(a.toss){
      // The engine moves both bodies through the catch while the action
      // clock is stopped. Keep the thrower's hands on that same arc.
      const i=f.grip?Math.round(f.grip.progress*7):g.tick-a.toss.tick
      return s.arc[i]??s.reply[t]??null
    }
    if(a.reversal)return s.reply[t]??null
    // Air cancels wind up tucked. Leave ground-level hand plants for a
    // launch from the floor and join the same attack on the first hit.
    if(m.rise&&f.y&&t<m.start)return t<m.start/2?69:70
    return s.normal[t]??null
  }
  Object.assign(R,{skillPose,expose})
})(globalThis.Riot)
