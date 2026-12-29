'use strict'
;((R)=>{
  // Drawing offsets within guard.png and hurt.png. The game frame stops on
  // contact, so the catch stays put through hitstop, even on rapid hits.
  const guard=81,hurt=97
  const rhythm=[
    // Sink, fold, low breath in/out, guard recoil, turn, sit up, impact
    [2,2,13,10,3,2,10,.32], // Kairo rocks back onto his heels
    [1,2,15, 8,2,2, 9,.25], // Nyx slips down into the lunge
    [3,3,22,13,4,3,13,.40], // Brass takes the weight on his pistons
    [2,2,10, 8,3,2, 9,.29], // Zuri pivots on a planted palm
    [2,3,16,11,4,3,12,.36], // Rook drops to all fours
    [3,2,17,13,3,2,11,.33], // Akari folds behind her sleeves
    [3,3,18,15,4,3,12,.41], // Hex drifts into a hovering curl
    [1,2,11, 7,2,2, 8,.25]  // Volt springs straight back up
  ].map(([sink,fold,inhale,exhale,recoil,turn,rise,impact])=>
    ({sink,fold,inhale,exhale,recoil,turn,rise,impact}))
  function age(f,g,stamp){
    const at=f.motion?.[stamp]
    return at>=0&&at<=g.frame?g.frame-at:Infinity
  }
  function duckPose(f,g){
    // Some attacks set crouch for collision. They own their entire pose.
    if(f.action||f.y||f.flight||f.enter||f.dash||f.stun||f.block||f.fall||f.down||f.lock||f.hp<=0)return null
    const {sink,fold,inhale,exhale,turn}=rhythm[f.id]
    const entered=age(f,g,'duck'),released=age(f,g,'stand')
    if(f.crouch){
      if(!Number.isFinite(entered))return guard+2
      // A second tap can reverse the release before the knees straighten.
      const t=entered+(released>entered&&released-entered<sink+fold?sink:0)
      if(t<sink)return guard
      if(t<sink+fold)return guard+1
      return guard+((t-sink-fold)%(inhale+exhale)<inhale?2:3)
    }
    // A held backstep can outlive blockstun by one locked simulation
    // tick. Finish opening the guard through that tick and its brake.
    // A fresh direction on the first free tick owns the pose as usual.
    const unblock=age(f,g,'unblock')
    if(unblock===0||unblock===1&&f.motion.brake===g.frame)return guard+4
    // Rolling down through forward or back briefly registers a stride.
    // Finish releasing the knees for that first tick, so e.g. Ice Slide
    // doesn't flash a full upright walk between two crouching drawings.
    if(f.walk&&released!==0)return null
    const pivot=age(f,g,'turn')
    if(pivot<turn*2)return guard+(pivot<turn?15:14)
    if(released<sink+fold){
      // Releasing a one-tick crouch must not push the body further down.
      return guard+(entered-released>sink&&released<fold?1:0)
    }
    return null
  }
  function defend(f,g,r){
    const t=age(f,g,'block')
    const recoil=t>=1&&t<=r.recoil
    if(f.y)return guard+(recoil?13:12)
    const first=guard+(f.crouch?8:4)
    if(f.inv&&f.block<=3)return first+3
    if(f.block<=2)return first
    if(t===0)return first+1
    return first+(recoil?2:3)
  }
  function tumble(f,t,dead,r){
    // A spike can reverse the arc instantly. A recoverable juggle, on the
    // other hand, rolls feet-down as the last few ticks of hitstun expire.
    const prone=dead||f.fall
    if(prone&&f.vy<0&&f.y<=3-f.vy*3)return hurt+11
    if(f.ice||(!prone&&f.stun<=5))return hurt+8
    if(t<r.recoil+1||f.vy>8)return hurt+8
    if(f.vy>3||t<r.recoil+4||(!prone&&(t<10||f.stun<=8)))return hurt+9
    return hurt+(f.vy>=-2?10:11)
  }
  function flinch(f,t,r){
    // Give short jabs and longer staggers the same landmarks. The first
    // image is shown immediately, while the overshoot follows the freeze.
    const low=f.motion?.low
    const first=low?6:f.hurt?0:4
    if(!Number.isFinite(t))return hurt+(f.stun<=3?3:first+1)
    // A committed strike lands at full extension. A quick tap barely
    // turns the head on contact and gets its bigger reaction on release.
    const hard=!low&&t+f.stun>=20
    if(f.ice||t===0)return hurt+first+(hard?1:0)
    const progress=t/(t+f.stun)
    if(low){
      if(progress<r.impact)return hurt+6
      if(f.stun<=2)return guard+1
      return hurt+7
    }
    const recoil=r.impact-(hard ? .12 : 0)
    if(progress<recoil)return hurt+first+1
    if(progress<recoil+.16)return hurt+first
    return hurt+(progress<.76?2:3)
  }
  function responsePose(f,g){
    const dead=f.hp<=0,r=rhythm[f.id]
    if(f.down){
      // The KO clock advances the body in slow motion while g.frame stops.
      // Remaining down time still tracks those actual animation steps.
      const elapsed=dead?160-f.down:age(f,g,'down')
      if(elapsed<r.recoil)return hurt+12
      if(dead||f.down>r.rise)return hurt+13
      if(f.id===6&&f.down<=2)return guard+2 // draw the knees up before levitating
      return hurt+(f.down>Math.ceil(r.rise/2)?14:15)
    }
    // A regular throw temporarily owns the victim even though Match has
    // already resolved the side switch. Rotate through the arc on the same
    // tick as the attacker's hands. Zero is a valid contact sample.
    if(f.thrown!=null)return hurt+[4,8,9,10,10,11,11][Math.round(f.thrown*7)]
    // Summit Drop owns both bodies until the slam. The victim's single
    // tick of stun is intentionally suspended while the attacker turns.
    if(g.clinch&&f.side!==g.clinch.side&&f.role==='point'){
      const t=g.clinch.age
      return hurt+(t<5?4:t<12?8:t<19?9:t<33?10:11)
    }
    if(dead||f.fall||f.stun){
      const t=dead?Math.max(0,90-f.stun):age(f,g,'hurt')
      if(f.role==='point'&&t<=6&&g.foe?.(f)?.action?.slam===40){
        return hurt+(t===0?12:10)
      }
      if(f.y)return tumble(f,t,dead,r)
      if(dead&&!f.stun)return hurt+13
      return flinch(f,t,r)
    }
    if(f.block)return defend(f,g,r)
    if(f.lock&&!f.y&&age(f,g,'down')<27)return guard+(f.lock>2?1:0)
    return null
  }
  Object.assign(R,{responsePose,duckPose})
})(globalThis.Riot)
