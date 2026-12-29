'use strict'
;((R)=>{
  const paths=['effects/bank','voices/bank']
  const db=n=>Math.pow(10,n/20)
  const now=c=>c.currentTime+.003
  const smooth=(param,v,t,tau=.016)=>{
    param.cancelScheduledValues(t)
    param.setTargetAtTime(v,t,tau)
  }
  const defaults={music:80,effects:80,fighters:80,announcer:80,ambience:80}
  const files=new Map(),pending=new Map(),readers=new Map()
  let cacheReady
  function openFiles(){
    if(globalThis.RiftFiles||location.protocol!=='file:')return Promise.resolve()
    // Safari and Chromium restrict fetch from local file URLs. The separate
    // source checkout has an offline copy, generated alongside the portable.
    return cacheReady??=new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      tag.src='assets/audio/local.js'
      tag.onload=()=>{tag.remove();resolve()}
      tag.onerror=()=>reject(Error('Run npm run build to refresh the audio files.'))
      document.head.appendChild(tag)
    })
  }
  async function bytes(name){
    await openFiles()
    const url=R.asset('audio/'+name+'.mp3')
    if(!url.startsWith('data:')){
      // A changed voice cut moves every downstream cue in the gapless bank.
      // Give the new index its matching recording even on a warm HTTP cache.
      const response=await fetch(name==='voices/bank'?url+'?v='+R.banks.timing[name].frames:url)
      if(!response.ok)throw Error('Audio file missing: '+name)
      return response.arrayBuffer()
    }
    const b64=url.slice(url.indexOf(',')+1)
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(b64).buffer
    const binary=atob(b64),data=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)data[i]=binary.charCodeAt(i)
    return data.buffer
  }
  // MP3 decoders disagree about whether encoder lookahead belongs in the
  // AudioBuffer. Correlate a short run of samples to align a padded decode,
  // using the sample rate the music or bank was authored at.
  function padding(buffer,ref){
    const extra=buffer.length-ref.frames
    if(extra<4||buffer.sampleRate!==ref.rate)return 0
    let winner=0,best=-1
    const audio=buffer.getChannelData(0),signature=ref.wave
    for(let k=0;k<=Math.min(extra,3456);k++){
      let dot=0,power=0
      for(let j=0;j<signature.length;j++){
        const v=audio[ref.start+k+j*ref.stride]
        dot+=v*signature[j]
        power+=v*v
      }
      const fit=dot/Math.sqrt(power+1e-12)
      if(fit>best){best=fit;winner=k}
    }
    return winner/ref.rate
  }
  async function decode(name){
    const ref=R.banks.timing[name],raw=await bytes(name)
    const Reader=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
    if(!readers.has(ref.rate))readers.set(ref.rate,new Reader(2,1,ref.rate))
    const reader=readers.get(ref.rate)
    const buffer=await reader.decodeAudioData(raw)
    const start=padding(buffer,ref)
    return {buffer,start,length:Math.min(ref.frames/ref.rate,buffer.duration-start)}
  }
  function load(name){
    if(files.has(name))return Promise.resolve(files.get(name))
    if(pending.has(name))return pending.get(name)
    const promise=decode(name).then(data=>{
      files.set(name,data)
      return data
    }).finally(()=>pending.delete(name))
    pending.set(name,promise)
    return promise
  }
  const ambience=id=>'effects/ambience'+id
  const stage=id=>R.stages.some(s=>String(s.id)===id)
  function musicFiles(id){return stage(id)?[id,ambience(id)]:[id]}
  const preload=id=>Promise.all(musicFiles(id).map(load))

  function gainNode(c,to,v=1){
    const node=c.createGain()
    node.gain.value=v;node.connect(to)
    return node
  }
  function filtered(c,to,type,hz){
    const node=c.createBiquadFilter()
    node.type=type;node.frequency.value=hz;node.Q.value=-3
    node.connect(to)
    return node
  }
  function place(c,to,x){
    if(!x||!c.createStereoPanner)return to
    const pan=c.createStereoPanner()
    pan.pan.value=x;pan.connect(to)
    return pan
  }
  function stop(take,t,fade=.035){
    if(!take||take.end<=t)return
    smooth(take.level.gain,0,t,fade*.27)
    take.end=Math.min(t+fade,take.end)
    take.source.stop(take.end)
  }
  function room(c,to){
    // Short diffuse reverb, built once. Impacts remain dry. Dialogue is
    // anchored by shared early reflections and a filtered announcer slap.
    const cv=c.createConvolver(),seconds=.48
    const impulse=c.createBuffer(2,Math.floor(c.sampleRate*seconds),c.sampleRate)
    let seed=41154
    for(let ch=0;ch<2;ch++){
      const x=impulse.getChannelData(ch)
      for(let i=Math.floor(.014*c.sampleRate);i<x.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        x[i]=(seed/2147483648-1)*Math.pow(1-i/x.length,3.8)
      }
    }
    cv.buffer=impulse
    cv.connect(filtered(c,filtered(c,to,'lowpass',6300),'highpass',265))
    return cv
  }
  const channels=Object.keys(defaults)
  class Mixer{
    constructor(ctx,settings=defaults,muted=false){
      this.ctx=ctx;this.sheet=new R.CueSheet()
      this.slots={};this.duckUntil=0;this.depth=0
      this.out=gainNode(ctx,ctx.destination,muted?0:1)
      const safety=ctx.createWaveShaper()
      const curve=new Float32Array(4097)
      for(let i=0;i<curve.length;i++){
        const x=i/2048-1,a=Math.abs(x)
        curve[i]=Math.sign(x)*(a<.73?a:.73+.142*Math.tanh((a-.73)/.142))
      }
      safety.curve=curve;safety.oversample='2x';safety.connect(this.out)
      const comp=ctx.createDynamicsCompressor()
      comp.threshold.value=-9;comp.knee.value=8;comp.ratio.value=5.5
      comp.attack.value=.002;comp.release.value=.135
      comp.connect(gainNode(ctx,safety,.736))
      this.master=filtered(ctx,comp,'highpass',26)
      this.bus={}
      for(const name of channels)this.bus[name]=gainNode(ctx,this.master,Math.pow(settings[name]/80,1.65))
      const wet=room(ctx,this.master)
      this.bus.fighters.connect(gainNode(ctx,wet,db(-16.8)))
      this.bus.announcer.connect(gainNode(ctx,wet,db(-13.5)))
      for(const [seconds,pan,gain] of [[.103,-.6,-19.7],[.184,.6,-24]]){
        const echo=ctx.createDelay(.3)
        echo.delayTime.value=seconds
        this.bus.announcer.connect(echo)
        echo.connect(filtered(ctx,place(ctx,gainNode(ctx,this.master,db(gain)),pan),'lowpass',4900))
      }
      this.muffle=filtered(ctx,this.bus.music,'lowpass',19600)
      this.bed=gainNode(ctx,this.muffle)
      this.ducker=gainNode(ctx,this.bed)
      this.air=gainNode(ctx,this.bus.ambience)
      this.song=this.amb=null
    }
    level(name,value,t){
      smooth(this.bus[name].gain,Math.pow(value/80,1.65),t,.018)
    }
    dim(quiet,t){
      smooth(this.bed.gain,quiet?db(-8.3):1,t,.093)
      smooth(this.air.gain,quiet?db(-9):1,t,.072)
      smooth(this.muffle.frequency,quiet?1650:19600,t,.066)
    }
    duck(t,len,amount){
      if(!amount)return
      if(t<this.duckUntil)amount=Math.max(amount,this.depth)
      this.depth=amount
      this.duckUntil=Math.max(this.duckUntil,t+len)
      const param=this.ducker.gain
      smooth(param,db(-amount),t,.028)
      param.setTargetAtTime(1,this.duckUntil,.147)
    }
    loop(key,bus,t,volume,fade,position=0,data=files.get(key)){
      const c=this.ctx,{buffer,start,length}=data
      const source=c.createBufferSource(),level=gainNode(c,bus,0)
      source.buffer=buffer;source.loop=true
      source.loopStart=start;source.loopEnd=start+length
      level.gain.setValueAtTime(0,t)
      level.gain.linearRampToValueAtTime(db(volume),t+fade)
      source.connect(level)
      source.start(t,start+position%length)
      return {source,level,end:Infinity,id:key,get currentTime(){
        return (Math.max(0,c.currentTime-t)+position)%length
      }}
    }
    music(id,t,position=0){
      for(const slot of ['sighting','arrival','encore'])stop(this.slots[slot],t,.12)
      stop(this.song,t,.24);stop(this.amb,t,.33)
      this.song=this.loop(id,this.ducker,t,stage(id)?-4.39:-4.45,this.song?.095:.025,position)
      this.amb=stage(id)?this.loop(ambience(id),this.air,t,-27.2,.45,position):null
    }
    cutVoices(t){
      for(const key in this.slots)stop(this.slots[key],t,.076)
      stop(this.previewAir,t,.09)
      this.sheet.voices={};this.sheet.next={};this.sheet.recent={};this.sheet.called={}
      this.duckUntil=t;this.depth=0
      smooth(this.ducker.gain,1,t,.096)
    }
    cue(clip){
      const {bank,key,slot,at,rate,gain,pan,bus,duck}=clip
      const c=this.ctx,file=files.get(bank+'/bank')
      const entry=R.banks[bank][key]
      if(!file||!entry)throw Error('Unloaded '+bank+' sound: '+key)
      const [offset,length]=entry
      const source=c.createBufferSource()
      source.buffer=file.buffer;source.playbackRate.value=rate
      const level=gainNode(c,place(c,this.bus[bus],pan),db(gain))
      source.connect(level)
      const end=at+length/rate
      if(slot){
        stop(this.slots[slot],at,.052)
        this.slots[slot]={source,level,end,at,key}
      }
      if(duck&&this.bus[bus].gain.value>.02)this.duck(at,length/rate*.88,duck)
      // 'duration' is in buffer seconds, before playback-rate conversion.
      source.start(at,file.start+offset,length)
    }
    event(e,t){
      if(e.type==='dim')return this.dim(e.quiet,t)
      if(e.type==='music')return this.music(String(e.id),t,e.position)
      if(e.type==='cut')return this.cutVoices(t)
      if(e.type==='ko')this.duck(t,1.55,5.5)
      if(e.type==='hyper'||e.type==='team')this.duck(t,e.type==='hyper'?.75:1.02,3.5)
      for(const clip of this.sheet.cues(e,t))this.cue(clip)
    }
  }
  class Sound{
    static async prime(){
      return Promise.all([...paths,'title','menu'].map(load))
    }
    constructor(){
      this.ctx=null;this.mixer=null;this.version=0;this.track=null
      this.quiet=false;this.mute=false;this.levels={...defaults}
      try{
        this.mute=localStorage.getItem('rift-mute')==='true'
        const saved=JSON.parse(localStorage.getItem('rift-levels')||'{}')
        for(const k of channels)if(Number.isFinite(saved[k]))this.levels[k]=Math.max(0,Math.min(100,saved[k]))
      }catch{}
    }
    get song(){return this.mixer?.song}
    get time(){return this.song?.currentTime||0}
    unlock(){
      if(!this.ctx){
        try{
          const ctx=new (globalThis.AudioContext||globalThis.webkitAudioContext)({latencyHint:'interactive'})
          this.mixer=new Mixer(ctx,this.levels,this.mute)
          this.ctx=ctx
          if(this.track!==null)this.emit({type:'music',id:this.track})
          this.dim(this.quiet)
        }catch(error){console.warn('Audio unavailable',error);return}
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    }
    emit(e){
      const c=this.ctx
      if(!c)return
      if(e.type==='music'){
        const version=++this.version,id=String(e.id)
        const start=()=>{
          if(version===this.version)this.mixer.event(e,now(c))
          // Late decodes after fast jukebox skips should release their memory.
          // Retain each file required by the newest request. The previous
          // sources own their own buffers until their crossfades finish.
          const keep=new Set([...paths,'menu',...musicFiles(this.track)])
          for(const k of files.keys())if(!keep.has(k))files.delete(k)
        }
        if(musicFiles(id).every(k=>files.has(k)))start()
        else preload(id).then(start).catch(console.warn)
      }else if(paths.every(k=>files.has(k))||e.type==='dim'||e.type==='cut'){
        this.mixer.event(e,now(c))
      }else{
        const version=this.version,deadline=c.currentTime+.36
        Promise.all(paths.map(load)).then(()=>{
          if(version===this.version&&c.currentTime<deadline)this.mixer.event(e,now(c))
        }).catch(console.warn)
      }
    }
    play(event,details={}){
      this.emit(typeof event==='string'?{type:event,...details}:event)
    }
    cut(){this.auditionToken=(this.auditionToken||0)+1;this.emit({type:'cut'})}
    async listenToArena(n){
      if(!this.ctx)return
      const key=ambience(n),token=this.auditionToken=(this.auditionToken||0)+1
      const data=await load(key)
      if(!musicFiles(this.track).includes(key))files.delete(key)
      if(this.auditionToken!==token)return
      const m=this.mixer,t=now(this.ctx)
      stop(m.previewAir,t,.13)
      const take=m.previewAir=m.loop(key,m.air,t,-11,.093,0,data)
      if(this.levels.ambience>0)m.duck(t,2.5,12)
      stop(take,t+2.37,.5)
    }
    // Read peaks directly from the decoded audio. One selection is cached,
    // so the meter costs no extra download and works at either bank rate.
    waveform(bank,key){
      const file=files.get(bank+'/bank')
      if(!file)return []
      if(this.wave?.key!==key||this.wave.bank!==bank){
        const {buffer,start}=file
        const [offset,length]=R.banks[bank][key]
        const first=Math.round((offset+start)*buffer.sampleRate)
        const x=buffer.getChannelData(0),step=length*buffer.sampleRate/72
        const peaks=Array.from({length:72},(_,j)=>{
          let peak=0
          const end=first+Math.round((j+1)*step)
          for(let i=first+Math.round(j*step);i<end;i++)peak=Math.max(peak,Math.abs(x[i]))
          return Math.sqrt(peak)
        })
        this.wave={bank,key,peaks}
      }
      return this.wave.peaks
    }
    get audition(){
      const cue=this.mixer?.slots.audition
      if(!cue||this.ctx.currentTime>=cue.end)return null
      return {key:cue.key,progress:(this.ctx.currentTime-cue.at)/(cue.end-cue.at)}
    }
    spectrum(){
      if(!this.ctx||this.mute)return []
      if(!this.analyser){
        const meter=this.analyser=this.ctx.createAnalyser()
        meter.fftSize=1024;meter.smoothingTimeConstant=.7;meter.minDecibels=-78;meter.maxDecibels=-20
        this.bins=new Uint8Array(meter.frequencyBinCount)
        this.mixer.out.connect(meter)
      }
      this.analyser.getByteFrequencyData(this.bins)
      return Array.from({length:26},(_,i)=>this.bins[Math.floor(1.25**i)])
    }
    dim(quiet){this.quiet=quiet;this.emit({type:'dim',quiet})}
    music(id,restart=false,position=0){
      id=String(id)
      if(!restart&&id===this.track)return
      this.track=id
      this.emit({type:'music',id,position})
    }
    set(name,value){
      if(!channels.includes(name))return
      const v=this.levels[name]=Math.max(0,Math.min(100,value))
      if(this.ctx)this.mixer.level(name,v,now(this.ctx))
      try{localStorage.setItem('rift-levels',JSON.stringify(this.levels))}catch{}
    }
    reset(){for(const k of channels)this.set(k,defaults[k])}
    toggle(){
      this.mute=!this.mute
      try{localStorage.setItem('rift-mute',String(this.mute))}catch{}
      if(!this.mute)this.unlock()
      if(this.ctx)smooth(this.mixer.out.gain,this.mute?0:1,now(this.ctx),.018)
    }
  }

  // The video is rendered with exactly the graph, voice arbitration, relative
  // levels and spatial timing heard by a player. Only the clock is different.
  async function renderAudio(events,duration,rate=48000,settings=defaults){
    const needed=new Set(paths)
    for(const [,e] of events)if(e.type==='music')for(const k of musicFiles(String(e.id)))needed.add(k)
    await Promise.all([...needed].map(load))
    const c=new OfflineAudioContext(2,Math.ceil(rate*duration),rate)
    const mixer=new Mixer(c,settings)
    for(const [time,e] of events)mixer.event(e,time)
    const g=mixer.out.gain
    g.setValueAtTime(1,Math.max(0,duration-1.29))
    g.linearRampToValueAtTime(0,duration-.015)
    return c.startRendering()
  }
  Object.assign(R,{Sound,Mixer,renderAudio,padding})
})(globalThis.Riot)
