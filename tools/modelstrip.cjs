// Synchronized motion preview for the two original inspection subjects.
// The full desk uses the same v12 and live camera paths.
'use strict'
const {resolve,dirname}=require('node:path'),{pathToFileURL}=require('node:url')
const {mkdirSync,writeFileSync,existsSync}=require('node:fs')
const sharp=require('sharp')
const open=require('./browser.cjs')
async function render(){
  const root=resolve(__dirname,'..')
  const file=resolve(process.argv[2]||resolve(root,'docs/below-the-deck-v13.webp'))
  if(existsSync(file))throw Error('Choose a new path for this preview')
  const {page,browser}=await open(pathToFileURL(resolve(root,'demos/models.html')).href)
  const width=896,height=288,frames=270
  const pixels=Buffer.alloc(width*height*3*frames)
  try{
    await page.waitForFunction(()=>document.querySelector('#loading').hidden)
    await page.evaluate(async({width,height})=>{
      await document.fonts.ready
      const {byId,camera,track,project}=Riot.study
      const {ink,gold,cream,aqua}=Riot
      const ctx=document.createElement('canvas').getContext('2d',{alpha:false})
      ctx.canvas.width=width;ctx.canvas.height=height
      const ui=new Riot.Paint(ctx,{}),w=width/2,h=height-36
      const pair=[Riot.v12,Riot].map(R=>[camera(R,1920),R])
      window.frameAt=n=>{
        const target=n<90?byId.angler:byId.leviathan
        const tick=n<90?target.tick-90+2*n:Math.round(49.9*60)+2*(n-90)
        const delta=tick-target.tick
        const frame=track(target,delta).map(k=>k*3)
        ctx.imageSmoothingQuality='high'
        for(const [i,[p,R]] of pair.entries()){
          const image=project(p,R,target,delta)
          if(!p.world.gpu?.stats.cinema||p.world.fallback)throw Error('WebGL 2 required')
          ctx.drawImage(image,...frame,i*w,0,w,h)
        }
        ui.rect(w-1,0,2,h,ink)
        ui.rect(0,h,width,36,ink)
        ui.bar(-4,h,78,36,cream,10)
        ui.bar(width-74,h,78,36,gold,10)
        ui.big('v12',30,h+18,18,ink,'center',0)
        ui.big('v13',width-30,h+18,18,ink,'center',0)
        ui.label('HADAL LIFT',w-17,h+18,15,cream,'right')
        ui.bar(w-2,h+10,4,16,aqua,6)
        ui.label(target.title.toUpperCase(),w+17,h+18,15,gold)
        return ctx.canvas.toDataURL('image/png').split(',')[1]
      }
    },{width,height})
    for(let n=0;n<frames;n++){
      const png=await page.evaluate(i=>frameAt(i),n)
      const rgb=await sharp(Buffer.from(png,'base64')).removeAlpha().raw().toBuffer()
      rgb.copy(pixels,n*width*height*3)
    }
  }finally{await browser.close()}
  const delay=Array.from({length:frames},(_,i)=>i%3===1?34:33)
  const data=await sharp(pixels,{raw:{width,height:height*frames,pageHeight:height,channels:3}})
    .webp({quality:82,effort:4,loop:0,delay}).toBuffer()
  const meta=await sharp(data,{animated:true}).metadata()
  if(meta.pages!==frames||meta.delay.reduce((a,b)=>a+b)!==frames*1000/30)throw Error('Incomplete preview')
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,data,{flag:'wx'})
  console.log(file,meta.pages,'frames',data.length,'bytes')
}
render().catch(e=>{console.error(e);process.exitCode=1})
