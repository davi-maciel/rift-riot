// Exercise the public controls, the two live renderers and the portions
// of the visitors that can reach the lens before their bodies do.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const {once}=require('node:events'),serve=require('./serve.cjs')
const open=require('./browser.cjs')
const local=name=>pathToFileURL(path.resolve(__dirname,'..',name)).href
const file=process.argv.includes('--portable')?'Rift Riot.html':'index.html'

function connectPad(){
  const p={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',mapping:'standard',
    index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[p]})
  window.hold=index=>p.buttons.forEach((b,i)=>{b.pressed=i===index;b.value=Number(b.pressed)})
}
async function tour(page){
  await page.waitForFunction(()=>!!window.game)
  const advance=ticks=>page.evaluate(n=>{
    for(let i=0;i<n;i++)game.update()
    game.paint.draw(game)
    return [game.index,game.tourTick,game.tourRate,game.tourHold,!!game.tourCut]
  },ticks)
  const key=async k=>{await page.keyboard.press(k);return advance(0)}
  const tap=async(action,index)=>{
    const {x,y}=await page.evaluate(([action,i])=>{
      const z=game.paint.zones.find(z=>z.action===action&&(i==null||z.index===i))
      const r=document.getElementById('arena').getBoundingClientRect()
      return {x:r.x+(z.x+z.w/2)*r.width/640,y:r.y+(z.y+z.h/2)*r.height/360}
    },[action,index])
    await page.touchscreen.tap(Math.round(x),Math.round(y))
    return advance(0)
  }
  assert.deepEqual(await key('b'),[0,0,1,false,false])
  await advance(60)
  assert.deepEqual(await key('s'),[0,1020,1,false,true])
  assert.deepEqual(await advance(9),[0,1029,1,false,true])
  assert.deepEqual(await advance(9),[0,1038,1,false,false])
  await key('c')
  assert.deepEqual(await advance(12),[0,1044,.5,false,false])
  await key('c')
  assert.deepEqual(await advance(12),[0,1047,.25,false,false])
  assert.deepEqual(await key('v'),[0,1048,.25,true,false])
  assert.deepEqual(await advance(40),[0,1048,.25,true,false])
  assert.deepEqual(await tap('watch'),[0,1049,.25,true,false])
  assert.deepEqual(await tap('phase',3),[0,2880,.25,true,false])
  await tap('guide')
  assert.deepEqual(await advance(12),[0,2883,.25,false,false])
  await key('c')
  assert.deepEqual(await key('w'),[0,1560,1,false,true])
  assert.equal(await page.evaluate(()=>game.tourCut.reverse),true)
  await advance(6)
  await key('c')
  await advance(6)
  assert.deepEqual(await page.evaluate(()=>[game.tourCut.from,game.tourTick]),[2892,1569])
  await advance(6)
  await key('Escape')
  await page.evaluate(connectPad)
  const pad=async i=>{await page.evaluate(i=>{hold(i);game.update();hold(-1)},i);return advance(1)}
  assert.deepEqual(await pad(5),[0,2,1,false,false])
  assert.equal(await page.evaluate(()=>game.input.last),'ps4')
  assert.deepEqual(await pad(14),[7,2,1,false,false])
  assert.deepEqual(await pad(13),[7,902,1,false,true])
  assert.deepEqual(await pad(4),[7,903,1,true,false])
  assert.deepEqual(await pad(2),[7,905,1,false,false])
  assert.deepEqual(await pad(2),[7,906,.5,false,false])
  assert.deepEqual(await pad(2),[7,906,.25,false,false])
  await page.evaluate(()=>{game.lowFX=true;game.sightings=255})
  assert.deepEqual(await pad(12),[7,0,.25,false,false])
  await pad(3)
  assert.equal(await page.evaluate(()=>game.cameo),1)
  const cues=await page.evaluate(()=>{
    const a=game,rows=[]
    a.sound.play=(type,options)=>{
      if(['arrival','encore','sighting'].includes(type))rows.push([type,options.stage,a.tourTick])
    }
    a.lowFX=false
    for(const {id} of Riot.stages){
      a.index=id
      for(const rate of [1,.5,.25]){
        a.tourRate=rate
        a.command('phase',1)
        a.command('random')
        const end=Math.max(Riot.encounter[id]+Riot.shifts[id][0]*60,Math.ceil(Riot.crossing[id]*60))
        while(a.tourTick<end+2)a.update()
        a.command('phase',3)
        while(a.tourTick<Riot.encoreAt*60+Riot.encoreSound[id]+2)a.update()
      }
    }
    return rows
  })
  const expected=await page.evaluate(()=>Riot.stages.flatMap(({id})=>{
    const rows=[['arrival',id,Math.ceil(Riot.crossing[id]*60)],
      ['sighting',id,Riot.shifts[id][0]*60+Riot.encounter[id]],
      ['encore',id,Riot.encoreAt*60+Riot.encoreSound[id]]].sort((a,b)=>a[2]-b[2])
    return [...rows,...rows,...rows]
  }))
  assert.deepEqual(cues,expected)
  console.log('Verified game tour seeks, frame stepping, touch, simulated PS4 and',cues.length,'timed cues')
}
async function calls(page){
  const results=await page.evaluate(()=>{
    const rows=[]
    for(const [word,{sheet}] of game.paint.calls){
      const w=sheet.width,h=sheet.height
      const a=sheet.getContext('2d').getImageData(0,0,w,h).data
      let margin=Infinity,ink=0
      for(let i=3;i<a.length;i+=4){
        if(!a[i])continue
        const x=(i>>2)%w,y=Math.floor((i>>2)/w)
        margin=Math.min(margin,x,w-x-1,y,h-y-1)
        ink++
      }
      rows.push({word,margin,ink})
    }
    return rows
  })
  assert.equal(results.length,5)
  for(const {word,margin,ink} of results){
    assert.ok(ink>10000,word+' is blank')
    assert.ok(margin>1,word+' lettering is clipped')
  }
  console.log('Verified five cached intro and knockout messages at full HUD resolution')
}

