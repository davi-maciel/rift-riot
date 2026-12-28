// Exercise the shared stage device in an isolated browser, including real GL loss,
// fixed Cinema lighting, a blocked WebGL context and an isolated timing run.
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const serve=require('./serve.cjs')
const portable=process.argv.includes('--portable'),local=process.argv.includes('--local')
const benchmark=process.argv.includes('--bench')
async function check(){
  const server=portable||local?null:serve(0)
  let browser
  try{
    if(server)await once(server,'listening')
    const url=server?'http://127.0.0.1:'+server.address().port+'/':pathToFileURL(resolve(__dirname,portable?'../Rift Riot.html':'../index.html')).href
    const run=await open(url+'#capture'),page=run.page
    browser=run.browser
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const ready=()=>page.waitForFunction(()=>!!window.game)
    const draw=()=>page.evaluate(()=>{
      const a=game,p=a.paint
      const text=p.text,words=[]
      p.text=function(word,...args){words.push(String(word));text.call(this,word,...args)}
      try{p.draw(a)}finally{p.text=text}
      if(p.zones.some(z=>z.action==='renderer')||words.some(w=>/^(lighting|base|cinema|split)$/i.test(w))){
        throw Error('Lighting control still visible in '+a.screen)
      }
      if(!p.world.fallback&&(!p.world.gpu?.stats.cinema||p.world.basic))throw Error('Cinema missing on '+a.screen)
      return [a.screen,a.index,p.renderer,!!p.world.fallback]
    })
    await ready()
    // A profile saved before the switch to a single lighting pipeline.
    await page.evaluate(()=>localStorage.setItem('riot.scenery','classic'))
    await page.reload();await ready()
    assert.equal((await draw())[2],'gpu')
    await page.keyboard.press('g')
    assert.deepEqual(await draw(),['tour',7,'gpu',false])
    const info=await page.evaluate(()=>{
      const p=game.paint,gl=p.world.gpu.gl,ext=gl.getExtension('WEBGL_debug_renderer_info')
      const r=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
      const phases=[]
      for(const t of [2,17.5,18.6,33,54]){
        for(const low of [true,false]){
          p.lowFX=low
          for(const side of [-1,1]){
            const g=Riot.viewStage(7,t,t,4.41,true)
            g.camera={x:480+side*38,track:480+side*160,y:23,zoom:.76}
            g.shake=8
            p.begin(g.tick)
            const f=p.backdrop(g)
            if(p.world.fallback||!Number.isFinite(f.left+f.y)||gl.getError())throw Error('Failed GPU stage at '+t)
          }
        }
        const {width,height}=p.c.canvas
        if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)throw Error('Undersized drawing buffer')
        const rgba=new Uint8Array(4*width*height)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        let sum=0,n=0
        for(let i=0;i<rgba.length;i+=4){
          const amount=rgba[i]+rgba[i+1]+rgba[i+2]
          if(amount>48)n++
          sum+=amount
        }
        if(n<width*height*.25)throw Error('Dark GPU output')
        phases.push(sum)
      }
      return {renderer:r,phases,canRestore:!!gl.getExtension('WEBGL_lose_context')}
    })
    assert.equal(new Set(info.phases).size,5)
    console.log(await browser.version(),info.renderer,'Five distinct views, both walls, full and reduced motion')
    await page.keyboard.press('g')
    assert.deepEqual(await draw(),['tour',7,'gpu',false])
    await page.keyboard.press('Escape')
    await page.evaluate(()=>game.go('stage',0))
    for(let i=0;i<8;i++){
      await page.keyboard.press('g')
      assert.deepEqual(await draw(),['stage',i,'gpu',false])
      await page.keyboard.press('ArrowRight')
    }
    await page.evaluate(()=>localStorage.removeItem('riot.scenery'))
    await page.evaluate(()=>{
      game.game=new Riot.Match({stage:7,skip:true})
      game.mode=2;game.go('fight')
      for(let n=0;n<63;n++)game.game.step()
      game.paint.draw(game)
    })
    const snapshot=()=>page.evaluate(()=>JSON.stringify(game.game))
    const frozen=await snapshot()
    await page.keyboard.press('Escape')
    for(let i=0;i<3;i++){
      await page.keyboard.press('g')
      const [screen,,renderer,fallback]=await draw()
      assert.deepEqual([screen,renderer,fallback],['pause','gpu',false])
      assert.equal(await snapshot(),frozen)
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem('riot.scenery')),null)
    await page.keyboard.press('Escape')
    assert.equal((await draw())[0],'fight')
    if(info.canRestore){
      await page.evaluate(()=>{
        window.loss=game.paint.world.gpu.gl.getExtension('WEBGL_lose_context')
        loss.loseContext()
      })
      await page.waitForFunction(()=>game.paint.world.gpu.lost)
      assert.equal((await draw())[3],true)
      await page.evaluate(()=>loss.restoreContext())
      await page.waitForFunction(()=>!game.paint.world.gpu.lost)
      assert.equal((await draw())[3],false)
      assert.equal(await snapshot(),frozen)
      console.log('Restored WebGL during a match without advancing or resetting the fight')
    }
    if(benchmark){
      const stats=await page.evaluate(async sizes=>{
        const a=game,p=a.paint,world=p.world
        const scratch=document.createElement('canvas')
        scratch.width=64;scratch.height=36
        const q=scratch.getContext('2d',{willReadFrequently:true})
        const sync=()=>{
          // Read the final, composited frame the same way on both paths.
          q.drawImage(p.c.canvas,0,0,64,36)
          q.getImageData(0,0,64,36)
        }
        const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
        // Repeat an identical 60-tick input sequence in each mode. The clock
        // includes simulation, draw calls, HUD and one final readback per batch.
        const batch=(mode,t,count)=>{
          // Compare the two render passes directly, outside the game UI.
          p.renderer=mode
          const g=a.game=new Riot.Match({stage:7,seed:993,skip:true})
          g.tick=Math.floor(t*60)
          if(t>=Riot.crossing[7])g.scene.entered=Math.round(Riot.crossing[7]*60)
          if(t>Riot.encoreAt)g.scene.encore=Riot.encoreAt*60
          g.scene.step(g.tick)
          const B=Riot.B
          const start=performance.now()
          for(let i=0;i<count;i++){
            g.step(i<20?B.right:i===25?B.skill:0,i<15?B.left:i===20?B.a1:0)
            p.begin(g.tick);p.fight(g,['1P','2P'])
          }
          sync()
          const result=(performance.now()-start)/count
          if(mode==='gpu'){
            const gl=world.gpu.gl
            if(world.fallback||gl.getError())throw Error('Benchmark lost GL')
            if(gl.drawingBufferWidth!==p.c.canvas.width||gl.drawingBufferHeight!==p.c.canvas.height)
              throw Error('Benchmark buffer mismatch')
          }
          return +result.toFixed(4)
        }
        const phases=[2,13,18.4,31,49.6,54],report=[]
        const quantiles=ns=>{
          const s=[...ns].sort((a,b)=>a-b),n=s.length
          return {median:+((s[n/2-1]+s[n/2])/2).toFixed(3),p95:+s[Math.ceil(.95*n)-1].toFixed(3)}
        }
        for(const width of sizes){
          const height=width*9/16
          p.c.canvas.width=width;p.c.canvas.height=height
          const times={classic:[],gpu:[]}
          for(const t of phases)for(const mode of ['classic','gpu'])batch(mode,t,10)
          // Counterbalance order within each shot so neither implementation
          // gets all of the first (or all of the second) measurements.
          for(let pass=0;pass<4;pass++)for(const [i,t] of phases.entries()){
            for(const mode of (pass+i)%2?['gpu','classic']:['classic','gpu']){
              await wait()
              times[mode].push(batch(mode,t,60))
            }
          }
          report.push({width,height,classic:quantiles(times.classic),gpu:quantiles(times.gpu),
            phases,msPerFrame:times})
        }
        return report
      },process.argv.includes('--sizes')?[1280,1920,2560]:[1280])
      for(const row of stats)console.log(JSON.stringify(row))
    }
    if(process.argv.includes('--pace')){
      // Separate from the throughput test. Submit every frame at a browser
      // animation callback, advancing exactly once per callback. This checks
      // scheduling, not presentation on a physical monitor or input latency.
      await page.addScriptTag({path:resolve(__dirname,'../demos/orbit-replay.js')})
      const cadence=await page.evaluate(async()=>{
        const p=game.paint,{chart,replay,draw}=Riot.orbitReplay
        const width=2560,height=1440
        p.c.canvas.width=width;p.c.canvas.height=height
        const next=()=>new Promise(done=>requestAnimationFrame(done))
        const times={classic:[],gpu:[]}
        const shots=[],slow=[]
        for(const [i,shot] of chart.sections.entries()){
          for(const mode of i%2?['gpu','classic']:['classic','gpu']){
            const read=replay(),first=read(shot.start)
            for(let j=0;j<6;j++){draw(p,shot.start,first,mode);await next()}
            let last=await next(),late=0
            for(let f=shot.start;f<shot.end;f++){
              const start=performance.now()
              draw(p,f,read(f),mode)
              const submitted=performance.now()-start
              const now=await next(),dt=now-last
              times[mode].push(dt)
              if(dt>25){
                late++
                slow.push({mode,frame:f,ms:+dt.toFixed(1),submitMs:+submitted.toFixed(1)})
              }
              last=now
            }
            shots.push({scene:shot.label,mode,over25ms:late})
          }
        }
        const summarize=values=>{
          const n=values.length,s=values.sort((a,b)=>a-b)
          return {intervals:n,median:+s[Math.floor(n*.5)].toFixed(2),
            p95:+s[Math.ceil(n*.95)-1].toFixed(2),max:+s.at(-1).toFixed(2),over25ms:s.filter(t=>t>25).length}
        }
        return {width,height,classic:summarize(times.classic),gpu:summarize(times.gpu),shots,slow}
      })
      console.log('Animation callbacks',JSON.stringify(cadence))
    }
    await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type==='webgl2'?null:original.call(this,type,...args)
      }
    })
    await page.reload();await ready()
    await page.keyboard.press('g')
    assert.deepEqual(await draw(),['tour',7,'gpu',true])
    await page.keyboard.press('g')
    assert.deepEqual(await draw(),['tour',7,'gpu',true])
    await page.reload();await ready()
    assert.deepEqual(await draw(),['home',0,'gpu',true])
    assert.deepEqual(errors,[])
    console.log('Verified Cinema across all eight stages, ignored old settings and fallback with WebGL blocked')
  }finally{if(browser)await browser.close();server?.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
