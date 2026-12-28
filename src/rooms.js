'use strict'
;((R)=>{
  const gameID='76125f27-84c6-4e25-8e77-3793cf0f4066'
  const publicGame='https://davi-maciel.github.io/rift-riot/'
  const version=3 // Signed personal invitations, shared rules and consensual pause.
  const now=()=>performance.now()
  function parseInvite(hash){
    const parts=/^#join=([a-zA-Z0-9_-]{4,40})\.([0-9a-f]{32})$/.exec(hash)
    return parts?{code:parts[1],password:parts[2]}:null
  }
  function inviteURL(code,password){
    // An offline file or localhost URL is useless to the other player.
    // The fragment carries the room credentials, keeping them out of HTTP.
    return publicGame+'#join='+code+'.'+password
  }
  function joinError(code){
    if(['already-hosting','offline-host','unsupported','invalid','storage'].includes(code))return code
    if(code==='lobby-is-full')return 'full'
    if(code==='invalid-password')return 'invalid'
    if(code==='lobby-not-found')return 'offline-host'
    return 'network'
  }
  function routes(server){
    // The same relay accepts TLS on 443. Keep its ephemeral credentials
    // strictly on the server that issued them. Leave other providers alone.
    const udp='turn:turn.cloudflare.com:3478'
    if(server.urls!==udp)return server
    return {...server,urls:[udp,'turns:turn.cloudflare.com:443']}
  }

  // One live network per host. No accounts, usernames in listings
  // or WebRTC sockets in offline modes. Netlib obtains its own short-lived
  // TURN credentials and negotiates a relay if a direct route fails.
  class RoomLink{
    constructor(client,invite){
      this.client=client;this.invite=invite;this.closed=false
      this.door=client.door
      this.deadline=now()+18000
      this.nextHello=0;this.retryAt=Infinity;this.retried=false
    }
    open(){
      if(!globalThis.RTCPeerConnection||!globalThis.crypto?.getRandomValues||!globalThis.netlib)return this.fail('unsupported')
      if(navigator.onLine===false)return this.fail('offline')
      try{
        const net=this.net=new netlib.Network(gameID)
        net.dataChannels={...net.dataChannels,unreliable:{ordered:false,maxRetransmits:0}}
        const on=(event,fn)=>net.on(event,(...args)=>{if(!this.closed)fn(...args)})
        // Netlib cannot close before it gets an id. If the player backs
        // out during that short interval, close as soon as one is assigned.
        net.on('ready',()=>this.closed?net.close():this.enter())
        on('connecting',p=>{
          if(this.invite&&p.id!==this.door.creator){p.close();return}
          try{
            const config=p.config
            p.conn.setConfiguration({...config,iceServers:config.iceServers.map(routes)})
          }catch{/* A browser that disallows setConfiguration keeps the original route. */}
          this.deadline=now()+24000
          if(!this.paired)this.client.status='linking'
        })
        on('connected',peer=>{
          if(this.invite&&peer.id!==this.door.creator){peer.close();return}
          if(this.peer&&this.peer!==peer){peer.close();return}
          this.peer=peer
          this.deadline=now()+9000
          this.greet()
        })
        on('message',(peer,channel,data)=>{
          if(this.peer===peer)this.receive(channel,data)
        })
        on('reconnecting',()=>{this.interrupted=true})
        on('reconnected',()=>{this.interrupted=false})
        on('disconnected',p=>{if(p===this.peer)this.fail('left')})
        on('signalingerror',e=>{
          if(e.code==='reconnect-failed')this.fail('network')
        })
        // A failed ICE candidate doesn't imply that the other route failed.
        on('rtcerror',()=>{})
        on('failed',()=>this.fail('network'))
        on('close',()=>this.fail('network'))
      }catch{this.fail('network')}
    }
    async enter(){
      try{
        if(this.invite){
          if(this.invite.code.length!==32)return this.fail('expired')
          await this.door.join(this.net,this.invite)
          if(this.closed||this.paired)return
          this.deadline=now()+20000
          if(!this.retried)this.retryAt=now()+7500
          this.client.status='linking'
        }else{
          const {code,password}=await this.door.create(this.net)
          if(this.closed)return
          this.url=inviteURL(code,password)
          if(!code||!parseInvite(new URL(this.url).hash))return this.fail('network')
          this.client.waiting(this.url)
          this.deadline=Infinity
        }
      }catch(e){this.fail(joinError(e.code))}
    }
    releaseSeat(){
      if(this.invite||this.closed||!this.url||!this.net?.currentLobby)return false
      const peer=this.peer
      this.peer=null;this.paired=false;this.interrupted=false
      this.deadline=Infinity
      // A peer can send a deliberate leave immediately before the socket
      // goes away. Forget its identity before any late events arrive.
      peer?.close()
      return true
    }
    async retry(){
      // Re-negotiate once, only from the guest, without opening another
      // room or asking the host to send a second invitation.
      this.retried=true;this.retryAt=Infinity
      try{
        await this.net.leave()
        if(!this.closed&&!this.peer)await this.enter()
      }catch{this.fail('network')}
    }
    greet(){
      this.nextHello=now()+650
      this.send(['hello',version,Number(!!this.invite)])
    }
    get ping(){return Math.max(0,Math.round(this.peer?.latency.average||0))}
    send(msg,fast=false){
      if(this.closed||!this.peer)return
      try{this.peer.send(fast?'unreliable':'reliable',Array.isArray(msg)?JSON.stringify(msg):msg)}
      catch{this.fail('network')}
    }
    receive(channel,data){
      if(data instanceof ArrayBuffer){
        if(this.paired&&data.byteLength<=74)this.client.inputs(data)
        return
      }
      if(channel!=='reliable'||typeof data!=='string'||data.length>512)return
      let msg
      try{msg=JSON.parse(data)}catch{return}
      if(!Array.isArray(msg))return
      if(msg[0]==='hello'){
        if(msg[1]!==version||msg[2]!==Number(!this.invite))return this.fail('version')
        if(!this.paired){
          this.paired=true
          this.deadline=Infinity
          this.greet()
          this.client.connected()
        }
      }else if(msg[0]==='leave')this.fail('left')
      else if(this.paired)this.client.message(msg)
    }
    update(){
      if(this.closed)return
      if(now()>this.deadline)this.fail(this.client.status==='linking'?'unreachable':'network')
      else if(!this.peer&&this.invite&&now()>this.retryAt)this.retry()
      else if(this.peer&&!this.paired&&now()>=this.nextHello)this.greet()
    }
    fail(reason){if(!this.closed)this.client.fail(reason)}
    close(){
      if(this.closed)return
      this.closed=true
      // Stop the data channels and their latency probe immediately. In
      // WebKit a pending ping can otherwise fire on a peer that has already
      // gone away while the signaling service acknowledges our departure.
      this.peer?.close()
      this.peer=null
      if(!this.invite)this.door?.release()
      if(this.net){
        // Starting a leave request and closing its socket in the same task
        // can cut off the reply on WebKit. Bound cleanup if the server is
        // offline. Netlib also closes the network directly on pagehide.
        const net=this.net
        if(!net.currentLobby){net.close();return}
        const timer=setTimeout(()=>net.close(),1000)
        const close=()=>{clearTimeout(timer);net.close()}
        net.leave().then(close,close)
      }
    }
  }
  Object.assign(R,{RoomLink,parseInvite,inviteURL,relayRoutes:routes})
})(globalThis.Riot)