// Drive the unmodified live loop from rounded display timestamps. Count
// real WebGL paints as the camera passes through the jump gate. This
// catches a clock regression even when the average fps looks perfect.
async function cadence(browser){
  const page=await browser.newPage({viewport:{width:960,height:540}})
  try{
    await page.addInitScript(()=>{
      const queue=[]
      window.requestAnimationFrame=callback=>queue.push(callback)
      window.refresh=time=>queue.splice(0).forEach(fn=>fn(time))
    })
    await page.goto(local(file))
    await page.waitForFunction(()=>!!window.game,null,{polling:50})
    const report=await page.evaluate(()=>{
      const a=game,p=a.paint,draw=p.draw,rows=[]
      const start=Math.ceil(performance.now()+100)
      refresh(start)
      a.go('tour',7)
      a.tourTick=17*60
      let previous=a.tourTick,paints=0
      p.draw=function(a){
        draw.call(this,a)
        const g=this.world.g
        if(!this.world.gpu?.stats.cinema||g.tick!==++previous)throw Error('Repeated or skipped gate tick '+g.tick)
        paints++
      }
      for(const hz of [60,120,144,240]){
        const base=start+rows.length*1000
        for(let i=1;i<=hz;i++)refresh(base+Math.round(i*10000/hz)/10)
        rows.push([hz,a.tourTick,paints])
        paints=0
      }
      return rows
    })
    assert.deepEqual(report,[[60,1080,60],[120,1140,60],[144,1200,60],[240,1260,60]])
    console.log('Verified 240 consecutive gate frames at simulated 60, 120, 144 and 240 Hz')
  }finally{await page.close()}
}

