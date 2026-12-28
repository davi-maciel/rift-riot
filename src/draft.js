'use strict'
;((R)=>{
  const {fighters}=R
  const wrap=(n,k)=>(n+k)%k
  const valid=id=>Number.isInteger(id)&&id>=0&&id<fighters.length
  const pan=side=>side?.56:-.56

  // P1 and P2 always occupy the same seats, including on the guest's screen.
  // A click can change which local seat owns the mouse. It never reassigns
  // a keyboard or a controller, or changes who owns a network message.
  class TeamSelect{
    constructor(a){
      this.a=a
      this.cursor=[0,4]
      this.pointer=a.side
      this.moves=[false,false]
      this.moved=[-100,-100]
      this.picked=[-100,-100]
      this.denied=[-100,-100]
      this.finishAt=null
      this.leaveAt=0
    }
    full(side){return this.a.picks[side].length===3}
    get complete(){return this.full(0)&&this.full(1)}
    get exiting(){return this.leaveAt>this.a.tick}
    step(){
      if(this.finishAt===null||this.a.tick<this.finishAt||!this.complete)return
      this.finishAt=null
      if(this.a.online)this.a.go('room')
      else this.a.go('stage',this.a.arena)
    }
    // Come back from arena select / Edit team. Keep both lineups and
    // release only the requesting player's last pick.
    edit(side){
      this.open()
      this.pointer=side
      if(this.full(side))this.undo(side)
    }
    open(){
      this.finishAt=null;this.leaveAt=0
      this.moves.fill(false)
      this.a.go('select',this.cursor[this.a.side])
    }
    aim(side,id,send=true){
      if(!valid(id)||this.cursor[side]===id)return
      const a=this.a
      this.cursor[side]=id
      this.moved[side]=a.tick
      this.denied[side]=-100
      if(side===a.side&&a.screen==='select')a.index=id
      if(send){
        a.sound.play('cursor',{pan:pan(side)})
        a.online?.hover(id)
      }
    }
    changed(side,before){
      const a=this.a,list=a.picks[side]
      this.denied[side]=-100
      if(list.length>before){
        this.picked[side]=a.tick
        // The remote lock gets a stereo cue, leaving the local voice clear.
        const local=!a.online||a.side===side
        a.sound.play('pick',{id:local?list[before]:undefined,size:list.length,side,pan:pan(side)})
      }else{
        this.picked[side]=-100
        a.sound.play('back',{pan:pan(side)})
      }
      if(this.full(side)){
        this.moves[side]=false
        if(!a.online&&this.pointer===side&&!this.full(1-side))this.pointer=1-side
      }
      // Leave the last choice visible for a moment. Undo cancels the
      // handoff, even when a late message brings the other player back.
      this.finishAt=this.complete?a.tick+36:null
    }
    remote(side,before,id){
      const list=this.a.picks[side]
      if(!valid(id)){
        // A compatible older client sends confirmed slots only.
        id=list.length===3?list[2]:this.cursor[side]
        while(list.length<3&&list.includes(id))id=wrap(id+1,fighters.length)
      }
      this.aim(side,id,false)
      if(list.length!==before)this.changed(side,before)
    }
    undo(side){
      const list=this.a.picks[side],before=list.length
      if(!before)return
      this.aim(side,list.pop(),false)
      this.changed(side,before)
      this.a.online?.publish()
    }
    pick(side,fill){
      const list=this.a.picks[side],before=list.length
      if(this.full(side))return
      const id=this.cursor[side]
      if(fill){
        const pool=fighters.map(f=>f.id).filter(k=>!list.includes(k))
        while(list.length<3)list.push(...pool.splice(Math.floor(Math.random()*pool.length),1))
        this.aim(side,list[2],false)
      }else{
        if(list.includes(id)){
          this.denied[side]=this.a.tick
          this.a.sound.play('deny',{pan:pan(side)})
          this.a.online?.hover(id)
          return
        }
        list.push(id)
        if(list.length<3){
          let next=id
          while(list.includes(next))next=wrap(next+1,fighters.length)
          this.aim(side,next,false)
        }
      }
      this.changed(side,before)
      this.a.online?.publish()
    }
    leave(){
      const a=this.a
      if(a.online){a.online.requestLeave();return}
      if(this.exiting||!a.picks.some(list=>list.length)){a.menu();return}
      this.leaveAt=a.tick+180
      a.sound.play('deny')
    }
    command(key,index,seat){
      const a=this.a,side=a.online?a.side:seat??this.pointer
      if(a.screen!=='select'||(side!==0&&side!==1))return
      if(key==='leave'){this.leave();return}
      if(key==='back'&&!this.moves[side]&&!a.picks[side].length){
        if(a.online||!a.picks[1-side].length||this.exiting||index==='escape')this.leave()
        else a.sound.play('deny',{pan:pan(side)})
        return
      }
      if(key!=='hover'){
        this.leaveAt=0
        if(a.online)a.online.leaveUntil=0
      }
      if(key==='focus'){
        if(!a.online)this.pointer=side
        return
      }
      if(key==='guide'||key==='back'&&this.moves[side]){
        this.moves[side]=!this.moves[side]
        a.sound.play(this.moves[side]?'select':'back',{pan:pan(side)})
        return
      }
      if(key==='back'||key==='undo'){this.undo(side);return}
      if(this.full(side))return
      if(key==='random'||key==='ok'||key==='pick'){
        if(key==='pick'){
          if(!valid(index))return
          this.aim(side,index,false)
        }
        this.pick(side,key==='random')
        return
      }
      const i=this.cursor[side]
      if(key==='left'||key==='right')this.aim(side,(i&4)+wrap(i%4+(key==='left'?-1:1),4))
      if(key==='up'||key==='down')this.aim(side,i^4)
      if(key==='hover')this.aim(side,index)
    }
  }
  R.TeamSelect=TeamSelect
})(globalThis.Riot)
