'use strict'
;((R)=>{
  const curve={name:'ECDSA',namedCurve:'P-256'}
  const signing={name:'ECDSA',hash:'SHA-256'}
  const encode=s=>new TextEncoder().encode(s)
  const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('')
  const bytes=s=>Uint8Array.from(s.match(/../g),h=>parseInt(h,16))
  const field=(s,n)=>typeof s==='string'&&s.length===n&&/^[0-9a-f]+$/.test(s)
  const valid=i=>field(i?.code,32)&&field(i?.password,32)
  const error=code=>Object.assign(Error(code),{code})
  const invite=key=>({code:key.code,password:key.password})
  const fingerprint=async pub=>hex(await crypto.subtle.digest('SHA-256',bytes(pub))).slice(0,32)
  const statement=(code,id)=>encode('Rift Riot host v1|'+code+'|'+id)
  function supported(){
    if(!globalThis.crypto?.subtle)throw error('unsupported')
  }

  // Only the browser that generated this non-exportable key may advertise
  // the host seat. Knowing the invite is enough to take the guest seat.
  async function generate(){
    const keys=await crypto.subtle.generateKey(curve,false,['sign','verify'])
    const pub=hex(await crypto.subtle.exportKey('raw',keys.publicKey))
    return {pub,key:keys.privateKey,code:await fingerprint(pub),password:hex(crypto.getRandomValues(new Uint8Array(16)))}
  }
  // Netlib receives a password for this particular creator session.
  // Neither the long-lived invite secret nor a player name is listed.
  async function passwordFor(secret,id){
    const key=await crypto.subtle.importKey('raw',bytes(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
    return hex(await crypto.subtle.sign('HMAC',key,encode('Rift Riot guest v1|'+id))).slice(0,32)
  }
  function active(room,code){
    return room?.public===true&&room.hasPassword===true&&room.maxPlayers===2&&room.canUpdateBy==='none'&&
      typeof room.code==='string'&&/^[a-zA-Z0-9_-]{4,40}$/.test(room.code)&&room.customData?.riftDoor===code&&
      typeof room.creator==='string'&&room.creator.length>0&&room.creator.length<=96&&
      room.creator===room.leader&&(room.playerCount===1||room.playerCount===2)
  }
  async function verified(room,code){
    if(!active(room,code))return false
    const {pub,proof}=room.customData
    if(!field(pub,130)||!field(proof,128))return false
    try{
      if(await fingerprint(pub)!==code)return false
      const key=await crypto.subtle.importKey('raw',bytes(pub),curve,false,['verify'])
      return await crypto.subtle.verify(signing,key,bytes(proof),statement(code,room.creator))
    }catch{return false}
  }

  // IndexedDB can persist a CryptoKey without exporting the private key.
  // Private browsing and storage policy may restrict it to this page.
  let memory,held=false,releasing
  function open(){
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open('rift-riot-door',1)
      r.onupgradeneeded=()=>r.result.createObjectStore('host')
      r.onsuccess=()=>resolve(r.result)
      r.onerror=()=>reject(r.error)
    })
  }
  function access(db,value){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('host',value?'readwrite':'readonly')
      const store=tx.objectStore('host')
      const request=value?store.put(value,'local'):store.get('local')
      tx.oncomplete=()=>resolve(request.result)
      tx.onabort=()=>reject(tx.error)
    })
  }
  async function identity(door,mode){
    supported()
    if(memory){
      door.saved=false
      if(mode==='rotate')memory=await generate()
      return memory
    }
    let db,existing
    try{
      try{db=await open();existing=await access(db)}
      catch{
        db?.close();db=null
        // Do not claim a saved link has been replaced when storage
        // becomes unavailable between hosting and rotating the link.
        if(door.saved&&mode==='rotate')throw error('storage')
      }
      door.saved=!!existing
      if(mode==='read'||existing&&mode!=='rotate')return existing
      const next=await generate()
      if(db){
        try{await access(db,next);door.saved=true;return next}
        catch{if(existing)throw error('storage')}
      }
      memory=next
      return next
    }finally{db?.close()}
  }

  // Holding the lock for the lifetime of the host socket prevents another
  // tab from publishing a competing lobby or rotating a live invitation.
  async function reserve(){
    if(held)throw error('already-hosting')
    held=true
    let release,request
    try{
      const locks=globalThis.navigator?.locks
      // The Web Locks callback resolves before the browser has actually
      // released the old lock. Wait for that specific request to finish,
      // especially when a host replaces an invite in the same event loop.
      if(releasing)await releasing
      if(locks)release=await new Promise((resolve,reject)=>{
        request=locks.request('rift-riot-host',{ifAvailable:true},lock=>{
          if(!lock){reject(error('already-hosting'));return}
          return new Promise(unlock=>resolve(unlock))
        }).catch(reject)
      })
    }catch(e){
      // Some privacy modes deny both storage and cross-tab locks. A
      // temporary key is still restricted to one host in this page.
      if(e.name!=='SecurityError'&&e.name!=='NotSupportedError'){held=false;throw e}
    }
    return ()=>{releasing=request;held=false;release?.()}
  }

  class Door{
    constructor(){this.saved=false;this.creator=null}
    async owns(target){
      if(!valid(target)||!globalThis.crypto?.subtle)return false
      const key=await identity(this,'read')
      return key?.code===target.code&&key.password===target.password
    }
    async rotate(){
      const free=await reserve()
      try{return invite(await identity(this,'rotate'))}
      finally{free()}
    }
    release(){
      this.free?.()
      this.free=null
    }
    async create(net){
      const free=this.free=await reserve()
      const close=()=>{if(this.free===free)this.release()}
      try{
        if(!net.id||net.closing)throw error('network')
        net.once('close',close)
        net.once('left',close)
        const host=await identity(this,'create')
        const proof=hex(await crypto.subtle.sign(signing,host.key,statement(host.code,net.id)))
        const password=await passwordFor(host.password,net.id)
        if(net.closing||this.free!==free)throw error('network')
        const room=await net.create({public:true,password,canUpdateBy:'none',maxPlayers:2,
          customData:{riftDoor:host.code,pub:host.pub,proof}})
        if(!room||this.free!==free)throw error('network')
        return invite(host)
      }catch(e){close();throw e}
    }
    async join(net,target){
      supported()
      this.creator=null
      if(!valid(target))throw error('invalid')
      const {code,password}=target
      // Empty rooms can remain listed. When the host leaves, a surviving
      // guest may be elected leader. Neither is an available host.
      const rows=await net.list({$and:[{riftDoor:code},{playerCount:{$gte:1}}]},{createdAt:-1},8)
      for(const row of rows){
        if(!await verified(row,code))continue
        if(row.playerCount===2)throw error('lobby-is-full')
        const pass=await passwordFor(password,row.creator)
        this.creator=row.creator
        try{
          const room=await net.join(row.code,pass)
          if(!active(room,code)||room.creator!==row.creator||room.code!==row.code||room.playerCount!==2)
            throw error('offline-host')
          return room
        }catch(e){this.creator=null;throw e}
      }
      throw error('offline-host')
    }
  }
  R.Door=Door
})(globalThis.Riot)
