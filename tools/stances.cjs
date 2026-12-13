// Rebuild the nine neutral cels from each transparent model sheet.
// One scale per fighter keeps the feet fixed while hair and cloth move.
const sharp=require('sharp')
const {mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const silhouettes=require('./silhouettes.cjs')
const root=resolve(__dirname,'..'),out=resolve(root,'assets/stances')
const heights={kairo:145,nyx:117,brass:134,zuri:138,rook:125,akari:146,hex:138,volt:119}
const width=184,height=164,pivot=92,floor=158

async function pack(name){
  const {data,info}=await sharp(['kairo','nyx','volt'].includes(name)
    ?resolve(root,'art/evolution/fighters',name+'Idle.png'):resolve(root,'art/stances',name+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const {sorted,label}=silhouettes(data,info.width,info.height,3)
  if(sorted.length!==9||sorted.some(box=>box.count<20000))throw Error('Check silhouettes on '+name)
  const scale=heights[name]/sorted.map(box=>box.height).sort((a,b)=>a-b)[4]
  const images=[]
  for(const [k,{left,top,width:w,height:h,id}] of sorted.entries()){
    let lo=w,hi=0
    const pixels=Buffer.alloc(w*h*4)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(top+y)*info.width+left+x
      if(label[i]!==id)continue
      data.copy(pixels,4*(y*w+x),4*i,4*i+4)
      if(y>=h*.93){lo=Math.min(lo,x);hi=Math.max(hi,x)}
    }
    const tw=Math.round(w*scale),th=Math.round(h*scale)
    const x=pivot-Math.round((lo+hi+1)*tw/(2*w)),y=floor-th
    if(x<1||x+tw>=width||y<1||lo>=hi)throw Error('Check pivot on '+name+' '+k)
    const input=await sharp(pixels,{raw:{width:w,height:h,channels:4}})
      .resize(tw,th,{fit:'fill'}).sharpen({sigma:.6,m1:1,m2:1.6}).raw().toBuffer()
    for(let i=3;i<input.length;i+=4)input[i]=input[i]>=104?255:0
    images.push({input,raw:{width:tw,height:th,channels:4},left:k%3*width+x,top:Math.floor(k/3)*height+y})
  }
  await sharp({create:{width:3*width,height:3*height,channels:4,background:'#0000'}})
    .composite(images).png({palette:true,colours:256,dither:0,effort:7}).toFile(resolve(out,name+'.png'))
}
mkdirSync(out,{recursive:true})
;(async()=>{for(const name of Object.keys(heights))await pack(name)})()
