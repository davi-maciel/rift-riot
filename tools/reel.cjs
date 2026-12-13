// Build a deterministic highlight reel from the same controller inputs as
// regular play. Nothing in this script sets health, positions or hit results.
require('../src/data.js')
require('../src/engine.js')
require('../src/bot.js')
const {Match,B,Bot}=globalThis.Riot
const teams=[
  [[0,1,2],[4,3,5]],
  [[1,6,0],[5,7,4]],
  [[6,5,3],[7,0,1]],
  [[3,4,1],[2,6,0]]
]
const airChase=[[0,B.lp],[9,B.lk],[18,B.hp|B.down],[32,B.up],[38,B.lp],[47,B.lk],[56,B.hp],[67,B.hk]]
function script(stage){
  const cues=[{},{}]
  const act=(side,at,b,n=1)=>{for(let i=at;i<at+n;i++)cues[side][i]=(cues[side][i]||0)|b}
  const run=(side,t,count)=>act(side,t,side?B.left:B.right,count)
  if(stage===0){
    run(0,2,19);act(0,2,B.dash);run(1,1,13)
    for(const [dt,button] of airChase)act(0,22+dt,button)
    act(1,147,B.left|B.skill)
    act(0,138,B.right|B.dash)
    act(1,161,B.hyper)
    return {end:223,cues}
  }
  if(stage===1){
    act(0,3,B.skill);act(1,7,B.skill)
    act(0,31,B.left|B.skill)
    act(1,57,B.skill|B.down)
    act(0,73,B.down|B.skill)
    act(1,99,B.hyper)
    return {end:154,cues}
  }
  if(stage===2){
    act(0,0,B.skill);act(1,8,B.up|B.left)
    act(1,19,B.dash|B.left);act(1,28,B.hk);act(0,32,B.down|B.skill)
    act(1,54,B.a1);act(0,80,B.hyper);act(1,111,B.hyper)
    return {end:180,cues}
  }
  act(1,0,B.skill)
  act(0,6,B.up|B.right);act(0,32,B.hk)
  act(0,48,B.a2);act(1,56,B.left|B.skill)
  act(0,95,B.hyper);act(1,123,B.hyper)
  return {end:184,cues}
}
function simulate(stage,seed,frames,opening=true,trace=false){
  const [p1,p2]=teams[stage]
  const g=new Match({stage,p1,p2,skip:stage!==0||!opening,seed})
  const {cues,end}=script(stage)
  const bots=[new Bot(0,2),new Bot(1,2)]
  const sequence=[],events=[],supers=[],leadIds=new Set()
  let hits=0,guard=0,stale=0,downtime=0,air=0,misses=0,assists=0,tags=0,fin=0,ritual=0
  const last=[null,null]
  let superHit=null
  for(let tick=0;tick<frames&&!g.done;tick++){
    const start=tick-(stage===0&&opening?102:0)
    const buttons=bots.map((b,i)=>opening&&start<end?cues[i][start]||0:b.input(g))
    sequence.push(buttons)
    g.step(...buttons)
    const on=g.teams.map(t=>t.units[0])
    const log=(txt)=>{if(trace)events.push([tick,start,txt,Math.round(on[1].x-on[0].x),on.map(f=>f.id+':'+Math.round(f.y)+'/'+Math.round(f.hp)).join(' '),g.teams.map(t=>t.combo).join('-')])}
    if(tick===0)log('start')
    if(g.winner!==null&&!fin){fin=tick;log('finish')}
    for(const [i,f] of on.entries()){
      leadIds.add(f.id)
      if(last[i]!==f.action&&f.action){
        log(i+' '+f.action.m.id)
        last[i]=f.action
        if(f.action.m.cost){
          supers.push(f.action.m.id)
          if(superHit&&!superHit.confirmed)misses++
          superHit=f.action
          if(f.action.group){ritual++;supers.push('trinity')}
        }
      }
    }
    if(on.every(f=>f.y>50))air++
    for(const sound of g.sounds){
      if(sound.hit)hits++
      if(sound.type==='guard')guard++
      if(sound.type==='assist')assists++
      if(sound.type==='tag')tags++
      if(!['swing','swingHeavy','attack','step','dash'].includes(sound.type))log('   '+sound.type)
    }
    if(!g.cinema&&!g.freeze&&on.every(f=>!f.stun&&!f.action&&!f.dash)&&g.shots.length===0)downtime++
    else downtime=0
    stale=Math.max(stale,downtime)
  }
  const score={seed,hits,guard,air,stale,misses,assists,tags,supers,leads:[...leadIds],best:g.teams.map(t=>t.best),fin,ritual}
  return {stage,p1,p2,seed,sequence,score,events,skip:stage!==0||!opening}
}
function highlights(){
  return [simulate(0,93,1300),simulate(1,64,1100),simulate(2,69,1100),simulate(3,11,1100),simulate(0,5,6000)]
}
module.exports={simulate,teams,highlights}
if(require.main===module){
  const stage=Number(process.argv[2]),seed=Number(process.argv[3])||1,n=Number(process.argv[4])||410
  const {events,score}=simulate(stage,seed,n,true,true)
  for(const row of events)console.log(row.join(' '))
  console.log(score)
}
