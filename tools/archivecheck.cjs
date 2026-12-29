// Use Chromium with H.264 playback support. Set CHROME_BIN for a system Chrome.
const open=require('./browser.cjs')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const {once}=require('node:events')
const serve=require('./serve.cjs')
const clips=require('./releases.cjs').history()
const shots=process.env.SHOTS
async function check(){
  const server=serve(0)
  await once(server,'listening')
  const http='http://127.0.0.1:'+server.address().port+'/demos/'
  const file=pathToFileURL(resolve(__dirname,'../demos/index.html')).href
  let browser
  try{
    const opened=await open(file,{viewport:{width:1400,height:910}})
    browser=opened.browser
    const page=opened.page
    const problems=[]
    page.on('pageerror',e=>problems.push(e.message))
    const shot=async name=>{
      if(!shots)return
      fs.mkdirSync(shots,{recursive:true})
      await page.screenshot({path:resolve(shots,name+'.png'),fullPage:true})
    }
    assert.ok(await page.evaluate(()=>!!document.querySelector('video').canPlayType('video/mp4; codecs="avc1.640020, mp4a.40.2"')),
      'Use CHROME_BIN to select a browser with H.264 and AAC.')
    const meta=async (pair=false)=>{
      await page.waitForFunction(b=>[...document.querySelectorAll('video')].slice(0,b?2:1).every(v=>v.readyState>=1),pair)
    }
    const active=()=>page.locator('#number').textContent()
    // A new film can refer to earlier builds in its caption.
    const button=id=>'#versions button:has(small:has-text("'+id+'"))'
    const cue=label=>'#chapters button:has-text("'+label+'")'
    const bell=clips.some(r=>r.version===17&&r.name==='First Bell')
    const model=clips.some(r=>r.version===18&&r.name==='On Model')
    const run=clips.some(r=>r.version===19&&r.name==='Run It Back')
    const follow=clips.some(r=>r.version===20&&r.name==='Follow Through')
    const rivals=clips.some(r=>r.version===21&&r.name==='Rivals')
    async function chapters(version){
      const match=version==='v21',study=match||version==='v20'
      assert.equal(await active(),version)
      const movie=await page.evaluate(v=>riotArchive.find(r=>r.version===v),version)
      assert.equal(movie.title,match?'Rivals':study?'Follow Through':'Run It Back')
      assert.equal(movie.sound,'Stereo')
      assert.equal(await page.locator('#live').getAttribute('href'),match?'motion.html#volt/trial6/46/rival':study?'motion.html':'https://davi-maciel.github.io/rift-riot/#online')
      assert.equal(await page.locator('#first a[download]').getAttribute('href'),movie.url)
      assert.deepEqual(movie.cues.map(c=>c.label),match?
        ['Kairo','Nyx','Neon Ward','Brass','Zuri','Cloud Express','Rook','Akari','Titan Falls','Volt','Hex','Hadal Lift']:study?
        ['Kairo','Nyx','Sunset Line','Brass','Zuri','Midnight Masque','Rook','Akari','Moonfall','Volt','Hex','Orbit Break']:
        ['Online Versus','Team select','Fight room','Pause request',
        'Time out','Hadal Lift','Moonfall','Cloud Express','Neon Ward','Sunset Line','Final score'])
      assert.ok(Math.abs(movie.length-(match?5082:study?4800:3972)/60)<.05)
      assert.equal(await page.locator('#chapters button').count(),movie.cues.length)
      for(const [i,c] of movie.cues.entries()){
        const item=page.locator('#chapters button').nth(i)
        assert.equal(await item.locator('span').textContent(),c.detail)
        assert.ok((await item.getAttribute('style')).includes('posters/'+version+'-'+(i+1)+'.webp'))
        await item.click()
        await page.waitForFunction(({i,time})=>{
          const v=document.querySelector('video')
          return !v.paused&&!v.seeking&&v.videoWidth===1536&&v.videoHeight===864&&v.currentTime>=time-.015&&
            v.currentTime<time+1.8&&document.querySelectorAll('#chapters button')[i].hasAttribute('aria-current')
        },{i,time:c.time})
      }
      await page.locator('#first video').evaluate(v=>v.pause())
      console.log('Verified '+movie.title+', all '+movie.cues.length+' chapters and its launch link')
    }
    async function warmups(version){
      const paired=version==='v18',count=paired?8:10
      const movie=await page.evaluate(v=>riotArchive.find(r=>r.version===v),version)
      assert.equal(await active(),version)
      assert.equal(await page.locator('#name').textContent(),paired?'On Model':'First Bell')
      if(paired)assert.equal(await page.locator('#live').isVisible(),false)
      else assert.equal(await page.locator('#live').getAttribute('href'),'ward.html#snes')
      assert.equal(await page.locator('#first a[download]').getAttribute('href'),movie.url)
      assert.equal(await page.locator('#chapters button').count(),count)
      for(const id of ['#jumpMode','#specials','#scenes'])assert.equal(await page.locator(id).isVisible(),false)
      assert.deepEqual(movie.cues.map(c=>c.label),['Kairo','Nyx','Akari','Zuri','Brass','Volt','Rook','Hex','Team select','Neon Ward'].slice(0,count))
      assert.deepEqual(movie.cues.map(c=>c.detail),['Shadowboxing','High and low kicks','Open hand kata','Rhythm kicks','Piston calibration','Tuck jumps','Tiger stance','Floating seal','Assist types','Super Neon'].slice(0,count))
      assert.ok(Math.abs(movie.length-(paired?3976/60:86.4))<.05)
      for(const [i,ch] of movie.cues.entries()){
        const start=i<9?i*497:4562
        assert.ok(Math.abs(ch.time*60-start)<.1)
        assert.ok(Math.abs(ch.end-(movie.cues[i+1]?.time??movie.length))<.05)
        const jump=page.locator('#chapters button').nth(i)
        assert.equal(await jump.locator('span').textContent(),ch.detail)
        assert.ok((await jump.getAttribute('style')).includes('posters/'+version+'-'+(i+1)+'.webp'))
        await jump.click()
        await page.waitForFunction(({i,time,paired})=>{
          const v=document.querySelector('video')
          return !v.paused&&!v.seeking&&v.videoWidth===(paired?1536:1280)&&v.videoHeight===(paired?864:720)&&v.currentTime>=time-.015&&
            v.currentTime<time+1.8&&document.querySelectorAll('#chapters button')[i].hasAttribute('aria-current')
        },{i,time:ch.time,paired})
      }
      await page.locator('#first video').evaluate(v=>v.pause())
      console.log('Verified '+version+' playback and '+count+' chapter jumps')
    }
    async function showtime(){
      const movie=await page.evaluate(()=>riotArchive.find(r=>r.version==='v16'))
      assert.equal(movie.cues.length,8)
      assert.equal(new Set(movie.cues.flatMap(c=>c.moves.map(m=>m.move))).size,24)
      assert.deepEqual(movie.scenes.map(s=>s.label),['Shared team select','Online versus','Midnight Masque'])
      const playing=async t=>page.waitForFunction(t=>{
        const v=document.querySelector('video')
        return !v.paused&&!v.seeking&&v.videoWidth===1920&&v.videoHeight===1080&&v.currentTime>=t-.015&&v.currentTime<t+1.6
      },t)
      for(const ch of movie.cues){
        await page.click(cue(ch.fighter))
        await playing(ch.time)
        await page.waitForFunction(name=>document.querySelector('#moves button')?.textContent===name,ch.moves[0].move)
        assert.deepEqual(await page.locator('#moves button').allTextContents(),ch.moves.map(m=>m.move))
      }
      const clip=movie.cues.at(-1).moves[1]
      await page.locator('#moves button').nth(1).click()
      await playing(clip.time)
      await page.click('#loopMove')
      assert.equal(await page.locator('#loopMove').getAttribute('aria-pressed'),'true')
      await page.waitForFunction(t=>document.querySelector('video').currentTime>t,clip.end-.5)
      await playing(clip.time)
      assert.equal(await page.locator('#moves button[aria-current="true"]').textContent(),clip.move)
      await shot('showtime-loop')
      for(const [i,scene] of movie.scenes.entries()){
        const jump=page.locator('#scenes button').nth(i)
        await jump.click()
        await playing(scene.time)
        await page.waitForFunction(i=>document.querySelectorAll('#scenes button')[i].hasAttribute('aria-current'),i)
        assert.equal(await page.locator('#loopMove').getAttribute('aria-pressed'),'false')
      }
      await page.locator('#first video').evaluate(v=>v.pause())
      console.log('Verified 24 Showtime markers, hyper loop and all three scene buttons')
    }
    if(process.argv.includes('--site')||process.argv.includes('--public')){
      const root=process.argv.includes('--public')?'https://davi-maciel.github.io/rift-riot/':new URL('../build/site/',http).href
      const show=await page.evaluate(()=>window.riotArchive.some(r=>r.version==='v16'&&r.title==='Showtime'))
      page.on('response',r=>{if(r.status()>=400)problems.push(r.status()+' '+new URL(r.url()).pathname)})
      const layouts=async name=>{
        for(const width of [320,390,768,991,1100,1440]){
          await page.setViewportSize({width,height:840})
          await page.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1)
          assert.ok(await page.evaluate(()=>{
            const menu=document.querySelector('#versions button:last-child').getBoundingClientRect()
            const links=document.querySelector('.more').getBoundingClientRect()
            return menu.right<=links.left||menu.bottom<=links.top
          }),'Replay links overlap the last recording at '+width)
          assert.ok(await page.locator('#chapters small').evaluateAll(items=>items.every(e=>e.offsetHeight<24)))
          assert.ok(await page.locator('#chapters button').evaluateAll(items=>items.every(e=>e.scrollWidth<=e.clientWidth+1)))
          if([320,390,991,1440].includes(width))await shot(name+'-'+width)
        }
      }
      await page.goto(root+'demos/')
      await meta()
      await page.evaluate(()=>document.fonts.ready)
      const featured=[rivals&&'v21',follow&&'v20',run&&'v19',model&&'v18',bell&&'v17',show&&'v16','v15'].filter(Boolean)
      assert.deepEqual(await page.evaluate(()=>window.riotArchive.map(r=>r.version)),featured)
      assert.equal(await active(),featured[0])
      assert.ok(await page.locator(button('v15')).isVisible())
      assert.equal(await page.locator('.more a[href="ward.html"]').count(),1)
      assert.equal(await page.locator('.more a[href*="github.com/davi-maciel/rift-riot/tree/main/demos"]').count(),1)
      if(rivals){
        await layouts('rivals')
        await chapters('v21')
        await page.click(button('v20'));await meta()
      }
      if(follow){
        await layouts('follow-through')
        await chapters('v20')
        await page.click(button('v19'));await meta()
      }
      if(run){
        await layouts('run-it-back')
        await chapters('v19')
        await page.click(button('v18'));await meta()
      }
      if(model){
        await layouts('on-model')
        await warmups('v18')
        await page.click(button('v17'));await meta()
      }
      if(bell){
        await layouts('first-bell')
        await warmups('v17')
        await page.click('#live')
        await page.waitForSelector('#loader[hidden]',{state:'attached'})
        assert.equal(new URL(page.url()).hash,'#snes')
        assert.equal(await page.locator('article:visible strong').textContent(),'Super Neon')
        assert.deepEqual(await page.locator('.feed:visible').evaluate(c=>[c.width,c.height]),[256,128])
        await page.goto(root+'demos/#v17')
        await meta()
        assert.equal(await active(),'v17')
        await page.locator(button('v17')).focus()
        await page.keyboard.press('ArrowRight')
        assert.equal(await active(),featured[featured.indexOf('v17')+1])
        await meta()
      }
      if(show){
        assert.equal(await page.locator('#name').textContent(),'Showtime')
        assert.equal(await page.locator('#jumpMode').isVisible(),false)
        const chapters=await page.evaluate(()=>window.riotArchive.find(r=>r.version==='v16').cues)
        assert.ok(chapters.length>0)
        assert.equal(await page.locator('#chapters button').count(),chapters.length)
        await layouts('showtime')
        await showtime()
        await page.locator('#chapters button').last().click()
        await page.waitForFunction(t=>{
          const v=document.querySelector('video')
          return !v.paused&&!v.seeking&&v.currentTime>=t&&v.currentTime<t+2
        },chapters.at(-1).time)
        await page.click(button('v15'))
        assert.equal(await active(),'v15')
        await page.keyboard.press('ArrowLeft')
        assert.equal(await active(),'v16')
        assert.equal(new URL(page.url()).hash,'#v16')
      }
      await page.goto(root+'demos/#v15')
      await meta()
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await active(),'v15')
      assert.equal(await page.locator('#compare').isVisible(),false)
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.equal(await page.locator('header a').evaluate(a=>a.href),root)
      assert.equal(await page.locator('#live').getAttribute('href'),'https://davi-maciel.github.io/rift-riot/#online')
      await layouts('featured')
      for(const [label,time] of [['Orbit Break',76.9],['Hadal Lift',8.46],['Cloud Express',32.11]]){
        await page.click(cue(label))
        await page.waitForFunction(t=>{
          const v=document.querySelector('video')
          return v.videoWidth===1280&&v.videoHeight===720&&!v.paused&&!v.seeking&&v.currentTime>t+.1&&v.currentTime<t+1.6
        },time)
      }
      await page.click('#scenery');await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>18.49&&v.currentTime<20})
      await shot('featured-highlight')
      await page.locator('.more a[href="ward.html"]').click()
      await page.waitForSelector('#loader[hidden]',{state:'attached'})
      assert.equal(await page.locator('.tune').count(),3)
      await page.locator('.tune').last().click()
      await page.locator('.launch').click()
      await page.waitForFunction(()=>globalThis.game?.screen==='select')
      assert.deepEqual(await page.evaluate(()=>[game.arena,Riot.broadcastStyle]),[2,2])
      assert.deepEqual(problems,[])
      console.log('Verified hosted playback, mobile layouts, chapter cues and Ward TV.',featured.join(', '))
      return
    }
    await meta()
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.locator('#versions button').count(),clips.length)
    await shot('library')
    if(rivals){
      if(clips.at(-1).version===21)assert.equal(await active(),'v21')
      await page.click(button('v21'));await meta()
      await chapters('v21')
      if(follow){
        await page.click('#compare');await meta(true)
        assert.equal(await active(),'v21 / v20')
        assert.equal(await page.locator('#arenaTitle').textContent(),'Shared fighters')
        assert.equal(await page.locator('#chapters button').count(),8)
        await page.click(cue('Akari'))
        await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
          !v.paused&&!v.seeking&&Math.abs(v.currentTime-(i?2800:2965)/60)<1.5))
        await page.click('#compare')
      }
    }
    if(follow){
      if(clips.at(-1).version===20)assert.equal(await active(),'v20')
      await page.click(button('v20'));await meta()
      await chapters('v20')
      if(model){
        await page.click('#compare');await meta(true)
        assert.equal(await active(),'v20 / v18')
        assert.equal(await page.locator('#arenaTitle').textContent(),'Shared fighters')
        assert.equal(await page.locator('#chapters button').count(),8)
        await page.click(cue('Brass'))
        await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
          !v.paused&&!v.seeking&&Math.abs(v.currentTime-(i?4*497/60:20))<1.5))
        await page.click('#compare')
      }
    }
    if(run){
      if(clips.at(-1).version===19)assert.equal(await active(),'v19')
      await page.click(button('v19'));await meta()
      await chapters('v19')
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v19 / v15')
      assert.equal(await page.locator('#chapters button').count(),5)
      await page.click(cue('Neon Ward'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.paused&&!v.seeking))
      await page.click('#compare')
    }
    if(model){
      if(clips.at(-1).version===18)assert.equal(await active(),'v18')
      await page.click(button('v18'));await meta()
      await warmups('v18')
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v18 / v17')
      assert.equal(await page.locator('#arenaTitle').textContent(),'Shared fighters')
      assert.equal(await page.locator('#chapters button').count(),8)
      await page.click(cue('Volt'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-5*497/60)<1.5))
      await page.click('#compare')
    }
    if(bell){
      if(clips.at(-1).version===17)assert.equal(await active(),'v17')
      await page.click(button('v17'));await meta()
      await warmups('v17')
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v17 / v16')
      assert.equal(await page.locator('#arenaTitle').textContent(),'Shared fighters')
      assert.equal(await page.locator('#chapters button').count(),8)
      const target=await page.evaluate(()=>['v17','v16'].map(version=>
        riotArchive.find(r=>r.version===version).cues.find(c=>c.fighter==='Nyx').fight))
      const paired=async times=>{
        await page.click(cue('Nyx'))
        await page.waitForFunction(times=>[...document.querySelectorAll('video')].every((v,i)=>
          !v.paused&&!v.seeking&&Math.abs(v.currentTime-times[i])<1.5),times)
        await page.click('#both')
      }
      await paired(target)
      await shot('first-bell-compare')
      await page.selectOption('#second select','v17');await meta(true)
      assert.equal(await active(),'v16 / v17')
      await paired(target.reverse())
      await page.click('#compare')
    }
    if(clips.some(r=>r.version===16&&r.name==='Showtime')){
      await page.click(button('v16'));await meta()
      await showtime()
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v16 / v15')
      assert.equal(await page.locator('#chapters button').count(),7)
      assert.equal(await page.locator('#scenes').isVisible(),false)
      await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.paused&&!v.seeking&&v.currentTime>8))
      await page.click('#compare')
    }
    if(clips.some(r=>r.version===15&&r.name==='Link Up')){
      await page.click(button('v15'));await meta()
      assert.equal(await page.locator('#live').getAttribute('href'),'https://davi-maciel.github.io/rift-riot/#online')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Hadal Lift')).getAttribute('style'),/posters\/v15-1/)
      const frame=await page.locator('#first video').evaluate(v=>[v.videoWidth,v.videoHeight,v.duration])
      assert.deepEqual(frame.slice(0,2),[1280,720])
      assert.ok(Math.abs(frame[2]-96.75)<.04)
      await page.click('#scenery');await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=18.38&&v.currentTime<19.8})
      await shot('link-up')
      await page.click('#fightStart')
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v15 / v14')
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[76.9,71.76][i])<1.4))
      await page.click('#both');await page.click('#compare')
      console.log('Verified Link Up invitations, highlights and v15 / v14 playback')
    }
    if(clips.some(r=>r.version===14&&r.name==='Double Take')){
      await page.click(button('v14'));await meta()
      assert.equal(await page.locator('#live').getAttribute('href'),'models.html')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Orbit Break')).getAttribute('style'),/posters\/v14-8/)
      const frame=await page.locator('#first video').evaluate(v=>[v.videoWidth,v.videoHeight,v.duration])
      assert.deepEqual(frame.slice(0,2),[1920,624])
      assert.ok(Math.abs(frame[2]-84.2)<.04)
      await page.click('#scenery');await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=12.75&&v.currentTime<14.2})
      await shot('double-take')
      await page.click('#fightStart')
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v14 / v13')
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[71.76,83.29][i])<1.4))
      await page.click('#both');await page.click('#compare')
      console.log('Verified Double Take proportions, highlights, live viewer and v14 / v13 playback')
    }
    if(clips.some(r=>r.version===13&&r.name==='In Focus')){
      await page.click(button('v13'));await meta()
      assert.equal(await page.locator('#live').getAttribute('href'),'models.html')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Hadal Lift')).getAttribute('style'),/posters\/v13-1/)
      await page.click('#scenery');await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=8.3&&v.currentTime<9.7})
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v13 / v12')
      await page.click(cue('Cloud Express'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[59.59,4563/60][i])<1.4))
      await page.click('#both');await page.click('#compare')
      console.log('Verified In Focus chapters, live viewer and v13 / v12 chapter playback')
    }
    if(clips.some(r=>r.version===12&&r.name==='In Transit')){
      await page.click(button('v12'));await meta()
      assert.equal(await page.locator('#live').getAttribute('href'),'transit.html')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Orbit Break')).getAttribute('style'),/posters\/v12-8/)
      assert.equal(await page.locator('#fightStart').textContent(),'Journeys')
      await page.click('#scenery')
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=8687/60&&v.currentTime<146})
      await page.click('#fightStart')
      await page.click(cue('Sunset Line'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=.24&&v.currentTime<1.4})
      await page.locator('#first video').evaluate(v=>v.pause())
      await page.click('#compare');await meta(true)
      assert.equal(await active(),'v12 / v11')
      await page.click(cue('Cloud Express'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[4563/60,52.35][i])<1.4))
      await page.click('#both');await page.click('#compare')
      console.log('Verified In Transit journeys and finales, live comparison and v12 / v11 chapter playback')
    }
    if(clips.some(r=>r.version===11&&r.name==='Afterglow')){
      await page.click(button('v11'));await meta()
      assert.equal(await page.locator('#live').getAttribute('href'),'lighting.html')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Hadal Lift')).getAttribute('style'),/posters\/v11-6/)
      await page.click('#scenery')
      await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>60&&!v.seeking})
      await page.locator('#first video').evaluate(v=>v.pause())
      console.log('Verified v11 lighting, scenery playback and live desk link')
    }
    if(clips.some(r=>r.version===10&&r.name==='World Tour')){
      await page.click(button('v10'));await meta()
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.match(await page.locator(cue('Moonfall')).getAttribute('style'),/posters\/v10-2/)
      await page.click(cue('Cloud Express'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>44&&!v.seeking})
      await page.locator('#first video').evaluate(v=>v.pause())
      console.log('Verified v10 WebGL stage covers and chapter playback')
    }
    if(clips.some(r=>r.version===9&&r.name.startsWith('Orbital Velocity'))){
      await page.click(button('v09'))
      await meta()
      assert.equal(await page.locator('#live').isVisible(),true)
      assert.equal(await page.locator('#live').getAttribute('href'),'orbit.html')
      assert.match(await page.locator('#first a[download]').getAttribute('href'),/v09/)
      for(const width of [320,390,768,1100,1400]){
        await page.setViewportSize({width,height:910})
        await page.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1)
        if(width===390)await shot('velocity-phone')
      }
      await page.click('#compare')
      await meta(true)
      assert.equal(await active(),'v09 / v08')
      assert.equal(await page.locator('#chapters button').count(),6)
      assert.equal(await page.locator('#arenaTitle').textContent(),'Shared scenes')
      const paired=t=>page.waitForFunction(s=>[...document.querySelectorAll('video')].every(v=>
        !v.paused&&!v.seeking&&v.currentTime>s+.04&&v.currentTime<s+1.2),t)
      for(const [scene,time] of [['Air chase',24.83],['Event horizon',30.35],['Low orbit',0]]){
        await page.click(cue(scene))
        await paired(time)
        await page.waitForFunction(s=>document.querySelector('#chapters [aria-current]')?.textContent===s,scene)
      }
      await page.click('#loop')
      await paired(0)
      await page.locator('#second video').evaluate(v=>v.currentTime=5.48)
      await paired(0)
      await page.click('#loop')
      await page.click(cue('Jump gate'))
      await paired(11.03)
      await page.click('#both')
      await shot('velocity-pair')
      await page.click('#compare')
      console.log('Verified matched v09 / v08 scenes, loop points and the live comparison link')
    }
    if(clips.some(r=>r.version===8&&r.name.startsWith('Orbit Break'))){
      await page.click(button('v08'))
      await meta()
      assert.equal(await active(),'v08')
      assert.equal(await page.locator('#chapters button').count(),6)
      assert.deepEqual(await page.locator('#first video').evaluate(v=>[v.videoWidth,v.videoHeight]),[2560,896])
      for(const [name,at] of [['Low orbit',0],['Super jump',5.52],['Jump gate',11.03],['Outer rings',19.32],['Air chase',24.83],['Event horizon',30.35]]){
        await page.click(cue(name))
        await page.waitForFunction(t=>{
          const v=document.querySelector('video')
          return !v.paused&&!v.seeking&&v.currentTime>=t+.05&&v.currentTime<t+1.5
        },at)
      }
      await page.locator('#first video').evaluate(v=>v.pause())
      await shot('orbit-comparison')
      await page.click('#compare')
      await meta(true)
      assert.equal(await active(),'v08 / v07')
      assert.equal(await page.locator('#chapters button').count(),1)
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[5.62,48.58][i])<1.5))
      await page.click('#both')
      await page.click('#compare')
      console.log('Verified all six widescreen chapters and shared Orbit Break matchup')
    }
    if(clips.some(r=>r.version===7&&r.name==='Pixel Parade')){
      await page.click(button('v07'))
      await meta()
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.equal(await page.locator('#moves button').count(),4)
      const list=await page.evaluate(()=>riotArchive.find(r=>r.version==='v07').cues)
      assert.equal(new Set(list.flatMap(c=>c.moves.map(s=>s.move))).size,32)
      for(const ch of list){
        await page.click(cue(ch.fighter))
        await page.waitForFunction(t=>{
          const v=document.querySelector('video')
          return !v.paused&&!v.seeking&&v.currentTime>=t-.01&&v.currentTime<t+1.2
        },ch.time)
        await page.waitForFunction(name=>document.querySelector('#moves button').textContent===name,ch.moves[0].move)
        assert.deepEqual(await page.locator('#moves button').allTextContents(),ch.moves.map(m=>m.move))
      }
      await page.click('#moves button:has-text("Rail kick")')
      await page.waitForFunction(()=>document.querySelector('video').currentTime>60.85)
      await page.click('#loopMove')
      await page.waitForFunction(()=>document.querySelector('video').currentTime>61.94)
      await page.waitForFunction(()=>{
        const v=document.querySelector('video')
        return !v.paused&&v.currentTime>=60.8&&v.currentTime<61.5
      })
      await page.click('#loopMove')
      await page.locator('#first video').evaluate(v=>v.pause())
      await shot('parade')
      await page.click('#compare')
      await meta(true)
      assert.equal(await active(),'v07 / v06')
      assert.equal(await page.locator('#specials').isVisible(),false)
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[48.58,76.04][i])<1.5))
      await page.click('#both')
      await page.click('#compare')
      console.log('Verified 32 Pixel Parade markers, move looping and v07 / v06 synchronization')
    }
    if(clips.some(r=>r.version===6&&r.name==='Full Spectrum')){
      await page.click(button('v06'))
      await meta()
      assert.equal(await active(),'v06')
      assert.equal(await page.locator('#chapters button').count(),8)
      assert.equal(await page.locator(cue('Orbit Break')+' small').textContent(),'1:13')
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>{
        const v=document.querySelector('video')
        return !v.paused&&!v.seeking&&v.currentTime>73.5&&v.currentTime<76
      })
      await page.locator('#first video').evaluate(v=>v.pause())
      await shot('orbit')
      await page.click('#compare')
      await meta(true)
      assert.equal(await active(),'v06 / v05')
      assert.equal(await page.locator('#chapters button').count(),4)
      await page.click(cue('Moonfall'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&Math.abs(v.currentTime-[16.79,25.13][i])<1.5))
      await page.click('#both')
      await shot('spectrum')
      await page.click('#compare')
      console.log('Verified Full Spectrum GPU chapter and matched v05 / v06 fight starts')
    }
    if(clips.some(r=>r.version===4)){
      await page.click(button('v04'))
      await meta()
      await page.click('#scenery')
      assert.equal(await page.locator(cue('Hadal Lift')+' small').textContent(),'0:12')
      await page.click(cue('Hadal Lift'))
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>12.42&&!v.seeking})
      await page.locator('#first video').evaluate(v=>v.pause())
      await shot('finales')
      await page.click('#fightStart')
      assert.equal(await page.locator(cue('Hadal Lift')+' small').textContent(),'0:02')
      await page.click('#compare')
      await meta(true)
      assert.equal(await active(),'v04 / v03')
      assert.equal(await page.locator('#chapters button').count(),8)
      await page.click('#loop')
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>!v.paused&&!v.seeking&&Math.abs(v.currentTime-[2.33,21.31][i])<1.5))
      await page.locator('#second video').evaluate(v=>v.currentTime=34.43)
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>!v.paused&&!v.seeking&&Math.abs(v.currentTime-[2.33,21.31][i])<1.5))
      await page.click(cue('Orbit Break'))
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.seeking&&v.currentTime>103))
      await page.locator('#second video').evaluate(v=>v.currentTime=119.52)
      await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.paused&&!v.seeking&&Math.abs(v.currentTime-104)<1.5))
      await page.click('#loop')
      assert.equal(await page.locator('#loop').getAttribute('aria-pressed'),'false')
      await page.click('#compare')
      console.log('Verified clean finale markers and shared-arena looping')
    }
    for(const release of ['v01','v02','v03']){
      await page.click(button(release))
      await meta()
      assert.equal(await active(),release)
      assert.equal(await page.locator('#chapters button').count(),release==='v03'?8:4)
      const video=await page.evaluate(()=>document.querySelector('video').currentSrc)
      assert.ok(video.includes(release))
    }
    await page.click(cue('Orbit Break'))
    await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>100.6&&!v.seeking})
    await page.click('#compare')
    await meta(true)
    assert.equal(await active(),'v03 / v02')
    assert.equal(await page.locator('#chapters button').count(),4)
    assert.equal(await page.locator('#second video').evaluate(v=>v.muted),true)
    const seek=async(label,expected)=>{
      await page.click(cue(label))
      await page.waitForFunction(times=>[...document.querySelectorAll('video')].every((v,i)=>
        !v.paused&&!v.seeking&&v.currentTime>times[i]+.2),expected)
      await page.click('#both')
      const positions=await page.locator('video').evaluateAll(vs=>vs.map(v=>v.currentTime))
      for(let i=0;i<2;i++)assert.ok(Math.abs(positions[i]-expected[i])<1.8,'Seek to '+label+' failed '+positions)
      console.log(label,positions)
    }
    await seek('Sunset Line',[54.4,13.95])
    await shot('side-by-side')
    await page.selectOption('#second select','v01')
    await meta(true)
    await seek('Titan Falls',[90.9,65.45])
    await page.click('#loop')
    await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.seeking&&!v.paused))
    await page.locator('#second video').evaluate(v=>v.currentTime=80.28)
    await page.waitForFunction(()=>[...document.querySelectorAll('video')].every((v,i)=>!v.paused&&!v.seeking&&Math.abs(v.currentTime-[90.9,65.45][i])<1.5))
    await page.click('#loop')
    await page.selectOption('#first select','v01')
    assert.equal(await active(),'v01 / v03')
    await meta(true)
    await page.click('#both')
    await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>!v.paused&&v.currentTime>.15))
    await page.click('#both')
    for(const width of [1024,768,390,320]){
      await page.setViewportSize({width,height:860})
      await page.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1)
      if(width===390)await shot('compare-phone')
    }
    await page.click('#compare')
    await page.click(button(clips.some(r=>r.version===4)?'v04':'v03'))
    await meta()
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:850})
      await page.waitForFunction(()=>document.body.scrollWidth<=innerWidth+1)
      if(width===390)await shot('library-phone')
    }
    const probe=await fetch(http+encodeURIComponent('Rift Riot v03 - Living Arenas.mp4'),{headers:{Range:'bytes=2048-2067'}})
    assert.equal(probe.status,206)
    assert.equal((await probe.arrayBuffer()).byteLength,20)
    await page.goto(http+'#v02+v03')
    await meta(true)
    assert.equal(await active(),'v02 / v03')
    await seek('Moonfall',[34.63,65.83])
    assert.deepEqual(problems,[])
    console.log('Passed file, HTTP range streaming, mobile layouts, switching and comparison playback')
  }finally{
    if(browser)await browser.close()
    server.close()
  }
}
check().catch(e=>{console.error(e);process.exitCode=1})
