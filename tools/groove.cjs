// One 16-bar chorus, on the game's own 60 Hz clock. Leave the first half
// of each shot quiet enough to read both stances, then demonstrate the arc.
require('../src/data.js')
require('../src/engine.js')
const {B}=Riot
const at=bars=>Math.round(14400*bars/116)
const roster=[
  [0,[0,4,2],[1,3,7],366,594],
  [3,[2,3,0],[4,6,5],110,358],
  [2,[3,2,1],[7,0,4],351,609],
  [1,[5,6,0],[6,7,2],376,584]
]
function clips(){
  return roster.map(([stage,p1,p2,x1,x2],i)=>{
    const start=at(3+i*3),finish=at(6+i*3),play=start
    const a=at(1.5)
    const inputs=[
      [[0,B.skill,0],[10,0,B.up|B.left],[48,0,B.hk],[66,B.lp,0],[87,0,B.down|B.skill],[107,B.skill,0],[138,0,B.right|B.skill]],
      [[0,B.down,0],[2,B.up,0],[18,B.up,0],[23,0,B.skill],[81,B.skill,0],[119,B.right|B.skill,0],[130,0,B.left|B.skill]],
      [[0,B.up|B.right,0],[11,0,B.skill],[36,B.hk,0],[51,B.lp,0],[62,B.lk,0],[74,B.right|B.hp,0],[100,B.hyper,0]],
      [[0,B.skill,0],[2,0,B.up],[24,0,B.left|B.skill],[55,B.hyper,0]]
    ][i]
    const sequence=Array.from({length:finish-start},()=>[0,0])
    for(const [when,b,c] of inputs)sequence[a+when]=[b,c]
    return {stage,p1,p2,x1,x2,start,finish,play,sequence,skip:true,seed:1337}
  })
}
function install({fights,frames}){
  const a=window.game,p=a.paint,c=p.c,events=window.events=[],end=fights.at(-1).finish
  let next=0,ch
  a.sound.emit=e=>events.push([next/60,e])
  a.sound.music('title',true)
  a.sound.play('title')
  a.input.last='ps4'
  const intro={48:'prompts',76:'down',180:'ok',233:'guide',257:'right',282:'right'}
  window.capture=(frame,audioOnly=false)=>{
    while(next<=frame){
      a.tick=next;a.elapsed++
      if(next<fights[0].start){
        if(intro[next])a.command(intro[next])
      }else if(next<end){
        if(!ch||next===ch.finish){
          ch=fights.find(f=>f.start===next)
          a.mode=2;a.game=new Riot.Match(ch)
          a.game.point(0).x=ch.x1;a.game.point(1).x=ch.x2
          for(let i=0;i<75;i++)a.game.step()
          a.go('fight');a.sound.cut()
        }
        a.game.step(...ch.sequence[next-ch.start])
        for(const cue of a.game.sounds)a.sound.play(cue)
      }else if(next===end){a.sound.cut();a.sound.play('title')}
      next++
    }
    if(audioOnly)return
    if(frame<end)p.draw(a)
    else{
      p.begin(frame)
      const t=frame-end
      p.menuBG()
      const w=292+26*Math.exp(-t*.1)
      c.drawImage(p.img.logo,320-w/2,48,w,w*.667)
      p.bar(220,250,194,31,Riot.pink)
      p.big('In the groove',320,265,22,Riot.cream,'center')
      p.label('Eight stances    /    Button prompts',320,308,11,Riot.aqua,'center')
    }
    for(const cut of [...fights.map(f=>f.start),end]){
      const n=frame-cut
      if(Math.abs(n)>7)continue
      const x=n*114-125
      p.bar(x-15,0,800,360,Riot.pink,112)
      p.bar(x,0,800,360,Riot.ink,112)
      p.bar(x+782,0,35,360,Riot.gold,112)
      p.bar(x+824,0,6,360,Riot.aqua,112)
    }
    if(frame>frames-30)p.rect(0,0,640,360,'rgba(0,0,0,'+((frame-frames+30)/29)+')')
    return c.canvas.toDataURL('image/jpeg',.977).split(',')[1]
  }
}
module.exports={install,clips,frames:Math.round(at(16)/3)*3}
