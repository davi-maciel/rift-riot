// Pack transparent 4 x 4 animation sheets. Use connected silhouettes instead
// of fixed cuts so a fist crossing a cell edge stays with the right fighter.
const sharp = require('sharp')
const fs = require('node:fs')
const { join } = require('node:path')
const dir = process.argv[2]||'art/evolution/fighters'
const spirit = process.argv[3]==='spirits'
const roster = ['kairo','nyx','brass','zuri','rook','akari','hex','volt']
const tile = 256, tall = 192, origin = 110, ground = 181
const poseHeights = [
  144,143,120,141, 91,136,119,89, 136,123,154,142, 139,101,114,130,
  140,144,149,142, 145,119,130,143, 141,103,123,100, 93,119,49,150,
  145,140,143,135, 139,135,130,112, 143,113,130,127, 132,150,138,141
]
const midpoint = [
  .50,.49,.49,.50, .5,.46,.49,.30, .39,.44,.47,.27, .54,.5,.48,.44,
  .50,.50,.50,.50, .50,.48,.50,.38, .27,.33,.37,.50, .33,.46,.50,.50,
  .5,.5,.5,.5, .45,.35,.45,.5, .5,.5,.45,.45, .45,.5,.5,.5
]
const silhouettes = require('./silhouettes.cjs')
async function pack(name){
  const items=[]
  for(let row=0;row<(spirit?1:3);row++){
    const file=join(dir,name+row+'.png')
    if(!fs.existsSync(file))continue
    const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
    const {sorted,label}=silhouettes(data,info.width,info.height,4)
    const summary=[]
    for(let i=0;i<16;i++){
      const k=row*16+i, box=sorted[i]
      const {left,top,width:w,height:h,id,count}=box
      if(count<3500||w>info.width*.36||h>info.height*.34)console.error('check',name,k,box)
      const tileData=Buffer.alloc(w*h*4)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const p=(top+y)*info.width+left+x
        if(label[p]===id) data.copy(tileData,4*(y*w+x),4*p,4*p+4)
      }
      let height=poseHeights[k]
      if([13,25,27,30].includes(k))height=Math.min(height+16,Math.max(height-18,(k===27?106:155)*h/w))
      const scale=Math.min(height/h,195/w, (tile-origin-1)/((1-midpoint[k])*w), (origin-1)/(midpoint[k]*w))
      const tw=Math.round(w*scale), th=Math.round(h*scale)
      const raw={width:tw,height:th,channels:4}
      const buf=await sharp(tileData,{raw:{width:w,height:h,channels:4}}).resize(tw,th,{fit:'fill'}).sharpen({sigma:0.6,m1:1,m2:1.6}).raw().toBuffer()
      for(let j=3;j<buf.length;j+=4)buf[j]=buf[j]>=100?255:0
      const input=await sharp(buf,{raw}).png().toBuffer()
      items.push({input,left:(k%8)*tile+origin-Math.round(tw*midpoint[k]),top:Math.floor(k/8)*tall+ground-th})
      summary.push(tw+'x'+th)
    }
    console.log(name,row,summary.join(' '))
  }
  if(!items.length)return
  if(items.length!==(spirit?16:48))throw Error("Incomplete atlas for "+name)
  const bg={r:0,g:0,b:0,alpha:0}
  await sharp({create:{width:tile*8,height:tall*(spirit?2:6),channels:4,background:bg}}).composite(items)
    .png({palette:true,colours:256,dither:0,effort:7}).toFile(join('assets',spirit?'spirits':'fighters',name+'.png'))
}
;(async()=>{for(const n of roster)await pack(n)})()
