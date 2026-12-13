// Pixel Parade. Use the playable guide for input, animation, collisions and
// damage. Each example slows to half speed during the strike, indicated on
// screen. Keep the music in real time and dispatch cues on the displayed tick.
require('../src/data.js')
require('../src/engine.js')
require('../src/preview.js')
require('../src/cues.js')

let cursor=0
const chapters=Riot.fighters.map(({id,name})=>{
  const stage=new Riot.MovePreview(id,1).game.stage
  const track=Riot.tracks.find(t=>t.id===String(stage))
  const {bpm}=track,bar=14400/bpm
  const offset=[32,24,8,8,32,8,40,40][id]
  const beats=[
    [4,4,4,4],[4,4,4,4],[5,3,4,4],[5,4,4,3],
    [5,5,5,5],[5,3,4,4],[6,4,5,5],[5,5,5,5]
  ][id]
  const start=cursor,beat=n=>start+Math.round((n/4+(id===0?1:0))*bar)
  let count=0
  const shots=[1,2,3,4].map(row=>{
    const v=new Riot.MovePreview(id,row)
    const start=beat(count)
    count+=beats[row-1]
    const end=beat(count),hits=[]
    while(!v.hold&&v.game.tick<165){
      for(const e of v.step())if(e.hit)hits.push(v.game.tick)
    }
    const last=hits.at(-1)
    const lead=Math.max(16,hits[0]-12)
    const hold=Math.min(38,end-start-Math.max(57,last+15),Math.floor((end-start-lead-4)/2))
    const slow=Math.max(lead,last+3-hold)
    if(!last||slow>=hits[0]||slow+hold>end-start-hold)throw Error('Edit misses '+v.entry.move.id)
    return {id,row,start,end,slow,hold}
  })
  cursor=beat(count)
  return {stage,id,name,bpm,offset,start,play:beat(0),finish:cursor,shots}
})
const frames=Math.ceil((cursor+2*14400/116)/3)*3
function clips(){return chapters}

