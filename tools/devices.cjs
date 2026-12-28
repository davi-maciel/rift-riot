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
      await touches('touchStart',[right,await point('lp')]);await step(2)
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
    await zone('choice',2)
    const card=(action,index)=>page.evaluate(({action,index})=>{
      const z=game.paint.zones.find(p=>p.action===action&&p.index===index)
      const b=game.input.canvas.getBoundingClientRect()
      return {x:Math.round(b.x+(z.x+z.w/2)*b.width/640),y:Math.round(b.y+(z.y+z.h/2)*b.height/360)}
    },{action,index})
    await touches('touchStart',[await card('focus',0),await card('focus',1)])
    await touches('touchMove',[await card('pick',1),await card('pick',7)])
    await step()
    assert.deepEqual(await page.evaluate(()=>game.selection.cursor),[1,7])
    await touches('touchEnd');await step()
    assert.deepEqual(await page.evaluate(()=>game.picks),[[1],[7]])
    await save('two-fingers')
    await zone('leave');await zone('leave')
    await zone('choice',3)
    await zone('back')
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
      press(12);press(0);press(0)
      const only=JSON.stringify(game.picks)
      connected=2
      pad([[15],[15]]);pad();pad([[0],[0]]);pad()
      const dual=JSON.stringify(game.picks)
      pad([[3],[3]]);pad([],undefined,39)
      connected=1
      press(15);press(0);press(0)
      pad([],undefined,108)
      const g=game.game,oldX=g.point(1).x
      pad([],[[-.95,0]],9)
      const moved=g.point(1).x<oldX
      // Roll toward the left-facing P2's opponent, then light punch.
      pad([[13]]);pad([[13,14]]);pad([[14,2]]);pad()
      const special=g.teams[1].lastMove?.id===g.point(1).def.skills[0]
      press(9)
      const paused=game.screen==='pause'
      press(9)
      connected=2
      pad([[2],[]])
      const lead=g.teams[0].lastMove?.id
      return {mixer,effects,tour,mode:game.mode,moved,special,paused,lead,screen:game.screen,only,dual}
    })
    assert.deepEqual(pads,{mixer:true,effects:true,tour:true,mode:2,moved:true,special:true,paused:true,lead:'lp',screen:'fight',
      only:'[[],[4]]',dual:'[[1],[4,6]]'})
    await page.setViewportSize({width:1280,height:720})
    const connect=async()=>{
      await page.reload()
      await page.waitForFunction(()=>!!window.game)
      await page.evaluate(()=>{
        window.pad={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
          axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false})),connected:true}
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
      })
      await step()
    }
    const press=async(...buttons)=>{
      for(const n of buttons){
        await page.evaluate(n=>{pad.buttons[n].pressed=true;game.update();pad.buttons[n].pressed=false},n)
        await step()
      }
    }
    const menu=()=>page.evaluate(()=>[game.screen,game.index,game.input.prompts,game.input.method])
    const icons=()=>page.evaluate(()=>{
      const p=game.paint,keys=[],glyph=p.glyph
      p.glyph=function(key,...rest){keys.push(key);glyph.call(this,key,...rest)}
      try{p.draw(game)}finally{p.glyph=glyph}
      return keys
    })
    await connect()
    assert.deepEqual(await menu(),['home',0,'auto','ps4'])
    await press(11,13) // right stick, down
    assert.deepEqual(await menu(),['prompts',1,'auto','ps4'])
    await save('ps4-picker')
    await press(0) // Cross
    await page.keyboard.press('ArrowDown')
    assert.deepEqual(await menu(),['home',1,'ps4','ps4'])
    await zone('prompts');await zone('choice',1)
    assert.deepEqual(await menu(),['home',1,'ps4','ps4'])
    await connect()
    await page.evaluate(()=>{pad.connected=false})
    await step()
    assert.deepEqual(await menu(),['home',0,'ps4','ps4'])
    assert.deepEqual(await icons(),['R2','L2','R3','vertical','cross','L1','R1','Share','L3','expand'])
    await save('ps4-title')
    await page.keyboard.press('p')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Escape')
    assert.deepEqual(await menu(),['home',0,'ps4','ps4'])
    await page.evaluate(()=>{pad.connected=true})
    await page.context().setOffline(true)
    await press(7) // R2 opens online rooms. An offline device can back out.
    assert.deepEqual(await page.evaluate(()=>[game.screen,game.online.error]),['lobby','offline'])
    await save('ps4-offline')
    await press(1)
    assert.deepEqual(await menu(),['home',5,'ps4','ps4'])
    await press(13)
    assert.deepEqual(await menu(),['home',0,'ps4','ps4'])
    await page.context().setOffline(false)
    await press(6) // L2 opens Orbit Break. In the arena this is assist 2.
    assert.deepEqual(await page.evaluate(()=>[game.screen,game.index,game.renderer]),['tour',7,'gpu'])
    await press(6)
    assert.equal(await page.evaluate(()=>game.renderer),'split')
    await press(6,1)
    assert.equal(await page.evaluate(()=>game.renderer),'classic')
    await press(2,15) // Square, then right to Moves
    await press(3) // Triangle watches the highlighted attack
    assert.equal(await page.evaluate(()=>game.screen),'preview')
    const previewKeys=await icons()
    assert.ok(['down','downRight','right','L1','cross','square','triangle','circle'].every(k=>previewKeys.includes(k)))
    await press(4)
    assert.ok(await page.evaluate(()=>game.preview.heavy))
    await press(4)
    await step(33);await press(0)
    const frame=()=>page.evaluate(()=>game.preview.game.tick)
    const held=await frame()
    await step(6)
    assert.equal(await frame(),held)
    await press(2)
    assert.equal(await frame(),held+1)
    await save('ps4-step')
    await press(3)
    assert.equal(await frame(),2)
    await press(15,13)
    assert.equal(await page.evaluate(()=>game.preview.entry.move.id),'glide')
    await press(1)
    await zone('preview',8)
    await step(71);await save('ps4-watch')
    assert.equal(await page.evaluate(()=>game.preview.entry.move.id),'zero')
    await zone('right')
    await zone('face',6)
    assert.deepEqual(await page.evaluate(()=>[game.preview.id,game.preview.row]),[6,9])
    await press(1,15)
    const comboKeys=await icons()
    assert.ok(['square','cross','triangle','circle','R1','L1','L2','R3'].every(k=>comboKeys.includes(k)))
    await save('ps4-combos')
    await press(15,15)
    const styles=await icons()
    assert.ok(['square','cross','triangle','circle','L1','L2','down'].every(k=>styles.includes(k)))
    await save('ps4-style')
    await press(1,13,13,13,0,0,0,0,0) // Circle, Training, three fighters, arena
    assert.equal(await page.evaluate(()=>game.screen),'fight')
    await press(11)
    assert.ok(await page.evaluate(()=>game.screen==='fight'&&game.game.point(0).dash>0))
    await press(8) // Share resets the training positions
    assert.equal(await page.evaluate(()=>game.game.point(0).dash),0)
    await page.evaluate(()=>{
      for(const i of [13,4,6])pad.buttons[i].pressed=true
      game.update()
      for(const i of [13,4,6])pad.buttons[i].pressed=false
    })
    await step()
    assert.deepEqual(await page.evaluate(()=>game.game.teams[0].units.map(u=>u.action?.m.id)),['nova','zero','piston'])
    await press(8)
    await press(9,13)
    const pausedAt=await page.evaluate(()=>game.game.tick)
    await press(11,13,0)
    assert.deepEqual(await menu(),['pause',1,'xbox','xbox'])
    assert.equal(await page.evaluate(()=>game.game.tick),pausedAt)
    await press(11,12,12,0)
    assert.deepEqual(await menu(),['pause',1,'auto','ps4'])
    await page.evaluate(()=>{pad.id='Xbox Wireless Controller'})
    await step()
    assert.deepEqual(await menu(),['pause',1,'auto','xbox'])
    await page.keyboard.press('ArrowUp')
    assert.deepEqual(await menu(),['pause',0,'auto','keyboard'])
    await press(1)
    assert.equal(await page.evaluate(()=>game.screen),'fight')
    assert.deepEqual(errors,[])
    console.log('Verified touch, drafting, attacks, two player assignment, simulated dual-stick pads, prompt icons, switching, persistence, pause, R3 and Share.')
  }finally{await browser.close()}
}
exercise().catch(err=>{console.error(err);process.exitCode=1})
