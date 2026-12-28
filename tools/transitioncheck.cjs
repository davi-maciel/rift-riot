// Render consecutive simulation ticks, including the ticks *between* the
// chapter covers. Compare scene changes at a common sampling resolution.
// A moving train may change a lot of pixels for seconds. An isolated cut
// changes markedly more pixels than the movement either side of it.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const root=resolve(__dirname,'..')
const args=process.argv.slice(2)
function value(flag){
  const i=args.indexOf(flag)
  if(i<0)return
  assert.ok(args[i+1]&&!args[i+1].startsWith('--'),'Missing value for '+flag)
  return resolve(args[i+1])
}
const mode=args.includes('--vector')?'vector':args.includes('--classic')?'classic':'gpu'
const low=args.includes('--low'),stress=args.includes('--stress')
const reel=args.includes('--reel'),long=args.includes('--long')
assert.ok([stress,reel,long].filter(Boolean).length<=1,'Choose stress, replay or long tour')
const options={mode,low,stress,reel,long,width:512,height:288}
const compare=args.includes('--compare'),output=value('--out')
const portable=args.includes('--portable')

// Runs inside Chromium. Only numeric observations leave the page.
function install({width,height,mode,low,stress,reel,long,old}){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const p=new Riot.Paint(canvas.getContext('2d',{alpha:false}),window.game?.paint.img||{})
  if(old)p.world=new Riot.v11.World(p)
  const seek=reel&&Riot.transitReplay.replay()
  p.lowFX=low;p.renderer=mode
  const small=document.createElement('canvas')
  small.width=192;small.height=108
  const c=small.getContext('2d',{alpha:false,willReadFrequently:true})
  let previous,sample
  const grid=new Float32Array(144)
  function draw(id,frame){
    const t=frame/60
    // Two uninterrupted minutes include the late loops and visitors at the
    // start, during both crossings and after the destination settles.
    const last=long&&[3,19,46,74,98].findLast(s=>s<=t)
    const g=reel?seek(frame).g:stress?sample:Riot.viewStage(id,t,t,last?t-last:-1,true)
    if(stress){
      while(g.tick<frame){
        const n=++g.tick
        g.scene.step(n)
        if(n%170===0||n===787)g.scene.react(n,{type:'hyper'})
        if(n%31===0)g.scene.react(n,{combo:4,pan:0})
        if(n===980)g.scene.react(n,{type:'down'})
        // Isolate travel from combat flashes, camera shake and guests.
        g.scene.pulse=0
        g.scene.secret=g.scene.koAt=g.scene.superAt=-9999
      }
      // Sweep the full tracking range, bobbing between the grounded
      // lens and a wide airborne frame. No discontinuous camera seeks.
      const pan=160*Math.sin(t*.63),rise=(.5+.5*Math.cos(t*2.24))**2
      g.camera={x:480+pan*(1-rise),track:480+pan,y:89*rise,zoom:1-.32*rise}
    }
    p.begin(frame);p.backdrop(g);p.world.front()
    const w=p.world
    if(mode!=='vector'&&(!w.gpu||w.fallback||!!w.gpu.stats?.cinema!==(mode==='gpu'))){
      const state={mode,fallback:w.fallback,cinema:w.gpu?.stats?.cinema,base:w.basic,
        lost:w.gpu?.lost||w.gpu?.gl.isContextLost(),error:w.gpuError||w.gpu?.cinemaError||w.gpu?.error||w.gpu?.gl.getError()}
      throw Error(Riot.stages[id].name+' at tick '+frame+' changed render path '+JSON.stringify(state))
    }
    c.drawImage(canvas,0,0,192,108)
    const current=c.getImageData(0,0,192,108).data
    let sum=0
    grid.fill(0)
    if(previous)for(let j=0,k=0;j<current.length;j+=4,k++){
      const d=(Math.abs(current[j]-previous[j])+Math.abs(current[j+1]-previous[j+1])+
        Math.abs(current[j+2]-previous[j+2]))/3
      sum+=d
      grid[((k%192)>>4)+12*Math.floor(k/1728)]+=d
    }
    previous=current
    return [frame,sum/20736,Math.max(...grid)/144]
  }
  window.scanWindow=(id,first,last,start)=>{
    if(start){
      previous=null
      sample=Riot.viewStage(id,0,0,-1,true)
    }
    const result=[]
    for(let i=first;i<=last;i++)result.push(draw(id,i))
    const gl=p.world.gpu?.gl
    if(gl&&mode!=='vector'){
      const error=gl.getError()
      if(error||gl.isContextLost())throw Error(Riot.stages[id].name+' ticks '+first+'–'+last+' WebGL error '+error+
        (gl.isContextLost()?' (context lost)':''))
    }
    return result
  }
  window.gpuVersion=()=>{
    const gl=p.world.gpu?.gl,ext=gl?.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):mode
  }
  return Riot.stages.map(({id,name})=>{
    if(long)return {id,name,windows:[[0,120]]}
    if(reel){
      const s=Riot.transitReplay.chart.sections[id]
      return {id,name,windows:[[s.start/60,(s.end-1)/60]]}
    }
    const [a,b]=Riot.shifts[id]
    return {id,name,windows:stress?[[3,37]]:[[a-2,b+3],[Riot.encoreAt-2,Riot.encoreAt+8]]}
  })
}
function measure(windows){
  const peaks=Array.from({length:4},()=>({value:0,frame:0}))
  for(const list of windows){
    for(let j=1;j<list.length;j++){
      const [frame,mean,tile]=list[j]
      const record=(index,value)=>{
        if(value>peaks[index].value)peaks[index]={value,frame}
      }
      record(0,mean);record(1,tile)
      if(j<3||j+2>=list.length)continue
      for(let k=1;k<=2;k++){
        const around=Math.max(...[-2,-1,1,2].map(d=>list[j+d][k]))
        record(k+1,list[j][k]-around)
      }
    }
  }
  for(const p of peaks)p.value=+p.value.toFixed(3)
  const [peak,local,spike,localSpike]=peaks
  return {peak,local,spike,localSpike}
}
async function scan(old){
  const src=portable?pathToFileURL(resolve(root,'Rift Riot.html')).href+'#capture':'about:blank'
  const {browser,page}=await open(src)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
    if(portable)await page.waitForFunction(()=>!!window.game)
    else{
      // Load just the graphics modules, with no music or packed art.
      const html=fs.readFileSync(resolve(root,'index.html'),'utf8').split('<script src="src/load.js"')[0]
      for(const [,file] of html.matchAll(/src="(src\/\w+\.js)"/g)){
        await page.addScriptTag({path:resolve(root,file)})
      }
    }
    if(old)await page.addScriptTag({path:resolve(root,'demos/v11-stages.js')})
    if(reel)for(const file of ['src/cues.js','demos/v15-rules.js','demos/transit-events.js','demos/transit-replay.js']){
      if(!portable||file.startsWith('demos/'))await page.addScriptTag({path:resolve(root,file)})
    }
    const stages=await page.evaluate(install,{...options,old}),results=[]
    for(const {id,name,windows} of stages){
      const rows=[]
      for(const [a,b] of windows){
        const list=[],start=Math.round(a*60),end=Math.round(b*60)
        for(let i=start;i<=end;i+=90){
          list.push(...await page.evaluate(([id,first,last,start])=>scanWindow(id,first,last,start),
            [id,i,Math.min(i+89,end),i===start]))
        }
        assert.equal(list.length,end-start+1)
        rows.push(list)
      }
      const metrics=measure(rows)
      assert.ok(metrics.peak.value>.1,name+' produced a static scene')
      results.push({name,windows,frames:rows.reduce((n,w)=>n+w.length,0),...metrics})
      const at=x=>x.value+' at '+x.frame
      console.log(name,'peak',at(metrics.peak),'isolated',at(metrics.spike),'local',at(metrics.localSpike))
    }
    assert.deepEqual(errors,[])
    return {browser:browser.version(),renderer:await page.evaluate(()=>gpuVersion()),results}
  }finally{await browser.close()}
}
async function main(){
  const current=await scan(false)
  const report={...options,browser:current.browser,renderer:current.renderer,
    fps:60,sample:[192,108],grid:[12,12],results:current.results}
  if(compare){
    const before=await scan(true)
    report.reference='v11'
    assert.equal(before.renderer,current.renderer)
    for(let i=0;i<report.results.length;i++){
      const {name,windows,frames,...metrics}=before.results[i]
      const row=report.results[i]
      assert.equal(row.name,name)
      assert.equal(row.frames,frames)
      assert.deepEqual(row.windows,windows)
      row.reference=metrics
    }
  }
  const fallback=mode==='vector'
  for(const {name,peak,local,spike,localSpike} of report.results){
    // Allow sustained crossings and moving beams. A high maximum on one
    // tick only, especially in a small area, is a cue to inspect it.
    assert.ok(peak.value<(stress||fallback?38:28),name+' at '+peak.frame+' changed too much at once')
    assert.ok(local.value<145,name+' at '+local.frame+' changed too much in one region')
    assert.ok(spike.value<(stress||fallback?8:5),name+' at '+spike.frame+' has a one-frame spike')
    assert.ok(localSpike.value<(stress||fallback?59:34),name+' at '+localSpike.frame+' has a local pop')
  }
  if(output)fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
  console.log('Checked',current.results.reduce((n,row)=>n+row.frames,0),'frames in',mode,
    low?'with reduced motion':'at full motion',reel?'in the film':stress?'in accelerated travel':'in the tour')
}
main().catch(e=>{console.error(e);process.exitCode=1})
