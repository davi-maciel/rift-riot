// Compare the live drawing buffers over file:// and HTTP. The gamepad is
// simulated through the browser's standard mapping. No device permissions.
const {strict:assert}=require('node:assert')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {once}=require('node:events')
const fs=require('node:fs')
const open=require('./browser.cjs'),serve=require('./serve.cjs')
async function verify(){
  const server=serve(0)
  await once(server,'listening')
  const http='http://127.0.0.1:'+server.address().port+'/demos/orbit.html'
  const local=pathToFileURL(resolve(__dirname,'../demos/orbit.html')).href
  let browser
  try{
    const result=await open(local,{viewport:{width:1440,height:900},hasTouch:true})
    browser=result.browser
    const {page}=result,errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const shot=async id=>{
      if(!process.env.SHOTS)return
      fs.mkdirSync(process.env.SHOTS,{recursive:true})
      await page.screenshot({path:resolve(process.env.SHOTS,'orbit-'+id+'.png'),fullPage:true})
    }
    const ready=async()=>{
      await page.waitForSelector('#loader',{state:'hidden'})
      assert.equal(await page.locator('#problem').isVisible(),false)
      await page.evaluate(()=>document.fonts.ready)
    }
    const sizes=()=>page.evaluate(()=>[...document.querySelectorAll('canvas')].map(c=>[c.width,c.height]))
    const labels=()=>page.locator('.pane b').allTextContents()
    const frame=async()=>Number(await page.inputValue('#time'))
    const scrub=async f=>page.locator('#time').evaluate((input,f)=>{
      input.value=f
      input.dispatchEvent(new Event('input'))
    },f)
    const modes=()=>page.locator('main').getAttribute('data-view')
    const first=()=>page.locator('#a').getAttribute('data-renderer')
    const chapter=i=>page.locator('#scenes button').nth(i)
    const noSpill=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await ready()
    await noSpill()
    assert.deepEqual(await labels(),['Canvas 2D','WebGL 2'])
    assert.equal(await frame(),0)
    await shot('wipe')
    for(const width of [1920,2560,1280]){
      await page.selectOption('#resolution',String(width))
      assert.deepEqual(await sizes(),Array(2).fill([width,width*9/16]))
      assert.equal(await page.locator('#problem').isVisible(),false)
    }
    const box=await page.locator('#stage').boundingBox()
    await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5)
    await page.mouse.down();await page.mouse.move(box.x+box.width*.28,box.y+60);await page.mouse.up()
    assert.equal(await page.locator('#divider').getAttribute('aria-valuenow'),'28')
    await page.click('#blind')
    assert.deepEqual(await labels(),['A','B'])
    const preview=()=>page.locator('.preview').first().evaluate(el=>
      getComputedStyle(el,'::before').backgroundPositionX)
    const initial=await preview()
    await page.keyboard.press('q')
    assert.equal(await chapter(0).getAttribute('data-pick'),'A')
    await page.click('#swap')
    assert.deepEqual(await labels(),['B','A'])
    assert.notEqual(await preview(),initial)
    assert.equal(await page.locator('#vote button[aria-pressed=true]').textContent(),'A')
    await chapter(1).click()
    await page.keyboard.press('w')
    assert.equal(await chapter(1).getAttribute('data-pick'),'Tie')
    await shot('vote')
    const renderer=await first()
    await page.click('#blind')
    assert.equal((await labels())[0],renderer==='gpu'?'WebGL 2':'Canvas 2D')
    assert.equal(await chapter(0).getAttribute('data-pick'),renderer==='gpu'?'Canvas 2D':'WebGL 2')
    assert.ok((await page.locator('#hint').textContent()).includes('Ties 1'))
    await shot('reveal')
    if(renderer==='gpu')await page.keyboard.press('x')
    assert.equal(await first(),'classic')
    await page.keyboard.press('2')
    assert.equal(await modes(),'pair')
    await noSpill()
    const jumps=await page.evaluate(()=>Riot.orbitReplay.chart.sections.map(s=>s.start))
    for(const [i,f] of jumps.entries()){
      await chapter(i).click()
      assert.equal(await frame(),f)
      assert.equal(await chapter(i).getAttribute('aria-current'),'true')
    }
    await page.click('#prev');await page.keyboard.press('ArrowRight')
    assert.equal(await frame(),jumps[5])
    await page.click('#next')
    assert.equal(await frame(),jumps[5]+1)
    await page.keyboard.press('l')
    await scrub(jumps[3]-7)
    await page.click('#play')
    await page.waitForFunction(([start,end])=>{
      const f=+document.querySelector('#time').value
      return f>=start&&f<start+30&&f<end
    },[jumps[2],jumps[3]])
    await page.keyboard.press('Space')
    await page.keyboard.press('l')
    assert.equal(await page.locator('#loop').getAttribute('aria-pressed'),'false')
    await scrub(1312)
    assert.equal(await frame(),1312)
    await shot('pair')
    await page.click('#speed')
    await page.click('#play')
    await page.waitForFunction(()=>+document.querySelector('#time').value>1320)
    await page.keyboard.press('Space')
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play')
    if(await page.isVisible('#audio')){
      await page.click('#audio')
      await page.waitForFunction(()=>document.querySelector('#audio').getAttribute('aria-label')==='Mute sound')
      await page.waitForFunction(()=>+document.querySelector('#time').value>1330)
      await page.waitForFunction(()=>{
        const a=document.querySelector('#soundtrack'),t=+document.querySelector('#time').value/60
        return !a.paused&&a.readyState>=3&&a.currentSrc===document.querySelector('#download').href&&Math.abs(a.currentTime-t)<.13
      })
      assert.equal(await page.locator('#audio').getAttribute('aria-label'),'Mute sound')
      await page.click('#audio')
      await page.click('#play')
    }
    console.log('Offline viewer passed, 720p through 1440p, all chapters, wipe, blind test, swapping and stepping')
    await page.addInitScript(()=>{
      const context=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        const ctx=context.call(this,kind,...args)
        if(kind==='webgl2'&&ctx)window.gpuLoss=ctx.getExtension('WEBGL_lose_context')
        return ctx
      }
    })
    await page.goto(http+'#blind')
    await ready()
    assert.deepEqual(await labels(),['A','B'])
    assert.equal(await modes(),'pair')
    await shot('blind')
    if(await page.evaluate(()=>!!window.gpuLoss)){
      await scrub(875)
      await page.evaluate(()=>gpuLoss.loseContext())
      await page.waitForSelector('#problem',{state:'visible'})
      await page.evaluate(()=>gpuLoss.restoreContext())
      await page.waitForSelector('#problem',{state:'hidden'})
      assert.equal(await frame(),875)
      assert.deepEqual(await labels(),['A','B'])
      await scrub(0)
    }
    await page.keyboard.press('3')
    assert.equal(await modes(),'one')
    await page.keyboard.press('1')
    await page.evaluate(()=>{
      window.pad={mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]}
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
    })
    await page.waitForSelector('#pad',{state:'visible'})
    const press=async i=>page.evaluate(async i=>{
      const next=()=>new Promise(done=>requestAnimationFrame(done))
      pad.buttons[i].pressed=true;await next()
      pad.buttons[i].pressed=false;await next()
    },i)
    await press(15);assert.equal(await frame(),1)
    await press(13);assert.equal(await frame(),jumps[1])
    await press(4);assert.equal(await chapter(1).getAttribute('data-pick'),'A')
    await press(2);assert.deepEqual(await labels(),['B','A'])
    await press(9);assert.equal(await chapter(1).getAttribute('data-pick'),'Tie')
    await press(5);assert.equal(await chapter(1).getAttribute('data-pick'),'A')
    await press(11);assert.equal(await page.locator('#loop').getAttribute('aria-pressed'),'true')
    await press(11)
    await press(3);assert.equal(await modes(),'pair')
    await press(1);assert.notEqual((await labels())[0],'B')
    await press(0);await page.waitForFunction(()=>+document.querySelector('#time').value>336);await press(0)
    await page.keyboard.press('1')
    await page.evaluate(()=>pad.axes[0]=.89)
    await page.waitForFunction(()=>+document.querySelector('#divider').getAttribute('aria-valuenow')>53)
    await page.evaluate(()=>pad.axes[0]=0)
    await page.setViewportSize({width:390,height:844})
    await noSpill()
    await scrub(181)
    const r=await page.locator('#stage').boundingBox()
    await page.touchscreen.tap(r.x+r.width*.41,r.y+r.height/2)
    assert.equal(await page.locator('#divider').getAttribute('aria-valuenow'),'41')
    await shot('phone')
    await page.keyboard.press('2')
    await noSpill()
    await page.click('#blind')
    assert.equal(await page.locator('#scenes [data-pick]').count(),0)
    for(const width of [320,360,390,710,1001,1050,1152,1280]){
      await page.setViewportSize({width,height:770})
      await noSpill()
      const clipped=await page.locator('#scenes button,.tools,#transport,.notes').evaluateAll(nodes=>
        nodes.filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.textContent.trim()))
      assert.deepEqual(clipped,[],'Clipped UI at '+width+' px: '+clipped)
      if(width===390||width===1001)await shot('pair-'+width)
    }
    await page.addInitScript(()=>{
      const context=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        return kind==='webgl2'?null:context.call(this,kind,...args)
      }
    })
    await page.reload()
    await page.waitForSelector('#problem',{state:'visible'})
    assert.match(await page.locator('#problem p').textContent(),/WebGL/)
    assert.deepEqual(errors,[])
    console.log('Checked HTTP, randomized entry, phone layout, touch, simulated gamepad and WebGL unavailable warning')
  }finally{await browser?.close();server.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
