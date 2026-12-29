// Reproduce docs/animation-study.md. Default mode is offline. --fetch reads
// only the public timing tables, with no browser, image loads or saved files.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {setTimeout: delay} = require('node:timers/promises')
const {values: options} = require('node:util').parseArgs({options:{
  library:{type:'string'}, tables:{type:'string'}, fetch:{type:'boolean'}
}})
const root = path.resolve(__dirname, '..')
const version = '09c3a643c71c1acb40e5b8953515106aa0654952'
const sample = new Map([
  ['00','Ryu'], ['05','Strider'], ['0A','Rogue'], ['0C','Spider-Man'],
  ['0D','Hulk'], ['15','Amingo'], ['2A','Storm'], ['34','Sentinel']
])
const groups = ['s.P','s.K','c.P','c.K','j.P','j.K']
const normal = (group,i) => groups[group-7].replace('.', '.' + 'LMH'[i])
const clipNames = {
  0:['stand',null,'walk A','walk B'], 1:['jump A','jump B','jump C'],
  2:['dash'], 3:['crouch in','crouched','crouch out'], 4:['turn'], 5:['guard']
}
const median = values => {
  const a = [...values].sort((a,b)=>a-b)
  return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2
}
const stats = a => a.length ? median(a)+' ['+Math.min(...a)+'–'+Math.max(...a)+']' : '—'
function reuse(fighter,clips){
  // A fighter's atlas is separate from everyone else's. Compare only
  // within the same fighter, and include each image once per attack.
  const counts = new Map()
  const normals = clips.filter(c=>c.name.includes('.'))
  assert.equal(normals.length,18)
  for(const c of normals)for(const id of c.ids)counts.set(id,(counts.get(id)||0)+1)
  return {fighter,normalIDs:counts.size,oneMoveOnly:[...counts.values()].filter(n=>n===1).length}
}
function record(name, ticks, startup, active){
  assert(ticks.length && ticks.every(Number.isInteger), 'Invalid clip '+name)
  const holds = []
  for(let i=0; i<ticks.length; i++){
    if(i===0 || ticks[i]!==ticks[i-1]) holds.push(0)
    holds[holds.length-1]++
  }
  const end = startup + active
  const recovery = active>0 && startup>=0 && end<ticks.length ? ticks.slice(end) : null
  return {name, ticks:ticks.length, ids:new Set(ticks), holds,
    recovery:recovery && new Set(recovery).size,
    carries:recovery && recovery[0]===ticks[end-1]}
}
function summarize(clips){
  // Pool holds only for the hold column. Every clip gets one vote elsewhere.
  const rows = new Map()
  for(const c of clips){
    const key = c.name.length===4 && c.name[1]==='.' ? c.name[2] : c.name
    if(!rows.has(key)) rows.set(key,[])
    rows.get(key).push(c)
  }
  const results = []
  for(const [kind,set] of rows){
    const known = set.filter(c=>c.recovery!==null)
    results.push({kind,n:set.length, ids:stats(set.map(c=>c.ids.size)),
      runs:stats(set.map(c=>c.holds.length)), ticks:stats(set.map(c=>c.ticks)),
      hold:stats(set.flatMap(c=>c.holds)),
      ticksPerHold:+median(set.map(c=>c.ticks/c.holds.length)).toFixed(2),
      recoveryIDs:stats(known.map(c=>c.recovery)),
      carries:known.length ? known.filter(c=>c.carries).length+'/'+known.length : '—'})
  }
  console.table(results)
}
function library(){
  const base = path.join(options.library || path.resolve(root,'../llm-fight'),'catalog/reference/anotak')
  if(!fs.existsSync(base) && !options.library){
    console.warn('No sibling llm-fight checkout. Skipping local combat windows.')
    return new Map()
  }
  const catalog = new Map()
  for(const file of fs.readdirSync(base).filter(f=>f.endsWith('.json'))){
    const {id,normals} = JSON.parse(fs.readFileSync(path.join(base,file),'utf8'))
    catalog.set(id.slice(2),normals)
  }
  const all = [...catalog.values()]
  console.log('llm-fight combat windows, medians [min–max], missing fields excluded independently')
  console.log(catalog.size,'fighters,',all.flatMap(Object.values).length,'normal attacks')
  console.table(Object.keys(all[0]).map(key=>{
    const rows = all.map(normals=>normals[key])
    const out = {key}
    for(const field of ['startup','active','recovery','duration','hitstop']){
      const values = rows.map(r=>r?.[field]).filter(Number.isFinite)
      out[field] = stats(values)+' n='+values.length
    }
    return out
  }))
  return catalog
}
function baseline(){
  const context = vm.createContext({})
  for(const module of ['data','engine']){
    const file = 'src/'+module+'.js'
    const source = execFileSync('git',['show', version+':'+file],{cwd:root,encoding:'utf8'})
    vm.runInContext(source,context,{filename:file})
  }
  const {Match, fighters, idlePose, pose, B} = context.Riot
  const clips = [], contacts = [], strides = []
  for(const f of fighters){
    const match = () => new Match({p1:[f.id],skip:true})
    const idle = Array.from({length:1024},(_,i)=>idlePose(f.id,i))
    const period = idle.findIndex((_,n)=>n>0 && n<=512 && idle.every((v,i)=>v===idle[i%n]))
    assert(period>0)
    // Start on a change so wrapping does not split the first hold.
    const first = idle.findIndex((v,i)=>i>0 && v!==idle[i-1])
    clips.push(record('stand',idle.slice(first,first+period)))
    const game = match(), point = game.point(0)
    const walk = Array.from({length:8},(_,i)=>pose({...point,walk:1,stride:i/8},game))
    const airborne = []
    game.step(B.up)
    while(point.y>0 && airborne.length<120){
      airborne.push(pose(point,game))
      game.step()
    }
    assert.equal(point.y,0)
    clips.push(record('jump',airborne))
    for(const m of Object.values(f.normals)){
      const g = match(), actor = g.point(0), ticks = []
      if(m.id.startsWith('a')) Object.assign(actor,{y:160,vy:7})
      g.start(actor,m)
      for(let i=1; i<m.total; i++){
        g.step()
        assert.equal(actor.action.t,i)
        ticks.push(pose(actor,g))
      }
      const key = (m.id.startsWith('a')?'j':m.id.startsWith('c')?'c':'s')+'.'+m.id.slice(-2).toUpperCase()
      // The original simulation starts at t=0 and increments before drawing.
      clips.push(record(key,ticks,m.start-1,m.active))
      if(key==='s.LP'||key==='s.HP'){
        const test = match()
        test.point(1).x = test.point(0).x+64
        for(let i=0; i<m.start; i++)test.step(i===0?B[m.id]:0)
        assert(test.freeze>0)
        contacts.push({key,start:m.start,active:m.active,recovery:m.recovery,freeze:test.freeze})
      }
    }
    strides.push({...reuse(f.name,clips.slice(-18)),walk:new Set(walk).size,
      forward:+(f.stride*f.scale/f.speed).toFixed(1),back:+(f.stride*f.scale/f.speed/.81).toFixed(1)})
  }
  console.log('Rift Riot',version.slice(0,7),'rendered slots, medians [min–max]')
  summarize(clips)
  console.table(strides)
  console.log('Uninterrupted jump holds',clips.filter(c=>c.name==='jump').map(c=>c.holds.join('+')))
  console.log('Unique contact results', [...new Set(contacts.map(c=>JSON.stringify(c)))])
}
async function table(code,group){
  if(options.tables) return fs.readFileSync(path.join(options.tables,code+'_'+group+'.html'),'utf8')
  await delay(800)
  const url = 'https://zachd.com/mvc2/data/anotak/PL'+code+'_DAT_animgroup'+group+'.html'
  const response = await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000),
    headers:{'User-Agent':'RiftRiot/1.0 (individual game design timings study, text only)'}})
  assert(response.ok && response.headers.get('content-type')?.startsWith('text/html'),url)
  return response.text()
}
function parse(page, index, name, local){
  const body = page.split('<table id="anim'+index+'">')[1]?.split('</tbody>')[0]
  assert(body && body.includes('<th>Duration</th><th>Ender</th><th>Sprite</th>'),name)
  const ticks = []
  for(const [,row] of body.matchAll(/<tr><td>keyframe\d+<\/td>(.*?)<\/tr>/gs)){
    const cells = [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(m=>m[1])
    const count = Number(cells[2])
    assert(Number.isInteger(count) && count>=0 && count<255, name)
    if(!count)continue
    const id = Number(cells[4].match(/\/(\d+)\.png/)[1])
    for(let t=0;t<count;t++)ticks.push(id)
  }
  const field = key => Number(body.match(new RegExp(key+': (\\d+)f'))?.[1])
  assert.equal(ticks.length,field('Duration'),name)
  if(local){
    assert.equal(local.duration,ticks.length,name)
    assert.equal(local.startup ?? NaN,field('Attack startup'),name)
    assert.equal(local.active ?? NaN,field('Attack duration'),name)
    if(local.startup!==null)assert.equal(local.startup+local.active+local.recovery,ticks.length,name)
  }
  return record(name,ticks,field('Attack startup'),field('Attack duration'))
}
async function exposure(catalog){
  const clips = [], overview = []
  for(const [code,fighter] of sample){
    const entries = {}
    for(const group of [0,1,2,3,4,5,7,8,9,10,11,12]){
      const page = await table(code,group)
      const names = clipNames[group] || [0,1,2].map(i=>normal(group,i))
      names.forEach((name,i)=>{
        if(!name)return
        const clip = parse(page,i,name,catalog.get(code)?.[name])
        entries[name] = clip
        clips.push(clip)
      })
    }
    const brief = reuse(fighter,Object.values(entries))
    for(const name of ['stand','walk A','walk B','jump A','s.LP','s.HP']){
      const c = entries[name]
      brief[name] = [c.ids.size,c.holds.length,c.ticks].join('/')
    }
    brief.walkOverlap = [...entries['walk A'].ids].filter(id=>entries['walk B'].ids.has(id)).length
    overview.push(brief)
  }
  console.log('Anotak text tables, medians [min–max]')
  summarize(clips)
  console.log('Per fighter, unique IDs / holds / ticks')
  console.table(overview)
}
async function main(){
  const catalog = library()
  baseline()
  if(options.fetch || options.tables)await exposure(catalog)
  else console.log('Pass --fetch to include public text-only exposure tables.')
}
main().catch(error=>{console.error(error); process.exitCode = 1})
