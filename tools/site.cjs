// Keep the playable game independent of the optional watch page. No
// build directories, historical textures, servers or file-origin caches.
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
function site(out=path.join(root,'build/site'),demo=false){
  const read=p=>fs.readFileSync(path.join(root,p),'utf8')
  let size=0
  function put(file,text){
    const dst=path.join(out,file)
    fs.mkdirSync(path.dirname(dst),{recursive:true})
    if(text===undefined)fs.copyFileSync(path.join(root,file),dst,fs.constants.COPYFILE_FICLONE)
    else fs.writeFileSync(dst,text)
    size+=fs.statSync(dst).size
  }
  const inline=html=>html.replace(/<script src="(src\/[a-z]+\.js)"><\/script>/g,(_,p)=>'<script>\n'+read(p)+'\n</script>')
  const css=read('style.css')
  const html=inline(read('index.html'))
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  if(html.includes('<script src='))throw Error('An external script was not included')
  put('.nojekyll','')
  put('index.html',html)
  // The live TV comparison needs the game art and a subset of its scripts.
  // It works on the playable site even when the MP4s are omitted.
  const ward=inline(read('demos/ward.html'))
  if(ward.includes('<script src="src/'))throw Error('An external Ward script was not included')
  put('demos/ward.html',ward)
  put('demos/ward.css')
  put('demos/ward.js')
  for(const name of fs.readdirSync(path.join(root,'assets'),{recursive:true}).sort()){
    const file=name.replaceAll('\\','/')
    if(!/^(?:audio\/(?:\w+\/)?\w+\.mp3|fonts\/[\w-]+\.(?:txt|woff)|(?:fighters|stances|spirits|travel)\/\w+\.(?:webp|png)|(?:icon|logo|cutin|effects|signatures|hypers)\.png|title\.webp)$/.test(file))continue
    put('assets/'+file)
  }
  if(demo){
    // Feature complete, indexed edits only. Older direct MP4 links and
    // watch-page hashes stay valid when the landing film changes.
    const data=JSON.parse(read('demos/versions.js').split('window.riotArchive=')[1])
    const link=data.find(r=>r.version==='v15'&&r.title==='Link Up')
    if(!link)throw Error('Run npm run library with the v15 recording first')
    const show=data.find(r=>r.version==='v16'&&r.title==='Showtime')
    const bell=data.find(r=>r.version==='v17'&&r.title==='First Bell')
    const model=data.find(r=>r.version==='v18'&&r.title==='On Model')
    const run=data.find(r=>r.version==='v19'&&r.title==='Run It Back')
    const reels=[run,model,bell,show,link].filter(Boolean)
    const revision=reels[0].version.slice(1)
    const page=read('demos/index.html')
      .replace('Rift Riot • Replay archive','Rift Riot • Fight replays')
      .replace('Replay <em>archive</em>','Fight <em>replays</em>')
      .replace('href="../Rift%20Riot.html"','href="../"')
      .replace('<body>','<body class="featured">')
      .replace('</head>','<link rel="stylesheet" href="watch.css">\n</head>')
      .replace('</body>','<script src="watch.js"></script>\n</body>')
      // Keep the player, navigation and cue data on the same release.
      .replace(/((?:archive|watch|versions)\.(?:js|css))"/g,'$1?v='+revision+'"')
      .replace('<div class="controls">',`<div class="controls">
    <nav class="more" aria-label="More from Rift Riot">
      <a href="ward.html">Ward TV <span aria-hidden="true">↗</span></a>
      <a href="https://github.com/davi-maciel/rift-riot/tree/main/demos">Full archive <span aria-hidden="true">↗</span></a>
    </nav>`)
    put('demos/index.html',page)
    put('demos/versions.js','window.riotArchive='+JSON.stringify(reels)+'\n')
    put('demos/archive.js')
    put('demos/archive.css')
    put('demos/watch.js',read('tools/watch.js'))
    put('demos/watch.css',read('tools/watch.css'))
    for(const reel of reels){
      put('demos/'+decodeURIComponent(reel.url))
      const stills=new Set([reel.poster,...reel.cues.map(c=>c.poster).filter(Boolean)])
      for(const file of stills)put('demos/'+file)
    }
  }
  return size
}
if(require.main===module)console.log('Built build/site ('+(site(undefined,process.argv.includes('--demo'))/1048576).toFixed(1)+' MiB)')
module.exports=site