async function edges(page){
  const {count,worst,history}=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=288
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    const p=new Riot.Paint(ctx,{})
    p.renderer='gpu'
    function pixels(i,t,guest,pan,air){
      const g=Riot.viewStage(i,t,t,guest,true)
      g.scene.best=10
      g.camera={x:480+pan*(1-air),track:480+pan,y:89*air,zoom:1-.32*air}
      p.begin(g.tick);p.backdrop(g);p.world.front()
      if(!p.world.gpu?.stats.cinema||p.world.fallback)throw Error('Missing Cinema lighting')
      return ctx.getImageData(0,0,512,288).data
    }
    let count=0,worst={difference:-1}
    const exits=[11.7,11.6,9.4,5.9,11.9,12,11.5,11.8]
    for(const {id,name} of Riot.stages)for(const e of [0,exits[id]-.001]){
      for(const pan of [-160,0,160])for(const air of [0,1]){
        const t=e?53:11,a=pixels(id,t,e,pan,air),b=pixels(id,t,-1,pan,air)
        let difference=0
        for(let j=0;j<a.length;j++)difference=Math.max(difference,Math.abs(a[j]-b[j]))
        if(difference>worst.difference)worst={difference,name,e,pan,air}
        count++
      }
    }
    // A sidewalk used to sample the last camera's reflection texture.
    // Seek here from two different, brightly lit locations. The result
    // should be independent of the shot immediately before the seek.
    let history=0
    for(const t of [11,53])for(const pan of [-160,160]){
      pixels(6,29,4,0,0)
      const a=pixels(2,t,-1,pan,0)
      pixels(5,3,5,0,0)
      const b=pixels(2,t,-1,pan,0)
      for(let j=0;j<a.length;j++)history=Math.max(history,Math.abs(a[j]-b[j]))
    }
    return {count,worst,history}
  })
  assert.equal(count,96)
  assert.ok(worst.difference<=5,JSON.stringify(worst))
  assert.ok(history<=2,'Earlier arena appears in the sidewalk reflection, difference '+history)
  console.log('Verified',count,'visitor boundaries, largest per-channel difference',worst.difference)
  console.log('Verified independent wet street reflections, largest per-channel difference',history)
}

