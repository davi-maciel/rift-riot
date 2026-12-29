// Pure presentation. A rollback, the stage monitor and the comparison
// player can ask for the same frame several times, in any order.
'use strict'
;((R)=>{
  const legacyPose=R.pose
  const cel=(pose,x=0,y=0,scale=1)=>({pose,x,y,scale})
  function choose(f,g){
    const {id}=f
    const reaction=R.responsePose(f,g)
    if(reaction!=null){
      // The simulation rotates a foot point around the thrower. Once
      // inverted, the victim instead rests across the thrower's palms.
      const grip=f.thrown==null?0:Math.sin(Math.PI*f.thrown)
      return cel(reaction,0,Math.round(23*f.def.scale*grip))
    }
    if(g.winner===f.side&&g.ko<88&&!f.y)return cel(R.celebrate?.(f,g)??31,0,R.actingLift?.(f,g)||0)
    if(g.intro>55)return cel(R.arrive?.(f,g)??legacyPose(f,g),0,R.actingLift?.(f,g)||0)
    if(f.flight)return cel(R.flightPose(f,g),0,R.flightOffset(f))
    if(f.role==='exit'){
      // The old point fighter exits on foot during a direct tag.
      return cel(f.y?R.flightPose(f,g):133+Math.min(3,(16-f.exit)>>2))
    }
    if(f.action){
      const take=R.movePose(f,g)
      return typeof take==='object'&&take!==null?take:cel(take??legacyPose(f,g))
    }
    if(f.dash)return R.footwork(f,g)
    if(f.y)return cel(R.flightPose(f,g))
    const duck=R.duckPose(f,g)
    if(duck!=null)return cel(duck)
    if(f.walk)return R.footwork(f,g)
    const land=R.flightLand(f,g)
    if(land!=null)return cel(land)
    if(f.lock||f.role==='assist'||f.role==='partner')return cel(81+(f.lock>2?1:0))
    return R.brake(f,g)||cel(R.idlePose(id,R.restTime?.(f,g)??R.idleTime(g),f.side))
  }
  function drawing(f,g){
    const d=choose(f,g)
    if(d.pose<65)return d
    const cell=R.atlas?.[f.id]?.[d.pose-65]
    if(!cell)return cel(legacyPose(f,g))
    // An aerial cancel can interrupt a long trailing leg at any height.
    // Move the pivot up only as far as needed to clear the actual deck.
    const floor=f.y+(cell[5]-cell[3])*d.scale*f.def.scale
    if(floor<d.y)return {...d,y:Math.floor(floor)}
    return d
  }
  Object.assign(R,{legacyPose,drawing,pose:(f,g)=>drawing(f,g).pose})
})(globalThis.Riot)
