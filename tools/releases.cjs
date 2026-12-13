// Publish a new video, including re-mixes, without reusing an old filename.
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const folder=path.resolve(__dirname,'..','demos')
function checksum(file){
  const hash=createHash('sha256'),buffer=Buffer.allocUnsafe(1024*1024)
  const fd=fs.openSync(file,'r')
  try{
    let size
    while((size=fs.readSync(fd,buffer)))hash.update(buffer.subarray(0,size))
    return hash.digest('hex')
  }finally{fs.closeSync(fd)}
}
function history(dir=folder){
  if(!fs.existsSync(dir))return []
  return fs.readdirSync(dir).flatMap(file=>{
    const match=/^Rift Riot v(\d+) - (.+)\.mp4$/i.exec(file)
    return match?[{version:Number(match[1]),name:match[2],path:path.join(dir,file)}]:[]
  }).sort((a,b)=>a.version-b.version)
}
// A movie moved into cold storage still owns its number.
function latest(dir){
  let n=history(dir).at(-1)?.version||0
  const log=path.join(dir,'SHA256SUMS')
  if(fs.existsSync(log)){
    for(const [,v] of fs.readFileSync(log,'utf8').matchAll(/^[a-f0-9]{64}  Rift Riot v(\d+) - /gmi)){
      n=Math.max(n,Number(v))
    }
  }
  return n
}
function publish(source,name,dir=folder){
  if(!/^[a-zA-Z0-9 ()-]+$/.test(name))throw Error('Invalid demo name')
  fs.mkdirSync(dir,{recursive:true})
  // Each render has a private staging directory. Publish the complete file
  // with an exclusive link, so even a racing recorder cannot replace it.
  const temp=fs.mkdtempSync(path.join(dir,'.pending-'))
  const file=path.join(temp,'publish.mp4')
  let lock
  try{
    fs.copyFileSync(source,file,fs.constants.COPYFILE_EXCL|fs.constants.COPYFILE_FICLONE)
    const digest=checksum(file)
    let v=latest(dir)+1
    for(;;v++){
      const tag='v'+String(v).padStart(2,'0')
      const dest=path.join(dir,'Rift Riot '+tag+' - '+name+'.mp4')
      const reservation=path.join(dir,'.'+tag)
      try{fs.mkdirSync(reservation)}catch(e){if(e.code==='EEXIST')continue;throw e}
      lock=reservation
      try{
        if(latest(dir)>=v)continue
        try{fs.linkSync(file,dest)}catch(e){
          if(e.code==='EEXIST')continue
          if(!['ENOTSUP','EPERM','EXDEV'].includes(e.code))throw e
          fs.copyFileSync(file,dest,fs.constants.COPYFILE_EXCL)
        }
        fs.appendFileSync(path.join(dir,'SHA256SUMS'),digest+'  '+path.basename(dest)+'\n')
        return dest
      }finally{fs.rmdirSync(lock);lock=null}
    }
  }finally{
    if(fs.existsSync(file))fs.unlinkSync(file)
    fs.rmdirSync(temp)
  }
}
module.exports={history,publish}
