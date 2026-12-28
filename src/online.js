'use strict'
;((R)=>{
  const {fighters,stages,RoomLink,Rollback,checksum}=R
  const wrap=(i,n)=>(i+n)%n
  const uint=(n,max=0xffffffff)=>Number.isInteger(n)&&n>=0&&n<=max
  const now=()=>performance.now()
  const nextBout=n=>n%65535+1
  function validTeam(team){
    const seen=new Set()
    if(!Array.isArray(team)||team.length>3)return false
    for(const pair of team){
      if(!Array.isArray(pair)||pair.length!==2)return false
      const [id,slot]=pair
      if(!uint(id,fighters.length-1)||!uint(slot,2)||seen.has(id))return false
      seen.add(id)
    }
    return true
  }
  function setHash(hash){
    try{history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
  }

  class Online{
    constructor(a,hash){
      this.a=a
      this.invite=R.parseInvite(hash)
      this.side=this.invite?1:0
      this.other=1-this.side
      this.status=this.invite?'invited':'opening'
      this.wins=[0,0];this.bout=0
      this.ready=[false,false]
      this.copiedUntil=this.leaveUntil=0
      this.canShare=!!navigator.share
      a.mode=5;a.watching=false;a.demo=null;a.round=0;a.game=null
      a.online=this
      a.go('lobby')
      if(!this.invite){
        if(hash.startsWith('#join'))this.fail('invalid')
        else{setHash('#online');this.open()}
      }
    }
    open(){
      this.error=null;this.status='opening';this.invitation=null
      this.link=new RoomLink(this,this.invite)
      this.link.open()
    }
    waiting(url){
      this.invitation=url
      this.status='waiting'
      // The address bar is a second way to share a room on the public site.
      if(location.origin===new URL(url).origin)setHash(new URL(url).hash)
    }
    async copy(share=false){
      const url=this.invitation
      if(!url)return
      if(share&&navigator.share){
        try{await navigator.share({title:'Rift Riot',text:'Join my fight in Rift Riot',url});return}
        catch(e){if(e.name==='AbortError')return}
      }
      try{
        await navigator.clipboard.writeText(url)
        this.copiedUntil=now()+3200
        this.a.sound.play('pick',{id:0,size:1,side:0})
      }catch{
        // File origins, privacy settings and a gamepad press can all deny
        // clipboard access. Offer a real selectable link instead.
        if(this.a.online!==this||this.status!=='waiting')return
        const dialog=document.querySelector('#invite')
        const field=dialog.querySelector('input')
        field.value=url
        dialog.showModal()
        field.focus()
        field.select()
      }
    }
    closeDialog(){
      const dialog=document.querySelector('#invite')
      if(dialog?.open)dialog.close()
    }
    fail(reason){
      this.closeDialog()
      this.link?.close()
      this.leaveUntil=0
      this.status='error';this.error=reason;this.offered=null
      this.net=null;this.invitation=null
      this.a.game=null
      this.a.sound.cut()
      this.a.sound.music('title')
      this.a.go('lobby')
    }
    exit(){
      this.closeDialog()
      this.link?.send(['leave'])
      this.link?.close()
      this.a.online=null
      setHash('')
      this.a.side=0
      this.a.menu()
    }
    get ping(){return this.link?.ping||0}
    get leaving(){return this.leaveUntil>now()}
    get copied(){return this.copiedUntil>now()}
    get retry(){return !['left','full','invalid','expired','version','unsupported','desync'].includes(this.error)}
    connected(){
      this.closeDialog()
      this.status='paired';this.invitation=null
      this.a.draft(this.side)
      this.publish()
    }
    team(side){
      const a=this.a
      return a.picks[side].map(id=>[id,fighters[id].assists.indexOf(a.assists[side][id])])
    }
    // Both players commit to the same ordered fighters, assists and arena.
    choices(){return JSON.stringify([this.a.arena,this.team(0),this.team(1)])}
    get rematch(){return this.a.screen==='result'}
    publish(){
      const data=['team',this.bout,this.rematch,this.a.arena,this.team(this.side),this.ready[this.side]]
      if(this.a.screen==='select')data.push(this.a.selection.cursor[this.side])
      this.link.send(data)
      this.offer()
    }
    hover(id){
      // The reliable channel orders cursor movement with locks and undos.
      // Send once per tile change, never once per rendered frame.
      this.link.send(['cursor',this.bout,id])
    }
    offer(){
      if(this.side||!this.ready.every(Boolean)||this.offered)return
      const seed=crypto.getRandomValues(new Uint32Array(1))[0]
      // A little fixed input delay smooths jitter. Use rollback for the
      // rest of the round trip instead of making both players wait for it.
      const delay=Math.min(4,1+Math.floor(this.ping/70))
      const n=nextBout(this.bout)
      this.offered={n,seed,delay,at:now()}
      this.link.send(['offer',n,seed,delay,this.choices(),this.rematch])
    }
    message([type,n,x,y,z,w,cursor]){
      const a=this.a,r=this.other
      if(type==='cursor'&&n===this.bout&&a.screen==='select'){
        if(uint(x,fighters.length-1)&&!a.selection.full(r))a.selection.aim(r,x,false)
      }else if(type==='team'&&n===this.bout&&x===this.rematch&&!this.playing){
        if(!uint(y,stages.length-1)||!validTeam(z)||typeof w!=='boolean'||w&&z.length!==3)return
        if(cursor!==undefined&&!uint(cursor,fighters.length-1))return
        if(this.rematch&&(a.arena!==y||JSON.stringify(z)!==JSON.stringify(this.team(r))))return
        const before=a.picks[r].length
        if(this.side&&a.arena!==y){
          a.arena=y
          this.ready[this.side]=false
          if(a.screen==='room')a.sound.play('cursor')
        }
        a.picks[r]=z.map(([id,slot])=>{
          a.assists[r][id]=fighters[id].assists[slot]
          return id
        })
        this.ready[r]=w&&y===a.arena
        if(a.selection&&!this.rematch){
          // Edit team returns both seats to the roster. The waiting
          // player keeps all their picks and can undo independently.
          const reopen=z.length<3&&a.screen!=='select'
          if(reopen){
            this.ready.fill(false)
            this.leaveUntil=0
            this.offered=null
            if(a.screen==='preview'){a.sound.cut();a.preview=null}
            a.selection.open()
          }
          if(a.screen==='select')a.selection.remote(r,before,cursor)
          if(reopen)this.publish()
        }
        this.offer()
      }else if(type==='offer'&&this.side&&n===nextBout(this.bout)&&!this.playing&&!this.offered){
        if(!this.ready.every(Boolean)||z!==this.choices()||w!==this.rematch||!uint(x)||!uint(y,4)||!y){
          this.link.send(['decline',n]);this.publish();return
        }
        this.offered={n,seed:x,delay:y,at:now()}
        this.link.send(['accept',n])
      }else if(type==='decline'&&!this.side&&this.offered&&this.offered.n===n){
        this.offered=null
        this.ready[r]=false
      }else if(type==='accept'&&!this.side&&this.offered&&this.offered.n===n){
        this.link.send(['start',n])
        this.play()
      }else if(type==='start'&&this.side&&this.offered&&this.offered.n===n){
        this.play()
      }else if(type==='room'&&n===this.bout&&this.rematch){
        this.returnToRoom()
      }else if(type==='check'&&n===this.bout&&this.playing&&uint(x)&&uint(y)&&typeof z==='boolean'){
        if(x<=this.net.sent+16&&(x%120===0||z)){
          this.check(x,y,z,true)
          // A hidden tab may get the final check, a room return and an
          // edit in order before it renders again. Commit an agreed result
          // here when the remote check comes last. The opposite order is
          // handled by update() after the local simulation catches up.
          if(z)this.finish()
        }
      }
    }
    get playing(){return this.a.screen==='fight'||this.a.screen==='versus'}
    play(){
      const a=this.a,{n,seed,delay}=this.offered
      this.bout=n;this.offered=null
      this.leaveUntil=0;this.ready=[false,false]
      this.mine=new Map();this.theirs=new Map()
      this.finished=false;this.endAgreed=false;this.desync=false
      const opts={p1:a.picks[0],p2:a.picks[1],stage:a.arena,assists:a.assists,seed}
      this.net=new Rollback(opts,this.side,n,delay,g=>{
        a.discover(g)
        a.input.haptics.fight(g.sounds,a.lowFX)
        for(const cue of g.sounds)a.sound.play(cue)
        if(g.tick%120===0||g.done){
          const hash=checksum(g)
          if(g.done){
            this.finished=true
            this.link.send(this.net.packet())
          }
          this.link.send(['check',n,g.tick,hash,g.done])
          this.check(g.tick,hash,g.done,false)
        }
      })
      a.game=this.net.game
      a.sound.cut()
      a.sound.music(a.arena)
      a.go('versus')
      a.faceOff()
      this.startAt=now()+1500-(this.side?Math.min(200,this.ping/2):0)
      this.progressAt=this.startAt
      this.yieldAt=0
    }
    check(tick,hash,end,remote){
      const sent=remote?this.theirs:this.mine,received=remote?this.mine:this.theirs
      if(!received.has(tick)){
        if(sent.size>=6){this.desync=true;return}
        sent.set(tick,{hash,end})
        return
      }
      const other=received.get(tick)
      received.delete(tick)
      if(hash!==other.hash||end!==other.end)this.desync=true
      else if(end)this.endAgreed=true
    }
    inputs(packet){
      if(!this.playing||!this.net)return
      const before=this.net.received
      if(this.net.receive(packet)&&this.net.received>before)this.progressAt=now()
    }
    get stalled(){
      return this.link?.interrupted||this.a.screen==='fight'&&now()-this.progressAt>440
    }
    update(){
      this.link?.update()
      if(this.offered&&now()-this.offered.at>14000)this.fail('network')
      if(!this.playing)return false
      const a=this.a,p=this.net
      if(a.screen==='versus'){
        if(now()<this.startAt)return true
        a.go('fight')
      }
      p.reconcile()
      // The ahead browser occasionally waits a tick. An unfocused tab or
      // a slower GPU cannot let one player run a whole move ahead.
      if(p.lead>1.5&&a.tick>=this.yieldAt&&!p.blocked){
        p.lead-=1
        this.yieldAt=a.tick+6
      }else if(!p.blocked){
        p.advance(a.input.input(0))
        this.link.send(p.packet(),true)
      }else if(!(a.tick%5))this.link.send(p.packet(),true)
      a.game=p.game
      a.game.scene.discoveredAt=p.confirmed.scene.discoveredAt
      if(this.desync)this.fail('desync')
      else if(this.finished&&this.endAgreed)this.finish()
      else if(now()-this.progressAt>20000)this.fail('timeout')
      return true
    }
    finish(){
      if(!this.playing||this.desync||!this.finished||!this.endAgreed||!this.net.confirmed.done)return
      const a=this.a,g=a.game=this.net.confirmed
      this.leaveUntil=0
      if(g.winner>=0)this.wins[g.winner]++
      this.ready=[false,false]
      a.go('result')
      const win=g.winner===this.side
      a.sound.music(win?'win':'loss')
      a.sound.play('result',{win,draw:g.winner===-1,local:false,
        id:g.winner<0?undefined:g.point(g.winner).id,side:g.winner})
    }
    returnToRoom(){
      this.offered=null;this.ready=[false,false];this.net=null
      this.a.game=null;this.a.sound.cut()
      this.a.sound.music('menu')
      this.a.go('room')
    }
    select(){
      this.ready.fill(false)
      this.leaveUntil=0
      this.a.selection.edit(this.side)
    }
    toggle(){
      if(this.a.picks[this.side].length!==3){this.select();return}
      this.ready[this.side]=!this.ready[this.side]
      this.a.index=0
      this.a.sound.play(this.ready[this.side]?'select':'back')
      this.publish()
    }
    requestLeave(){
      if(this.leaving)this.exit()
      else{this.leaveUntil=now()+3000;this.a.sound.play('deny')}
    }
    get lobbyAction(){
      if(this.status==='waiting')return this.copied?'Link copied!':'Copy invite link'
      if(this.status==='invited')return 'Join fight'
      if(this.status==='error')return this.retry?'Try again':'Main menu'
      return null
    }
    resultItems(){
      return [this.ready[this.side]?'Cancel rematch':'Rematch','Back to room','Leave room']
    }
    command(key,index){
      const a=this.a,s=this.side,list=a.picks?.[s]
      const dx=key==='left'?-1:key==='right'?1:0,dy=key==='up'?-1:key==='down'?1:0
      const back=key==='back',ok=key==='ok'||key==='choice'
      if(a.screen==='lobby'){
        if(back||ok&&this.status==='error'&&!this.retry)this.exit()
        else if((ok||key==='share')&&this.status==='waiting')this.copy(key==='share')
        else if(ok&&(this.status==='invited'||this.status==='error'))this.open()
        return true
      }
      if(this.playing){
        if(back||key==='pause')this.requestLeave()
        return true
      }
      if(this.offered)return true
      if(a.screen==='guide'||a.screen==='preview')return false
      if(a.screen==='assists'){
        if(back||ok||key==='assists'){this.publish();a.go('room');return true}
        if(dy)a.index=3*s+wrap(a.index+dy,3)
        if(key==='loadout'&&Math.floor(index/9)===s)a.index=Math.floor(index/3)
        if(key==='random')a.assists[s]=fighters.map(f=>f.assist)
        if(dx||key==='loadout'){
          const id=list[a.index%3],f=fighters[id],old=f.assists.indexOf(a.assists[s][id])
          a.assists[s][id]=f.assists[dx?wrap(old+dx,3):index%3]
          a.sound.play('pick',{size:2})
        }
        if(dy)a.sound.play('cursor')
        return true
      }
      if(key==='choice')a.index=index
      if(this.rematch){
        if(dx||dy){a.index=wrap(a.index+dx+dy,3);a.sound.play('cursor')}
        if(ok&&a.index===0)this.toggle()
        else if(back||ok&&a.index===1){
          this.link.send(['room',this.bout])
          this.returnToRoom()
        }else if(ok&&a.index===2)this.exit()
        return true
      }
      if(a.screen==='room'){
        if(this.ready[s]){
          if(back||ok)this.toggle()
          return true
        }
        if(back){this.requestLeave();return true}
        this.leaveUntil=0
        if(key==='guide'){a.guide(0);return true}
        if(dx&&!s){
          a.arena=wrap(a.arena+dx,stages.length)
          this.ready[1]=false
          a.sound.play('cursor')
          this.publish()
        }
        if(dy){a.index=wrap(a.index+dy,3);a.sound.play('cursor')}
        if(list.length<3)a.index=0
        if(ok&&a.index===0)this.toggle()
        else if(ok&&a.index===1)this.select()
        else if((ok&&a.index===2)||key==='assists'||key==='random'){
          if(list.length===3)a.go('assists',3*s)
          else a.sound.play('deny')
        }
      }
      return true
    }
  }
  Object.assign(R,{Online,validTeam})
})(globalThis.Riot)
