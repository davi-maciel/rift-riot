'use strict'
;((R)=>{
  const {Match}=R
  const predict=12,history=32,header=10
  const immutable=new Set([...R.fighters,...Object.values(R.moves),...Object.values(R.heavies)])
  // A projectile may outlive its action. Several attacks can share the same
  // team hyper, and Maps use actual fighter objects as keys. Preserve all of
  // those identities, including the prototypes of Match and Scene.
  function snapshot(obj,seen=new Map()){
    if(!obj||typeof obj!=='object'||immutable.has(obj))return obj
    if(seen.has(obj))return seen.get(obj)
    const copy=Array.isArray(obj)?[]:obj instanceof Map?new Map():Object.create(Object.getPrototypeOf(obj))
    seen.set(obj,copy)
    if(obj instanceof Map){
      for(const [k,v] of obj)copy.set(snapshot(k,seen),snapshot(v,seen))
    }else{
      for(const k of Object.keys(obj))copy[k]=snapshot(obj[k],seen)
    }
    return copy
  }

  // Compare the actual confirmed simulation. A device's discoveries, FX and
  // camera are presentation choices. They can differ between two players.
  function checksum(g){
    const state=JSON.stringify(g,(key,v)=>{
      if(['sounds','fx','discoveredAt','shadow','motion','camera','shake','light'].includes(key))return
      if(key==='def'||key==='m')return v?.heavy?'heavy_'+v.id:v?.id
      if(v instanceof Map)return Array.from(v,([f,c])=>[f.side,f.id,c])
      if(typeof v==='number')return Math.round(v*1e6)
      return v
    })
    let h=2166136261
    for(let i=0;i<state.length;i++)h=Math.imul(h^state.charCodeAt(i),16777619)
    return h>>>0
  }

  // Both simulations are local. The first consumes only known pairs of
  // inputs and owns sound and results. The second is what the player sees.
  // A bad prediction costs one clone plus at most 12 steps, with no per-frame
  // snapshots, asset copies, or network transfers of game state.
  class Rollback{
    constructor(options,side,bout,delay,onTick=()=>{}){
      this.side=side;this.bout=bout;this.delay=delay;this.onTick=onTick
      this.confirmed=new Match(options)
      this.game=new Match(options)
      this.local=Array(delay+1).fill(0)
      this.remote=this.local.slice()
      this.used=[0]
      this.received=this.acked=this.high=delay
      this.rewinds=0;this.longest=0;this.lead=0
    }
    get sent(){return this.local.length-1}
    get pending(){return this.game.tick-this.confirmed.tick}
    get blocked(){return this.pending>=predict||this.game.done}

    // The fast channel is unordered and may drop any packet. Send the
    // unacknowledged suffix, with overlap. Even a stalled peer can recover
    // the whole prediction window from one packet in either direction.
    packet(){
      const end=this.sent,start=Math.max(1,end-history+1,Math.min(end-2,this.acked-1))
      const view=new DataView(new ArrayBuffer(header+2*(end-start+1)))
      view.setUint16(0,this.bout,true)
      view.setUint32(2,end,true)
      view.setUint32(6,this.received,true)
      for(let i=start;i<=end;i++)view.setUint16(header+2*(i-start),this.local[i],true)
      return view.buffer
    }
    receive(bytes){
      if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<=header||
        bytes.byteLength>header+history*2||bytes.byteLength%2)return false
      const v=new DataView(bytes)
      if(v.getUint16(0,true)!==this.bout)return false
      const end=v.getUint32(2,true),ack=v.getUint32(6,true)
      const start=end-(bytes.byteLength-header)/2+1
      if(start<1||ack>this.sent||end>this.sent+predict+this.delay)return false
      for(let i=start;i<=end;i++){
        const b=v.getUint16(header+2*(i-start),true)
        if(b>16383||this.remote[i]!==undefined&&this.remote[i]!==b)return false
      }
      for(let i=start;i<=end;i++)this.remote[i]=v.getUint16(header+2*(i-start),true)
      while(this.remote[this.received+1]!==undefined)this.received++
      this.acked=Math.max(this.acked,ack)
      if(end>this.high){
        // Subtract the other player's reported lag to cancel the trip
        // time. Smooth away scheduling jitter before yielding a frame.
        const delta=(this.sent-end)-(end-ack)
        this.lead+=(delta/2-this.lead)*.12
        this.high=end
      }
      return true
    }
    step(g,n,b){
      const local=this.local[n]
      if(this.side)g.step(b,local)
      else g.step(local,b)
    }
    predict(n){
      const b=this.used[n]=this.remote[n]??this.used[n-1]
      this.step(this.game,n,b)
    }
    reconcile(){
      const g=this.confirmed,goal=this.game.tick
      let rewind=0
      while(g.tick<goal&&g.tick<this.received&&!g.done){
        const n=g.tick+1
        if(!rewind&&this.used[n]!==this.remote[n])rewind=goal-n+1
        this.used[n]=this.remote[n]
        this.step(g,n,this.remote[n])
        this.onTick(g)
      }
      if(rewind){
        this.rewinds++;this.longest=Math.max(this.longest,rewind)
        this.game=snapshot(g)
        while(this.game.tick<goal&&!this.game.done)this.predict(this.game.tick+1)
      }
    }
    advance(bits){
      if(this.blocked)return false
      this.local.push(bits&16383)
      this.predict(this.game.tick+1)
      this.reconcile()
      return true
    }
  }
  R.Rollback=Rollback
  R.checksum=checksum
})(globalThis.Riot)
