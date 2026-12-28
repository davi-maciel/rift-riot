// On Model • v18. Replay both title directors against the same loaded
// roster and WebGL device. Only the animation and its effects have changed.
'use strict'
const {execFileSync}=require('node:child_process')
const {resolve}=require('node:path')
const firstBell=require('./firstbell.cjs')
const chapters=()=>firstBell.chapters().slice(0,8)
const frames=chapters().at(-1)[1]
const clips=()=>chapters().map(([start,finish,title])=>{
  const [name,drill]=title.split(' • ')
  return {start,finish,name,drill}
})
const proof=()=>clips().flatMap(({start})=>[0,64,100,131,165,190,199,226,244,280,306,319,352,386,411,455,491].map(i=>start+i))

async function prepare(page){
  // Keep the v17 animation in its own namespace. No historical scripts
  // ship with the game or need to be downloaded by a player.
  const revision='56ea2d744c0eb4f094489f8fae034c6aa8d07525'
  const old=['forms','home'].map(name=>execFileSync('git',['show',revision+':src/'+name+'.js'],
    {cwd:resolve(__dirname,'..'),encoding:'utf8'})).join('\n')
  await page.evaluate(()=>{
    window.firstBell=Object.create(Riot)
    firstBell.Screens=class extends Riot.Screens{}
  })
  await page.addScriptTag({content:'((globalThis)=>{\n'+old+'\n})({Riot:firstBell})'})
}

function install({fights,frames}){
  const {Paint,ink,gold,aqua,cream,pink}=Riot
  const a=game,p=a.paint,source=p.c.canvas
  source.width=1280;source.height=720
  a.lowFX=false
  a.tick=frames-58
  p.draw(a)
  const w=p.world,front=w.front
  const versions=[firstBell.Screens.prototype.home,p.home]
  const picture=document.createElement('canvas')
  picture.width=1536;picture.height=864
  const q=new Paint(picture.getContext('2d',{alpha:false}),p.img)
  const events=window.events=[]
  a.sound.emit=e=>events.push([0,e])
  a.sound.music('title',true)
  let side=0
  // Copy the resolved stage just before the menu and portrait wipe cover
  // it. Both cameras use a fixed 384 × 340 window, at two pixels per unit.
  w.front=function(){
    front.call(this)
    if(!this.gpu?.cinema||this.gpuError||this.basic||this.fallback)
      throw Error('Missing Cinema pass on '+this.s)
    q.c.drawImage(source,278,0,768,680,384*side,46,384,340)
  }
  window.capture=(frame,audioOnly=false)=>{
    if(audioOnly)return
    const i=fights.findIndex(ch=>ch.start<=frame&&frame<ch.finish)
    const {start,finish,name,drill}=fights[i]
    q.c.setTransform(2,0,0,2,0,0)
    q.rect(0,0,768,432,ink)
    a.tick=a.elapsed=frames+frame-58
    for(side=0;side<2;side++){
      p.home=versions[side]
      p.draw(a)
    }
    const progress=(frame-start)/(finish-start)
    q.rect(383,46,2,340,ink)
    for(let j=0;j<2;j++){
      const x=384*j,col=j?aqua:gold
      q.rect(x,44,384,2,col)
      q.bar(x+121,10,47,24,col,7)
      q.label(j?'v18':'v17',x+148,22,14,ink,'center')
      q.big(j?'After':'Before',x+181,22,23,cream)
    }
    q.bar(335,-3,83,52,ink,16)
    q.c.drawImage(p.img.logo,344,0,80,53)
    q.rect(0,386,768,1,'#504a77')
    for(let j=0;j<3;j++)q.bar(15+j*8,399,5,21,[pink,gold,aqua][j],6)
    q.big(name,47,409,24,cream,'left',0,103)
    q.label(drill,166,409,13,aqua,'left',253)
    q.label(String(i+1).padStart(2,'0')+' / 08',550,409,13,cream,'right')
    for(let j=0;j<8;j++){
      const x=566+j*23
      q.bar(x,404,18,10,j<i?gold:'#42416b',3)
      if(i===j)q.bar(x,404,18*progress,10,aqua,3)
    }
    // Cover only the cut between arenas. No part of a drill is retimed.
    const d=frame-(progress<.5?start:finish)
    if((d<0?finish<frames:start>0)&&Math.abs(d)<9){
      const x=-92+d*116
      q.bar(x-9,46,866,340,pink,86)
      q.bar(x,46,866,340,ink,86)
      q.bar(x+866,46,6,340,gold,86)
      q.bar(x+876,46,4,340,aqua,86)
    }
    return picture.toDataURL('image/jpeg',.985).split(',')[1]
  }
}
module.exports={clips,chapters,proof,prepare,install,frames}
