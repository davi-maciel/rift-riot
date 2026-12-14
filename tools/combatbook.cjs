// Render the eight signature attacks and the current split view directly
// from the standalone game. The signature panels crop the Full Spectrum
// input replays before video compression, with the HUD turned off.
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const open=require('./browser.cjs')
const {clips,load}=require('./spectrum.cjs')

async function capture(){
  const {page,browser}=await open(pathToFileURL(resolve(__dirname,'../Rift Riot.html')).href+'#capture')
  const save=(name,data)=>{
    const target=resolve(__dirname,'../docs',name)
    fs.writeFileSync(target,Buffer.from(data,'base64'))
    console.log(target)
  }
  try{
    await page.waitForFunction(()=>!!window.game)
    await page.addScriptTag({content:'Riot.spectrumLoad='+load.toString()})
    await page.addScriptTag({path:resolve(__dirname,'../demos/light-replay.js')})
    const shots=clips().flatMap(ch=>ch.shots.filter(s=>s.trial===7))
    const result=await page.evaluate(shots=>{
      const p=game.paint,{Paint,cream,gold,ink,fighters,active,moves}=Riot
      const board=document.createElement('canvas')
      const w=428,h=278,margin=6,caption=32
      const W=w*2+margin*3,H=4*(h+caption)+margin*5
      board.width=W*2;board.height=H*2
      const c=board.getContext('2d'),ui=new Paint(c,p.img)
      c.scale(2,2)
      ui.rect(0,0,W,H,ink)
      p.hud=()=>{}
      // The selected frame is relative to the first active tick, allowing
      // startup and hit stop to follow the same rules as the live game.
      const ticks=[32,26,11,20,23,22,26,37]
      for(const shot of shots){
        const g=Riot.spectrumLoad(shot,Riot),f=g.point(0)
        const {id,name,color,hyper}=f.def
        let time=-1
        for(const pair of shot.sequence){
          g.step(...pair)
          if(f.action?.m.id===hyper&&active(f.action)&&++time===ticks[id])break
        }
        if(time!==ticks[id])throw Error('Missing signature '+name)
        p.begin(g.tick)
        p.renderer='gpu'
        p.fight(g)
        if(p.world.fallback)throw Error('WebGL 2 required for Orbit Break')
        const x=margin+id%2*(w+margin),y=margin+(id>>1)*(h+caption+margin)
        const mid=(f.x+g.point(1).x)*.5
        const shift=[29,0,0,-12,10,0,13,21][id]
        const cx=Math.round(320+(mid-g.camera.x)*g.camera.zoom+shift)
        const l=Math.max(0,Math.min(640-w,cx-w/2))
        c.drawImage(p.c.canvas,2*l,2*(323-h),2*w,2*h,x,y,w,h)
        const cut=y+h
        ui.rect(x,cut,w,caption,'#110f36')
        ui.rect(x,cut,w,2,color)
        ui.bar(x,cut,116,caption,color,10)
        ui.big(name,x+60,cut+17,20,ink,'center')
        ui.big(moves[hyper].name,x+140,cut+17,18,cream)
        ui.label('0'+(id+1),x+w-12,cut+17,12,gold,'right')
      }
      if(shots.length!==fighters.length)throw Error('Incomplete roster')
      const {g}=Riot.lightReplay.replay()(22)
      p.renderer='split';p.begin(g.tick);p.fight(g,null)
      if(p.world.fallback||p.world.basic||p.world.noInk)throw Error('Cinema unavailable')
      return [board.toDataURL(),p.c.canvas.toDataURL('image/webp',.96)].map(x=>x.split(',')[1])
    },shots)
    save('signatures.png',result[0]);save('split.webp',result[1])
    // One stage texel per output pixel, with just enough room for a
    // full-screen projectile and both fighters. Use the real guide inputs.
    const specials=await page.evaluate(()=>{
      const {PromptPaint,cream,gold,aqua,ink,fighters,chord,MovePreview}=Riot
      const p=game.paint,board=document.createElement('canvas')
      const w=432,h=237,caption=34,m=8,left=149,top=74
      board.width=left+4*(w+m)+m;board.height=top+8*(h+caption+m)
      const c=board.getContext('2d'),ui=new PromptPaint(c,p.img)
      ui.scheme='ps4';ui.onPad=true
      ui.rect(0,0,board.width,board.height,ink)
      ui.bar(-28,9,410,53,'#fc4865',16)
      ui.big('Pixel Parade',27,37,41,cream,'left',3)
      ui.big('Rift Riot    /    All 32 specials',435,38,28,cream)
      ui.label('PlayStation 4     /     Facing right     /     60 Hz',board.width-25,37,19,aqua,'right')
      const ticks=[
        [39,30,28,30],[36,29,39,30],[47,29,37,23],[40,35,31,34],
        [36,29,40,23],[39,33,28,28],[44,37,34,27],[33,30,32,30]
      ]
      for(const {id,name,color,style} of fighters){
        const y=top+id*(h+caption+m)
        ui.rect(m,y,left-2*m,h+caption,'#18143a')
        ui.face(id,m,y,left-2*m,147)
        ui.rect(m,y+147,left-2*m,4,color)
        ui.big(name,left/2,y+181,27,color,'center')
        ui.label(style,left/2,y+207,12,cream,'center',left-24)
        ui.label('0'+(id+1),left/2,y+244,14,gold,'center')
        for(let j=0;j<4;j++){
          const v=new MovePreview(id,j+1)
          for(let n=0;n<ticks[id][j];n++)v.step()
          const g=v.view()
          p.renderer='gpu'
          p.begin(g.tick);p.fight(g,null)
          if(p.world.fallback||p.world.basic||p.world.noInk)throw Error('Cinema unavailable')
          const x=left+j*(w+m)
          const mid=(g.point(0).x+g.point(1).x)*.5
          const l=Math.round(Riot.clamp(320+(mid-g.camera.x)*g.camera.zoom-w/2,0,640-w))
          c.imageSmoothingEnabled=false
          c.drawImage(p.c.canvas,2*l,2*(311-h),2*w,2*h,x,y,w,h)
          ui.rect(x,y+h,w,caption,'#151235')
          ui.bar(x,y+h,6,caption,color,9)
          ui.big(v.entry.move.name,x+27,y+h+18,20,cream)
          const keys=chord(v.entry.buttons,'ps4')
          ui.chord(keys,x+w-17-ui.chordWidth(keys,21),y+h+17,21)
        }
      }
      return board.toDataURL().split(',')[1]
    })
    save('specials.png',specials)
    // Leave the historical comparison pictures untouched. Every stage
    // gets the same poses, lens and geometry on both sides of the spread.
    const pairs=await page.evaluate(()=>{
      const {Paint,cream,ink,aqua,gold,lightReplay:{draw,replay,chart}}=Riot
      const seek=replay(),p=game.paint,book=document.createElement('canvas')
      const frames=chart.sections.map((s,i)=>s.start+[22,85,18,80,25,78,89,61][i])
      book.width=2560;book.height=frames.length*800
      const c=book.getContext('2d'),ui=new Paint(c,p.img)
      c.scale(2,2);c.imageSmoothingEnabled=false
      for(const [i,frame] of frames.entries()){
        const state=seek(frame),y=i*400
        ui.rect(0,y,1280,40,ink)
        ui.label('0'+(i+1),19,y+20,14,cream)
        ui.big(state.shot.label,640,y+20,22,cream,'center')
        ui.label((frame/60).toFixed(2)+' s',1261,y+20,14,cream,'right')
        for(const [j,key] of ['classic','gpu'].entries()){
          draw(p,frame,state,key)
          const col=j?aqua:gold
          ui.big(j?'Cinema':'Base',320+j*640,y+20,22,col,'center')
          ui.rect(j*640,y+38,640,2,col)
          c.drawImage(p.c.canvas,j*640,y+40,640,360)
        }
      }
      return book.toDataURL('image/webp',.98).split(',')[1]
    })
    save('afterglow.webp',pairs)
  }finally{await browser.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1})
