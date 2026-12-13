// Each pair uses the same two rosters on opposite sides of the arena.
// Both CPUs play at the same difficulty, rotating through all four levels.
// Win share measures how often a team including a fighter won its bout.
require('../src/data.js')
require('../src/engine.js')
require('../src/bot.js')
const {Match,Bot,fighters}=Riot
const pairs=Number(process.argv[2]||1500)
if(!Number.isSafeInteger(pairs)||pairs<1)throw Error('Provide a positive number of roster pairs.')
let seed=173632
function random(limit){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed/4294967296*limit)
}
const stats=fighters.map(f=>({name:f.name,played:0,wins:0,lead:0,leadWins:0}))
let timeouts=0,draws=0,firstWins=0
for(let i=0;i<pairs;i++){
  const pool=fighters.map(f=>f.id),ids=[]
  while(ids.length<6)ids.push(pool.splice(random(pool.length),1)[0])
  const teams=[ids.slice(0,3),ids.slice(3)]
  for(const side of [0,1]){
    const m=new Match({p1:teams[side],p2:teams[1-side],skip:true,seed:random(2147483646)})
    const one=new Bot(0,i%4),two=new Bot(1,i%4)
    while(!m.done&&m.tick<16500)m.step(one.input(m),two.input(m))
    if(!m.done)throw Error('Match failed to finish at roster pair '+i)
    if(m.winner===-1)draws++
    if(m.winner===0)firstWins++
    if(m.clock===0)timeouts++
    for(const t of m.teams){
      const won=Number(t.side===m.winner)
      teams[t.side^side].forEach((id,n)=>{
        const f=stats[id]
        f.played++;f.wins+=won
        if(n===0){f.lead++;f.leadWins+=won}
      })
    }
  }
}
const percent=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—'
console.log({matches:pairs*2,draws,timeouts,firstWins})
console.table(stats.map(f=>({fighter:f.name,games:f.played,teamWins:percent(f.wins,f.played),leadWins:percent(f.leadWins,f.lead)})))
