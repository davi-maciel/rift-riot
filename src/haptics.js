// Presentation only. Consume a frame's committed combat events together so
// that one decisive impact wins over a pile of simultaneous assist hits.
'use strict'
;((R)=>{
  // [milliseconds, low-frequency motor, high-frequency motor]. The attacker
  // gets a crisp contact, the defender gets the weight of the blow.
  const light=[[23,.04,.29],[35,.19,.43]]
  const heavy=[[45,.19,.49],[72,.57,.5]]
  const contacts={
    hit:light,kick:light,heavy,heavykick:heavy,
    flurry:[[22,.04,.23],[27,.14,.34]],
    launcher:[[49,.14,.62],[80,.42,.75]],
    spike:[[60,.48,.28],[94,.75,.34]],
    snap:[[41,.18,.6],[66,.44,.66]],
    throw:[[69,.46,.26],[106,.81,.32]],
    crash:[[78,.5,.64],[123,.83,.53]],
    defeated:[[88,.5,.49],[136,.8,.41]],
    ko:[[147,.67,.57],[194,.94,.54]],
    guard:[[22,.02,.14],[32,.04,.35]],
    block:[[29,.05,.25],[43,.16,.54]],
    armor:[[29,.12,.22],[48,.45,.19]]
  }
  const actions={
    wall:[80,.61,.22],burst:[91,.53,.68],push:[46,.22,.51],reflect:[39,.08,.65],
    clash:[43,.25,.51],tag:[42,.16,.34],cancel:[31,.09,.31],team:[147,.58,.72]
  }
  // The drake's low roar, glass-wing shimmer, piston, beat, pounce, paper
  // flutter, void swell and electric snap all have different motor mixes.
  const charge=[
    [99,.48,.32],[52,.06,.67],[117,.65,.16],[76,.32,.57],
    [86,.51,.44],[47,.16,.49],[112,.36,.34],[57,.17,.77]
  ]
  function effect(e,side,loser){
    const own=e.side===side
    if(e.type==='ko')return e.time?null:contacts.ko[+(loser===side)]
    if(!own&&e.side!==1-side)return
    const pair=contacts[e.type==='guard'&&e.heavy&&!e.rapid?'block':e.type]
    if(pair)return pair[+own]
    if(!own)return
    if(e.type==='hyper'&&charge[e.id]){
      const [ms,low,high]=charge[e.id]
      switch(R.fighters[e.id].hypers?.indexOf(e.move)){
        case 1:return [ms+21,low+.15,high*.73]
        case 2:return [ms-12,low*.52,high+.17]
        default:return charge[e.id]
      }
    }
    return actions[e.type]
  }

  // Some browsers expose a controller with working buttons but no actuator,
  // others expose just the older pulse API. Check capability per pad.
  const dual=m=>typeof m?.playEffect==='function'&&(!m.effects||m.effects.includes('dual-rumble'))
  function motorOf(pad){
    try{
      const m=pad.vibrationActuator
      if(dual(m))return m
      if(typeof m?.pulse==='function')return m
      return pad.hapticActuators?.find(p=>typeof p?.pulse==='function')
    }catch{return null}
  }
  const modes=['Full','Light','Off']
  const now=()=>performance.now()
  class Haptics{
    constructor(){
      this.pads=[]
      this.mode=modes[0]
      this.focused=true
      this.testUntil=0
      try{
        const saved=localStorage.getItem('riot.haptics')
        if(modes.includes(saved))this.mode=saved
      }catch{}
    }
    cycle(){
      this.stop()
      this.mode=modes[(modes.indexOf(this.mode)+1)%modes.length]
      try{localStorage.setItem('riot.haptics',this.mode)}catch{}
    }
    focus(active){
      this.focused=active
      if(!active)this.stop()
    }
    // Physical slots can change seats, e.g. the single pad is P2 in local
    // versus, while the first pad is always the local player in a room.
    connect(players,first,local){
      for(let i=0;i<Math.max(this.pads.length,players.length);i++){
        const pad=players[i],prev=this.pads[i]
        const index=pad?.index??i,side=i===0?first:local?1:null
        const motor=pad&&motorOf(pad)
        if(prev&&pad&&prev.index===index&&prev.side===side&&!!prev.motor===!!motor){
          prev.motor=motor
          continue
        }
        if(prev)this.stopPad(prev)
        if(pad)this.pads[i]={index,side,motor,failed:false,until:0,stamp:0}
        this.testUntil=0
      }
      this.pads.length=players.length
    }
    unplug(index){
      const p=this.pads.find(x=>x.index===index)
      if(p){
        this.stopPad(p)
        p.motor=null
      }
    }
    stopPad(p){
      const m=p.motor
      p.stamp++
      const active=p.until>now()
      p.until=0
      if(!active)return
      try{
        const end=m.reset?m.reset():m.pulse?m.pulse(0,0):
          m.playEffect('dual-rumble',{duration:0,strongMagnitude:0,weakMagnitude:0})
        end?.catch?.(()=>{})
      }catch{}
    }
    stop(){
      for(const p of this.pads)this.stopPad(p)
      this.testUntil=0
    }
    get status(){
      const n=this.pads.length,ready=this.pads.filter(p=>p.motor&&!p.failed).length
      if(!n)return 'Connect a pad to test'
      if(!ready)return this.pads.some(p=>p.failed)?'Test failed · Retry':'Rumble unavailable'
      if(this.mode==='Off')return 'Haptics disabled'
      if(now()<this.testUntil)return 'Test pulse sent'
      return ready<n?'1 of 2 pads ready':n===1?'1 pad ready':'2 pads ready'
    }
    test(reduced){
      if(!this.focused||this.mode==='Off')return false
      this.stop()
      this.testUntil=now()+1400
      for(const p of this.pads)if(p.motor)this.pulse(p,[160,.5,.64],reduced)
      return this.pads.some(p=>p.motor&&!p.failed)
    }
    pulse(p,[ms,low,high],reduced){
      // Multiple rollback confirmations can arrive on the same paint.
      // Let bigger impacts interrupt a small pulse, never the reverse.
      const time=now()
      if(time<p.until&&ms<=p.weight)return
      const m=p.motor,stamp=++p.stamp
      const scale=(this.mode==='Light'?.5:1)*(reduced?.72:1)
      const duration=Math.round(ms*(reduced?.8:1))
      p.weight=ms;p.until=time+Math.max(60,duration)
      p.failed=false
      const fail=err=>{
        // Blur, pause and unplug can reject an outstanding promise. An
        // old failure cannot mute a replacement pulse or another seat.
        if(stamp!==p.stamp)return
        p.failed=err?.name!=='InvalidStateError'
        p.until=0
      }
      try{
        const result=dual(m)?m.playEffect('dual-rumble',{
          startDelay:0,duration,strongMagnitude:low*scale,weakMagnitude:high*scale
        }):m.pulse(Math.max(low,high)*scale,duration)
        const check=v=>{if(v===false||v==='not-supported')fail()}
        if(result?.then)result.then(check,fail)
        else check(result)
      }catch(e){fail(e)}
    }
    fight(events,reduced){
      if(!events.length||!this.focused||this.mode==='Off'||!this.pads.length)return
      const loser=events.find(e=>e.fatal)?.side
      for(const p of this.pads){
        if(p.side===null||!p.motor||p.failed)continue
        let best=null
        for(const e of events){
          const hit=effect(e,p.side,loser)
          if(hit&&(!best||hit[0]>best[0]))best=hit
        }
        if(best)this.pulse(p,best,reduced)
      }
    }
  }
  R.Haptics=Haptics
})(globalThis.Riot)
