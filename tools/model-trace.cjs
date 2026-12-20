// Load the stage modules with source labels for the offline geometry audits.
// No trace calls or test-only labels enter the game or recording.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const files=[...read('index.html').split('<script src="src/load.js">')[0].matchAll(/src="(src\/\w+\.js)"/g)].map(m=>m[1])
const stack=[],links=new Map()
for(const file of files){
  const unit=path.basename(file,'.js')
  let text=read(file)
  if(!/^(?:paint|engine|data|pixels|sculpt|rig|film|emulsion|device|stages|lighting|rays|vector|trials|bot|preview|skies)$/.test(unit)){
    text=text.replace(/^(  (?:function (\w+)\(s(?:,[^\n]*)?\)\{|S\.(scenes\[\d+\]|buildDeck)=\(s,w\)=>\{))\n([\s\S]*?)^  \}/gm,
      (_,head,name,entry,body,index)=>{
        const key=unit+'.'+(name||entry)
        links.set(key,'../'+file+'#L'+text.slice(0,index).split('\n').length)
        return head+'\n trace.push("'+key+'");try{\n'+body+'\n}finally{trace.pop()}\n  }'
      })
  }
  new Function('trace',text+'\n//# sourceURL='+file)(stack)
}
module.exports={read,root,links,stack}
