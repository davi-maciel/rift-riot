// Measure a visible, automatically paced game. Includes both CPU teams,
// the real 60 Hz update loop, rendering, foreground, audio scheduling and UI.
// Each row separates the opening adjustment from sustained playback.
const assert=require('node:assert/strict')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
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
