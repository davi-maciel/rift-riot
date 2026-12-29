'use strict'
;((R)=>{
  const {B,ink,aqua,cream,pink,gold,teams,Screens,playerName}=R
  const wrap=(i,n)=>(i+n)%n
  const pageSize=6
  const letters=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_- .')
  const pages=card=>Math.max(1,Math.ceil(card.rivals.length/pageSize))
  Object.assign(R.Online.prototype,{
    editName(){
      const dialog=document.querySelector('#nickname')
      const field=dialog.querySelector('input'),keys=dialog.querySelector('#letters')
      const save=dialog.querySelector('button[value="save"]')
      const count=()=>{
        field.value=Array.from(field.value).slice(0,14).join('')
        dialog.querySelector('output').textContent=Array.from(field.value).length+' / 14'
        save.disabled=!playerName(field.value)
      }
      field.value=this.card.name
      const cancel=dialog.querySelector('button[value="cancel"]')
      dialog.oncancel=()=>this.a.sound.play('back')
      cancel.onclick=()=>{dialog.close();this.a.sound.play('back')}
      field.oninput=e=>{if(!e.isComposing)count()}
      field.oncompositionend=count
      count()
      dialog.querySelector('form').onsubmit=e=>{
        e.preventDefault()
        if(!this.card.rename(field.value))return
        this.names[this.side]=this.card.name
        this.a.sound.play('select')
        this.closeDialog()
      }
      // A controller user can enter a complete name without a keyboard.
      // A native field still supports IMEs, paste and mobile keyboards.
      keys.replaceChildren()
      keys.hidden=!R.isPad(this.a.input.last)
      let focus=0
      const insert=ch=>{
        const start=field.selectionStart,end=field.selectionEnd
        const before=field.value.slice(0,start),after=field.value.slice(end)
        const left=ch===null&&start===end?Array.from(before).slice(0,-1).join(''):before+(ch||'')
        field.value=left+after;count()
        field.focus();field.setSelectionRange(left.length,left.length)
      }
      for(const [i,ch] of letters.entries()){
        const b=document.createElement('button')
        b.type='button';b.textContent=ch===' '?'␣':ch
        b.onclick=()=>insert(ch)
        if(i===0)b.className='on'
        keys.append(b)
      }
      const msg=document.createElement('small')
      keys.append(msg)
      const labels=()=>{msg.textContent=this.a.input.last==='ps4'?
        'D-pad   Move     ×   Type     □   Delete     Options   Save     ○   Cancel':
        'D-pad   Move     A   Type     X   Delete     Menu   Save     B   Cancel'}
      labels()
      this.namePad=press=>{
        keys.hidden=false;labels()
        if(press&B.hk)cancel.click()
        else if(press&32768)save.click()
        else if(press&B.lk)insert(letters[focus])
        else if(press&B.lp)insert(null)
        else{
          keys.children[focus].className=''
          const y=wrap(Math.floor(focus/10)+(press&B.up?-1:press&B.down?1:0),4)
          const x=wrap(focus%10+(press&B.left?-1:press&B.right?1:0),10)
          focus=y*10+x
          keys.children[focus].className='on'
        }
      }
      dialog.onclose=()=>{this.namePad=null}
      dialog.showModal();field.focus();field.select()
    },
    async replaceLink(){
      if(!this.canEdit||!this.renew?.yes)return
      const link=this.link
      this.link=null;this.profile=null;this.renew=null
      this.status='opening';this.invitation=null;this.copiedUntil=0
      try{history.replaceState(null,'',location.href.split('#')[0]+'#online')}catch{}
      link.close()
      try{await this.door.rotate()}
      catch(e){if(this.a.online===this)this.fail(e.code==='already-hosting'?e.code:'storage');return}
      if(this.a.online!==this)return
      this.rival=null;this.previous=null;this.replaced=true
      this.open()
    },
    playerMenu(key,index,dx,dy){
      if(!this.profile){
        if((key==='random'||key==='profile')&&this.canProfile){
          this.card.refresh()
          this.profile={index:0,page:0}
          this.a.sound.play('select')
          return true
        }
        return false
      }
      const p=this.profile
      if(key==='card'&&[0,1,2].includes(index))p.index=index
      const choose=key==='ok'||key==='card'
      if(this.renew){
        if(dx||dy)this.renew.yes=dx+dy>0
        else if(key==='replace'||key==='ok'&&this.renew.yes){
          this.renew.yes=true
          this.replaceLink()
        }else if(['back','stay','ok','random'].includes(key)){
          this.renew=null
          this.a.sound.play('back')
        }
      }else if(key==='back'||key==='random'||choose&&p.index===1){
        this.profile=null;this.a.sound.play('back')
      }else if(dx||key==='next'||key==='prev'){
        p.page=wrap(p.page+(dx|| (key==='next'?1:-1)),pages(this.card))
        this.a.sound.play('cursor')
      }else if(dy){
        p.index=wrap(p.index+dy,this.canEdit?3:2)
        this.a.sound.play('cursor')
      }else if(choose){
        if(p.index===0)this.editName()
        else if(this.canEdit&&p.index===2)this.renew={yes:false}
      }
      return true
    }
  })

  Object.assign(Screens.prototype,{
    namePlate(a,s){
      const n=a.online,left=s?494:9,col=teams[s],mine=n.side===s,me=mine&&n.canProfile
      const name=mine?n.card?.name||n.names?.[s]||'Player '+(s+1):n.editing?n.names?.[s]:null
      this.bar(left,252,132,me?71:50,ink+'f2',8)
      this.bar(left+3,251,132,2,col,1)
      this.big('P'+(s+1),left+15,264,12.3,col)
      this.label(mine?'You':s?'Guest':'Host',left+40,264,9.5,col)
      this.big(name||(s?'Open seat':'Your rival'),left+12,284,16.5,cream,'left',0,117)
      if(me){
        this.bar(left+3,298,127,22,col,6)
        if(this.scheme!=='touch')this.glyph(R.binding('R',this.scheme),left+24,309,14)
        this.big('Player card',left+(this.scheme==='touch'?70:81),309,11.5,ink,'center')
        this.zone(left,248,140,80,'profile')
      }
    },
    playerCard(a){
      const n=a.online,card=n.card,p=n.profile,pagesN=pages(card),accent=teams[n.side]
      this.rect(0,0,640,332,ink+'6a')
      this.bar(439,10,213,29,ink+'dc',6)
      this.header('Player card',card.saved?'Saved on this browser':'Temporary profile')
      const [w,l,d]=card.rivals.reduce(([w,l,d],r)=>[w+r.w,l+r.l,d+r.d],[0,0,0])
      const c=this.c
      this.bar(25,59,211,243,ink+'ee',24)
      c.save()
      this.bar(35,59,201,99,ink,17);c.clip()
      this.face(n.side,20,31,245,202)
      this.rect(32,88,221,74,this.grad(0,88,0,162,ink+'00',ink+'f7'))
      c.restore()
      this.bar(35,157,199,3,accent,2)
      this.big(card.name,54,135,24,cream,'left',4,174)
      this.label('Your record',51,176,9.5,accent)
      this.label(w+' W    '+l+' L    '+d+' D',225,176,10.5,cream,'right',104)
      const items=['Edit name','Back to room']
      if(n.canEdit)items.push('Replace invite link')
      for(const [i,item] of items.entries()){
        const on=i===p.index,x=38-i*3+(on?3:0),y=196+i*33
        this.bar(x,y,184,27,on?gold:'#272753',8)
        if(on)this.poly([x+10,y+7,x+18,y+13,x+10,y+20],ink)
        this.big(item,x+24,y+14,13.9,on?ink:cream)
        this.zone(x,y-2,191,31,'card',i)
      }
      this.bar(265,58,332,249,ink+'ec',14)
      this.bar(275,58,332,32,accent,7)
      this.big('Head to head',295,74,18,ink)
      this.label('Your results',591,74,10,ink,'right')
      if(card.rivals.length){
        for(const [i,label] of ['Rival','Wins','Losses','Draws'].entries())
          this.label(label,[295,457,515,572][i],106,9.7,accent,i?'center':'left')
        card.rivals.slice(p.page*pageSize,p.page*pageSize+pageSize).forEach((row,i)=>{
          const y=130+i*26
          this.bar(282-i,y-12,306,23,i%2?'#171639':'#27255c',4)
          this.big(row.name,292-i,y,13.4,cream,'left',0,131)
          this.label(row.w,457,y,12,gold,'center',44)
          this.label(row.l,515,y,12,cream,'center',44)
          this.label(row.d,572,y,12,'#b7cafa','center',44)
        })
        if(pagesN>1){
          this.label(p.page+1+'    /    '+pagesN,435,286,10,cream,'center')
          for(const d of [-1,1]){
            const x=435+d*56
            this.poly([x-d*3,280,x+d*3,286,x-d*3,292],gold,3)
            this.zone(x-20,271,40,30,d<0?'prev':'next')
          }
        }else this.label(w+l+d+'   '+(w+l+d===1?'fight':'fights'),435,286,10.2,cream,'center')
      }else{
        this.big('VS',427,157,40,gold,'center',4)
        this.big('Your first rivalry starts here',435,207,16,cream,'center',0,289)
        this.text('Finish a fight to see the score against your friend.',435,231,13,'#c4d2ff','center','Condensed',0,0,286)
      }
      this.text(card.saved?'Names and records are saved in this browser.':'Storage is blocked. Your record lasts until you close or reload this tab.',
        320,319,11.8,cream,'center','Condensed')
      if(n.renew){
        this.zones.length=0
        this.rect(0,0,640,332,ink+'db')
        this.bar(130,93,363,159,ink,14)
        this.big('Replace invite link?',320,124,26,cream,'center')
        this.text('Your old link will stop working for everyone.',320,153,14,cream,'center','Condensed')
        this.text('Your name and match record will stay the same.',320,170,13,aqua,'center','Condensed')
        for(let i=0;i<2;i++){
          const x=160+i*163,active=n.renew.yes===!!i
          this.bar(x,194,147,34,active?(i?pink:gold):'#312f68',8)
          this.big(i?'Replace link':'Keep current link',x+77,211,14,active?ink:cream,'center')
          this.zone(x,191,155,42,i?'replace':'stay')
        }
      }
      if(this.scheme==='touch')this.touchFooter(n.renew?[['Keep link','stay']]:[['Back','back'],['Edit name','card',0]])
      else this.footer([...(n.renew?[['A D','Choose']]:[['W S','Move'],...(pagesN>1?[['A D','Page']]:[])]),
        ['Enter','Select','ok'],['Esc',n.renew?'Cancel':'Back','back']])
    }
  })
})(globalThis.Riot)
