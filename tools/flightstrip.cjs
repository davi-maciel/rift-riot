// node tools/flightstrip.cjs  (Playwright, sharp and img2webp)
// A synchronized, half-speed README strip. Motion Lab supplies both
// drawings from each tick of one neutral jump per character.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const sharp=require('sharp')
const browser=require('./browser.cjs')
const root=path.resolve(__dirname,'..')
const out=path.join(root,'docs/motion')

async function prepare(){
  const R=globalThis.Riot,images={}
  const cast=R.fighters.map((def,id)=>{
    const jump=R.motion.clips(id).find(item=>item.id==='jump')
    return {def,id,frames:R.motion.capture(id,jump).frames}
  })
  const reference=cast[0].frames
  for(const {def,frames} of cast){
    if(frames.length!==reference.length||frames.some((f,i)=>f.t!==reference[i].t||f.y!==reference[i].y))
      throw Error('Check jump clock for '+def.name)
  }
  await Promise.all(['ImpactFace','Tech','Condensed'].map(font=>document.fonts.load('24px '+font)))
  await Promise.all(cast.flatMap(({id,def})=>['motion','sprite','stance'].map(async key=>{
    const dir={motion:'motion',sprite:'fighters',stance:'stances'}[key]
    const img=images[key+id]=new Image()
    img.src=R.asset(dir+'/'+def.name.toLowerCase()+'.png')
    await img.decode()
  })))

  // Fixed camera in both takes. No resizing or recentering individual
  // poses. The apex of the tallest arc determines the headroom.
  const width=1176,height=452,step=128,head=56,row=198,zoom=.60
  const center=id=>213+step*id
  function surface(){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const c=canvas.getContext('2d',{alpha:false})
    c.imageSmoothingEnabled=false
    return new R.Paint(c,images)
  }
  const bg=surface(),ink='#090920',cream='#fff7dd',gold='#ffce29',blue='#49edff'
  bg.rect(0,0,width,height,ink)
  bg.big('Neutral jump',74,21,22,gold,'center')
  bg.label('0.5×',73,42,16,cream,'center')
  for(const {def,id} of cast){
    const x=center(id)
    bg.bar(x-61,6,117,45,'#171635',8)
    bg.bar(x-61,47,117,4,def.color,1)
    bg.big(def.name,x,27,25,cream,'center')
  }
  for(const [index,key] of ['before','after'].entries()){
    const top=head+index*row,ground=top+178,tone=index?blue:'#eee5ff'
    bg.rect(0,top,width,row-2,bg.grad(0,top,0,ground,'#15183e','#303971','#383e79'))
    for(let y=ground-32;y>top;y-=32)bg.rect(0,y,width,1,'#cad5ff11')
    for(let x=center(0)-64;x<width;x+=32)bg.rect(x,top,1,178,'#cad5ff11')
    bg.rect(0,ground,width,18,bg.grad(0,ground,0,ground+18,'#282c65','#16183d'))
    bg.rect(0,ground,width,1,'#9699c0')
    bg.rect(0,ground+9,width,1,'#b5ceff30')
    for(let x=center(0)-64;x<=width;x+=32)
      bg.poly([x,ground,x+(x-width/2)*.046,ground+18],'#b5ceff30',1)
    bg.poly([0,top,159,top,128,top+row-2,0,top+row-2],'#10102d')
    bg.poly([158,top,127,top+row-2],'#565a8a',2)
    bg.bar(18,top+45,52,22,tone,5)
    bg.label('V'+(19+index),46,top+58,16,ink,'center')
    bg.big(key,16,top+94,35,tone)
    const counts=cast.map(({frames})=>new Set(frames.filter(f=>f.air).map(f=>f[key].pose)).size)
    const lo=Math.min(...counts),hi=Math.max(...counts)
    bg.text((lo===hi?lo:lo+'–'+hi)+' AIR POSES',16,top+132,17,cream,'left','Condensed')
  }
  const paint=surface(),canvas=paint.c.canvas
  canvas.style='position:fixed;inset:0;display:block;z-index:100'
  document.body.append(canvas)
  globalThis.showTake=i=>{
    paint.c.drawImage(bg.c.canvas,0,0)
    for(const [index,key] of ['before','after'].entries()){
      const ground=head+row*index+178
      for(const {id,def,frames} of cast){
        const f=frames[i],d=f[key],x=center(id)+(f.x-frames[0].x)*zoom
        const weight=1/(1+f.y/180)
        paint.circle(x,ground+1,32*weight*def.scale,'#07072199',0,.116)
        paint.sprite(id,d.pose,x+f.dir*d.x*zoom,ground+(d.y-f.y)*zoom,f.dir,zoom*d.scale*def.scale)
      }
    }
  }
  const peak=reference.findIndex(f=>f.y===Math.max(...reference.map(f=>f.y)))
  return {width,height,length:reference.length,peak}
}

