// Reproducible touch and Standard Gamepad API checks in a temporary browser.
const open=require('./browser.cjs')
const {pathToFileURL}=require('node:url')
const {resolve,join}=require('node:path')
const {mkdirSync}=require('node:fs')
const assert=require('node:assert/strict')
const out=process.env.SHOTS||resolve('build','screens')
mkdirSync(out,{recursive:true})
const url=pathToFileURL(resolve(__dirname,'..',process.argv.includes('--portable')?'Rift Riot.html':'index.html')).href+'#capture'
const exercise=async()=>{
  const {page,browser}=await open(url,{viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const step=(ticks=1)=>page.evaluate(n=>{
    for(let i=0;i<n;i++)game.update()
    game.paint.draw(game)
  },ticks)
  const save=async name=>{
    await step(0)
    await page.screenshot({path:join(out,name+'.png')})
  }
  const point=async id=>{
    const rect=await page.locator('[data-id="'+id+'"]').boundingBox()
    assert.ok(rect&&rect.height&&rect.width,'missing button '+id)
    return {x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)}
  }
  const tap=async id=>{
    const {x,y}=await point(id)
    await page.touchscreen.tap(x,y)
    await step()
  }
  const zone=async(action,index)=>{
    const {x,y}=await page.evaluate(({action,index})=>{
      const z=game.paint.zones.find(z=>z.action===action&&(index===undefined||z.index===index))
      const b=document.getElementById('arena').getBoundingClientRect()
      return {x:b.x+(z.x+z.w/2)*b.width/640,y:b.y+(z.y+z.h/2)*b.height/360}
    },{action,index})
    await page.touchscreen.tap(Math.round(x),Math.round(y))
    await step()
  }
  try{
    await page.waitForFunction(()=>!!globalThis.game)
    const cdp=await page.context().newCDPSession(page)
    const touches=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((p,i)=>({...p,id:i}))})
    await zone('studio')
    assert.equal(await page.evaluate(()=>game.screen),'studio')
    await page.waitForFunction(()=>game.sound.ctx.state==='running'&&game.sound.time>0)
    await zone('bank',1)
    assert.equal(await page.evaluate(()=>game.deck.fx),true)
    await zone('fader',1)
    assert.equal(await page.evaluate(()=>game.sound.levels.effects),50)
    await zone('random')
    await zone('back')
    await zone('tour')
    await zone('left')
    await zone('phase',3)
    assert.deepEqual(await page.evaluate(()=>[game.screen,game.index,Riot.phaseAt(game.index,game.tourTick/60)]),['tour',7,3])
    await step(263)
    await save('tour-phone')
    await zone('ok')
    assert.equal(await page.evaluate(()=>game.clean),true)
    await zone('ok')
    await zone('back')
    await zone('choice',3)
    for(const n of [0,1,2])await zone('pick',n)
    await zone('stage',3)
    for(const [width,height] of [[390,844],[844,390],[667,375]]){
      await page.setViewportSize({width,height})
      await save('touch-'+width)
      assert.equal(await page.evaluate(()=>game.screen),'fight')
      await tap('lp')
      assert.equal(await page.evaluate(()=>game.game.teams[0].lastMove?.id),'lp')
      await step(34)
      const down=await point('down'),assist=await point('a1')
      const right=await point('right')
      await touches('touchStart',[down]);await step()
      await touches('touchMove',[{x:(right.x+down.x)/2,y:(right.y+down.y)/2}]);await step()
      assert.equal(await page.evaluate(()=>game.game.teams[0].buttons===(Riot.B.right|Riot.B.down)),true)
      await touches('touchMove',[right]);await step()
      await touches('touchStart',[right,await point('lp')]);await step()
      assert.equal(await page.evaluate(()=>game.game.teams[0].lastMove.id===game.game.point(0).def.skills[0]),true)
      await touches('touchEnd');await step(100)
      await zone('reset')
      const old=await page.evaluate(()=>game.game.point(0).id)
      await touches('touchStart',[down,assist]);await step()
      await touches('touchEnd')
      assert.notEqual(await page.evaluate(()=>game.game.point(0).id),old)
      await step(200)
      await tap('pause')
      assert.equal(await page.evaluate(()=>game.screen),'pause')
      await zone('choice',7)
      assert.equal(await page.evaluate(()=>game.screen),'fight')
    }
    await tap('pause');await zone('choice',9)
    assert.equal(await page.evaluate(()=>game.screen),'home')
    const pads=await page.evaluate(()=>{
      // The browser still processes all menu, movement and attack states.
      let connected=1,btns=[],axes=[0,0]
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>Array.from({length:connected},(_,index)=>({
        index,axes:axes[index]||[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:!!btns[index]?.includes(j)}))
      }))})
      function pad(pressed=[],sticks=[[0,0],[0,0]],time=1){
        btns=pressed;axes=sticks
        for(let i=0;i<time;i++)game.update()
      }
      function press(button){pad([[button]]);pad()}
      press(8)
      const mixer=game.screen==='studio'
      press(2)
      const effects=game.deck.fx
      press(1)
      press(5);press(15);press(12);press(0)
      const tour=game.screen==='tour'&&game.index===1&&game.clean&&Riot.phaseAt(game.index,game.tourTick/60)===3
      press(1)
      // Training -> local versus, fill teams and start the fight.
      press(12);press(0);press(3);press(3);press(15);press(0);press(0)
      pad([],undefined,108)
      const g=game.game,oldX=g.point(1).x
      pad([],[[-.95,0]],9)
      const moved=g.point(1).x<oldX
      press(5)
      const special=g.teams[1].lastMove?.id===g.point(1).def.skills[0]
      press(9)
      const paused=game.screen==='pause'
      press(9)
      connected=2
      pad([[2],[]])
      const lead=g.teams[0].lastMove?.id
      return {mixer,effects,tour,mode:game.mode,moved,special,paused,lead,screen:game.screen}
    })
    assert.deepEqual(pads,{mixer:true,effects:true,tour:true,mode:2,moved:true,special:true,paused:true,lead:'lp',screen:'fight'})
    assert.deepEqual(errors,[])
    console.log('Verified Stage Tour, the Sound Lab, touch menus, buttons and multi-touch tags in three mobile layouts, plus gamepad drafting, movement, attacks, pause and player assignment.')
  }finally{await browser.close()}
}
exercise().catch(err=>{console.error(err);process.exitCode=1})
