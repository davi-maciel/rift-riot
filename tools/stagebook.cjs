// Render the stage guides and an uncropped fight in each current arena.
const fs=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const fights=process.argv.includes('--fights'),proof=process.argv.includes('--proof')
// Reuse the recorded inputs and the normal match screen. The archived
// stage renderers and the panning camera from the film are never loaded.
async function matches(page){
  for(const file of ['v15-rules','transit-events','transit-replay']){
    await page.addScriptTag({path:resolve(__dirname,'../demos/'+file+'.js')})
  }
  await page.evaluate(()=>{
    const {Paint,stages,ink,cream,gold,aqua,transitReplay:{replay,chart}}=Riot
    const seek=replay(),p=game.paint
    game.mode=0;game.watching=true;game.go('fight')
    game.renderer='gpu'
    const frame=(id,n)=>{
      const {match,shot,g}=seek(n,true)
      if(shot.stage!==id||match.stage!==id||match.tick!==g.tick)throw Error('Unexpected match at '+n)
      game.game=match;game.tick=match.tick
      p.draw(game)
      const w=p.world,canvas=p.c.canvas
      if(!w.gpu?.stats.cinema||w.noInk||w.fallback)throw Error('Lost Cinema on '+id)
      if(canvas.width!==1280||canvas.height!==720)throw Error('Expected a 720p capture')
      return {canvas,phase:g.phase,tick:match.tick}
    }
    window.proofPage=id=>{
      const book=document.createElement('canvas'),{start,end}=chart.sections[id]
      const c=book.getContext('2d'),ui=new Paint(c,p.img)
      book.width=1920;book.height=1200;c.imageSmoothingQuality='high'
      for(let j=0;j<25;j++){
        const n=start+Math.floor((end-start)*(j+.5)/25),x=j%5*384,y=(j/5|0)*240
        const {canvas,phase}=frame(id,n)
        c.drawImage(canvas,x,y,384,216)
        ui.rect(x,y+216,384,24,ink)
        ui.label(n+'    '+stages[id].phases[phase],x+14,y+228,14,gold)
      }
      return book.toDataURL('image/jpeg',.91).split(',')[1]
    }
    window.matchPage=frames=>{
      const board=document.createElement('canvas'),c=board.getContext('2d'),ui=new Paint(c,p.img)
      const pad=28,span=1280+pad,row=720+72+pad,top=162
      const width=board.width=span*2+pad,height=board.height=top+Math.ceil(stages.length/2)*row
      ui.rect(0,0,width,height,ui.grad(0,0,width,height,'#15133c','#06061b','#1a1743'))
      ui.rect(0,0,width,140,ink)
      c.drawImage(p.img.logo,27,0,208,139)
      ui.big('Fight camera',284,74,80,cream)
      ui.label('v16 stages    /    CPU matches    /    1280 × 720',width-42,72,35,aqua,'right')
      if(frames.length!==stages.length)throw Error('Incomplete stage list')
      for(const [id,n] of frames.entries()){
        const {name,phases,tint}=stages[id],{canvas,phase,tick}=frame(id,n)
        const x=pad+id%2*span,y=top+Math.floor(id/2)*row
        c.drawImage(canvas,x,y)
        const base=y+720
        ui.rect(x,base,1280,72,ink)
        ui.rect(x,base,1280,3,tint)
        ui.bar(x,base,79,72,tint,0);ui.bar(x+65,base,17,72,tint,16)
        ui.big('0'+(id+1),x+46,base+38,37,ink,'center')
        ui.big(name,x+116,base+39,39,cream)
        ui.label(phases[phase],x+910,base+38,30,tint,'right')
        ui.bar(x+951,base+18,6,37,tint,10)
        ui.label('Tick '+tick,x+1248,base+38,29,cream,'right')
      }
      return board.toDataURL('image/webp',.968).split(',')[1]
    }
  })
  if(proof){
    if(!process.env.SHOTS)throw Error('Use SHOTS to set the proof output directory')
    fs.mkdirSync(process.env.SHOTS,{recursive:true})
    for(let id=0;id<8;id++){
      const data=await page.evaluate(id=>window.proofPage(id),id)
      fs.writeFileSync(resolve(process.env.SHOTS,'match-'+id+'.jpg'),Buffer.from(data,'base64'))
    }
    return
  }
  const frames=[251,1737,3055,3423,5232,6748,7865,8926]
  const data=await page.evaluate(f=>window.matchPage(f),frames)
  const dest=resolve(__dirname,'../docs/models-v16/fights.webp')
  fs.mkdirSync(resolve(dest,'..'),{recursive:true})
  fs.writeFileSync(dest,Buffer.from(data,'base64'))
  console.log(dest)
}
async function render(){
  // Source textures need a common HTTP origin for readable fight captures.
  const server=process.argv.includes('--source')?require('./serve.cjs')(0):null
  let browser
  try{
    if(server)await require('node:events').once(server,'listening')
    const url=server?'http://127.0.0.1:'+server.address().port+'/':pathToFileURL(resolve(__dirname,'../Rift Riot.html')).href
    const run=await open(url+'#capture')
    browser=run.browser
    const {page}=run
    await page.waitForFunction(()=>!!window.game)
    if(!await page.evaluate(()=>Riot.Sets.models.has('pavoneHead')))throw Error('Build the v16 stages before capturing them.')
    for(const offset of fights||proof?[]:[0,4]){
      const result=await page.evaluate(start=>{
        const {gold,cream,aqua,ink,Paint,viewStage,stages,phaseAt}=Riot
        const p=game.paint
        const book=document.createElement('canvas')
        book.width=2560;book.height=2112
        const c=book.getContext('2d'),ui=new Paint(c,p.img)
        c.scale(2,2)
        ui.rect(0,0,1280,1056,ui.grad(0,0,750,980,'#232064','#060823','#0d0b31'))
        c.imageSmoothingQuality='high'
        c.drawImage(p.img.logo,18,0,127,84)
        ui.big(start?'Moving platforms':'Original arenas',165,40,31,cream)
        ui.label('Stage tour',1254,30,15,gold,'right')
        ui.label('Press B on the title screen',1254,52,11,aqua,'right')
        const times=[
          [3.39,21.9,32.4,55.65],[6.37,15,28,52.32],[4,14.8,24.1,55.7],[3,16,35,54.2],
          [4,19,27.4,53.6],[5.54,20,27.8,54.75],[3,19,27.8,54.89],[3,18.27,27.27,54.17]
        ]
        for(let j=0;j<4;j++){
          const id=start+j,s=stages[id],top=116+j*242
          // Leave the whole frame clear, including the shark's top fin.
          ui.bar(24,top-32,38,25,s.tint,6)
          ui.big('0'+(id+1),46,top-19,15,ink,'center')
          ui.big(s.name,80,top-19,19,cream)
          ui.rect(232,top-20,732,1,s.tint+'62')
          ui.label('Music   /   '+s.track,1255,top-19,13,s.tint,'right',275)
          for(let col=0;col<4;col++){
            const t=times[id][col],x=24+col*310
            if(phaseAt(id,t)!==col)throw Error('Wrong chapter on '+s.name)
            const g=viewStage(id,t,t,-1,true)
            p.begin(g.tick);p.backdrop(g);p.world.front()
            if(p.world.fallback||!p.world.gpu?.stats.cinema)throw Error('Lost Cinema on '+s.name)
            ui.rect(x,top,302,196,ink)
            c.drawImage(p.c.canvas,x,top,302,170)
            const clr=col===3?gold:s.tint
            ui.rect(x,top+170,302,2,clr)
            ui.label('0'+(col+1),x+11,top+184,11,clr)
            ui.label(s.phases[col],x+35,top+184,12,cream)
            if(col<3)ui.big('>',x+288,top+184,13,aqua,'center')
          }
        }
        return book.toDataURL('image/webp',.93).split(',')[1]
      },offset)
      const dest=resolve(__dirname,'../docs/'+(offset?'platforms':'landmarks')+'.webp')
      fs.writeFileSync(dest,Buffer.from(result,'base64'))
      console.log(dest)
    }
    await matches(page)
  }finally{server?.close();await browser?.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})
