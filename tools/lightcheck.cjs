// GPU integration tests. Exercise the portable build and both source
// entry points, including file-origin sprite uploads and the live light desk.
'use strict'
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path'),{once}=require('node:events')
const fs=require('node:fs')
const open=require('./browser.cjs'),serve=require('./serve.cjs')
const file=id=>pathToFileURL(resolve(__dirname,'..',id)).href
const shot=async(page,name)=>{
  if(!process.env.SHOTS)return
  fs.mkdirSync(process.env.SHOTS,{recursive:true})
  await page.screenshot({path:resolve(process.env.SHOTS,name+'.jpg'),quality:96,fullPage:true})
}
async function desk(page,url){
  await page.setViewportSize({width:1440,height:900})
  await page.goto(url)
  const ready=async()=>{
    await page.waitForSelector('#loader',{state:'hidden'})
    assert.equal(await page.locator('#problem').isVisible(),false,await page.innerText('#problem p'))
  }
  await ready()
  const fits=async()=>{
    const layout=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,
      [...document.querySelectorAll('main *')].filter(n=>n.getBoundingClientRect().right>innerWidth+1)
        .map(n=>n.id||n.tagName).slice(0,8)])
    assert.ok(layout[1]<=layout[0]+1,JSON.stringify(layout))
  }
  const frames=await page.evaluate(()=>Riot.lightReplay.frames)
  assert.equal(frames,5577)
  const scenes=page.locator('#scenes button')
  assert.equal(await scenes.count(),8)
  assert.deepEqual(await page.locator('.pane b').allTextContents(),['Base','Cinema'])
  await shot(page,'desk')
  await fits()
  for(const size of [2560,1920,1280]){
    await page.selectOption('#resolution',String(size))
    assert.deepEqual(await page.locator('canvas').evaluateAll(cs=>cs.map(c=>c.width)),[size,size])
    await ready()
  }
  const scrub=async frame=>page.locator('#time').evaluate((e,f)=>{
    e.value=f;e.dispatchEvent(new Event('input'))
  },frame)
  const key=async k=>page.keyboard.press(k)
  for(let i=0;i<8;i++){
    await scenes.nth(i).click()
    assert.equal(await scenes.nth(i).getAttribute('aria-current'),'true')
    const cuts=await page.evaluate(i=>Riot.lightReplay.chart.sections[i].cuts.map(k=>k.at),i)
    for(const at of cuts)await scrub(at+39)
    await ready()
  }
  await scrub(frames-1)
  assert.equal(await page.innerText('#counter'),'1:32.93')
  await scrub(0)
  const pair=async()=>page.click('[data-mode="pair"]')
  await pair()
  await shot(page,'pair')
  await fits()
  await page.click('#lamp')
  assert.equal(await page.locator('main').getAttribute('data-view'),'one')
  assert.equal(await page.locator('#a').getAttribute('data-renderer'),'gpu')
  assert.match(await page.innerText('#keys'),/WASD/)
  await key(']');await key('r');await key('=')
  assert.equal(await page.locator('[aria-label="Glacier"]').getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('#depth').getAttribute('aria-pressed'),'true')
  assert.equal(await page.inputValue('#power'),'62')
  await key('[');await key('r');await key('-')
  assert.equal(await page.inputValue('#power'),'58')
  const box=await page.locator('#stage').boundingBox()
  const drag=async (x,y)=>{
    await page.mouse.move(box.x+box.width*.51,box.y+box.height*.5)
    await page.mouse.down();await page.mouse.move(box.x+box.width*x,box.y+box.height*y);await page.mouse.up()
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  }
  await drag(.201,.65)
  await shot(page,'amber')
  await page.click('[aria-label="Glacier"]')
  await drag(.415,.62)
  await shot(page,'front')
  await page.click('#depth')
  await drag(.415,.62)
  await shot(page,'back')
  await page.click('[aria-label="Cherry"]')
  await scenes.nth(2).click()
  await drag(.55,.66)
  await shot(page,'neon')
  await page.click('#blind')
  assert.equal(await page.locator('#desk').isVisible(),false)
  assert.equal(await page.locator('#lamp').getAttribute('aria-pressed'),'false')
  await pair()
  await key('q');await key('x')
  assert.equal(await page.innerText('#vote button[aria-pressed=true]'),'A')
  await key('b')
  assert.match(await page.innerText('#hint'),/Base .*Cinema/i)
  await key('t')
  for(const width of [1100,1012,790,680,390,365,320]){
    await page.setViewportSize({width,height:800})
    await fits()
    if(width===390)await shot(page,'phone')
  }
  await key('t')
  await page.setViewportSize({width:1280,height:800})
  await key('1')
  await page.evaluate(()=>{
    const pad=window.testPad={mapping:'standard',buttons:Array.from({length:18},()=>({pressed:false})),axes:[0,0,0,0]}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  })
  await page.waitForSelector('#pad')
  const pad=async i=>{
    for(const pressed of [true,false])await page.evaluate(async({i,pressed})=>{
      testPad.buttons[i].pressed=pressed
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
    },{i,pressed})
  }
  await pad(6);await pad(5);await pad(7)
  assert.equal(await page.locator('#lamp').getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('#depth').getAttribute('aria-pressed'),'false')
  assert.match(await page.innerText('#pad'),/right stick/i)
  assert.equal(await page.locator('[aria-label="Lime"]').getAttribute('aria-pressed'),'true')
  await page.evaluate(()=>{testPad.axes[3]=-1})
  await page.waitForFunction(()=>Number(document.querySelector('#power').value)>65)
  await page.evaluate(()=>{testPad.axes[3]=0})
  await fits()
  await shot(page,'pad')
  await pad(6)
  assert.match(await page.innerText('#pad'),/L2/)
  await pad(3)
  assert.equal(await page.locator('main').getAttribute('data-view'),'wipe')
  await pad(0)
  await page.waitForFunction(()=>document.querySelector('#play').ariaLabel==='Pause')
  await pad(0)
  await ready()
  const source=await page.locator('#soundtrack').getAttribute('src')
  if(source){
    assert.match(source,/Afterglow/)
    await page.click('#audio')
    await page.waitForFunction(()=>document.querySelector('audio').currentTime>0&&!document.querySelector('audio').paused)
    await page.click('#play')
  }
  console.log('Lighting desk passed. All chapters, sizes, scrubbing, touch layouts, votes, lamp, simulated pad, audio',!!source)
}
async function sceneTest(page,url,all=false,ldr=false){
  await page.goto(url+'#capture')
  await page.waitForFunction(()=>!!window.game)
  const rows=await page.evaluate(all=>{
    const canvas=document.createElement('canvas')
    canvas.width=1280;canvas.height=720
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:false})
    const p=new Riot.Paint(ctx,game.paint.img)
    const results=[]
    // Read before presenting, while the non-preserved drawing buffer is valid.
    const draw=(g,mode,scale=1280)=>{
      p.stageWidth=scale;p.renderer=mode;p.begin(g.tick);p.fight(g,null)
      const {gpu,fallback,basic,noInk,gpuError}=p.world
      if(!gpu||fallback||gpu.lost||basic||noInk)throw Error('Fallback: '+(gpuError||gpu?.cinemaError||'actor upload'))
      const {gl}=gpu
      if(gpu.stats.width!==scale||gl.drawingBufferWidth!==1280)throw Error('Wrong render dimensions')
      if(gpu.stats.cinema!==(mode!=='classic'))throw Error('Wrong pipeline')
      const raw=new Uint8Array(1280*720*4)
      gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,raw)
      if(gl.getError())throw Error('WebGL error')
      return {raw,frame:ctx.getImageData(0,0,1280,720).data}
    }
    const diff=(a,b,i)=>Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
    const fresh=(stage,time)=>{
      const team=delta=>[0,1,2].map(i=>(stage+delta+i)%8)
      const g=new Riot.Match({stage,p1:team(0),p2:team(4),skip:true,seed:3411})
      g.tick=Math.round(time*60)
      g.frame=77;g.scene.step(g.tick)
      if(time>=48)g.scene.encore=2880
      if(time>=Riot.crossing[stage])g.scene.entered=Math.round(60*Riot.crossing[stage])
      if(stage===3)g.camera={...g.camera,zoom:.85,y:17}
      return g
    }
    for(const id of all?[0,1,2,3,4,5,6,7]:[0,2]){
      const g=fresh(id,[4.12,28.19,15.62,30.3,27.22,4.9,55.09,54.24][id])
      const start=JSON.stringify(g)
      const base=draw(g,'classic'),cin=draw(g,'gpu')
      const body=p.bodyLayer.getImageData(0,0,640,360).data
      const scaled=draw(g,'gpu',960)
      const split=draw(g,'split')
      const repeat=draw(g,'gpu')
      let changed=0,actor=0,recolored=0,seams=0,rebuild=0,errors=0,floor=0,drift=0
      // The two 2x2 copies of every opaque native pixel should stay flat
      // at full resolution and with scenery resampled independently.
      for(let y=0;y<360;y++)for(let x=0;x<640;x++){
        const i=(y*640+x)*4,j=((719-2*y)*1280+2*x)*4
        if(body[i+3]===255){
          actor++
          for(const buffer of [cin.raw,scaled.raw])for(const k of [4,-5120,-5116]){
            for(let n=0;n<3;n++)if(buffer[j+n]!==buffer[j+n+k])seams++
          }
          for(let n=0;n<3;n++)if(Math.abs(cin.raw[j+n]-scaled.raw[j+n])>1)drift++
          const m=(y*2*1280+x*2)*4
          if(diff(base.frame,cin.frame,m)>8)recolored++
        }
        const m=(y*2*1280+x*2)*4
        if(diff(base.frame,cin.frame,m)>12){changed++;if(y>305)floor++}
        if(Math.abs(x-320)>82&&diff(split.frame,(x<320?base:cin).frame,m)>5)errors++
        if(diff(cin.frame,repeat.frame,m)>1)rebuild++
      }
      if(start!==JSON.stringify(g))throw Error('Drawing advanced combat')
      results.push({id,actor,recolored,changed,floor,seams,drift,rebuild,errors,hdr:p.world.gpu.hdr})
    }
    // The downshift is on the critical path when the GPU is overloaded.
    // Confirm that it submits work without a synchronous status round trip.
    // Then validate every attachment independently and compare its pixels
    // with a regular, fully checked resize to the same resolution.
    {
      const gpu=p.world.gpu,{gl}=gpu,check=gl.checkFramebufferStatus
      const g=fresh(2,15.77)
      let queries=0
      const verify=(mode,width,expectChecks)=>{
        queries=0
        const {raw}=draw(g,mode,width)
        if((queries>0)!==expectChecks)throw Error('Unexpected GPU query count at '+mode+' '+width+': '+queries)
        for(const name of ['main','preview','glow','aerial','halation','scaled']){
          const buffer=gpu[name]
          if(!buffer)continue
          for(const fbo of [buffer.fbo,buffer.receive].filter(Boolean)){
            gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
            if(check.call(gl,gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete '+name)
          }
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)
        return raw
      }
      gl.checkFramebufferStatus=function(...args){queries++;return check.apply(this,args)}
      try{
        for(const mode of ['gpu','classic']){
          draw(g,mode)
          const a=verify(mode,1088,false)
          verify(mode,960,false)
          const b=verify(mode,1088,true)
          for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error('Resize changed pixels on '+mode)
        }
        verify('gpu',960,true)
      }finally{delete gl.checkFramebufferStatus}
    }
    if(all){
      const g=fresh(0,3.5)
      const before=draw(g,'gpu')
      p.workLight={x:175,y:257,z:-53,range:221,strength:2.18,tint:0x06bcff}
      const after=draw(g,'gpu')
      let near=0,far=0
      for(let y=400;y<650;y+=2)for(let x=240;x<490;x+=2){
        const i=(y*1280+x)*4
        near+=diff(before.frame,after.frame,i)
        far+=diff(before.frame,after.frame,i+2560)
      }
      if(near<5e4||near<6*far)throw Error('Lamp failed proximity test '+JSON.stringify({near,far}))
      p.workLight=null
      const dark=draw(g,'gpu')
      for(let i=0;i<dark.raw.length;i+=97)if(before.raw[i]!==dark.raw[i])throw Error('Stale light')
      // Browsers can disallow a canvas upload without losing WebGL. The
      // current fight must stay live and report the correct fallback.
      const w=p.world,original=w.gpu.inkPass,initial=JSON.stringify(g)
      let attempts=0
      try{
        w.gpu.inkPass=()=>{attempts++;throw new DOMException('Testing denied texture','SecurityError')}
        for(let i=0;i<3;i++){
          p.begin(g.tick);p.fight(g,null)
          if(!w.basic||w.fallback||!w.noInk||w.gpu.stats.cinema)throw Error('Bad upload fallback')
        }
        if(attempts!==1||initial!==JSON.stringify(g))throw Error('Unsafe upload was retried or match advanced')
      }finally{w.gpu.inkPass=original}
    }
    return results
  },all)
  for(const data of rows){
    const msg=JSON.stringify(data)
    if(ldr)assert.equal(data.hdr,false,msg)
    assert.ok(data.actor>2200&&data.recolored>data.actor*.3,msg)
    assert.ok(data.changed>15000&&data.floor>1100,msg)
    assert.equal(data.seams+data.drift,0,msg)
    assert.equal(data.rebuild+data.errors,0,msg)
  }
  console.log((url.startsWith('http')?'HTTP':all?'Portable':'Source file')+' • '+rows.length+
    ' arenas, '+(rows[0].hdr?'HDR':'8-bit')+', flat actor pixels, aligned split, identical downshift pixels, clean state')
}

