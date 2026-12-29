// Keep the playable game independent of the optional watch page. No
// build directories, historical textures, servers or file-origin caches.
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
function site(out=path.join(root,'build/site'),demo=false){
  const read=p=>fs.readFileSync(path.join(root,p),'utf8')
  let size=0
  function put(file,text){
    const dst=path.join(out,file)
    fs.mkdirSync(path.dirname(dst),{recursive:true})
    if(text===undefined){
      const src=path.join(root,file)
      // Node's FICLONE flag can silently fall back to a physical copy on
      // macOS. Use native APFS clones for the large films and atlases.
      // Always replace an independent file, never link the editable build
      // to an original movie. Other filesystems can still copy normally.
      if(process.platform==='darwin'&&fs.statSync(src).size>1024*1024){
        const tmp=dst+'.tmp-'+process.pid
        const copy=spawnSync('/bin/cp',['-c',src,tmp])
        if(copy.status===0)fs.renameSync(tmp,dst)
        else{
          if(fs.existsSync(tmp))fs.unlinkSync(tmp)
          fs.copyFileSync(src,dst)
        }
      }else fs.copyFileSync(src,dst,fs.constants.COPYFILE_FICLONE)
    }else fs.writeFileSync(dst,text)
    size+=fs.statSync(dst).size
  }
  const inline=html=>html.replace(/<script src="(src\/[a-z]+\.js)"><\/script>/g,(_,p)=>'<script>\n'+read(p)+'\n</script>')
  const css=read('style.css')
  const html=inline(read('index.html'))
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  if(html.includes('<script src='))throw Error('An external script was not included')
  put('.nojekyll','')
  put('index.html',html)
  // Both interactive comparisons use the game art and work without MP4s.
  for(const page of ['ward','motion']){
    const html=inline(read('demos/'+page+'.html'))
    if(html.includes('<script src="src/'))throw Error('An external '+page+' script was not included')
    put('demos/'+page+'.html',html)
    put('demos/'+page+'.css')
    put('demos/'+page+'.js')
  }
  put('demos/motion-replay.js')
  for(const name of fs.readdirSync(path.join(root,'assets'),{recursive:true}).sort()){
    const file=name.replaceAll('\\','/')
    if(!/^(?:audio\/(?:\w+\/)?\w+\.mp3|fonts\/[\w-]+\.(?:txt|woff)|(?:fighters|stances|spirits|travel|motion)\/\w+\.(?:webp|png)|(?:icon|logo|cutin|effects|signatures|hypers)\.png|title\.webp)$/.test(file))continue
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
    const follow=data.find(r=>r.version==='v20'&&r.title==='Follow Through')
    const rivals=data.find(r=>r.version==='v21'&&r.title==='Rivals')
    const reels=[rivals,follow,run,model,bell,show,link].filter(Boolean)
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
