'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {EventEmitter}=require('node:events')
const {webcrypto}=require('node:crypto')
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const source=readFileSync(require.resolve('../src/door.js'),'utf8')

// A fresh realm with private-browsing restrictions. IndexedDB and real
// Web Locks across reloads are exercised separately by tools/doorcheck.
function profile(overrides={}){
  const Riot={}
  runInNewContext(source,{Riot,crypto:webcrypto,TextEncoder,...overrides})
  return Riot.Door
}
function socket(id='first-host'){
  return Object.assign(new EventEmitter(),{id,rows:[],attempts:[],
    async create(settings){
      const {public:listed,customData,maxPlayers,canUpdateBy,password}=settings
      const code='test-'+id
      this.password=password
      this.rows=[{code,public:listed,customData,canUpdateBy,maxPlayers,hasPassword:!!password,
        creator:id,leader:id,playerCount:1}]
      return code
    },
    async list(){return this.rows},
    async join(code,password){
      this.attempts.push(code)
      if(password!==this.password)throw Object.assign(Error(),{code:'invalid-password'})
      return {...this.rows.find(r=>r?.code===code),playerCount:2}
    }
  })
}

test('one invite follows the original host across sessions with a new lobby password each time',async()=>{
  const Host=profile(),Guest=profile(),a=new Host(),b=new Guest(),net=socket()
  const link=await a.create(net)
  assert.equal(a.saved,false)
  assert.ok(await new Host().owns(link))
  assert.equal(await b.owns(link),false)
  assert.equal(await a.owns({...link,password:'bad'}),false)
  assert.ok(!JSON.stringify(net.rows).includes(link.password))
  assert.notEqual(net.password,link.password)
  const room=await b.join(net,link)
  assert.equal(room.playerCount,2)
  assert.equal(b.creator,net.id)
  net.emit('close')
  const next=socket('next-host')
  assert.deepEqual(await new Host().create(next),link)
  assert.notEqual(next.password,net.password)
  assert.equal((await b.join(next,link)).creator,next.id)
  next.emit('left')
})

test('only an active, signed, password-locked two-seat host can be joined',async()=>{
  const Host=profile(),Guest=profile(),b=new Guest(),net=socket()
  const link=await new Host().create(net)
  const [valid]=net.rows
  const {customData}=valid
  net.rows=[null,{},...[
    {hasPassword:false},{public:false},{maxPlayers:3},{canUpdateBy:'anyone'},{playerCount:0},
    {leader:'remaining-guest'},{creator:'other',leader:'other'},
    {customData:{...customData,riftDoor:'other'}},{customData:{...customData,pub:null}},
    {customData:{...customData,proof:'00'.repeat(64)}}
  ].map((change,i)=>({...valid,code:'invalid-'+i,...change}))]
  await assert.rejects(b.join(net,link),{code:'offline-host'})
  assert.deepEqual(net.attempts,[])
  net.rows.push({...valid,playerCount:2})
  await assert.rejects(b.join(net,link),{code:'lobby-is-full'})
  assert.deepEqual(net.attempts,[])
  net.rows[net.rows.length-1]=valid
  await b.join(net,link)
  assert.deepEqual(net.attempts,[valid.code])
  // The host can close after discovery but before admission.
  net.join=async()=>({...valid,playerCount:1})
  await assert.rejects(b.join(net,link),{code:'offline-host'})
  net.join=async()=>({...valid,playerCount:2,creator:'other',leader:'other'})
  await assert.rejects(b.join(net,link),{code:'offline-host'})
  assert.equal(b.creator,null)
  net.emit('close')
})

test('creating a second room and revoking a live room are blocked until the host leaves',async()=>{
  const Host=profile(),a=new Host(),b=new Host(),net=socket()
  const old=await a.create(net)
  await assert.rejects(b.create(socket()),{code:'already-hosting'})
  await assert.rejects(a.rotate(),{code:'already-hosting'})
  net.emit('left')
  const fresh=await b.rotate()
  assert.notEqual(old.code,fresh.code)
  assert.notEqual(old.password,fresh.password)
  assert.equal(await a.owns(old),false)
  assert.deepEqual(await a.create(socket('after')),fresh)
  net.emit('close')
  await assert.rejects(b.rotate(),{code:'already-hosting'})
  a.release()
})

test('an invalid invitation never hits discovery and missing Web Crypto cannot create a room',async()=>{
  const Host=profile(),Guest=profile({crypto:undefined}),net=socket()
  const a=new Host(),b=new Guest()
  net.list=()=>assert.fail('unexpected discovery')
  for(const link of [undefined,null,{},'join',{code:'00'.repeat(16),password:'invalid'}])
    await assert.rejects(a.join(net,link),{code:'invalid'})
  await assert.rejects(b.create(net),{code:'unsupported'})
  await assert.rejects(b.rotate(),{code:'unsupported'})
  assert.equal(net.rows.length,0)
})

test('a failed or cancelled create releases the host lock for the next attempt',async()=>{
  const Host=profile(),a=new Host(),net=socket()
  net.create=async()=>{throw Object.assign(Error(),{code:'offline'})}
  await assert.rejects(a.create(net),{code:'offline'})
  const cancelled=socket('cancelled')
  cancelled.create=async()=>{cancelled.emit('close');return 'stale'}
  await assert.rejects(a.create(cancelled),{code:'network'})
  await a.create(socket('recovered'))
  a.release()
})

test('storage and lock denial allow one temporary host per page without a weaker key',async()=>{
  function denied(){throw Object.assign(Error(),{name:'SecurityError'})}
  const Host=profile({indexedDB:{open:denied},navigator:{locks:{request:denied}}})
  const a=new Host(),net=socket()
  const invite=await a.create(net)
  assert.ok(await new Host().owns(invite))
  assert.equal(a.saved,false)
  await assert.rejects(new Host().create(socket()),{code:'already-hosting'})
  net.emit('close')
  assert.ok(await new Host().owns(await a.rotate()))
  assert.equal(await a.owns(invite),false)
})

test('rotating a link waits for the browser to release this tab’s previous hosting lock',async()=>{
  let locked=false
  const locks={async request(key,opts,callback){
    assert.equal(opts.ifAvailable,true)
    if(locked)return callback(null)
    locked=true
    await callback({})
    await new Promise(resolve=>setImmediate(resolve))
    locked=false
  }}
  const Host=profile({navigator:{locks}}),a=new Host(),b=new Host(),net=socket()
  await a.create(net)
  a.release()
  const next=await a.rotate()
  assert.deepEqual(await b.create(socket('new')),next)
  await assert.rejects(a.rotate(),{code:'already-hosting'})
  b.release()
})
