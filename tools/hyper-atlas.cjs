// Build the native-resolution sprite sheet. The edge of the scythe
// crosses a cell boundary and the gate starts above the fourth row.
const sharp=require('sharp'),path=require('node:path')
const root=path.resolve(__dirname,'..'),w=128
async function pack(){
  const parts=[]
  for(let i=0;i<16;i++){
    const x=i%4,y=i>>2
    const left=i===13?323:Math.round(x*313.5),top=i===13?919:Math.round(y*313.5)
    const right=i===12?323:Math.round((x+1)*313.5),bottom=i===9?919:Math.round((y+1)*313.5)
    const raw={width:w,height:w,channels:4}
    const pixels=await sharp(path.join(root,'art/evolution/hypers.png'))
      .extract({left,top,width:right-left,height:bottom-top})
      .resize(w,w,{fit:'contain',background:'#0000'}).sharpen(.55)
      .raw().toBuffer()
    for(let j=0;j<pixels.length;j+=4){
      if(pixels[j+3]<116)pixels.writeUInt32LE(0,j)
      else pixels[j+3]=255
    }
    parts.push({input:pixels,raw,left:x*w,top:y*w})
  }
  await sharp({create:{width:w*4,height:w*4,channels:4,background:'#0000'}})
    .composite(parts).png({palette:true,colours:256,dither:0,effort:8,compressionLevel:9}).toFile(path.join(root,'assets/hypers.png'))
}
pack()
