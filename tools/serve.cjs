const http = require('node:http')
const { stat } = require('node:fs/promises')
const { createReadStream } = require('node:fs')
const { resolve, extname, sep } = require('node:path')
const root=resolve(__dirname,'..')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.woff':'font/woff','.mp4':'video/mp4','.m4a':'audio/mp4'}

// Allow the replay archive to jump straight to a fight even over localhost.
function rangeOf(header,size){
  const match=/^bytes=(\d*)-(\d*)$/.exec(header)
  if(!match||(!match[1]&&!match[2]))return null
  const start=match[1]?+match[1]:Math.max(0,size-Number(match[2]))
  const end=match[1]&&match[2]?Math.min(+match[2],size-1):size-1
  return start<=end?{start,end}:null
}
function serve(port=4173){
  return http.createServer(async(req,res)=>{
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      const file=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path))
      if(!file.startsWith(root+sep)|| !types[extname(file)])throw Error()
      const info=await stat(file)
      if(!info.isFile())throw Error()
      const size=info.size
      const headers={'Content-Type':types[extname(file)],'Cache-Control':'no-cache','Accept-Ranges':'bytes','Content-Length':size}
      const slice=req.headers.range?rangeOf(req.headers.range,size):null
      if(req.headers.range&&!slice){
        res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
        return
      }
      if(slice){
        headers['Content-Range']='bytes '+slice.start+'-'+slice.end+'/'+size
        headers['Content-Length']=slice.end-slice.start+1
      }
      res.writeHead(slice?206:200,headers)
      if(req.method==='HEAD'){res.end();return}
      const stream=createReadStream(file,slice||undefined)
      stream.on('error',e=>res.destroy(e))
      res.on('close',()=>stream.destroy())
      stream.pipe(res)
    }catch{res.writeHead(404).end()}
  }).listen(port,'127.0.0.1')
}
if (require.main===module) {
  const server=serve(Number(process.env.PORT||4173))
  server.on('listening',()=>console.log('Rift Riot at http://127.0.0.1:'+server.address().port))
}
module.exports=serve
module.exports.rangeOf=rangeOf
