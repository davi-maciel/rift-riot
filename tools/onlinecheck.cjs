// Opt-in test against the actual hosted room service. No mocks for the
// signaling server or data channels. Two isolated contexts share no storage.
const assert=require('node:assert/strict')
const {mkdirSync,writeFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,firefox,webkit}=require('playwright')
const serve=require('./serve.cjs')
const opt=name=>process.argv.includes('--'+name)
const custom=opt('rules')||opt('untimed')
const seconds=opt('untimed')?0:30
const out=resolve(process.env.SHOTS||'build/online')
const publicURL='https://davi-maciel.github.io/rift-riot/'
const errors=[]
const shutdown=[]
const snap=(p,name)=>p.screenshot({path:resolve(out,name+'.png')})
const key=async(p,...keys)=>{for(const k of keys)await p.keyboard.press(k)}
async function tap(p,action,index){
  await p.waitForFunction(([action,index])=>game.paint.zones.some(z=>z.action===action&&(index==null||z.index===index)),[action,index])
  const [x,y]=await p.evaluate(([action,index])=>{
    const z=game.paint.zones.find(z=>z.action===action&&(index==null||z.index===index))
    const box=document.getElementById('arena').getBoundingClientRect()
    return [box.left+(z.x+z.w/2)*box.width/640,box.top+(z.y+z.h/2)*box.height/360]
  },[action,index])
  if(await p.evaluate(()=>navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches))await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
}
function screen(p,s){
  return p.waitForFunction(s=>window.game?.screen===s,s)
}
async function pick(p,id,slot){
  await tap(p,'pick',id)
  await p.waitForFunction(id=>game.pending[game.side]?.id===id,id)
  const index=await p.evaluate(slot=>3*game.side+(slot??game.pending[game.side].slot),slot)
  await tap(p,'assist',index)
  await p.waitForFunction(id=>game.picks[game.side].includes(id)&&!game.pending[game.side],id)
}
function previews(p,left,right){
  return p.waitForFunction(expected=>game.screen==='select'&&game.pending.every((choice,i)=>{
    const target=expected[i]
    if(!target)return choice===null
    return choice?.id===target[0]&&choice.slot===target[1]&&game.selection.cursor[i]===choice.id&&
      !game.picks[i].includes(choice.id)
  }),[left,right])
}
async function pad(p,...keys){
  for(const i of keys){
    await p.evaluate(i=>{window.controller.buttons[i].pressed=true},i)
    await p.waitForFunction(()=>!!game.input.padOld[0])
    await p.evaluate(i=>{window.controller.buttons[i].pressed=false},i)
    await p.waitForFunction(()=>!game.input.padOld[0])
  }
}
async function profile(p,name,host=false){
  const controller=host&&opt('padhost')
  if(controller)await pad(p,3)
  else await tap(p,'profile')
  await p.waitForFunction(()=>game.online.profile)
  if(controller&&name){
    await pad(p,0)
    await p.waitForFunction(()=>document.querySelector('#nickname').open)
    // The first controller letter replaces the selected default name.
    await pad(p,0,15,0,2)
    assert.equal(await p.locator('#nickname input').inputValue(),'A')
    await snap(p,'controller-typing')
    await pad(p,9)
    await p.waitForFunction(()=>game.online.card.name==='A')
  }
  if(name){
    await tap(p,'card',0)
    const input=p.locator('#nickname input')
    await input.fill(name)
    await p.locator('#nickname button[value="save"]').click()
    assert.equal(await p.evaluate(()=>game.online.card.name),name)
  }
  await snap(p,name?(host?'host-profile':'guest-profile'):'history')
  await tap(p,'card',1)
  await p.waitForFunction(()=>!game.online.profile)
}
async function page(browser,guest=false){
  const touch=guest&&opt('touch')
  const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch})
  p.setDefaultTimeout(30000)
  // WebKit occasionally reports POSIX 57 *after* a successful session has
  // called WebSocket.close(). Correlate that exact diagnostic with the
  // browser's error event on a socket already closed by the test client.
  // A warning on a live connection or any other console error still fails.
  const log={warnings:0,closed:0}
  shutdown.push(log)
  await p.exposeFunction('observedClosedSocket',()=>{log.closed++})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)})
  p.on('console',m=>{
    if(m.type()!=='error')return
    const msg=m.text()
    if(guest&&opt('webkit')&&msg.startsWith("WebSocket connection to 'wss://netlib.poki.io/v0/signaling'")&&
      msg.endsWith('Socket is not connected'))log.warnings++
    else errors.push(msg)
  })
  await p.addInitScript(({gamepad,share})=>{
    if(gamepad){
      window.controller={id:'DualShock 4',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
      Object.defineProperty(navigator,'getGamepads',{value:()=>[controller]})
    }
    // Inspect copy and share requests without touching the user's
    // clipboard, opening a share sheet or messaging a real recipient.
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{
      if(window.blockCopy)throw new DOMException('Copy blocked','NotAllowedError')
      window.copied=t
    }}})
    if(share)Object.defineProperty(navigator,'share',{value:async data=>{window.shared=data.url}})
    window.connections=[]
    window.WebSocket=class extends WebSocket{
      constructor(...args){
        super(...args)
        connections.push(new URL(this.url).host)
        window.matchSocket=this
        this.addEventListener('error',()=>{
          if(this.closingLocally&&this.url==='wss://netlib.poki.io/v0/signaling')window.observedClosedSocket()
        })
      }
      close(...args){this.closingLocally=this.readyState===WebSocket.OPEN;super.close(...args)}
    }
  },{gamepad:guest?!touch:opt('padhost'),share:!guest&&opt('full')})
  return p
}
async function configure(p){
  await p.evaluate(({relay,tls,retry})=>{
    if(relay)netlib.DefaultRTCConfiguration.iceTransportPolicy='relay'
    if(tls){
      // Constrain only these test pages to TURN over TLS, leaving the OS
      // and the browser's normal network configuration untouched.
      const set=RTCPeerConnection.prototype.setConfiguration
      RTCPeerConnection.prototype.setConfiguration=function(config){
        const servers=config.iceServers.filter(s=>Array.isArray(s.urls)&&s.urls.some(u=>u.startsWith('turns:')))
        const iceServers=servers.map(s=>({...s,urls:s.urls.filter(u=>u.startsWith('turns:'))}))
        return set.call(this,{...config,iceServers})
      }
    }
    window.rtc=[]
    const emit=netlib.Network.prototype.emit
    netlib.Network.prototype.emit=function(event,arg,...more){
      if(event==='signalingerror')rtc.push([arg.type,arg.code,arg.message?.name])
      if(['connecting','connected','disconnected','reconnecting','reconnected','signalingreconnected','failed'].includes(event))rtc.push(event)
      if(event==='connecting'){
        if(retry&&rtc.filter(k=>k==='connecting').length===1){
          setTimeout(()=>arg.close('test initial route unavailable'),0)
        }
        arg.conn.addEventListener('connectionstatechange',()=>rtc.push('ice-'+arg.conn.connectionState))
        arg.conn.addEventListener('icecandidate',e=>rtc.push(e.candidate?.type||'end'))
      }
      return emit.call(this,event,arg,...more)
    }
  },{relay:opt('relay')||opt('tls'),tls:opt('tls'),retry:opt('retry')})
}
// Close only this guest's signaling socket. A fresh socket must rejoin
// the same room, then carry a real ICE renegotiation on the original peer.
async function reconnect(p){
  await p.evaluate(()=>{
    const link=game.online.link,socket=window.matchSocket
    if(socket?.readyState!==WebSocket.OPEN)throw Error('No open signaling socket')
    window.interruption={socket,peer:link.peer,bout:game.online.bout,code:link.net.currentLobby}
    socket.close()
  })
  await p.waitForFunction(()=>rtc.includes('signalingreconnected')&&matchSocket!==interruption.socket&&
    matchSocket.readyState===WebSocket.OPEN)
  await p.evaluate(()=>{
    const conn=interruption.peer.conn
    conn.addEventListener('signalingstatechange',()=>rtc.push('negotiation-'+conn.signalingState))
    conn.restartIce()
  })
  await p.waitForFunction(()=>{
    const {peer}=interruption
    return rtc.includes('negotiation-have-local-offer')&&rtc.includes('negotiation-stable')&&
      peer.conn.signalingState==='stable'&&peer.conn.connectionState==='connected'
  })
  assert.ok(await p.evaluate(()=>{
    const {link,bout}=game.online,{peer,code}=interruption
    return game.screen==='fight'&&link.peer===peer&&link.net.currentLobby===code&&bout===interruption.bout
  }))
  console.log('Guest signaling recovered and ICE renegotiated during the same bout.')
}
async function route(p){
  return p.evaluate(async()=>{
    const conn=game.online.link.peer.conn,stats=await conn.getStats()
    // Engines expose the selected pair via transport stats, directly
    // on candidate-pair records or through the live ICE transport.
    const rows=[...stats.values()]
    const id=rows.find(r=>r.type==='transport'&&r.selectedCandidatePairId)?.selectedCandidatePairId
    const pair=stats.get(id)||rows.find(r=>r.type==='candidate-pair'&&r.state==='succeeded'&&(r.selected||r.nominated))
    const local=stats.get(pair?.localCandidateId),remote=stats.get(pair?.remoteCandidateId)
    if(local?.candidateType&&remote?.candidateType)return [local.candidateType,remote.candidateType]
    const selected=conn.sctp?.transport?.iceTransport?.getSelectedCandidatePair?.()
    return [selected?.local?.type,selected?.remote?.type]
  })
}
async function inputs(p){
  // Impair only the input datagrams. The real channel still has to
  // negotiate, deliver those that remain, and agree on a result.
  if(opt('lag'))await p.evaluate(()=>{
    const link=game.online.link,send=link.send.bind(link)
    let i=0
    link.send=(msg,fast)=>{
      if(!fast)return send(msg)
      if(++i%8===0||i>=410&&i<450)return
      setTimeout(()=>send(msg,true),42+i*11%59)
    }
  })
}
async function spar(p){
  // Drive the local controls from the existing CPU for a full bout. Keep
  // its random stream separate. No fighter, timer or hit state is edited.
  await p.evaluate(()=>{
    const bot=new Riot.Bot(game.side,3)
    const input=game.input.input.bind(game.input)
    let seed=(((game.side+1)*1057)^game.game.seed)>>>0
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
    const bout=game.online.bout
    window.pings=[game.online.ping]
    game.input.input=side=>{
      if(game.online?.bout!==bout)return input(side)
      if(!(game.game.tick%60))window.pings[Math.floor(game.game.tick/60)]=game.online.ping
      return bot.input(Object.assign(Object.create(game.game),{random}))
    }
  })
}
async function tape(p,destination){
  const record=await p.evaluate(()=>{
    const {game:g,online:n}=game
    return {stage:g.stage,p1:game.picks[0],p2:game.picks[1],assists:game.assists,seed:g.seed,
      seconds:n.rules.seconds,startingMeter:n.rules.meter,
      frames:g.tick,inputs:[n.net.local.slice(1,1+g.tick),n.net.remote.slice(1,1+g.tick)],
      pings:window.pings,score:n.wins,checksum:Riot.checksum(g)}
  })
  writeFileSync(destination,JSON.stringify(record),{flag:'wx'})
}
// Optional full set across all eight arenas. The only replay data saved is
// the lineup, simulation inputs, ping samples and score, never an invite.
async function series(pair){
  const [a,b]=pair
  const both=fn=>Promise.all(pair.map(fn)),see=s=>both(p=>screen(p,s))
  await tape(a,resolve(out,'arena-5.json'))
  let expected=await a.evaluate(()=>game.online.record)
  for(const [stage,left,right] of [
    [1,[5,1,7],[6,2,3]],[4,[7,2,3],[1,4,0]],[2,[3,0,4],[5,7,6]],
    [0,[1,4,2],[0,6,5]],[3,[4,5,0],[3,6,1]],[6,[2,1,7],[4,5,0]],[7,[6,7,3],[2,0,1]]
  ]){
    await tap(b,'choice',1)
    await see('room')
    await tap(a,'choice',1)
    await see('select')
    await key(b,'Escape')
    await both(async(p,i)=>{
      await key(p,'Escape','Escape')
      for(const id of i?right:left)await pick(p,id)
    })
    await see('room')
    const old=await a.evaluate(()=>game.arena)
    for(let i=old;i!==stage;i=(i+1)%8)await key(a,'d')
    await b.waitForFunction(id=>game.arena===id,stage)
    await both(p=>tap(p,'choice',0))
    await see('fight')
    await both(spar)
    await both(p=>p.waitForFunction(()=>game.screen==='result'||game.online?.error,null,{timeout:210000}))
    await see('result')
    const hashes=await both(p=>p.evaluate(()=>Riot.checksum(game.game)))
    assert.equal(hashes[0],hashes[1])
    const winner=await a.evaluate(()=>game.game.winner)
    expected[winner<0?2:winner]++
    assert.deepEqual(await both(p=>p.evaluate(()=>game.online.record)),[expected,expected])
    if(expected.reduce((a,b)=>a+b,0)===5)await snap(a,'five-fights')
    await tape(a,resolve(out,'arena-'+stage+'.json'))
    console.log('Stage',stage,'confirmed on both players.',JSON.stringify(await status(a)))
  }
  return expected
}
async function status(p){
  return p.evaluate(()=>{
    const a=window.game,g=a?.game,n=a?.online,r=n?.net
    return {screen:a?.screen,status:n?.status,error:n?.error,side:a?.side,ms:n?.ping,tick:g?.tick,
      received:r?.received,confirmed:r?.confirmed.tick,rewinds:r?.rewinds,winner:g?.winner,wins:n?.wins,
      clock:g?.clock,health:g?.teams.map(t=>t.units.map(f=>f.hp))}
  })
}
async function run(){
  mkdirSync(out,{recursive:true})
  const server=opt('public')?null:serve(0)
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
  const guest=await (opt('firefox')?firefox.launch({timeout:45000}):opt('webkit')?webkit.launch():Promise.resolve(browser))
    .catch(async err=>{await browser.close();server?.close();throw err})
  const base=server?'http://127.0.0.1:'+server.address().port+'/'+(opt('site')?'build/site/':''):publicURL
  const host=opt('portable')?pathToFileURL(resolve('Rift Riot.html')).href:base
  const [a,b]=await Promise.all([page(browser),page(guest,true)])
  const pair=[a,b],both=fn=>Promise.all(pair.map(fn)),see=s=>both(p=>screen(p,s))
  try{
    await a.goto(host)
    await screen(a,'home')
    await configure(a)
    await snap(a,'home')
    assert.deepEqual(await a.evaluate(()=>connections),[])
    await tap(a,'choice',5)
    await a.waitForFunction(()=>game.online?.status==='waiting')
    if(opt('profile'))await profile(a,'Emerald',true)
    if(custom){
      if(opt('padhost'))await pad(a,15,13,15,15,13,15,15)
      else await key(a,'d','s','d','d','s','d','d')
      assert.deepEqual(await a.evaluate(()=>game.online.ruleStamp.slice(1)),[120,3,2])
    }
    await snap(a,'invite')
    await tap(a,'ok')
    await a.waitForFunction(()=>!!window.copied)
    const link=await a.evaluate(()=>window.copied)
    assert.ok(link.startsWith(publicURL+'#join='))
    if(opt('full')){
      if(host===publicURL)assert.ok(a.url()===link)
      await tap(a,'share')
      assert.ok(await a.evaluate(()=>window.shared===window.copied))
      await a.evaluate(()=>{window.blockCopy=true})
      await tap(a,'ok')
      await a.waitForFunction(()=>document.querySelector('#invite').open)
      assert.ok(await a.locator('#invite input').evaluate(el=>
        el.value===window.copied&&el.selectionStart===0&&el.selectionEnd===el.value.length))
      await a.locator('#invite button').click()
      await a.evaluate(()=>{window.blockCopy=false})
      console.log('The copied, shared and manual links agree.')
    }
    const invite=opt('public')?link:base+new URL(link).hash
    await b.goto(invite)
    await screen(b,'lobby')
    await configure(b)
    assert.deepEqual(await b.evaluate(()=>connections),[])
    if(opt('profile'))await profile(b,'Crimson')
    await snap(b,'join')
    await tap(b,'ok')
    await see('select')
    await both(p=>p.waitForFunction(()=>game.online.rival))
    const names=await both(p=>p.evaluate(()=>game.online.names))
    assert.deepEqual(names[0],names[1])
    if(opt('profile'))assert.deepEqual(names[0],['Emerald','Crimson'])
    if(custom)await both(p=>p.waitForFunction(()=>game.online.ruleStamp.slice(1).join()==='120,3,2'))
    const routes=await both(route)
    if(opt('relay')||opt('tls'))assert.ok(routes.flat().every(s=>s==='relay'))
    if(opt('tls'))for(const p of pair)assert.deepEqual(await p.evaluate(()=>
      game.online.link.peer.conn.getConfiguration().iceServers.flatMap(s=>s.urls)),['turns:turn.cloudflare.com:443'])
    if(opt('retry'))for(const p of pair)assert.equal(await p.evaluate(()=>rtc.filter(k=>k==='connecting').length),2)
    console.log('Joined one private room.',routes,await both(p=>p.evaluate(()=>game.online.ping)))
    assert.deepEqual(await both(p=>p.evaluate(()=>game.side)),[0,1])
    if(opt('full')){
      const c=await page(browser)
      await c.goto(invite)
      await screen(c,'lobby')
      await key(c,'Enter')
      await c.waitForFunction(()=>game.online.error==='full')
      await snap(c,'full')
      await c.close()
      await see('select')
    }
    // Cursor changes cross the ordered channel independently of picks.
    await Promise.all([key(a,'d'),key(b,'w','d')])
    await both(p=>p.waitForFunction(()=>game.selection.cursor.join()==='1,1'))
    await both((p,i)=>snap(p,'same-card-'+i))
    await Promise.all([key(a,'j'),key(b,'1')])
    await both(p=>previews(p,[1,1],[1,1]))
    await Promise.all([key(a,'a'),key(b,'ArrowRight')])
    await both(p=>previews(p,[1,0],[1,2]))
    for(const p of pair){
      assert.deepEqual(await p.evaluate(()=>game.assists.map(side=>side[1])),['glide','glide'])
      assert.deepEqual(await p.evaluate(()=>game.picks),[[],[]])
    }
    await both((p,i)=>snap(p,'assists-'+i))
    // Cancel only P2. P1's choice must remain on screen while P2 browses,
    // returns to Nyx and locks a different assist on the same fighter.
    await key(b,'2','d')
    await both(p=>previews(p,[1,0],null))
    await a.waitForFunction(()=>game.selection.cursor[1]===2)
    await key(b,'a','1','d','1')
    await a.waitForFunction(()=>game.picks[1][0]===1&&game.assists[1][1]==='geyser')
    await both(p=>previews(p,[1,0],null))
    await key(a,'Enter')
    await both(p=>p.waitForFunction(()=>game.picks.every(t=>t.length===1&&t[0]===1)))
    for(const p of pair)assert.deepEqual(await p.evaluate(()=>game.assists.map(side=>side[1])),['ice','geyser'])
    await Promise.all([key(a,'k','a'),key(b,'2','a','s')])
    await both(p=>p.waitForFunction(()=>game.selection.cursor.join()==='0,4'&&game.picks.every(t=>!t.length)))
    await key(a,'Enter','Enter','Enter','d','Enter','Enter','Enter')
    await b.waitForFunction(()=>game.picks[0].length===3)
    await see('select')
    await both((p,i)=>snap(p,'draft-'+i))
    if(!opt('touch')){
      await pad(b,0,14,0,0,1,0,0,0,0)
      assert.equal(await b.evaluate(()=>game.input.method),'ps4')
    }else for(const id of [4,5,6])await pick(b,id,id===4?0:undefined)
    await see('room')
    await both(p=>p.waitForFunction(()=>game.picks.every(t=>t.length===3)))
    if(custom){
      await key(b,'r')
      assert.ok(await b.evaluate(()=>!game.online.editing&&!game.paint.zones.some(z=>z.action==='rules')))
      await tap(b,'choice',0)
      await a.waitForFunction(()=>game.online.ready[1])
      if(opt('padhost'))await pad(a,3,15)
      else await key(a,'r','d')
      await a.waitForFunction(()=>game.online.editing?.seconds===180)
      await snap(a,'rule-editor')
      if(opt('padhost'))await pad(a,1)
      else await key(a,'Escape')
      assert.ok(await a.evaluate(()=>!game.online.editing&&game.online.ready[1]&&game.online.rules.seconds===120))
      await tap(a,'rules')
      for(let j=0;j<(seconds?4:3);j++)await tap(a,'more',0)
      await tap(a,'less',2)
      await tap(a,'ok')
      await both(p=>p.waitForFunction(t=>!game.online.ready.some(Boolean)&&
        game.online.ruleStamp.slice(1).join()===t+',3,1',seconds))
      await snap(b,'rules-received')
      console.log('Both peers confirmed the updated room rules and cleared the old vote.')
    }
    await tap(b,'choice',0)
    await a.waitForFunction(()=>game.online.ready[1])
    await tap(a,'choice',1)
    await see('select')
    for(const p of pair){
      assert.deepEqual(await p.evaluate(()=>game.picks),[[0,1],[4,5,6]])
      assert.deepEqual(await p.evaluate(()=>game.online.ready),[false,false])
    }
    await key(a,'Enter','a')
    await both(p=>previews(p,[2,1],null))
    await tap(a,'assist',2)
    await see('room')
    console.log('Shared cursors, independent assist previews, cancel, lock, team edit and ready cancellation passed.')
    await tap(b,'guide')
    await screen(b,'guide')
    assert.equal(await b.evaluate(()=>game.guideId),4)
    await key(b,'d','r')
    await screen(b,'preview')
    await key(b,'Escape','Escape')
    await screen(b,'room')
    await key(a,'a','a','z')
    await b.waitForFunction(()=>game.arena===6)
    if(!opt('touch'))await pad(b,3)
    for(const p of pair){
      assert.equal(await p.evaluate(()=>game.screen),'room')
      assert.ok(await p.evaluate(()=>!game.paint.zones.some(z=>z.action==='assists'||z.action==='loadout'||
        z.action==='choice'&&z.index===2)))
      assert.deepEqual(await p.evaluate(()=>[game.assists[0][1],game.assists[1][4]]),['geyser','claw'])
    }
    await tap(b,'choice',0)
    await a.waitForFunction(()=>game.online.ready[1])
    await key(a,'a')
    await b.waitForFunction(()=>!game.online.ready[1]&&game.arena===5)
    await tap(b,'choice',0)
    await a.waitForFunction(()=>game.online.ready[1])
    await snap(a,'room')
    await snap(b,'ready')
    await both(inputs)
    await key(a,'Enter')
    await see('versus')
    const checkRules=async()=>{
      for(const p of pair){
        const init=await p.evaluate(()=>[game.online.net.game,game.online.net.confirmed].map(g=>
          [g.clock,...g.teams.map(t=>t.meter)]))
        const expected=custom?[seconds?seconds*60:-1,3,3]:[99*60,1,1]
        assert.deepEqual(init,[expected,expected])
      }
    }
    await checkRules()
    await see('fight')
    const checkMoves=async()=>{
      for(const p of pair){
        const moves=await p.evaluate(()=>game.online.net.confirmed.teams.map(t=>t.units.map(u=>u.assist)))
        assert.deepEqual(moves,[['rise','geyser','quake'],['claw','petal','rift']])
      }
    }
    await checkMoves()
    // A predicted host can already be fighting while the guest is
    // still in the intro, where one-tick taps are intentionally ignored.
    await both(p=>p.waitForFunction(()=>game.online.net.confirmed.tick>106))
    await a.keyboard.down('d')
    if(opt('touch'))await b.locator('[data-id="skill"]').tap()
    else await pad(b,5)
    await both(p=>p.waitForFunction(touch=>{
      const {skill,lp,hp}=Riot.B,expected=touch?skill:lp|hp
      return game.online.net.confirmed.teams[1].inputLog.some(e=>(e.b&(skill|lp|hp))===expected)
    },opt('touch')))
    await key(a,'j')
    await a.keyboard.up('d')
    await b.waitForFunction(()=>game.online.net.confirmed.teams[0].inputLog.some(e=>e.b&Riot.B.lp))
    await snap(b,'fight')
    if(opt('pause')){
      await key(a,'p')
      await b.waitForFunction(()=>game.online.pause.state==='asked')
      await snap(b,'request')
      await key(b,'Escape')
      await both(p=>p.waitForFunction(()=>!game.online.pause.state))
      await a.waitForFunction(()=>performance.now()>game.online.pause.cooldown||!game.online.pause.cooldown)
      await b.waitForFunction(()=>performance.now()>game.online.pause.cooldown)
      if(opt('touch'))await b.locator('[data-id="pause"]').tap()
      else await pad(b,9)
      await a.waitForFunction(()=>game.online.pause.state==='asked')
      if(opt('padhost'))await pad(a,9)
      else await key(a,'p')
      await see('pause')
      await snap(a,'paused')
      const frozen=p=>p.evaluate(()=>[game.game.tick,game.game.clock,game.online.net.confirmed.tick,Riot.checksum(game.game)])
      const [ab,bb]=await both(frozen)
      assert.deepEqual(ab,bb)
      assert.equal(ab[0],ab[2])
      await tap(a,'choice',1)
      await tap(b,'choice',3)
      await see('guide')
      assert.deepEqual(await both(p=>p.evaluate(()=>[game.page,game.guideId])),[[0,0],[2,4]])
      if(opt('touch'))assert.equal(await b.evaluate(()=>game.input.method),'touch')
      await snap(a,'controls');await snap(b,'combos')
      await tap(b,'page',1);await tap(b,'preview',3)
      await screen(b,'preview')
      await key(a,'Escape')
      await tap(a,'choice',4);await screen(a,'prompts')
      await key(a,'Escape');await screen(a,'pause')
      await tap(a,'choice',0)
      await b.waitForFunction(()=>game.online.pause.ready[0])
      await key(b,'Escape','Escape')
      await screen(b,'pause')
      assert.deepEqual(await both(frozen),[ab,bb])
      await tap(b,'choice',0)
      await both(p=>p.waitForFunction(()=>game.online.pause.state==='countdown'))
      await snap(a,'countdown')
      await see('fight')
      console.log('Pause, independent guides, preview, controller map and mutual resume passed at tick',ab[0])
    }
    await both(spar)
    if(opt('reconnect'))await reconnect(b)
    await both(p=>p.waitForFunction(()=>game.screen==='result'||game.online?.error,null,{timeout:210000}))
    await see('result')
    const results=await both(status)
    console.log('Settled result',JSON.stringify(results))
    await snap(a,'result')
    const hashes=await both(p=>p.evaluate(()=>Riot.checksum(game.game)))
    assert.equal(hashes[0],hashes[1])
    assert.deepEqual(results[0].wins,results[1].wins)
    let ledger=[...results[0].wins,Number(results[0].winner<0)]
    assert.deepEqual(await both(p=>p.evaluate(()=>game.online.record)),[ledger,ledger])
    assert.ok(results.every(r=>r.tick===r.confirmed&&r.tick>200&&(r.clock===0||r.health.flat().some(h=>h===0))))
    if(custom){
      assert.ok(results.every(r=>seconds?r.clock===0:r.clock===-1))
      if(results[0].winner>=0)for(const p of pair)
        assert.equal(await p.evaluate(()=>game.resultItems()[0]),'New set')
    }
    if(opt('lag'))assert.ok(results.every(r=>r.rewinds>0))
    if(process.env.TAPE)await tape(a,process.env.TAPE)
    if(opt('series'))ledger=await series(pair)
    await key(a,'Enter')
    await b.waitForFunction(()=>game.online.ready[0])
    await tap(b,'choice',0)
    await see('versus')
    await checkRules()
    if(custom)assert.deepEqual(await both(p=>p.evaluate(()=>game.online.wins)),[[0,0],[0,0]])
    await see('fight')
    assert.deepEqual(await both(p=>p.evaluate(()=>game.online.bout)),opt('series')?[9,9]:[2,2])
    if(!opt('series'))await checkMoves()
    await a.waitForFunction(()=>game.game.tick>=135)
    await key(a,'p','p','Escape','Escape')
    assert.ok(await a.evaluate(()=>!game.online.leaving&&game.screen==='fight'))
    await key(a,'Backspace')
    await snap(a,'leave-check')
    await key(a,'Enter')
    assert.ok(await a.evaluate(()=>!game.online.leaving&&game.screen==='fight'))
    await key(b,'Backspace','ArrowRight','Enter')
    await screen(b,'home');await screen(a,'lobby')
    await a.waitForFunction(()=>game.online.status==='waiting')
    assert.ok(await a.evaluate(()=>game.online.invitation===window.copied))
    await snap(a,'still-open')
    if(opt('profile'))await profile(a,null,true)
    await b.goto(invite)
    await screen(b,'lobby')
    await tap(b,'ok');await see('select')
    await both(p=>p.waitForFunction(()=>game.online.rival))
    assert.deepEqual(await both(p=>p.evaluate(()=>game.online.names)),names)
    assert.deepEqual(await both(p=>p.evaluate(()=>game.online.record)),[ledger,ledger])
    await key(a,'Escape','ArrowRight','Enter')
    await screen(a,'home');await screen(b,'lobby')
    assert.equal(await b.evaluate(()=>game.online.error),'left')
    await key(b,'Escape');await screen(b,'home')
    if(opt('full')){
      await b.goto(invite)
      await screen(b,'lobby')
      await tap(b,'ok')
      await b.waitForFunction(()=>game.online.error==='offline-host',null,{timeout:15000})
      await snap(b,'offline-host')
      await a.reload();await screen(a,'home')
      await tap(a,'choice',5)
      await a.waitForFunction(()=>game.online.status==='waiting')
      assert.ok(await a.evaluate(url=>game.online.invitation===url,link))
      await tap(b,'ok')
      await see('select')
      await both(p=>p.waitForFunction(()=>game.online.rival))
      assert.deepEqual(await both(p=>p.evaluate(()=>game.online.names)),names)
      assert.deepEqual(await both(p=>p.evaluate(()=>game.online.record)),[ledger,ledger])
      await key(a,'Escape','ArrowRight','Enter')
      await screen(a,'home');await screen(b,'lobby')
      if(opt('profile')){
        await tap(a,'choice',5)
        await a.waitForFunction(()=>game.online.status==='waiting')
        await tap(a,'profile');await tap(a,'card',2)
        await snap(a,'replace-link')
        await key(a,'Enter')
        assert.ok(await a.evaluate(url=>!game.online.renew&&game.online.invitation===url,link))
        await tap(a,'card',2);await tap(a,'replace')
        await a.waitForFunction(url=>game.online?.status==='waiting'&&game.online.invitation!==url,link)
        await tap(b,'ok')
        await b.waitForFunction(()=>game.online.error==='offline-host')
        await key(a,'Escape')
        await screen(a,'home')
        console.log('Replacing a personal invite required confirmation and invalidated the old link.')
        // Switch who hosts. The actual rival must follow their player ID
        // through a rename, a new room and a reversal of the score display.
        await key(b,'Escape')
        await screen(b,'home')
        await tap(b,'choice',5)
        await b.waitForFunction(()=>game.online?.status==='waiting')
        await profile(b,'Scarlet')
        const reversed=await b.evaluate(()=>game.online.invitation)
        // The host's own URL, even after reloading the entire document,
        // must return them to P1 instead of offering to join themselves.
        await b.goto(base+new URL(reversed).hash)
        await b.reload()
        await b.waitForFunction(url=>window.game?.online?.status==='waiting'&&game.online.invitation===url,reversed)
        await a.goto(host+new URL(reversed).hash)
        await screen(a,'lobby')
        await tap(a,'ok')
        await see('select')
        await both(p=>p.waitForFunction(()=>game.online.rival))
        assert.deepEqual(await both(p=>p.evaluate(()=>game.side)),[1,0])
        const score=[ledger[1],ledger[0],ledger[2]]
        assert.deepEqual(await both(p=>p.evaluate(()=>game.online.record)),[score,score])
        assert.deepEqual(await both(p=>p.evaluate(()=>game.online.names)),Array(2).fill(['Scarlet','Emerald']))
        await key(a,'Escape','ArrowRight','Enter')
        await screen(a,'home');await screen(b,'lobby')
        await key(b,'Escape');await screen(b,'home')
        console.log('Host refresh, name change and seat reversal preserved the head-to-head record.')
      }
    }
    for(const {warnings,closed} of shutdown)if(warnings){
      assert.ok(warnings<=closed,'WebKit reported a signaling error on an active socket')
      console.warn('WebKit warnings after deliberate socket closure:',warnings)
    }
    assert.deepEqual(errors,[])
    console.log('Rematch, safe exit, same-link rejoin, records and cleanup passed.')
  }catch(e){
    console.error('Last state',JSON.stringify(await both(status)),errors.slice(0,4))
    console.error('RTC events',JSON.stringify(await both(p=>p.evaluate(()=>window.rtc))))
    await both((p,i)=>snap(p,'failure-'+i))
    throw e
  }finally{
    if(guest!==browser)await guest.close()
    await browser.close();server?.close()
  }
}
run().catch(err=>{console.error(String(err.stack||err).replace(/#join=\S+/g,'[invite]'));process.exitCode=1})
