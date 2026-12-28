'use strict'
;((R)=>{
  const key='riot.player.1'
  const validID=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)
  const tally=n=>Number.isSafeInteger(n)&&n>=0&&n<100000000
  const validRecord=r=>validID(r?.id)&&r.name&&playerName(r.name)===r.name&&
    [r.w,r.l,r.d].every(tally)&&Number.isSafeInteger(r.at)&&r.at>=0
  const randomID=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  // Names are display text, never lookup keys or HTML. Strip directional
  // overrides and control characters and bound both glyph and packet size.
  function playerName(str){
    if(typeof str!=='string')return ''
    const plain=str.slice(0,80).normalize('NFKC').replace(/[\p{C}]/gu,'').replace(/\s+/g,' ').trim()
    return Array.from(plain).slice(0,14).join('').trim()
  }
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(key))
      if(validID(data?.id)&&playerName(data.name)&&Array.isArray(data.rivals))
        return {id:data.id,name:playerName(data.name),rivals:data.rivals.filter(validRecord)}
    }catch{}
  }
  // A stable browser ID distinguishes friends even when two people choose
  // the same name. Save only completed, mutually confirmed fights. Reversing
  // seats doesn't split the history. No link or invite credentials go here.
  let memory
  class PlayerCard{
    constructor(){
      let data=read()||memory
      if(!data){
        const id=randomID()
        data={id,name:'Player '+id.slice(-4).toUpperCase(),rivals:[]}
      }
      this.data=data
      this.save()
    }
    get name(){return this.data.name}
    get id(){return this.data.id}
    get rivals(){return this.data.rivals}
    refresh(){
      const newer=read()
      if(newer?.id===this.id)this.data=newer
    }
    save(){
      memory=this.data
      try{localStorage.setItem(key,JSON.stringify(this.data));this.saved=true}
      catch{this.saved=false}
    }
    rename(name){
      const text=playerName(name)
      if(!text)return false
      this.refresh()
      this.data.name=text
      this.save()
      return true
    }
    static rival(id,name){
      if(validID(id)&&name&&playerName(name)===name)return {id,name}
    }
    score(id,side){
      const r=this.rivals.find(o=>o.id===id)
      return !r?[0,0,0]:side?[r.l,r.w,r.d]:[r.w,r.l,r.d]
    }
    finish(opponent,side,result){
      if(!PlayerCard.rival(opponent?.id,opponent?.name)||![0,1].includes(side)||![-1,0,1].includes(result))return
      this.refresh()
      const [w,l,d]=this.score(opponent.id,0)
      const row={id:opponent.id,name:opponent.name,w:w+Number(side===result),l:l+Number(1-side===result),
        d:d+Number(result===-1),at:Date.now()}
      this.data.rivals=[row,...this.rivals.filter(r=>r.id!==row.id)]
      this.save()
    }
  }
  Object.assign(R,{PlayerCard,playerName})
})(globalThis.Riot)
