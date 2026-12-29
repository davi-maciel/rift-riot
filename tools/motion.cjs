// The model sheets are fixed. Slice connected figures, size to the fighter,
// pin a separate root per drawing and quantize to the *existing* idle palette.
// No network calls or model inference during a build or a match.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const sharp=require('sharp')
const silhouettes=require('./silhouettes.cjs')
const {fighters,sheets,size,edits,adjust}=require('../art/motion/keys.cjs')
const root=path.resolve(__dirname,'..')
const from=(...args)=>path.join(root,...args)
const debug=process.env.MOTION_PROOFS
// A subset is always an inspection job. Never replace the game atlas
// when reviewing a single exposure sheet.
const subset=process.env.MOTION_SHEETS?.split(',')
if(subset&&(!debug||subset.some(s=>!sheets.includes(s))))throw Error('Supply MOTION_PROOFS and a list of known MOTION_SHEETS')
require('../src/data.js')
require('../src/engine.js')
const R=globalThis.Riot
if(fs.existsSync(from('src/registry.js')))require('../src/registry.js')
const atlas=R.atlas||[]
const transparent={r:0,g:0,b:0,alpha:0}
const {round,min,max,abs}=Math

// Remap through a 5-bit RGB lookup table per model. Match luminosity as
// well as hue. This keeps the color ramps consistent across different takes.
async function palette(name){
  const data=await sharp(from('assets/stances',name+'.png')).ensureAlpha().raw().toBuffer()
  const colors=new Set()
  for(let i=0;i<data.length;i+=4)if(data[i+3])colors.add(data.readUInt32BE(i))
  const swatches=Array.from(colors,v=>[v>>>24,v>>>16&255,v>>>8&255,v])
  const lut=new Uint32Array(32768)
  return (r,g,b)=>{
    const k=(r>>3)*1024+(g>>3)*32+(b>>3)
    if(lut[k])return lut[k]
    r=(r&248)+4;g=(g&248)+4;b=(b&248)+4
    let best=Infinity
    for(let i=0;i<swatches.length;i++){
      const c=swatches[i],dr=r-c[0],dg=g-c[1],db=b-c[2]
      const dist=dr*dr*3+dg*dg*4+db*db*2+Math.abs(dr+dg*2+db)*3
      if(dist<best){best=dist;lut[k]=c[3]}
    }
    return lut[k]
  }
}
// A named contact mark ("mk", "hp-3") registers the striking extremity
// within the authored attack's vertical band. Run only at build time.
// The drawing and pivot remain fixed through the impact and follow-through.
function contact(id,mark,py,pixels,w,h){
  const [,key,bias]=mark.match(/^([a-z]+\d*)([-+]\d+)?$/)
  const def=R.fighters[id],m=def.normals[key]||R.moves[key],scale=def.scale
  const box=R.attackbox({x:0,y:0,dir:1,def},{m,t:m.start})
  let edge=0
  for(let v=0;v<h;v++){
    if(abs((py-v-.5)*scale-box.y)>box.h)continue
    for(let u=w;u>edge;u--)if(pixels[4*(v*w+u)-1]){
      edge=u;break
    }
  }
  if(!edge)throw Error('No contact '+def.name+' '+key)
  return edge-round((box.x+box.w+Number(bias||0))/scale)
}
async function gather(id,sheet,color){
  const name=fighters[id],file=from('art/motion',name,sheet+'.png')
  if(!fs.existsSync(file))throw Error('Missing motion sheet '+file)
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const spec=edits[name]?.[sheet]||[]
  const {sorted,label}=silhouettes(data,info.width,info.height,4)
  const slots=[]
  for(let j=0;j<16;j++){
    const [dimension,x=0,y=0,source=j]=spec[j]||[]
    const b=sorted[source],title=name+' '+sheet+' '+j
    if(!b||b.count<3400||b.width>info.width*.39||b.height>info.height*.375)
      throw Error('Check source separation '+title+' '+JSON.stringify(b))
    const {left,top,width:w,height:h}=b
    const tile=Buffer.alloc(w*h*4)
    for(let i=0;i<h;i++)for(let u=0;u<w;u++){
      const p=(top+i)*info.width+left+u
      if(label[p]===b.id)tile.writeUInt32BE((data.readUInt32BE(p*4)|255)>>>0,4*(i*w+u))
    }
    const scale=dimension?(dimension>0?dimension/h:-dimension/w):min(185/h,216/w,Math.sqrt(size[id]/b.count))
    const width=round(w*scale),height=round(h*scale)
    if(width>260||height>222)throw Error('Review extreme '+title)
    const raw={width,height,channels:4}
    const pixels=await sharp(tile,{raw:{width:w,height:h,channels:4}})
      .resize(width,height,{fit:'fill',kernel:sharp.kernel.lanczos3})
      .sharpen({sigma:.62,m1:1,m2:1.69}).raw().toBuffer()
    adjust[sheet]?.(name,j,pixels,width,height)
    let moment=0,mass=0,center=0
    for(let v=0;v<height;v++)for(let u=0;u<width;u++){
      const p=4*(v*width+u)
      if(pixels[p+3]<106){pixels.writeUInt32BE(0,p);continue}
      pixels.writeUInt32BE(color(pixels[p],pixels[p+1],pixels[p+2]),p)
      mass++;moment+=u+.5;center+=height-v-.5
    }
    const py=height+y
    const px=typeof x==='string'?contact(id,x,py,pixels,width,height):round(moment/mass-x)
    const ratio=round(mass/size[id]*100)
    const input=await sharp(pixels,{raw}).png().toBuffer()
    slots.push({id:sheets.indexOf(sheet)*16+j,input,width,height,px,py,mass,ratio,offset:round(moment/mass-px),center:round(center/mass+y),title})
  }
  return slots
}

