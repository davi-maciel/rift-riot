// Aim the individual links in the mesh tables with the viewer's picking
// shader. Occluded fittings get a second pass through the outer shell.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const root=path.resolve(__dirname,'..')
const destination=path.join(root,'demos/meshes.js')
async function check(){
  const {page,browser}=await open(pathToFileURL(path.join(root,'demos/models.html')).href)
  try{
    await page.waitForFunction(()=>document.querySelector('#loading').hidden)
    const length=await page.evaluate(posters=>{
      const {study:{camera,crop,project,track,views,inspector,byId}}=Riot
      const width=1600,p=camera(Riot,width)
      let data
      const context=w=>{
        const el=document.createElement('canvas')
        el.width=w;el.height=w*9/16
        const pen=el.getContext('2d',{alpha:false})
        pen.imageSmoothingQuality='high'
        return pen
      }
      let tiles=0
      const atlas=posters?context(16*192):null,tile=posters?context(576):null
      if(posters){
        atlas.canvas.height=108*Math.ceil(Riot.study.meshes.reduce((n,map)=>n+Object.keys(map).length,0)/16)
        atlas.imageSmoothingQuality='high'
        window.atlas=()=>atlas.canvas.toDataURL('image/webp',.89).split(',')[1]
      }
      function visible(gl,w,h,rows,box){
        data??=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
        if(gl.getError())throw Error('Cannot read mesh ids')
        const size=rows.at(-1).first+rows.at(-1).b.count
        const area=new Float64Array(size),xs=new Float64Array(size),ys=new Float64Array(size)
        for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
          const id=data[k]+256*data[k+1]
          if(!id)continue
          // Discount fragments near the edge of a very tight crop.
          const f=x>w*.09&&x<w*.91&&y>h*.09&&y<h*.91?1:.12
          area[id]+=f;xs[id]+=f*x;ys[id]+=f*y
        }
        const out={}
        for(const {b,name,first} of rows){
          const item=out[name]??={n:0,largest:0}
          for(let i=first;i<first+b.count;i++){
            item.n+=area[i]
            if(area[i]<=item.largest)continue
            item.largest=area[i]
            item.x=box[0]+box[2]*(xs[i]/area[i]+.5)/w
            item.y=box[1]+box[3]*(1-(ys[i]/area[i]+.5)/h)
          }
        }
        return out
      }
      function sample(box,skip){
        return inspector.show(p.world,null,box,640,(gl,w,h,rows,alone)=>{
          const view=visible(gl,w,h,rows,box)
          for(const name of Object.keys(view)){
            if(view[name].n||skip(name))continue
            alone(name)
            view[name]=visible(gl,w,h,rows,box)[name]
            view[name].covered=true
          }
          return view
        })
      }
      function pose(v,d){
        project(p,Riot,v,d)
        if(p.world.fallback||!p.world.gpu.stats.cinema)throw Error('No WebGL lighting on '+v.id)
      }
      // The best visible patch of a limb is often its brightly lit tip.
      // Fit the whole silhouette, including the part inside its parent.
      // For repeated scenery, keep the selected exemplar in close-up.
      function frame(best){
        const sorted=Object.keys(best).sort((a,b)=>JSON.stringify(best[a].camera).localeCompare(JSON.stringify(best[b].camera)))
        let previous
        for(const name of sorted){
          const [id,d=0,z,x,y]=best[name].camera,v=byId[id]
          const zoom=z??v.zoom
          if(zoom===1)continue
          if(previous!==id+d){pose(v,d);previous=id+d}
          const copies=[...p.world.list.cache.values()].reduce((n,b)=>n+(b.model.name===name?b.count:0),0)
          if(copies>2&&name!=='fang')continue
          const view=x==null?track(v,d,zoom):crop(x,y,zoom)
          inspector.show(p.world,null,[0,0,640,360],640,(gl,w,h,rows,alone)=>{
            alone(name)
            gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
            if(gl.getError())throw Error('No silhouette for '+name)
            let l=w,r=0,b=h,t=0
            for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
              if(!(data[k]||data[k+1]))continue
              if(i<l)l=i
              if(i+1>r)r=i+1
              if(j<b)b=j
              if(j+1>t)t=j+1
            }
            if(l>=r)return
            const left=l*640/w,right=r*640/w,top=(h-t)*360/h,bottom=(h-b)*360/h
            const [a,c,bw,bh]=view
            if(left>a+.04*bw&&right<a+.96*bw&&top>c+.04*bh&&bottom<c+.96*bh)return
            const fit=Math.max(1,Math.min(zoom,Math.floor(8.1/Math.max((r-l)/w,(t-b)/h))/10))
            best[name].camera=fit===1?[id,d,1]:[id,d,fit,Math.round((left+right)/2),Math.round((top+bottom)/2)]
          })
        }
      }
      window.meshMap=stage=>{
        const best={}
        // Include the short interval between billboards when a train cab
        // passes the gap, the top and base of the wing beat and the turn.
        const stops={road:[-83,-73],gondolier:[-54,20,45],pavone:[-119,-36,63],offering:[-52,70],aurora:[-68,54]}
        for(const v of views[stage])for(const d of [0,...(stops[v.id]||[])]){
          pose(v,d)
          for(const z of new Set([v.zoom,1])){
            const scores=sample(track(v,d,z),name=>best[name]?.score>1)
            for(const [name,info] of Object.entries(scores)){
              const {n,covered,largest,x,y}=info
              // Prefer an intact single part over a crowd of distant ones.
              const score=(.4*n+.6*largest)*(covered?1e-8:1)
              if(score<=(best[name]?.score??0))continue
              let camera=d||z!==v.zoom?[v.id,d,z]:[v.id]
              if(largest<3700&&z<5.6){
                const zoom=Math.min(6,Math.round(z*Math.min(4.6,Math.max(1.35,Math.sqrt(6800/largest)))*10)/10)
                camera=[v.id,d,zoom,Math.round(x),Math.round(y)]
              }
              best[name]={camera,score,n,covered}
            }
          }
        }
        frame(best)
        return best
      }
      // Verify the chosen crops separately. These are the exact frame,
      // zoom and center that opening a link will give a viewer.
      window.verify=map=>{
        const grouped=new Map()
        const indexes={}
        for(const [name,entry] of Object.entries(map)){
          indexes[name]=tiles++
          const key=JSON.stringify(entry)
          if(!grouped.has(key))grouped.set(key,[])
          grouped.get(key).push(name)
        }
        let previous,small=Infinity,tiny='',covered=[]
        for(const [key,names] of [...grouped].sort()){
          const [id,d=0,z,x,y]=JSON.parse(key),v=byId[id]
          if(previous!==id+d){pose(v,d);previous=id+d}
          const box=x==null?track(v,d,z):crop(x,y,z)
          const view=sample(box,name=>!names.includes(name))
          for(const name of names){
            const info=view[name]
            if(!info?.n)throw Error('No fragments for '+name+' in '+key)
            if(info.n<small){small=info.n;tiny=name}
            if(info.covered)covered.push(name)
            if(atlas){
              inspector.select(name)
              tile.drawImage(p.c.canvas,...box.map(n=>n*width/640),0,0,576,324)
              inspector.show(p.world,tile,box,640)
              if(document.getElementById('meshes').value!==name)throw Error('Unable to highlight '+name)
              const i=indexes[name]
              atlas.drawImage(tile.canvas,i%16*192,Math.floor(i/16)*108,192,108)
            }
          }
        }
        return {tiny,small:Math.round(small),covered}
      }
      return views.length
    },process.argv.includes('--posters'))
    const list=[],write=process.argv.includes('--write')
    if(!write&&!fs.existsSync(destination))throw Error('No mesh map. Use --write to generate one.')
    for(let i=0;i<length;i++){
      let map
      if(write){
        const scores=await page.evaluate(i=>meshMap(i),i)
        map=Object.fromEntries(Object.keys(scores).sort().map(name=>[name,scores[name].camera]))
      }else map=await page.evaluate(i=>Riot.study.meshes[i],i)
      const {tiny,small,covered}=await page.evaluate(map=>verify(map),map)
      console.log('Stage',i+1,Object.keys(map).length,'meshes. Smallest',tiny,small,'weighted pixels. Internal or transparent',covered.join(', ')||'none')
      list.push(map)
    }
    if(process.argv.includes('--posters')){
      const photo=Buffer.from(await page.evaluate(()=>atlas()),'base64')
      if(photo.toString('ascii',8,12)!=='WEBP')throw Error('WebP encoder unavailable')
      fs.writeFileSync(path.join(root,'demos/posters/meshes.webp'),photo)
    }
    if(write){
      const source='// Generated by tools/modelmap.cjs. Shot, optional frame offset, zoom and center.\n'+
        'globalThis.Riot.study.meshes='+JSON.stringify(list,null,2).replace(/\[\s+("[^\[\]]+?)\s+\]/g,(_,s)=>'['+s.replace(/\n +/g,' ')+']')+'\n'
      fs.writeFileSync(destination,source)
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
