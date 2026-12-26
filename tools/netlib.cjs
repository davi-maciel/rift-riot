// Regenerate the local browser library after npm install. Pin the inputs
// and require the exact hooks below so an upgrade needs a fresh review.
const fs=require('node:fs')
const path=require('node:path')
const pkg=path.resolve(path.dirname(require.resolve('@poki/netlib')),'..')
const emitter=path.dirname(require.resolve('eventemitter3',{paths:[pkg]}))
const read=file=>fs.readFileSync(file,'utf8').trimEnd()
const bundle=read(path.join(pkg,'dist/legacy.js')).split('//# sourceMappingURL')[0]
const hook='e.urls=null!=(t=r.url)?t:""'
// WebKit can reject the TURN URI's explicit UDP query. Omitting it uses
// the same default UDP transport. Leave every other scheme and URL alone.
const normalized='e.urls=(null!=(t=r.url)?t:"").replace(/\\?transport=udp$/,"")'
if(require(path.join(pkg,'package.json')).version!=='0.0.21'||bundle.includes('</script>')||
  bundle.match(/"unload"/g)?.length!==2||bundle.split(hook).length!==2)throw Error('Review the browser bundle first')
const notes=['@poki/netlib 0.0.21 • dist/legacy.js • https://github.com/poki/netlib',
  'Local changes in tools/netlib.cjs: pagehide instead of unload, implicit UDP on TURN URLs for WebKit, source map omitted.',
  read(path.join(pkg,'LICENSE')),read(path.join(emitter,'LICENSE'))]
const output='/*\n'+notes.join('\n\n')+'\n*/\n'+bundle.replaceAll('"unload"','"pagehide"').replace(hook,()=>normalized)
fs.writeFileSync(path.resolve(__dirname,'../src/netlib.js'),output)
