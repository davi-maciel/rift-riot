// Render the two illustrated stage guides directly from the in-game camera.
const fs=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
async function render(){
  const {browser,page}=await open(pathToFileURL(resolve(__dirname,'../Rift Riot.html')).href+'#capture')
  try{
    await page.waitForFunction(()=>!!window.game)
    for(const offset of [0,4]){
      const result=await page.evaluate(start=>{
        const {gold,cream,aqua,pink,ink,Paint,viewStage,stages}=Riot
        const p=game.paint
        const book=document.createElement('canvas')
        book.width=2560;book.height=1820
        const c=book.getContext('2d'),ui=new Paint(c,p.img)
        c.scale(2,2)
        ui.rect(0,0,1280,910,ui.grad(0,0,750,900,'#232064','#060823','#0d0b31'))
        c.drawImage(p.img.logo,18,0,127,84)
        ui.big(start?'Moving platforms':'Original arenas',165,40,31,cream)
        ui.label('Stage tour',1254,30,15,gold,'right')
        ui.label('Press B on the title screen',1254,52,11,aqua,'right')
        const times=[
          [3.39,21.9,32.4,55.65],[6.37,15,28,52.32],[4,14.8,24.1,55.7],[3,16,35,54.2],
          [4,19,27.4,53.6],[5.54,20,27.8,54.75],[3,19,27.8,54.89],[3,18.27,31.8,54.17]
        ]
        for(let j=0;j<4;j++){
          const id=start+j,s=stages[id],top=84+j*205
          for(let col=0;col<4;col++){
            const t=times[id][col],x=24+col*310
            const g=viewStage(id,t,t,-1,true)
            p.begin(g.tick);p.backdrop(g);p.world.front()
            ui.rect(x,top,302,196,ink)
            c.drawImage(p.c.canvas,x,top,302,170)
            const clr=col===3?gold:s.tint
            ui.rect(x,top+170,302,2,clr)
            ui.label('0'+(col+1),x+11,top+184,11,clr)
            ui.label(s.phases[col],x+35,top+184,12,cream)
            if(col<3)ui.big('>',x+288,top+184,13,aqua,'center')
            if(!col){
              ui.bar(x-5,top+8,140,24,ink+'e8',5)
              ui.bar(x-5,top+8,28,24,gold,5)
              ui.big('0'+(id+1),x+11,top+20,13,ink,'center')
              ui.big(s.name,x+33,top+20,14,cream,'left',0,97)
            }
          }
        }
        return book.toDataURL('image/webp',.93).split(',')[1]
      },offset)
      const dest=resolve(__dirname,'../docs/'+(offset?'platforms':'landmarks')+'.webp')
      fs.writeFileSync(dest,Buffer.from(result,'base64'))
      console.log(dest)
    }
  }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})
