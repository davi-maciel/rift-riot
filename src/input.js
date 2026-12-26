'use strict'
;((R)=>{
  const {B}=R
  const bindings=[
    ['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyU','KeyI','KeyL','KeyO','KeyQ','KeyE','Space','KeyH'],
    ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit4','Digit5','Digit3','Digit6','Digit7','Digit9','Digit0','Digit8']
  ]
  const keyBit=bindings.map(b=>Object.fromEntries(b.map((code,i)=>[code,1<<i])))
  keyBit[0].ShiftLeft=keyBit[1].ShiftRight=B.a1|B.a2
  const menuKeys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',KeyA:'left',KeyD:'right',
    KeyS:'down',KeyW:'up',Enter:'ok',Space:'ok',KeyJ:'ok',KeyK:'back',Digit1:'ok',Digit2:'back',
    Escape:'back',Backspace:'back',KeyV:'watch',KeyB:'tour',KeyR:'random',KeyC:'guide',KeyF:'fullscreen',KeyM:'mute',KeyZ:'assists',KeyN:'studio',KeyP:'prompts',KeyG:'renderer',KeyO:'online'}
  const gameKeys={KeyM:'mute',KeyF:'fullscreen',Escape:'pause',KeyP:'pause',KeyR:'reset',KeyT:'trial',KeyG:'demo',KeyC:'guide'}
  const standard=[14,15,12,13,2,0,3,1,5,7,4,6,11,10]
  const promptModes=['auto','ps4','xbox','keyboard']
  const isPad=method=>method==='ps4'||method==='xbox'
  // Browsers sometimes report a vendor number instead of the product name.
  // Only the layout is kept. Device identifiers never go into storage.
  function padLayout(id=''){
    return /dual\s*(?:shock|sense)|playstation|\bps[345]\b|\b054c\b|sony.*controller|^wireless controller$/i.test(id)?'ps4':'xbox'
  }
  const codeOf=e=>e.code.replace(/^Numpad(\d)$/,'Digit$1').replace('NumpadEnter','Enter')
  class Input{
    constructor(a,canvas){
      this.a=a;this.canvas=canvas;this.reset()
      this.last=this.fallback=matchMedia('(pointer:coarse)').matches?'touch':'keyboard'
      this.layouts=[]
      this.prompts='auto'
      try{
        const saved=localStorage.getItem('riot.prompts')
        if(promptModes.includes(saved))this.prompts=saved
      }catch{}
      this.padOld=[];this.pad=[0,0];this.touch={}
      this.touchRoot=document.querySelector('#touch')
      this.buildTouch()
      window.addEventListener('keydown',e=>{
        if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('dialog'))return
        const code=codeOf(e)
        const cmd=(a.screen==='fight'?gameKeys:menuKeys)[code]
        if(!cmd&&!keyBit[0][code]&&!keyBit[1][code])return
        e.preventDefault()
        if(e.repeat&&!(a.screen==='studio'&&a.index<5&&(cmd==='left'||cmd==='right')))return
        this.last='keyboard'
        a.unlock()
        if(cmd)a.command(cmd)
        else for(let p=0;p<2;p++){
          const bit=keyBit[p][code]||0
          this.held[p]|=bit;this.taps[p]|=bit
        }
      })
      window.addEventListener('keyup',e=>{
        const code=codeOf(e)
        this.held.forEach((_,p)=>this.held[p]&=~(keyBit[p][code]||0))
      })
      window.addEventListener('blur',()=>{
        this.reset()
        if(a.screen==='fight'&&!a.watching&&!a.online)a.command('pause')
      })
      const zone=e=>{
        const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*360/r.height
        return a.paint.zones.findLast(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h)
      }
      const fader=(evt,zone)=>{
        const r=canvas.getBoundingClientRect(),x=(evt.clientX-r.left)*640/r.width
        const value=Math.max(0,Math.min(100,5*Math.round((x-zone.x-4)/11)))
        a.command('fader',{row:zone.index,value})
      }
      // Some phone browsers grant the first user activation on release.
      window.addEventListener('pointerup',()=>{
        if(a.sound.ctx&&a.sound.ctx.state!=='running')a.sound.unlock()
      })
      const release=e=>{
        if(this.slider?.id===e.pointerId){
          this.slider=null
          if(a.screen==='studio')a.command('sample')
        }
      }
      canvas.addEventListener('pointerup',release)
      canvas.addEventListener('pointercancel',()=>{this.slider=null})
      canvas.addEventListener('pointermove',e=>{
        if(e.pointerId===this.slider?.id){fader(e,this.slider.zone);return}
        if(e.pointerType==='touch')return
        const z=zone(e)
        canvas.style.cursor=z?'pointer':'default'
        if(z&&['pick','choice','stage'].includes(z.action)&&z.index!==a.index){
          a.index=z.index;a.sound.play('cursor')
        }
      })
      canvas.addEventListener('pointerdown',e=>{
        e.preventDefault();a.unlock()
        if(e.pointerType==='touch')this.last='touch'
        const z=zone(e)
        // Most mobile browsers grant clipboard and share permissions on
        // pointerup. Wait for that activation before trying either action.
        if(e.pointerType!=='mouse'&&a.screen==='lobby'&&a.online?.status==='waiting'&&
          (z?.action==='ok'||z?.action==='share')){
          this.pendingInvite={pointer:e.pointerId,action:z.action}
          return
        }
        if(z?.action==='fader'){
          canvas.setPointerCapture(e.pointerId)
          this.slider={id:e.pointerId,zone:z}
          fader(e,z)
        }else if(z?.action==='seek'){
          const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width
          a.command('seek',(x-z.x)/z.w)
        }else if(z)a.command(z.action,z.index)
      })
      canvas.addEventListener('pointerup',e=>{
        if(this.pendingInvite?.pointer!==e.pointerId)return
        const {action}=this.pendingInvite
        this.pendingInvite=null
        if(zone(e)?.action===action)a.command(action)
      })
    }
    get method(){return this.resolve(this.prompts)}
    resolve(choice){return choice==='auto'?this.last:choice}
    choosePrompts(choice){
      if(!promptModes.includes(choice))return
      this.prompts=choice
      try{localStorage.setItem('riot.prompts',choice)}catch{}
    }
    reset(){
      this.pendingInvite=null
      this.slider=null;this.held=[0,0];this.taps=[0,0];this.touch={};this.moving=new Set()
      this.pad=[0,0];this.blockPad=this.padOld?.slice()||[]
      if(this.touchRoot)this.light()
    }
    buildTouch(){
      const root=this.touchRoot
      const stick=document.createElement('div'),attacks=document.createElement('div')
      stick.id='stick';attacks.id='attacks';root.append(stick,attacks)
      const buttons=[['left','←'],['right','→'],['up','↑'],['down','↓'],
        ['a1','A1'],['a2','A2'],['grab','TH'],['hp','HP'],['hk','HK'],['hyper','HYP'],
        ['lp','LP'],['lk','LK'],['skill','SP'],['dash','Dash'],['pause','Ⅱ']]
      for(const [key,name] of buttons){
        const el=document.createElement('button')
        el.textContent=name;el.dataset.id=key
        if(key==='pause')el.setAttribute('aria-label','Pause')
        const holder=B[key]<16?stick:key==='pause'||key==='dash'?root:attacks
        holder.appendChild(el)
      }
      this.virtual=root.querySelectorAll('button')
      const update=e=>{
        e.preventDefault()
        const el=document.elementFromPoint(e.clientX,e.clientY)
        if(el?.dataset.id==='pause'&&e.type==='pointerdown')return this.a.command('pause')
        const id=e.pointerId
        if(e.type==='pointerdown'){
          this.last='touch'
          if(stick.contains(el))this.moving.add(id)
          if(root.hasPointerCapture(id)===false&&e.isTrusted)root.setPointerCapture(id)
        }else if(!(id in this.touch))return
        let bits=0
        if(this.moving.has(id)){
          const r=stick.getBoundingClientRect()
          const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
          // Eight angular sectors, with a dead zone in the center for neutral.
          if(Math.hypot(x,y)>r.width*.115){
            if(Math.abs(x)>.414*Math.abs(y))bits|=x<0?B.left:B.right
            if(Math.abs(y)>.414*Math.abs(x))bits|=y<0?B.up:B.down
          }
        }else bits=B[el?.dataset.id]||0
        this.taps[0]|=bits&~this.touch[id]
        this.touch[id]=bits
        this.light()
      }
      root.addEventListener('pointerdown',update)
      root.addEventListener('pointermove',update)
      for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>{
        this.moving.delete(e.pointerId)
        if(e.pointerId in this.touch){delete this.touch[e.pointerId];this.light()}
      })
    }
    light(){
      const bits=Object.values(this.touch).reduce((a,b)=>a|b,0)
      for(const el of this.virtual)el.classList.toggle('on',!!(bits&B[el.dataset.id]))
    }
    controllers(){
      let players=[]
      try{players=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,2)}catch{}
      const a=this.a
      const layouts=players.map(p=>padLayout(p.id))
      if(!this.layouts.length&&layouts.length)this.last=layouts[0]
      if(isPad(this.last)&&!layouts.includes(this.last))this.last=layouts[0]||this.fallback
      this.layouts=layouts
      this.pad=[0,0]
      players.forEach((pad,i)=>{
        const side=players.length===1&&(a.mode===2||a.mode===3&&a.dummy===5)?1:i
        let bits=0
        const down=j=>pad.buttons[j]?.pressed
        standard.forEach((j,k)=>{if(down(j))bits|=1<<k})
        if(pad.axes[0]<-.48)bits|=B.left
        if(pad.axes[0]>.48)bits|=B.right
        if(pad.axes[1]<-.48)bits|=B.up
        if(pad.axes[1]>.48)bits|=B.down
        if(down(9))bits|=1<<15
        if(down(8))bits|=1<<16
        const press=bits&~(this.padOld[i]||0)
        this.padOld[i]=bits
        // A held menu confirm must not become a kick on the first fight tick.
        this.blockPad[i]=(this.blockPad[i]||0)&bits
        this.pad[side]=bits&~this.blockPad[i]&16383
        if(!press)return
        if(!side||a.screen!=='fight')this.last=layouts[i]
        a.unlock()
        if(a.screen==='lobby'&&document.querySelector('#invite')?.open){
          if(press&(B.lk|B.hk|32768))a.online.closeDialog()
          return
        }
        if(a.screen==='fight'){
          if(press&32768)a.command('pause')
          if(press&65536)a.command('reset')
        }else{
          if(press&B.dash&&['home','pause','prompts'].includes(a.screen))a.command('prompts')
          else if(press&65536)a.command('studio')
          else if(press&B.grab)a.command('mute')
          else if(press&32768)a.command(a.screen==='pause'?'back':'ok')
          else if(press&B.lk)a.command('ok')
          else if(press&B.hk)a.command('back')
          else if(press&B.a2)a.command('renderer')
          else if(press&B.a1&&(a.screen==='home'||a.screen==='tour'))a.command('watch')
          else if(press&B.skill)a.command('tour')
          else if(press&B.lp)a.command(a.screen==='stage'?'rival':'guide')
          else if(press&B.hyper&&a.screen==='home')a.command('online')
          else if(press&B.hp)a.command(a.screen==='stage'||a.screen==='room'?'assists':'random')
          else for(const k of ['up','down','left','right'])if(press&B[k]){a.command(k);break}
        }
      })
      this.padOld.length=players.length
      this.blockPad.length=players.length
    }
    input(side){
      let b=this.held[side]|this.taps[side]|this.pad[side]
      // Online, either local keyboard layout controls the same fighter.
      if(side===0&&this.a.online){
        b|=this.held[1]|this.taps[1]
        this.taps[1]=0
      }
      if(side===0)for(const value of Object.values(this.touch))b|=value
      this.taps[side]=0
      return b
    }
  }
  Object.assign(R,{Input,padLayout,isPad,promptModes})
})(globalThis.Riot)
