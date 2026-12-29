// Build the local archive index from the numbered movies. MP4s are strictly
// inputs. Publish only missing posters and soundtracks, then update the index.
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const {history}=require('./releases.cjs')
const dir=path.resolve(__dirname,'../demos')
// The opening offsets of v01–v04 belong to the original stage catalog.
// Changing a stage in the live game must not retime a historical chapter.
const names=['Sunset Line','Moonfall','Neon Ward','Titan Falls','Cloud Express','Hadal Lift','Furnace Rush','Orbit Break']

function details(release,meta){
  const {name,version}=release
  const voyage=name.startsWith('World Tour')
  const lights=name.startsWith('Afterglow')
  const transit=name.startsWith('In Transit')
  const focus=name.startsWith('In Focus')
  const pair=name.startsWith('Double Take')
  const online=name.startsWith('Link Up')
  const tour=name.startsWith('Living Arenas')
  const second=name.startsWith('Second Wind')
  const groove=name.startsWith('In the Groove')
  const spectrum=name.startsWith('Full Spectrum')
  const parade=name.startsWith('Pixel Parade')
  const show=name.startsWith('Showtime')
  const velocity=name.startsWith('Orbital Velocity (Canvas vs WebGL)')
  const compare=velocity||name.startsWith('Orbit Break (Canvas vs WebGL)')
  const initial=version===1&&name.startsWith('Original')
  const classic=name.startsWith('Arcade Mix')
  let cues=[]
  const model=version===18&&name==='On Model'
  const rivals=version===21&&name==='Rivals'
  if(rivals||version===20&&name==='Follow Through'){
    const order=rivals?['Kairo','Nyx','Neon Ward','Brass','Zuri','Cloud Express',
      'Rook','Akari','Titan Falls','Volt','Hex','Hadal Lift']:['Kairo','Nyx','Sunset Line','Brass','Zuri','Midnight Masque',
      'Rook','Akari','Moonfall','Volt','Hex','Orbit Break']
    if(meta.chapters.length!==order.length)throw Error('Incomplete '+name+' chapters')
    cues=meta.chapters.map((ch,i)=>{
      const [label,detail]=(ch.tags?.title||'').split(' • ')
      const time=+ch.start_time+(i?8/60:0),end=+ch.end_time
      if(label!==order[i]||!detail||!(end>time))throw Error('Invalid '+name+' chapter '+(i+1))
      return {label,detail,...(i%3===2?{}:{fighter:label}),time,fight:time,end}
    })
    if(rivals)return {title:name,caption:'See the same exchanges on v19 and v21, then watch full-speed fights on four more stages',
      still:288/60,cues}
    return {title:name,caption:'Compare all eight fighters with v19 at half speed and watch four full-speed fights',
      still:51/60,cues}
  }else if(version===19&&name==='Run It Back'){
    if(meta.chapters.length!==11)throw Error('Incomplete online set')
    const cues=meta.chapters.map((ch,i)=>{
      const [label,detail]=(ch.tags?.title||'').split(' • ')
      // Seek past each short wipe. Only the actual fight shares its arena
      // label with Link Up in comparison mode.
      const time=+ch.start_time+(i?.15:0),end=+ch.end_time
      if(!label||!detail||time>=end)throw Error('Invalid Run It Back chapter '+(i+1))
      if(i===3)return {label:'Pause request',detail:label,time,fight:time,end}
      return {label,detail,time,fight:time,end}
    })
    return {title:name,caption:'Set up a room, pause for combos and replay a five-fight rivalry',still:602/60,cues}
  }else if(model||version===17&&name==='First Bell'){
    // Read timing and drill names from the finished edit. Subsequent title
    // animation changes must never move the chapters of an older recording.
    const order=['Kairo','Nyx','Akari','Zuri','Brass','Volt','Rook','Hex']
    if(!model)order.push('Team select','Neon Ward')
    if(meta.chapters.length!==order.length)throw Error('Incomplete '+name+' chapters')
    cues=meta.chapters.map((ch,i)=>{
      const [label,detail]=(ch.tags?.title||'').split(' • ')
      const time=+ch.start_time,end=+ch.end_time
      if(label!==order[i]||!detail||!(end>time))throw Error('Invalid '+name+' chapter '+(i+1))
      return {label,detail,...(i<8?{fighter:label}:{}),time,fight:time,end}
    })
    if(model)return {title:name,caption:'Compare each warm-up with v17, frame for frame',still:199/60,cues}
    return {title:name,caption:'Eight warm-ups, assist selection and the live Super Neon broadcast',
      still:cues[0].time+48/60,cues}
  }else if(online){
    const arenas=meta.chapters.filter(ch=>ch.tags.title.includes(' • '))
    const highlights=[18.38,29.29,37.28,46.32,52.26,62.16,69.19,82.04]
    if(arenas.length!==8)throw Error('Incomplete Link Up chapters')
    cues=arenas.map((ch,i)=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.18,
      fight:+ch.start_time+.18,clean:highlights[i],end:+ch.end_time
    }))
  }else if(pair){
    if(meta.chapters.length!==8)throw Error('Incomplete Double Take chapters')
    const highlights=[12.75,21.59,29.91,38.02,51.47,56.92,68.22,76.82]
    cues=meta.chapters.map((ch,i)=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.18,
      fight:+ch.start_time+.18,clean:highlights[i],end:+ch.end_time
    }))
  }else if(focus){
    if(meta.chapters.length!==8)throw Error('Incomplete In Focus chapters')
    cues=meta.chapters.map(ch=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.32,
      fight:+ch.start_time+.32,clean:+ch.start_time+8.3,end:+ch.end_time
    }))
  }else if(transit){
    // Keep these release times independent of later combat changes.
    const crossings=[114,1251,2447,3421,4563,5730,6989,8095]
    const finales=[736,1910,2906,4037,5176,6440,7586,8687]
    if(meta.chapters.length!==crossings.length)throw Error('Incomplete In Transit chapters')
    cues=meta.chapters.map((ch,i)=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+(i?.42:.24),
      clean:finales[i]/60,fight:crossings[i]/60,end:+ch.end_time
    }))
  }else if(lights){
    const tour=[3.82,15.28,26.15,35.97,47.83,60.43,72.60,84.32]
    const combos=[7.62,18.58,29.12,39.53,52.25,64.63,76.77,87.75]
    if(meta.chapters.length!==tour.length)throw Error('Incomplete lighting reel')
    cues=meta.chapters.map((ch,i)=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.17,clean:tour[i]+.05,
      fight:combos[i]+.1,end:+ch.end_time
    }))
  }else if(compare){
    // All six chapters share one arena. Preserve a single cue labelled
    // Orbit Break for synchronized comparisons with earlier recordings.
    const firstFight=meta.chapters.find(ch=>ch.tags.title.endsWith(' • Super jump'))
    if(!firstFight)throw Error('Missing comparison fight')
    cues=meta.chapters.map((ch,i)=>{
      const [arena,part]=ch.tags.title.split(' • ')
      const play=i?ch:firstFight
      return {label:i?part:arena,arena,scene:part,time:+ch.start_time,
        fight:+play.start_time+.1,end:+play.end_time}
    })
  }else if(parade||show){
    for(const ch of meta.chapters){
      const [fighter,move,label]=(ch.tags?.title||'').split(' • ')
      if(!label)continue
      const time=+ch.start_time,end=+ch.end_time
      if(cues.at(-1)?.fighter!==fighter)cues.push({label,fighter,time:time+.12,fight:time+.21,moves:[]})
      const cue=cues.at(-1)
      cue.moves.push({move,time:time+(cue.moves.length?0:.12),end})
      cue.end=end
    }
    if(cues.length!==8||cues.some(cue=>cue.moves.length!==(show?3:4)))throw Error('Incomplete '+name+' chapters')
    if(show){
      const entry=label=>{
        const ch=meta.chapters.find(c=>c.tags.title===label)
        if(!ch)throw Error('Missing '+label)
        return {label,time:+ch.start_time+.15,end:+ch.end_time}
      }
      const scenes=['Shared team select','Online versus','Midnight Masque'].map(entry)
      return {title:name,caption:'Shared team select, an online knockout and 24 hypers with PS4 inputs',
        still:scenes[0].time+3.34,cues,scenes}
    }
  }else if(spectrum){
    const intros=[114,194,0,0,255,155,0,153]
    cues=meta.chapters.filter(ch=>ch.tags?.title?.includes(' • ')).map((ch,i)=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.15,
      fight:+ch.start_time+intros[i]/60+.22,end:+ch.end_time
    }))
  }else if(voyage){
    cues=meta.chapters.map(ch=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.22,
      fight:+ch.start_time+2.34,end:+ch.end_time
    }))
  }else if(groove){
    cues=meta.chapters.filter(ch=>ch.tags?.title?.includes(' • ')).map(ch=>({
      label:ch.tags.title.split(' • ')[0],time:+ch.start_time+.15,fight:+ch.start_time+.3,end:+ch.end_time
    }))
  }else if(tour||second){
    // Chapter starts live in the finished movie. Intro and cut lengths are
    // fixed for each released edit, independent of future game timing changes.
    cues=meta.chapters.filter(ch=>ch.tags?.title?.includes(' • ')).map(ch=>{
      const label=ch.tags.title.split(' • ')[0]
      const slug=Number(ch.start_time)||2.1
      const play=slug+(second?0:names.indexOf(label)<4?3:206/60)
      return {label,time:slug+.12,fight:play+.23,end:Number(ch.end_time),...(second?{clean:play+589/60+.32}:{})}
    })
  }else if(initial||classic){
    const times=initial?[5.45,27.44,46.69,65.23]:[655,2005,3130,4255].map(n=>(n+10)/60)
    const fight=initial?[7.45,27.78,47,65.45]:[837,2078,3203,4328].map(n=>n/60)
    // Both early edits cut back to Sunset Line for a separate closing fight.
    cues=times.map((time,i)=>({label:names[i],time,fight:fight[i],end:times[i+1]??(initial?80.56:5268/60)}))
  }else{
    cues=(meta.chapters||[]).map(c=>({label:c.tags?.title||'Chapter',time:+c.start_time,fight:+c.start_time}))
  }
  const title=initial?'Original':name
  if(online)return {title,caption:'One private room, two browsers and eight fights on the rebuilt stages',still:9.52,cues}
  if(pair)return {title,caption:'Same camera, same frame. Compare the original v12 models with v13.',still:1.52,cues}
  if(focus)return {title,caption:'A close look at the creatures and machines in all eight stages',still:1.16,cues}
  if(transit)return {title,caption:'Eight continuous journeys on the fight clock',still:85.51,cues}
  if(lights)return {title,caption:'Base and Cinema lighting across all eight arenas',still:2.89,cues}
  if(voyage)return {title,caption:'All eight rebuilt 3D arenas, from first sight to finale',still:51.59,cues}
  if(velocity)return {title:'Orbital Velocity',caption:'Matched 720p stages with the same flight and camera',still:6.57,cues}
  if(compare)return {title:'Orbit Break',caption:'First WebGL prototype beside the painted stage',still:8.51,cues}
  const caption=parade?'All 32 specials with PS4 inputs and slow motion':spectrum?'Pixel specials, team hypers and a new view of Orbit Break':groove?'New stances, jump framing and PlayStation prompts':second?'Eight new scenes after the first knockout':tour?'Moving platforms, secrets and four new arenas':initial?'The first four arenas and eight fighters':classic?'New score, voices and combat sounds':'Gameplay recording'
  const still=parade?6.54:spectrum?8.52:groove?7.31:second?11.51:tour?111.51:classic?39.45:initial?8.7:1.1
  return {title,caption,still,cues}
}

