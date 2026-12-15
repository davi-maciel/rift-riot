// Measure a visible, automatically paced game. Includes both CPU teams,
// the real 60 Hz update loop, rendering, foreground, audio scheduling and UI.
// Each row separates the opening adjustment from sustained playback.
const assert=require('node:assert/strict')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url')
const open=require('./browser.cjs')

// Play the same fights that drove In Transit in real time. Warm up on
// the lead-in, measure all four phases, including KOs and the next tag.
async function journeys(page,browser,widths,stages){
  const {setup}=require('./transit-events.cjs')
  require('./transit.cjs')
  const results=[]
  await page.keyboard.press('ArrowDown')
  await page.waitForFunction(()=>game.sound.ctx?.state==='running')
  for(const width of widths){
    await page.setViewportSize({width,height:Math.round(width*9/16)})
    for(const stage of stages){
      const clip=Riot.transitReplay.chart.sections[stage]
      const config=setup(stage)
      const row=await page.evaluate(async({stage,level,match,entry,until})=>{
        const a=game,p=a.paint
        a.mode=0;a.watching=true;a.go('fight')
        const g=a.game=new Riot.Match(match)
        a.bots=[new Riot.Bot(0,3),new Riot.Bot(1,level)]
        while(g.tick<entry-90)g.step(...a.bots.map(b=>b.input(g)))
        a.sound.cut();a.sound.music(stage,true)
        const frame=()=>new Promise(done=>requestAnimationFrame(done))
        let last=await frame(),first,begin,peak=0,at=0,irregular=0,previous
        const dt=[],changes=[],phases=new Set()
        const byPhase=Riot.stages[stage].phases.map(name=>({name,frames:0,late:0,max:0}))
        while(g.tick<until){
          const now=await frame(),gpu=p.world?.gpu
          if(g.done||a.screen!=='fight')throw Error('Match ended early')
          if(!gpu?.stats.cinema||p.world.noInk||p.world.fallback)throw Error('Cinema unavailable')
          if(gpu.stats.width!==changes.at(-1)?.[1])changes.push([g.tick-entry,gpu.stats.width])
          if(g.tick>=entry){
            const phase=g.scene.encore==null?Riot.phaseAt(stage,g.scene.age):3
            phases.add(phase)
            if(first===undefined){first=g.tick;begin=now}
            else{
              const elapsed=now-last
              // Even a timely display frame can repeat a tick, then skip
              // one on the next paint. Track this separately from GPU lag.
              if(Math.abs(elapsed-1000/60)<.5&&g.tick-previous!==1)irregular++
              dt.push(elapsed)
              const sample=byPhase[phase]
              sample.frames++
              if(elapsed>25)sample.late++
              if(elapsed>sample.max)sample.max=+elapsed.toFixed(2)
              if(elapsed>peak){peak=elapsed;at=g.tick}
            }
          }
          last=now;previous=g.tick
        }
        const gl=p.world.gpu.gl,ext=gl.getExtension('WEBGL_debug_renderer_info')
        const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2'
        const seconds=(last-begin)/1000
        dt.sort((a,b)=>a-b)
        return {arena:Riot.stages[stage].name,width:gl.drawingBufferWidth,changes,frames:dt.length,
          phases:[...phases],byPhase,entry:first,exit:g.tick,entered:g.scene.entered,encore:g.scene.encore,
          fps:+(dt.length/seconds).toFixed(2),simulation:+((g.tick-first)/seconds).toFixed(2),
          p95:+dt[Math.floor(.95*(dt.length-1))].toFixed(2),max:+peak.toFixed(2),at,
          late:dt.filter(t=>t>25).length,irregular,error:gl.getError(),renderer}
      },{...config,until:clip.rows.at(-1).tick})
      console.log(JSON.stringify(row))
      assert.equal(row.error,0)
      assert.equal(row.width,width)
      assert.deepEqual(row.phases,[0,1,2,3])
      assert.ok(row.byPhase.every(r=>r.frames>0))
      assert.equal(row.byPhase.reduce((n,r)=>n+r.frames,0),row.frames)
      assert.equal(row.byPhase.reduce((n,r)=>n+r.late,0),row.late)
      assert.equal(row.entered,clip.rows.at(-1).scene.entered)
      assert.equal(row.encore,clip.rows.at(-1).scene.encore)
      results.push(row)
    }
  }
  const i=process.argv.indexOf('--out')
  if(i>0){
    const info={browser:browser.version(),renderer:results[0].renderer,
      results:results.map(({renderer,error,...row})=>row)}
    require('node:fs').writeFileSync(process.argv[i+1],JSON.stringify(info,null,2)+'\n')
  }
}
async function run(){
  const file=process.argv.includes('--portable')?'Rift Riot.html':'index.html'
  const {page,browser}=await open(pathToFileURL(resolve(__dirname,'..',file)).href)
  try{
    await page.waitForFunction(()=>window.game?.tick>0)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const stages=process.argv.slice(2).filter(k=>/^[0-7]$/.test(k)).map(Number)
    const widths=process.argv.includes('--sizes')?[1280,1920,2560]:[+(process.env.WIDTH||1280)]
    const ticks=+(process.env.SAMPLES||135)
    if(process.argv.includes('--transit')){
      await journeys(page,browser,widths,stages.length?stages:[0,1,2,3,4,5,6,7])
      assert.deepEqual(errors,[])
      return
    }
    for(const width of widths){
      await page.setViewportSize({width,height:Math.round(width*9/16)})
      for(const stage of stages.length?stages:[0,1,2,3,4,5,6,7]){
        const report=await page.evaluate(async({stage,width,ticks,start})=>{
          const a=game,p=a.paint
          a.mode=0;a.watching=true;a.go('fight')
          const g=a.game=new Riot.Match({stage,p1:[0,1,2],p2:[4,5,6],skip:true,seed:597})
          a.bots=[new Riot.Bot(0,2),new Riot.Bot(1,2)]
          g.tick=Math.round(start*60);g.scene.step(g.tick)
          if(start>=Riot.encoreAt)g.scene.encore=Riot.encoreAt*60
          if(start>=Riot.crossing[stage])g.scene.entered=Math.round(Riot.crossing[stage]*60)
          const frame=()=>new Promise(done=>requestAnimationFrame(done))
          const dt=[],changes=[]
          let last=await frame(),first,begin
          for(let k=0;k<ticks+70;k++){
            const now=await frame(),gpu=p.world?.gpu
            if(!gpu||!gpu.stats?.cinema||p.world.noInk)throw Error(gpu?.cinemaError||p.world?.gpuError||'Cinema unavailable')
            if(gpu.stats.width!==changes.at(-1)?.[1])changes.push([k,gpu.stats.width])
            if(k===69){first=g.tick;begin=now}
            if(k>=70)dt.push(now-last)
            last=now
          }
          dt.sort((a,b)=>a-b)
          const elapsed=(last-begin)/1000
          return {arena:Riot.stages[stage].name,width,changes,frames:ticks,
            fps:+(dt.length/elapsed).toFixed(2),simulation:+((g.tick-first)/elapsed).toFixed(2),
            p95:+dt[Math.floor(.95*(dt.length-1))].toFixed(2),late:dt.filter(t=>t>25).length,
            error:p.world.gpu.gl.getError(),buffer:p.world.gpu.gl.drawingBufferWidth}
        },{stage,width,ticks,start:+(process.env.START||53)})
        console.log(JSON.stringify(report))
        assert.equal(report.error,0)
        assert.equal(report.buffer,width)
        assert.deepEqual(errors,[])
      }
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
