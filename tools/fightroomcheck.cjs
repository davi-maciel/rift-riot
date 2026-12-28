// Run with SHOTS=... node tools/fightroomcheck.cjs [--portable] [--vector].
// Local fixture for the Fight Room. onlinecheck exercises the actual link.
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const opt=flag=>process.argv.includes('--'+flag)
const out=resolve(process.env.SHOTS||'build/fightroom')

async function check(){
  const url=pathToFileURL(resolve(__dirname,'..',opt('portable')?'Rift Riot.html':'index.html'))
  const {browser,page}=await open(url.href+'#capture')
  const errors=[],snap=name=>page.screenshot({path:resolve(out,name+'.png')})
  page.on('pageerror',e=>errors.push(e.message))
  try{
    mkdirSync(out,{recursive:true})
    if(opt('vector')){
      await page.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(name,...args){
          return name==='webgl2'?null:get.call(this,name,...args)
        }
      })
      await page.reload()
    }
    await page.waitForFunction(()=>window.game)
    await page.evaluate(()=>{
      const a=game
      a.mode=5;a.draft()
      a.online={side:0,ready:[false,false],names:['Frost','Nova'],record:[14,7,1],
        wins:[2,1],rules:{seconds:300,meter:3,target:5},ping:49,
        get canEdit(){return !this.side&&!this.ready[0]}}
      a.assists[0][2]='armor'
      a.go('room')
    })
    const draw=(stage,side,ready,tick,scheme,reduced=false)=>page.evaluate(args=>{
      const [id,s,on,t,device,still]=args,a=game,p=a.paint,n=a.online
      a.side=n.side=s;n.ready[s]=on;n.ready[1-s]=!on
      a.input.prompts=device;a.lowFX=still
      a.arena=id;a.tick=a.elapsed=t
      const lead=id===1?1:(id+4)%8
      a.picks=[id,lead].map(first=>[first,(first+1)%8,(first+2)%8])
      const before=JSON.stringify([a.picks,a.assists,n.ready,n.wins,n.record,a.sightings,a.game])
      const calls=[],words=[],sprite=p.sprite,text=p.text
      p.sprite=function(...args){calls.push(args);sprite.apply(this,args)}
      p.text=function(...args){words.push(String(args[0]));text.apply(this,args)}
      try{p.draw(a)}finally{p.sprite=sprite;p.text=text}
      if(before!==JSON.stringify([a.picks,a.assists,n.ready,n.wins,n.record,a.sightings,a.game]))throw Error('Changed game state')
      if(calls.length!==2||calls.some(([fighter,pose,x,y,dir,scale,alpha,tint],i)=>
        fighter!==a.picks[i][0]||dir!==(i?-1:1)||scale!==Riot.fighters[fighter].scale||
        pose!==Riot.idlePose(fighter,still?0:t,i)||y!==Math.round(p.world.floor.y)||
        (tint==='alt')!==(i===1&&lead===id)))throw Error('Incorrect fighter preview')
      for(const z of p.zones){
        const x=z.x+z.w/2,y=z.y+z.h/2
        if(x<0||x>640||y<0||y>360||z!==p.zones.findLast(k=>
          x>=k.x&&x<=k.x+k.w&&y>=k.y&&y<=k.y+k.h))throw Error('Unreachable '+z.action)
      }
      return {stage:p.world.s,clock:p.world.g.tick,fallback:p.world.fallback,
        actions:p.zones.map(z=>z.action),words:words.join(' ')}
    },[stage,side,ready,tick,scheme,reduced])
    for(let i=0;i<8;i++){
      const t=i*120,scheme=['keyboard','ps4','touch','xbox'][i%4],start=await draw(i,0,false,t,scheme)
      assert.equal(start.stage,i);assert.equal(start.fallback,opt('vector'))
      assert.equal(start.actions.includes('station'),i===2)
      for(const command of ['guide','left','right','rules','choice'])assert.ok(start.actions.includes(command))
      for(const word of ['FROST','NOVA','ALL TIME','1 DRAW','300 SEC','3 BARS','FIRST TO 5','CONTROLS & COMBOS'])
        assert.ok(start.words.includes(word),word)
      if(!i)assert.match(start.words,/ARMORED DASH/)
      assert.equal((await draw(i,0,false,t+72,scheme)).clock,start.clock+72)
      await snap('arena-'+i)
      const guest=await draw(i,1,false,t+75,scheme)
      for(const command of ['left','right','rules'])assert.ok(!guest.actions.includes(command))
      assert.ok(guest.actions.includes('guide'))
    }
    const ready=await draw(2,1,true,1050,'ps4')
    assert.match(ready.words,/CANCEL READY/)
    await snap('ready')
    await draw(2,0,false,1120,'touch',true)
    const still=await snap('touch')
    await draw(2,0,false,1300,'touch',true)
    assert.ok(still.equals(await page.screenshot()),'Reduced motion must hold the scene')
    // Rotate both projectors through the full cast without opening a room.
    await page.evaluate(()=>{
      game.go('lobby')
      game.input.prompts='ps4'
      Object.assign(game.online,{status:'waiting',ruleRow:0,canProfile:true,
        lobbyAction:'Copy invite link',card:{name:'Frost',saved:true,rivals:[]}})
    })
    const invite=(t,reduced=false,profile=false)=>page.evaluate(([tick,low,card])=>{
      const a=game,p=a.paint,ids=[],sprite=p.sprite
      a.tick=a.elapsed=tick;a.lowFX=low
      a.online.profile=card?{index:0,page:0}:null
      p.sprite=function(id,...args){ids.push(id);sprite.call(this,id,...args)}
      try{p.draw(a)}finally{p.sprite=sprite}
      return {ids,actions:p.zones.map(z=>z.action)}
    },[t,reduced,profile])
    const cast=new Set()
    for(let i=0;i<4;i++){
      const {ids,actions}=await invite(120+i*540)
      for(const id of ids)cast.add(id)
      for(const key of ['profile','ok','less','more'])assert.ok(actions.includes(key))
      if(!i)await snap('invite')
    }
    assert.equal(cast.size,8)
    await invite(120,true)
    const frozen=await page.screenshot()
    await invite(1162,true)
    assert.ok(frozen.equals(await page.screenshot()))
    const card=await invite(300,false,true)
    assert.deepEqual(card.ids,[])
    assert.ok(card.actions.includes('card')&&!card.actions.includes('more'))
    await snap('profile')
    assert.deepEqual(errors,[])
    console.log('Invite and Fight Room passed all eight stages, both seats, mirror match, input hints and reduced motion.')
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
