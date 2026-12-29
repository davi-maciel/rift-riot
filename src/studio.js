'use strict'
;((R)=>{
  const {tracks,busNames,fighters,moves,gold,pink,aqua,ink,cream}=R
  const channels=Object.keys(busNames)
  const wrap=(n,len)=>(n+len)%len
  const announcer=['title','select','versus','ready','fight','tag','combo1','combo2','combo3','combo4',
    'down','ko','time','win','perfect','draw','lose','arcade','air','great','wild','amazing','finish','danger','p1','p2']
  const extra=['cast','rush','throw','break','last']
  const labels={cast:'Cast',rush:'Rush',throw:'Throw',break:'Escape',last:'Last stand',air:'Air combo',
    finish:'Hyper finish',p1:'Player one wins',p2:'Player two wins',pick:'Team select',intro:'Face-off',team:'Team hyper',win:'Victory',ko:'Knockout',
    combo1:'Nice',combo2:'Beautiful',combo3:'Incredible',combo4:'Unstoppable',title:'Rift Riot!',
    select:'Choose your team',versus:'Versus',tag:'Switch',down:'Down',time:'Time out',arcade:'Circuit clear'}
  const groups=[
    ['Impacts','hit kick heavy heavykick flurry crash launcher spike throw snap wall'],
    ['Movement','step jump dash land swing swingHeavy tag assist cancel'],
    ['Defense','guard armor reflect clash push burst'],
    ['Power','shot beam hyper team move_trinity'],
    ['Locations',R.stages.map(s=>'route'+s.id).join(' ')],
    ['Encores',R.stages.map(s=>'encore'+s.id).join(' ')],
    ['Sightings',R.stages.map(s=>'visit'+s.id).join(' ')],
    ['Arcade','cursor pick select back deny versus ready fight down ko win lose pause resume']
  ].map(([name,s])=>({name,keys:s.split(' ').flatMap(key=>
    Array.from({length:R.variants[key]||1},(_,j)=>key+(j?j+1:'')))}))
  const soundNames={heavykick:'Heavy kick',swingHeavy:'Heavy swing',hyper:'Classic hyper',ko:'K.O.'}
  const phase={}
  const fighterFX=fighters.map(f=>{
    const keys=[...f.skills,f.command].map(n=>'move_'+n)
    for(const id of f.hypers){
      for(const key of R.hyperCuts[id]){
        const kind=key.split('_')[0]
        const hit=id==='summit'?'Catch':'Hit '+(key.slice(('strike_'+id).length)||'1')
        phase[key]={move:id,title:{start:'Wind-up',move:'Release',strike:hit,finish:'Finish'}[kind]}
        keys.push(key)
      }
    }
    return {name:f.name,keys}
  })
  function effectLabel(id){
    if(phase[id])return moves[phase[id].move].name
    if(id.startsWith('move_'))return moves[id.slice(5)].name
    const [,type,number]=id.match(/^([A-Za-z]+)([0-9]*)$/)
    if(type==='route')return R.stages[number].name
    if(type==='encore')return R.stages[number].phases[3]
    if(type==='visit')return R.stages[number].secret
    return (soundNames[type]||type)+(R.variants[type]?' '+(number||'1'):'')
  }
  const pad=n=>String(Math.floor(n)).padStart(2,'0')
  const duration=n=>Math.floor(n/60)+':'+pad(n%60)
  class Deck{
    constructor(a){
      this.previous=a.screen;this.index=a.index
      this.song=a.sound.track;this.time=a.sound.time
      this.track=tracks.findIndex(t=>t.id===this.song)
      this.who=a.game?.point(0).id||0;this.line=0;this.demo=0;this.changed=false;this.fx=false
    }
    get profile(){
      const f=fighters[this.who]
      if(this.fx){
        const {name,keys}=fighterFX[this.who]||groups[this.who-8]
        const id=keys[this.line]||keys[0]
        return {name,key:id,color:f?.color||pink,count:keys.length,take:effectLabel(id),phase:phase[id]?.title}
      }
      const key=f?f.name.toLowerCase():'ann'
      const keys=f?['pick','intro',...f.skills.slice(0,4),f.hyper,'team',f.command,'tag','assist','win',
        'atk1','atk2','atk3','atk4','atk5','hurt1','hurt2','hurt3','ko',...extra]:announcer
      const id=keys[this.line]
      return {name:f?.name||'Midnight • Announcer',color:f?.color||pink,key:key+'.'+id,count:keys.length,
        take:(f&&moves[id]?.name)||labels[id]||id.replace(/^atk/,'Attack ').replace(/^hurt/,'Hurt ')}
    }
    audition(a,row){
      const sound=a.sound,who=this.who,f=fighters[who]||fighters[0]
      const sample=(key,gain=0,bank='voices')=>sound.play('preview',{bank,key,gain})
      switch(row){
        case 0:case 5:
          this.changed=true;sound.music(tracks[this.track].id,true)
          break
        case 1:
          sample(['hit','heavykick','launcher','move_'+f.skills[0],'move_'+f.hyper,'crash'][this.demo++%6],-4,'effects')
          break
        case 2:sample(f.name.toLowerCase()+'.'+f.hyper);break
        case 3:sample('ann.'+['fight','ready','combo3','perfect','ko'][this.demo++%5]);break
        case 4:
          sound.listenToArena(Number.isInteger(Number(tracks[this.track].id))?Number(tracks[this.track].id):this.demo++%R.stages.length)
          break
        case 6:case 7:
          if(this.fx)sample(this.profile.key,-5,'effects')
          else sample(this.profile.key)
          break
      }
    }
    command(a,key,i){
      const sound=a.sound
      if(key==='back'||key==='studio'){
        sound.cut()
        if(this.changed)sound.music(this.song,true,this.time)
        a.go(this.previous,this.index);a.deck=null
        sound.play('back')
        return
      }
      if(key==='guide'||key==='bank'){
        this.fx=key==='bank'?!!i:!this.fx
        if(!this.fx&&this.who>=8)this.who=8
        this.line=0;a.index=6;sound.cut();this.audition(a,6);return
      }
      if(key==='seek'){
        a.index=5;this.changed=true
        const t=tracks[this.track]
        sound.music(t.id,true,t.duration*i)
        return
      }
      if(key==='random'){
        sound.reset();sound.play('select');return
      }
      if(key==='up'||key==='down'){
        a.index=wrap(a.index+(key==='up'?-1:1),8)
        sound.play('cursor');return
      }
      if(key==='fader'){
        a.index=i.row;sound.set(channels[i.row],i.value)
        return
      }
      if(key==='sample'&&a.index===0)return
      if(key==='listen')a.index=i
      const step=key==='turn'?(i%2?1:-1):key==='right'?1:key==='left'?-1:0
      if(key==='turn')a.index=Math.floor(i/2)
      if(step){
        const channel=channels[a.index]
        if(channel){
          sound.set(channel,sound.levels[channel]+step*5)
          sound.play('cursor')
          return
        }
        if(a.index===5)this.track=wrap(this.track+step,tracks.length)
        if(a.index===6){
          this.who=wrap(this.who+step,this.fx?8+groups.length:9)
          this.line=Math.min(this.line,this.fx?this.profile.count-1:this.who===8?announcer.length-1:20+extra.length)
        }
        if(a.index===7)this.line=wrap(this.line+step,this.profile.count)
      }
      if(step||key==='listen'||key==='ok'||key==='sample')this.audition(a,a.index)
    }
  }

  R.Screens.prototype.studio=function(a){
    const d=a.deck,c=this.c,m=a.sound,track=tracks[d.track],voice=d.profile,selected=a.index
    this.menuBG('#3030b7')
    this.header('Sound lab',m.mute?'Master muted':'Rift Riot    /    Stereo')
    // Segmented LED meter reads the actual post-mix signal.
    const vu=m.spectrum()
    for(let i=0;i<26;i++){
      const h=Math.max(1,Math.min(5,Math.round((vu[i]||0)/43)))
      for(let j=0;j<h;j++)this.bar(338+i*4.1,29-j*3,2.7,2.1,m.mute?'#373a64':j===4?pink:j>=3?gold:aqua,.6)
    }
    this.bar(13,52,245,266,ink+'da',10)
    this.bar(21,50,243,19,'#211b59',5)
    this.big('Mixer',32,59,13,cream)
    this.label('Level',250,60,9.5,aqua,'right')
    channels.forEach((key,i)=>{
      const y=77+i*47,active=i===selected,v=m.levels[key],x=29
      const title=busNames[key]
      if(active){
        this.bar(19,y-2,237,41,pink,6)
        this.bar(21,y-4,237,41,gold,6)
      }
      this.big(title,x+3,y+7,14.4,active?ink:cream)
      this.label(v+'%',248,y+7,11.8,active?ink:gold,'right')
      for(let j=0;j<20;j++){
        this.bar(x+11*j,y+19,8.6,10,j<v/5?(active?ink:j<16?aqua:gold):active?'#be8828':'#292959',2.6)
      }
      this.zone(22,y-4,233,20,'listen',i)
      this.zone(x-4,y+14,228,23,'fader',i)
    })
    // Track cover, transport controls and playhead.
    let on=selected===5
    this.bar(276,51,335,149,on?gold:aqua,10)
    c.save()
    this.bar(278,53,331,145,ink,10);c.clip()
    const stage=Number(track.id)
    if(stage>=0&&stage<R.stages.length){
      const back=this.img['stage'+stage]
      c.drawImage(back,276,35,352,176)
    }else{
      c.drawImage(this.img.title,263,30,358,202)
      c.drawImage(this.img.logo,284,62,118,79)
    }
    this.rect(274,51,352,149,this.grad(0,72,0,192,ink+'12',ink+'39',ink+'ef',ink))
    c.restore()
    this.bar(280,48,94,18,on?gold:aqua,6)
    this.label('Track  '+pad(d.track+1)+' / '+pad(tracks.length),329,57,10.5,ink,'center')
    this.bar(492,51,125,15,ink+'ea',4)
    this.label(track.scene,611,59,9.2,cream,'right',112)
    this.zone(304,70,284,119,'listen',5)
    const arrows=(row,x1,x2,mid,h)=>{
      const active=selected===row
      for(const n of [-1,1]){
        const midx=n<0?x1:x2
        this.bar(midx-11,mid-h/2,19,h,active?gold:'#141445',4)
        this.poly([midx+n*4,mid,midx-n*3,mid-6,midx-n*3,mid+6],active?ink:cream)
        this.zone(midx-14,mid-h/2-1,28,h+2,'turn',row*2+(n>0?1:0))
      }
    }
    arrows(5,295,598,147,30)
    this.big(track.title,447,144,20,on?gold:cream,'center',2.7,257)
    const time=m.song?.id===track.id?m.time:0
    const info=['title','menu','win'].includes(track.id)?'Vocal: CHiAKi (DiffSinger)':track.bpm+' BPM    /    '+(track.id==='loss'?'Continue theme':'Stage theme')
    this.text(info,447,165,10.2,cream,'center','Condensed')
    this.rect(326,181,237,2.8,'#454771')
    this.rect(326,181,237*time/track.duration,2.8,aqua)
    this.zone(326,172,237,21,'seek')
    this.label(duration(time),320,182,9.3,aqua,'right')
    this.label(duration(track.duration),570,182,9.3,cream)
    // Every fighter line and every announcer call can be heard in isolation.
    on=selected>=6
    this.bar(271,213,337,103,on?gold:voice.color,8)
    c.save()
    this.bar(273,215,333,99,ink,8);c.clip()
    this.bar(268,214,113,101,voice.color,13)
    c.save();this.bar(268,214,110,101,ink,13);c.clip()
    if(d.who<8)this.face(d.who,267,211,122,107)
    else{
      c.drawImage(this.img.title,248,212,184,104)
      c.drawImage(this.img.logo,270,231,111,74)
    }
    c.restore();c.restore()
    for(const i of [0,1]){
      const x=i?328:272,w=i?40:53,active=d.fx===Boolean(i)
      this.bar(x,209,w,16,active?(on?gold:aqua):'#141445',6)
      this.label(i?'SFX':'Voice',x+w/2+3,217,10.5,active?ink:cream,'center')
      this.zone(x,205,w,20,'bank',i)
    }
    this.zone(273,225,108,84,'listen',7)
    arrows(6,401,594,237,27)
    this.big(voice.name,498,236,18,selected===6?gold:cream,'center',0,151)
    this.zone(415,219,164,36,'listen',6)
    const bank=d.fx?'effects':'voices',id=voice.key
    const line=!d.fx&&R.banks.lines[id]
    const strip=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
    const caption=voice.phase||(line&&strip(voice.take)!==strip(line)?voice.take:'Clip')
    this.label(caption+'    '+pad(d.line+1)+' / '+voice.count,498,257,9.3,aqua,'center',183)
    arrows(7,398,590,278,27)
    this.big(line||voice.take,494,278,14.7,selected===7?gold:cream,'center',0,151)
    const waveform=m.waveform(bank,id),playing=m.audition
    const progress=playing?.key===id?playing.progress:0
    for(let i=0;i<waveform.length;i++){
      const h=Math.max(.7,Math.round(7.75*waveform[i]))
      this.rect(401+i*2.16,301-h,1.55,2*h,i<waveform.length*progress?gold:'#5986bd')
    }
    this.label(R.banks[bank][id][1].toFixed(2)+'s',589,301,8.4,aqua,'right')
    this.zone(413,264,161,29,'listen',7)
    this.zone(388,293,203,21,'listen',7)
    this.footer([['W S','Move'],['A D','Adjust'],['Enter','Play','ok'],['C','Voice / FX','guide'],['R','Reset mix','random'],
      ['M',m.mute?'Unmute':'Mute','mute'],['Esc','Back','back']])
  }
  R.Deck=Deck
})(globalThis.Riot)