async function viewer(page){
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    window.loss=new Set()
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      const c=get.call(this,kind,...args)
      if(kind==='webgl2'&&c)loss.add(c.getExtension('WEBGL_lose_context'))
      return c
    }
  })
  await page.goto(local('demos/transit.html')+'#orbit-break/jump-gate')
  const frame=()=>page.locator('#time').evaluate(s=>Number(s.value))
  const aria=(selector,key='pressed')=>page.locator(selector).getAttribute('aria-'+key)
  const action=key=>page.keyboard.press(key)
  const seek=f=>page.locator('#time').evaluate((s,t)=>{s.value=t;s.dispatchEvent(new Event('input'))},f)
  const labels=()=>page.locator('.pane b').allTextContents()
  await page.waitForFunction(()=>document.querySelector('#loader').hidden)
  assert.equal(await page.isVisible('#problem'),false,await page.locator('#problem p').innerText())
  assert.equal(await page.locator('main').getAttribute('data-view'),'pair')
  assert.equal(await aria('#loop'),'true')
  assert.equal(await page.textContent('#speed'),'0.5×')
  assert.deepEqual(await labels(),['v11','v12'])
  await page.waitForFunction(()=>Number(document.querySelector('#time').value)>8095)
  await action('Space')
  const opening=await frame()
  assert.ok(opening>8095&&opening<8492)
  await action('c')
  assert.equal(await page.textContent('#speed'),'0.25×')
  await seek(8490)
  await action('Space')
  await page.waitForFunction(()=>+document.querySelector('#time').value<8195)
  await action('Space')
  assert.ok(await frame()>=8095)
  await action('l')
  assert.equal(await aria('#loop'),'false')
  await action(']')
  assert.equal(await frame(),8492)
  await action('[')
  assert.equal(await frame(),8095)
  await action('ArrowRight')
  assert.equal(await frame(),8096)
  await action('Shift+ArrowLeft')
  assert.equal(await frame(),8036)
  await action('1')
  const b=await page.locator('#stage').boundingBox()
  await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5)
  await page.mouse.down();await page.mouse.move(b.x+b.width*.72,b.y+b.height*.5);await page.mouse.up()
  assert.ok(Math.abs(Number(await aria('#divider','valuenow'))-72)<=1)
  await action('3');await action('x')
  assert.deepEqual(await labels(),['v12','v11'])
  await action('x');await action('2');await action('b')
  assert.deepEqual(await labels(),['A','B'])
  await action('q')
  assert.equal(await page.textContent('#count'),'1 / 8')
  await action('b')
  if((await labels())[0]==='v12')await action('x')
  // Use DOM controls, and compare both actual canvas buffers at the
  // middle of each crossing. Identical buffers would invalidate the test.
  const checks=await page.evaluate(()=>{
    const $=q=>document.querySelector(q)
    const scrub=f=>{$('#time').value=f;$('#time').dispatchEvent(new Event('input'))}
    const response=[]
    const tiny=document.createElement('canvas')
    tiny.width=128;tiny.height=72
    const ctx=tiny.getContext('2d',{willReadFrequently:true})
    for(const [i,s] of Riot.transitReplay.chart.sections.entries()){
      document.querySelectorAll('#scenes button')[i].click()
      for(const [j,t] of s.marks.entries()){
        document.querySelectorAll('#phases button')[j].click()
        if(+$('#time').value!==t||$('#phases button[aria-current=true] strong').textContent!==Riot.stages[i].phases[j])
          throw Error(s.label+' failed to seek chapter '+j)
      }
      scrub(Math.floor((s.marks[1]+s.marks[2])/2))
      const [a,b]=Array.from(document.querySelectorAll('.pane canvas'),c=>{
        ctx.drawImage(c,0,0,128,72);return ctx.getImageData(0,0,128,72).data
      })
      response.push([s.label,a.reduce((n,v,k)=>n+Math.abs(v-b[k]),0)/a.length])
    }
    return response
  })
  assert.equal(checks.length,8)
  for(const [name,d] of checks)assert.ok(d>.12,name+' has identical or empty views')
  console.log('Verified all 32 chapter buttons, side-by-side pixels, loop, wipe, stepping and blind picks')
  const here=await frame()
  assert.equal(await aria('#match'),'false')
  await action('v')
  await page.waitForSelector('#match[aria-pressed="true"]')
  assert.equal(await frame(),here)
  const actors=await page.evaluate(()=>{
    const $=q=>document.querySelector(q),rail=$('#time')
    const draws=[],old=Riot.Paint.prototype.fight
    Riot.Paint.prototype.fight=function(g,labels){
      const result=old.call(this,g,labels)
      draws.push([this.world instanceof Riot.v11.World,g])
      return result
    }
    let count=0
    try{
      for(const s of Riot.transitReplay.chart.sections){
        for(const t of [s.marks[3]+45,s.marks[3]-62,s.marks[1]+22,s.start]){
          draws.length=0
          rail.value=t;rail.dispatchEvent(new Event('input'))
          if(draws.length!==2||draws[0][0]===draws[1][0]||draws[0][1]!==draws[1][1])throw Error('Mismatched fighters')
          const match=draws[0][1]
          if(match.tick!==s.rows[t-s.start].tick||match.stage!==s.stage)throw Error('Wrong combat frame')
          if(t===s.marks[3]-62&&!match.ko)throw Error('Knockout missing')
          count++
        }
      }
    }finally{Riot.Paint.prototype.fight=old}
    return count
  })
  assert.equal(actors,32)
  await seek(here)
  console.log('Verified both live versions share the same combat and camera on',actors,'backward and forward seeks')
  const loss=await page.evaluate(()=>[...window.loss].filter(Boolean).length)
  if(loss){
    assert.equal(loss,2)
    for(let i=0;i<2;i++){
      const current=await frame()
      await page.evaluate(i=>[...loss][i].loseContext(),i)
      await page.waitForSelector('#problem',{state:'visible'})
      await page.evaluate(i=>[...loss][i].restoreContext(),i)
      await page.waitForSelector('#problem',{state:'hidden'})
      assert.equal(await frame(),current)
      assert.equal(await aria('#match'),'true')
    }
    console.log('Recovered both WebGL contexts at the same frame')
  }
  await page.evaluate(connectPad)
  await page.waitForSelector('#pad',{state:'visible'})
  const pad=i=>page.evaluate(async i=>{
    const raf=()=>new Promise(done=>requestAnimationFrame(done))
    hold(i);await raf();await raf();hold(-1);await raf();await raf()
  },i)
  await pad(10)
  assert.equal(await aria('#match'),'false')
  assert.equal(await frame(),here)
  await pad(5);assert.equal(await frame(),8492)
  await pad(13);assert.equal(await frame(),0)
  await pad(4);assert.equal(await frame(),8687)
  await pad(15);assert.equal(await frame(),8688)
  await pad(6);assert.equal(await page.textContent('#speed'),'1×')
  await pad(11);assert.equal(await aria('#loop'),'true')
  await pad(11);await pad(2)
  assert.deepEqual(await labels(),['v12','v11'])
  if(await page.isVisible('#audio')){
    assert.match(await page.locator('#download').getAttribute('href'),/In%20Transit/)
    await page.click('#audio')
    await page.waitForFunction(()=>{
      const track=document.querySelector('#soundtrack'),f=+document.querySelector('#time').value
      return !track.paused&&!track.seeking&&track.readyState>=3&&track.currentTime>145.1&&Math.abs(track.currentTime-f/60)<.15
    })
    assert.match(await page.locator('#soundtrack').evaluate(t=>t.currentSrc),/\/audio\/v\d+\.m4a$/)
    // Cross a chapter boundary with audio already running. Both the
    // pictures and the song should wrap back to Sunset Line.
    await pad(5)
    await page.waitForFunction(()=>{
      const track=document.querySelector('#soundtrack'),f=+document.querySelector('#time').value
      return !track.paused&&!track.seeking&&track.readyState>=3&&f>9&&f<114&&Math.abs(track.currentTime-f/60)<.15
    })
    await pad(7)
    assert.equal(await aria('#audio','label'),'Turn on sound')
    await pad(0)
    console.log('Verified AAC sync through a chapter change with a simulated PS4 pad')
  }
  for(const width of [320,351,390,480,521,705,768,1003,1200,1550]){
    await page.setViewportSize({width,height:824})
    await page.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1)
  }
  await page.tap('#scenes button:nth-child(5)')
  await page.tap('#phases button:nth-child(4)')
  assert.equal(await frame(),5176)
  await page.tap('#match')
  assert.equal(await aria('#match'),'true')
  assert.equal(await frame(),5176)
  assert.equal(await page.isVisible('#problem'),false)
  console.log('Verified mobile and desktop layouts, deep links and touch playback controls')
}
async function localServer(browser){
  const server=serve(0),failures=[]
  await once(server,'listening')
  const page=await browser.newPage({reducedMotion:'reduce'})
  const desk='http://127.0.0.1:'+server.address().port+'/demos/transit.html'
  const paused=async()=>{
    assert.equal(await page.getAttribute('#play','aria-label'),'Play')
    assert.equal(await page.isVisible('#problem'),false)
  }
  try{
    page.on('pageerror',e=>failures.push(e.message))
    page.on('response',r=>{if(r.status()>=400)failures.push(r.url())})
    await page.goto(desk+'#titan-falls/the-offering/fight')
    await page.waitForSelector('#match[aria-pressed=true]')
    if(await page.isVisible('#audio')){
      await page.waitForFunction(()=>document.querySelector('#soundtrack').readyState>=1)
      assert.match(await page.locator('#soundtrack').evaluate(t=>t.currentSrc),/\/audio\/v\d+\.m4a$/)
    }
    for(const width of [1280,1920,2560]){
      await page.selectOption('#resolution',String(width))
      await paused()
      assert.equal(await page.inputValue('#time'),'4037')
      assert.deepEqual(await page.locator('.pane canvas').evaluateAll(list=>list.map(c=>c.width)),[width,width])
      assert.equal(await page.getAttribute('#match','aria-pressed'),'true')
    }
    await page.selectOption('#resolution','1280')
    await page.goto(desk+'#cloud-express/through-the-clouds')
    await page.waitForSelector('#match[aria-pressed=false]')
    assert.equal(await page.inputValue('#time'),'4563')
    await paused()
    // Simulate a browser that will display the stage but won't accept a
    // texture from the fighter sheets. The stage camera must still work.
    await page.evaluate(()=>{
      Riot.Paint.prototype.fight=()=>{throw Error('Blocked sprite upload')}
    })
    await page.click('#match')
    assert.match(await page.textContent('#hint'),/Fight view unavailable/)
    assert.equal(await page.getAttribute('#match','aria-pressed'),'false')
    await page.click('#next')
    assert.equal(await page.inputValue('#time'),'4564')
    await paused()
    assert.deepEqual(failures,[])
    console.log('Verified HTTP fight bookmarks, reduced-motion start, all three resolutions and scenery recovery')
  }finally{await page.close();server.close()}
}
async function run(){
  const {page,browser}=await open(local(file)+'#capture',{hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
    await tour(page)
    await calls(page)
    await edges(page)
    await viewer(page)
    assert.deepEqual(errors,[])
    await page.close()
    await cadence(browser)
    await localServer(browser)
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
