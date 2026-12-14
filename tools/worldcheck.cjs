// Exercise the real browser compositor at both arena edges, through every
// transition and in reduced motion. No image fixtures or pixel-exact font tests.
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const serve=require('./serve.cjs')
const portable=process.argv.includes('--portable')
async function check(){
  const server=serve(0)
  await once(server,'listening')
  let browser
  try{
    const url=portable?pathToFileURL(resolve(__dirname,'../Rift Riot.html')).href:'http://127.0.0.1:'+server.address().port+'/'
    const run=await open(url+'#capture'),page=run.page
    browser=run.browser
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    await page.waitForFunction(()=>!!window.game)
    const summaries=await page.evaluate(()=>{
      const p=game.paint,small=document.createElement('canvas')
      small.width=320;small.height=180
      const ctx=small.getContext('2d',{willReadFrequently:true})
      ctx.imageSmoothingEnabled=false
      const paint=(g,base)=>{
        p.begin(g.tick);p.rect(0,0,640,360,base)
        const floor=p.backdrop(g)
        if(!p.world.gpu||p.world.fallback)throw Error('Missing WebGL scenery on stage '+g.stage+' '+(p.world.gpuError||''))
        p.world.front()
        if(!Number.isFinite(floor.x+floor.y))throw Error('Invalid floor')
        ctx.drawImage(p.c.canvas,0,0,320,180)
        return ctx.getImageData(0,0,320,180).data
      }
      const sample=g=>{
        const pixels=paint(g,'#01fe02'),compare=paint(g,'#fa01ee')
        // The first draw can use a different sampling path from later draws.
        // A real gap follows the backing colour in BOTH directions.
        // Repaint green on a difference, then fail even on one repeatable leak.
        let check,leaks=0,where=''
        for(let i=0;i<pixels.length;i+=4){
          if(Math.abs(pixels[i]-compare[i])>48||Math.abs(pixels[i+1]-compare[i+1])>48||Math.abs(pixels[i+2]-compare[i+2])>48){
            check??=paint(g,'#01fe02')
            if(compare[i]-check[i]>48||check[i+1]-compare[i+1]>48||compare[i+2]-check[i+2]>48){
              leaks++;where||=[(i/4)%320,Math.floor(i/1280)]
            }
          }
        }
        if(leaks)throw Error('Unpainted background pixels '+leaks+' starting at '+where+' on arena '+g.stage+' at '+g.tick+' / '+JSON.stringify(g.camera))
        return check||pixels
      }
      const diff=(a,b)=>{
        let count=0
        for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>52)count++
        return Math.round(4000*count/a.length)/10
      }
      return Riot.stages.map(({id,name})=>{
        const sampleAt=t=>sample(Riot.viewStage(id,t,t,-1,true))
        p.lowFX=false
        const start=sampleAt(2.1),moving=diff(start,sampleAt(3.1)),change=diff(start,sampleAt(35))
        const late=diff(sampleAt(35),sampleAt(54.5))
        const still=sampleAt(2.1)
        if(diff(start,still)>0)throw Error('Repeated drawing advanced '+name)
        const g=Riot.viewStage(id,2.1,2.1,-1,true)
        g.camera.x=626
        const pan=diff(start,sample(g))
        for(const low of [false,true]){
          p.lowFX=low
          for(const [dx,zoom,y,track=dx] of [[-160,1,0],[160,1,0],[49,.745,44],[-49,.745,90],
            [0,2/3,24,-160],[0,2/3,24,160],[0,.82,6,0]]){
            for(const t of [0,Riot.crossing[id],Riot.crossing[id]+1.2,39,50.31,54.47]){
              const g=Riot.viewStage(id,t,t,4.41)
              g.camera={x:480+dx,track:480+track,y,zoom};g.shake=9
              sample(g)
            }
          }
        }
        p.lowFX=false
        const match=new Riot.Match({stage:id,skip:true})
        const begin=performance.now()
        for(let i=0;i<42;i++){
          match.tick=650+i;match.scene.age=Riot.crossing[id]+i/60
          p.begin(match.tick);p.fight(match)
        }
        ctx.drawImage(p.c.canvas,0,0,320,180);ctx.getImageData(0,0,1,1)
        const ms=(performance.now()-begin)/42
        return {name,moving,change,late,pan,ms:ms.toFixed(1)}
      })
    })
    console.table(summaries)
    for(const row of summaries){
      assert.ok(row.moving>1&&row.change>5&&row.late>1&&row.pan>30,row.name)
    }
    const key=async(...keys)=>{for(const k of keys)await page.keyboard.press(k)}
    const tick=async(n=1)=>page.evaluate(n=>{
      for(let i=0;i<n;i++)game.update()
      game.paint.draw(game)
    },n)
    const state=()=>page.evaluate(()=>[game.screen,game.index])
    const shot=async name=>{
      if(!process.env.SHOTS)return
      require('node:fs').mkdirSync(process.env.SHOTS,{recursive:true})
      await page.screenshot({path:resolve(process.env.SHOTS,name+'.png')})
    }
    await key('b')
    for(let i=0;i<8;i++){
      assert.deepEqual(await state(),['tour',i])
      await tick(15)
      await key('s');await tick(22)
      assert.equal(await page.evaluate(()=>Riot.phaseAt(game.index,game.tourTick/60)),1)
      await key('s');await tick(39)
      assert.equal(await page.evaluate(()=>Riot.phaseAt(game.index,game.tourTick/60)),2)
      await key('s');await tick(345)
      assert.equal(await page.evaluate(()=>Riot.phaseAt(game.index,game.tourTick/60)),3)
      await key('Enter');await tick(5)
      assert.equal(await page.evaluate(()=>game.clean&&game.paint.zones.length===1),true)
      await key('Enter','d')
    }
    await key('Escape','Enter','r','a')
    assert.deepEqual(await state(),['stage',7])
    await key('b','a','a','a','Escape')
    assert.deepEqual(await state(),['stage',4])
    await key('Enter','Enter');await tick(106)
    await key('q');await tick(35)
    assert.ok(await page.evaluate(()=>!!(game.sightings&16)))
    assert.ok(await page.evaluate(()=>Number.isFinite(game.game.scene.discoveredAt)))
    await tick(84)
    await shot('discovery')
    await key('Escape')
    const before=await page.evaluate(()=>game.game.scene.age)
    await key('s','s','s','Enter');await tick(45)
    assert.ok(await page.evaluate(()=>game.lowFX))
    assert.equal(await page.evaluate(()=>game.game.scene.age),before)
    await page.reload()
    await page.waitForFunction(()=>!!window.game)
    assert.ok(await page.evaluate(()=>!!(game.sightings&16)))
    assert.equal(await page.evaluate(()=>game.lowFX),true)
    await key('b','d','d','d','d','r');await tick(150)
    assert.equal(await page.evaluate(()=>game.cameo),150)
    await shot('tour-replay')
    assert.deepEqual(errors,[])
    console.log('All eight stage timelines, edge coverage, pause, Tour controls, discovery saving and replay passed in the '+(portable?'standalone':'source')+' game.')
  }finally{
    if(browser)await browser.close()
    server.close()
  }
}
check().catch(e=>{console.error(e);process.exitCode=1})