async function capture(dir){
  const url=pathToFileURL(path.join(root,'demos/motion.html')).href
  const {browser:chrome,page}=await browser(url)
  try{
    const {width,height,length,peak}=await page.evaluate(prepare)
    const files=[]
    for(let i=0;i<length;i++){
      await page.evaluate(i=>globalThis.showTake(i),i)
      const file=path.join(dir,i+'.png')
      await page.screenshot({path:file,clip:{x:0,y:0,width,height}})
      files.push(file)
    }
    return {width,height,files,peak}
  }finally{await chrome.close()}
}

// Share one palette across the loop. Quantizing each frame separately
// makes stationary colours shimmer and wastes space on unchanged pixels.
// Use the same table for both takes, then encode the deltas losslessly.
async function indexFrames({width,height,files}){
  const raw={width,height,channels:3}
  const rgb=file=>sharp(file).removeAlpha().raw().toBuffer()
  const takes=files.filter((_,i)=>i%6===0)
  const sample=Buffer.concat(await Promise.all(takes.map(rgb)))
  const sheet=await sharp(sample,{raw:{...raw,height:height*takes.length}})
    .png({palette:true,dither:0,colours:256,effort:5}).toBuffer()
  const indexed=await rgb(sheet),map=new Map()
  for(let j=0;j<sample.length;j+=3)map.set(sample.readUIntBE(j,3),indexed.readUIntBE(j,3))
  const palette=new Set(map.values())
  function nearest(rgb){
    let match,dist=Infinity
    for(const c of palette){
      const r=(rgb>>16)-(c>>16),g=(rgb>>8&255)-(c>>8&255),b=(rgb&255)-(c&255)
      const d=r*r+g*g+b*b
      if(d<dist){dist=d;match=c}
    }
    map.set(rgb,match)
    return match
  }
  for(const file of files){
    const pixels=await rgb(file)
    for(let i=0;i<pixels.length;i+=3){
      const k=pixels.readUIntBE(i,3)
      pixels.writeUIntBE(map.get(k)??nearest(k),i,3)
    }
    await sharp(pixels,{raw}).png().toFile(file)
  }
}

async function main(){
  const dir=fs.mkdtempSync(path.join(tmpdir(),'riot-flight-'))
  try{
    const take=await capture(dir)
    const {files,peak}=take
    // Alternate 33 and 34 ms as needed, preserving the exact total.
    const ms=i=>Math.round(i*1000/30)
    const timing=files.flatMap((file,i)=>['-d',String(ms(i+1)-ms(i)),file])
    const animation=path.join(dir,'jump.webp'),still=path.join(dir,'jump-still.webp')
    await sharp(files[peak]).webp({lossless:true}).toFile(still)
    await indexFrames(take)
    execFileSync('img2webp',['-loop','0','-lossless','-m','4',...timing,'-o',animation])
    const meta=await sharp(animation,{animated:true}).metadata()
    assert.equal(meta.width,take.width)
    assert.equal(meta.pageHeight,take.height)
    assert.equal(meta.loop,0)
    assert.equal(meta.delay.reduce((a,b)=>a+b,0),ms(files.length))
    const bytes=fs.statSync(animation).size
    console.log(files.length+' ticks, '+ms(files.length)+' ms, '+bytes+' bytes')
    assert(bytes<2*1024*1024,'README animation exceeds its 2 MiB budget')
    fs.mkdirSync(out,{recursive:true})
    for(const file of [animation,still])fs.copyFileSync(file,path.join(out,path.basename(file)))
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1})