async function run(){
  const server=serve(0)
  await once(server,'listening')
  const root='http://127.0.0.1:'+server.address().port+'/'
  let browser
  try{
    const run=await open('about:blank'),page=run.page,errors=[]
    browser=run.browser
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    await sceneTest(page,file('Rift Riot.html'),true)
    await sceneTest(page,file('index.html'))
    await sceneTest(page,root)
    await page.addInitScript(()=>{
      if(location.search!=='?ldr')return
      const gl=WebGL2RenderingContext.prototype,extension=gl.getExtension
      gl.getExtension=function(key){
        return key==='EXT_color_buffer_float'?null:extension.call(this,key)
      }
    })
    await sceneTest(page,root+'?ldr',false,true)
    if(!process.argv.includes('--game')){
      await desk(page,file('demos/lighting.html'))
      // The two views share a single GL device. Losing it on a paused blind
      // trial should keep the votes and seek position through restoration.
      await page.addInitScript(()=>{
        const proto=HTMLCanvasElement.prototype,get=proto.getContext
        proto.getContext=function(name,...args){
          const ctx=get.call(this,name,...args)
          if(name==='webgl2'&&ctx)window.resetGPU=ctx.getExtension('WEBGL_lose_context')
          return ctx
        }
      })
      await page.goto(root+'demos/lighting.html#blind')
      await page.waitForSelector('#loader',{state:'hidden'})
      assert.equal(await page.locator('#problem').isVisible(),false)
      assert.deepEqual(await page.locator('.pane b').allTextContents(),['A','B'])
      await page.locator('#scenes button').nth(5).click()
      await page.keyboard.press('e')
      const now=await page.innerText('#counter')
      if(await page.evaluate(()=>!!window.resetGPU)){
        await page.evaluate(()=>resetGPU.loseContext())
        await page.waitForSelector('#problem')
        await page.evaluate(()=>resetGPU.restoreContext())
        await page.waitForSelector('#problem',{state:'hidden'})
        assert.equal(await page.innerText('#counter'),now)
        assert.equal(await page.innerText('#vote button[aria-pressed=true]'),'B')
        console.log('HTTP • blind trial recovered from context loss, vote and frame preserved')
      }
    }
    assert.deepEqual(errors,[])
  }finally{server.close();await browser?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
