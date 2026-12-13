// Render the eight signature attacks and the Orbit Break split view directly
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
        p.renderer=shot.renderer||'classic'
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
      const g=Riot.viewStage(7,33,33,-1,true)
      p.renderer='split';p.begin(g.tick);p.backdrop(g);p.world.front()
      return [board.toDataURL(),p.c.canvas.toDataURL('image/webp',.96)].map(x=>x.split(',')[1])
    },shots)
    save('signatures.png',result[0]);save('orbit.webp',result[1])
  }finally{await browser.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1})
