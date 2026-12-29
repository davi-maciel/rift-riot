// Exercise Motion Lab in Chromium directly from disk and through a local
// server. Use --site to check build/site or --public for GitHub Pages.
// Set SHOTS to keep stills. The gamepad here is a standard-map mock.
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs'),serve=require('./serve.cjs')

// In the HTTP tab, inspect both draws against a fresh live match at every
// exposure. Reading the old sheets here checks the shared transparent margin
// without requiring file:// users to enable canvas readback.
async function rivals(){
  const R=Riot,player=await R.motion.open()
  const c=document.createElement('canvas').getContext('2d')
  const ink=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const overlap=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const borders=new Set(),calls=[]
  c.drawImage=(image,...rect)=>calls.push({image,rect,m:c.getTransform(),alpha:c.globalAlpha})
  let clips=0,samples=0,catches=0,switches=0,misses=0,teams=0,partners=0
  for(const {id,name} of R.fighters)for(const item of player.clips(id)){
    const key=name+'/'+item.id
    if(!item.rival){
      if(item.group!=='Move'&&item.group!=='Round')throw Error('Missing rival '+key)
      continue
    }
    const take=await player.clip(id,item.id,true),solo=await player.clip(id,item.id)
    const team=item.id==='trinity',names=new Set(),recoveries=new Set()
    const {frames,damage}=R.motion.capture(id,item,(g,f)=>{
      const point=g.point(1),cast=R.renderCast(g),v=cast.find(u=>u.id===point.id&&u.side===1)
      if(!v)throw Error('Invisible opponent '+key)
      if(v.thrown!=null)catches++
      if(item.miss&&f.action){
        const a=f.action
        if(a.m.id!==item.miss||!!a.m.heavy!==!!item.heavy||a.hit||a.reversal||a.slam!=null||a.toss)
          throw Error('Wrong miss branch '+key)
      }
      function read(u){
        return {id:u.id,x:u.x,y:u.y,dir:u.dir,
          before:{pose:R.legacyPose(u,g),x:0,y:0,scale:1},after:R.drawing(u,g)}
      }
      const allies=[]
      if(team)for(const u of cast){
        if(u.side!==0||u.id===id)continue
        if(R.active(u.action)){
          if(u.action.m.id!==u.def.hyper)throw Error('Partner using wrong hyper '+key)
          names.add(u.def.name)
        }
        if(u.action?.t===u.action?.m.total-1)recoveries.add(u.def.name)
        if(u.role!=='exit'||u.flight.age<4)allies.push(read(u))
      }
      return {lead:read(f),rival:read(v),allies}
    },undefined,team)
    if(take.length!==frames.length||(team?take.length<solo.length:take.length!==solo.length)||
      JSON.stringify(take.phases)!==JSON.stringify(solo.phases))
      throw Error('Rival changed timing '+key)
    if(item.miss){
      overlap.canvas.width=take.width;overlap.canvas.height=take.height
      overlap.imageSmoothingEnabled=false
      const m=(item.heavy?R.heavies:R.moves)[item.miss]
      const poses=new Set(frames.filter(f=>f.keep).map(f=>f.lead.after.pose))
      const required={mirror:[291],pinball:[287,288]}[item.miss]||[]
      if(damage!==0||item.row!==undefined||!take.phases.some(p=>p.name==='Miss')||
        frames.filter(f=>f.keep).length!==m.total-(m.cost?0:1)||required.some(p=>!poses.has(p)))
        throw Error('Incomplete miss '+key)
      misses++
    }
    if(team){
      if(names.size!==2||recoveries.size!==2||take.partners.length!==2||take.partners.some(n=>!names.has(n)))
        throw Error('Incomplete team performance '+key)
      teams++
    }
    clips++
    let origin
    for(const [i,{lead,rival,allies}] of frames.entries()){
      const label=key+' at '+(i+1)
      const actors=[...allies,rival,lead]
      if(i&&rival.id!==frames[i-1].rival.id)switches++
      if(take.rival(i)!==R.fighters[rival.id].name)throw Error('Stale rival name '+label)
      for(const after of [false,true]){
        samples++
        const drawing=u=>after?u.after:u.before
        if(take.cel(i,after)!==drawing(lead).pose||i<solo.length&&take.cel(i,after)!==solo.cel(i,after))
          throw Error('Rival counted in pose strip '+label)
        calls.length=0
        take.draw(c,i,after)
        if(calls.length!==actors.length||calls.at(-2).alpha<.5||calls.at(-1).alpha!==1||calls.some(x=>x.alpha<=0))
          throw Error('Missing body '+label)
        if(item.miss&&frames[i].phase==='Miss'){
          // Zero damage alone isn't enough if the art still looks like
          // contact. Intersect actual rendered silhouettes on active ticks.
          for(const [j,{image,rect,m}] of calls.entries()){
            overlap.setTransform(m)
            overlap.globalCompositeOperation=j?'source-in':'copy'
            overlap.drawImage(image,...rect)
          }
          const pixels=overlap.getImageData(0,0,take.width,take.height).data
          if(new Uint32Array(pixels.buffer).some(p=>p))throw Error('Visible contact on miss '+label)
        }
        partners+=allies.length
        for(const [n,u] of actors.entries()){
          const {image,rect,m}=calls[n],d=drawing(u),def=R.fighters[u.id],scale=def.scale*d.scale
          const {image:sheet,sx,sy,w,h,px,py}=R.cell(u.id,d.pose)
          if(!image.src.endsWith('/'+def.name.toLowerCase()+'.png')||
            rect.join()!==[sx,sy,w,h,-px,-py,w,h].join())throw Error('Wrong atlas or pose '+label)
          origin??=m.e-Math.round(u.x+u.dir*d.x)
          if(m.e!==Math.round(origin+u.x+u.dir*d.x)||m.f!==Math.round(take.ground-u.y+d.y)||
            Math.abs(m.a-u.dir*scale)>1e-5||Math.abs(m.d-scale)>1e-5)throw Error('Wrong pivot, facing or scale '+label)
          const side=d.pose<48?16:d.pose<65?4:0,top=d.pose<48?26:d.pose<65?10:0
          const tag=sheet+'/'+d.pose
          if(!borders.has(tag)){
            // New packed cells have a one-pixel outside gutter. A stale
            // registry can land on another body even with a valid URL.
            const pad=side?0:1,W=w+2*pad,H=h+2*pad
            if(sx<pad||sy<pad||sx+w+pad>image.naturalWidth||sy+h+pad>image.naturalHeight)
              throw Error('Crop exceeds sheet '+tag)
            ink.canvas.width=W;ink.canvas.height=H
            ink.drawImage(image,sx-pad,sy-pad,W,H,0,0,W,H)
            const pixels=new Uint32Array(ink.getImageData(0,0,W,H).data.buffer)
            if(!pixels.some(p=>p)||pixels.some((p,j)=>p&&(j<(top+pad)*W||j>=(H-pad)*W||j%W<side+pad||j%W>=W-side-pad)))
              throw Error('Check atlas and registration margins '+tag)
            borders.add(tag)
          }
          const lo=m.e+(side-px)*m.a,hi=m.e+(w-side-px)*m.a
          if(Math.min(lo,hi)<1||Math.max(lo,hi)>take.width-1||m.f+(top-py)*m.d<1||m.f+(h-py)*m.d>take.height-1)
            throw Error('Clipped body '+label)
        }
        const leadDraw=calls.at(-1)
        calls.length=0
        take.draw(c,i,after,true)
        if(calls.length!==1||calls[0].image!==leadDraw.image||calls[0].m.e!==leadDraw.m.e||calls[0].m.f!==leadDraw.m.f)
          throw Error('Rival in ghost overlay '+label)
      }
    }
  }
  return {clips,samples,catches,switches,misses,teams,partners}
}

