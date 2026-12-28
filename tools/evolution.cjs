// Build the indexed walk, creature and portrait atlases from transparent
// source sheets. The pivot follows the pelvis or head, never a waving cape.
const sharp=require('sharp')
const fs=require('node:fs'),path=require('node:path')
const silhouettes=require('./silhouettes.cjs')
const root=path.resolve(__dirname,'..')
const art=(file)=>path.join(root,'art/evolution',file+'.png')
const dest=(name)=>path.join(root,'assets',name)
const travel={
  // Baseline height, pivot in source pixels, lift, pair and source row.
  // The two steps alternate bright/dark feet. Frames 2–3 and 6–7 bring
  // the trailing knee past the weight-bearing leg, then lift it to step.
  kairo:[143,[144,135,159,146,225,190,136,139],[0,-2,1,3,0,-2,1,3],'A',0],
  nyx:[120,[178,181,194,194,202,202,194,193],[2,3,4,5,6,5,4,3]],
  brass:[132,[161,150,162,163,233,163,156,159],[0,-2,1,3,0,-2,1,3],'B',4],
  zuri:[138,[169,158,117,129,209,173,112,126],[0,-2,1,3,0,-2,1,3],'A',4],
  rook:[125,[181,192,212,229,220,194,213,221],[0,-2,1,3,0,-2,1,3],'B',0],
  akari:[144,[159,133,116,113,239,168,109,98],[0,-2,1,3,0,-2,1,3],'C',0],
  hex:[136,[177,204,227,242,261,255,238,206],[5,7,9,10,9,7,5,4]],
  volt:[124,[176,123,142,141,241,130,134,109],[0,-2,1,3,0,-2,1,3],'C',4]
}
async function read(src,cols=3,rows=cols){
  const {data,info}=await sharp(art(src)).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  return {data,info,...silhouettes(data,info.width,info.height,cols,rows)}
}
async function atlas(src,out,cols,rows,width,height,transform,opposite,paired=false){
  const primary=paired?await read(src,4,2):await read(src)
  const alternate=opposite&&await read('travel/stride'+opposite[0],4,2)
  const passing=opposite&&await read('travel/passing'+opposite[0],4,2)
  const images=[]
  for(let k=0;k<cols*rows;k++){
    const midway=passing&&k%4>=2,other=alternate&&k>=4
    const {data,info,label,sorted}=midway?passing:other?alternate:primary
    const index=midway?opposite[1]+(k>=6?k-4:k-2):other?opposite[1]+k-4:k
    const b=sorted[index],{left,top,width:w,height:h,id,count}=b
    if(count<18000)throw Error('Check cel '+src+' '+k)
    const pixels=Buffer.alloc(w*h*4)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(top+y)*info.width+left+x
      if(label[i]===id)data.copy(pixels,4*(y*w+x),4*i,4*i+4)
    }
    const [tw,th,x,y]=transform(k,b,sorted).map(Math.round)
    if(x<0||y<0||x+tw>width||y+th>height)throw Error([src,k,tw,th,x,y].join(' '))
    const raw={width:tw,height:th,channels:4}
    const input=await sharp(pixels,{raw:{width:w,height:h,channels:4}})
      .resize(tw,th,{fit:'fill'}).sharpen({sigma:.6,m1:1,m2:1.6}).raw().toBuffer()
    for(let i=3;i<input.length;i+=4)input[i]=input[i]>=103?255:0
    images.push({input,raw,left:k%cols*width+x,top:Math.floor(k/cols)*height+y})
  }
  await sharp({create:{width:cols*width,height:rows*height,channels:4,background:'#0000'}})
    .composite(images).png({palette:true,colours:256,dither:0,effort:7}).toFile(dest(out+'.png'))
}
async function build(){
  for(const part of ['travel','creatures'])fs.mkdirSync(dest(part),{recursive:true})
  for(const [name,[base,pivots,bob,pair,offset]] of Object.entries(travel)){
    await atlas('travel/'+name+'Walk','travel/'+name,4,2,200,164,(k,b,all)=>{
      const gliding=name==='hex'||name==='nyx'
      const s=name==='nyx'?base/all[0].height:(base+(gliding?0:bob[k]))/b.height
      // A stepping foot stays on the floor. Change crown height by
      // choosing individual cels, never move the foot off its contact.
      const h=Math.round(b.height*s)
      return [b.width*s,h,100-pivots[k]*s,158-h-(gliding?bob[k]:0)]
    },pair&&[pair,offset])
  }
  // Register each swimmer at the eye, not the centre of the flukes.
  for(const name of ['skywhale','flukes','shark','fox']){
    await atlas('creatures/'+name,'creatures/'+name,3,3,304,244,(k,b)=>{
      const fox=name==='fox',shark=name==='shark'
      const s=fox?.701:.74
      const w=Math.round(b.width*s),h=Math.round(b.height*s)
      const eye=shark?[100,106,111,105,106,109,109,109,106]:name==='flukes'?
        [44,44,44,44,44,45,45,45,45]:[109,81,56,46,45,41,46,45,84]
      return [w,h,fox?(304-w)/2:294-w,fox?228-h:shark?122-eye[k]*s:104-eye[k]*s]
    })
  }
  // The four poses in each half share a fixed eye or body position in
  // source coordinates. Removing the gutters individually causes jitter.
  for(const pack of ['tide','abyssDance','reefDance','visitors','crew']){
    const {width,height}=await sharp(art('creatures/'+pack)).metadata()
    const cellWidth=width/4,cellHeight=height/2
    await atlas('creatures/'+pack,'creatures/'+pack,4,2,260,260,(k,b)=>{
      const s=244/Math.max(cellWidth,cellHeight)
      const x=b.left-(k%4)*cellWidth,y=b.top-(k>>2)*cellHeight
      return [b.width*s,b.height*s,8+s*x,8+s*y]
    },null,true)
  }
  const {width,height}=await sharp(art('faces')).metadata()
  for(const [i,id] of [0,1,7,3].entries()){
    if(id===1){
      await sharp(art('nyx')).resize(576,576).webp({quality:95}).toFile(dest('fighters/face1.webp'))
      continue
    }
    const w=Math.floor(width/2),h=Math.floor(height/2)
    await sharp(art('faces')).extract({left:i%2*w+4,top:(i>>1)*h+4,width:w-8,height:h-8})
      .resize(576,576).webp({quality:95}).toFile(dest('fighters/face'+id+'.webp'))
  }
  fs.mkdirSync(dest('orbit'),{recursive:true})
  for(const name of ['dustlane','pelagos']){
    await sharp(art('orbit/'+name)).resize(1536,768).webp({quality:92}).toFile(dest('orbit/'+name+'.webp'))
  }
  await sharp(art('cover')).resize(1600,900).webp({quality:94}).toFile(dest('title.webp'))
}
build().catch(err=>{console.error(err);process.exitCode=1})
