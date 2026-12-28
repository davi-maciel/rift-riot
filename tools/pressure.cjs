// Reproducible "one button" benchmark. Send real press and release edges
// throughout hit stop, knockdowns and the entrance of the next fighter.
// Each sample rotates the other five fighters while keeping the same six
// matchups across all buttons, both sides and every difficulty.
const path=require('node:path')
const {writeFileSync}=require('node:fs')
const src=process.env.RIOT_SOURCE||path.resolve(__dirname,'../src')
for(const file of ['data','engine','bot'])require(path.resolve(src,file+'.js'))
const {Match,Bot,B,fighters}=Riot
function lineups(lead,trial){
  let seed=1019+trial*587+lead*91
  const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
  const pool=fighters.map(f=>f.id).filter(id=>id!==lead)
  const draw=()=>pool.splice(roll(pool.length),1)[0]
  return [[lead,draw(),draw()],[draw(),draw(),draw()]]
}
// An uneven thumb rhythm can fall into gaps that a metronome misses. Use
// its own RNG so the same tap trace drives both builds and both seats.
const cadences=['fast','loose','burst']
function rhythm(period,seed){
  if(Number.isInteger(period)&&period>=2)return i=>i%period<Math.ceil(period/2)
  if(!cadences.includes(period))throw Error('Unknown tap period '+period)
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
  let next=0,release=0,count=0
  return i=>{
    if(i===next){
      const span=period==='fast'?3+rand(5):period==='loose'?6+rand(11):4+rand(4)
      release=i+1+rand(span-1)
      next=i+span
      if(period==='burst'&&++count===5){count=0;next+=9+rand(15)}
    }
    return i<release
  }
}
function play(lead,trial,period,key='lk',level=3,side=0){
  const [human,cpu]=lineups(lead,trial),bot=new Bot(1-side,level)
  const index=cadences.includes(period)?101+cadences.indexOf(period):period
  const seed=738328+trial*10047+lead*199+index*913
  const pressed=rhythm(period,seed^0x51ce)
  const m=new Match({p1:side?cpu:human,p2:side?human:cpu,skip:true,seed,stage:trial%8})
  const b=key.split('+').reduce((mask,k)=>{
    if(!Object.hasOwn(B,k))throw Error('Unknown input '+k)
    return mask|B[k]
  },0)
  let guards=0,hits=0,longest=0,streak=0,attacks=0,first=0
  for(let i=0;i<16500&&!m.done;i++){
    const tap=pressed(i)?b:0
    const reply=bot.input(m)
    m.step(side?reply:tap,side?tap:reply)
    for(const e of m.sounds){
      if(e.type==='attack'&&e.side===side)attacks++
      if(e.type==='guard'&&e.side!==side){guards++;streak=0}
      if(e.combo>0){
        if(e.side===side)streak=0
        else {hits++;streak++;longest=Math.max(longest,streak)}
      }
    }
    if(!first&&m.ko)first=Number(m.point(1-side).hp<=0)-Number(m.point(side).hp<=0)
  }
  if(!m.done)throw Error('Stalled match')
  return {key,level,period,side,lead,trial,seed,human,cpu,first,won:m.winner===side,draw:m.winner===-1,
    timeout:m.clock===0,best:m.teams[side].best,attacks,hits,guards,longest,frames:m.tick}
}
function report(rows){
  const groups={}
  for(const r of rows){
    const k=r.key+' vs '+['Rookie','Normal','Expert','Master'][r.level]
    const g=groups[k]??={matches:0,wins:0,draws:0,timeouts:0,firstKOs:0,longestString:0,unanswered:0,hits:0,blocks:0}
    g.matches++;g.wins+=+r.won;g.draws+=+r.draw;g.timeouts+=+r.timeout;g.firstKOs+=Number(r.first===1)
    g.longestString=Math.max(g.longestString,r.best);g.unanswered=Math.max(g.unanswered,r.longest)
    g.hits+=r.hits;g.blocks+=r.guards
  }
  console.table(groups)
}
if(require.main===module){
  const [rounds='4',buttons='lk',levels='3',periods='2,4,6,8,10,12,15,18,22',sides='0,1']=process.argv.slice(2)
  const results=[]
  for(const key of buttons.split(',')){
    const rows=[]
    for(const level of levels.split(',').map(Number))
    for(let lead=0;lead<fighters.length;lead++)
    for(let trial=0;trial<+rounds;trial++)
    for(const period of periods.split(',').map(n=>cadences.includes(n)?n:Number(n)))
    for(const side of sides.split(',').map(Number))
      rows.push(play(lead,trial,period,key,level,side))
    report(rows);results.push(...rows)
    if(process.env.PRESSURE_LOG)writeFileSync(process.env.PRESSURE_LOG,JSON.stringify(results))
  }
}
module.exports={lineups,play,report,rhythm}
