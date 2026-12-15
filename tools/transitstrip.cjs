// Make a small, self-contained motion example from the live divider page.
// Render every other game tick at 30 fps, with the same time on each side.
'use strict'
const {resolve,dirname}=require('node:path'),{pathToFileURL}=require('node:url')
const {mkdirSync,writeFileSync}=require('node:fs')
const sharp=require('sharp')
const open=require('./browser.cjs')
async function render(){
  const root=resolve(__dirname,'..')
  const fight=process.argv.includes('--fight')
  const path=process.argv.slice(2).find(x=>!x.startsWith('--'))
  const file=path||resolve(root,fight?'docs/leviathan-v12.webp':'docs/jump-gate-v12.webp')
  const {page,browser}=await open(pathToFileURL(resolve(root,'demos/transit.html')).href)
  const width=768,height=248,frames=fight?165:150
  const pixels=Buffer.alloc(width*height*3*frames)
  try{
    await page.waitForFunction(()=>document.querySelector('#loader').hidden)
    await page.click('[data-mode=pair]')
    if(fight){
      await page.click('#match')
      await page.waitForSelector('#match[aria-pressed=true]')
    }
    await page.evaluate(async({width,height,fight})=>{
      await document.fonts.ready
      const canvas=document.createElement('canvas')
      canvas.width=width;canvas.height=height
      const c=canvas.getContext('2d',{alpha:false}),ui=new Riot.Paint(c,{})
      const slider=document.querySelector('#time'),views=[...document.querySelectorAll('.pane canvas')]
      const {gold,cream,ink,aqua}=Riot
      const s=Riot.transitReplay.chart.sections[fight?5:7]
      const label=Riot.stages[s.stage].phases[fight?3:1]
      const first=fight?s.marks[3]-11:s.marks[1]+28
      window.frameAt=n=>{
        slider.value=first+n*2
        slider.dispatchEvent(new Event('input'))
        if(!document.querySelector('#problem').hidden)throw Error('WebGL unavailable')
        if(fight&&document.querySelector('#match').getAttribute('aria-pressed')!=='true')throw Error('Missing fighters')
        const w=width/2,h=height-32
        c.imageSmoothingQuality='high'
        for(let i=0;i<2;i++)c.drawImage(views[i],i*w,0,w,h)
        ui.rect(w-1,0,2,h,ink)
        ui.rect(0,h,width,32,ink)
        ui.bar(-4,h,72,32,cream,9)
        ui.bar(width-68,h,72,32,gold,9)
        ui.big('v11',28,h+16,17,ink,'center',0)
        ui.big('v12',width-28,h+16,17,ink,'center',0)
        ui.label(s.label,w-16,h+16,14,cream,'right')
        ui.bar(w-2,h+9,4,14,aqua,5)
        ui.label(label,w+16,h+16,14,gold)
        return canvas.toDataURL('image/png').split(',')[1]
      }
    },{width,height,fight})
    for(let n=0;n<frames;n++){
      const png=await page.evaluate(n=>window.frameAt(n),n)
      const rgb=await sharp(Buffer.from(png,'base64')).removeAlpha().raw().toBuffer()
      rgb.copy(pixels,n*width*height*3)
    }
  }finally{await browser.close()}
  const delay=Array.from({length:frames},(_,i)=>i%3===1?34:33)
  const animation=await sharp(pixels,{raw:{width,height:height*frames,pageHeight:height,channels:3}})
    .webp({quality:81,effort:4,loop:0,delay}).toBuffer()
  const meta=await sharp(animation,{animated:true}).metadata()
  if(meta.pages!==frames||meta.delay.reduce((a,b)=>a+b)!==frames*1000/30)throw Error('Unexpected duration')
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,animation,{flag:'wx'})
  console.log(file,meta.pages,'frames',animation.length,'bytes')
}
render().catch(e=>{console.error(e);process.exitCode=1})
