// Run against the hosted signaling service in a random test namespace.
// No real profiles, existing game lobbies, invite links in logs or messages.
'use strict'
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {resolve}=require('node:path')
const {chromium,webkit}=require('playwright')
const opt=name=>process.argv.includes('--'+name)
const origin='http://127.0.0.1:4173/rift-door-check'
const namespace=randomUUID()
async function page(context){
  const p=await context.newPage()
  await p.route(origin,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Room check</title>'}))
  await p.goto(origin)
  return p
}
async function prepare(p){
  await p.evaluate(()=>{window.Riot={}})
  for(const file of ['netlib','door'])await p.addScriptTag({path:resolve(__dirname,'../src/'+file+'.js')})
  await p.evaluate(id=>{
    window.door=new Riot.Door()
    window.net=new netlib.Network(id)
    net.on('signalingerror',()=>{})
    net.on('rtcerror',()=>{})
    window.peer=null
    net.on('connected',p=>{window.peer=p})
    net.on('disconnected',p=>{if(p===window.peer)window.peer=null})
    window.ready=false
    net.on('ready',()=>{window.ready=true})
    window.join=async invite=>{
      try{
        const room=await door.join(net,invite)
        return room.creator===door.creator?'joined':'wrong-host'
      }catch(e){return e.code||'error'}
    }
  },namespace)
  await p.waitForFunction(()=>window.ready,null,{timeout:15000})
}
async function connected(a,b){
  await Promise.all([a,b].map(p=>p.waitForFunction(()=>window.peer!=null,null,{timeout:25000})))
  assert.ok(await b.evaluate(()=>window.peer.id===door.creator))
}
async function close(p){
  await p.evaluate(async()=>{
    if(net.currentLobby)await net.leave()
    net.close()
  })
}
async function run(){
  const chrome=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined})
  let safari
  try{
    if(opt('webkit')||opt('webkit-host'))safari=await webkit.launch()
    const host=await (opt('webkit-host')?safari:chrome).newContext()
    const guest=await (opt('webkit')?safari:chrome).newContext()
    const extra=await chrome.newContext()
    const [a,b,c]=await Promise.all([host,guest,extra].map(page))
    await Promise.all([a,b,c].map(prepare))
    const invite=await a.evaluate(()=>door.create(net))
    assert.ok(await a.evaluate(i=>door.saved&&door.owns(i),invite))
    assert.equal(await b.evaluate(i=>door.owns(i),invite),false)
    const other=await page(host)
    await prepare(other)
    assert.equal(await other.evaluate(i=>door.owns(i),invite),true)
    for(const action of ['rotate','create'])assert.equal(await other.evaluate(async action=>{
      try{await door[action](net);return 'unlocked'}catch(e){return e.code}
    },action),'already-hosting')
    await close(other)
    console.log('The host key is saved. A second tab cannot replace a live host.')
    assert.equal(await b.evaluate(i=>join(i),invite),'joined')
    await connected(a,b)
    assert.equal(await c.evaluate(i=>join(i),invite),'lobby-is-full')
    await close(b)
    await a.waitForFunction(()=>window.peer===null)
    assert.equal(await c.evaluate(i=>join(i),invite),'joined')
    await connected(a,c)
    console.log('A full room rejects a third seat, then accepts a new guest on the same link.')
    // Simulate an ordinary page refresh, including Netlib's pagehide
    // hook and browser release of the abandoned host lock.
    await a.reload()
    await c.waitForFunction(()=>window.peer===null)
    await b.reload();await prepare(b)
    assert.equal(await b.evaluate(i=>join(i),invite),'offline-host')
    await close(c)
    await prepare(a)
    assert.ok(await a.evaluate(i=>door.owns(i),invite))
    assert.ok(await a.evaluate(async i=>{
      const reopened=await door.create(net)
      return reopened.code===i.code&&reopened.password===i.password
    },invite))
    assert.equal(await b.evaluate(i=>join(i),invite),'joined')
    await connected(a,b)
    console.log('A lingering guest cannot become the host. Reloading the host preserves the same link.')
    await close(b)
    await close(a)
    const next=await a.evaluate(()=>door.rotate())
    assert.ok(next.code!==invite.code&&next.password!==invite.password)
    await Promise.all([a,b].map(async p=>{await p.reload();await prepare(p)}))
    assert.ok(await a.evaluate(i=>door.owns(i),next))
    assert.equal(await a.evaluate(i=>door.owns(i),invite),false)
    await a.evaluate(()=>door.create(net))
    assert.equal(await b.evaluate(i=>join(i),invite),'offline-host')
    assert.equal(await b.evaluate(i=>join(i),next),'joined')
    await connected(a,b)
    await close(b)
    await close(a)
    console.log('A replacement link survives reload and the previous link can no longer join.')
  }finally{
    await safari?.close()
    await chrome.close()
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
