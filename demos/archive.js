'use strict'
;(() => {
  const releases=window.riotArchive || []
  const $=selector=>document.querySelector(selector)
  const make=(tag,content='')=>{
    const elem=document.createElement(tag)
    elem.textContent=content
    return elem
  }
  const time=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
  const byId=id=>releases.find(r=>r.version===id)
  const firstBell=r=>r?.version==='v17'&&r.title==='First Bell'
  const drills=r=>firstBell(r)||r?.version==='v18'&&r.title==='On Model'
  const study=r=>r?.title==='Follow Through'||r?.title==='Rivals'
  const one=$('#first'),two=$('#second'),compare=$('#compare'),both=$('#both')
  const menu=$('#versions'),jumps=$('#chapters'),status=$('#status')
  const loop=$('#loop'),mode=$('#jumpMode'),scenery=$('#scenery'),fightStart=$('#fightStart')
  const views=[one,two].map(root=>({root,video:root.querySelector('video'),select:root.querySelector('select')}))
  const specials=$('#specials'),moves=$('#moves'),loopMove=$('#loopMove')
  const scenesNav=$('#scenes')
  const player=views[0].video
  const scenes=['Sunset Line','Moonfall','Neon Ward','Titan Falls','Cloud Express','Hadal Lift','Furnace Rush','Orbit Break']
  if(!releases.length){
    $('main').textContent='Your first recording will appear here when you finish a demo.'
    return
  }
  let twin=false,scenePair=false,markers=[],clean=false,repeat=null
  let featured,moveLoop,frameCheck
  compare.hidden=releases.length<2

  function load(view,release){
    if(view.release===release)return
    view.release=release
    const {root,video,select}=view
    video.pause()
    if(!release){
      video.removeAttribute('src')
      video.load()
      return
    }
    select.value=release.version
    video.style.aspectRatio=release.width?release.width+' / '+release.height:''
    video.poster=release.poster
    video.src=release.url
    video.setAttribute('aria-label',release.version+' '+release.title)
    root.querySelector('.meta span').textContent=[time(release.length),release.height+'p',release.sound].join('  •  ')
    root.querySelector('a[download]').href=release.url
  }
  function mark(){
    const at=views[0].video.currentTime
    const feature=views[0].release.scenes?.find(s=>at>=s.time-.13&&at<s.end)
    for(const [i,button] of [...scenesNav.children].entries()){
      if(feature===views[0].release.scenes[i])button.setAttribute('aria-current','true')
      else button.removeAttribute('aria-current')
    }
    const current=views[0].release.cues.findLast(c=>at>=c.time-.03)
    const index=markers.findIndex(([cue])=>cue===current||twin&&!scenePair&&cue.label===current?.arena)
    for(const [i,button] of [...jumps.children].entries()){
      if(i===index&&(!feature||twin))button.setAttribute('aria-current','true')
      else button.removeAttribute('aria-current')
    }
    if(!specials.hidden){
      const cue=feature?markers.find(([c])=>c.time>feature.time)?.[0]||markers[0][0]:markers[Math.max(0,index)][0]
      if(cue!==featured){
        featured=cue
        moves.setAttribute('aria-label',cue.fighter+' moves')
        while(moves.childElementCount>cue.moves.length)moves.lastElementChild.remove()
        while(moves.childElementCount<cue.moves.length){
          const button=make('button'),i=moves.childElementCount
          button.onclick=()=>start([featured.moves[i]])
          moves.append(button)
        }
        for(const [i,button] of [...moves.children].entries()){
          button.textContent=cue.moves[i].move
          button.setAttribute('aria-label',cue.fighter+' '+cue.moves[i].move)
        }
      }
      for(const [i,button] of [...moves.children].entries()){
        const m=cue.moves[i]
        if(at>=m.time-.01&&at<m.end-.01)button.setAttribute('aria-current','true')
        else button.removeAttribute('aria-current')
      }
    }
  }
  // These clips last only a measure. Check their actual presentation time
  // at the end of a frame so a short throw can finish before looping.
  function replayMove(at){
    if(moveLoop&&!player.seeking&&!player.paused&&at>=moveLoop.end-.02)player.currentTime=moveLoop.time
  }
  function watchFrame(_,frame){
    if(!moveLoop)return
    replayMove(frame.mediaTime)
    frameCheck=player.requestVideoFrameCallback(watchFrame)
  }
  function loopClip(clip){
    moveLoop=clip
    loopMove.setAttribute('aria-pressed',String(!!clip))
    if(frameCheck!==undefined)player.cancelVideoFrameCallback(frameCheck)
    frameCheck=clip?player.requestVideoFrameCallback?.(watchFrame):undefined
  }
  loopMove.onclick=()=>{
    if(moveLoop){loopClip(null);return}
    const at=player.currentTime
    const clip=featured.moves.find(m=>m.time<=at&&at<m.end)||featured.moves[0]
    loopClip(clip);start([clip])
  }
  if(!player.requestVideoFrameCallback)player.addEventListener('timeupdate',()=>replayMove(player.currentTime))
  function updatePlay(){
    both.textContent=views.some(v=>!v.video.paused)?'Pause both':'Play both'
  }
  function pause(){
    for(const {video} of views)video.pause()
  }
  function start(cues){
    if(cues&&twin&&loop.getAttribute('aria-pressed')==='true')repeat=cues
    if(cues&&moveLoop)loopClip(cues[0].moves?.[0]||cues[0])
    for(const [i,{video}] of views.entries()){
      if(i&&!twin)break
      if(cues)video.currentTime=twin&&!scenePair?cues[i].fight:clean?cues[i].clean:cues[i].time
      video.play().catch(err=>{
        if(err.name!=='AbortError'){
          status.hidden=false
          status.textContent='Press play on the video to continue. You can also save the MP4.'
        }
      })
    }
  }
  function setJumpPoint(finales){
    clean=finales
    scenery.setAttribute('aria-pressed',String(clean))
    fightStart.setAttribute('aria-pressed',String(!clean))
    if(twin)return
    for(const [i,button] of [...jumps.children].entries()){
      const item=markers[i][0]
      const idx=scenes.indexOf(item.arena||item.label)
      const bg=clean&&idx>=4?'world/'+['storm','vents','forge','horizon'][idx-4]:'stages/'+idx
      if(item.poster)button.style.setProperty('--scene','url("'+item.poster+'")')
      else if(idx!==-1)button.style.setProperty('--scene','url("../assets/'+bg+'.webp")')
      button.querySelector('small').textContent=time(clean?item.clean:item.time)
    }
  }
  function resetRepeat(){
    repeat=null
    loop.setAttribute('aria-pressed','false')
  }
  function checkLoop(i){
    if(!repeat||!twin)return
    const {video,release}=views[i]
    if(video.paused||video.seeking)return
    const next=release.cues[release.cues.indexOf(repeat[i])+1]
    const end=scenePair?next?.time:repeat[i].end??next?.time
    if(video.currentTime>=(end??release.length)-(scenePair?.1:.4))start(repeat)
  }
  function display(left,right){
    twin=!!right
    scenePair=!!(twin&&left.cues[0]?.scene&&right.cues[0]?.scene)
    const bell=firstBell(left),warmup=drills(left)
    // Match the fighter even when the two recordings use different orders.
    const follow=study(left)
    const fighters=!!(twin&&((warmup||follow)&&right.cues[0]?.fighter||
      (drills(right)||study(right))&&left.cues[0]?.fighter))
    const lab=left.title==='Afterglow',transit=left.title==='In Transit'
    const focus=left.title==='In Focus'||left.title==='Double Take'
    const run=left.title==='Run It Back',chapters=warmup||run||follow
    const online=run||left.title==='Link Up'||left.title==='Showtime'
    $('#live').hidden=!follow&&!bell&&!online&&!focus&&!transit&&!lab&&left.title!=='Orbital Velocity'
    $('#live').textContent=follow?'Motion Lab ↗':bell?'Try Super Neon ↗':online?'Invite a friend ↗':'Live comparison ↗'
    $('#live').href=left.title==='Rivals'?'motion.html#volt/trial6/46/rival':follow?'motion.html':bell?'ward.html#snes':online?'https://davi-maciel.github.io/rift-riot/#online':
      focus?'models.html':transit?'transit.html':lab?'lighting.html':'orbit.html'
    fightStart.textContent=focus?'Openings':transit?'Journeys':lab?'Comparison':'Fights'
    scenery.textContent=focus||online?'Highlights':lab?'Scenery':'Finales'
    loop.textContent=fighters?'Loop fighter':scenePair?'Loop scene':'Loop arena'
    pause()
    resetRepeat()
    loopClip(null)
    featured=null
    specials.hidden=twin||!left.cues[0]?.moves
    scenesNav.replaceChildren()
    scenesNav.hidden=twin||!left.scenes
    if(!scenesNav.hidden)for(const scene of left.scenes){
      const button=make('button',scene.label)
      button.prepend(make('small',time(scene.time)))
      button.onclick=()=>{loopClip(null);start([scene])}
      scenesNav.append(button)
    }
    document.body.classList.toggle('twin',twin)
    document.body.classList.toggle('first-bell',chapters&&!twin)
    document.body.classList.toggle('same-wide',scenePair)
    document.body.classList.toggle('wide',!twin&&!!left.width)
    two.hidden=both.hidden=!twin
    compare.setAttribute('aria-pressed',String(twin))
    compare.querySelector('span').textContent=twin?'Single view':'Compare'
    $('#number').textContent=twin?left.version+' / '+right.version:left.version
    $('#name').textContent=twin?'Compare':left.title
    load(views[0],left)
    load(views[1],right)
    for(const [i,button] of [...menu.children].entries())button.setAttribute('aria-pressed',String(left===releases[i]))
    status.textContent=fighters?'Choose a fighter to start both recordings together. The second video starts muted.':
      scenePair?'Choose a scene to start both recordings together. The second video starts muted.':
      twin?'Choose an arena to start both recordings together. The second video starts muted.':
      left.sound==='Silent'?'Only the picture survived from this first recording. It plays without sound.':''
    status.hidden=!status.textContent
    const match=(c,other)=>fighters?c.fighter&&c.fighter===other.fighter:
      scenePair?c.scene===other.scene:c.label===other.label
    markers=left.cues.map(c=>[c,right?.cues.find(other=>match(c,other))]).filter(row=>!twin||row[1])
    loop.hidden=!twin||!markers.length
    mode.hidden=twin||!markers.length||!markers.every(([row])=>Number.isFinite(row.clean))
    jumps.replaceChildren()
    for(const row of markers){
      const item=row[0],idx=scenes.indexOf(item.arena||item.label),button=make('button')
      if(fighters)button.textContent=item.fighter
      else if(specials.hidden&&(!chapters||twin))button.textContent=twin&&!scenePair?item.label:item.scene||item.label
      else{
        const name=make('b',chapters?item.label:item.fighter)
        name.append(make('span',chapters?item.detail:item.label))
        button.append(name)
      }
      if(item.poster&&(scenePair||!item.scene))button.style.setProperty('--scene','url("'+item.poster+'")')
      else if(idx!==-1)button.style.setProperty('--scene','url("../assets/stages/'+idx+'.webp")')
      if(!twin)button.append(make('small'))
      button.onclick=()=>start(row)
      jumps.append(button)
    }
    const heading=()=> {
      if(!markers.length)return twin?'No shared arenas':''
      if(twin)return fighters?'Shared fighters':scenePair?'Shared scenes':'Shared arenas'
      if(bell||run||follow)return 'Jump to chapter'
      if(warmup)return 'Jump to fighter'
      if(left.cues[0].arena)return 'Jump to scene'
      return specials.hidden?'Jump to arena':'Jump to fighter'
    }
    $('#arenaTitle').textContent=heading()
    jumps.setAttribute('aria-label',$('#arenaTitle').textContent)
    setJumpPoint(false)
    mark()
    updatePlay()
    const hash='#'+left.version+(twin?'+'+right.version:'')
    if(location.hash!==hash)history.replaceState(null,'',hash)
  }
  function selectFromLink(){
    const [a,b]=location.hash.slice(1).split('+').map(byId)
    if(a&&b&&a!==b)views[1].video.muted=true
    display(a||releases[0],a!==b&&a?b:undefined)
  }
  for(const r of releases){
    const button=make('button'),img=make('img'),box=make('div')
    img.src=r.poster
    img.alt=''
    box.className='blurb'
    const small=make('small',r.version)
    small.append(make('time',time(r.length)))
    box.append(small,make('b',r.title),make('span',r.caption))
    button.append(img,box)
    button.onclick=()=>display(r)
    menu.append(button)
    for(const {select} of views)select.add(new Option(r.version+' • '+r.title,r.version))
  }
  for(const [index,{select,video}] of views.entries()){
    for(const event of ['pause','play','ended'])video.addEventListener(event,updatePlay)
    video.addEventListener('timeupdate',()=>checkLoop(index))
    video.addEventListener('ended',()=>{if(repeat)start(repeat)})
    select.onchange=()=>{
      const choice=byId(select.value)
      const pair=views.map(v=>v.release)
      if(pair[1-index]===choice)pair[1-index]=pair[index]
      pair[index]=choice
      display(...pair)
    }
  }
  views[0].video.addEventListener('timeupdate',mark)
  compare.onclick=()=>{
    const left=views[0].release
    views[1].video.muted=true
    const linked=left.title==='Rivals'?releases.find(r=>r.title==='Follow Through'):
      left.title==='Follow Through'?releases.find(r=>r.title==='On Model'):
      left.title==='Run It Back'&&releases.find(r=>r.title==='Link Up')
    const adjacent=linked||releases[releases.indexOf(left)+1]||releases[0]
    display(left,twin?undefined:adjacent)
  }
  both.onclick=()=>views.some(v=>!v.video.paused)?pause():start()
  scenery.onclick=()=>setJumpPoint(true)
  fightStart.onclick=()=>setJumpPoint(false)
  loop.onclick=()=>{
    if(repeat){resetRepeat();return}
    loop.setAttribute('aria-pressed','true')
    const index=[...jumps.children].findIndex(button=>button.hasAttribute('aria-current'))
    start(markers[Math.max(0,index)])
  }
  window.addEventListener('hashchange',selectFromLink)
  selectFromLink()
})()
