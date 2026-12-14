// This player draws the real game twice. The recording is optional and
// provides synchronized sound only. No MP4 frames are used for the picture.
'use strict'
;(()=>{
  const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q))
  const main=$('main'),stage=$('#stage'),divider=$('#divider')
  const slider=$('#time'),play=$('#play'),modeButtons=all('[data-mode]')
  const lab=Riot.lightReplay
  const {chart,frames,replay,draw}=lab||Riot.orbitReplay,seek=replay()
  const sections=chart.sections,video=window.riotArchive.find(r=>r.title===(lab?'Afterglow':'Orbital Velocity'))
  const audio=$('#soundtrack'),rate=[1,.5,.25]
  const panes=all('.pane')
  let blind=false,swap=false,random=false,split=.5,current=0,playing=false,enabled=false
  let player,at=0,started=0,speed=0,sound=false,dragging=false,loop=false
  const votes=new Map(),choices=all('#vote button')
  const shotIndex=()=>sections.findIndex(s=>s.end>current)
  const names=lab?{classic:'Base',gpu:'Cinema',tie:'Tie'}:{classic:'Canvas 2D',gpu:'WebGL 2',tie:'Tie'}
  const letter=renderer=>(renderer==='gpu')===random?'A':'B'
  const pad=n=>String(n).padStart(2,'0')
  const stamp=f=>Math.floor(f/3600)+':'+pad(Math.floor(f/60)%60)
  const icon=(button,id)=>$(button+' use').setAttribute('href',location.href.split('#')[0]+'#i-'+id)
  // The page's base URL points to the game assets, so keep SVG references
  // anchored to this document, even when opened directly over file://.
  for(const node of all('use'))node.setAttribute('href',location.href.split('#')[0]+node.getAttribute('href'))
  slider.max=frames-1
  if(video){
    $('#download').href='demos/'+video.url
    $('#download').hidden=$('#audio').hidden=false
    audio.src=$('#download').href
    audio.volume=.76
  }
  if(!document.fullscreenEnabled)$('#full').hidden=true
  const chapters=sections.map((s,i)=>{
    const b=document.createElement('button')
    const poster=video?.cues[i]?.poster||(lab&&window.riotArchive.find(r=>r.title==='World Tour')?.cues[i]?.poster)
    if(poster||!lab){
      const url=new URL(poster?'demos/'+poster:'assets/stages/7.webp',document.baseURI)
      b.style.setProperty('--poster','url("'+url.href+'")')
    }
    const name=document.createElement('strong'),time=document.createElement('small')
    if(poster){
      const preview=document.createElement('i')
      preview.className='preview'
      preview.setAttribute('aria-hidden','true')
      b.append(preview)
    }
    name.textContent=s.label;time.textContent=stamp(s.start);b.append(name,time)
    b.onclick=()=>jump(s.start)
    $('#scenes').append(b)
    if(i){
      const tick=document.createElement('i')
      tick.style.left=s.start/(frames-1)*100+'%'
      $('#ticks').append(tick)
    }
    return b
  })
  // A vote follows the actual renderer through swaps, scrubbing and layout
  // changes. Keep it in memory only and clear it at the next blind trial.
  const choice=i=>i===1?'tie':panes[i/2].dataset.renderer
  function score(){
    const index=shotIndex()
    $('#vote').hidden=!blind
    $('#hint').hidden=blind
    for(const el of all('.voting'))el.hidden=!blind
    if(blind){
      $('#pick').textContent='Pick • '+sections[index].label
      $('#count').textContent=votes.size+' / '+sections.length
      for(const [i,b] of choices.entries()){
        const id=choice(i)
        b.textContent=i===1?'Tie':letter(id)
        b.setAttribute('aria-pressed',String(votes.get(index)===id))
      }
    }else if(votes.size){
      const count=id=>[...votes.values()].filter(v=>id===v).length
      $('#hint').textContent='Your picks  •  '+names.classic+' '+count('classic')+'   /   '+names.gpu+' '+count('gpu')+'   /   Ties '+count('tie')
    }
    for(const [i,b] of chapters.entries()){
      const pick=votes.get(i)
      if(pick)b.dataset.pick=blind&&pick!=='tie'?letter(pick):names[pick]
      else delete b.dataset.pick
    }
  }
  function vote(i){
    if(!blind||!enabled)return
    const index=shotIndex(),id=choice(i)
    if(votes.get(index)===id)votes.delete(index)
    else votes.set(index,id)
    score()
  }
  for(const [i,b] of choices.entries())b.onclick=()=>vote(i)
  function labels(){
    for(const pane of panes){
      const render=pane.dataset.renderer
      pane.querySelector('b').textContent=blind?letter(render):names[render]
      pane.querySelector('canvas').setAttribute('aria-label',pane.querySelector('b').textContent+' stage')
    }
    const hints={wipe:'Drag the divider across the stage',pair:'Two full views of the same frame',one:lab?'Use Swap to switch lighting':'Use Swap to switch renderers'}
    $('#hint').textContent=hints[main.dataset.view]
    $('#blind span').textContent=blind?'Reveal':'Blind test'
    $('#blind').title=blind?'Reveal renderer names and your choices (B)':'Start a new blind test (B)'
    $('#blind').setAttribute('aria-pressed',String(blind))
    main.classList.toggle('blind',blind)
    score()
  }
  function order(){
    if(!player)return
    if(blind||!swap)desk?.close()
    for(const [i,slot] of panes.entries()){
      const view=player[Number(!!i!==swap)]
      slot.prepend(view.paint.c.canvas)
      slot.dataset.renderer=view.renderer
    }
    main.classList.toggle('swapped',swap)
    labels()
    if(lab&&enabled&&main.dataset.view==='one')render(current,true)
  }
  function move(x){
    split=Math.min(1,Math.max(0,x))
    stage.style.setProperty('--split',split*100+'%')
    divider.setAttribute('aria-valuenow',String(Math.round(100*split)))
  }
  function layout(index){
    const wasSolo=main.dataset.view==='one'
    if(index!==2)desk?.close()
    main.dataset.view=modeButtons[index].dataset.mode
    modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    if(index===0&&(split===1||!split))move(.5)
    labels()
    if(lab&&enabled&&wasSolo&&index!==2)render(current,true)
  }
  function buttonState(){
    icon('#play',playing?'pause':'play')
    play.setAttribute('aria-label',playing?'Pause':'Play')
    icon('#audio',sound?'volume':'muted')
    $('#audio').setAttribute('aria-label',sound?'Mute sound':'Turn on sound')
  }
  function pause(){
    playing=false
    audio.pause()
    buttonState()
  }
  function sync(){
    at=current
    started=performance.now()
    if(playing&&sound){
      audio.currentTime=current/60
      audio.playbackRate=rate[speed]
      audio.play().catch(err=>{
        if(err.name==='AbortError')return
        sound=false;buttonState();$('#hint').textContent='Sound unavailable in this browser'
      })
    }
  }
  function render(frame,force=false){
    if(!player||frame===current&&!force)return
    const previous=shotIndex()
    current=frame
    try{
      const state=seek(frame)
      for(const {paint,renderer} of player){
        if(lab&&main.dataset.view==='one'&&renderer!==panes[0].dataset.renderer)continue
        draw(paint,frame,state,renderer)
      }
      slider.value=frame
      slider.style.setProperty('--done',100*frame/(frames-1)+'%')
      $('#counter').textContent=stamp(frame)+'.'+pad(Math.floor((frame%60)*100/60))
      $('#counter').title='Frame '+(frame+1)+' of '+frames
      $('#tag').textContent='Frame '+(frame+1)+' / '+frames
      if(force||previous!==shotIndex()){
        for(let i=0;i<chapters.length;i++)chapters[i].setAttribute('aria-current',String(sections[i]===state.shot))
        score()
      }
      if(!enabled){
        $('#problem').hidden=true
        $('#loader').hidden=true
        enabled=true
      }
    }catch(err){
      enabled=false;pause()
      $('#loader').hidden=true
      $('#problem p').textContent='Comparison paused. '+err.message
      $('#problem').hidden=false
    }
  }
  function jump(frame){
    render(Math.max(0,Math.min(frames-1,frame)))
    sync()
  }
  const desk=lab&&Riot.lightDesk({
    enter(){
      if(!enabled||blind)return
      swap=true;order();layout(2)
      return player[1].paint
    },
    refresh(){
      if(player&&enabled)render(current,true)
    }
  })
  function step(n){pause();jump(current+n)}
  function toggle(){
    if(!enabled)return
    if(playing){pause();return}
    if(current===frames-1)jump(loop?sections.at(-1).start:0)
    playing=true
    buttonState();sync()
  }
  function blindTest(){
    blind=!blind
    if(blind){
      votes.clear()
      random=Math.random()<.5
      swap=random
    }
    order()
  }
  function toggleAudio(){
    if(!video)return
    sound=!sound
    if(!sound)audio.pause()
    else if(!playing)toggle()
    else sync()
    buttonState()
  }
  function resolution(){
    if(!player)return
    const width=Number($('#resolution').value),height=width*9/16
    for(const {paint} of player){
      const c=paint.c.canvas
      if(c.width!==width){c.width=width;c.height=height}
    }
    $('#pixels').textContent=width+' × '+height+' per side'
    render(current,true)
  }
  for(const [i,b] of modeButtons.entries())b.onclick=()=>layout(i)
  $('#swap').onclick=()=>{swap=!swap;order()}
  $('#blind').onclick=blindTest
  $('#resolution').onchange=resolution
  $('#retry').onclick=()=>{
    if(player&&!player[1].paint.world?.gpuError)resolution()
    else location.reload()
  }
  play.onclick=toggle;$('#audio').onclick=toggleAudio
  $('#loop').onclick=()=>{
    loop=!loop
    $('#loop').setAttribute('aria-pressed',String(loop))
  }
  $('#prev').onclick=()=>step(-1)
  $('#next').onclick=()=>step(1)
  $('#speed').onclick=()=>{
    speed=(speed+1)%rate.length
    $('#speed').textContent=rate[speed]+'×'
    sync()
  }
  $('#full').onclick=async()=>{
    if(!document.fullscreenEnabled)return
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await main.requestFullscreen()
    }catch{$('#hint').textContent='Full screen unavailable'}
  }
  slider.oninput=()=>{pause();jump(Number(slider.value))}
  const position=e=>{
    const r=stage.getBoundingClientRect()
    move((e.clientX-r.left)/r.width)
  }
  stage.onpointerdown=e=>{
    if(main.dataset.view!=='wipe'||!enabled||e.button!==0)return
    stage.setPointerCapture(e.pointerId)
    dragging=true;position(e)
  }
  stage.onpointermove=e=>{if(dragging)position(e)}
  stage.onlostpointercapture=stage.onpointercancel=()=>{dragging=false}
  stage.ondblclick=()=>move(.5)
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!player)return
    const key=e.key.toLowerCase()
    if(e.target.closest('#desk')&&['arrowleft','arrowright',' '].includes(key))return
    if(key==='t'&&desk&&!e.repeat){desk.toggle();return}
    if(e.target.tagName==='SELECT'&&['arrowleft','arrowright',' '].includes(key))return
    if(key==='arrowleft'||key==='arrowright'){
      const d=key==='arrowleft'?-1:1
      if(e.target===divider)move(split+d*.025)
      else step(d*(e.shiftKey?60:1))
    }else if(e.repeat)return
    else if(key===' ')toggle()
    else if(key==='x')$('#swap').click()
    else if(key==='b')blindTest()
    else if(key==='l')$('#loop').click()
    else if(blind&&['q','w','e'].includes(key))vote('qwe'.indexOf(key))
    else if(key==='m')toggleAudio()
    else if(key==='f')$('#full').click()
    else if(['1','2','3'].includes(key))layout(+key-1)
    else return
    e.preventDefault()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  // Standard mapping for a DualShock 4. Only sample while this page is
  // visible and focused, so inspecting a replay cannot send inputs elsewhere.
  let last=[],lastTime=0
  function controller(now){
    const pad=document.hasFocus()&&Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
    const dt=Math.min(50,now-lastTime);lastTime=now
    if(!pad){if(last.length){last=[];$('#keys').hidden=false;$('#pad').hidden=true}return}
    const held=pad.buttons.map(b=>b.pressed),down=n=>held[n]&&!last[n]
    if(!last.length){$('#keys').hidden=true;$('#pad').hidden=false;last=held;return}
    if(down(0))toggle()
    if(down(1))blindTest()
    if(down(2))$('#swap').click()
    if(down(3))layout((modeButtons.findIndex(b=>b.dataset.mode===main.dataset.view)+1)%3)
    if(down(11))$('#loop').click()
    if(desk)desk.controller(pad,down,dt)
    if(blind&&(down(4)||down(5)||down(9)))vote(down(4)?0:down(5)?2:1)
    if(down(14)||down(15))step(down(14)?-1:1)
    if(down(12)||down(13)){
      const i=sections.findIndex(s=>s.end>current),n=sections.length
      jump(sections[(i+n+(down(12)?-1:1))%n].start)
    }
    const x=pad.axes[0]
    if(main.dataset.view==='wipe'&&Math.abs(x)>.14)move(split+dt*x*.00076)
    last=held
  }
  function tick(now){
    if(enabled)controller(now)
    if(playing){
      const frame=at+Math.floor(Math.max(0,now-started)*rate[speed]*.06)
      const s=sections[shotIndex()]
      if(loop&&frame>=s.end)jump(s.start+(frame-s.end)%(s.end-s.start))
      else if(frame>=frames){render(frames-1);pause()}
      else render(frame)
      if(sound&&!audio.paused&&!audio.seeking&&Math.abs(audio.currentTime-current/60)>.12)
        audio.currentTime=current/60
    }
    requestAnimationFrame(tick)
  }
  Riot.load().then(images=>{
    player=panes.map((pane,i)=>({
      paint:new Riot.Paint(pane.querySelector('canvas').getContext('2d',{alpha:false}),images),
      renderer:i?'gpu':'classic'
    }))
    if(location.hash==='#blind'){
      blindTest()
      layout(1)
    }else order()
    // Match high-density desktop displays without making a phone render two
    // 1440p scenes. The selector always overrides this initial suggestion.
    if(innerWidth>=960&&!lab){
      const px=Math.min(screen.width,screen.height*16/9)*devicePixelRatio
      $('#resolution').value=px>1920?'2560':px>1280?'1920':'1280'
    }
    resolution()
    const canvas=player[1].paint.world?.gpu?.canvas
    // Report loss even if the user has paused on a still. The game may fall
    // back to Canvas, but the comparison must never show two Canvas views.
    canvas?.addEventListener('webglcontextlost',()=>render(current,true))
    canvas?.addEventListener('webglcontextrestored',()=>render(current,true))
    requestAnimationFrame(tick)
  }).catch(err=>{
    $('#loader').hidden=true
    $('#problem p').textContent='Could not load the stage. '+err.message
    $('#problem').hidden=false
  })
})()
