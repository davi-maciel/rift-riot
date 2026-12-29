// Capture the game canvas at exactly one rendered frame per game tick.
// Serving on loopback keeps the canvas readable for browsers' image encoders.
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const path=require('node:path')
const open=require('./browser.cjs')
const serve=require('./serve.cjs')
const {publish,history}=require('./releases.cjs')
const {highlights}=require('./reel.cjs')
const proof=process.argv.includes('--proof')
const listen=process.argv.includes('--listen')
const remix=process.argv.includes('--remix')
const classic=process.argv.includes('--classic')||remix
const edits=[
  ['rivals','rivals','Rivals',7420],
  ['follow','follow','Follow Through',7500],
  ['runback','runback','Run It Back',9420],
  ['onmodel','onmodel','On Model',9650],
  ['firstbell','firstbell','First Bell',7870],
  ['showtime','showtime','Showtime',7890],
  ['online','linkup','Link Up',7750],
  ['pair','doubletake','Double Take',9240],
  ['focus','focus','In Focus',8050],
  ['transit','transit','In Transit',4920],
  ['afterglow','afterglow','Afterglow',7810],
  ['voyage','grandtour','World Tour',7930],
  ['compare','comparison','Orbital Velocity (Canvas vs WebGL)',19100],
  ['parade','parade','Pixel Parade',10150],
  ['spectrum','spectrum','Full Spectrum',7740],
  ['groove','groove','In the Groove',10000],
  ['living','showcase','Living Arenas',6120],
  ['second','second','Second Wind',5960]
]
const selected=edits.filter(([flag])=>process.argv.includes('--'+flag))
if(selected.length+Number(classic)>1)throw Error('Choose one recording layout.')
const [layout,script,title,rateKbps]=selected[0]||edits.at(-1)
const compare=layout==='compare',parade=layout==='parade',spectrum=layout==='spectrum',groove=layout==='groove'
const tour=require('./'+script+'.cjs')
const release=classic?(remix?'Arcade Mix (remix)':'Arcade Mix'):title
const frames=classic?6240:tour.frames,rate=48000,seconds=frames/60
const root=path.resolve(__dirname,'..')
const temp=path.resolve(process.env.CAPTURE_DIR||path.join(root,'build','capture'))
const shots=path.join(temp,'proof')
fs.mkdirSync(shots,{recursive:true})
const fights=classic?highlights():tour.clips()
const starts=[723,2065,3190,4315,5268]
const cuts=[105,571,655,2005,3130,4255,5268,5749,5990]
const stage=proof||listen?temp:fs.mkdtempSync(path.join(temp,'render-'))
const picture=path.join(stage,'picture-'+frames+'.mp4')
const movie=remix?history().filter(f=>f.name.startsWith('Arcade Mix')).at(-1)?.path||path.join(root,'Rift Riot - Gameplay.mp4'):picture
const soundFile=path.join(stage,'arcade.f32')
const review=path.join(stage,'mix.wav')
function chapters(){
  const file=path.join(stage,'chapters.txt')
  const blocks=[';FFMETADATA1']
  const add=(start,end,title)=>blocks.push('[CHAPTER]','TIMEBASE=1/60','START='+start,'END='+end,'title='+title)
  if(['firstbell','showtime','onmodel','runback','follow','rivals'].includes(layout)){
    for(const row of tour.chapters())add(...row)
    fs.writeFileSync(file,blocks.join('\n')+'\n')
    return ['-f','ffmetadata','-i',file,'-map_chapters','2']
  }
  if(parade)add(0,fights[0].play,release)
  else if(fights[0].start)add(0,fights[0].start,layout==='online'?'Invite a friend':'Button prompts')
  for(const ch of fights){
    const arena=Riot.stages[ch.stage]
    if(compare){
      for(const s of ch.sections)add(s.start,s.end,arena.name+' • '+s.label)
    }else if(parade){
      for(const s of ch.shots){
        const name=Riot.guideMoves[s.id][s.row].move.name
        add(s.start,s.end,[ch.name,name,arena.name].join(' • '))
      }
    }else add(ch.start,ch.finish,arena.name+' • '+(layout==='focus'||layout==='pair'?ch.name:groove?'Rift Riot!':arena.track))
  }
  if(fights.at(-1).finish<frames)add(fights.at(-1).finish,frames,parade?'Move viewer controls':'Rift Riot')
  fs.writeFileSync(file,blocks.join('\n')+'\n')
  return ['-f','ffmetadata','-i',file,'-map_chapters','2']
}
async function mix(page){
  const events=await page.evaluate(()=>window.events)
  fs.writeFileSync(path.join(stage,'events.json'),JSON.stringify(events))
  console.log('Audio events:',events.length)
  const bytes=await page.evaluate(async({seconds,rate})=>{
    const audio=await Riot.renderAudio(window.events,seconds,rate,window.recordLevels)
    const L=audio.getChannelData(0),R=audio.getChannelData(1)
    const data=new Float32Array(audio.length*2)
    for(let i=0;i<L.length;i++){data[2*i]=L[i];data[2*i+1]=R[i]}
    window.mixBytes=new Uint8Array(data.buffer)
    return data.byteLength
  },{seconds,rate})
  const fd=fs.openSync(soundFile,'w')
  try{
    for(let i=0;i<bytes;i+=524288){
      const b64=await page.evaluate(n=>{
        const end=Math.min(window.mixBytes.length,n+524288)
        let str=''
        for(let k=n;k<end;k+=8192)str+=String.fromCharCode(...window.mixBytes.subarray(k,Math.min(end,k+8192)))
        return btoa(str)
      },i)
      fs.writeFileSync(fd,Buffer.from(b64,'base64'))
    }
  }finally{fs.closeSync(fd)}
  const raw=['-f','f32le','-ar',String(rate),'-ac','2','-i',soundFile]
  const meter=spawnSync('ffmpeg',['-hide_banner','-nostats',...raw,'-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{encoding:'utf8'})
  const stats=meter.stderr.split('Summary:').pop()
  console.log('Game mix',stats)
  const lufs=Number(stats.match(/I:\s+([-\d.]+) LUFS/)?.[1])
  if(!Number.isFinite(lufs)||lufs< -32)throw Error('Invalid audio render')
  const trim=Math.min(6,-14.1-lufs).toFixed(2)
  const master='volume='+trim+'dB,alimiter=limit=0.84:attack=4:release=91:latency=1:level=false'
  let result=spawnSync('ffmpeg',['-loglevel','error','-y',...raw,'-af',master,'-c:a','pcm_s24le',review],{stdio:'inherit'})
  if(result.status!==0)throw Error('Mix failed')
  if(listen){console.log(review);return}
  const rendered=path.join(stage,'final.mp4')
  result=spawnSync('ffmpeg',['-loglevel','error','-n','-i',movie,'-i',review,...(classic?[]:chapters()),
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar',String(rate),'-t',String(seconds),
    '-movflags','+faststart','-metadata','title=Rift Riot | '+release,'-metadata','artist=Rift Riot',
    '-metadata',layout==='rivals'?'comment=Synchronized v19 and v21 matches on eight stages. Original score: A Mile Above.':
      layout==='follow'?'comment=All eight fighters at half speed and four full-speed fights. Original score: Redline Boogie.':
      layout==='runback'?'comment=An online room walkthrough and five fights replayed from confirmed browser inputs. Original score: Light the City Up.':
      layout==='onmodel'?'comment=All eight warm-ups side by side with First Bell. Original title theme by Rift Riot.':
      layout==='firstbell'?'comment=Eight title warm-ups, two-player assist selection and a live Super Neon broadcast in Neon Ward. Original game audio.':
      layout==='showtime'?'comment=Shared team select, a confirmed Chrome and WebKit match, Midnight Masque and all 24 hypers. Original game audio.':
      layout==='online'?'comment=Eight private WebRTC fights replayed from the inputs of two browser test players. Original stage music, voices and effects.':
      layout==='pair'?'comment=Original score: Down in Blue. Matched v12 and v13 cameras.':
      layout==='focus'?'comment=Original score: Overtime on Ninth. Eight arenas captured in WebGL 2.':
      compare?'comment=Orbit Break, Canvas 2D and WebGL 2. Original score: Slingshot.':'comment=Original music. Vocal: CHiAKi (DiffSinger).',rendered],{stdio:'inherit'})
  if(result.status!==0)throw Error('Audio mux failed')
  const limit=layout==='rivals'?89:layout==='follow'?85:layout==='firstbell'?95:100
  if(fs.statSync(rendered).size>=limit*1024*1024)throw Error('Recording exceeds '+limit+' MiB. Review '+rendered)
  if(process.argv.includes('--review')){
    console.log('Review movie:',rendered)
    return
  }
  console.log(publish(rendered,release))
  await require('./library.cjs').index()
}
async function record(){
  const server=serve(0)
  await once(server,'listening')
  let browser,encoder
  try{
    const run=await open('http://127.0.0.1:'+server.address().port+'/#capture',{archive:compare})
    browser=run.browser
    const page=run.page
    await page.waitForFunction(()=>!!window.game)
    if(!classic&&tour.prepare)await tour.prepare(page)
    if(layout==='firstbell')await page.addScriptTag({path:path.join(root,'src/wardpreview.js')})
    if(classic||['living','second','spectrum','online','transit'].includes(layout))await page.addScriptTag({path:path.join(root,'demos/v15-rules.js')})
    if(compare)await page.addScriptTag({path:path.join(root,'demos/orbit-replay.js')})
    if(layout==='afterglow')await page.addScriptTag({path:path.join(root,'demos/light-replay.js')})
    if(layout==='pair')await page.addScriptTag({path:path.join(root,'demos/v12-stages.js')})
    if(layout==='focus'||layout==='pair')await page.addScriptTag({path:path.join(root,'demos/lenses.js')})
    if(layout==='transit')for(const file of ['v12-stages','transit-events','transit-replay']){
      await page.addScriptTag({path:path.join(root,'demos/'+file+'.js')})
    }
    if(spectrum)await page.addScriptTag({content:'Riot.spectrumLoad='+tour.load.toString()})
    if(!classic)await page.evaluate(tour.install,{fights,frames,proof})
    else await page.evaluate(({fights,starts,cuts})=>{
      const a=window.game,p=a.paint,canvas=p.c.canvas
      const events=window.events=[]
      let next=0
      a.sound.emit=e=>events.push([next/60,e])
      a.sound.music('title',true)
      a.sound.play('title')
      function loadFight(id,show){
        const fight=fights[id]
        a.game=new Riot.v15.Match(fight);a.picks=[fight.p1,fight.p2]
        a.mode=2;a.watching=false
        if(id===4){
          const skip=fight.score.fin-338
          for(let j=0;j<skip;j++)a.game.step(...fight.sequence[j])
        }
        if(show)a.sound.cut()
        a.sound.music(fight.stage,true)
        a.go(show?'versus':'fight')
        if(show)a.faceOff()
      }
      window.capture=(frame,audioOnly=false)=>{
        while(next<=frame){
          a.tick=next;a.elapsed++
          if(next===105||next===318||next===389||next===571)a.command('ok')
          if(next===211||next===257||next===457||next===503)a.command('down')
          if(next===571){a.picks[1]=fights[0].p2;a.arena=0}
          if(next===655)loadFight(0,true)
          if(next===2005)loadFight(1,true)
          if(next===3130)loadFight(2,true)
          if(next===4255)loadFight(3,true)
          if(next===5268)loadFight(4,false)
          const id=starts.findLastIndex(i=>i<=next)
          if(starts.includes(next))a.go('fight')
          if(next===5990)a.go('end')
          if(a.screen==='fight'){
            const rec=fights[id]
            const ix=next-starts[id]+(id===4?rec.score.fin-338:0)
            const buttons=rec.sequence[ix]
            if(!buttons)throw Error('No replay at '+ix)
            a.game.step(...buttons)
            for(const event of a.game.sounds)a.sound.play(event)
            if(a.game.done){
              const winner=a.game.winner
              a.go('result')
              a.sound.music('win')
              a.sound.play('result',{win:true,local:true,id:a.game.point(winner).id,side:winner})
            }
          }
          next++
        }
        if(audioOnly)return
        if(a.screen==='end'){
          p.begin(frame)
          p.c.drawImage(p.img.title,0,0,640,360)
          p.rect(0,0,640,360,'#05042dc3')
          p.speedLines(frame*.38,320,183,'#7199f060',72)
          p.c.drawImage(p.img.logo,123,35,394,263)
          p.label('3  ON  3     /     TAG TEAM ARCADE',320,317,15,Riot.cream,'center')
          p.text('Vocal: CHiAKi (DiffSinger)',320,339,9.5,Riot.aqua,'center','Condensed')
          if(frame>6209)p.rect(0,0,640,360,'rgba(0,0,0,'+((frame-6209)/30)+')')
        }else a.paint.draw(a)
        // Short diagonal cuts are composited over the gameplay, never over input.
        for(const cut of cuts){
          const n=frame-cut
          if(n<-8||n>9)continue
          const x=-250+n*87
          p.bar(x-65,0,704,360,Riot.pink,183)
          p.bar(x-39,0,743,360,Riot.ink,183)
          p.bar(x+634,0,75,360,Riot.gold,183)
          p.bar(x+736,0,11,360,Riot.cream,183)
        }
        return canvas.toDataURL('image/jpeg',.975).split(',')[1]
      }
    },{fights,starts,cuts})
    if(listen||remix){
      if(remix){
        // A checkout ships the finished picture. Reuse it losslessly for a
        // new mix even after the temporary capture directory is deleted.
        const info=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries',
          'stream=nb_frames,r_frame_rate','-of','json',movie],{encoding:'utf8'})
        const video=info.status===0&&JSON.parse(info.stdout).streams[0]
        if(!video||Number(video.nb_frames)!==frames||video.r_frame_rate!=='60/1')
          throw Error('Render a matching picture once with --classic before remixing.')
      }
      await page.evaluate(end=>window.capture(end,true),frames-1)
      await mix(page)
      return
    }
    if(proof){
      const list=['firstbell','onmodel','runback','follow','rivals'].includes(layout)?tour.proof():layout==='showtime'?
        [37,94,159,187,230,293,341,386,431,503,...fights.flatMap(ch=>[
          ...(ch.start<ch.shots[0].start?Array.from({length:8},(_,i)=>ch.start+14+Math.floor(i*(ch.shots[0].start-ch.start)/8)):[]),
          ...ch.shots.flatMap(s=>[s.start+32,s.start+s.first+5,s.start+Math.floor((s.first+s.last)/2)+3,s.start+s.last+7])
        ]),frames-80]:
        layout==='pair'&&process.argv.includes('--edges')?
        fights.flatMap(ch=>ch.shots.flatMap(s=>[s.start+(s.start===0?10:0),s.end-1-(s.end===frames?46:0)])):
        Array.from({length:Math.ceil(seconds)},(_,i)=>Math.min(frames-1,i*60+31))
      for(const index of list){
        const jpeg=Buffer.from(await page.evaluate(i=>window.capture(i),index),'base64')
        fs.writeFileSync(path.join(shots,String(index).padStart(4,'0')+'.jpg'),jpeg)
      }
      console.log('Proof set',shots)
      return
    }
    // Keep the whole picture under 100 MB, including stereo sound.
    encoder=spawn('ffmpeg',['-loglevel','error','-n','-f','image2pipe','-c:v',compare?'png':'mjpeg','-framerate','60','-i','pipe:0',
      '-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,sidedata=mode=delete:type=ICC_PROFILE',
      '-c:v','libx264','-preset','slow','-tune','animation','-b:v',(classic?7100:rateKbps)+'k','-threads','6','-g','120',
      '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',movie],{stdio:['pipe','ignore','inherit']})
    const finish=once(encoder,'close')
    let start=Date.now()
    for(let i=0;i<frames;i+=3){
      const data=await page.evaluate(([n,count])=>Array.from({length:count},(_,k)=>window.capture(n+k)),[i,Math.min(3,frames-i)])
      for(const frame of data)if(!encoder.stdin.write(Buffer.from(frame,'base64')))await once(encoder.stdin,'drain')
      if(i%300===0)console.log(i+'/'+frames,((Date.now()-start)/1000).toFixed(1)+'s elapsed')
    }
    encoder.stdin.end()
    const [code]=await finish
    if(code!==0)throw Error('Video render failed, status '+code)
    await mix(page)
  }finally{
    if(browser)await browser.close()
    if(encoder&&encoder.exitCode===null)encoder.kill()
    server.close()
  }
}
record().catch(e=>{console.error(e);process.exitCode=1})
