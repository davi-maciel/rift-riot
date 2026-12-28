// Each renderer owns its own world, pose buffers, GL state and post stack.
// A single frame cursor and crop drive both. The desk never runs a match.
'use strict'
;((R)=>{
  const {views,byId,crop,track,camera,project,inspector,meshes}=R.study
  const $=s=>document.querySelector(s),all=views.flat(),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
  const cameras=[R.v12,R].map((version,i)=>{
    const canvas=$(i?'#new':'#old')
    return {canvas,version,p:null,c:canvas.getContext('2d',{alpha:false})}
  })
  const stage=$('#stage'),rail=$('#scrub'),split=$('#wipe'),desk=$('#desk'),help=$('#help')
  const speeds=[1,.5,.25,.1]
  let shot,delta=0,playing=false,rate=1,last=null,fraction=0
  let zoom=1,dx=0,dy=0,drag=null,mode='both',width=Number($('#resolution').value)
  let changed=true,needsCrop=true,ready=false,frameWidth=1280,restore='both'
  function bookmark(name){
    const hash='#'+shot.id+(name?'/'+name:'')
    if(location.hash!==hash)history.replaceState(null,'',hash)
  }
  inspector.attach((commit=true)=>{
    play(false)
    if(!commit)return
    needsCrop=true;$('#meshes').blur()
    bookmark()
  },locate)
  function ui(){
    $('#stamp').textContent=((shot.tick+delta)/60).toFixed(2)+' s'
    $('#fit').textContent=+zoom.toFixed(2)+'×'
    $('#rate').textContent=rate+'×'
    rail.value=delta
    rail.style.setProperty('--track',(delta+shot.radius)*50/shot.radius+'%')
    rail.setAttribute('aria-valuetext','Frame '+(delta+shot.radius+1)+' of '+(shot.radius*2+1))
    $('#hint').textContent=mode==='inspect'?'Click a part   ·   Drag to pan':
      mode==='wipe'?'Drag the divider to compare':'Drag to pan   ·   Double-click to reset'
  }
  function play(value){
    playing=value;last=null;fraction=0
    const b=$('#play')
    b.setAttribute('aria-label',playing?'Pause':'Play')
    b.querySelector('use').setAttribute('href',playing?'#pause-icon':'#play-icon')
  }
  function resolution(){
    width=Number($('#resolution').value)
    changed=true;last=null
  }
  function layout(next){
    if(next==='inspect'){
      restore=mode;play(false)
      if(document.activeElement?.matches('button'))document.activeElement.blur()
    }
    if(mode==='inspect')bookmark()
    inspector.reset()
    $('#inspect').setAttribute('aria-pressed',String(next==='inspect'))
    $('#xray').hidden=next!=='inspect'
    mode=next;stage.className=mode;drag=null;last=null
    for(const b of $('#layouts').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
    ui();changed=true
  }
  function reset(z=shot.zoom){
    zoom=z;dx=dy=0;needsCrop=true;ui()
  }
  function choose(v){
    inspector.reset()
    const group=views[v.stage]
    for(const [i,b] of [...$('#stages').children].entries())b.setAttribute('aria-pressed',String(i===v.stage))
    if(shot?.stage!==v.stage){
      const subjects=$('#subjects')
      subjects.replaceChildren()
      for(const item of group){
        const button=document.createElement('button'),label=document.createElement('span')
        label.textContent=item.title;button.append(label)
        thumbnail(button,item)
        button.dataset.id=item.id
        button.onclick=()=>choose(item)
        subjects.append(button)
      }
    }
    shot=v;last=null;fraction=0;delta=0
    rail.min=-v.radius;rail.max=v.radius
    $('#title').textContent=v.title
    const b=$('#subjects').children[group.indexOf(v)]
    for(const target of $('#subjects').children)target.setAttribute('aria-pressed',String(target===b))
    $('#counter').textContent=R.stages[v.stage].name+'    /    '+group.length+' of '+all.length+' shots'
    document.title=v.title+' • '+R.stages[v.stage].name+' • Rift Riot'
    bookmark()
    reset()
    changed=true
  }
  function locate(name,preferred){
    const index=meshes[shot.stage]
    if(!Object.hasOwn(index,name))return
    const aim=index[name]
    const [id,d=0,z,x,y]=preferred&&preferred!==aim[0]?[preferred]:aim
    if(id!==shot.id)choose(byId[id])
    if(mode!=='inspect')layout('inspect')
    play(false);delta=d;reset(z)
    if(x!=null){
      const [a,b,w,h]=track(shot,d,zoom)
      move(x-a-w/2,y-b-h/2)
    }
    inspector.select(name)
    $('#meshes').blur()
    bookmark(name)
    changed=true
  }
  function load(){
    const [id,name]=location.hash.slice(1).split('/')
    const valid=Object.hasOwn(byId,id)
    choose(valid?byId[id]:byId.pavone)
    if(valid&&name==='list')lookup(false,true)
    else if(valid&&name)locate(name,id)
  }
  function step(dir){
    play(false)
    delta=dir>0&&delta===shot.radius?-shot.radius:dir<0&&delta===-shot.radius?shot.radius:delta+dir
    changed=true;ui()
  }
  function select(dir){
    choose(all[(all.indexOf(shot)+dir+all.length)%all.length])
  }
  function jump(dir){
    choose(views[(shot.stage+dir+views.length)%views.length][0])
  }
  function speed(){
    rate=speeds[(speeds.indexOf(rate)+1)%speeds.length]
    last=null;fraction=0;ui()
  }
  function zoomBy(factor){
    zoom=clamp(zoom*factor,1,6)
    if(zoom===1){dx=0;dy=0}
    needsCrop=true;ui()
  }
  function fit(){
    reset(zoom===1?(shot.zoom===1?1.8:shot.zoom):1)
  }
  function move(x,y){
    const [u,v,w,h]=track(shot,delta,zoom)
    dx=clamp(dx+x,-u,640-w-u)
    dy=clamp(dy+y,-v,360-h-v)
    needsCrop=true
  }
  function divide(value){
    split.value=clamp(value,0,100)
    stage.style.setProperty('--split',split.value+'%')
  }
  function full(){
    if(document.fullscreenElement)document.exitFullscreen()
    else if(desk.requestFullscreen)desk.requestFullscreen().catch(()=>{ $('#full').hidden=true })
  }
  function feedback(text){
    const el=$('#notice')
    el.hidden=!text;el.textContent=text
  }
  function render(){
    if(!changed&&!needsCrop)return
    const [a,b,w,h]=track(shot,delta,zoom)
    const box=crop(a+w/2+dx,b+h/2+dy,zoom).map(v=>v*width/640)
    const warnings=[]
    for(const [i,cam] of cameras.entries()){
      if(mode===(i?'old':'new')||mode==='inspect'&&i===0)continue
      const {c,canvas,version}=cam
      if(!cam.p)cam.p=camera(version,width)
      const {p}=cam,source=p.c.canvas
      if(source.width!==width){source.width=width;source.height=width*9/16}
      if(changed)project(p,version,shot,delta)
      const world=p.world
      if(world.fallback||world.basic||world.gpu?.lost){
        warnings.push((i?'v16':'v12')+(world.fallback?' is using the vector fallback.':' is using base lighting.'))
      }
      frameWidth=Math.min(width,2560)
      if(canvas.width!==frameWidth){canvas.width=frameWidth;canvas.height=frameWidth*9/16}
      c.drawImage(source,...box,0,0,canvas.width,canvas.height)
      if(mode==='inspect'){
        inspector.show(world,c,box,width)
        if(!$('#meshes').value)bookmark()
      }
    }
    if(changed)feedback(warnings.join(' '))
    changed=needsCrop=false
    if(!ready){
      ready=true;$('#loading').hidden=true;last=null
    }
  }
  function photo(){
    play(false);render()
    const result=document.createElement('canvas'),w=frameWidth,h=w*9/16
    result.width=mode==='both'?w*2:w;result.height=h
    const c=result.getContext('2d',{alpha:false})
    if(mode!=='old')c.drawImage(cameras[1].canvas,mode==='both'?w:0,0)
    if(mode==='wipe'){
      c.beginPath();c.rect(0,0,w*Number(split.value)/100,h);c.clip()
    }
    if(mode==='old'||mode==='wipe'||mode==='both')c.drawImage(cameras[0].canvas,0,0)
    // Capture the name with the pixels. Encoding is asynchronous and
    // the viewer may already be on another pose when it finishes.
    const build=mode==='inspect'?'v16 '+($('#meshes').value||'inspection'):
      mode==='new'?'v16':mode==='old'?'v12':'v12-v16'
    const filename='Rift Riot - '+shot.title+' - '+build+' - '+(shot.tick+delta)+'.png'
    result.toBlob(blob=>{
      if(!blob){feedback('Frame export unavailable.');return}
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download=filename
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    })
  }
  const cycle=()=>layout(({old:'both',both:'wipe',wipe:'new',new:'old',inspect:'both'})[mode])
  const inspectMode=()=>layout(mode==='inspect'?restore:'inspect')
  function pick(x=.5,y=.5){
    play(false);bookmark();inspector.pick(x,y);needsCrop=true
  }
  const showHelp=()=>{
    play(false)
    if(help.open)help.close()
    else{(document.fullscreenElement||$('main')).append(help);help.showModal()}
  }
  const catalog=$('#catalog'),arena=$('#arena'),query=$('#query'),results=$('#results')
  const readable=s=>s.replace(/([a-z])([A-Z0-9])/g,'$1 $2').toLowerCase()
  // Use the names on the model sheets as well as the names in the source.
  function partNames(mesh){
    if(mesh.startsWith('krakenArm'))return 'leviathan octopus arms tentacles'
    if(mesh.startsWith('kraken'))return 'leviathan octopus'
    if(mesh.startsWith('angler'))return 'anglerfish'
    if(mesh==='sucker')return 'leviathan suckers suction cups'
    if(mesh==='fang')return 'tooth teeth fangs'
    if(mesh.startsWith('pavone')||mesh.startsWith('trainVane'))return 'automaton peacock feathers'
    if(mesh.startsWith('ferro')||mesh.startsWith('oar'))return 'gondola boat rower gondolier'
    return ''
  }
  const parts=meshes.flatMap((index,stage)=>Object.entries(index).map(([mesh,[id,d=0]])=>{
    const lens=byId[id],[tri,peak,finishes,builders]=R.study.ledger[stage][mesh]
    const values=finishes.split(' '),materials=values.slice(0,5).join(', ')+(values.length>5?' +'+(values.length-5):'')
    const number=n=>n.toLocaleString('en-US')
    return {id,stage,mesh,tick:lens.tick+d,title:readable(mesh),
      note:number(tri)+' triangles per copy  ·  Peak '+number(peak)+'  ·  '+materials,
      terms:[mesh,partNames(mesh),finishes,builders,readable(builders)].join(' ')}
  }))
  const entry=v=>v.mesh?v:R.study.parts[v.id]
  const wordsFor=v=>{
    const {title,note,terms}=entry(v)
    return [byId[v.id].title,title,note,R.stages[v.stage].name,terms].join(' ').toLowerCase()
  }
  const shotsIndex=all.map(wordsFor),partsIndex=parts.map(wordsFor)
  let cursor=0,found=[],directory=false
  document.documentElement.style.setProperty('--sheet','800% '+100*Math.ceil(all.length/8)+'%')
  catalog.style.setProperty('--atlas','1600% '+100*Math.ceil(parts.length/16)+'%')
  function thumbnail(el,v){
    const set=v.mesh?parts:all,k=set.indexOf(v),columns=v.mesh?16:8
    if(v.mesh)el.classList.add('piece')
    el.style.setProperty('--u',100*(k%columns)/(columns-1)+'%')
    el.style.setProperty('--v',100*Math.floor(k/columns)/(Math.ceil(set.length/columns)-1)+'%')
  }
  function position(index,focus=false){
    if(!found.length)return
    const rows=results.children
    rows[cursor]?.removeAttribute('data-cursor')
    cursor=(index+found.length)%found.length
    const row=rows[cursor]
    row.setAttribute('data-cursor','')
    if(focus)row.focus({preventScroll:true})
    row.scrollIntoView({block:'nearest'})
  }
  function inspect(v){
    if(!v)return
    catalog.close()
    choose(byId[v.id])
    if(v.mesh)locate(v.mesh)
    // Return keyboard control to the selected shot. Leaving it on Find
    // would reopen the dialog the next time the user presses Space.
    $('#play').focus({preventScroll:true})
    stage.scrollIntoView({block:'nearest'})
  }
  const shortName=s=>s.toLowerCase().replace(/\band\b/g,'&').replace(/s\b/g,'')
  function search(){
    const words=query.value.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]
    const set=directory?parts:all,names=directory?partsIndex:shotsIndex
    $('#assemblies').setAttribute('aria-pressed',String(!directory))
    $('#components').setAttribute('aria-pressed',String(directory))
    const matching=(set,names)=>set.filter((v,i)=>(!arena.value||v.stage===Number(arena.value))&&words.every(w=>names[i].includes(w)))
    found=matching(set,names)
    // A material or an internal part name may have no matching shot
    // caption. Offer the relevant meshes without changing the active tab.
    if(!directory&&words.length&&!found.length)found=matching(parts,partsIndex)
    if(words.length&&!arena.value)found.sort((a,b)=>Number(b.stage===shot.stage)-Number(a.stage===shot.stage))
    const fragment=document.createDocumentFragment()
    $('#count').textContent=!directory&&found[0]?.mesh?'0 shots · '+found.length+(found.length===1?' mesh':' meshes'):
      found.length+' of '+set.length+(directory?' meshes':' shots')
    found.forEach((v,i)=>{
      const {title,note}=entry(v),row=document.createElement('button')
      const thumb=document.createElement('span'),group=document.createElement('span')
      const subtitle=document.createElement('small'),name=document.createElement('strong'),text=document.createElement('p')
      thumb.className='mini';thumbnail(thumb,v)
      subtitle.textContent=R.stages[v.stage].name+'   /   '+(v.tick/60).toFixed(2)+' s'
      if(v.mesh){
        name.textContent=title+' · '+byId[v.id].title
        row.dataset.mesh=v.mesh
        row.title=v.mesh
      }else name.textContent=shortName(v.title).includes(shortName(title))?v.title:title+' · '+v.title
      if(words.length){
        const hits=new RegExp('('+words.join('|')+')','gi')
        note.split(hits).forEach((word,i)=>{
          if(i%2===0)text.append(word)
          else{
            const mark=document.createElement('mark')
            mark.textContent=word
            text.append(mark)
          }
        })
      }else text.textContent=note
      row.dataset.shot=v.id
      row.onclick=()=>inspect(v)
      row.onfocus=()=>position(i)
      group.append(subtitle,name,text);row.append(thumb,group);fragment.append(row)
    })
    if(!found.length){
      const empty=document.createElement('p')
      empty.textContent='No matches. Try a shorter name or select all stages.'
      fragment.append(empty)
    }
    results.replaceChildren(fragment)
    cursor=0
    const k=directory?found.findIndex(v=>v.stage===shot.stage&&v.mesh===$('#meshes').value):found.indexOf(shot)
    position(words.length?0:Math.max(0,k))
  }
  function lookup(pad=false,showParts=mode==='inspect'){
    play(false)
    directory=showParts
    arena.value=directory?String(shot.stage):'';query.value=''
    $('#navigate').textContent=pad?'□ List   ·   L1 R1 Stage   ·   D-pad Select    ·   ✕ View':'↑ ↓ Select   ·   Enter View'
    ;(document.fullscreenElement||$('main')).append(catalog)
    catalog.showModal()
    search()
    if(pad)position(cursor,true)
    else query.focus()
  }
  function switchList(next,pad=false){
    directory=next
    search()
    if(pad)position(cursor,true)
    else query.focus()
  }
  function filter(dir){
    arena.selectedIndex=(arena.selectedIndex+dir+arena.length)%arena.length
    search()
    position(cursor,true)
  }
  $('#find').onclick=()=>lookup()
  $('#assemblies').onclick=()=>switchList(false)
  $('#components').onclick=()=>switchList(true)
  query.oninput=search
  arena.onchange=search
  catalog.addEventListener('keydown',e=>{
    if(e.target===arena||e.isComposing)return
    if(e.key==='Enter'&&e.target===query){
      e.preventDefault();inspect(found[cursor])
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      position(cursor+(e.key==='ArrowUp'?-1:1),e.target!==query)
    }
  })
  for(const {name,id} of R.stages){
    arena.add(new Option(name,id))
    const btn=document.createElement('button')
    btn.textContent=name
    btn.onclick=()=>choose(views[id][0])
    $('#stages').append(btn)
  }
  for(const b of $('#layouts').children)b.onclick=()=>layout(b.dataset.mode)
  for(const [id,fn] of Object.entries({
    play:()=>play(!playing),back:()=>step(-1),next:()=>step(1),full,rate:speed,
    out:()=>zoomBy(.8),in:()=>zoomBy(1.25),fit,reset:()=>reset(),photo,keys:showHelp,inspect:inspectMode
  }))$('#'+id).onclick=fn
  if(!desk.requestFullscreen)$('#full').hidden=true
  $('#resolution').onchange=resolution
  split.oninput=()=>divide(+split.value)
  rail.oninput=()=>{play(false);delta=+rail.value;ui();changed=true}
  window.addEventListener('hashchange',load)
  document.addEventListener('visibilitychange',()=>{last=null})
  stage.onpointerdown=e=>{
    if(mode==='wipe'||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0}
    stage.setPointerCapture(e.pointerId)
  }
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const scale=640/zoom/stage.querySelector(mode==='new'||mode==='inspect'?'.current':'.previous').clientWidth
    drag.travel+=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)
    move((drag.x-e.clientX)*scale,(drag.y-e.clientY)*scale)
    drag.x=e.clientX;drag.y=e.clientY
  }
  stage.onpointerup=e=>{
    if(mode!=='inspect'||drag?.id!==e.pointerId||drag.travel>5)return
    const rect=cameras[1].canvas.getBoundingClientRect()
    pick((e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height)
  }
  stage.onlostpointercapture=()=>{drag=null}
  stage.ondblclick=()=>mode==='wipe'?divide(50):reset()
  const keys={
    ' ':()=>play(!playing),k:()=>play(!playing),arrowleft:()=>step(-1),arrowright:()=>step(1),
    '[':()=>select(-1),']':()=>select(1),'=':()=>zoomBy(1.25),'+':()=>zoomBy(1.25),'-':()=>zoomBy(.8),
    w:()=>move(0,-8/zoom),s:()=>move(0,8/zoom),a:()=>move(-8/zoom,0),d:()=>move(8/zoom,0),
    v:cycle,c:speed,z:fit,f:full,p:photo,r:()=>reset(),'?':showHelp,'/':()=>lookup(),i:inspectMode
  }
  addEventListener('keydown',e=>{
    // Enter may already have opened a mesh and dismissed the dialog.
    // Do not also use that keystroke to pick the center of the new view.
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||help.open||catalog.open||e.target.matches('select'))return
    const k=e.key.toLowerCase()
    if(mode==='inspect'&&(k==='escape'||k==='enter'&&!e.target.matches('button'))){
      e.preventDefault()
      if(!e.repeat)k==='escape'?inspectMode():pick()
      return
    }
    if(k===' '&&e.target.matches('button')&&e.target.matches(':focus-visible'))return
    const fn=e.shiftKey&&/^arrow(left|right)$/.test(k)?()=>divide(+split.value+(k==='arrowright'?3:-3)):
      /^[1-8]$/.test(k)?()=>choose(views[+k-1][0]):keys[k]
    if(!fn)return
    e.preventDefault()
    if(e.repeat&&!/^arrow|^[wasd+=-]$/.test(k))return
    fn()
  })
  let held=[]
  const commands=[keys[' '],keys.r,cycle,fit,()=>jump(-1),()=>jump(1),null,null,()=>lookup(true),full,speed,photo,
    ()=>select(-1),()=>select(1),keys.arrowleft,keys.arrowright,null,inspectMode]
  function pad(){
    let g
    try{g=navigator.getGamepads?.()?.find(p=>p?.mapping==='standard')}
    catch{held=[];return}
    if(!g){held=[];return}
    const b=g.buttons.map(p=>p.pressed)
    commands.forEach((fn,i)=>{
      if(!b[i]||held[i])return
      if(help.open){if(i===1)help.close();return}
      if(catalog.open){
        if(i===0)inspect(found[cursor])
        if(i===1||i===8)catalog.close()
        if(i===2)switchList(!directory,true)
        if(i===12||i===13)position(cursor+(i===12?-1:1),true)
        if(i===4||i===5)filter(i===4?-1:1)
        return
      }
      if(i===2&&b[6])inspectMode()
      else if(mode==='inspect'&&i===0)pick()
      else if(mode==='inspect'&&i===1)inspectMode()
      else fn?.()
    })
    held=b
    if(help.open||catalog.open)return
    const axis=i=>Math.abs(g.axes[i])>.19?g.axes[i]:0
    if(axis(0)||axis(1))move(axis(0)*6/zoom,axis(1)*6/zoom)
    if(mode==='wipe'&&axis(2))divide(+split.value+axis(2)*1.5)
    const z=(g.buttons[7]?.value||0)-(g.buttons[6]?.value||0)
    if(!b[2]&&Math.abs(z)>.08)zoomBy(1+.028*z)
  }
  function tick(t){
    pad()
    if(playing){
      if(last!=null)fraction+=Math.min(100,t-last)*.06*rate
      last=t
      if(fraction>=1){
        const n=Math.floor(fraction)
        delta=(delta+shot.radius+n)%(2*shot.radius+1)-shot.radius
        fraction-=n;changed=true;ui()
      }
    }
    try{render()}catch(error){
      play(false);changed=needsCrop=false;$('#loading').hidden=true
      feedback('Rendering paused. '+error.message)
    }
    requestAnimationFrame(tick)
  }
  load()
  requestAnimationFrame(()=>requestAnimationFrame(tick))
})(globalThis.Riot)