// Compare the transforms and pixel sources of every column with each fighter's
// solo playback. Only a camera translation is permitted, never a rescale or
// retiming. Verify both versions share the dolly and no strokes get clipped.
async function castCheck(){
  const p=await Riot.motion.open(),members=Riot.fighters,actions=p.shared(0)
  const c=document.createElement('canvas').getContext('2d')
  const calls=[]
  c.drawImage=(image,...crop)=>calls.push({image,crop,m:c.getTransform()})
  let clips=0,samples=0,tracking=0,trims=0
  for(const move of actions){
    const eight=await p.lineup(0,move.id)
    if(eight.members.length!==members.length||eight.length!==Math.max(...eight.members.map(m=>m.take.length)))
      throw Error('Incomplete cast '+move.id)
    for(const {id,item,name,take} of eight.members){
      const key=name+'/'+item.id,solo=await p.clip(id,item.id)
      if(!solo||solo.length!==take.length||item.group!==move.group)throw Error('Mismatched clip '+key)
      if(take.pan.some(n=>n))tracking++
      if(!eight.repeat&&take.length<eight.length)trims++
      clips++
      let left
      for(let i=0;i<eight.length;i++){
        const t=eight.repeat?i%solo.length:Math.min(i,solo.length-1)
        for(const after of [false,true]){
          calls.length=0
          solo.draw(c,t,after)
          const pan=eight.drawMember(c,id,i,after)
          const [a,b]=calls,pose=solo.cel(t,after)
          const label=key+' at '+(i+1)
          samples++
          if(calls.length!==2||a.image!==b.image||a.crop.join()!==b.crop.join()||pose!==take.cel(t,after))
            throw Error('Mismatched drawing '+label)
          left??=a.m.e-b.m.e-pan
          if(a.m.e-b.m.e-pan!==left||a.m.f-solo.ground!==b.m.f-eight.ground||
              a.m.a!==b.m.a||a.m.d!==b.m.d)throw Error('Column camera or scale '+label)
          const [,,w,h,x,y]=b.crop,m=b.m
          const side=pose<48?16:pose<65?4:0,top=pose<48?26:pose<65?10:0
          const l=m.e+(x+side)*m.a,r=m.e+(x+w-side)*m.a
          if(Math.min(l,r)<1||Math.max(l,r)>eight.width-1||
              m.f+(y+top)*m.d<1||m.f+(y+h)*m.d>eight.height-1)
            throw Error('Cast bounds '+label)
        }
      }
    }
  }
  return {actions:actions.length,clips,samples,tracking,trims}
}

