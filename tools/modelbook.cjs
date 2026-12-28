// Make the inspection views available directly in Markdown and in print.
// Each subject comes from the actual 3D camera and the inspection clock.
'use strict'
const fs=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const {overview}=require('./parts.cjs')
const root=resolve(__dirname,'..')
async function run(){
  const out=resolve(root,'docs/models-v16')
  const {page,browser}=await open(pathToFileURL(resolve(root,'demos/models.html')).href)
  try{
    await page.waitForFunction(()=>document.querySelector('#loading').hidden)
    const plates=await page.evaluate(async({png,picks})=>{
      const {study:{camera,project,track,views},Paint,stages,cream,gold,ink}=Riot
      const lens=camera(Riot,3200),logo=new Image()
      logo.src='data:image/png;base64,'+png
      await Promise.all([logo.decode(),document.fonts.ready])
      const release=document.querySelector('[data-mode="new"]').textContent.trim()
      if(release!=='v16')throw Error('Build the v16 viewer before exporting the model sheets.')
      // Keep 16:9 cells. Use wider rows at the beginning and end, with no
      // orphaned last tile. A full three-column sheet gives the final six
      // details (including the peacock's crown and eyes) three wider rows.
      function layout(n){
        if(n<=3)return [n]
        const count=Math.ceil(n/3)+Number(n>=9&&n%3===0)
        const rows=Array(count).fill(3),wide=count*3-n
        if(wide===3)rows.fill(2,-3)
        else{
          if(wide)rows[0]=2
          if(wide===2)rows[count-1]=2
        }
        return rows
      }
      window.plate=id=>{
        const {name,tint}=stages[id],list=views[id],rows=layout(list.length)
        const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{alpha:false}),ui=new Paint(c,{})
        const width=1920,gap=16,top=149,cap=55
        const cell=n=>Math.floor((width-64-gap*(n-1))/n)
        const height=n=>Math.round(cell(n)*9/16)
        canvas.width=width
        canvas.height=top+16+rows.reduce((a,n)=>a+height(n)+cap+gap,0)
        c.imageSmoothingQuality='high'
        ui.rect(0,0,width,canvas.height,ui.grad(0,0,width,canvas.height,'#161749','#07071f','#151439'))
        ui.rect(0,0,width,134,ui.grad(0,0,width,96,'#080721','#151534','#090921'))
        for(let j=0;j<23;j++)ui.bar(608+j*55,0,2,134,'#abaaff12',80)
        c.drawImage(logo,27,2,194,129)
        ui.big(name,254,69,68,cream)
        ui.label('In Focus',1613,48,34,tint,'right')
        ui.label(release+'   /   '+list.length+' views',1613,89,22,cream,'right')
        ui.bar(1651,24,5,86,tint,22)
        ui.bar(1662,24,12,86,gold,22)
        ui.big('0'+(id+1),1725,69,68,cream)
        ui.label('/ '+String(stages.length).padStart(2,'0'),1877,84,27,tint,'right')
        let k=0,y=top
        for(const n of rows){
          const w=cell(n),h=height(n)
          for(let j=0;j<n;j++){
            const x=32+j*(w+gap),v=list[k++],image=project(lens,Riot,v,0)
            if(lens.world.fallback||!lens.world.gpu?.stats.cinema)throw Error('No lighting for '+v.title)
            const crop=track(v,0).map(a=>a*image.width/640)
            c.drawImage(image,...crop,x,y,w,h)
            ui.rect(x,y+h,w,cap,ink)
            ui.rect(x,y+h,w,2,tint)
            ui.bar(x-1,y+h,58,cap,tint,0)
            ui.label(('0'+k).slice(-2),x+28,y+h+29,25,ink,'center')
            ui.bar(x+48,y+h,10,cap,tint,12)
            ui.big(v.title,x+78,y+h+30,29,cream,'left',0,w-217)
            ui.label((v.tick/60).toFixed(2)+' s',x+w-16,y+h+29,22,tint,'right')
          }
          y+=h+cap+gap
        }
        if(k!==list.length)throw Error('Layout count on '+name)
        return canvas.toDataURL('image/webp',.934).split(',')[1]
      }
      // A quick tour of all eight comparisons. Each pair uses one
      // catalog entry for the subject, clock, visitor and lens position.
      window.overview=()=>{
        const {byId,meshes}=Riot.study
        const versions=[[camera(Riot.v12,3200),Riot.v12],[lens,Riot]]
        const canvas=document.createElement('canvas')
        const w=640,h=360,span=2*w+4,gutter=28,row=h+72+24,header=168
        const width=canvas.width=span*2+gutter*3,height=canvas.height=header+4*row+4
        const c=canvas.getContext('2d',{alpha:false}),ui=new Paint(c,{})
        ui.rect(0,0,width,height,ui.grad(0,0,width,height,'#1c1b4b','#080820','#161439'))
        ui.rect(0,0,width,145,ui.grad(0,0,width,145,'#0a0823','#171538','#090820'))
        for(let j=0;j<31;j++)ui.bar(709+j*41,0,2,145,'#b5d6ff10',72)
        c.drawImage(logo,28,1,212,142)
        ui.big('In',279,76,86,cream)
        ui.big('Focus',367,76,86,gold)
        const count=new Set(['light',...meshes.flatMap(Object.keys)]).size
        ui.label(stages.length+' arenas    /    '+views.flat().length+' views    /    '+count+' meshes',
          width-54,78,36,cream,'right')
        for(const [j,col] of [Riot.pink,gold,Riot.aqua].entries())ui.bar(694+23*j,32,15,81,col,21)
        c.imageSmoothingQuality='high'
        for(const [i,key] of picks.entries()){
          const v=byId[key],{name,tint}=stages[i]
          if(v.stage!==i)throw Error('Match the overview to '+name)
          const x=gutter+(i%2)*(span+gutter),y=header+Math.floor(i/2)*row
          ui.rect(x,y,span,h+72,'#06061a')
          const box=track(v,0).map(p=>p*5)
          for(const [k,[cam,version]] of versions.entries()){
            const image=project(cam,version,v,0)
            if(cam.world.fallback||!cam.world.gpu?.stats.cinema)throw Error('No lighting on '+key)
            c.drawImage(image,...box,x+(w+4)*k,y,w,h)
          }
          const base=y+h,mid=x+span/2
          ui.rect(x,base,span,4,tint)
          ui.bar(x,base,100,72,cream,15)
          ui.bar(x+span-115,base,100,72,Riot.aqua,15)
          ui.big('v12',x+56,base+39,39,ink,'center')
          ui.big(release,x+span-56,base+39,39,ink,'center')
          // Arena seven changed settings. Its left camera is still at
          // the old foundry even though the builds share current metadata.
          const replaced=v.stage===byId.pavone.stage
          ui.big(replaced?'Furnace Rush':name,mid-36,base+39,41,cream,'right')
          ui.bar(mid-12,base+18,9,38,tint,11)
          ui.bar(mid+3,base+18,4,38,tint,11)
          ui.label(replaced?name:v.title,mid+32,base+39,30,tint,'left',458)
        }
        return canvas.toDataURL('image/webp',.946).split(',')[1]
      }
      return stages.map(({id,name})=>({id,slug:name.toLowerCase().replaceAll(' ','-')}))
    },{png:fs.readFileSync(resolve(root,'assets/logo.png')).toString('base64'),picks:overview()})
    fs.mkdirSync(out,{recursive:true})
    if(process.argv.includes('--overview'))plates.length=0
    plates.push({id:-1,slug:'overview'})
    const files=[]
    for(const {id,slug} of plates){
      const data=await page.evaluate(id=>id<0?overview():plate(id),id)
      const bytes=Buffer.from(data,'base64')
      if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('WebP unavailable')
      files.push([resolve(out,slug+'.webp'),bytes])
      console.log(slug,bytes.length,'bytes')
    }
    for(const [path,bytes] of files)fs.writeFileSync(path,bytes)
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
