// Pack the original Orbit Break art once. Both renderers sample the same
// images, including the alpha channel around the turbine and ship.
const sharp=require('sharp'),path=require('node:path')
async function build(){
  for(const [name,width] of [['relay',1024],['tempest',1774],['keel',1920],['crown',1188],['passage',1728]]){
    const from=path.resolve(__dirname,'../art/velocity/'+name+'.png')
    const to=path.resolve(__dirname,'../assets/orbit/'+name+'.webp')
    // The oblique floor covers a narrow band of scanlines in both views.
    // Prefilter that axis before upload to preserve the fine grooves.
    await sharp(from).resize(width,name==='keel'?224:null,{fit:'fill'})
      .webp({quality:95,alphaQuality:100,smartSubsample:true,effort:5}).toFile(to)
  }
}
build().catch(e=>{console.error(e);process.exitCode=1})
