'use strict'
;((R)=>{
  const $=query=>document.querySelector(query)
  const root=$('#player'), help=$('#help'), loader=$('#loader'), scrub=$('#scrub'), jump=$('#jump')
  const rival=$('#rival'),opponent=$('#opponent'),cast=$('#cast')
  const sides=['before','after'].map((key,i)=>({
    after:!!i, pane:$('article.'+key), ctx:$('article.'+key+' canvas').getContext('2d'),
    strip:$('.lanes .'+key), count:$('.'+key+' .badge span'), hold:$('.'+key+' .hold'),
    cards:$('article.'+key+' .cast')
  }))
  const trace=document.createElement('canvas').getContext('2d')
  const modes=['both','before','after'], speeds=[1,.5,.25,.1]
  const base=location.href.split('#')[0]
  const icon=(el,name)=>el.querySelector('use').setAttribute('href',base+'#'+name)
  for(const use of document.querySelectorAll('use'))use.setAttribute('href',base+'#'+use.dataset.icon)
  const wrap=(i,n)=>(i%n+n)%n
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
  const button=(name,click)=>{
    const el=document.createElement('button')
    el.textContent=name;el.onclick=click
    return el
  }
  let player,clip,fighter,item,items,groups,shownGroup,request=0,frame=0
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let speed=1,loop=true,tour=false,ghosts=false,withRival=false,all=false,last=0,partial=0

  // Both canvases use the same aperture. The CSS floor meets world y = ground
  // even when the canvas is letterboxed or the player is in fullscreen mode.
  function fit(){
    if(!clip)return
    if(clip.members){
      const slot=sides[root.dataset.mode==='after'?1:0].slots[0].canvas
      const {width,height}=slot.getBoundingClientRect()
      const scale=Math.min(width/clip.width,height/clip.height)
      const ground=(height-clip.height*scale)/2+clip.ground*scale
      root.style.setProperty('--ground',ground+'px')
      root.style.setProperty('--unit',scale*32+'px')
      root.style.setProperty('--inset','0px')
      return
    }
    const pane=sides[root.dataset.mode==='after'?1:0].pane
    const {width,height}=pane.getBoundingClientRect()
    if(!width||!height)return
    // Keep badges clear of the fighter, including on narrow phones. If the
    // clip already has side or top margins, we can use its entire height.
    const badges=sides.map(s=>s.count.parentElement)
    const band=Math.max(...badges.map(b=>b.offsetHeight))
    const margin=Math.max(...badges.map(b=>b.offsetWidth))
    const scale0=Math.min(width/clip.width,height/clip.height)
    const inset=(width-clip.width*scale0)/2>=margin||(height-clip.height*scale0)/2>=band?0:band
    const scale=Math.min(width/clip.width,(height-inset)/clip.height)
    const y=(height+inset)/2+scale*((clip.ground??clip.height*.9)-clip.height/2)
    root.style.setProperty('--inset',inset+'px')
    root.style.setProperty('--ground',y+'px')
    root.style.setProperty('--unit',scale*24+'px')
  }
  const observer=new ResizeObserver(fit)
  for(const {pane,count} of sides){
    observer.observe(pane)
    observer.observe(count.parentElement)
  }

  function cards(side){
    side.cards.hidden=!clip.members
    side.cards.replaceChildren()
    side.slots=[]
    if(!clip.members)return
    const names=side.after&&clip.members.some(m=>m.item.name!==clip.members[0].item.name)
    for(const {id,name,item:move,color} of clip.members){
      const el=button('',e=>{
        e.stopPropagation()
        if(!clip)return
        all=withRival=false
        const at=clip.repeat?frame%clip.members[id].take.length:frame
        select(chooseFighter(R.fighters[id],move.id),at)
      })
      const label=moveLabel(move)
      el.title=name+' / '+label+' · Zoom in'
      el.setAttribute('aria-label','Zoom in on '+name+', '+label)
      el.style.setProperty('--accent',color)
      el.classList.toggle('focus',id===fighter.id)
      const tag=document.createElement('span')
      tag.textContent=names?move.name:name
      if(names)tag.className='technique'
      const canvas=document.createElement('canvas')
      canvas.width=clip.width;canvas.height=clip.height
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingEnabled=false
      el.append(canvas,tag)
      side.cards.append(el)
      side.slots.push(ctx)
    }
  }
  // A timing bar is one continuous exposure of a pose. Reusing that pose
  // later adds a new bar without increasing the number of distinct drawings.
  function prepare(side){
    const {ctx,strip,count,after}=side
    ctx.canvas.width=clip.width;ctx.canvas.height=clip.height
    ctx.imageSmoothingEnabled=false
    cards(side)
    const poses=new Set(),bars=document.createDocumentFragment()
    side.at=[];side.active=null
    let run
    for(let t=0;t<clip.length;t++){
      const id=clip.cel(t,after)
      if(!run||run.id!==id){
        if(id!=null)poses.add(id)
        const bar=bars.appendChild(document.createElement('i'))
        if(id==null)bar.className='finished'
        run={id,start:t,bar}
      }
      run.end=t+1
      side.at.push(run)
    }
    for(const r of new Set(side.at))r.bar.style.flexGrow=r.end-r.start
    strip.replaceChildren(bars)
    count.textContent=(clip.members?fighter.name+' · ':'')+poses.size+(poses.size===1?' pose':' poses')
  }
  function draw(ctx,t,after){
    ctx.clearRect(0,0,clip.width,clip.height)
    ctx.save()
    // Ghost exposures retain the paired framing but only trace the lead.
    clip.draw(ctx,t,after,ctx===trace)
    ctx.restore()
  }
  function ghost(side,t,tint){
    if(t<0||t>=clip.length)return
    draw(trace,t,side.after)
    trace.save()
    trace.globalCompositeOperation='source-in'
    trace.fillStyle=tint
    trace.fillRect(0,0,clip.width,clip.height)
    trace.restore()
    const target=clip.members?side.slots[fighter.id]:side.ctx
    target.drawImage(trace.canvas,0,0)
  }
  function show(t){
    if(!clip)return
    frame=t
    if(clip.rival&&opponent.textContent!==clip.rival(t))opponent.textContent=clip.rival(t)
    for(const side of sides){
      const {after,hold}=side,run=side.at[t]
      const ctx=clip.members?side.slots[fighter.id]:side.ctx
      if(run!==side.active){
        side.active?.bar.classList.remove('active')
        run.bar.classList.add('active')
        side.active=run
        const held=run.end-run.start
        hold.textContent=run.id==null?'Done':held+'-frame hold'
      }
      if(clip.members){
        side.slots.forEach((target,i)=>{
          target.clearRect(0,0,clip.width,clip.height)
          const pan=clip.drawMember(target,i,t,after)
          const el=target.canvas.parentElement
          el.style.setProperty('--pan',String(-pan/32))
          el.classList.toggle('done',!clip.repeat&&t>=clip.members[i].take.length)
        })
      }else draw(ctx,t,after)
      if(ghosts&&run.id!=null){
        ctx.save()
        ctx.globalCompositeOperation='destination-over'
        ctx.globalAlpha=.38
        ghost(side,run.start-1,'#ff7aa4')
        if(run.end<(clip.trackLength??clip.length))ghost(side,run.end,'#49edff')
        ctx.restore()
      }
    }
    scrub.value=t+1
    scrub.parentElement.style.setProperty('--playhead',(t+.5)*100/clip.length+'%')
    const digits=String(clip.length).length
    $('#frame').textContent=String(t+1).padStart(digits,'0')+' / '+clip.length
    const phase=clip.phases?.findLast(p=>p.frame<=t)?.name
    $('#phase').textContent=phase||Number((clip.length/60).toFixed(2))+' s'
    scrub.setAttribute('aria-valuetext','Frame '+(t+1)+' of '+clip.length+(phase?', '+phase:''))
  }
  let addressTime=0,addressTimer
  function bookmark(){
    if(!clip)return
    // Dragging a scrubber can dispatch input events faster than the browser's
    // history rate limit. Coalesce only the URL updates, never the drawings.
    clearTimeout(addressTimer)
    const now=performance.now()
    if(now-addressTime<120){
      addressTimer=setTimeout(bookmark,125-(now-addressTime))
      return
    }
    const hash='#'+fighter.name.toLowerCase()+'/'+encodeURIComponent(item.id)+(running?'':'/'+(frame+1))+
      (clip.members?'/cast':clip.rival?'/rival':'')
    if(hash!==location.hash){
      history.replaceState(null,'',base+hash)
      addressTime=now
    }
  }
  function play(on){
    running=on
    partial=last=0
    root.classList.toggle('playing',running)
    icon($('#toggle'),on?'pause':'play')
    $('#toggle').setAttribute('aria-label',on?'Pause':'Play')
    bookmark()
  }
  function toggle(){
    if(!clip)return
    if(!running&&frame===clip.length-1)show(0)
    play(!running)
  }
  function seek(t){
    if(!clip)return
    show(loop?wrap(t,clip.length):Math.min(clip.length-1,Math.max(0,t)))
    play(false)
  }
  function step(dir,pose=false){
    if(!clip)return
    if(!pose)return seek(frame+dir)
    const {at}=sides[root.dataset.mode==='before'?0:1],run=at[frame]
    if(dir>0)seek(run.end)
    else if(run.start===0&&!loop)seek(0)
    else seek(at[wrap(run.start-1,clip.length)].start)
  }
  function changeSpeed(){
    speed=speeds[wrap(speeds.indexOf(speed)+1,speeds.length)]
    $('#speed').textContent=speed+'×'
    $('#speed').setAttribute('aria-label','Change playback speed, current speed '+speed+'×')
  }
  function changeLoop(){
    pressed($('#tour'),tour=false)
    pressed($('#loop'),loop=!loop)
  }
  function changeTour(){
    pressed($('#tour'),tour=!tour)
    pressed($('#loop'),loop=!tour)
    if(tour&&!running)toggle()
  }
  function changeGhosts(){
    pressed($('#ghosts'),ghosts=!ghosts)
    show(frame)
  }
  function changeRival(){
    if(rival.disabled)return
    if(!all){
      withRival=!withRival
      return select(item,frame)
    }
    withRival=true
    all=false
    select(chooseFighter(fighter,item.id),frame)
  }
  function changeCast(){
    if(cast.disabled)return
    const at=clip?.repeat?frame%clip.members[fighter.id].take.length:frame
    all=!all
    withRival=false
    select(chooseFighter(fighter,item.id),at)
  }
  function view(mode){
    root.dataset.mode=mode
    for(const el of document.querySelectorAll('[data-view]'))pressed(el,mode===el.dataset.view)
    fit()
  }
  function cycleView(){view(modes[wrap(modes.indexOf(root.dataset.mode)+1,modes.length)])}
  for(const el of document.querySelectorAll('[data-view]'))el.onclick=()=>view(el.dataset.view)
  for(const {pane,after} of sides)pane.onclick=()=>view(root.dataset.mode==='both'?(after?'after':'before'):'both')
  $('#toggle').onclick=toggle
  $('#prev').onclick=e=>step(-1,e.shiftKey)
  $('#next').onclick=e=>step(1,e.shiftKey)
  $('#speed').onclick=changeSpeed
  $('#loop').onclick=changeLoop
  $('#tour').onclick=changeTour
  rival.onclick=changeRival
  cast.onclick=changeCast
  $('#ghosts').onclick=changeGhosts
  scrub.oninput=()=>seek(Number(scrub.value)-1)
  scrub.onpointerdown=()=>play(false)
  function fullButton(){
    const active=!!document.fullscreenElement||root.classList.contains('expanded')
    icon($('#full'),active?'exit':'enter')
    const label=active?'Exit full screen':'Full screen'
    $('#full').setAttribute('aria-label',label)
    $('#full').title=label+' (F)'
    for(const el of document.querySelectorAll('header,#fighters'))el.inert=active
  }
  async function full(){
    if(document.fullscreenElement)return document.exitFullscreen()
    if(document.fullscreenEnabled&&!root.classList.contains('expanded')){
      try{return await root.requestFullscreen()}
      catch{/* A gamepad press or embedded page can lack fullscreen permission. */}
    }
    root.classList.toggle('expanded')
    fullButton()
  }
  $('#full').onclick=full
  document.addEventListener('fullscreenchange',fullButton)

  // Keep corresponding moves selected across the cast. A fighter-specific
  // move uses the same slot in its group when its id doesn't exist on the next.
  const moveLabel=m=>m.kind==='miss'&&m.heavy?'Heavy '+m.name:m.name
  function chooseFighter(f,id){
    const prevGroup=item?.group,slot=groups?.get(prevGroup)?.indexOf(item)
    fighter=f
    items=all?player.shared(f.id):player.clips(f.id)
    groups=new Map()
    const options=document.createDocumentFragment()
    for(const move of items){
      if(!groups.has(move.group))groups.set(move.group,[])
      groups.get(move.group).push(move)
    }
    $('#groups').replaceChildren(...Array.from(groups,([group,list])=>{
      const opt=options.appendChild(document.createElement('optgroup'))
      opt.label=group
      for(const m of list)opt.append(new Option(moveLabel(m),m.id))
      return button(group,()=>{if(group!==item.group)select(list[0])})
    }))
    jump.replaceChildren(options)
    for(const el of $('#fighters').children)pressed(el,Number(el.dataset.id)===f.id)
    $('#who').textContent=f.name
    return items.find(m=>String(m.id)===id)||
      (id===undefined&&(items.find(m=>m.id===item?.id)||groups.get(prevGroup)?.[slot]))||items[0]
  }
  function fail(err){
    console.error(err)
    loader.hidden=false
    $('#loader strong').textContent='Couldn’t load the animation'
    $('#loader div').hidden=true
    $('#loader button').hidden=false
  }
  $('#loader button').onclick=()=>location.reload()
  async function select(move,start=0,paused=false){
    const ticket=++request
    const group=groups.get(move.group)
    if(group!==shownGroup){
      shownGroup=group
      $('#moves').replaceChildren(...group.map(m=>button(moveLabel(m),()=>select(m))))
      for(const [name,max] of Object.entries({columns:11,tablet:8,phone:3})){
        const rows=Math.ceil(group.length/max)
        $('#moves').style.setProperty('--'+name,Math.ceil(group.length/rows))
      }
    }
    item=move
    frame=start
    if(paused)running=false
    const pair=withRival&&item.rival&&!all
    cast.disabled=!player.shared(fighter.id).some(m=>m.id===item.id)
    pressed(cast,all)
    cast.title=cast.disabled?'Choose an action shared by all eight fighters':all?'Zoom in on '+fighter.name+' (C)':'Compare the cast (C)'
    root.classList.toggle('lineup',all)
    rival.disabled=!item.rival
    pressed(rival,pair)
    const castLabel=item.id==='trinity'?'rival and both partners':'rival'
    rival.title=item.rival?(pair?'Hide ':'Show ')+castLabel+' (R)':'Solo move · Choose a combat move to see the rival'
    $('#move').textContent=item.name
    $('#heavy').hidden=!item.heavy
    const description=(item.kind==='miss'?'Miss · ':'')+(item.heavy?'Heavy ':'')+item.name
    $('.choice').title=fighter.name+' / '+description
    jump.value=item.id
    for(const el of $('#groups').children)pressed(el,el.textContent===item.group)
    Array.from($('#moves').children).forEach((el,i)=>pressed(el,group[i]===item))
    root.setAttribute('aria-busy','true')
    clip=null
    const wait=setTimeout(()=>{if(ticket===request)loader.hidden=false},130)
    try{
      const result=await (all?player.lineup(fighter.id,item.id):player.clip(fighter.id,item.id,pair))
      if(ticket!==request)return
      clip=result
      if(!clip?.length)throw new Error('Empty clip')
      scrub.max=clip.length
      trace.canvas.width=clip.width;trace.canvas.height=clip.height
      trace.imageSmoothingEnabled=false
      sides.forEach(prepare)
      $('#legend').textContent=clip.members?
        'Choose a portrait to follow its timing. Tap a fighter to zoom in.':clip.airCounts?
        'Airborne poses '+clip.airCounts.join(' → ')+'. Totals include takeoff and landing.':
        'Each bar holds one pose. Wider bars last longer.'
      $('#legend').hidden=!!clip.rival
      $('#matchup').hidden=!clip.rival
      const partners=clip.partners.length?' with '+clip.partners.join(' and '):''
      $('#partners').textContent=partners?'With '+clip.partners.join(' and ')+' · ':''
      $('#tracked').textContent=fighter.name
      fit()
      show(Math.max(0,Math.min(clip.length-1,start)))
      play(running)
      root.setAttribute('aria-busy','false')
      loader.hidden=true
      if(!tour)$('#status').textContent=(clip.members?'All eight fighters. ':'')+
        fighter.name+', '+description+partners+(clip.rival?' against '+clip.rival(frame):'')+
        '. Before '+sides[0].count.textContent+'. After '+sides[1].count.textContent+'.'
    }catch(err){if(ticket===request)fail(err)}
    finally{clearTimeout(wait)}
  }
  function fromUrl(){
    const [name,id,at,mode]=location.hash.slice(1).split('/')
    withRival=at==='rival'||mode==='rival'
    let decoded
    try{decoded=decodeURIComponent(id||'')}catch{decoded=''}
    const f=R.fighters.find(f=>f.name.toLowerCase()===name.toLowerCase())||R.fighters[0]
    all=(at==='cast'||mode==='cast')&&player.shared(f.id).some(m=>m.id===decoded)
    if(all)withRival=false
    const t=Number(at)
    select(chooseFighter(f,decoded),Number.isInteger(t)?t-1:0,t>0)
  }
  function focus(f){
    select(chooseFighter(f),all?frame:0)
  }
  function nextFighter(dir){
    const at=R.fighters.indexOf(fighter)
    focus(R.fighters[wrap(at+dir,R.fighters.length)])
  }
  function nextMove(dir){select(items[wrap(items.indexOf(item)+dir,items.length)])}
  function continueTour(){
    const next=items[items.indexOf(item)+1]
    if(next||all)select(next||items[0])
    else select(chooseFighter(R.fighters[wrap(R.fighters.indexOf(fighter)+1,R.fighters.length)],''))
  }
  function nextGroup(dir){
    const list=Array.from(groups.keys())
    select(groups.get(list[wrap(list.indexOf(item.group)+dir,list.length)])[0])
  }
  let tabbing=false
  window.addEventListener('pointerdown',()=>{tabbing=false})
  jump.onchange=()=>{
    select(items.find(m=>String(m.id)===jump.value))
    if(!tabbing)jump.blur()
  }
  async function boot(){
    player=await R.motion.open()
    for(const f of R.fighters){
      const el=button('',()=>focus(f))
      el.dataset.id=f.id
      const face=new Image()
      face.alt='';face.src=R.asset('fighters/face'+f.id+'.webp')
      face.style.setProperty('--eye',[42,47,8,48,23,37,27,22][f.id]+'%')
      el.append(face,document.createElement('span'))
      el.lastElementChild.textContent=f.name
      $('#fighters').append(el)
    }
    window.addEventListener('hashchange',fromUrl)
    fromUrl()
  }

  const bindings=[
    ['Play / pause','Space','✕','A'],
    ['Frame','← →','D-pad ← →'],
    ['Move','↑ ↓','D-pad ↑ ↓'],
    ['Fighter','Q E / 1–8','L1 R1','LB RB'],
    ['Group','[ ]','L2 R2','LT RT'],
    ['Pose','Shift + ← →','Right stick ← →'],
    ['View','V','□','X'],
    ['Cast','C','Right stick ↓'],
    ['Rival','R','Right stick ↑'],
    ['Ghosts','G','○','B'],
    ['Speed','S','△','Y'],
    ['Loop','L','L3','LS'],
    ['Play all','T','Share','View'],
    ['Full screen','F','R3','RS'],
    ['Controls','?','Options','Menu']
  ]
  let input,layout
  function prompts(device,kind=layout||'ps'){
    if(input===device&&layout===kind)return
    input=device;layout=kind
    icon($('#controls'),device==='pad'?'pad':'keys')
    const ps=kind==='ps'
    $('#controller').textContent=ps?'PlayStation':'Xbox'
    $('#bindings').replaceChildren()
    $('#hints').replaceChildren()
    bindings.forEach(([action,key,sony,xbox],i)=>{
      const row=$('#bindings').insertRow()
      const pad=ps?sony:xbox||sony
      for(const label of [action,key,pad])row.insertCell().textContent=label
      if(ps&&['✕','○','□','△'].includes(pad))row.cells[2].className='symbol'
      if(i<3){
        const tip=document.createElement('span')
        const token=document.createElement('kbd')
        token.textContent=input==='pad'?pad:key
        tip.append(token,i===0?'Play':action)
        $('#hints').append(tip)
      }
    })
  }
  function controls(){
    if(help.open)return help.close()
    help.showModal()
    help.scrollTop=0
  }
  $('#controls').onclick=controls
  $('#close').onclick=()=>help.close()
  help.addEventListener('click',e=>{
    const box=help.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)help.close()
  })
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Tab')tabbing=true
    prompts('keyboard')
    if(e.key==='?'){e.preventDefault();if(!e.repeat)controls();return}
    if(!help.open&&e.key==='Escape'&&root.classList.contains('expanded')){full();return}
    if(help.open||!item||e.target===jump)return
    if(e.code==='Space'&&tabbing&&e.target.matches('button,a'))return
    if(e.repeat&&!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
    const key=e.key.toLowerCase()
    switch(key){
      case ' ':toggle();break
      case 'arrowleft':step(-1,e.shiftKey);break
      case 'arrowright':step(1,e.shiftKey);break
      case 'arrowup':nextMove(-1);break
      case 'arrowdown':nextMove(1);break
      case 'q':nextFighter(-1);break
      case 'e':nextFighter(1);break
      case '[':nextGroup(-1);break
      case ']':nextGroup(1);break
      case 'home':seek(0);break
      case 'end':if(clip)seek(clip.length-1);break
      case 'b':view('before');break
      case 'a':view('after');break
      case 'v':cycleView();break
      case 'escape':view('both');break
      case 's':changeSpeed();break
      case 'r':changeRival();break
      case 'c':changeCast();break
      case 'g':changeGhosts();break
      case 'l':changeLoop();break
      case 't':changeTour();break
      case 'f':full();break
      default:
        if(!/^[1-8]$/.test(key))return
        focus(R.fighters[Number(key)-1])
    }
    e.preventDefault()
  })
  const padActions={
    0:toggle, 1:changeGhosts, 2:cycleView, 3:changeSpeed, 4:()=>nextFighter(-1), 5:()=>nextFighter(1),
    6:()=>nextGroup(-1), 7:()=>nextGroup(1), 8:changeTour, 9:controls, 10:changeLoop, 11:full,
    12:()=>nextMove(-1), 13:()=>nextMove(1), 14:()=>step(-1), 15:()=>step(1),
    16:()=>step(-1,true), 17:()=>step(1,true), 18:changeRival, 19:changeCast
  }
  let padId,held={},canPoll=!!navigator.getGamepads
  function poll(now){
    if(!canPoll||!item)return
    let pad
    try{pad=Array.from(navigator.getGamepads()).find(p=>p?.connected)}
    catch{canPoll=false;return}
    if(!pad){
      if(padId!==undefined){padId=undefined;prompts('keyboard')}
      return
    }
    const kind=/054c|sony|dualshock|dualsense|playstation|^wireless controller/i.test(pad.id)?'ps':'xbox'
    if(padId!==pad.id){padId=pad.id;held={};prompts('pad',kind)}
    const [x,y,r=0,up=0]=pad.axes
    // A vertical flick toggles once. Return to neutral before a new one.
    let flick=0
    if(held[18]||held[19]){
      if(Math.hypot(r,up)>.35)flick=held[18]?-1:1
    }else if(Math.abs(up)>.7&&Math.abs(r)<.4)flick=Math.sign(up)
    const sticks={12:y<-.6,13:y>.6,14:x<-.6,15:x>.6,16:!flick&&r<-.6,17:!flick&&r>.6,18:flick<0,19:flick>0}
    for(const [key,act] of Object.entries(padActions)){
      if(!sticks[key]&&!(key<16&&pad.buttons[key]?.pressed)){delete held[key];continue}
      if(held[key]&&(key<12||key>=18||now<held[key]))continue
      held[key]=now+(held[key]?key<14?180:75:360)
      prompts('pad',kind)
      if(!help.open)act()
      else if(key==='9'||key==='1'||key==='0')help.close()
      else if(key==='12'||key==='13')help.scrollBy(0,key==='12'?-90:90)
    }
  }
  function tick(now){
    if(!document.hidden){
      poll(now)
      if(clip&&running&&!help.open&&last){
        partial+=Math.min(now-last,120)*.06*speed
        const n=Math.floor(partial)
        if(n){
          partial-=n
          if(tour&&frame+n>=clip.length)continueTour()
          else if(!loop&&frame+n>=clip.length){show(clip.length-1);play(false)}
          else show((frame+n)%clip.length)
        }
      }
      last=now
    }
    requestAnimationFrame(tick)
  }
  document.addEventListener('visibilitychange',()=>{last=0})
  prompts('keyboard')
  boot().catch(fail)
  requestAnimationFrame(tick)
})(globalThis.Riot)