function shelve(slots,wide){
  const shelves=[]
  let tall=1
  for(const s of [...slots].sort((a,b)=>b.height-a.height||b.width-a.width||a.id-b.id)){
    const shelf=shelves.find(a=>a.end+s.width<wide)
    if(shelf){
      s.left=shelf.end;s.top=shelf.y;shelf.end+=s.width+1
    }else{
      s.left=1;s.top=tall;shelves.push({y:tall,end:2+s.width});tall+=s.height+1
    }
  }
  return tall
}

async function proof(id,slots){
  // Contact sheets are for local inspection only. They include the *same*
  // baseline, position and scale as the renderer. Vertical rule = player root.
  fs.mkdirSync(debug,{recursive:true})
  const name=fighters[id],pad=282,tall=257,ox=134,oy=214
  const tile=await sharp({create:{width:pad,height:tall,channels:4,background:'#172145'}})
    .composite([{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="282" height="257"><path d="M134 0V257M0 214H282" stroke="#486491"/><path d="M0 70H282" stroke="#30416b" stroke-dasharray="3 5"/></svg>')}]).png().toBuffer()
  for(let s=0;s<sheets.length;s++){
    const group=slots.filter(a=>a.id>>4===s)
    if(!group.length)continue
    const marks=group.map(({id,width,px,py,height,ratio,center,offset},j)=>{
      const c=ratio>120||ratio<76?'#ff8554':'#84cbd4'
      return '<text font-family="monospace" font-size="13" x="'+(j%4*pad+4)+'" y="'+((j>>2)*tall+250)+'" fill="'+c+'">'+j+' '+width+'x'+height+' R'+(width-px)+' C'+center+' X'+offset+' '+ratio+'%</text>'
    }).join('')
    const w=pad*4,h=tall*4
    await sharp({create:{width:w,height:h,channels:4,background:transparent}}).composite([
      {input:tile,tile:true,gravity:'northwest'},
      ...group.map((a,j)=>({input:a.input,left:j%4*pad+ox-a.px,top:(j>>2)*tall+oy-a.py})),
      {input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+marks+'</svg>')}
    ]).png().toFile(path.join(debug,name+'-'+sheets[s]+'.png'))
  }
}
async function pack(name){
  const id=fighters.indexOf(name)
  if(id<0)throw Error('No fighter '+name)
  const slots=[],color=await palette(name)
  for(const s of subset||sheets)slots.push(...await gather(id,s,color))
  if(slots.length!==16*(subset||sheets).length)throw Error('Incomplete drawings '+name)
  if(subset)return proof(id,slots)
  const width=2048,height=shelve(slots,width)
  if(height>4096)throw Error('Atlas is too tall for mobile texture caches')
  const image=sharp({create:{width,height,channels:4,background:transparent}})
  const packed=await image.composite(slots.map(({input,left,top})=>({input,left,top})))
    .png({palette:true,colours:256,dither:0,effort:6}).toBuffer()
  fs.writeFileSync(from('assets/motion',name+'.png'),packed)
  const cells=atlas[id]=[]
  for(const c of slots)cells[c.id]=[c.left,c.top,c.width,c.height,c.px,c.py]
  const review=slots.filter(c=>c.ratio<68||c.ratio>140).map(c=>c.id+'@'+c.ratio)
  console.log(name,slots.length,width+'×'+height,round(packed.length/1024)+' KiB',review.length?'review '+review.join(','):'')
  if(debug)await proof(id,slots)
}
;(async()=>{
  fs.mkdirSync(from('assets/motion'),{recursive:true})
  for(const f of process.argv.length>2?process.argv.slice(2):fighters)await pack(f)
  if(subset)return
  const line='// Generated by tools/motion.cjs. Per fighter [left,top,width,height,rootX,rootY].\n'
  fs.writeFileSync(from('src/registry.js'),line+'globalThis.Riot.atlas='+JSON.stringify(atlas)+'\n')
})().catch(e=>{console.error(e);process.exitCode=1})
