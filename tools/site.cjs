// Keep the playable game independent of the optional watch page. No
// build directories, historical textures, servers or file-origin caches.
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
function site(out=path.join(root,'build/site'),demo=false){
  const read=p=>fs.readFileSync(path.join(root,p),'utf8')
  const css=read('style.css')
  const html=read('index.html')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
    .replace(/<script src="(src\/[a-z]+\.js)"><\/script>/g,(_,p)=>'<script>\n'+read(p)+'\n</script>')
  if(html.includes('<script src='))throw Error('An external script was not included')
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(path.join(out,'.nojekyll'),'')
  fs.writeFileSync(path.join(out,'index.html'),html)
  let size=Buffer.byteLength(html)
  for(const name of fs.readdirSync(path.join(root,'assets'),{recursive:true}).sort()){
    const file=name.replaceAll('\\','/')
    if(!/^(?:audio\/(?:\w+\/)?\w+\.mp3|fonts\/[\w-]+\.(?:txt|woff)|(?:fighters|stances|spirits|travel)\/\w+\.(?:webp|png)|(?:icon|logo|cutin|effects|signatures)\.png|title\.webp)$/.test(file))continue
    const dst=path.join(out,'assets',file)
    fs.mkdirSync(path.dirname(dst),{recursive:true})
    fs.copyFileSync(path.join(root,'assets',file),dst)
    size+=fs.statSync(dst).size
  }
  if(demo){
    // Publish just this release. The movie has the same path and bytes
    // as the versioned archive. A normal game load never requests it.
    const data=JSON.parse(read('demos/versions.js').split('window.riotArchive=')[1])
    const reel=data.find(item=>item.version==='v15'&&item.title==='Link Up')
    if(!reel)throw Error('Run npm run library with the v15 recording first')
    const dir=path.join(out,'demos')
    fs.mkdirSync(path.join(dir,'posters'),{recursive:true})
    const page=read('demos/index.html').replace('Rift Riot • Replay archive','Rift Riot • Link Up')
      .replace('Replay <em>archive</em>','Online <em>versus</em>')
      .replace('href="../Rift%20Riot.html"','href="../"')
      .replace('<body>','<body class="featured">')
    const index='window.riotArchive='+JSON.stringify([reel])+'\n'
    fs.writeFileSync(path.join(dir,'index.html'),page)
    fs.writeFileSync(path.join(dir,'versions.js'),index)
    size+=Buffer.byteLength(page)+Buffer.byteLength(index)
    for(const file of ['archive.js','archive.css',decodeURIComponent(reel.url),reel.poster,...reel.cues.map(c=>c.poster)]){
      const target=path.join(dir,file)
      fs.copyFileSync(path.join(root,'demos',file),target)
      size+=fs.statSync(target).size
    }
  }
  return size
}
if(require.main===module)console.log('Built build/site ('+(site(undefined,process.argv.includes('--demo'))/1048576).toFixed(1)+' MiB)')
module.exports=site
