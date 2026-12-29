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
    Escape:'back',Backspace:'back',KeyV:'watch',KeyB:'tour',KeyR:'random',KeyC:'guide',KeyF:'fullscreen',KeyM:'mute',KeyN:'studio',KeyP:'prompts',KeyO:'online'}
  const menuG={home:'orbitTour',prompts:'check'}
  const gameKeys={KeyM:'mute',KeyF:'fullscreen',Escape:'pause',KeyP:'pause',KeyR:'reset',KeyT:'trial',KeyG:'demo',KeyC:'guide'}
  const standard=[14,15,12,13,2,0,3,1,5,7,4,6,11,10]
  const stickThreshold=.48
  const promptModes=['auto','ps4','xbox','keyboard']
  const isPad=method=>method==='ps4'||method==='xbox'
  // Chromium, WebKit and USB/Bluetooth drivers expose different strings.
  // "Wireless Controller" is Sony's short name. Match the whole name so
  // "Xbox Wireless Controller" does not inherit the PlayStation artwork.
  function padLayout(id=''){
    const name=String(id).trim()
    if(/dual[\s-]*(?:shock|sense)|play\s*station|\bps[345]\b|sony.*controller/i.test(name))return 'ps4'
    if(/(?:^|[^a-z0-9])(?:0x)?054c(?![a-z0-9])|(?:vid|vendor)[\s_:=/-]*(?:0x)?0?54c(?![a-z0-9])/i.test(name))return 'ps4'
    if(/^wireless\s+controller\b/i.test(name)&&!/(?:vendor|vid|xbox|xinput)/i.test(name))return 'ps4'
    return 'xbox'
  }
  // The left stick acquires the prompts as soon as it can navigate.
  // Re-arm only near neutral, so drift around the edge of the dead zone
  // cannot keep pulling the display back from the keyboard.
  function promptState(pad,buttons,old){
    let bits=buttons
    for(let i=0;i<4;i++){
      const value=pad.axes[i],direction=1<<(17+i*2+(value>0?1:0))
      const threshold=i<2?stickThreshold:.56
      if(Math.abs(value)>(old&direction ? .32 : threshold))bits|=direction
    }
    return bits
  }
  const codeOf=e=>e.code.replace(/^Numpad(\d)$/,'Digit$1').replace('NumpadEnter','Enter')
  const seatOf=e=>/^(Arrow|Digit|Numpad|Backspace)/.test(e.code)?1:0
  class Input{
    constructor(a,canvas){
      this.haptics=new R.Haptics()
      this.a=a;this.canvas=canvas;this.reset()
      this.last=this.fallback=matchMedia('(pointer:coarse)').matches?'touch':'keyboard'
      this.layouts=[]
      this.prompts='auto'
      this.quick=false
      try{
        const saved=localStorage.getItem('riot.prompts')
        if(promptModes.includes(saved))this.prompts=saved
        this.quick=localStorage.getItem('riot.controls')==='quick'
      }catch{}
      this.padOld=[];this.pad=[0,0];this.touch={}
      // The title (or an invite) is painted before the first game tick.
      // Detect already exposed pads without consuming a press or playing
      // a command while the game is still being constructed.
      this.discoverPads()
      this.touchRoot=document.querySelector('#touch')
      this.buildTouch()
      window.addEventListener('keydown',e=>{
        if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('dialog'))return
        const code=codeOf(e)
        if(this.check){
          const bits=keyBit[0][code]||keyBit[1][code]||(code==='KeyR'?65536:0)
          if(bits||code==='Escape')e.preventDefault()
          if(e.repeat)return
          if(code==='Escape')a.command('check')
          else if(bits){
            this.last='keyboard'
            this.check.keys[e.code]=bits
          }
          return
        }
        const drafting=a.screen==='select'&&a.selection
        let cmd=(a.screen==='fight'&&!a.online?.leaving?gameKeys:menuKeys)[code]
        if(a.online?.leaving&&code==='KeyP')cmd='back'
        else if(a.online&&a.screen==='fight'){
          if(code==='Backspace')cmd='leave'
          if(code==='Escape'&&a.online.pause?.pending)cmd='decline'
        }
        if(code==='KeyG'&&a.screen!=='fight')cmd=menuG[a.screen]
        if(code==='KeyR'&&a.screen==='room')cmd='rules'
        if(drafting&&code==='Digit4')cmd='guide'
        if(drafting&&code==='Digit5')cmd='random'
        if(!cmd&&!keyBit[0][code]&&!keyBit[1][code])return
        e.preventDefault()
        if(e.repeat&&!(a.screen==='studio'&&a.index<5&&(cmd==='left'||cmd==='right')))return
        // Keyboard-only shortcuts like fullscreen and mute also serve pad
        // players. Transfer prompts on navigation and play, not utilities.
        if(!isPad(this.last)||!cmd||['ok','back','up','down','left','right'].includes(cmd))this.last='keyboard'
        a.unlock()
        if(cmd)a.command(cmd,drafting&&code==='Escape'?'escape':undefined,seatOf(e))
        else for(let p=0;p<2;p++){
          const bit=keyBit[p][code]||0
          this.held[p]|=bit;this.taps[p]|=bit
        }
      })
      window.addEventListener('keyup',e=>{
        if(this.check)delete this.check.keys[e.code]
        const code=codeOf(e)
        this.held.forEach((_,p)=>this.held[p]&=~(keyBit[p][code]||0))
      })
      const focus=()=>this.haptics.focus(!document.hidden&&document.hasFocus())
      focus()
      window.addEventListener('focus',focus)
      window.addEventListener('pageshow',focus)
      window.addEventListener('pagehide',()=>this.haptics.focus(false))
      window.addEventListener('gamepaddisconnected',e=>this.haptics.unplug(e.gamepad.index))
      document.addEventListener('visibilitychange',focus)
      window.addEventListener('blur',()=>{
        this.haptics.focus(false)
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
      canvas.addEventListener('pointercancel',e=>{this.slider=null;this.draftPointers.delete(e.pointerId)})
      const drafting=()=>a.screen==='select'&&a.selection
      canvas.addEventListener('contextmenu',e=>{if(drafting())e.preventDefault()})
      canvas.addEventListener('pointermove',e=>{
        if(e.pointerId===this.slider?.id){fader(e,this.slider.zone);return}
        if(drafting()){
          const z=zone(e),p=this.draftPointers.get(e.pointerId)
          if(e.pointerType!=='touch')canvas.style.cursor=z?'pointer':'default'
          if(z?.action==='pick'&&(p||e.pointerType==='mouse'))a.command('hover',z.index,p?.side)
          return
        }
        if(e.pointerType==='touch')return
        const z=zone(e)
        canvas.style.cursor=z?'pointer':'default'
        if(a.screen==='select'&&a.pending?.[a.side])return
        if(z&&['pick','choice','stage'].includes(z.action)&&z.index!==a.index){
          a.index=z.index;a.sound.play('cursor')
        }
      })
      // Opening a native dialog on pointerdown lets Chrome deliver the
      // click from that same tap to whatever is now under the finger.
      // On smaller landscape screens that can be Save name. Consume the
      // full gesture on the canvas before showing or focusing the field.
      let namePress
      const editName=z=>z?.action==='card'&&z.index===0&&a.online?.profile
      canvas.addEventListener('click',e=>{
        const profile=namePress
        namePress=null
        if(profile&&editName(zone(e))===profile)a.command('card',0)
      })
      canvas.addEventListener('pointerdown',e=>{
        a.unlock()
        if(e.pointerType==='touch')this.last='touch'
        const z=zone(e)
        namePress=editName(z)
        if(namePress)return
        e.preventDefault()
        if(drafting()&&z){
          // Start on a player panel and slide onto a card, or tap a
          // card for the active seat. Track each finger independently.
          if(z.action==='pick'||z.action==='focus'){
            const side=a.online?a.side:z.action==='focus'?z.index:e.button===2?1:a.selection.pointer
            this.draftPointers.set(e.pointerId,{side})
            canvas.setPointerCapture(e.pointerId)
            if(z.action==='focus')a.command('focus',undefined,side)
            else a.command('hover',z.index,side)
          }else if(z.action==='assist')a.command('assist',z.index,Math.floor(z.index/3))
          else a.command(z.action,undefined,z.index)
          return
        }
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
        const p=this.draftPointers.get(e.pointerId)
        if(p){
          this.draftPointers.delete(e.pointerId)
          const z=zone(e)
          if(drafting()&&z?.action==='pick')a.command('pick',z.index,p.side)
          return
        }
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
    toggleStyle(){
      this.quick=!this.quick
      try{localStorage.setItem('riot.controls',this.quick?'quick':'arcade')}catch{}
    }
    toggleCheck(){
      const start=!this.check
      this.reset()
      if(start)this.check={keys:{},pad:0,stick:0,tap:0,until:0}
    }
    get tested(){
      const q=this.check
      if(!q)return 0
      return Object.values(q.keys).reduce((a,b)=>a|b,q.pad)|(q.until>this.a.tick?q.tap:0)
    }
    reset(){
      this.haptics.stop()
      this.check=null
      this.draftPointers=new Map()
      this.pendingInvite=null
      this.slider=null;this.held=[0,0];this.taps=[0,0];this.touch={};this.touchTaps=0;this.moving=new Set()
      this.pad=[0,0];this.blockPad=this.padOld?.slice()||[];this.netPad=null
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
        const id=e.pointerId
        if(e.type==='pointerdown'){
          this.last='touch'
          if(el?.dataset.id==='pause')return this.a.command('pause')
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
        this.touchTaps|=bits&~this.touch[id]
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
    discoverPads(){
      let players=[]
      try{players=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,2)}catch{}
      const layouts=players.map(p=>padLayout(p.id))
      const ids=players.map((p,i)=>p.index??i)
      // Browser slots can be sparse. A surviving controller moving from
      // the second seat to the first isn't a new connection.
      const usable=this.a.online?layouts.slice(0,1):layouts
      if(isPad(this.last)){
        // A second idle pad must not take over the first player's menu.
        if(!usable.includes(this.last))this.last=usable[0]||this.fallback
      }else{
        const arrived=usable.find((layout,i)=>{
          const before=this.padIds?.indexOf(ids[i])??-1
          return before<0||this.layouts[before]!==layout
        })
        if(arrived)this.last=arrived
      }
      this.layouts=layouts
      this.padIds=ids
      return players
    }
    controllers(){
      const previous=this.padIds||[],players=this.discoverPads()
      const a=this.a,layouts=this.layouts
      this.pad=[0,0]
      const local=a.mode===2||a.mode===3&&a.dummy===5
      const first=players.length===1&&local?1:0
      this.haptics.connect(players,a.online?.side??first,local)
      const check=this.check
      if(check)check.pad=check.stick=0
      this.promptBits??=[]
      players.forEach((pad,i)=>{
        const side=first+i
        let bits=0
        const down=j=>pad.buttons[j]?.pressed
        standard.forEach((j,k)=>{if(down(j))bits|=1<<k})
        const buttons=bits
        if(pad.axes[0]<-stickThreshold)bits|=B.left
        if(pad.axes[0]>stickThreshold)bits|=B.right
        if(pad.axes[1]<-stickThreshold)bits|=B.up
        if(pad.axes[1]>stickThreshold)bits|=B.down
        if(down(9))bits|=1<<15
        if(down(8))bits|=1<<16
        // On hot-plug a previously spare pad can move into the first
        // slot. Don't accept a held button as a fresh press in that seat.
        const moved=previous[i]!==undefined&&previous[i]!==this.padIds[i]
        if(moved){
          this.padOld[i]=this.blockPad[i]=bits
        }
        const old=this.promptBits[i]||0
        const intent=promptState(pad,buttons|(bits&(32768|65536)),old)
        if(!moved&&(!a.online||!i)&&(intent&~old))this.last=layouts[i]
        this.promptBits[i]=intent
        const press=bits&~(this.padOld[i]||0)
        this.padOld[i]=bits
        // A held menu confirm must not become a kick on the first fight tick.
        this.blockPad[i]=(this.blockPad[i]||0)&bits
        this.pad[side]=bits&~this.blockPad[i]&16383
        if(check){
          // Read raw physical buttons here, before the Arcade shortcut
          // translation. Even a menu confirm is just a button under test.
          if(press&&this.check===check){
            if(press&32768)a.command('check')
          }
          check.pad|=bits&~this.blockPad[i]
          check.stick|=bits&~buttons&~this.blockPad[i]&15
          return
        }
        if(!press||a.online&&i)return
        a.unlock()
        if(a.screen==='lobby'&&document.querySelector('#nickname')?.open){
          a.online.namePad?.(press)
          return
        }
        if(a.screen==='lobby'&&document.querySelector('#invite')?.open){
          if(press&(B.lk|B.hk|32768))document.querySelector('#invite button').click()
          return
        }
        if(a.online?.leaving){
          if(press&(B.hk|32768|65536))a.command('stay')
          else if(press&B.lk)a.command('ok')
          else for(const k of ['up','down','left','right'])if(press&B[k]){a.command(k);break}
        }else if(a.screen==='select'&&a.selection){
          const seat=a.online?a.side:side
          for(const k of ['up','down','left','right'])if(press&B[k]){a.command(k,undefined,seat);break}
          if(press&B.hk)a.command('back',undefined,seat)
          else if(press&B.lp)a.command('guide',undefined,seat)
          else if(press&B.hp)a.command('random',undefined,seat)
          else if(press&(B.lk|32768))a.command('ok',undefined,seat)
          else if(press&B.grab)a.command('mute')
        }else if(a.screen==='fight'){
          if(press&32768)a.command('pause')
          if(press&65536)a.command(a.online?.pause?.state==='asked'?'decline':a.online?'leave':'reset')
        }else{
          if(press&B.dash&&['home','pause','prompts'].includes(a.screen))a.command('prompts')
          else if(press&65536)a.command('studio')
          else if(press&B.grab)a.command('mute')
          else if(press&32768)a.command(a.screen==='pause'?'back':'ok')
          else if(press&B.lk)a.command('ok')
          else if(press&B.hk)a.command('back',undefined,side)
          else if(press&B.a2&&menuG[a.screen])a.command(menuG[a.screen])
          else if(press&B.a1&&a.screen==='prompts')a.command('style')
          else if(press&B.a1&&['home','tour','preview','stage'].includes(a.screen))a.command('watch')
          else if(press&B.skill)a.command('tour')
          else if(press&B.lp)a.command(a.screen==='stage'?'rival':'guide')
          else if(press&B.hyper&&['home','stage','tour','room'].includes(a.screen))a.command('online')
          else if(press&B.hp&&a.screen!=='stage')a.command(a.screen==='room'?'rules':'random')
          else for(const k of ['up','down','left','right'])if(press&B[k]){a.command(k);break}
        }
      })
      this.padOld.length=players.length
      this.blockPad.length=players.length
      this.promptBits.length=players.length
      if(a.online&&a.screen==='fight'&&players.length){
        // A network pacing wait can skip input() after this poll.
        // Keep changes in order, including releases. OR-ing them could
        // turn two successive punches into a simultaneous PP shortcut.
        const index=this.padIds[0],now=this.pad[0]
        if(!this.netPad||this.netPad.index!==index)this.netPad={index,last:0,changes:[]}
        const p=this.netPad
        if(p.last!==now){
          p.last=now
          // Bound the delay after a long stall to three more ticks.
          if(p.changes.length===4)p.changes.shift()
          p.changes.push(now)
        }
      }else this.netPad=null
    }
    input(side){
      const changes=side===0&&this.a.online&&this.netPad?.changes
      const pad=changes?.length?changes.shift():this.pad[side]
      let b=this.held[side]|this.taps[side]|pad
      // Online, either local keyboard layout controls the same fighter.
      if(side===0&&this.a.online){
        b|=this.held[1]|this.taps[1]
        this.taps[1]=0
      }
      // Shoulder buttons are physical two-button macros in Arcade.
      // Send ordinary face button bits, so a Quick opponent, replay or
      // rollback instance never needs access to these local preferences.
      if(this.quick===false){
        if(b&B.skill)b=b&~B.skill|B.lp|B.hp
        if(b&B.hyper)b=b&~B.hyper|B.lk|B.hk
      }
      // Touch SP and HYP are dedicated actions. Even a press released
      // between ticks must bypass the keyboard and shoulder macros.
      if(side===0){
        b|=this.touchTaps
        this.touchTaps=0
        for(const value of Object.values(this.touch))b|=value
      }
      this.taps[side]=0
      return b
    }
  }
  Object.assign(R,{Input,padLayout,isPad,promptModes})
})(globalThis.Riot)
