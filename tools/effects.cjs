// Re-index the original painted effect cels. Hard cutouts and a small,
// shared ramp per element keep these readable at a native 640x360.
const sharp=require('sharp'),path=require('node:path')
const root=path.resolve(__dirname,'../assets')
const ramps=[
  'b02035 f74114 ff9419 ffd342 fff896 ffffff',
  '142985 1649c9 0a99fc 30e8ff a8ffff ffffff',
  '90123d dc250c ff6900 ffac14 fff690 ffffff',
  '454765 5a627f 8e8fac c2c2c2 f5ddad fff2d1',
  '8c1537 ca1930 ff4911 ff9522 fff14e fffff4',
  '161f91 1b51cb 098ef8 3ae5ff a5fffc ffffff',
  '20103c 43127c 7722a4 ba29dc ff68fb fff0ff',
  '11654c 1cb546 76ec1e caff2b f9ff95 ffffff',
  'c92143 f04818 ff8723 ffcc46 fff497 ffffff',
  '221766 2b3ac4 1b79fd 23dafa b5ffff ffffff',
  '711038 ba1544 fa4276 ff8d9c ffe7bb ffffff',
  '3e0b7c 7515ba b133e1 ed87ef ffee64 ffffff'
].map(colors=>colors.split(' ').map(col=>Buffer.from(col,'hex')))
async function build(){
  const w=88,pixels=Buffer.alloc(w*4*w*12*4)
  for(let row=0;row<12;row++)for(let k=0;k<4;k++){
    const xs=(row===3?[0,259,554,938,1254]:row<4?[0,309,610,937,1254]:[0,314,625,942,1254]).map(v=>Math.round(v*576/1254))
    const cell=await sharp(path.join(root,'fx'+(row>>2)+'.png'))
      .extract({left:xs[k]+1,top:(row%4)*144+1,width:xs[k+1]-xs[k]-2,height:142})
      .ensureAlpha().resize(w,w,{fit:'fill'}).raw().toBuffer()
    for(let i=0;i<w*w;i++){
      const p=i*4,r=cell[p],g=cell[p+1],b=cell[p+2],a=cell[p+3]
      if(a<107)continue
      const lum=(r*.32+g*.5+b*.18)*(.3+.7*a/255)
      const j=[50,94,141,185,235].filter(th=>lum>th).length
      const offset=((row*w+Math.floor(i/w))*4*w+k*w+i%w)*4
      ramps[row][j].copy(pixels,offset)
      pixels[offset+3]=255
    }
  }
  await sharp(pixels,{raw:{width:w*4,height:w*12,channels:4}}).png({palette:true,dither:0}).toFile(path.join(root,'effects.png'))
  const banners=[]
  // Color-index the panels separately from the fighter's full-size menu art.
  for(let id=0;id<8;id++){
    const input=await sharp(path.join(root,'fighters/face'+id+'.webp'))
      .resize(216,216).sharpen({sigma:.7,m1:.9,m2:1.4}).png().toBuffer()
    banners.push({input,left:id%4*216,top:(id>>2)*216})
  }
  await sharp({create:{width:864,height:432,channels:3,background:'#151131'}})
    .composite(banners).png({palette:true,dither:0,effort:8})
    .toFile(path.join(root,'cutin.png'))
}
build()

// Four phases per signature in roster order. The frame gutters in the
// reference sheets aren't uniform. Keep a shared pivot across each sequence.
async function signatures(){
  const parts=[
    ['volcano',0,[0,444,889,1334,1774]], // fire crest
    ['glacier',0,[0,440,865,1332,1774]], // rising ridge
    ['pistons',0,[0,412,861,1321,1774]], // steam piston
    ['pistons',1,[0,442,887,1334,1774]], // resonance
    ['glacier',1,[0,423,866,1320,1774]], // tiger
    ['eclipse',0,[0,448,875,1326,1774]], // crane
    ['eclipse',1,[0,441,880,1325,1774]], // eclipse
    ['volcano',1,[0,444,889,1334,1774]] // charged cloud
  ]
  const w=144,pixels=Buffer.alloc(w*4*w*8*4)
  for(const [row,[name,half,xs]] of parts.entries()){
    const sheet=path.join(root,'../art/evolution/effects',name+'.png')
    for(let k=0;k<4;k++){
      const input=await sharp(sheet)
        .extract({left:xs[k],top:half*444,width:xs[k+1]-xs[k],height:443})
        .ensureAlpha().resize(w,w,{fit:'fill'}).sharpen({sigma:.65,m1:.8,m2:1.1})
        .raw().toBuffer()
      for(let i=0;i<w*w;i++){
        const p=i*4,alpha=input[p+3]
        if(alpha<(name==='eclipse'?193:141))continue
        const offset=((row*w+Math.floor(i/w))*4*w+k*w+i%w)*4
        input.copy(pixels,offset,p,p+3)
        pixels[offset+3]=255
      }
    }
  }
  await sharp(pixels,{raw:{width:w*4,height:w*8,channels:4}}).png({palette:true,colours:176,dither:0,effort:8})
    .toFile(path.join(root,'signatures.png'))
}
signatures()
