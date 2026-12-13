// Pack the artwork for the animated sets. Source art is archived in
// build/world/sources. Packaged textures and the lookup table ship with the game.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const root=path.resolve(__dirname,'..')
const dir=path.join(root,'assets/world')
const src=name=>sharp(path.join(root,'build/world/sources',name+'.png'))
const tiles={},pages=[]
const grids={
  skyfolk:'windmill turbineIsle spire zeppelin ace cloud skywhale prop gulls',
  reef:'shark submarine ray jelly butterfly angler column coral octopus',
  slag:'cog bucket girder drone welder rock phoenix wing fan',
  astral:'portal shuttle satellite stone crystal cosmo racer cruiser saucer',
  street:'ferry billboard taxi courier coupe patrol plane redLamp lucky',
  wild:'dragon scale fin lantern fox shrineLamp mechanic parrotUp parrotDown'
}
const columns={
  slag:[[450,837],[450,818],[426,836]],
  street:[null,[391,854],[450,795]],
  astral:[[431,835],[418,836],[413,840]]
}
const rows={slag:[416,826],street:[415,819]}
async function save(img,file){
  if(!file.startsWith('../stages'))pages.push(file)
  await img.webp({quality:94,alphaQuality:100,effort:5,smartSubsample:true}).toFile(path.join(dir,file+'.webp'))
}
async function atlas(name){
  // Preserve the native pixel shapes. A two-texel gutter prevents adjacent
  // objects bleeding into one another on rotated or minified sprites.
  const ids=grids[name].split(' '),cell=264
  const {data,info:{width,height}}=await src(name).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const ly=[0,...(rows[name]||[418,836]),height]
  const sprites=[]
  for(let n=0;n<9;n++){
    const r=Math.floor(n/3),k=n%3
    const lx=[0,...(columns[name]?.[r]||[418,836]),width]
    const cutoff=name==='astral'?204:name==='reef'?155:98
    let x1=width,x2=0,y1=height,y2=0
    for(let y=ly[r];y<ly[r+1];y++)for(let x=lx[k];x<lx[k+1];x++){
      const i=(y*width+x)*4+3
      if(data[i]<cutoff){data[i]=0;continue}
      data[i]=255
      x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2)
    }
    const sprite=await sharp(data,{raw:{width,height,channels:4}})
      .extract({left:x1,top:y1,width:x2-x1+1,height:y2-y1+1})
      .resize(cell-6,cell-6,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
    const left=k*cell+3,top=r*cell+3
    sprites.push({input:sprite.data,left,top})
    tiles[ids[n]]=[name,left,top,sprite.info.width,sprite.info.height]
  }
  await save(sharp({create:{width:cell*3,height:cell*3,channels:4,background:'#0000'}}).composite(sprites),name)
}
// The larger late-match objects have irregular gutters. Give each an explicit
// crop so the steamship, comet tails and brass details keep all of their pixels.
async function giants(name,rects){
  const pieces=[]
  for(const [index,[id,[left,top,width,height]]] of Object.entries(rects).entries()){
    const bytes=await src(name).extract({left,top,width,height}).ensureAlpha().raw().toBuffer()
    for(let n=3;n<bytes.length;n+=4)bytes[n]=bytes[n]<111?0:255
    const bitmap=await sharp(bytes,{raw:{width,height,channels:4}}).resize(476,476,{fit:'inside'})
      .png().toBuffer({resolveWithObject:true})
    const x=2+480*(index%2),y=2+480*Math.floor(index/2)
    pieces.push({input:bitmap.data,left:x,top:y})
    tiles[id]=[name,x,y,bitmap.info.width,bitmap.info.height]
  }
  await save(sharp({create:{width:960,height:960,channels:4,background:'#0000'}}).composite(pieces),name)
}
async function pack(){
  fs.mkdirSync(dir,{recursive:true})
  for(const name of Object.keys(grids))await atlas(name)
  for(const [n,name] of ['city','shelf','mill','orbit'].entries())
    await save(src(name).resize(1344,672),'../stages/'+(n+4))
  for(const name of ['twilight','ridge','blocks','ravine'])
    await save(src(name).resize(1344,672),name)
  for(const [i,name] of ['port','wreck','caldera','rings'].entries()){
    const input=src(i<2?'vistas':'frontier')
    await save(input.extract({top:i%2?630:0,left:0,width:1254,height:624}).resize(1344,672,{fit:'fill'}),name)
  }
  for(const [i,name] of ['storm','vents','forge','horizon'].entries()){
    const input=src(i<2?'depths':'beyond')
    await save(input.extract({top:i%2?630:0,left:0,width:1254,height:624}).resize(1344,672,{fit:'fill'}),name)
  }
  await giants('marvels',{showboat:[0,77,623,409],koi:[626,39,628,474],
    hand:[0,632,632,593],jewel:[640,546,602,708]})
  await giants('abyss',{kraken:[40,8,550,596],tentacle:[716,0,434,615],
    press:[29,624,574,621],clipper:[626,634,628,583]})
  await save(src('ledges').resize(768,512),'ledges')
  tiles.shelf=['ledges',0,0,768,260]
  tiles.dropoff=['ledges',0,268,768,244]
  await save(src('guardian').resize(768,768),'guardian')
  tiles.titanHead=['guardian',0,0,768,768]
  await save(src('transit').resize(1152,768),'transit')
  const trains={liner:[14,8,1500,260],coach:[12,292,1512,252],rapid:[18,571,1502,224],rapidCar:[13,826,1510,194]}
  for(const [key,rect] of Object.entries(trains))
    tiles[key]=['transit',...rect.map(v=>Math.round(v*.75))]
  await save(src('decks'),'decks')
  for(const [i,[y,bot]] of [[65,232],[318,485],[564,747],[824,999]].entries())
    tiles['deck'+(i+4)]=['decks',0,y,1536,bot-y]
  const out='// Generated by tools/world.cjs\nRiot.places='+JSON.stringify(pages)+'\nRiot.tiles={\n'+Object.entries(tiles).map(([key,v])=>'  '+key+':'+JSON.stringify(v)).join(',\n')+'\n}\n'
  fs.writeFileSync(path.join(root,'src/tiles.js'),out)
  console.log('Packed '+Object.keys(tiles).length+' sprites, '+pages.length+' textures and 4 stages.')
}
pack().catch(e=>{console.error(e);process.exitCode=1})