// Serialized into the page. Only one game tick can elapse per video frame.
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c,events=window.events=[]
  const {cream,gold,pink,aqua,ink,fade,fighters,chord,guideMoves}=Riot
  const end=fights.at(-1).finish
  let next=0,current,v,half=false
  p.scheme='ps4';p.onPad=true
  a.sound.emit=e=>events.push([next/60,e])
  function slate(t,outro){
    p.menuBG('#3333c7')
    // The eight diagonal strips share the game's indexed hyper portraits.
    const w=94,skew=84
    for(let i=0;i<8;i++){
      const x=320+(i-4)*w
      const z=fade(1-(t-i*2)/13),y=(i%2?1:-1)*z*360
      c.save();c.translate(x,y)
      p.poly([skew,0,w+skew-4,0,w-skew-4,360,-skew,360],ink)
      c.clip()
      c.imageSmoothingEnabled=false
      c.drawImage(p.img.cutin,(i%4)*216,(i>>2)*216,216,216,-126,-8,373,373)
      p.rect(-skew,0,w+2*skew,360,ink+(outro?'8d':'30'))
      c.restore()
    }
    if(outro){
      p.bar(72,53,469,253,ink+'f4',54)
      p.bar(83,47,474,5,aqua,1)
      p.big('Watch any move',320,94,39,cream,'center')
      p.label('Fighter guide     /     Moves     /     PlayStation 4',320,129,13,gold,'center')
      const controls=[['triangle','Watch or replay'],['horizontal','Change move'],['vertical','Change fighter'],
        ['square','Step one frame'],['cross','Pause or play'],['circle','Go back']]
      for(const [i,[key,caption]] of controls.entries()){
        const x=147+191*(i%2),y=171+42*(i>>1)
        p.glyph(key,x,y,27)
        p.label(caption,x+21,y,12,cream)
      }
      p.bar(68,306,477,5,pink,1)
    }else{
      const l=321+41*Math.exp(-t*.146)
      c.drawImage(p.img.logo,320-l/2,3,l,l*.6667)
      p.bar(92,206,434,61,pink,18)
      p.bar(102,201,421,61,ink,18)
      p.big('Pixel Parade',320,233,51,cream,'center')
      p.bar(137,273,357,25,ink,8)
      p.label('32 SPECIALS      /      PlayStation 4 inputs',320,286,13,gold,'center')
      if(t<9)p.rect(0,0,640,360,ink.slice(0,7)+Math.floor(255*(9-t)/9).toString(16).padStart(2,'0'))
    }
  }
  function overlay(shot,t){
    const {id,row}=shot,u=fighters[id],m=v.entry.move,combo=v.game.teams[0].best
    const col=u.color
    p.rect(0,0,640,49,ink+'ed')
    p.bar(-13,0,286,49,ink,13)
    p.face(id,0,0,58,49)
    p.bar(54,0,5,49,col,13)
    p.label(u.name+'     /     '+u.style,80,12,11.5,col)
    p.big(m.name,77,33,24,cream,'left',0,165)
    const keys=chord(v.entry.buttons,'ps4')
    p.chord(keys,303-p.chordWidth(keys,24)*.5,25,24,98)
    p.bar(370,0,6,49,col,12)
    p.label('HITS',415,12,10,aqua,'center')
    p.label('DAMAGE',481,12,10,aqua,'center')
    p.big(combo,415,33,21,combo?gold:cream,'center')
    p.big(v.damage,481,33,21,combo?gold:cream,'center')
    p.bar(524,0,129,49,half?'#212060':ink,12)
    p.label('Move    '+String(4*id+row).padStart(2,'0')+' / 32',589,13,10,cream,'center')
    p.big(half?'Half speed':'Full speed',588,33,16,half?gold:aqua,'center')
    p.rect(0,49,640,2,col)
    p.rect(0,314,640,46,ink)
    for(let i=1;i<=4;i++){
      const x=(i-1)*161-6,focus=row===i
      p.bar(x,314,158,46,focus?col:'#181741',11)
      p.big(guideMoves[id][i].move.name,x+86,337,16.5,focus?ink:cream,'center',0,139)
      if(focus)p.rect(x+5,356,156*fade((t+1)/(shot.end-shot.start)),4,cream)
    }
  }
  // Keep each arena moving continuously behind its four takes. Only the
  // background clock changes. The match keeps its own tick and camera.
  const draw=p.backdrop.bind(p)
  p.backdrop=g=>{
    const ch=fights[current.id]
    const secs=[2,3,4,2,3,3,4,1][ch.id]+(next-1-ch.play)/60
    const scene=Riot.viewStage(ch.stage,secs,secs,-1,true)
    scene.scene.pulse=g.scene.pulse
    return draw({...scene,shake:g.shake,camera:g.camera})
  }
  window.capture=(frame,audioOnly=false)=>{
    while(next<=frame){
      const ch=fights.findLast(k=>k.start<=next)
      if(next===ch.start){
        a.sound.music(ch.stage,true,ch.offset*240/ch.bpm)
        if(next===0)a.sound.play('title')
      }
      if(next===end){
        a.sound.cut()
        a.sound.music('win',true)
        a.sound.play('select')
      }else if(next<end&&next>=ch.play){
        const shot=ch.shots.findLast(k=>k.start<=next)
        if(shot!==current){
          a.sound.cut();current=shot
          v=new Riot.MovePreview(shot.id,shot.row)
          a.game=v.game
          p.renderer=ch.stage===7?'gpu':'classic'
        }
        const n=next-shot.start-shot.slow
        half=n>=0&&n<shot.hold*2
        if(!half||n%2===0)for(const cue of v.step())a.sound.play(cue)
        if(v.looped)throw Error('Unplanned repeat of '+v.entry.move.id)
      }
      next++
    }
    if(audioOnly)return
    p.begin(frame)
    if(frame>=end||frame<fights[0].play)slate(frame>=end?frame-end:frame,frame>=end)
    else{
      p.fight(v.view(),null)
      if(p.renderer==='gpu'&&p.world.fallback)throw Error('Orbit Break requires a GPU for this recording')
      overlay(current,frame-current.start)
    }
    for(const cut of [...fights.map(ch=>ch.play),end]){
      const n=frame-cut
      if(n< -5||n>5)continue
      const x=n*146-211
      p.bar(x-18,0,819,360,pink,120)
      p.bar(x,0,784,360,ink,120)
      p.bar(x+754,0,54,360,gold,120)
      p.bar(x+818,0,12,360,aqua,120)
    }
    if(frame>=frames-28)p.rect(0,0,640,360,'rgba(0,0,0,'+fade((frame-frames+29)/28)+')')
    return c.canvas.toDataURL('image/jpeg',.986).split(',')[1]
  }
}
module.exports={clips,frames,install}
