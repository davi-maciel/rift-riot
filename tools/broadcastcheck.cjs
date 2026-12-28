// Exercise the live television in an isolated browser. Write a feed at 3x
// nearest magnification and a full match frame for each of the three cabinets.
'use strict'
const {resolve,join}=require('node:path')
const {pathToFileURL}=require('node:url')
const {mkdirSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const open=require('./browser.cjs')
const out=process.env.SHOTS||resolve('build','ward')
const url=pathToFileURL(resolve(__dirname,'..',process.argv.includes('--portable')?'Rift Riot.html':'index.html')).href+'#capture'
async function check(){
  mkdirSync(out,{recursive:true})
  const {page,browser}=await open(url)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
    await page.waitForFunction(()=>globalThis.game)
    await page.evaluate(()=>{
      const R=Riot,B=R.B,p=game.paint
      window.match=(n=0,kind='action')=>{
        const team=i=>[i%8,(i+1)%8,(i+2)%8]
        const g=new R.Match({p1:team(n),p2:team(n+4),stage:2,skip:true,seed:5721})
        g.tick=55*60;g.scene.encore=48*60;g.scene.age=55
        const leader=g.point(0),foe=g.point(1)
        leader.x=331;foe.x=627
        for(let i=0;i<25;i++){
          const input=i===0?kind==='jump'?B.down:kind==='hyper'?B.hyper:kind==='action'?B.skill:0:
            i===3&&kind==='jump'?B.up:0
          g.step(input,kind==='assist'&&i===4?B.a1:0)
        }
        return g
      }
      window.closeup=(g,style)=>{
        const source=R.broadcastFeed(p.img,g,style),canvas=document.createElement('canvas')
        canvas.width=source.width*3;canvas.height=source.height*3
        const c=canvas.getContext('2d');c.imageSmoothingEnabled=false
        c.drawImage(source,0,0,canvas.width,canvas.height)
        return canvas.toDataURL().split(',')[1]
      }
    })
    for(let i=0;i<3;i++){
      const data=await page.evaluate(i=>{
        const g=match(),before=Riot.checksum(g)
        const shot=closeup(g,i),repeat=closeup(g,i)
        return {shot,repeat:shot===repeat,unchanged:before===Riot.checksum(g),shots:g.shots.length}
      },i)
      assert.ok(data.repeat&&data.unchanged)
      assert.ok(data.shots>0)
      writeFileSync(join(out,'ward-tv-'+i+'.png'),Buffer.from(data.shot,'base64'))
      const timeImages=await page.evaluate(i=>[300,120,99,0,-1].map(seconds=>{
        const g=match()
        g.clock=seconds*60
        return closeup(g,i)
      }),i)
      assert.equal(new Set(timeImages).size,5,'Time up, two/three digits and infinity must all be distinct')
      for(const [j,seconds] of [300,120,99,0,-1].entries())
        writeFileSync(join(out,'ward-tv-'+i+'-time-'+seconds+'.png'),Buffer.from(timeImages[j],'base64'))
      for(const mode of i===0?['gpu','classic','split','vector']:['gpu']){
        const values=await page.evaluate(({mode,i})=>{
          const g=match(),p=game.paint
          Riot.broadcastStyle=i;p.renderer=mode
          p.begin(g.tick);p.fight(g,['1P','2P'])
          const w=p.world
          return [w.gpuError||w.gpu?.cinemaError||'',w.fallback,w.basic,w.gpu?.gl.getError()]
        },{mode,i})
        assert.deepEqual(values,['',false,false,0])
        await page.screenshot({path:join(out,'ward-'+mode+'-'+i+'.png')})
      }
    }
    const result=await page.evaluate(()=>{
      const R=Riot,p=game.paint
      const poses=[],shots=[],effects=[]
      const original=R.Paint.prototype
      for(const [k,log] of [['actor',poses],['shot',shots],['effect',effects]]){
        const fn=original[k]
        original[k]=function(f,g){
          log.push(k==='actor'?[f.id,f.x,f.y,f.dir,R.pose(f,g),f.role]:[f.x,f.y])
          return fn.call(this,f,g)
        }
      }
      let count=0,assists=0,air=0
      const check=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Mismatched cast, shot or effect')}
      for(let n=0;n<8;n++)for(const kind of ['idle','action','jump','hyper','assist']){
        const g=match(n,kind),before=R.checksum(g)
        const expected=R.renderCast(g).sort((a,b)=>(a.role==='point')-(b.role==='point')||!!a.action-!!b.action)
        if(expected.some(f=>f.role==='assist'))assists++
        if(expected.some(f=>f.y>110))air++
        for(let i=0;i<3;i++){
          poses.length=shots.length=effects.length=0
          const image=R.broadcastFeed(p.img,g,i)
          check(poses,expected.map(f=>[f.id,f.x,f.y,f.dir,R.pose(f,g),f.role]))
          check(shots,g.shots.map(f=>[f.x,f.y]))
          check(effects,g.fx.map(f=>[f.x,f.y]))
          check(R.checksum(g),before)
          if(image.width!==(i===0?256:320)||image.height!==(i===0?128:144))throw Error('Feed size')
          count++
        }
      }
      const scene=R.viewStage(2,55,55)
      const first=closeup(scene,0)
      scene.tick+=42
      if(first===closeup(scene,0))throw Error('Static attract sequence')
      scene.tick-=42
      if(first!==closeup(scene,0))throw Error('Attract seek changed image')
      for(let i=0;i<3;i++){
        const at=(tick,reduced=false)=>{
          scene.tick=tick
          const board=R.broadcastFeed(p.img,scene,i,reduced)
          const data=board.getContext('2d').getImageData(0,0,board.width,board.height).data
          if(i===0&&data.some(v=>(v&7)!==(v>>5)))throw Error('Off-grid 15-bit video')
          if(i===2&&new Set(new Uint32Array(data.buffer)).size>4)throw Error('LCD dissolve left its palette')
          return data
        }
        const delta=(a,b)=>a.reduce((sum,v,j)=>sum+Math.abs(v-b[j]),0)/(a.length*.75)
        const card=at(396)
        if(delta(card,at(395))||delta(card,at(397)))throw Error('The replay reset is visible')
        if(delta(card,at(360))<8||delta(card,at(435))<8)throw Error('Station ID stuck on screen')
        if(delta(at(380,true),at(420,true)))throw Error('Reduced-motion preview changed')
        let frame=at(362)
        for(let n=363;n<=430;n++){
          const next=at(n)
          if(delta(frame,next)>18)throw Error('Station '+i+' jump at '+n)
          frame=next
        }
      }
      const source=R.broadcastFeed(p.img,match(4,'action'),2)
      const c=source.getContext('2d'),data=c.getImageData(0,0,320,144)
      const tones=new Set(new Uint32Array(data.data.buffer)).size
      return {count,assists,air,tones}
    })
    assert.deepEqual(result,{count:120,assists:8,air:8,tones:4})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto(pathToFileURL(resolve(__dirname,'../demos/ward.html')).href)
    const ready=()=>page.waitForSelector('#loader[hidden]',{state:'attached'})
    await ready()
    for(const width of [1280,800,390,320]){
      await page.setViewportSize({width,height:844})
      assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
      await page.screenshot({path:join(out,'ward-web-'+width+'.png'),fullPage:true})
    }
    await page.locator('.tune').nth(1).click()
    await page.reload()
    await ready()
    assert.equal(await page.locator('article.selected strong').textContent(),'Crimson Ink')
    await page.locator('.expand').nth(1).click()
    assert.equal(await page.locator('article:visible').count(),1)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('article:visible').count(),3)
    const frame=()=>page.locator('#frame').textContent()
    const start=await frame()
    await page.locator('#prev').click()
    assert.notEqual(await frame(),start)
    await page.locator('#next').click()
    assert.equal(await frame(),start)
    await page.locator('#play').click()
    await page.waitForFunction(n=>document.querySelector('#frame').textContent!==n,start)
    await page.locator('#play').click()
    const moves=await page.evaluate(()=>{
      let count=0
      const left=document.querySelector('#left'),right=document.querySelector('#right')
      for(let i=0;i<8;i++){
        left.selectedIndex=i;right.selectedIndex=(i+7)%8
        left.dispatchEvent(new Event('change'))
        for(const button of document.querySelectorAll('#moves button')){
          button.click()
          if(!document.querySelector('#power').hidden){
            document.querySelector('#power input').click()
            count++
          }
          count++
        }
      }
      return count
    })
    assert.equal(moves,152)
    // A direct preview must not change a previously chosen style. While
    // paused, the enlarged feed must be identical to the plate uploaded
    // to the actual stage at both the opening and the next camera sample.
    await page.goto(pathToFileURL(resolve(__dirname,'../demos/ward.html')).href+'#snes')
    await page.reload()
    await ready()
    await page.waitForSelector('article:visible strong',{state:'visible'})
    assert.equal(await page.locator('article:visible strong').textContent(),'Super Neon')
    await page.setViewportSize({width:1440,height:810})
    await page.evaluate(()=>{
      const original=Riot.broadcastFeed
      window.plates=[]
      Riot.broadcastFeed=function(images,g,style,reduced,cues){
        const result=original(images,g,style,reduced,cues)
        if(cues){
          if(style!==0||!Number.isFinite(cues.pan)||!Number.isFinite(cues.air))throw Error('No shared street camera')
          window.plates.push({image:result.toDataURL(),tick:g.tick})
        }
        return result
      }
    })
    const plate=()=>page.evaluate(()=>document.querySelector('article:not([hidden]) .feed').toDataURL())
    for(const n of [0,1]){
      const cursor=await frame(),image=await plate()
      if(!n)await page.screenshot({path:join(out,'ward-live-feed.png')})
      await page.locator('#inArena').click()
      assert.equal(await frame(),cursor)
      assert.ok(await page.evaluate(({n,image})=>window.plates[n]?.image===image,{n,image}),'TV feed differs on stage')
      if(!n)await page.screenshot({path:join(out,'ward-live-stage.png')})
      await page.locator('#screenOnly').click()
      assert.ok((await plate())===image)
      if(!n)await page.locator('#next').click()
    }
    assert.equal(await page.evaluate(()=>plates[1].tick-plates[0].tick),1)
    assert.equal(await page.evaluate(()=>localStorage.getItem('rift-broadcast')),'1')
    await page.locator('#compare').click()
    assert.equal(await page.locator('article:visible').count(),3)
    await page.locator('.launch').click()
    await page.waitForFunction(()=>globalThis.game?.screen==='select')
    assert.deepEqual(await page.evaluate(()=>[game.arena,Riot.broadcastStyle]),[2,1])
    assert.deepEqual(errors,[])
    console.log('Live broadcast verified',{...result,moves},out)
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
