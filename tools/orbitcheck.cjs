// Exercise the optional stage in an isolated browser, including real GL loss,
// user selection, a blocked WebGL context and a paired full-frame timing run.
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
      p.draw(a)
      return [a.screen,a.index,a.renderer,!!(a.renderer!=='classic'&&p.world?.fallback)]
    })
    await ready()
    assert.equal((await draw())[2],'classic')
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
        const rgba=new Uint8Array(4*640*360)
        gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        let sum=0,n=0
        for(let i=0;i<rgba.length;i+=4){
          const amount=rgba[i]+rgba[i+1]+rgba[i+2]
          if(amount>48)n++
          sum+=amount
        }
        if(n<640*360*.25)throw Error('Dark GPU output')
        phases.push(sum)
      }
      return {renderer:r,phases,canRestore:!!gl.getExtension('WEBGL_lose_context')}
    })
    assert.equal(new Set(info.phases).size,5)
    console.log(await browser.version(),info.renderer,'Five distinct views, both walls, full and reduced motion')
    await page.keyboard.press('g')
    assert.deepEqual(await draw(),['tour',7,'split',false])
    await page.reload()
    await ready()
    assert.equal((await draw())[2],'gpu','Split is a preview. Keep the last full view on reload.')
    await page.evaluate(()=>{
      game.game=new Riot.Match({stage:7,skip:true})
      game.mode=2;game.go('fight')
      for(let n=0;n<63;n++)game.game.step()
      game.paint.draw(game)
    })
    const snapshot=()=>page.evaluate(()=>JSON.stringify(game.game))
    const frozen=await snapshot()
    await page.keyboard.press('Escape')
    for(const mode of ['split','classic','gpu']){
      await page.keyboard.press('g')
      const [screen,,renderer,fallback]=await draw()
      assert.deepEqual([screen,renderer,fallback],['pause',mode,false])
      assert.equal(await snapshot(),frozen)
    }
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
      const stats=await page.evaluate(async()=>{
        const a=game,p=a.paint,world=p.world
        const scratch=document.createElement('canvas')
        scratch.width=64;scratch.height=36
        const q=scratch.getContext('2d',{willReadFrequently:true})
        const times={classic:[],gpu:[]}
        const sync=()=>{
          if(a.renderer==='gpu')world.gpu.gl.finish()
          q.drawImage(p.c.canvas,0,0,64,36)
          q.getImageData(0,0,64,36)
        }
        const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
        // Repeat an identical 60-tick input sequence in each mode. The clock
        // includes simulation, draw calls, HUD and one final readback per batch.
        const batch=(mode,t,count)=>{
          a.renderer=mode
          const g=a.game=new Riot.Match({stage:7,seed:993,skip:true})
          g.tick=Math.floor(t*60)
          if(t>Riot.encoreAt)g.scene.encore=Riot.encoreAt*60
          const B=Riot.B
          const start=performance.now()
          for(let i=0;i<count;i++){
            g.step(i<20?B.right:i===25?B.skill:0,i<15?B.left:i===20?B.a1:0)
            p.draw(a)
          }
          sync()
          if(world.fallback||world.gpu.gl.getError())throw Error('Benchmark lost GL')
          return (performance.now()-start)/count
        }
        const phases=[2,13,18.4,31,54]
        for(const mode of ['classic','gpu'])batch(mode,2,30)
        for(let i=0;i<10;i++){
          const t=phases[i%phases.length]
          for(const mode of i%2?['gpu','classic']:['classic','gpu']){
            await wait()
            times[mode].push(+batch(mode,t,60).toFixed(3))
          }
        }
        const median=ns=>{const sorted=[...ns].sort((a,b)=>a-b);return +((sorted[4]+sorted[5])/2).toFixed(3)}
        return {msPerFrame:times,median:{classic:median(times.classic),gpu:median(times.gpu)}}
      })
      console.log(JSON.stringify(stats))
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
    for(const mode of ['split','classic']){
      await page.keyboard.press('g')
      assert.deepEqual(await draw(),['tour',7,mode,mode==='split'])
    }
    await page.reload();await ready()
    assert.equal((await draw())[2],'classic')
    assert.deepEqual(errors,[])
    console.log('Verified renderer switch, storage and fallback with WebGL blocked')
  }finally{if(browser)await browser.close();server?.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