async function check(){
  const live=process.argv.includes('--public')
  const server=live?null:serve(0)
  let browser
  try{
    if(server)await once(server,'listening')
    const site=process.argv.includes('--site')
    const entry=(site?'build/site/':'')+'demos/motion.html'
    const local=pathToFileURL(resolve(__dirname,'..',entry)).href
    const http=live?'https://davi-maciel.github.io/rift-riot/demos/motion.html':
      'http://127.0.0.1:'+server.address().port+'/'+entry
    const run=await open('about:blank',{hasTouch:true,reducedMotion:'reduce'})
    browser=run.browser
    const {page}=run,errors=[]
    if(live)page.setDefaultTimeout(60000)
    if(site||live){
      const roots=[local,http].map(url=>new URL('../',url).href)
      page.on('request',r=>{
        if(/^(file|https?):/.test(r.url())&&!roots.some(root=>r.url().startsWith(root)))
          errors.push('Request outside the tested release '+r.url())
      })
    }
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const ready=async()=>{
      await page.waitForSelector('#player[aria-busy=false]')
      await page.evaluate(()=>document.fonts.ready)
      assert.deepEqual(errors,[])
    }
    const shot=async id=>{
      if(!process.env.SHOTS)return
      mkdirSync(process.env.SHOTS,{recursive:true})
      await page.screenshot({path:resolve(process.env.SHOTS,'motion-'+id+'.png'),fullPage:true})
    }
    const frame=async()=>Number(await page.inputValue('#scrub'))
    const mode=()=>page.getAttribute('#player','data-mode')
    const press=key=>page.keyboard.press(key)
    const down=key=>page.getAttribute('#'+key,'aria-pressed')
    const stage=async()=>{
      // Exclude the fractional border shared with the hovered transport.
      const {x,y,width,height}=await page.locator('#stage').boundingBox()
      return page.screenshot({clip:{x:Math.ceil(x),y:Math.ceil(y),width:Math.floor(width)-2,height:Math.floor(height)-2}})
    }
    const pick=async id=>{await page.selectOption('#jump',id);await ready()}

    await page.goto(live?http:local)
    await ready()
    if(live||site)assert.equal(await page.locator('script[src^="src/"]').count(),0,'Game scripts must be inlined')
    assert.equal(await page.locator('#fighters button').count(),8)
    assert.match(await page.textContent('#legend'),/Airborne poses 2 → 11/)
    assert.equal(await page.getAttribute('#toggle','aria-label'),'Play')
    assert.ok(await page.isDisabled('#rival'))
    await press('r');assert.equal(await down('rival'),'false')
    const length=Number(await page.getAttribute('#scrub','max'))
    assert.ok(length>12)
    await press('ArrowLeft');assert.equal(await frame(),length)
    await page.click('#next');assert.equal(await frame(),1)
    await press('Shift+ArrowRight')
    assert.equal(await frame(),await page.locator('.lanes .after i').first().evaluate(el=>+el.style.flexGrow+1))
    const first=await frame(),plain=await stage()
    await press('g');assert.equal(await down('ghosts'),'true')
    assert.ok(!plain.equals(await stage()),'Ghosts must overlay the neighboring poses')
    await page.click('#ghosts')
    await press('ArrowRight');await page.click('#prev')
    assert.equal(await frame(),first)
    assert.ok(plain.equals(await stage()),'Seeking back must restore the same two drawings')
    await press('b');assert.equal(await mode(),'before')
    await press('a');assert.equal(await mode(),'after')
    await page.click('article.after');assert.equal(await mode(),'both')
    assert.equal(await frame(),first)
    await page.click('#speed');await press('s')
    assert.equal(await page.textContent('#speed'),'0.25×')
    await press('s');await press('s')
    await press('l');assert.equal(await down('loop'),'false')
    await press('End');await press('ArrowLeft');await press('Space')
    await page.waitForSelector('#toggle[aria-label=Play]')
    assert.equal(await frame(),length)
    await press('ArrowRight');assert.equal(await frame(),length)
    await page.click('#loop');await page.click('#toggle')
    await page.waitForFunction(()=>+document.querySelector('#scrub').value>2)
    await press('Space');assert.equal(await page.getAttribute('#toggle','aria-label'),'Play')
    const bar=await page.locator('#scrub').boundingBox()
    await page.mouse.move(bar.x+8,bar.y+10);await page.mouse.down()
    await page.mouse.move(bar.x+bar.width/2,bar.y+10,{steps:8});await page.mouse.up()
    assert.ok(Math.abs(await frame()-length/2)<=1)
    await shot('jump')
    await page.click('#full')
    await page.waitForSelector('#full[aria-label="Exit full screen"]')
    await press('f')
    await page.waitForSelector('#full[aria-label="Full screen"]')
    await press('2');await ready()
    assert.equal(await page.textContent('#who'),'Nyx')
    await press(']');await ready()
    assert.equal(await page.textContent('#groups [aria-pressed=true]'),'Guard')
    await press('ArrowDown');await ready()
    assert.equal(await page.inputValue('#jump'),'lowGuard')
    await pick('grab')
    await page.locator('#scrub').fill('15')
    const unpaired=await stage()
    const readout=()=>page.locator('.badge span,.hold,#frame,#phase').allTextContents()
    const timing=await readout()
    await press('r');await ready()
    assert.equal(await down('rival'),'true')
    assert.equal(await page.textContent('#opponent'),'Rook')
    assert.deepEqual(await readout(),timing)
    assert.ok(!unpaired.equals(await stage()),'Opponent missing from the throw')
    await page.click('#rival');await ready()
    assert.ok(unpaired.equals(await stage()),'Hiding Rival must restore solo framing and drawing')
    await page.click('#rival');await ready()
    await page.waitForFunction(()=>location.hash==='#nyx/grab/15/rival')
    await page.reload();await ready()
    assert.equal(await down('rival'),'true')
    assert.deepEqual(await readout(),timing)
    await shot('rival')
    await pick('trinity')
    await page.locator('#scrub').fill('54')
    assert.match(await page.textContent('#partners'),/Brass and Zuri/)
    await shot('team')
    await press('r');await ready()
    assert.equal(await frame(),54)
    assert.ok(!await page.isVisible('#matchup'))
    await press('r');await ready()
    await pick('miss-mirror')
    assert.equal(await page.textContent('#groups [aria-pressed=true]'),'Miss')
    await page.locator('#scrub').fill('35')
    assert.equal(await page.textContent('#phase'),'Miss')
    assert.equal(await page.textContent('#partners'),'')
    await pick('routine')
    assert.ok(await page.isDisabled('#rival'))
    assert.equal(await down('rival'),'false')
    await pick('grab')
    assert.equal(await down('rival'),'true','Preserve the preference across solo clips')
    await page.click('#rival');await ready()
    await pick('zero')
    await press('Shift+ArrowRight');await press('g')
    await shot('ghosts')
    await press('g')
    const bookmark=await frame()
    await page.waitForFunction(n=>location.hash==='#nyx/zero/'+n,bookmark)
    await page.reload();await ready()
    assert.equal(await frame(),bookmark)
    assert.equal(await page.inputValue('#jump'),'zero')
    assert.equal(await page.textContent('#who'),'Nyx')
    await press('?');await page.waitForSelector('dialog[open]')
    await shot('controls')
    await press('Escape');await page.waitForSelector('dialog',{state:'hidden'})
    await pick('ko')
    await press('ArrowDown');await ready()
    assert.equal(await page.inputValue('#jump'),'routine')
    await press('End');await press('ArrowLeft');await press('t')
    await page.waitForFunction(()=>document.querySelector('#who').textContent==='Brass'&&document.querySelector('#jump').value==='jump')
    await ready();await press('Space')
    assert.equal(await down('tour'),'true')
    assert.equal(await down('loop'),'false')
    await page.click('#loop')
    assert.equal(await down('tour'),'false')
    await press('2');await ready();await pick('zero')

    // A PS4 pad can operate the player without touching the keyboard.
    await page.evaluate(()=>{
      window.pad={id:'Wireless Controller (Vendor: 054c)',connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({pressed:false}))}
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
    })
    const button=async i=>page.evaluate(async i=>{
      const redraw=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      pad.buttons[i].pressed=true;await redraw();await redraw()
      pad.buttons[i].pressed=false;await redraw()
    },i)
    await button(5);await ready()
    assert.equal(await page.textContent('#controller'),'PlayStation')
    assert.equal(await page.textContent('#who'),'Brass')
    assert.equal(await page.inputValue('#jump'),'piston')
    await button(15);assert.equal(await frame(),2)
    await button(2);assert.equal(await mode(),'before')
    await page.evaluate(()=>{pad.axes[3]=-1})
    await page.waitForSelector('#rival[aria-pressed=true]')
    await ready()
    await page.evaluate(async()=>{
      await new Promise(resolve=>setTimeout(resolve,440))
      pad.axes[3]=0
    })
    assert.equal(await down('rival'),'true','A held right stick toggles only once')
    assert.equal(await frame(),2)
    assert.equal(await mode(),'before')
    await button(9);assert.ok(await page.isVisible('#help'))
    await button(1);assert.ok(!await page.isVisible('#help'))
    await button(0);assert.equal(await page.getAttribute('#toggle','aria-label'),'Pause')
    await button(0);assert.equal(await page.getAttribute('#toggle','aria-label'),'Play')
    await page.evaluate(()=>{pad.axes[3]=1})
    await page.waitForSelector('#cast[aria-pressed=true]')
    await ready()
    await page.waitForTimeout(430)
    await page.evaluate(()=>{pad.axes[3]=0})
    assert.equal(await down('cast'),'true')
    assert.equal(await down('rival'),'false')
    assert.equal(await page.locator('.cast button').count(),16)
    await button(4);await ready()
    assert.equal(await page.textContent('#who'),'Nyx')
    assert.equal(await page.inputValue('#jump'),'zero')
    const matched=await page.locator('.after .cast span').allTextContents()
    assert.equal(new Set(matched).size,8)
    assert.equal(matched[0],'Supernova')
    assert.equal(matched[1],'Absolute zero')
    await button(5);await ready()
    await press('r');await ready()
    assert.equal(await down('cast'),'false')
    assert.equal(await down('rival'),'true')
    await page.evaluate(()=>{pad.connected=false})
    await press('Escape')

    await pick('exhaust+') // Brass / Heavy Pressure Valve is the widest label.
    for(const [width,height] of [[1440,900],[1024,768],[768,1024],[844,390],[801,390],[651,390],[491,390],[320,568],[390,844]]){
      await page.setViewportSize({width,height})
      await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1)
      const overflow=await page.locator('#player button,.choice strong').evaluateAll(buttons=>
        buttons.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent))
      assert.deepEqual(overflow,[],'Player controls at '+width)
      const [a,b]=await page.locator('article canvas').evaluateAll(elements=>elements.map(el=>{
        const box=el.getBoundingClientRect()
        return [el.width,el.height,box.width,box.height,getComputedStyle(el.parentElement).getPropertyValue('--ground')]
      }))
      // Flex layout can split one subpixel between the two CSS boxes.
      assert.ok(a[0]===b[0]&&a[1]===b[1]&&Math.abs(a[2]-b[2])<.02&&Math.abs(a[3]-b[3])<.02&&a[4]===b[4],
        'Paired canvas scale at '+width)
    }
    await page.tap('#fighters [data-id="7"]');await ready()
    await pick('trial6')
    await page.tap('#scrub')
    const marker=await frame()
    await page.tap('#rival');await ready()
    assert.equal(await down('rival'),'false')
    await page.tap('#rival');await ready()
    assert.equal(await down('rival'),'true')
    assert.equal(await frame(),marker)
    await shot('rival-phone')
    await page.tap('#groups button:first-child');await ready()
    await page.tap('#moves button:nth-child(2)');await ready()
    assert.equal(await page.inputValue('#jump'),'superJump')
    assert.ok(await page.isDisabled('#rival'))
    await page.tap('#scrub');assert.ok(await frame()>5)
    await page.tap('#ghosts')
    await shot('phone')
    await page.tap('article.after');assert.equal(await mode(),'after')

    // Use HTTP for origin-clean canvases. Visit every live move through
    // the user interface, including the fighter-specific variants.
    await page.setViewportSize({width:1280,height:720})
    await page.goto(http+'#kairo/jump/1');await ready()
    await press('c');await ready()
    await page.locator('#scrub').fill('28')
    await page.waitForFunction(()=>location.hash==='#kairo/jump/28/cast')
    await page.reload();await ready()
    assert.equal(await frame(),28)
    assert.equal(await page.locator('.cast button.focus').count(),2)
    assert.match(await page.textContent('.after .badge span'),/Kairo/)
    const lineup=await stage()
    await press('g')
    assert.ok(!lineup.equals(await stage()),'Cast ghosts must trace the selected fighter')
    await press('g')
    await shot('cast')
    await page.click('#fighters [data-id="5"]');await ready()
    assert.equal(await frame(),28)
    assert.match(await page.textContent('.after .badge span'),/Akari/)
    await pick('walk')
    await press('Home')
    await press('1');await ready()
    await press('End')
    assert.equal(await page.textContent('#phase'),'Done')
    assert.equal(await page.locator('.lanes i.finished.active').count(),2)
    await press('3');await ready()
    assert.equal(await page.locator('.lanes i.finished').count(),0)
    await pick('piston')
    await page.locator('#scrub').fill('15')
    await page.setViewportSize({width:390,height:844})
    await shot('cast-phone')
    await page.tap('.after .cast button:nth-child(2)');await ready()
    assert.equal(await down('cast'),'false')
    assert.equal(await frame(),15)
    assert.equal(await page.textContent('#who'),'Nyx')
    assert.equal(await page.inputValue('#jump'),'zero')
    await pick('riseDash')
    assert.ok(await page.isDisabled('#cast'))
    await page.setViewportSize({width:1280,height:720})
    await page.goto(http+'#kairo/jump/1');await ready()
    const totals=await page.evaluate(async()=>{
      const $=s=>document.querySelector(s),scrub=$('#scrub'),jump=$('#jump')
      const result={}
      const loaded=async()=>{
        const end=performance.now()+10000
        while($('#player').getAttribute('aria-busy')==='true'){
          if(performance.now()>end||!$('#loader button').hidden)throw Error('Could not load '+$('#who').textContent+'/'+jump.value)
          await new Promise(resolve=>requestAnimationFrame(resolve))
        }
      }
      for(const face of $('#fighters').children){
        face.click();await loaded()
        const name=$('#who').textContent
        const keys=Array.from(jump.options,o=>o.value)
        if(new Set(keys).size!==keys.length||keys.length<40)throw Error('Incomplete move list for '+name)
        if(keys[keys.indexOf('airDash')+1]!=='backAirDash')throw Error('Missing back air dash for '+name)
        const fighter=Number(face.dataset.id)
        const list=Riot.motion.clips(fighter),back=list.find(m=>m.id==='backAirDash')
        const dash=Riot.motion.capture(fighter,back).frames.filter(f=>f.phase==='Air dash')
        const poses=Array.from(new Set(dash.map(f=>f.after.pose)))
        if(poses.join()!=='141,142,143,144'||dash.some((f,i)=>!f.air||i&&f.x>=dash[i-1].x))
          throw Error('Bad air retreat for '+name)
        const low=Riot.motion.capture(fighter,list.find(m=>m.id==='crouch')).frames
        if(!low.some(f=>f.phase==='Crouch'&&f.after.pose===84))throw Error('Missing low breath '+name)
        const jumpTake=Riot.motion.capture(fighter,list.find(m=>m.id==='jump')).frames
        if(!jumpTake.some(f=>f.phase==='Land'&&f.after.pose===80)||jumpTake.at(-1).phase!=='Settle')
          throw Error('Incomplete landing '+name)
        result[name]={clips:keys.length,changedAtMidpoint:0}
        for(const key of keys){
          jump.value=key;jump.dispatchEvent(new Event('change'))
          await loaded()
          const id=name+'/'+key
          if($('#moves [aria-pressed=true]').textContent!==jump.selectedOptions[0].text)throw Error('Wrong move selected '+id)
          if($('#groups [aria-pressed=true]').textContent!==jump.selectedOptions[0].parentNode.label)throw Error('Wrong category '+id)
          const length=Number(scrub.max)
          if(length<1||+scrub.value!==1)throw Error('Invalid frame range '+id)
          for(const side of ['before','after']){
            const spans=Array.from($('.lanes .'+side).children,i=>Number(i.style.flexGrow))
            const count=parseInt($('.'+side+' .badge span').textContent,10)
            if(count<1||count>spans.length||spans.reduce((a,b)=>a+b,0)!==length)throw Error('Bad timing bars '+id)
          }
          for(const t of [length,Math.ceil(length/2)]){
            scrub.value=t;scrub.dispatchEvent(new Event('input'))
            if(document.querySelectorAll('.lanes i.active').length!==2)throw Error('Bad playhead '+id)
          }
          const [before,after]=Array.from(document.querySelectorAll('article canvas'),canvas=>{
            const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
            const pixels=new Uint32Array(data.buffer)
            if(!pixels.some(px=>px>>>24>190))throw Error('No fighter pixels '+id)
            return pixels
          })
          if(before.some((px,i)=>px!==after[i]))result[name].changedAtMidpoint++
        }
      }
      return result
    })
    assert.equal(Object.keys(totals).length,8)
    const paired=await page.evaluate(rivals)
    const lineupData=await page.evaluate(castCheck)
    assert.equal(lineupData.actions,81)
    assert.equal(lineupData.clips,648)
    assert.ok(lineupData.tracking>0&&lineupData.trims>0)
    assert.equal(paired.clips,547)
    assert.equal(paired.misses,27)
    assert.equal(paired.teams,8)
    // Ground and air throws on all eight, plus both versions of Press,
    // Maul and Tongue. Each one has seven samples within impact stop.
    assert.equal(paired.catches,(8*2+3*2)*7)
    assert.equal(paired.switches,8)
    assert.deepEqual(errors,[])
    // Some animations intentionally share drawings. Identical footage
    // across a fighter's whole catalog indicates a missing comparison.
    for(const [name,summary] of Object.entries(totals)){
      assert.ok(summary.changedAtMidpoint>0,'No visible before/after change sampled for '+name)
    }
    const source=live?'GitHub Pages':site?'build/site':'source'
    console.log('Motion Lab '+source+' passed '+(live?'HTTPS':'file, HTTP')+', touch, keyboard and simulated pad checks.',totals)
    console.log('Rival frames matched live point fighters.',paired)
    console.log('Cast columns matched solo playback.',lineupData)
  }finally{
    if(browser)await browser.close()
    server?.close()
  }
}
check().catch(err=>{console.error(err);process.exitCode=1})
