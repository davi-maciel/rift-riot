'use strict'
;((R)=>{
  const now=()=>performance.now()
  const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff
  const requestTime=12000
  const countdown=3000
  const pages=['Controls','Special moves','Combos']
  // Requests don't consume fighting buttons or stop the clock. Once accepted,
  // stop adding inputs, exchange the two current ticks and meet at the later
  // one. Nothing is rewound by the pause. Its last frame must be confirmed.
  class Intermission{
    constructor(n){
      this.n=n;this.a=n.a
      this.serial=0;this.latest=0
      this.clear()
    }
    clear(){
      this.id=0;this.state=null;this.at=null
      this.sentAt=null
      this.remoteHash=null;this.localHash=null
      this.ready=[false,false];this.offer=false
      this.deadline=Infinity
    }
    get active(){return this.state==='paused'||this.state==='countdown'}
    get pending(){return this.state==='sent'||this.state==='asked'}
    get syncing(){return this.state==='waiting'||this.state==='meeting'}
    get left(){return Math.max(0,Math.ceil((this.deadline-now())/1000))}
    send(action,value){
      const msg=['break',this.n.bout,this.id,action]
      if(value!==undefined)msg.push(value)
      this.n.link.send(msg)
    }
    notice(text){
      this.noticeText=text
      this.noticeUntil=now()+1900
    }
    get canAsk(){
      const g=this.n.net.game
      return this.a.screen==='fight'&&!g.done&&g.winner===null&&!this.n.finished
    }
    ask(){
      if(this.state||!this.canAsk||now()<this.cooldown)return
      this.id=++this.serial*2+this.n.side
      this.state='sent';this.deadline=now()+requestTime
      this.a.sound.play('cursor')
      this.send('ask')
    }
    dismiss(){
      if(!this.pending)return
      this.send('cancel')
      this.cooldown=now()+600
      this.clear()
    }
    accept(){
      if(this.state!=='asked'||!this.canAsk)return
      this.state='waiting';this.deadline=now()+20000
      this.send('accept',this.n.net.game.tick)
    }
    meet(tick){
      this.state='meeting';this.at=tick;this.deadline=now()+20000
      this.n.net.lead=0
      this.a.input.reset()
    }
    verify(){
      if(this.state!=='meeting'||this.localHash===null||this.remoteHash===null)return
      if(this.remoteHash!==this.localHash){this.n.desync=true;return}
      this.state='paused';this.deadline=Infinity
      this.n.closeLeave()
      this.a.go('pause')
    }
    vote(){
      if(this.offer||this.state!=='paused')return
      const s=this.n.side
      this.ready[s]=!this.ready[s]
      this.a.sound.play(this.ready[s]?'select':'back')
      this.send('ready',this.ready[s])
      this.resumeIfReady()
    }
    resumeIfReady(){
      if(this.n.side||this.offer||!this.ready.every(Boolean))return
      // Ask again over the reliable channel. A cancellation in flight
      // while both selected Resume must keep the menus open.
      this.offer=true;this.deadline=now()+20000
      this.send('offer')
    }
    resume(){
      this.state='countdown'
      this.deadline=now()+countdown-(this.n.side?Math.min(200,this.n.ping/2):0)
      this.n.closeLeave()
      this.a.go('pause')
    }
    receive(bout,id,action,value){
      const n=this.n,p=n.net
      if(bout!==n.bout||!n.playing||!uint(id)||id<2||!p)return
      if(action==='ask'){
        if(id%2!==n.other||id<=this.latest||!this.canAsk)return
        this.latest=id
        // Crossed requests are mutual consent. Both sides follow P1's id.
        const crossed=this.state==='sent'
        if(this.state&&(!crossed||!n.side))return
        this.clear()
        this.id=id;this.state='asked';this.deadline=now()+requestTime
        if(crossed)this.accept()
        else this.a.sound.play('cursor')
        return
      }
      if(id!==this.id||!this.state)return
      const validTick=uint(value)&&Math.abs(value-p.game.tick)<=32
      if(action==='cancel'&&(this.pending||this.state==='waiting')){
        this.notice(this.state==='sent'?'Pause declined':'Request cancelled')
        this.clear()
      }else if(action==='accept'&&this.state==='sent'&&validTick){
        this.meet(Math.max(p.game.tick,value))
        this.send('stop',this.at)
      }else if(action==='stop'&&this.state==='waiting'&&validTick&&value>=p.game.tick){
        this.meet(value)
      }else if(action==='check'&&this.state==='meeting'&&this.remoteHash===null&&uint(value)){
        this.remoteHash=value
        this.verify()
      }else if(this.state==='paused'){
        if(action==='ready'&&typeof value==='boolean'){
          this.ready[n.other]=value
          this.resumeIfReady()
        }else if(action==='offer'&&n.side&&!this.offer){
          this.offer=this.ready.every(Boolean)
          if(this.offer)this.deadline=now()+20000
          this.send('confirm',this.offer)
        }else if(action==='confirm'&&!n.side&&this.offer&&typeof value==='boolean'){
          if(!value){
            this.offer=false;this.deadline=Infinity
            this.resumeIfReady()
          }else if(this.ready.every(Boolean)){
            this.send('go')
            this.resume()
          }
        }else if(action==='go'&&n.side&&this.offer&&this.ready.every(Boolean))this.resume()
      }
    }
    // Return true while this owns the fight clock. The separate move
    // viewer still has its own clock and a private demonstration match.
    update(){
      const n=this.n,p=n.net,t=now()
      if(this.pending&&(t>=this.deadline||this.a.screen==='fight'&&!this.canAsk)){
        this.dismiss()
      }
      if(this.state==='countdown'){
        if(t>=this.deadline){
          this.clear();this.cooldown=t+650
          n.progressAt=t;p.lead=0
          this.a.go('fight')
        }
        return true
      }
      if(t>=this.deadline){n.fail('timeout');return true}
      if(this.active)return true
      if(!this.syncing)return false
      p.reconcile()
      if(this.state==='meeting'&&p.game.tick<this.at&&!p.blocked)p.advance(0)
      if(!n.playing)return true
      this.a.game=p.game
      // The last few unreliable inputs may have been lost. Supply one
      // ordered copy too, then continue resending until the peer confirms.
      if(p.game.tick!==this.sentAt){
        this.sentAt=p.game.tick
        n.link.send(p.packet())
      }else if(!(this.a.tick%5))n.link.send(p.packet(),true)
      if(this.at===p.confirmed.tick&&this.localHash===null&&!p.confirmed.done){
        this.localHash=R.checksum(p.confirmed)
        this.send('check',this.localHash)
        this.verify()
      }
      if(n.desync)n.fail('desync')
      else if(n.finished&&n.endAgreed)n.finish()
      return true
    }
    items(){
      return [this.ready[this.n.side]?'Cancel resume':'Resume',...pages,'Button map','Leave room']
    }
    command(key,index){
      const a=this.a,n=this.n
      if(this.state==='countdown'||this.syncing)return true
      const back=key==='back'||key==='pause'
      if(!this.active){
        const pause=back||key==='guide'
        if(key==='leave')n.requestLeave()
        else if(key==='decline'&&this.pending||pause&&this.state==='sent'){
          this.dismiss()
          a.sound.play('back')
        }else if(pause){
          if(this.state==='asked')this.accept()
          else this.ask()
        }
        return true
      }
      if(a.screen!=='pause')return false
      if(this.offer)return true
      const mine=this.ready[n.side],items=this.items()
      if(key==='choice'&&uint(index)&&index<items.length)a.index=index
      if(back){a.index=0;this.vote();return true}
      if(key==='up'||key==='down'){
        if(!mine)a.index=(a.index+(key==='up'?-1:1)+items.length)%items.length
        a.sound.play('cursor')
      }
      if(key==='prompts'&&!mine)return false
      if(key==='guide'&&!mine){a.guide(0);return true}
      if(key==='ok'||key==='choice'){
        if(mine||a.index===0){a.index=0;this.vote()}
        else if(a.index<=3)a.guide(a.index-1)
        else if(a.index===4)a.command('prompts')
        else n.requestLeave()
      }
      return true
    }
  }
  R.Intermission=Intermission
})(globalThis.Riot)
