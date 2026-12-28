// Three cameras, one match. The move viewer supplies the same input
// sequence used by the game's guide, including charges, counters and tags.
'use strict'
;((R)=>{
  const $=q=>document.querySelector(q)
  const rack=$('.monitors'),scrub=$('#seek'),speed=$('#speed')
  const p1=$('#left'),p2=$('#right'),heavy=$('#power input'),status=$('#status')
  const activeKey='rift-broadcast'
  const styles=[],rates=[1,.5,.25],routes=['#snes','#ink','#pocket']
  const arena=document.createElement('canvas')
  arena.id='arena';arena.width=1280;arena.height=720
  let inArena=false,arenaFrame
  let images,clip,frame=0,last=0,elapsed=0,rate=0,row=1,solo=-1,style=0
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
  function tune(value,save=true){
    style=value
    $('#saved').textContent='In use · '+R.broadcastStyles[value]
    styles.forEach(({el},i)=>{
      el.classList.toggle('selected',i===style)
      el.querySelector('.tune').setAttribute('aria-pressed',i===style)
      el.querySelector('.legend b span').textContent=i===style?'In use':'Use style'
    })
    if(!save)return
    status.textContent=R.broadcastStyles[value]+' selected for Neon Ward.'
    try{localStorage.setItem(activeKey,String(value))}catch{
      $('#saved').textContent='Preview only'
      styles[value].el.querySelector('.legend b span').textContent='Preview'
      status.textContent='Browser storage is blocked. This choice only applies to this preview.'
    }
  }
  function camera(enabled){
    inArena=enabled&&solo>=0&&typeof R.wardArena==='function'
    $('#screenOnly').setAttribute('aria-pressed',!inArena)
    $('#inArena').setAttribute('aria-pressed',inArena)
    if(inArena)styles[solo].c.canvas.after(arena)
    else{arena.remove();arenaFrame=null}
    rack.classList.toggle('arena',inArena)
  }
  // Enlarging and switching feeds are previews only. Never overwrite a
  // player's saved choice when opening a shared link or using Back.
  function show(i,focus=false){
    const prior=solo
    solo=i
    document.title=(solo>=0?R.broadcastStyles[solo]+' • ':'')+'Ward TV • Rift Riot'
    $('main').classList.toggle('focused',solo>=0)
    $('.focusBar').hidden=solo<0
    $('.intro').hidden=solo>=0
    rack.classList.toggle('single',solo>=0)
    for(const [id,{el,channel}] of styles.entries()){
      el.hidden=solo>=0&&id!==solo
      channel.setAttribute('aria-pressed',id===solo)
      const zoom=el.querySelector('.expand')
      zoom.setAttribute('aria-expanded',id===solo)
      zoom.querySelector('use').setAttribute('href',id===solo?'#exit':'#zoom')
      zoom.title=id===solo?'Compare all (Esc)':'Enlarge '+R.broadcastStyles[id]
      zoom.setAttribute('aria-label',zoom.title)
    }
    camera(inArena)
    draw()
    if(!focus)return
    if(solo<0&&prior>=0)styles[prior].el.querySelector('.expand').focus()
    else if(prior<0&&solo>=0){
      $('#compare').focus({preventScroll:true})
      window.scrollTo(0,0)
    }
  }
  function expand(i){
    if(solo===i)return
    const url=new URL(location.href)
    url.hash=routes[i]||''
    try{history.pushState(null,'',url)}catch{location.hash=url.hash}
    show(i,true)
  }
  function screens(){
    const format=['SNES inspired','Arcade ink','4-tone handheld']
    try{style=Number(localStorage.getItem(activeKey))}catch{}
    if(!Number.isInteger(style)||!R.broadcastStyles[style])style=0
    R.broadcastStyles.forEach((name,i)=>{
      const el=$('#screen').content.firstElementChild.cloneNode(true)
      el.setAttribute('aria-label',name+' · '+format[i])
      el.querySelector('small').textContent='0'+(i+1)
      el.querySelector('strong').textContent=name
      el.querySelector('strong').dataset.format=format[i]
      el.querySelector('.legend>span').textContent=format[i]
      el.querySelector('.tune').setAttribute('aria-label','Use '+name+' in Neon Ward')
      el.querySelector('.tune').onclick=()=>tune(i)
      el.querySelector('.expand').onclick=()=>expand(i)
      rack.append(el)
      const channel=document.createElement('button')
      channel.textContent='0'+(i+1)
      channel.title='Preview '+name
      channel.setAttribute('aria-label',channel.title)
      channel.onclick=()=>expand(i)
      $('#channels').append(channel)
      styles.push({el,channel,c:el.querySelector('.feed').getContext('2d',{alpha:false})})
    })
    $('#compare').onclick=()=>expand(-1)
    $('#view').hidden=typeof R.wardArena!=='function'
    $('#screenOnly').onclick=()=>{if(inArena){camera(false);draw()}}
    $('#inArena').onclick=()=>{if(!inArena){camera(true);draw()}}
    tune(style,false)
    show(routes.indexOf(location.hash))
    addEventListener('hashchange',()=>show(routes.indexOf(location.hash)))
  }
  function stage(game){
    if(arenaFrame?.game===clip.game&&arenaFrame.frame===frame&&arenaFrame.style===solo)return
    try{
      if(R.wardArena(arena,images,game,solo)!==false){
        arenaFrame={game:clip.game,frame,style:solo}
        return
      }
    }catch(e){console.warn('Neon Ward preview unavailable',e)}
    camera(false)
    $('#view').hidden=true
    $('#noArena').hidden=false
  }
  function draw(){
    if(!clip)return
    const game=R.wardShot?R.wardShot(clip.game):clip.game
    if(inArena)stage(game)
    if(!inArena)for(const [i,{el,c}] of styles.entries()){
      if(el.hidden)continue
      const feed=R.broadcastFeed(images,game,i)
      if(c.canvas.width!==feed.width)c.canvas.width=feed.width
      if(c.canvas.height!==feed.height)c.canvas.height=feed.height
      c.drawImage(feed,0,0)
    }
    const digits=n=>String(n).padStart(3,'0')
    $('#frame').textContent=digits(frame)+' / '+digits(last)
    scrub.value=frame
    scrub.style.setProperty('--fill',100*frame/last+'%')
  }
  function seek(n){
    if(!clip)return
    if(n<frame){clip.reset();frame=0}
    for(;frame<n;frame++)clip.step()
    draw()
  }
  function play(state){
    running=state
    elapsed=0
    $('#play use').setAttribute('href',running?'#pauseIcon':'#playIcon')
    $('#play').setAttribute('aria-label',running?'Pause':'Play')
  }
  function moves(){
    const choices=R.guideMoves[p1.selectedIndex]
    const buttons=choices.map(({move,category},i)=>{
      const btn=document.createElement('button')
      btn.textContent=move.name
      btn.title=category+' • '+move.name
      btn.setAttribute('aria-pressed',i===row)
      if(move.cost)btn.dataset.hyper=''
      btn.onclick=()=>{
        row=i
        for(const [n,b] of buttons.entries())b.setAttribute('aria-pressed',n===row)
        heavy.checked=false
        cue()
      }
      return btn
    })
    $('#moves').replaceChildren(...buttons)
    heavy.checked=false
  }
  function cue(initial=false){
    const id=p1.selectedIndex,other=p2.selectedIndex
    const bench=R.fighters.map(f=>f.id).filter(n=>n!==id&&n!==other)
    clip=new R.MovePreview(id,row,bench.slice(0,2),heavy.checked)
    clip.config.p2=[other,...bench.slice(2,4)]
    clip.config.stage=2
    $('#power').hidden=!R.heavies[clip.entry.move.id]
    clip.reset()
    // Time the complete move with this exact target. A grab and a
    // projectile may have different lengths even for the same pair.
    let best=-1,highlight=0
    for(last=0;last<540&&clip.hold<38;last++){
      clip.step()
      const g=clip.game,a=g.point(0).action
      if(!a||g.cinema)continue
      // For a paused preview, favor the extended attack and mid-flight
      // projectile over windup, recovery or the pre-hyper freeze.
      const score=(R.active(a)?5:0)+(g.shots.length?5:0)-
        Math.abs(a.t-a.m.start-Math.min(12,a.m.active*.4))*.08
      if(score>best){best=score;highlight=last+1}
    }
    clip.reset();frame=elapsed=0
    scrub.max=last
    for(const target of [p1,p2]){
      const face=target.parentElement.querySelector('img')
      face.src=images['face'+target.selectedIndex].src
    }
    // A paused card opens on the attack so each option can be inspected.
    const fire=Math.min(last,clip.fireAt+clip.entry.move.start+12)
    seek(initial?fire:running?0:highlight||fire)
  }
  function controls(){
    for(const target of [p1,p2]){
      for(const f of R.fighters)target.add(new Option(f.name,String(f.id)))
      target.selectedIndex=target===p1?0:4
      target.onchange=()=>{if(target===p1)moves();cue()}
    }
    $('#swap').onclick=()=>{
      const rival=p2.selectedIndex
      p2.selectedIndex=p1.selectedIndex;p1.selectedIndex=rival
      moves();cue()
    }
    heavy.onchange=()=>cue()
    $('#play').onclick=()=>play(!running)
    $('#prev').onclick=()=>{play(false);seek(frame?frame-1:last)}
    $('#next').onclick=()=>{play(false);seek(frame===last?0:frame+1)}
    scrub.oninput=()=>{play(false);seek(Number(scrub.value))}
    speed.onclick=()=>{
      rate=(rate+1)%rates.length
      speed.textContent=rates[rate]+'×'
    }
    addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input'))return
      if(e.code==='Escape'&&solo>=0)expand(-1)
      else if(e.code==='ArrowLeft')$('#prev').click()
      else if(e.code==='ArrowRight')$('#next').click()
      else if(e.code==='Space'&&!e.repeat&&!e.target.matches('button:focus-visible'))play(!running)
      else if(/^[123]$/.test(e.key)){if(solo>=0)expand(-1);tune(+e.key-1)}
      else return
      e.preventDefault()
    })
    play(running)
    moves()
    cue(true)
  }
  let previous
  function update(now){
    if(previous&&running){
      elapsed+=Math.min(80,now-previous)*rates[rate]*.06
      const n=Math.floor(elapsed)
      if(n){elapsed-=n;seek((frame+n)%(last+1))}
    }
    previous=now
    requestAnimationFrame(update)
  }
  async function init(){
    screens()
    if(location.protocol==='file:'&&!globalThis.RiftCast){
      await new Promise((done,fail)=>{
        const tag=document.createElement('script')
        tag.onload=done;tag.onerror=fail;tag.src='assets/cast.js';document.head.append(tag)
      })
    }
    images=await R.load({covers:false})
    controls()
    $('#loader').hidden=true
    requestAnimationFrame(update)
  }
  init().catch(e=>{
    console.error(e)
    $('#loader strong').textContent='Could not load the fighters'
    const button=document.createElement('button')
    button.onclick=()=>location.reload()
    button.textContent='Retry'
    $('#loader>div').append(button)
  })
})(globalThis.Riot)
