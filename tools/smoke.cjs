const open=require('./browser.cjs')
const {pathToFileURL}=require('node:url')
const {resolve,join}=require('node:path')
const {mkdirSync}=require('node:fs')
const assert=require('node:assert/strict')
const out=process.env.SHOTS||resolve('build','screens')
mkdirSync(out,{recursive:true})
async function run(){
  const url=pathToFileURL(resolve(__dirname,'..',process.argv.includes('--portable')?'Rift Riot.html':'index.html')).href
  const {page,browser}=await open(url+'#capture')
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  const state=()=>page.evaluate(()=>[game.screen,game.index,game.mode,game.side])
  const key=async(...keys)=>{for(const k of keys)await page.keyboard.press(k)}
  const check=async(screen,index)=>{
    const s=await state()
    assert.equal(s[0],screen,JSON.stringify(s))
    if(index!==undefined)assert.equal(s[1],index,JSON.stringify(s))
  }
  const snap=async(name,n=0)=>{
    await page.evaluate(n=>{
      for(let i=0;i<n;i++)game.update()
      game.paint.draw(game)
    },n)
    await page.screenshot({path:join(out,name+'.png')})
  }
  try{
    await page.waitForFunction(()=>!!window.game)
    await snap('home',34)
    await key('Enter');await check('select',0)
    await snap('select')
    await key('Enter','Escape')
    assert.deepEqual(await page.evaluate(()=>[game.pending[0],game.picks[0]]),[null,[]])
    await key('Enter','Enter','Enter','a')
    await snap('assists')
    assert.deepEqual(await page.evaluate(()=>[game.pending[0],game.picks[0]]),[{id:1,slot:0},[0]])
    await key('Enter')
    await snap('draft')
    await key('Enter','Enter')
    await check('stage')
    await snap('stage')
    await key('z','g');await check('stage')
    assert.ok(await page.evaluate(()=>!game.paint.zones.some(z=>['assists','loadout','renderer'].includes(z.action))))
    await key('d','d','w','Enter')
    await check('versus')
    assert.equal(await page.evaluate(()=>game.game.teams[0].units[1].assist),'ice')
    await snap('versus',40)
    await key('Enter')
    await check('fight')
    await snap('ready',23)
    await snap('fight',81)
    await page.waitForFunction(()=>game.sound.song?.currentTime>0)
    assert.equal(await page.evaluate(()=>game.sound.ctx.state),'running')
    await key('Escape');await check('pause')
    await snap('pause')
    await key('s','Enter');await check('guide')
    await snap('guide1')
    const pauseState=()=>page.evaluate(()=>JSON.stringify([game.game,game.sightings,game.cleared]))
    const before=await pauseState()
    await key('r');await check('preview')
    await snap('watch-move',36)
    const position=()=>page.evaluate(()=>[game.preview.game.tick,game.preview.paused])
    assert.deepEqual(await position(),[36,false])
    await key('Enter');await snap('watch-hold',14)
    assert.deepEqual(await position(),[36,true])
    await key('c')
    assert.deepEqual(await position(),[37,true])
    await key('r')
    assert.deepEqual(await position(),[0,false])
    await key('v')
    await snap('watch-heavy',32)
    assert.ok(await page.evaluate(()=>game.preview.heavy&&game.preview.game.teams[0].lastMove.heavy))
    await key('a','a')
    await snap('watch-team',113)
    assert.ok(await page.evaluate(()=>game.preview.entry.move.id==='trinity'&&game.preview.damage>0&&
      game.game.teams[0].units.every((u,i)=>u.id===game.preview.team[i])))
    await key('s','d')
    assert.deepEqual(await page.evaluate(()=>[game.preview.id,game.preview.row,game.preview.game.tick]),[1,0,0])
    await key('Escape');await check('guide')
    assert.equal(await pauseState(),before)
    await key('d');await snap('guide2')
    await key('d');await snap('guide3');await key('d');await snap('guide4');await key('d');await snap('guide0')
    await key('Escape','w','w','Enter')
    await check('home')
    await key('s','s','s','Enter','r','Enter')
    await check('fight')
    await snap('training')
    // All demonstrations use real controller inputs. Even a tag relay must
    // return to the user's original lineup without granting credit or a score.
    const trialInfo=await page.evaluate(()=>{
      const ids=()=>game.game.teams[0].units.map(f=>f.id).join()
      const roster=ids(),played=[]
      for(let n=0;n<10;n++){
        game.command('demo')
        let completed=false
        for(let i=0;i<720&&game.demo;i++){
          game.update()
          const lesson=game.lesson()
          if(Riot.progress(game.game.teams[0],lesson)===lesson.steps.length)completed=true
        }
        played.push([completed,!!game.demo,game.game.teams[0].best,ids()===roster])
        game.command('trial')
      }
      return {played,count:Object.keys(game.cleared).length}
    })
    assert.equal(trialInfo.count,0)
    assert.deepEqual(trialInfo.played,Array.from({length:10},()=>[true,false,0,true]))
    await key('t','t','t','g')
    await snap('lesson',108)
    await key('g')
    const best=await page.evaluate(()=>{
      const input={1:'j',9:'k',19:'su',34:'w',39:'j',48:'k',57:'u',68:'i'}
      const send=(type,k)=>window.dispatchEvent(new KeyboardEvent(type,{code:'Key'+k.toUpperCase()}))
      for(let i=0;i<90;i++){
        for(const k of input[i]||'')send('keydown',k)
        game.update()
        for(const k of input[i]||'')send('keyup',k)
      }
      return game.game.teams[0].best
    })
    assert.equal(best,7)
    assert.equal(await page.evaluate(()=>game.cleared[game.lesson().key]),true)
    await snap('combo')
    await key('Escape');await snap('training-pause')
    await key('Escape','r')
    await page.keyboard.down('s');await page.evaluate(()=>game.update())
    await page.keyboard.down('d');await page.evaluate(()=>game.update())
    await page.keyboard.up('s');await key('l');await page.evaluate(()=>game.update());await page.keyboard.up('d')
    await snap('super',14)
    assert.ok(await page.evaluate(()=>game.game.teams[0].lastMove?.cost===1))
    await snap('special',43)
    await key('Escape','w','Enter')
    await check('home',3)
    await key('w','Enter','r')
    await check('select')
    assert.deepEqual(await page.evaluate(()=>game.picks.map(p=>p.length)),[3,0])
    await key('5')
    await snap('teams-locked',17)
    await key('2')
    await snap('shared-team',28)
    await check('select')
    assert.deepEqual(await page.evaluate(()=>game.picks.map(p=>p.length)),[3,2])
    await key('1','1')
    await snap('shared-stage',36)
    await check('stage')
    await key('d','Enter','Enter');await check('fight')
    await page.evaluate(()=>{for(let i=0;i<103;i++)game.update()})
    await page.keyboard.down('ArrowDown');await page.evaluate(()=>game.update())
    await page.keyboard.down('ArrowLeft');await page.evaluate(()=>game.update())
    await page.keyboard.up('ArrowDown');await key('1');await page.evaluate(()=>game.update());await page.keyboard.up('ArrowLeft')
    await snap('local',4)
    assert.ok(await page.evaluate(()=>game.game.point(1).action?.m.id===game.game.point(1).def.skills[0]))
    await key('Escape','w','Enter','v')
    await snap('cpu',650)
    await page.evaluate(()=>{
      for(let j=0;j<12000&&game.screen!=='result';j++)game.update()
    })
    await check('result');await snap('result')
    await key('Escape');await snap('home-end')
    await page.mouse.click(180,465)
    await check('select')
    await snap('select2')
    await page.mouse.click(510,210)
    await snap('mouse-assist')
    assert.equal(await page.evaluate(()=>game.pending[0]?.id),0)
    await page.mouse.click(184,234)
    assert.equal(await page.evaluate(()=>game.picks[0].length),1)
    await key('Escape','Escape');await check('home',2)
    await key('w','Enter','Enter','Enter','Enter','Enter','Enter','Enter','d','d','Enter')
    await check('versus')
    const circuit=await page.evaluate(()=>{
      const won=[]
      // Play the entire arcade circuit by routing a CPU through P1 inputs.
      // Keep the ordinary round clock, KO handling and continue screens.
      const play=game.sound.play,sample=game.input.input
      game.sound.play=()=>{}
      try{
        for(let attempt=0;attempt<42&&won.length<Riot.stages.length;attempt++){
          game.game.seed=1000+attempt
          game.command('ok')
          const p1=new Riot.Bot(0,3)
          // The bot already emits logical game inputs. Only raw hardware
          // samples should pass through the physical shoulder remapping.
          game.input.input=side=>side?sample.call(game.input,side):p1.input(game.game)
          for(let i=0;i<13000&&game.screen==='fight';i++){
            game.update()
          }
          if(game.screen!=='result')throw Error('Arcade match failed to finish')
          if(game.game.winner===0)won.push(game.game.stage)
          if(won.length!==Riot.stages.length)game.command('ok')
        }
      }finally{game.sound.play=play;game.input.input=sample}
      return [won,game.resultItems()[0]]
    })
    assert.deepEqual(circuit,[[2,3,4,5,6,7,0,1],'New circuit'])
    await snap('arcade-clear')
    await key('Enter');await check('select',0)
    assert.equal(await page.evaluate(()=>game.round),0)
    await page.goto(url)
    await page.waitForFunction(()=>window.game?.tick>6)
    await key('Enter','r','Enter','Enter')
    await page.waitForFunction(()=>game.game?.intro===0)
    await page.keyboard.down('d')
    await page.waitForFunction(()=>game.game.point(0).x>370)
    await page.keyboard.up('d')
    await key('Escape');await check('pause')
    assert.deepEqual(errors,[])
    console.log('Verified file:// menus, mouse, keyboard, audio, teams, assists, versus, training demos, combos, local play, CPU matches, results and a complete arcade circuit.')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
