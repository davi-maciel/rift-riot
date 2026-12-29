// Exercise real media decoding, gain controls and page transitions. A captured
// screenshot alone can't tell whether a Web Audio graph makes sound.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const out=process.env.SHOTS||path.resolve('build','screens')
fs.mkdirSync(out,{recursive:true})
const portable=process.argv.includes('--portable')
async function check(){
  const url=pathToFileURL(path.resolve(__dirname,'..',portable?'Rift Riot.html':'index.html')).href
  const {page,browser}=await open(url)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())})
  const key=async(...keys)=>{for(const k of keys)await page.keyboard.press(k)}
  const draw=async(name)=>{
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    if(name)await page.screenshot({path:path.join(out,name+'.png')})
  }
  const waitForTrack=id=>page.waitForFunction(id=>game.sound.song?.id===id&&game.sound.time>.06,id)
  const btn=(action,index)=>page.evaluate(({action,index})=>{
    const zone=game.paint.zones.find(z=>z.action===action&&z.index===index)
    return {x:2*zone.x+zone.w,y:2*zone.y+zone.h}
  },{action,index})
  try{
    await page.waitForFunction(()=>window.game)
    await draw('audio-home')
    // A guest can click Back as the very first gesture, before a Web Audio
    // context exists. Preview a synthetic invitation without opening a socket.
    await page.evaluate(()=>{
      new Riot.Online(game,'#join='+'a'.repeat(32)+'.'+'b'.repeat(32))
      const cue=Riot.Mixer.prototype.cue
      window.backCount=0
      Riot.Mixer.prototype.cue=function(clip){
        if(clip.key==='back'){
          backCount++
          window.backMeter=this.ctx.createAnalyser()
          backMeter.fftSize=32768
          this.bus.effects.connect(backMeter)
        }
        cue.call(this,clip)
      }
    })
    await draw()
    const back=await btn('back')
    await page.mouse.click(back.x,back.y)
    await page.waitForFunction(()=>{
      if(!window.backMeter||game.screen!=='home')return false
      const samples=new Float32Array(backMeter.fftSize)
      backMeter.getFloatTimeDomainData(samples)
      return samples.some(v=>Math.abs(v)>.05)
    })
    assert.equal(await page.evaluate(()=>backCount),1)
    await page.reload()
    await page.waitForFunction(()=>window.game)
    await key('n')
    await waitForTrack('title')
    await draw()
    await page.waitForFunction(()=>game.sound.spectrum().some(v=>v>45))
    await draw('studio')
    await key('d','d','d')
    await waitForTrack('1')
    await draw('studio-track')
    const seek=await btn('seek')
    await page.mouse.click(seek.x,seek.y)
    assert.ok(await page.evaluate(()=>game.sound.time>43&&game.sound.time<47))
    await page.waitForFunction(()=>game.sound.mixer.amb.id==='effects/ambience1')
    await key('s','a','s','d','d','Enter')
    await page.waitForFunction(()=>game.sound.audition?.key==='ann.versus'&&game.sound.audition.progress>.23)
    await draw('studio-voice')
    assert.equal(await page.evaluate(()=>game.deck.profile.key),'ann.versus')
    await key('c','s','d','Enter')
    await draw('studio-effects')
    assert.equal(await page.evaluate(()=>game.deck.profile.key),'hit2')
    await key('c','s','s','a','a','a')
    await draw('studio-mix')
    assert.equal(await page.evaluate(()=>game.sound.levels.music),65)
    const h=await btn('fader',1)
    await page.mouse.move(h.x,h.y)
    await page.mouse.down()
    await page.mouse.move(h.x-110,h.y)
    await page.mouse.up()
    assert.equal(await page.evaluate(()=>game.sound.levels.effects),25)
    const bed=await btn('listen',4)
    await page.mouse.click(bed.x,bed.y)
    await page.waitForFunction(()=>game.sound.mixer.previewAir?.id==='effects/ambience1')
    await key('m')
    assert.equal(await page.evaluate(()=>game.sound.mute),true)
    await page.waitForFunction(()=>game.sound.mixer.out.gain.value<.01)
    await key('m','Escape')
    await draw()
    await waitForTrack('title')
    assert.equal(await page.evaluate(()=>game.screen),'home')
    await page.reload()
    await page.waitForFunction(()=>window.game)
    assert.equal(await page.evaluate(()=>game.sound.levels.music),65)
    await key('n','r')
    assert.equal(await page.evaluate(()=>game.sound.levels.effects),80)
    await key('Escape','Enter','r','Enter','Enter','Escape','n')
    await waitForTrack('0')
    await draw('studio-pause')
    const at=await page.evaluate(()=>game.game.tick)
    for(const id of ['1','2','3','4','5','6','7','win','loss','title','menu','0']){
      await key('d')
      await waitForTrack(id)
      const [amb,frames,duration]=await page.evaluate(()=>{
        const {mixer:{amb},song:{source}}=game.sound
        return [amb?.id||null,(source.loopEnd-source.loopStart)*source.buffer.sampleRate,
          Riot.banks.timing[game.sound.track].frames]
      })
      assert.equal(amb,Number.isInteger(Number(id))?'effects/ambience'+id:null)
      assert.ok(Math.abs(frames-duration)<2,id+' has incorrect loop length')
    }
    assert.equal(await page.evaluate(()=>game.game.tick),at)
    await key(...Array(12).fill('d'))
    await waitForTrack('0')
    await key('Escape')
    assert.equal(await page.evaluate(()=>game.screen),'pause')
    await key('Escape')
    assert.equal(await page.evaluate(()=>game.screen),'fight')
    await page.waitForFunction(at=>game.game.tick>at+4,at)
    await key('Escape')
    // Render and meter every single cue through the browser's actual graph.
    // Include guard gaps and leave room for the master's fade at the end.
    const report=await page.evaluate(async()=>{
      const events=[],marks=[]
      let at=.09
      for(const bank of ['voices','effects']){
        for(const [key,[,length]] of Object.entries(Riot.banks[bank])){
          marks.push({key,at,length})
          events.push([at,{type:'preview',key,bank}])
          const peaks=game.sound.waveform(bank,key)
          if(!peaks.every(Number.isFinite)||Math.max(...peaks)<.1)throw Error('No waveform '+key)
          at+=length+.08
        }
      }
      const data=await Riot.renderAudio(events,at+1.4,44100)
      const x=data.getChannelData(0),y=data.getChannelData(1)
      const bad=[]
      for(const {key,at,length} of marks){
        const a=Math.round(at*44100),b=Math.round((at+length)*44100)
        let power=0,peak=0
        for(let i=a;i<b;i++){
          power+=x[i]**2+y[i]**2
          peak=Math.max(peak,Math.abs(x[i]),Math.abs(y[i]))
        }
        if(!(power>(b-a)*.00001&&peak<1))bad.push(key)
      }
      return {bad,count:marks.length}
    })
    assert.deepEqual(report,{bad:[],count:555})
    assert.deepEqual(errors,[])
    console.log('Verified all '+report.count+' cues and all tracks, loop boundaries, ambience, seeking, sliders, mute, voices, effects, saved mix and pausing in '+(portable?'portable':'source')+' game.')
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