async function stillFrame(file,out,seconds,scene=false){
  const target=path.join(dir,out)
  if(fs.existsSync(target))return
  // The warm-up crop puts the fighter beside the chapter label and keeps
  // menu shortcuts out of the image. Preserve earlier comparison crops.
  const crop=scene==='pair'?['-vf','crop=960:540:960:0,scale=464:-1']:
    scene==='motion'?['-vf','crop=768:632:768:84,scale=464:-1']:
    scene==='model'?['-vf','crop=768:680:768:92,scale=464:-1']:
    scene==='drill'?['-vf','crop=992:496:0:42,scale=464:-1']:
    scene==='arena'?['-vf','scale=464:-1']:scene?['-vf','crop=2560:720:0:96,scale=760:-1']:[]
  const bytes=execFileSync('ffmpeg',['-v','error','-ss',String(seconds),'-i',file,
    ...crop,'-frames:v','1','-f','image2pipe','-c:v','png','-'],{maxBuffer:8*1024*1024})
  const photo=await sharp(bytes).webp({quality:scene?84:95}).toBuffer()
  fs.writeFileSync(target,photo,{flag:'wx'})
}

// The two live scenes render independently. Decoding a third picture just
// to hear the music can stall a seek near the end of the local movie.
function soundtrack(movie,version){
  const name='audio/'+version+'.m4a',target=path.join(dir,name)
  if(!fs.existsSync(target)){
    fs.mkdirSync(path.dirname(target),{recursive:true})
    const tmp=path.join(dir,'.pending-'+process.pid+'-'+version+'.m4a')
    execFileSync('ffmpeg',['-v','error','-n','-i',movie,'-map','0:a:0',
      '-map_chapters','-1','-map_metadata','-1','-c:a','copy','-movflags','+faststart',tmp])
    try{fs.linkSync(tmp,target)}finally{fs.unlinkSync(tmp)}
  }
  return name
}

