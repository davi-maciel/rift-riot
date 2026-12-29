// A catch borrows the seven impact-stop ticks. The fighters switch sides
// between the fourth and fifth sample. Whiffs never play the lift.
// Per fighter, each entry contains startup + loaded hand, catch, release,
// and the missed recovery. Sky throws settle back into the descent.
'use strict'
;((R)=>{
  const back=[
    [[1,2,0],[0,1,2,3,4,4,5],[5,4,6,5,7,6,145,4,153,3],[6,5,0,4,1,5,7,5,145,3]],
    [[7,1,0],[0,1,2,3,4,4,5],[5,4,6,5,7,6,1,4,145,3],[6,4,7,6,1,5,7,4,145,3]],
    [[0,0,1],[1,2,3,4,4,4,3],[5,4,6,6,7,5,0,4,145,4],[2,5,3,5,7,6,0,4,145,3]],
    [[7,0,1],[1,2,3,4,4,3,5],[5,4,6,5,7,5,164,4,169,4],[0,4,2,5,7,5,164,4,169,4]],
    [[7,2,0],[0,1,3,4,4,3,5],[6,5,5,4,7,6,145,4,169,3],[2,6,7,5,2,4,145,4,169,4]],
    [[7,1,0],[0,1,2,3,4,4,5],[5,3,6,5,5,5,7,6,145,4],[1,4,5,5,7,6,2,4,145,4]],
    [[0,1,2],[2,2,3,4,5,5,4],[6,5,7,5,0,4,1,5,145,4],[1,4,7,5,0,5,1,4,145,5]],
    [[7,0,1],[1,1,2,3,4,4,5],[5,3,6,4,7,5,0,4,164,4,169,4],[0,5,7,5,2,5,164,4,169,4]]
  ]
  const sky=[
    [[0,1],[1,1,2,3,3,3,4],[4,3,5,4,6,4,7,4,75,3],[0,4,6,4,2,4,7,4,75,3]],
    [[1,0],[0,1,2,3,3,3,4],[4,3,5,4,6,4,7,4,75,3],[4,4,1,4,6,4,7,4,75,4]],
    [[1,0],[0,1,2,3,3,3,2],[4,4,5,4,6,5,7,4,75,3],[1,4,4,5,6,4,7,4,75,4]],
    [[1,0],[0,1,2,3,3,4,4],[5,4,6,4,7,4,73,4,74,4],[1,4,6,3,7,4,73,4,74,4]],
    [[1,0],[0,1,2,3,3,3,2],[4,3,5,4,6,4,7,4,75,4],[4,4,5,4,1,4,7,4,75,4]],
    [[1,0],[0,1,2,2,3,3,4],[4,3,5,4,6,4,7,4,75,4],[1,4,5,4,6,4,7,4,75,4]],
    [[0,1],[1,2,2,3,4,4,5],[5,3,6,5,7,4,0,4,75,4],[2,4,6,4,7,4,0,4,75,4]],
    [[2,0],[0,1,2,3,3,4,4],[5,4,6,4,7,4,73,4,74,4],[1,4,2,4,7,4,73,4,74,4]]
  ]
  function prepare(key,base,table){
    const m=R.moves[key]
    return table.map(([start,lift,release,miss])=>{
      const ready=[start[0],...start].map(n=>base+n)
      return {ready,lift:lift.map(n=>base+n),
        recover:R.expose(base,release,m.active+m.recovery),
        whiff:R.expose(base,miss,m.recovery)}
    })
  }
  const throws={grab:prepare('grab',337,back),airgrab:prepare('airgrab',345,sky)}
  function grapplePose(f,g){
    const a=f.action,{m,t}=a,s=throws[m.id][f.id]
    let pose
    if(a.toss){
      const step=f.grip?Math.round(7*f.grip.progress):g.tick-a.toss.tick
      pose=s.lift[step]??s.recover[t-m.start]
    }else if(t<m.start+m.active)pose=s.ready[Math.min(t,m.start-1)]
    else pose=s.whiff[t-m.start-m.active]
    if(m.airThrow){
      // A catch just above the floor can cut a long reach short.
      const cell=R.atlas?.[f.id]?.[pose-65]
      if(cell){
        const clearance=(cell[5]-cell[3])*f.def.scale
        if(f.y+clearance<0)return {pose,x:0,y:Math.floor(f.y+clearance),scale:1}
      }
    }
    return pose
  }
  R.grapplePose=grapplePose
})(globalThis.Riot)
