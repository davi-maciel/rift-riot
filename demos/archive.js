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
  const one=$('#first'),two=$('#second'),compare=$('#compare'),both=$('#both')
  const menu=$('#versions'),jumps=$('#chapters'),status=$('#status')
  const loop=$('#loop'),mode=$('#jumpMode'),scenery=$('#scenery'),fightStart=$('#fightStart')
  const views=[one,two].map(root=>({root,video:root.querySelector('video'),select:root.querySelector('select')}))
  const scenes=['Sunset Line','Moonfall','Neon Ward','Titan Falls','Cloud Express','Hadal Lift','Furnace Rush','Orbit Break']
  if(!releases.length){
    $('main').textContent='Your first recording will appear here when you finish a demo.'
    return
  }
  let twin=false,markers=[],clean=false,repeat=null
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
    video.poster=release.poster
    video.src=release.url
    video.setAttribute('aria-label',release.version+' '+release.title)
    root.querySelector('.meta span').textContent=[time(release.length),release.height+'p',release.sound].join('  •  ')
    root.querySelector('.meta a').href=release.url
  }
  function mark(){
    const at=views[0].video.currentTime
    const index=markers.findIndex(row=>row[0]===views[0].release.cues.findLast(c=>at>=c.time-.03))
    for(const [i,button] of [...jumps.children].entries()){
      if(i===index)button.setAttribute('aria-current','true')
      else button.removeAttribute('aria-current')
    }
  }
  function updatePlay(){
    both.textContent=views.some(v=>!v.video.paused)?'Pause both':'Play both'
  }
  function pause(){
    for(const {video} of views)video.pause()
  }
  function start(cues){
    if(cues&&twin&&loop.getAttribute('aria-pressed')==='true')repeat=cues
    for(const [i,{video}] of views.entries()){
      if(i&&!twin)break
      if(cues)video.currentTime=twin?cues[i].fight:clean?cues[i].clean:cues[i].time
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
      const idx=scenes.indexOf(item.label)
      const bg=clean&&idx>=4?'world/'+['storm','vents','forge','horizon'][idx-4]:'stages/'+idx
      if(idx!==-1)button.style.setProperty('--scene','url("../assets/'+bg+'.webp")')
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
    if(video.currentTime>=(repeat[i].end??next?.time??release.length)-.4)start(repeat)
  }
  function display(left,right){
    twin=!!right
    pause()
    resetRepeat()
    document.body.classList.toggle('twin',twin)
    two.hidden=both.hidden=!twin
    compare.setAttribute('aria-pressed',String(twin))
    compare.querySelector('span').textContent=twin?'Single view':'Compare'
    $('#number').textContent=twin?left.version+' / '+right.version:left.version
    $('#name').textContent=twin?'Compare':left.title
    load(views[0],left)
    load(views[1],right)
    for(const [i,button] of [...menu.children].entries())button.setAttribute('aria-pressed',String(left===releases[i]))
    status.textContent=twin?'Choose an arena to start both fights together. The second video starts muted.':
      left.sound==='Silent'?'Only the picture survived from this first recording. It plays without sound.':''
    status.hidden=!status.textContent
    markers=left.cues.map(c=>[c,right?.cues.find(other=>c.label===other.label)]).filter(row=>!twin||row[1])
    loop.hidden=!twin||!markers.length
    mode.hidden=twin||!markers.length||!markers.every(([row])=>Number.isFinite(row.clean))
    jumps.replaceChildren()
    for(const row of markers){
      const item=row[0],idx=scenes.indexOf(item.label),button=make('button',item.label)
      if(idx!==-1)button.style.setProperty('--scene','url("../assets/stages/'+idx+'.webp")')
      if(!twin)button.append(make('small'))
      button.onclick=()=>start(row)
      jumps.append(button)
    }
    $('#arenaTitle').textContent=markers.length?(twin?'Shared arenas':'Jump to arena'):(twin?'No shared arenas':'')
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
    const adjacent=releases[releases.indexOf(left)+1]||releases[0]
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