async function index(){
  fs.mkdirSync(path.join(dir,'posters'),{recursive:true})
  const releases=[]
  for(const item of history(dir)){
    const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_chapters','-show_entries',
      'format=duration:stream=codec_type,width,height,channels:chapter=start_time,end_time:chapter_tags=title','-of','json',item.path]))
    const picture=meta.streams.find(stream=>stream.codec_type==='video')
    if(!picture)throw Error('No picture in '+item.path)
    const sound=meta.streams.find(stream=>stream.codec_type==='audio')
    const {title,caption,still,cues,scenes}=details(item,meta)
    const version='v'+String(item.version).padStart(2,'0')
    const poster='posters/'+version+'.webp'
    await stillFrame(item.path,poster,Math.min(still,+meta.format.duration*.95))
    for(const [i,cue] of cues.entries()){
      const rivals=version==='v21'&&title==='Rivals'
      if(rivals||version==='v20'&&title==='Follow Through'){
        // Crop the after panel for studies. Keep the full fight in frame.
        const marks=rivals?[288,712,951,1490,1982,2306,2829,3184,3667,4031,4454,4954]:
          [51,449,946,1445,1659,2218,2463,2868,3390,3669,4056,4728]
        const still=marks[i]/60
        if(still<cue.time||still>=cue.end)throw Error('Poster outside chapter '+cue.label)
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,still,cue.fighter?'motion':'arena')
        continue
      }
      if(version==='v19'&&title==='Run It Back'){
        const still=[157,355,602,879,943,1686,1983,2310,2683,3415,3724][i]/60
        if(still<cue.time||still>=cue.end)throw Error('Poster outside chapter '+cue.label)
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,still,'arena')
        continue
      }
      if(version==='v18'&&title==='On Model'){
        const offset=[319,166,315,244,190,280,280,315][i]
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,cue.time+offset/60,'model')
        continue
      }
      if(version==='v17'&&title==='First Bell'){
        // Full extension on each title drill, then the shared team board
        // and a matching move on the overhead TV. Offsets are in frames.
        const offset=[331,316,135,324,194,281,382,274,289,176][i]
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,cue.time+offset/60,i<8?'drill':'arena')
        continue
      }
      if(scenes){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        const move=cue.moves[[1,0,2,2,0,0,2,1][i]]
        await stillFrame(item.path,cue.poster,move.time+(move.end-move.time)*.54,'arena')
        continue
      }
      if(title==='Link Up'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,[18.52,26.52,37.52,44.52,54.52,60.52,68.52,82.52][i],'arena')
        continue
      }
      if(title==='Double Take'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,[13.96,23.77,31.66,35.19,53.6,57.91,69.83,78.06][i],'pair')
        continue
      }
      if(title==='In Focus'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,[10.38,18.62,29.84,42.7,53.86,65.97,76.91,89.81][i],'arena')
        continue
      }
      if(title==='In Transit'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,[15.5,36.5,51.5,73.5,85.5,112.5,129.5,149.5][i],'arena')
        continue
      }
      if(title==='Afterglow'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        await stillFrame(item.path,cue.poster,cue.clean+[1.1,1.49,2.34,2.1,1.46,2.11,1.75,1.31][i],'arena')
        continue
      }
      if(title==='World Tour'){
        cue.poster='posters/'+version+'-'+(i+1)+'.webp'
        const offset=[2.26,1.35,5.94,6.47,7.49,2.13,8.26,10.95][i]
        await stillFrame(item.path,cue.poster,cue.time+offset,'arena')
        continue
      }
      if(!cue.scene)continue
      cue.poster='posters/'+version+'-'+(i+1)+'.webp'
      const end=cues[i+1]?.time??+meta.format.duration
      await stillFrame(item.path,cue.poster,cue.time+(end-cue.time)*.53,true)
    }
    const layout=picture.width*9===picture.height*16?{}:{width:picture.width}
    if(scenes)layout.scenes=scenes
    if(title==='In Transit'&&sound)layout.soundtrack=soundtrack(item.path,version)
    releases.push({version,title,caption,poster,cues,url:encodeURIComponent(path.basename(item.path)),...layout,
      length:+meta.format.duration,sound:sound?(sound.channels===2?'Stereo':'Audio'):'Silent',height:picture.height})
  }
  const tmp=path.join(dir,'.versions-'+process.pid+'.js')
  fs.writeFileSync(tmp,'// Generated by tools/library.cjs\nwindow.riotArchive='+JSON.stringify(releases.reverse(),null,2)+'\n')
  fs.renameSync(tmp,path.join(dir,'versions.js'))
  console.log('Indexed '+releases.length+' recordings in demos/index.html')
}
if(require.main===module)index().catch(e=>{console.error(e);process.exitCode=1})
module.exports={index}
