'use strict'
;((R)=>{
  const {fighters,stages,RoomLink,Rollback,checksum}=R
  const wrap=(i,n)=>(i+n)%n
  const uint=(n,max=0xffffffff)=>Number.isInteger(n)&&n>=0&&n<=max
  const now=()=>performance.now()
  const nextBout=n=>n%65535+1
  const roomOptions=[
    {key:'seconds',label:'Match time',values:[30,45,60,90,99,120,180,300,0],text:v=>v?v+' sec':'Unlimited'},
    {key:'meter',label:'Starting meter',values:[0,1,2,3,4,5],text:v=>v===1?'1 bar':v+' bars'},
    {key:'target',label:'Set length',values:[0,1,2,3,5,10],text:v=>v?'First to '+v:'Free play'}
  ]
  const defaultRules=Object.freeze({revision:0,seconds:99,meter:1,target:0})
  const sameRules=(a,b)=>roomOptions.every(o=>a[o.key]===b[o.key])
  function readRules(packet){
    if(!Array.isArray(packet)||packet.length!==4||!uint(packet[0]))return null
    const [revision,seconds,meter,target]=packet
    const rules={revision,seconds,meter,target}
    return roomOptions.every(o=>o.values.includes(rules[o.key]))?rules:null
  }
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
      this.card=new R.PlayerCard()
      this.door=new R.Door()
      this.names=['Player 1','Player 2']
      this.names[this.side]=this.card.name
      this.status=this.invite?'invited':'opening'
      this.wins=[0,0];this.bout=0
      this.ready=[false,false]
      this.ruleRow=0
      this.copiedUntil=0
      this.canShare=!!navigator.share
      a.mode=5;a.watching=false;a.demo=null;a.round=0;a.game=null
      a.online=this
      a.go('lobby')
      if(this.invite){
        // Reloading your own URL should open the host seat again. An
        // ordinary guest preview stays offline until Join is pressed.
        this.door.owns(this.invite).then(own=>{
          if(!own||a.online!==this||this.status!=='invited')return
          this.side=0;this.other=1;this.invite=null
          this.names=[this.card.name,'Player 2']
          this.open()
        }).catch(()=>{})
      }else{
        if(hash.startsWith('#join'))this.fail('invalid')
        else{setHash('#online');this.open()}
      }
    }
    open(){
      this.closeDialog()
      this.profile=null;this.renew=null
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
        dialog.oncancel=dialog.onsubmit=()=>this.a.sound.play('back')
        dialog.showModal()
        field.focus()
        field.select()
      }
    }
    closeDialog(){
      // Pairing, reconnects and saving a name also close native dialogs.
      // Only an explicit dismissal by the player should sound like Back.
      for(const id of ['#invite','#nickname']){
        const dialog=globalThis.document?.querySelector(id)
        if(dialog?.open)dialog.close()
      }
    }
    resetSession(){
      this.closeDialog();this.closeLeave()
      if(!this.side&&this.rival)this.previous=this.setComplete?null:
        {id:this.rival.id,wins:this.wins.slice(),revision:this.rules.revision}
      if(this.side)this.currentRules=null
      this.profile=null;this.renew=null;this.editing=null;this.pause=null
      this.net=null;this.offered=null;this.bout=0
      this.ready.fill(false);this.wins.fill(0)
      this.a.game=null;this.a.preview=null;this.a.selection=null
      this.a.promptReturn=null
      this.a.sound.cut()
      this.a.sound.music('title')
      this.a.go('lobby')
    }
    fail(reason){
      this.resetSession()
      if(!this.side&&reason==='left'&&this.link?.releaseSeat()){
        this.copiedUntil=0
        this.waiting(this.link.url)
        return
      }
      this.link?.close()
      this.status='error';this.error=reason;this.invitation=null
    }
    exit(){
      this.closeDialog()
      this.link?.send(['leave'])
      this.link?.close()
      this.a.online=null
      setHash('')
      this.a.side=0
      this.a.menu()
      this.a.sound.play('back')
    }
    get ping(){return this.link?.ping||0}
    get leaving(){return !!this.exitDialog}
    get copied(){return this.copiedUntil>now()}
    get canProfile(){return this.a.screen==='lobby'&&['invited','waiting','error'].includes(this.status)}
    get record(){return this.rival?this.card.score(this.rival.id,this.side):[0,0,0]}
    get rules(){return this.currentRules||defaultRules}
    get ruleStamp(){
      const {revision,seconds,meter,target}=this.rules
      return [revision,seconds,meter,target]
    }
    get setComplete(){return this.rules.target>0&&this.wins.some(n=>n>=this.rules.target)}
    get canEdit(){
      return !this.side&&!this.offered&&(this.status==='waiting'&&this.a.screen==='lobby'||
        this.status==='paired'&&this.a.screen==='room'&&!this.ready[0])
    }
    // Editing the invite updates the room immediately. Once paired, keep a
    // local draft until Apply, so browsing never withdraws a rival's vote.
    applyRules(next){
      if(!this.canEdit||sameRules(this.rules,next))return
      const allowed=readRules([this.rules.revision+1,next.seconds,next.meter,next.target])
      if(!allowed)return
      this.currentRules=allowed
      this.ready.fill(false)
      this.wins.fill(0)
      if(this.status==='paired')this.publish()
    }
    adjustRule(key,index,dx,dy){
      if(!this.canEdit)return
      if(dy)this.ruleRow=wrap(this.ruleRow+dy,roomOptions.length)
      if(key==='less'||key==='more'){
        if(!uint(index,roomOptions.length-1))return
        this.ruleRow=index
        dx=key==='less'?-1:1
      }
      if(dx){
        const row=roomOptions[this.ruleRow],values=row.values
        const next={...(this.editing||this.rules)}
        next[row.key]=values[wrap(values.indexOf(next[row.key])+dx,values.length)]
        if(this.editing)this.editing=next
        else this.applyRules(next)
      }
      if(dx||dy)this.a.sound.play('cursor')
    }
    get retry(){return !['invalid','expired','version','unsupported'].includes(this.error)}
    connected(){
      this.closeDialog()
      this.profile=null;this.renew=null;this.replaced=false;this.status='paired';this.invitation=null
      this.names[this.other]='Player '+(this.other+1)
      this.rival=null
      this.link.send(['profile',this.card.id,this.card.name])
      this.a.draft(this.side)
      this.publish()
    }
    team(side){
      const a=this.a
      return a.picks[side].map(id=>[id,fighters[id].assists.indexOf(a.assists[side][id])])
    }
    // Both players commit to the same fighters, assists, arena and rules.
    choices(){return JSON.stringify([this.a.arena,this.team(0),this.team(1),this.ruleStamp])}
    get rematch(){return this.a.screen==='result'}
    publish(){
      const data=['team',this.bout,this.rematch,this.a.arena,this.team(this.side),this.ready[this.side],this.ruleStamp]
      if(this.a.screen==='select'){
        // A tentative move belongs to the cursor, never to the committed
        // lineup. Clients that only know the cursor still see the fighter.
        data.push(this.a.selection.cursor[this.side])
        const pending=this.a.pending[this.side]
        if(pending)data.push(pending.slot)
      }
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
    message([type,n,x,y,z,w,stamp,cursor,slot]){
      const a=this.a,r=this.other
      if(type==='profile'&&this.status==='paired'&&this.bout===0&&!this.rival){
        const rival=R.PlayerCard.rival(n,x)
        if(!rival)return
        this.rival=rival;this.names[r]=rival.name
        this.card.refresh()
        if(!this.side){
          if(this.previous?.id===rival.id&&this.previous.revision===this.rules.revision)
            this.wins=this.previous.wins.slice()
          this.link.send(['score',...this.wins])
        }
      }else if(type==='score'&&this.side&&this.bout===0&&a.screen==='select'&&uint(n)&&uint(x)&&
        (!this.rules.target||Math.max(n,x)<this.rules.target)){
        this.wins=[n,x]
      }else if(type==='break'){
        this.pause?.receive(n,x,y,z)
      }else if(type==='cursor'&&n===this.bout&&a.screen==='select'){
        if(uint(x,fighters.length-1)&&!a.pending[r]&&!a.selection.full(r))a.selection.aim(r,x,false)
      }else if(type==='team'&&n===this.bout&&x===this.rematch&&!this.playing){
        if(!uint(y,stages.length-1)||!validTeam(z)||typeof w!=='boolean'||w&&z.length!==3)return
        const rules=readRules(stamp)
        if(!rules)return
        const current=rules.revision===this.rules.revision&&sameRules(rules,this.rules)
        if(!this.side&&!current&&rules.revision>=this.rules.revision)return
        if(cursor!==undefined&&!uint(cursor,fighters.length-1))return
        if(slot!==undefined&&(x||w||!uint(slot,2)||cursor===undefined||z.length===3||
          z.some(([id])=>id===cursor)))return
        if(this.rematch&&(!current||a.arena!==y||JSON.stringify(z)!==JSON.stringify(this.team(r))))return
        // Only P1 authors changes. An older guest packet can still carry a
        // legitimate team pick, but its ready vote belongs to the old rules.
        if(this.side&&!current){
          if(this.offered||rules.revision<=this.rules.revision)return
          this.currentRules=rules
          this.ready.fill(false)
          this.wins.fill(0)
          this.rulesNoticeUntil=now()+3600
          if(a.screen==='room')a.sound.play('cursor')
        }
        const before=a.picks[r].length
        if(this.side&&a.arena!==y){
          a.arena=y
          this.ready[this.side]=false
          if(a.screen==='room')a.sound.play('cursor')
        }
        a.assists[r]=fighters.map(f=>f.assist)
        a.picks[r]=z.map(([id,move])=>{
          a.assists[r][id]=fighters[id].assists[move]
          return id
        })
        this.ready[r]=w&&y===a.arena&&(current||this.side===1)
        if(a.selection&&!this.rematch){
          // Edit team returns both seats to the roster. The waiting
          // player keeps all their picks and can undo independently.
          const reopen=z.length<3&&a.screen!=='select'
          if(reopen){
            this.ready.fill(false)
            this.editing=null
            this.closeLeave()
            this.offered=null
            if(a.screen==='preview'){a.sound.cut();a.preview=null}
            a.selection.open()
          }
          if(a.screen==='select')a.selection.remote(r,before,cursor,slot)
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
    get playing(){return this.a.screen==='fight'||this.a.screen==='versus'||!!this.pause?.active}
    play(){
      const a=this.a,{n,seed,delay}=this.offered
      if(this.setComplete)this.wins.fill(0)
      this.bout=n;this.offered=null
      this.closeLeave();this.ready=[false,false]
      this.pause=new R.Intermission(this)
      this.mine=new Map();this.theirs=new Map()
      this.finished=false;this.endAgreed=false;this.desync=false
      const opts={p1:a.picks[0],p2:a.picks[1],stage:a.arena,assists:a.assists,seed,
        seconds:this.rules.seconds,startingMeter:this.rules.meter}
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
      return this.link?.interrupted||this.a.screen==='fight'&&!this.pause?.syncing&&now()-this.progressAt>440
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
      if(this.pause?.update())return a.screen!=='preview'
      p.reconcile()
      // The ahead browser occasionally waits a tick. An unfocused tab or
      // a slower GPU cannot let one player run a whole move ahead.
      if(p.lead>1.5&&a.tick>=this.yieldAt&&!p.blocked){
        p.lead-=1
        this.yieldAt=a.tick+6
      }else if(!p.blocked){
        p.advance(this.leaving?0:a.input.input(0))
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
      this.closeLeave();this.pause=null
      if(g.winner>=0)this.wins[g.winner]++
      if(this.rival)this.card.finish(this.rival,this.side,g.winner)
      this.ready=[false,false]
      a.go('result')
      const win=g.winner===this.side
      a.sound.music(win?'win':'loss')
      a.sound.play('result',{win,draw:g.winner===-1,local:false,
        id:g.winner<0?undefined:g.point(g.winner).id,side:g.winner})
    }
    returnToRoom(){
      if(this.setComplete)this.wins.fill(0)
      this.closeLeave()
      this.offered=null;this.ready=[false,false];this.net=null
      this.a.game=null;this.a.sound.cut()
      this.a.sound.music('menu')
      this.a.go('room')
    }
    select(){
      this.ready.fill(false)
      this.closeLeave()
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
      if(this.leaving||this.offered||this.pause?.syncing||this.pause?.state==='countdown')return
      if(this.pause?.pending)this.pause.dismiss()
      this.exitDialog={leave:false}
      globalThis.document?.body.classList.add('leaving')
      this.a.input?.reset()
      this.a.sound.play('deny')
    }
    closeLeave(){
      if(!this.leaving)return
      this.exitDialog=null
      globalThis.document?.body.classList.remove('leaving')
      this.a.input?.reset()
    }
    confirmLeave(key){
      if(!this.leaving)return
      if(key==='left'||key==='right'||key==='up'||key==='down'){
        this.exitDialog.leave=key==='right'||key==='down'
        this.a.sound.play('cursor')
      }else if(key==='quit'||key==='ok'&&this.exitDialog.leave){
        this.closeLeave()
        this.exit()
      }else if(['stay','ok','back','pause','leave'].includes(key)){
        this.closeLeave()
        this.a.sound.play('back')
      }
    }
    get lobbyAction(){
      if(this.status==='waiting')return this.copied?'Link copied!':'Copy invite link'
      if(this.status==='invited')return 'Join fight'
      if(this.status==='error')return this.retry?(this.invite?'Rejoin room':'Try again'):'Main menu'
      return null
    }
    resultItems(){
      const action=this.setComplete?'New set':'Rematch'
      return [this.ready[this.side]?'Cancel '+action.toLowerCase():action,'Back to room','Leave room']
    }
    command(key,index){
      const a=this.a,s=this.side,list=a.picks?.[s]
      const dx=key==='left'?-1:key==='right'?1:0,dy=key==='up'?-1:key==='down'?1:0
      const back=key==='back',ok=key==='ok'||key==='choice'
      if(a.screen==='lobby'){
        if(this.playerMenu?.(key,index,dx,dy))return true
        if(back||ok&&this.status==='error'&&!this.retry)this.exit()
        else if((ok||key==='share')&&this.status==='waiting')this.copy(key==='share')
        else if(this.status==='waiting')this.adjustRule(key,index,dx,dy)
        else if(ok&&(this.status==='invited'||this.status==='error'))this.open()
        return true
      }
      if(this.leaving){this.confirmLeave(key);return true}
      if(this.playing)return this.pause?.command(key,index)??true
      if(this.offered)return true
      if(a.screen==='guide'||a.screen==='preview')return false
      if(a.screen==='room'&&this.canEdit){
        if(this.editing){
          if(ok||back){
            if(ok)this.applyRules(this.editing)
            this.editing=null
            a.sound.play(ok?'select':'back')
          }else this.adjustRule(key,index,dx,dy)
          return true
        }
        if(key==='rules'){
          this.closeLeave()
          this.ruleRow=0;this.editing={...this.rules}
          a.sound.play('select')
          return true
        }
      }
      if(key==='choice'){
        if(!uint(index,this.rematch?2:1))return true
        a.index=index
      }
      if(this.rematch){
        if(dx||dy){a.index=wrap(a.index+dx+dy,3);a.sound.play('cursor')}
        if(ok&&a.index===0)this.toggle()
        else if(back||ok&&a.index===1){
          this.link.send(['room',this.bout])
          this.returnToRoom()
          a.sound.play('back')
        }else if(ok&&a.index===2)this.requestLeave()
        return true
      }
      if(a.screen==='room'){
        if(this.ready[s]){
          if(back||ok)this.toggle()
          return true
        }
        if(back){this.requestLeave();return true}
        this.closeLeave()
        if(key==='guide'){a.guide(0);return true}
        if(dx&&!s){
          a.arena=wrap(a.arena+dx,stages.length)
          this.ready[1]=false
          a.sound.play('cursor')
          this.publish()
        }
        if(dy){a.index=wrap(a.index+dy,2);a.sound.play('cursor')}
        if(list.length<3)a.index=0
        if(ok&&a.index===0)this.toggle()
        else if(ok&&a.index===1)this.select()
      }
      return true
    }
  }
  Object.assign(R,{Online,validTeam,roomOptions})
})(globalThis.Riot)
