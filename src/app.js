'use strict'
;((R)=>{
  const {B,Match,Bot,Input,Screens,Sound,modes,trials,dummies}=R
  const wrap=(i,len)=>(i+len)%len
  function shuffle(list){
    const pool=list.slice()
    for(let i=pool.length-1;i;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[pool[i],pool[j]]=[pool[j],pool[i]]
    }
    return pool
  }
  const roster=R.fighters.map(f=>f.id)
  const defaultAssists=()=>[0,1].map(()=>R.fighters.map(f=>f.assist))
  class Arcade{
    constructor(canvas,images){
      this.paint=new Screens(canvas.getContext('2d',{alpha:false}),images)
      this.paint.prepareCalls()
      this.sound=new Sound()
      this.renderer='gpu'
      try{
        const saved=Number(localStorage.getItem('rift-broadcast'))
        if(Number.isInteger(saved)&&R.broadcastStyles?.[saved])R.broadcastStyle=saved
      }catch{}
      try{if(localStorage.getItem('riot.scenery')==='classic')this.renderer='classic'}catch{}
      this.sightings=0
      // The old slot 6 visitor retired with its arena. Carry the other
      // seven discoveries forward without changing older builds' saves.
      try{
        const saved=localStorage.getItem('riot.sightings.2')
        this.sightings=saved===null?Number(localStorage.getItem('riot.sightings'))&191:Number(saved)&255
      }catch{}
      this.tick=0;this.mode=0;this.level=1;this.dummy=0;this.trial=0;this.cleared={};this.demo=null
      this.side=0;this.screen='home';this.elapsed=0;this.index=0
      this.assists=defaultAssists()
      this.showInputs=true;this.hitboxes=false;this.lowFX=false
      try{this.lowFX=localStorage.getItem('riot.motion')==='reduced'}catch{}
      this.input=new Input(this,canvas)
      this.game=null;this.round=0;this.watching=false
      this.sound.music('title')
    }
    unlock(){
      if(!this.sound.ctx&&this.screen==='home')this.introduce=this.tick+6
      this.sound.unlock()
    }
    go(screen,index=0){
      const before=this.screen
      this.screen=screen;this.index=index;this.elapsed=0
      this.input.reset();this.paint.zones=[]
      document.body.classList.toggle('fighting',screen==='fight'&&!this.watching)
      if(screen==='home'){
        this.sound.cut()
        this.sound.music('title')
      }else if(screen==='tour'){
        this.tourTick=0;this.cameo=-1;this.clean=false
        this.tourHold=false;this.tourRate=1;this.tourWait=0;this.tourCut=null
      }else if(['select','stage','assists','room'].includes(screen)){
        // Let the announcer finish over the last drum fill before the singer.
        this.sound.music('menu',false,R.tracks[1].duration-1.19)
      }else if(screen==='pause'&&before==='fight'){
        this.sound.play('pause')
      }else if(screen==='fight'&&before==='pause'){
        this.sound.play('resume')
      }
      this.sound.dim(screen==='pause'||screen==='guide'||screen==='prompts'&&this.promptReturn.screen==='pause')
    }
    menu(){
      this.game=null;this.demo=null;this.watching=false;this.round=0
      this.selection=null
      this.go('home',this.mode)
    }
    draft(side=0){
      this.assists=defaultAssists()
      this.watching=false;this.picks=[[],[]];this.side=side;this.round=0;this.cleared={};this.trial=0
      this.selection=this.mode===2||this.online?new R.TeamSelect(this):null
      this.sound.cut()
      this.arena=0;this.custom=false;this.go('select',side*4)
      this.sound.play('draft')
    }
    autoRivals(){
      const ids=shuffle(roster.filter(n=>!this.picks[0].includes(n)))
      this.picks[1]=ids.slice(0,3)
    }
    pick(all){
      const list=this.picks[this.side]
      if(all)list.push(...shuffle(roster.filter(n=>!list.includes(n))).slice(0,3-list.length))
      else{
        if(list.includes(this.index)){this.sound.play('deny');return}
        list.push(this.index)
      }
      this.sound.play('pick',{id:all?list[0]:this.index,size:list.length,side:this.side,pan:this.side?.28:-.28})
      if(list.length<3){
        while(list.includes(this.index))this.index=wrap(this.index+1,8)
      }else{
        if(!this.side)this.autoRivals()
        else this.custom=true
        this.go('stage',this.arena)
      }
    }
    rival(){
      this.arena=this.index;this.side=1
      this.picks[1]=[];this.go('select',4)
    }
    guide(page){
      this.lastScreen=this.screen;this.lastIndex=this.index;this.page=page
      this.guideId=this.screen==='select'?this.index:this.screen==='room'?(this.picks[this.side][0]??0):
        this.screen==='home'?0:this.game.point(0).id
      this.guideRow=1
      this.go('guide')
    }
    previewMove(row=this.guideRow,heavy=this.preview?.heavy){
      // Include the actual partners if the guide was opened from a fight or
      // a half-completed draft. Never borrow the live match or its input log.
      const ids=this.lastScreen==='select'||this.lastScreen==='room'?this.picks[this.side]:
        this.lastScreen==='home'?[]:this.game.teams[0].units.map(f=>f.id)
      this.guideRow=wrap(row,R.guideMoves[this.guideId].length)
      this.preview=new R.MovePreview(this.guideId,this.guideRow,ids,heavy)
      this.sound.cut()
      if(this.screen!=='preview')this.go('preview')
    }
    begin(skip=false){
      const stage=(this.arena+this.round)%R.stages.length
      this.game=new Match({p1:this.picks[0],p2:this.picks[1],stage,assists:this.assists,training:this.mode===3,skip,seed:Math.random()*2**32})
      this.bots=[new Bot(0,2),new Bot(1,this.watching?2:this.level)]
      if(this.mode===3){
        this.game.point(0).x=440;this.game.point(1).x=520
      }
      this.sound.cut()
      this.sound.music(stage)
      this.go(this.mode===3||skip?'fight':'versus')
      if(this.screen==='versus')this.faceOff()
    }
    faceOff(){
      const g=this.game,side=g.seed%2
      this.sound.play('versus',{id:g.point(side).id,side,pan:side?.35:-.35,intro:g.seed%3!==0})
    }
    trainingReset(){
      if(this.demo){this.game=this.demo.previous;this.demo=null}
      const best=this.game.teams[0].best
      this.picks=this.game.teams.map(t=>t.units.map(u=>u.id))
      this.begin(true);this.game.teams[0].best=best
    }
    lesson(){
      if(this.demo)return this.demo.lesson
      const t=this.game.teams[0]
      return trials[t.combo?t.lead:t.units[0].id][this.trial]
    }
    nextLesson(step){
      const paused=this.screen==='pause',index=this.index
      if(this.demo){
        this.trainingReset()
        if(paused)this.go('pause',index)
      }
      this.trial=wrap(this.trial+step,trials[0].length)
    }
    showDemo(){
      const playing=!!this.demo
      this.trainingReset()
      if(playing)return
      const previous=this.game,lesson=this.lesson()
      this.begin(true)
      this.demo={previous,lesson,finish:lesson.steps.at(-1).at+44}
    }
    watch(){
      this.assists=defaultAssists()
      this.mode=0;this.round=0;this.watching=true;this.arena=Math.floor(Math.random()*R.stages.length)
      const draft=shuffle(roster)
      this.picks=[draft.slice(0,3),draft.slice(3,6)]
      this.begin()
    }
    pauseItems(){
      const list=['Resume','Fighter guide']
      if(this.mode===3)list.push('Dummy   /   '+dummies[this.dummy],'Combo   /   '+this.lesson().name,
        this.demo?'Stop demo':'Watch combo',
        'Hitboxes   /   '+(this.hitboxes?'On':'Off'),'Inputs   /   '+(this.showInputs?'On':'Off'))
      list.push(this.mode===3?'Reset positions':'Restart match','Motion   /   '+(this.lowFX?'Reduced':'Full'),'Main menu')
      return list
    }
    resultItems(){
      if(this.online)return this.online.resultItems()
      if(this.watching)return ['Next fight','Main menu']
      const next=this.mode===1&&this.game.winner===0
      return [next?(this.round===R.stages.length-1?'New circuit':'Next battle'):'Rematch','Change teams','Main menu']
    }
    adjust(delta){
      if(this.mode===2)return
      if(this.mode===3)this.dummy=wrap(this.dummy+delta,dummies.length)
      else this.level=wrap(this.level+delta,4)
      this.sound.play('cursor')
    }
    command(key,index,seat){
      if(key==='mute'){this.sound.toggle();return}
      if(key==='fullscreen'){
        if(document.fullscreenElement)document.exitFullscreen()
        else document.documentElement.requestFullscreen?.().catch(()=>{})
        return
      }
      if(this.screen==='select'&&this.selection){
        this.selection.command(key,index,seat)
        return
      }
      if((key==='online'||key==='station')&&R.broadcastStyles&&
        (this.screen==='room'?this.arena===2:['tour','stage'].includes(this.screen)&&this.index===2)){
        R.broadcastStyle=wrap(R.broadcastStyle+1,R.broadcastStyles.length)
        try{localStorage.setItem('rift-broadcast',R.broadcastStyle)}catch{}
        this.sound.play('cursor')
        return
      }
      if(this.online?.command(key,index))return
      if(this.screen==='prompts'&&(key==='renderer'||key==='check'||this.input.check)){
        if(key==='probe'){
          this.input.check.tap=index
          this.input.check.until=this.tick+26
        }else if(key==='renderer'||key==='check'||key==='back'){
          this.input.toggleCheck()
          this.sound.play(this.input.check?'select':'back')
        }
        return
      }
      if(key==='prompts'&&(this.screen==='home'||this.screen==='pause')){
        this.promptReturn={screen:this.screen,index:this.index}
        this.go('prompts',R.promptModes.indexOf(this.input.prompts))
        this.sound.play('select')
        return
      }
      if(key==='renderer'){
        if(this.screen==='home'){
          this.returnTo={screen:this.screen,index:this.index}
          this.sound.cut();this.go('tour',7)
          this.sound.music(7)
          this.renderer='gpu'
        }else if(this.screen==='tour'||this.screen==='stage'||this.screen==='pause'){
          this.renderer=this.renderer==='classic'?'gpu':this.renderer==='gpu'?'split':'classic'
          this.sound.play('cursor')
        }else return
        if(this.renderer!=='split'){
          try{localStorage.setItem('riot.scenery',this.renderer)}catch{}
        }
        return
      }
      if(key==='tour'&&(this.screen==='home'||this.screen==='stage')){
        this.returnTo={screen:this.screen,index:this.index}
        this.sound.cut();this.go('tour',this.screen==='stage'?this.index:0)
        this.sound.music(this.index);return
      }
      if(this.screen==='studio'){this.deck.command(this,key,index);return}
      if(key==='studio'&&(this.screen==='home'||this.screen==='pause')){
        this.deck=new R.Deck(this)
        this.sound.cut();this.go('studio',5)
        return
      }
      if(['stage','choice','pick'].includes(key)){this.index=index;key='ok'}
      const dx=key==='left'?-1:key==='right'?1:0
      const dy=key==='up'?-1:key==='down'?1:0
      const ok=key==='ok',back=key==='back'
      if(dx||dy)this.sound.play('cursor')
      if(back)this.sound.play('back')
      if(ok&&this.screen!=='select')this.sound.play('select')
      switch(this.screen){
        case 'prompts':
          if(key==='style'||key==='watch'){
            this.input.toggleStyle()
            this.sound.play('select')
          }
          if(key==='random'||key==='haptics'){
            this.input.haptics.cycle()
            this.sound.play('select')
          }
          if(key==='guide'||key==='test'){
            this.sound.play(this.input.haptics.test(this.lowFX)?'select':'deny')
          }
          if(dx||dy)this.index=wrap(this.index+dx+dy,R.promptModes.length)
          if(ok)this.input.choosePrompts(R.promptModes[this.index])
          if(ok||back||key==='prompts'){
            this.go(this.promptReturn.screen,this.promptReturn.index)
            this.promptReturn=null
          }
          break
        case 'home':
          if(dx||dy)this.index=wrap(this.index+dx+dy,modes.length)
          if(key==='watch')this.watch()
          if(key==='online'||ok&&this.index===5){new R.Online(this,'#online');return}
          if(ok||key==='guide'){
            if(this.index===4||key==='guide')this.guide(0)
            else{this.mode=this.index;this.draft()}
          }
          break
        case 'select':
          if(dx)this.index=Math.floor(this.index/4)*4+wrap(this.index%4+dx,4)
          if(dy)this.index=wrap(this.index+4*dy,8)
          if(key==='guide')this.guide(1)
          if(back){
            if(this.picks[this.side].length)this.index=this.picks[this.side].pop()
            else if(this.side){
              this.side=0
              this.autoRivals();this.custom=false;this.go('stage',this.arena)
            }else this.menu()
          }
          if(ok||key==='random')this.pick(!ok)
          break
        case 'tour':{
          if(back||key==='tour'){
            const {screen,index}=this.returnTo
            this.go(screen,screen==='stage'?this.index:index)
            break
          }
          if(dx){
            this.index=wrap(this.index+dx,R.stages.length)
            this.tourTick=0;this.cameo=-1;this.tourCut=null;this.tourWait=0
            this.sound.music(this.index)
          }
          if(dy||key==='phase'){
            const phase=dy?wrap(R.phaseAt(this.index,this.tourTick/60)+dy,R.stages[this.index].phases.length):index
            const to=[0,...R.shifts[this.index],R.encoreAt][phase]*60
            // A deliberate seek has a short directional wipe. Automatic
            // chapter changes always play through the continuous scene.
            this.tourCut=!this.tourHold&&!this.lowFX&&Math.abs(to-this.tourTick)>24
              ?{from:this.tourTick,at:this.elapsed,cameo:this.cameo,reverse:to<this.tourTick}:null
            this.tourTick=to;this.tourWait=0;this.cameo=-1
          }
          if(key==='guide'){
            if(this.tourHold)this.tourHold=false
            else this.tourRate=this.tourRate===.25?1:this.tourRate*.5
            this.tourWait=0
          }
          if(key==='watch'){
            this.tourCut=null;this.tourHold=true
            this.advanceTour()
          }
          if(key==='random'&&this.sightings&(1<<this.index)){
            this.cameo=0;this.tourHold=false
            this.sound.play('select')
          }
          if(ok)this.clean=!this.clean
          break
        }
        case 'stage':
          if(dx)this.index=wrap(this.index+dx,R.stages.length)
          if(dy||key==='easier'||key==='harder')this.adjust(-dy|| (key==='easier'?-1:1))
          if((key==='guide'||key==='rival')&&this.mode!==2)this.rival()
          if(key==='assists'){this.arena=this.index;this.go('assists')}
          if(back){
            this.arena=this.index
            if(this.selection){this.selection.edit(seat??0);return}
            this.side=this.custom?1:0
            this.go('select',this.picks[this.side].pop())
          }
          if(ok){this.arena=this.index;this.begin()}
          break
        case 'assists':{
          if(ok||back||key==='assists'){this.go('stage',this.arena);return}
          if(dy)this.index=wrap(this.index+dy,6)
          if(key==='loadout')this.index=Math.floor(index/3)
          if(key==='random'){this.assists=defaultAssists();this.sound.play('back')}
          if(dx||key==='loadout'){
            const side=Math.floor(this.index/3),id=this.picks[side][this.index%3]
            const choices=R.fighters[id].assists
            const prev=choices.indexOf(this.assists[side][id])
            this.assists[side][id]=choices[dx?wrap(prev+dx,3):index%3]
            this.sound.play('pick',{size:2})
          }
          break
        }
        case 'versus':
          if(ok)this.go('fight')
          if(back){
            if(this.watching)this.menu()
            else{this.round=0;this.go('stage',this.arena)}
          }
          break
        case 'fight':
          if(key==='pause'||back)this.go('pause')
          if(key==='guide')this.guide(1)
          if(key==='reset'&&this.mode===3)this.trainingReset()
          if(key==='trial'&&this.mode===3)this.nextLesson(1)
          if(key==='demo'&&this.mode===3)this.showDemo()
          break
        case 'guide':
          if(this.page===1&&(key==='random'||key==='preview')){this.previewMove(index);break}
          if(dx||ok)this.page=wrap(this.page+(dx||1),5)
          if(dy&&(this.page===1||this.page===2||this.page===4))this.guideId=wrap(this.guideId+dy,8)
          if(key==='page')this.page=index
          if(key==='face')this.guideId=index
          if(back)this.go(this.lastScreen,this.lastIndex)
          break
        case 'preview':{
          const v=this.preview
          if(back){
            this.preview=null;this.sound.cut();this.go('guide')
          }else if(dx||dy||key==='face'){
            this.guideId=key==='face'?index:wrap(this.guideId+dy,R.fighters.length)
            this.previewMove(this.guideRow+dx)
          }else if(ok)v.paused=!v.paused
          else if((key==='watch'||key==='strength')&&R.heavies[v.entry.move.id])this.previewMove(this.guideRow,!v.heavy)
          else if(key==='random')this.previewMove()
          else if(key==='guide'){
            v.paused=true;v.step()
          }
          break
        }
        case 'pause':{
          const list=this.pauseItems()
          if(dy)this.index=wrap(this.index+dy,list.length)
          const item=list[this.index].split('   /')[0]
          if(back)this.go('fight')
          else if(ok||dx){
            if(item==='Dummy')this.adjust(dx||1)
            if(item==='Combo')this.nextLesson(dx||1)
            if(item==='Hitboxes')this.hitboxes=!this.hitboxes
            if(item==='Inputs')this.showInputs=!this.showInputs
            if(item==='Motion'){
              this.lowFX=!this.lowFX
              try{localStorage.setItem('riot.motion',this.lowFX?'reduced':'full')}catch{}
            }
            if(ok){
              if(item==='Resume')this.go('fight')
              if(item==='Main menu')this.menu()
              if(item==='Fighter guide')this.guide(1)
              if(item==='Restart match')this.begin()
              if(item==='Reset positions')this.trainingReset()
              if(item==='Watch combo'||item==='Stop demo')this.showDemo()
            }
          }
          break
        }
        case 'result':{
          const list=this.resultItems()
          if(dy||dx)this.index=wrap(this.index+dy+dx,list.length)
          if(back||ok&&list[this.index]==='Main menu'){this.menu();return}
          if(ok){
            switch(list[this.index]){
              case 'Next fight':this.watch();break
              case 'Next battle':this.round++;this.autoRivals();this.begin();break
              case 'Rematch':this.begin();break
              default:this.draft()
            }
          }
          break
        }
      }
    }
    dummyInput(){
      const g=this.game,f=g.point(1),back=g.point(0).x<f.x?B.right:B.left
      g.teams[1].guardOnly=this.dummy===1||this.dummy===2
      switch(this.dummy){
        case 1:return back
        case 2:return back|B.down
        case 3:return f.y===0?B.up:0
        case 4:return this.bots[1].input(g)
        case 5:return this.input.input(1)
        default:return 0
      }
    }
    advanceTour(){
      // Advance the outgoing shot on the same ticks as the incoming one.
      // Changing speed during a wipe must never seek the first view back.
      if(this.tourCut){
        this.tourCut.from++
        if(this.tourCut.cameo>=0)this.tourCut.cameo++
      }
      this.tourTick++
      if(this.tourTick===Math.ceil(R.crossing[this.index]*60))this.sound.play('arrival',{stage:this.index})
      if(this.tourTick===R.encoreAt*60+R.encoreSound[this.index])this.sound.play('encore',{stage:this.index})
      if(this.cameo>=0&&++this.cameo===R.encounter[this.index])this.sound.play('sighting',{stage:this.index})
    }
    discover(g){
      if(g.scene.secret!==g.tick||this.sightings&(1<<g.stage))return
      this.sightings|=1<<g.stage
      g.scene.discoveredAt=g.tick+R.encounter[g.stage]
      try{localStorage.setItem('riot.sightings.2',String(this.sightings))}catch{}
    }
    update(){
      this.tick++;this.elapsed++
      this.input.controllers()
      if(this.online?.update())return
      if(this.screen==='select'&&this.selection){this.selection.step();return}
      if(this.tick===this.introduce&&this.screen==='home')this.sound.play('title')
      if(this.screen==='preview'){
        // Audition a move once. Automatic loops and single stepping stay
        // quiet until the player requests a replay or changes the selection.
        const v=this.preview
        if(!v.paused){
          const cues=v.step()
          if(!v.looped)for(const e of cues)this.sound.play(e)
        }
        return
      }
      if(this.screen==='versus'&&this.elapsed>=89)this.go('fight')
      if(this.screen==='tour'){
        if(this.tourCut&&this.elapsed-this.tourCut.at>=18)this.tourCut=null
        if(!this.tourHold){
          this.tourWait+=this.tourRate
          if(this.tourWait>=1){this.tourWait=0;this.advanceTour()}
        }
      }
      if(this.screen!=='fight')return
      const g=this.game
      // Slow the demonstration between hits. Use normal speed for impact
      // freezes and super cut-ins, then put the original teams back in place.
      if(this.demo&&!g.freeze&&!g.cinema&&this.tick%2)return
      const p1=this.demo?(this.demo.lesson.inputs[g.tick-24]||0):this.watching?this.bots[0].input(g):this.input.input(0)
      const p2=this.demo?0:this.mode===2?this.input.input(1):this.mode===3?this.dummyInput():this.bots[1].input(g)
      g.step(p1,p2)
      if(!this.demo&&!this.watching){
        this.discover(g)
        this.input.haptics.fight(g.sounds,this.lowFX)
      }
      for(const s of g.sounds)this.sound.play(s)
      if(this.demo){
        if(g.tick>this.demo.finish&&!g.point(0).action&&!g.point(1).stun&&!g.point(1).fall)this.trainingReset()
        return
      }
      if(this.mode===3){
        const t=g.teams[0],lesson=this.lesson()
        if(t.combo&&!this.cleared[lesson.key]&&R.progress(t,lesson)===lesson.steps.length){
          this.cleared[lesson.key]=true;this.sound.play('win')
        }
      }
      if(g.done){
        this.go('result')
        const win=g.winner>=0&&(g.winner===0||this.mode===2||this.watching)
        this.sound.music(win?'win':'loss')
        this.sound.play('result',{win,draw:g.winner===-1,local:this.watching||this.mode===2,arcade:win&&this.mode===1&&this.round===R.stages.length-1,
          id:g.winner<0?undefined:g.point(g.winner).id,side:g.winner})
      }
    }
  }
  async function main(){
    const canvas=document.getElementById('arena')
    const [images]=await Promise.all([R.load(),Sound.prime().catch(e=>console.warn('Audio preload',e))])
    const a=new Arcade(canvas,images)
    window.game=a
    document.querySelector('#loader').remove()
    const recording=location.hash==='#capture'
    const openLink=()=>{
      const hash=location.hash
      if(hash==='#online'||hash.startsWith('#join')){
        if(a.screen==='home')new R.Online(a,hash)
      }else if(hash==='#ward'&&a.screen==='home'){
        a.mode=0;a.draft();a.arena=2
      }
    }
    openLink()
    window.addEventListener('hashchange',openLink)
    window.addEventListener('pagehide',()=>{if(a.online)a.online.link?.close()})
    window.addEventListener('pageshow',e=>{if(e.persisted&&a.online?.link)a.online.fail('left')})
    let last=performance.now(),ratio=0,dirty=true
    const clock=new R.FrameClock()
    const detail=R.Sets?.Detail&&new R.Sets.Detail()
    // The action layer is always 640 x 360. Composite it once, directly
    // into the display's pixel grid, with the HUD drawn at display density.
    // Leave small screens some downsampling for the type, and bound memory
    // on 4K monitors. Capture tools use a fixed 1280 x 720 for every frame.
    function fit(){
      ratio=window.devicePixelRatio||1
      const target=Math.round(canvas.getBoundingClientRect().width*ratio)
      const w=Math.max(960,Math.min(2560,target)),h=Math.round(w*9/16)
      if(canvas.width!==w||canvas.height!==h){
        canvas.width=w;canvas.height=h
      }
      // Only upscale the finished frame with nearest sampling when the
      // window exceeds the GPU budget, so the fighters keep sharp outlines.
      canvas.style.imageRendering=target>w?'pixelated':'auto'
      dirty=false
    }
    function animate(time){
      const resized=dirty||ratio!==window.devicePixelRatio
      if(resized)fit()
      if(detail){
        const arena=a.screen==='fight'?a.game?.stage:a.screen==='room'?a.arena:a.screen==='stage'||a.screen==='tour'?a.index:null
        const changing=a.paint.world?.changing||a.screen==='tour'&&!!a.tourCut
        a.paint.stageWidth=detail.step(time-last,canvas.width,arena==null?null:arena+'/'+a.renderer,changing)
      }
      const steps=clock.step(time-last)
      last=time
      for(let i=0;i<steps;i++)a.update()
      // A faster monitor may refresh twice or more per tick. Reuse the
      // canvas between updates unless its backing store just changed.
      if(steps||resized)a.paint.draw(a)
      requestAnimationFrame(animate)
    }
    if(!recording){
      fit()
      const resize=()=>{dirty=true}
      if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas)
      else window.addEventListener('resize',resize)
    }
    a.paint.draw(a)
    if(!recording)requestAnimationFrame(animate)
  }
  R.Arcade=Arcade
  main().catch(error=>{
    console.error(error)
    document.querySelector('#loader span').textContent='Could not load the game. Try npm start.'
  })
})(globalThis.Riot)
